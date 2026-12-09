import { z } from "zod";
import { toast } from "sonner";
import type {
  AuthResponse,
  AuthUser,
  PortfolioData,
} from "@/types/portfolio";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000/api/v1";

const TOKEN_STORAGE_KEY = "gp_studio_jwt";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
      document.cookie = `${TOKEN_STORAGE_KEY}=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax`;
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
      document.cookie = `${TOKEN_STORAGE_KEY}=; path=/; max-age=0; SameSite=Lax`;
    }
  } catch {
    // Ignore storage quota errors
  }
}

const AuthUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  githubUsername: z.string().optional(),
  avatarUrl: z.string().optional(),
  role: z.enum(["USER", "ADMIN"]).default("USER"),
});

const AuthResponseSchema = z
  .object({
    token: z.string().optional(),
    accessToken: z.string().optional(),
    user: AuthUserSchema.optional(),
    data: z
      .object({
        token: z.string().optional(),
        accessToken: z.string().optional(),
        user: AuthUserSchema,
      })
      .optional(),
  })
  .transform((raw): AuthResponse => {
    const token =
      raw.token || raw.accessToken || raw.data?.token || raw.data?.accessToken;
    const user = raw.user || raw.data?.user;
    if (!token || !user) {
      throw new Error("Invalid auth response from server.");
    }
    return { token, user };
  });

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  schema?: z.ZodType<T>,
  { silent = false }: { silent?: boolean } = {}
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    const msg = `Cannot connect to backend API at ${API_BASE}. Make sure server/ is running on port 8000.`;
    if (!silent) toast.error(msg);
    throw new ApiError(msg, 503);
  }

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const errBody = (await response.json()) as {
        message?: string;
        error?: string;
      };
      errorMessage = errBody.message || errBody.error || errorMessage;
    } catch {
      // Ignore non-JSON error body
    }
    const err = new ApiError(errorMessage, response.status);
    if (!silent && response.status !== 404) {
      toast.error(errorMessage);
    }
    throw err;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data: unknown = await response.json();
  if (schema) {
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      throw new ApiError("Unexpected response format from server.", 502);
    }
    return parsed.data;
  }
  return data as T;
}

export const authApi = {
  githubOAuthUrl(): string {
    return (
      process.env.NEXT_PUBLIC_GITHUB_OAUTH_URL || `${API_BASE}/auth/github`
    );
  },

  async login(payload: {
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const res = await requestJson(
      "/auth/login",
      { method: "POST", body: JSON.stringify(payload) },
      AuthResponseSchema,
      { silent: true }
    );
    setStoredToken(res.token);
    return res;
  },

  async signup(payload: {
    name: string;
    email: string;
    password: string;
    githubUsername?: string;
  }): Promise<AuthResponse> {
    const res = await requestJson(
      "/auth/register",
      { method: "POST", body: JSON.stringify(payload) },
      AuthResponseSchema,
      { silent: true }
    );
    setStoredToken(res.token);
    return res;
  },

  async getMe(): Promise<AuthUser> {
    return requestJson("/auth/me", { method: "GET" }, AuthUserSchema, {
      silent: true,
    });
  },

  logout(): void {
    setStoredToken(null);
  },
};

export const portfolioApi = {
  async getPreviewByInput(input: string): Promise<PortfolioData> {
    return requestJson<PortfolioData>(
      `/public/preview?input=${encodeURIComponent(input)}`,
      { method: "GET" },
      undefined,
      { silent: true }
    );
  },

  async getMyPortfolio(): Promise<PortfolioData> {
    return requestJson<PortfolioData>(
      "/portfolios/me",
      { method: "GET" },
      undefined,
      { silent: true }
    );
  },

  async claimPortfolio(input: string): Promise<PortfolioData> {
    return requestJson<PortfolioData>(
      "/portfolios/claim",
      { method: "POST", body: JSON.stringify({ input }) },
      undefined,
      { silent: false }
    );
  },

  async updatePortfolio(portfolio: PortfolioData): Promise<PortfolioData> {
    return requestJson<PortfolioData>(
      `/portfolios/${encodeURIComponent(portfolio.id)}`,
      { method: "PATCH", body: JSON.stringify(portfolio) },
      undefined,
      { silent: true }
    );
  },

  async syncGitHub(portfolioId: string): Promise<PortfolioData> {
    return requestJson<PortfolioData>(
      `/portfolios/${encodeURIComponent(portfolioId)}/sync`,
      { method: "POST" },
      undefined,
      { silent: false }
    );
  },

  async publishPortfolio(
    portfolioId: string,
    status: "DRAFT" | "PUBLISHED"
  ): Promise<PortfolioData> {
    return requestJson<PortfolioData>(
      `/portfolios/${encodeURIComponent(portfolioId)}/status`,
      { method: "PATCH", body: JSON.stringify({ status }) },
      undefined,
      { silent: false }
    );
  },

  async getPublicPortfolioBySlug(slug: string): Promise<PortfolioData | null> {
    const clean = slug.trim().toLowerCase();
    try {
      const res = await fetch(
        `${API_BASE}/public/portfolios/${encodeURIComponent(clean)}`,
        { cache: "no-store" }
      );
      if (res.status === 404 || !res.ok) return null;
      return (await res.json()) as PortfolioData;
    } catch {
      return null;
    }
  },

  async trackPublicEvent(
    slug: string,
    eventType: "VIEW" | "RESUME_DOWNLOAD" | "PROJECT_CLICK",
    meta?: { projectId?: string }
  ): Promise<void> {
    try {
      await fetch(
        `${API_BASE}/public/portfolios/${encodeURIComponent(slug)}/events`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ eventType, ...meta }),
          keepalive: true,
        }
      );
    } catch {
      // Non-blocking telemetry
    }
  },
};
