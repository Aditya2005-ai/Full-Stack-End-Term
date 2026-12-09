import mongoose from "mongoose";

const snapshotSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    profileEtag: { type: String },
    reposEtag: { type: String },
    profile: { type: mongoose.Schema.Types.Mixed, required: true },
    repos: { type: [mongoose.Schema.Types.Mixed], default: [] },
    languages: { type: [mongoose.Schema.Types.Mixed], default: [] },
    contributions: { type: [mongoose.Schema.Types.Mixed], default: [] },
    fetchedAt: { type: Date, default: Date.now, expires: 86400 }, // 24h TTL cache
  },
  { timestamps: true }
);

export const Snapshot =
  mongoose.models.Snapshot || mongoose.model("Snapshot", snapshotSchema);
