import mongoose from "mongoose";

const generationSchema = new mongoose.Schema(
  {
    jobId: { type: String, required: true, unique: true },
    username: { type: String, required: true, lowercase: true },
    userId: { type: String },
    status: {
      type: String,
      enum: ["RUNNING", "SUCCESS", "FAILED"],
      default: "RUNNING",
    },
    apiCallsUsed: { type: Number, default: 0 },
    cacheHits: { type: Number, default: 0 },
    durationMs: { type: Number, default: 0 },
    error: { type: String },
  },
  { timestamps: true }
);

export const Generation =
  mongoose.models.Generation || mongoose.model("Generation", generationSchema);
