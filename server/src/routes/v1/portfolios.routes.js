import { Router } from "express";
import { requireAuth } from "../../middleware/auth.js";
import { store } from "../../services/store.service.js";
import { parseGitHubInput } from "../../utils/parseGitHubInput.js";
import { fetchRealGitHubSnapshot } from "../../services/github.service.js";
import { buildPortfolioFromSnapshot } from "../../services/portfolioBuilder.service.js";
import { calculateRepoATS } from "../../services/score.service.js";
import { AppError } from "../../middleware/errorHandler.js";

const router = Router();

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    let portfolio = await store.findPortfolioByUserId(req.user.id);
    if (!portfolio) {
      const user = await store.findUserById(req.user.id);
      if (user?.githubUsername) {
        const { snapshot } = await fetchRealGitHubSnapshot(user.githubUsername);
        const built = await buildPortfolioFromSnapshot(snapshot, {
          userId: req.user.id,
        });
        portfolio = await store.savePortfolioForUser(req.user.id, built);
      }
    }

    if (!portfolio) {
      throw new AppError(
        "No GitHub portfolio claimed yet. Paste a GitHub profile URL to generate one.",
        404
      );
    }
    res.json(portfolio);
  } catch (err) {
    next(err);
  }
});

router.post("/claim", requireAuth, async (req, res, next) => {
  try {
    const raw = req.body?.input || req.body?.githubUsername || "";
    const parsed = parseGitHubInput(raw);
    if (!parsed.ok) {
      throw new AppError(parsed.error, 400);
    }

    const existing = await store.findPortfolioByUserId(req.user.id);
    const { snapshot } = await fetchRealGitHubSnapshot(parsed.username);
    const built = await buildPortfolioFromSnapshot(snapshot, {
      userId: req.user.id,
      existingPortfolio:
        existing && existing.githubUsername === parsed.username ? existing : null,
    });
    const saved = await store.savePortfolioForUser(req.user.id, built);
    res.status(201).json(saved);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    const existing = await store.findPortfolioById(req.params.id);
    if (!existing || String(existing.userId) !== String(req.user.id)) {
      throw new AppError("Portfolio not found.", 404);
    }

    const body = req.body || {};
    const merged = {
      ...existing,
      profile: body.profile ?? existing.profile,
      projects: body.projects ?? existing.projects,
      experiences: body.experiences ?? existing.experiences,
      education: body.education ?? existing.education,
      skills: body.skills ?? existing.skills,
      theme: body.theme ?? existing.theme,
      slug: body.slug ? String(body.slug).toLowerCase().trim() : existing.slug,
    };

    const recalculatedAts = calculateRepoATS({
      profile: merged.profile,
      projects: merged.projects,
      skills: merged.skills,
      contributions: merged.contributions,
    });

    // Preserve applied flag on matching suggestion IDs
    const prevApplied = new Set(
      (existing.ats?.suggestions || []).filter((s) => s.applied).map((s) => s.id)
    );
    recalculatedAts.suggestions = recalculatedAts.suggestions.map((s) =>
      prevApplied.has(s.id) ? { ...s, applied: true } : s
    );

    const updated = await store.updatePortfolioById(existing.id, {
      ...merged,
      ats: recalculatedAts,
      updatedAt: new Date().toISOString(),
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.post("/:id/sync", requireAuth, async (req, res, next) => {
  try {
    const existing = await store.findPortfolioById(req.params.id);
    if (!existing || String(existing.userId) !== String(req.user.id)) {
      throw new AppError("Portfolio not found.", 404);
    }

    if (
      existing.syncCooldownUntil &&
      new Date(existing.syncCooldownUntil).getTime() > Date.now()
    ) {
      const waitSec = Math.ceil(
        (new Date(existing.syncCooldownUntil).getTime() - Date.now()) / 1000
      );
      throw new AppError(
        `Please wait ${waitSec}s before syncing GitHub again.`,
        429
      );
    }

    const { snapshot } = await fetchRealGitHubSnapshot(existing.githubUsername, {
      forceFresh: true,
    });
    const synced = await buildPortfolioFromSnapshot(snapshot, {
      userId: req.user.id,
      existingPortfolio: {
        ...existing,
        syncCooldownUntil: new Date(Date.now() + 60_000).toISOString(),
      },
    });
    const saved = await store.updatePortfolioById(existing.id, synced);
    res.json(saved);
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/status", requireAuth, async (req, res, next) => {
  try {
    const existing = await store.findPortfolioById(req.params.id);
    if (!existing || String(existing.userId) !== String(req.user.id)) {
      throw new AppError("Portfolio not found.", 404);
    }

    const { status } = req.body || {};
    if (status !== "DRAFT" && status !== "PUBLISHED") {
      throw new AppError("Status must be DRAFT or PUBLISHED.", 400);
    }

    const updated = await store.updatePortfolioById(existing.id, {
      status,
      updatedAt: new Date().toISOString(),
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
