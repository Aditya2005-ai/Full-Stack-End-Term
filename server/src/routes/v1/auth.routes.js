import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { env } from "../../config/env.js";
import { store } from "../../services/store.service.js";
import { parseGitHubInput } from "../../utils/parseGitHubInput.js";
import { requireAuth, signToken } from "../../middleware/auth.js";
import { AppError } from "../../middleware/errorHandler.js";

const router = Router();

const RegisterSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Invalid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  githubUsername: z.string().optional(),
});

const LoginSchema = z.object({
  email: z.string().email("Invalid email address."),
  password: z.string().min(1, "Password is required."),
});

function sanitizeUser(user) {
  return {
    id: String(user.id || user._id),
    name: user.name,
    email: user.email,
    githubUsername: user.githubUsername,
    avatarUrl: user.avatarUrl,
    role: user.role || "USER",
  };
}

router.post("/register", async (req, res, next) => {
  try {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message || "Invalid input", 400);
    }

    const { name, email, password, githubUsername } = parsed.data;
    const existing = await store.findUserByEmail(email);
    if (existing) {
      throw new AppError("An account with this email already exists.", 409);
    }

    let cleanGithub;
    if (githubUsername && githubUsername.trim()) {
      const ghParsed = parseGitHubInput(githubUsername);
      if (!ghParsed.ok) {
        throw new AppError(ghParsed.error, 400);
      }
      cleanGithub = ghParsed.username;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await store.createUser({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      githubUsername: cleanGithub,
      role: "USER",
    });

    const token = signToken(user);
    res.cookie("gp_studio_jwt", token, {
      httpOnly: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(parsed.error.issues[0]?.message || "Invalid credentials", 400);
    }

    const { email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();
    let user = await store.findUserByEmail(normalizedEmail);

    // Ensure standard seeded demo credentials work immediately if not yet registered in DB
    if (
      !user &&
      ((normalizedEmail === "admin@demo.com" && password === "Admin@123") ||
        (normalizedEmail === "creator@demo.com" && password === "Creator@123"))
    ) {
      const passwordHash = await bcrypt.hash(password, 10);
      user = await store.createUser({
        name: normalizedEmail === "admin@demo.com" ? "Platform Admin" : "Creator Studio",
        email: normalizedEmail,
        passwordHash,
        githubUsername: "torvalds",
        role: normalizedEmail === "admin@demo.com" ? "ADMIN" : "USER",
      });
    }

    if (!user) {
      throw new AppError("Invalid email or password.", 401);
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new AppError("Invalid email or password.", 401);
    }

    const token = signToken(user);
    res.cookie("gp_studio_jwt", token, {
      httpOnly: false,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await store.findUserById(req.user.id);
    if (!user) {
      throw new AppError("User account not found.", 404);
    }
    res.json(sanitizeUser(user));
  } catch (err) {
    next(err);
  }
});

router.get("/github/status", (_req, res) => {
  res.json({
    configured: Boolean(env.githubClientId && env.githubClientSecret),
  });
});

router.get("/github", (_req, res) => {
  if (!env.githubClientId || !env.githubClientSecret) {
    return res.redirect(`${env.clientUrl}/login?error=github_oauth_not_configured`);
  }
  const params = new URLSearchParams({
    client_id: env.githubClientId,
    redirect_uri: env.githubCallbackUrl,
    scope: "read:user user:email",
  });
  return res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
});

export default router;
