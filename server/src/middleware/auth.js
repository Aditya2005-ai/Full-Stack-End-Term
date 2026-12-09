import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "./errorHandler.js";

function extractToken(req) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith("Bearer ")) {
    return auth.slice(7).trim();
  }
  const cookieHeader = req.headers.cookie || "";
  const match = cookieHeader.match(/(?:^|;\s*)gp_studio_jwt=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: String(user.id || user._id),
      email: user.email,
      role: user.role || "USER",
    },
    env.jwtSecret,
    { expiresIn: "7d" }
  );
}

export function requireAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    return next(new AppError("Authentication required. Please sign in.", 401));
  }
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = {
      id: String(payload.sub),
      email: payload.email,
      role: payload.role || "USER",
    };
    return next();
  } catch {
    return next(new AppError("Invalid or expired session token.", 401));
  }
}

export function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = {
      id: String(payload.sub),
      email: payload.email,
      role: payload.role || "USER",
    };
  } catch {
    // Ignore expired optional token
  }
  return next();
}
