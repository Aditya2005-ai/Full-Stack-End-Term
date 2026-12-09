import { Router } from "express";
import authRoutes from "./auth.routes.js";
import publicRoutes from "./public.routes.js";
import generationsRoutes from "./generations.routes.js";
import portfoliosRoutes from "./portfolios.routes.js";
import { store } from "../../services/store.service.js";
import { isDbConnected } from "../../config/db.js";

const router = Router();

router.get("/health", async (_req, res) => {
  const quota = await store.getQuota();
  res.json({
    ok: true,
    service: "gitfolio-server",
    db: isDbConnected() ? "mongodb" : "memory",
    quota: {
      limit: quota.limit,
      remaining: quota.remaining,
      cacheHits: quota.cacheHits,
    },
  });
});

router.use("/auth", authRoutes);
router.use("/public", publicRoutes);
router.use("/generations", generationsRoutes);
router.use("/portfolios", portfoliosRoutes);

export default router;
