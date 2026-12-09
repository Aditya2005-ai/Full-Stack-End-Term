import mongoose from "mongoose";

const portfolioSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    githubUsername: { type: String, required: true, lowercase: true, trim: true },
    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "TAKEN_DOWN"],
      default: "DRAFT",
    },
    takedownReason: { type: String },
    lastSyncedAt: { type: String, required: true },
    syncCooldownUntil: { type: String },
    etag: { type: String },
    profile: { type: mongoose.Schema.Types.Mixed, required: true },
    projects: { type: [mongoose.Schema.Types.Mixed], default: [] },
    experiences: { type: [mongoose.Schema.Types.Mixed], default: [] },
    education: { type: [mongoose.Schema.Types.Mixed], default: [] },
    skills: { type: [String], default: [] },
    languages: { type: [mongoose.Schema.Types.Mixed], default: [] },
    contributions: { type: [mongoose.Schema.Types.Mixed], default: [] },
    ats: { type: mongoose.Schema.Types.Mixed, required: true },
    theme: { type: mongoose.Schema.Types.Mixed, required: true },
    analytics: {
      type: mongoose.Schema.Types.Mixed,
      default: () => ({
        totalViews: 0,
        resumeDownloads: 0,
        projectClicks: 0,
        dailySeries: [],
      }),
    },
  },
  { timestamps: true }
);

export const Portfolio =
  mongoose.models.Portfolio || mongoose.model("Portfolio", portfolioSchema);
