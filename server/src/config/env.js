import { randomBytes } from "node:crypto";
import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 8000),
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017/gitfolio",
  jwtSecret: process.env.JWT_SECRET || randomBytes(32).toString("hex"),
  clientUrl: (process.env.CLIENT_URL || "http://localhost:3000").replace(/\/$/, ""),
  githubAppToken: process.env.GITHUB_APP_TOKEN || "",
  githubClientId: process.env.GITHUB_CLIENT_ID || "",
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET || "",
  githubCallbackUrl:
    process.env.GITHUB_CALLBACK_URL ||
    "http://localhost:8000/api/v1/auth/github/callback",
  aiProvider: (process.env.AI_PROVIDER || "gemini").toLowerCase(),
  aiApiKey: process.env.AI_API_KEY || "",
};
