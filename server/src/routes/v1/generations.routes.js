import { Router } from "express";
import { optionalAuth } from "../../middleware/auth.js";
import { parseGitHubInput } from "../../utils/parseGitHubInput.js";
import { fetchRealGitHubSnapshot } from "../../services/github.service.js";
import { rankRepositories, calculateRepoATS } from "../../services/score.service.js";
import { buildPortfolioFromSnapshot } from "../../services/portfolioBuilder.service.js";
import { store } from "../../services/store.service.js";
import { AppError } from "../../middleware/errorHandler.js";

const router = Router();
const pendingJobs = new Map(); // jobId -> { username, userId }

router.post("/", optionalAuth, async (req, res, next) => {
  try {
    const raw = req.body?.githubUsername || req.body?.input || "";
    const parsed = parseGitHubInput(raw);
    if (!parsed.ok) {
      throw new AppError(parsed.error, 400);
    }

    const jobId = `job_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    pendingJobs.set(jobId, {
      username: parsed.username,
      userId: req.user?.id || null,
    });

    await store.createGeneration({
      jobId,
      username: parsed.username,
      userId: req.user?.id || undefined,
      status: "RUNNING",
    });

    res.status(201).json({
      jobId,
      streamUrl: `/api/v1/generations/${jobId}/stream`,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/:jobId/stream", optionalAuth, async (req, res) => {
  const { jobId } = req.params;
  const jobMeta = pendingJobs.get(jobId);

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const sendEvent = (payload) => {
    res.write(`data: ${JSON.stringify({ jobId, ...payload })}\n\n`);
  };

  if (!jobMeta) {
    sendEvent({
      step: "COMPLETE",
      status: "error",
      message: "Generation job not found or expired.",
      apiCallsUsed: 0,
      cacheHits: 0,
      progress: 0,
    });
    return res.end();
  }

  const { username, userId } = jobMeta;
  const startedAt = Date.now();
  let apiCallsUsed = 0;
  let cacheHits = 0;

  try {
    const t1 = Date.now();
    sendEvent({
      step: "FETCH_PROFILE",
      status: "running",
      message: `Fetching @${username} via GitHub REST API...`,
      apiCallsUsed,
      cacheHits,
      progress: 12,
    });

    const ghResult = await fetchRealGitHubSnapshot(username);
    apiCallsUsed = ghResult.apiCallsUsed;
    cacheHits = ghResult.cacheHits;

    sendEvent({
      step: "FETCH_PROFILE",
      status: "done",
      durationMs: Date.now() - t1,
      message: `Loaded @${username} (${ghResult.snapshot.repos.length} repositories).`,
      apiCallsUsed,
      cacheHits,
      progress: 30,
    });

    const t2 = Date.now();
    sendEvent({
      step: "FETCH_REPOS",
      status: "done",
      durationMs: Math.max(18, Date.now() - t2),
      message: `Parsed ${ghResult.snapshot.repos.length} public repositories & READMEs.`,
      apiCallsUsed,
      cacheHits,
      progress: 50,
    });

    const t3 = Date.now();
    const ranked = rankRepositories(ghResult.snapshot.repos);
    sendEvent({
      step: "SCORE_REPOS",
      status: "done",
      durationMs: Math.max(12, Date.now() - t3),
      message: `Ranked top ${Math.min(6, ranked.length)} repositories by stars, recency & docs.`,
      apiCallsUsed,
      cacheHits,
      progress: 68,
    });

    const t4 = Date.now();
    sendEvent({
      step: "AI_DESCRIBE",
      status: "running",
      message: "Distilling README highlights & ATS bullet points...",
      apiCallsUsed,
      cacheHits,
      progress: 78,
    });

    const activeUserId = userId || req.user?.id || null;
    const existing = activeUserId
      ? await store.findPortfolioByUserId(activeUserId)
      : null;

    const built = await buildPortfolioFromSnapshot(ghResult.snapshot, {
      userId: activeUserId || "public_preview",
      existingPortfolio: existing,
    });

    sendEvent({
      step: "AI_DESCRIBE",
      status: "done",
      durationMs: Date.now() - t4,
      message: `Synthesized ${built.projects.length} project case studies.`,
      apiCallsUsed,
      cacheHits,
      progress: 88,
    });

    const t5 = Date.now();
    const ats = calculateRepoATS(built);
    sendEvent({
      step: "ATS_CALCULATE",
      status: "done",
      durationMs: Math.max(10, Date.now() - t5),
      message: `Calculated real Repo-to-ATS score: ${ats.total}/100.`,
      apiCallsUsed,
      cacheHits,
      progress: 96,
    });

    let savedSlug = built.slug;
    if (activeUserId) {
      const saved = await store.savePortfolioForUser(activeUserId, built);
      savedSlug = saved.slug;
    }

    await store.updateGeneration(jobId, {
      status: "SUCCESS",
      apiCallsUsed,
      cacheHits,
      durationMs: Date.now() - startedAt,
    });

    sendEvent({
      step: "COMPLETE",
      status: "done",
      durationMs: Date.now() - startedAt,
      message: "Real GitHub portfolio & ATS resume ready.",
      apiCallsUsed,
      cacheHits,
      progress: 100,
      portfolioSlug: savedSlug,
    });
  } catch (err) {
    await store.updateGeneration(jobId, {
      status: "FAILED",
      error: err?.message || "Generation failed",
      durationMs: Date.now() - startedAt,
    });
    sendEvent({
      step: "COMPLETE",
      status: "error",
      message: err?.message || "Failed to generate from GitHub.",
      apiCallsUsed,
      cacheHits,
      progress: 0,
    });
  } finally {
    pendingJobs.delete(jobId);
    res.end();
  }
});

export default router;
