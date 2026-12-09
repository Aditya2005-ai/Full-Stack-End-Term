import mongoose from "mongoose";
import { env } from "./env.js";

let dbConnected = false;

export function isDbConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}

export async function connectDatabase() {
  try {
    await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 3500,
    });
    dbConnected = true;
    console.log(`[db] Connected to MongoDB at ${env.mongoUri}`);
  } catch (err) {
    dbConnected = false;
    console.warn(
      `[db] MongoDB unavailable (${err.message}). Running with in-memory persistence store.`
    );
  }
}
