import { Router } from "express";
import { parseGitHubInput } from "../../utils/parseGitHubInput.js";
import { fetchRealGitHubSnapshot } from "../../services/github.service.js";
import { buildPortfolioFromSnapshot } from "../../services/portfolioBuilder.service.js";
import { store } from "../../services/store.service.js";
import { AppError } from "../../middleware/errorHandler.js";

const router = Router();

router.get("/preview", async (req, res, next) => {
  try {
    const raw = String(req.query.input || req.query.username || "");
    const parsed = parseGitHubInput(raw);
    if (!parsed.ok) {
      throw new AppError(parsed.error, 400);
    }

    const { snapshot, apiCallsUsed, cacheHits } = await fetchRealGitHubSnapshot(
      parsed.username
    );
    const portfolio = await buildPortfolioFromSnapshot(snapshot);
    res.json({
      ...portfolio,
      telemetry: { apiCallsUsed, cacheHits },
    });
  } catch (err) {
    next(err);
  }
});

router.get("/preview/:username", async (req, res, next) => {
  try {
    const parsed = parseGitHubInput(req.params.username || "");
    if (!parsed.ok) {
      throw new AppError(parsed.error, 400);
    }

    const { snapshot } = await fetchRealGitHubSnapshot(parsed.username);
    const portfolio = await buildPortfolioFromSnapshot(snapshot);
    res.json(portfolio);
  } catch (err) {
    next(err);
  }
});

router.get("/portfolios/:slug", async (req, res, next) => {
  try {
    const portfolio = await store.findPortfolioBySlug(req.params.slug);
    if (!portfolio || portfolio.status !== "PUBLISHED") {
      throw new AppError("Published portfolio not found.", 404);
    }
    res.json(portfolio);
  } catch (err) {
    next(err);
  }
});

router.post("/portfolios/:slug/events", async (req, res, next) => {
  try {
    const { eventType } = req.body || {};
    if (["VIEW", "RESUME_DOWNLOAD", "PROJECT_CLICK"].includes(eventType)) {
      await store.trackPortfolioEvent(req.params.slug, eventType);
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
