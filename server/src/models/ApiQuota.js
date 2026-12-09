import mongoose from "mongoose";

const apiQuotaSchema = new mongoose.Schema(
  {
    provider: { type: String, required: true, unique: true, default: "github" },
    limit: { type: Number, default: 60 },
    remaining: { type: Number, default: 60 },
    used: { type: Number, default: 0 },
    resetAt: { type: Date, default: () => new Date(Date.now() + 3600 * 1000) },
    cacheHits: { type: Number, default: 0 },
    totalRequests: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const ApiQuota =
  mongoose.models.ApiQuota || mongoose.model("ApiQuota", apiQuotaSchema);
