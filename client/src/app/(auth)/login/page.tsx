"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowLeft,
  Compass,
  Eye,
  EyeOff,
  Loader2,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { AuthShowcasePanel } from "@/components/auth/AuthShowcasePanel";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { authApi, setStoredToken } from "@/lib/api";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000/api/v1";

const LoginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

type LoginFormValues = z.infer<typeof LoginSchema>;

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const oauthError = searchParams.get("error");
  const nextPath = searchParams.get("next") || "/app/editor";

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [checkingOAuth, setCheckingOAuth] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(LoginSchema),
    mode: "onBlur",
  });

  useEffect(() => {
    if (oauthError === "github_oauth_not_configured") {
      const msg =
        "GitHub OAuth keys are not configured in server/.env. Use Email/Password or Instant Demo Login below.";
      setServerError(msg);
      toast.info(msg);
    }
  }, [oauthError]);

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    try {
      const res = await authApi.login(values);
      toast.success(`Signed in as ${res.user.name}`);
      router.push(nextPath.startsWith("/") ? nextPath : "/app/editor");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Authentication failed");
    }
  }

  function handleInstantDemoLogin() {
    setStoredToken("demo_instant_session");
    toast.success("Entered Studio with Instant Demo Session");
    router.push(nextPath.startsWith("/") ? nextPath : "/app/editor");
  }

  async function handleGitHubOAuth() {
    setCheckingOAuth(true);
    setServerError(null);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 1800);

    try {
      const res = await fetch(`${API_BASE}/auth/github/status`, {
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error("Server unreachable");
      }
      const data = (await res.json()) as { configured?: boolean };
      if (!data.configured) {
        const msg =
          "GitHub OAuth is not configured yet (GITHUB_CLIENT_ID missing in server/.env). Use Email/Password or Instant Demo Login below.";
        setServerError(msg);
        toast.info(msg);
        return;
      }
      window.location.href = authApi.githubOAuthUrl();
    } catch {
      const msg =
        "Backend OAuth endpoint is offline or unconfigured. Start server/ on port 8000 or use Instant Demo Login below.";
      setServerError(msg);
      toast.info(msg);
    } finally {
      window.clearTimeout(timer);
      setCheckingOAuth(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#0B0D12] text-[#F6EFE6]">
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            prefetch={true}
            className="inline-flex items-center gap-2 text-sm text-[#9C968E] hover:text-[#E8B878] transition-colors active:scale-95"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to home</span>
          </Link>
          <Link href="/" prefetch={true} className="flex items-center gap-2 font-semibold text-sm">
            <Compass className="h-4 w-4 text-[#E8B878]" />
            <span>GitFolio Studio</span>
          </Link>
        </div>

        <div className="mx-auto w-full max-w-md py-8">
          <div className="rounded-3xl border border-[rgba(232,184,120,0.2)] bg-[#121620] p-7 sm:p-8">
            <h1 className="font-serif text-3xl tracking-tight text-[#F6EFE6]">
              Sign in to Studio
            </h1>
            <p className="mt-1.5 text-sm text-[#9C968E]">
              Save, edit, sync, and publish your real GitHub ATS resume &amp; portfolio.
            </p>

            <button
              type="button"
              onClick={handleGitHubOAuth}
              disabled={checkingOAuth}
              className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#E8B878] px-4 py-3 text-sm font-semibold text-[#0B0D12] transition-all duration-150 hover:bg-[#F3D3A3] active:scale-95 disabled:opacity-60 cursor-pointer"
            >
              {checkingOAuth ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <GitHubIcon className="h-5 w-5" />
              )}
              <span>
                {checkingOAuth ? "Checking GitHub OAuth..." : "Continue with GitHub OAuth"}
              </span>
            </button>

            <div className="my-5 flex items-center gap-3 text-xs font-mono text-[#9C968E]">
              <span className="h-px flex-1 bg-white/[0.08]" />
              <span>OR EMAIL</span>
              <span className="h-px flex-1 bg-white/[0.08]" />
            </div>

            {serverError && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#E8B878]/40 bg-[#E8B878]/10 px-3.5 py-3 text-xs leading-relaxed text-[#F6EFE6]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#E8B878] mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            <form
              method="POST"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-medium text-[#F6EFE6] mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "login-email-err" : undefined}
                  {...register("email")}
                  placeholder="admin@demo.com"
                  className="min-h-[48px] w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] px-3.5 text-sm text-[#F6EFE6] placeholder:text-[#9C968E]/60 focus:border-[#E8B878] focus:outline-none"
                />
                {errors.email && (
                  <p id="login-email-err" className="mt-1.5 text-xs text-[#EF4444]">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-medium text-[#F6EFE6] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "login-password-err" : undefined
                    }
                    {...register("password")}
                    placeholder="••••••••"
                    className="min-h-[48px] w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] pl-3.5 pr-11 text-sm text-[#F6EFE6] placeholder:text-[#9C968E]/60 focus:border-[#E8B878] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#9C968E] hover:text-[#F6EFE6] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p id="login-password-err" className="mt-1.5 text-xs text-[#EF4444]">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <MagneticButton
                type="submit"
                variant="secondary"
                isLoading={isSubmitting}
                className="w-full min-h-[48px] mt-2"
              >
                <span>{isSubmitting ? "Signing in..." : "Sign in to Studio"}</span>
              </MagneticButton>
            </form>

            {/* 1-Click Instant Demo Login (0ms) */}
            <button
              type="button"
              onClick={handleInstantDemoLogin}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 px-4 py-2.5 text-xs font-semibold text-[#34D399] transition-all duration-150 hover:bg-[#34D399] hover:text-[#0B0D12] active:scale-95 cursor-pointer"
            >
              <Zap className="h-4 w-4" />
              <span>Instant Demo Login (No Password Needed)</span>
            </button>

            <p className="mt-5 text-center text-xs text-[#9C968E]">
              New to GitFolio Studio?{" "}
              <Link href="/signup" prefetch={true} className="font-medium text-[#E8B878] hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center font-mono text-[11px] text-[#9C968E] lg:text-left">
          Connected to POST /api/v1/auth/login · Backend demo: admin@demo.com / Admin@123
        </div>
      </div>

      <AuthShowcasePanel />
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#0B0D12] font-mono text-xs text-[#9C968E]">
          Loading sign in...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
