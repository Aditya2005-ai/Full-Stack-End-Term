"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertTriangle, ArrowLeft, Compass, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AuthShowcasePanel } from "@/components/auth/AuthShowcasePanel";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { authApi } from "@/lib/api";
import { parseGitHubInput } from "@/lib/parseGitHubInput";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000/api/v1";

const SignupSchema = z.object({
  name: z.string().min(2, "Enter your full name."),
  githubUsername: z.string().optional(),
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

type SignupFormValues = z.infer<typeof SignupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [checkingOAuth, setCheckingOAuth] = useState(false);

  async function handleGitHubOAuth() {
    setCheckingOAuth(true);
    setServerError(null);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 1800);
    try {
      const res = await fetch(`${API_BASE}/auth/github/status`, {
        signal: controller.signal,
      });
      if (!res.ok) throw new Error("Offline");
      const data = (await res.json()) as { configured?: boolean };
      if (!data.configured) {
        const msg =
          "GitHub OAuth is not configured yet (GITHUB_CLIENT_ID missing in server/.env). Register with Email/Password below.";
        setServerError(msg);
        toast.info(msg);
        return;
      }
      window.location.href = authApi.githubOAuthUrl();
    } catch {
      const msg =
        "Backend OAuth endpoint is offline or unconfigured. Start server/ on port 8000 or register with Email/Password below.";
      setServerError(msg);
      toast.info(msg);
    } finally {
      window.clearTimeout(timer);
      setCheckingOAuth(false);
    }
  }

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(SignupSchema),
    mode: "onBlur",
  });

  async function onSubmit(values: SignupFormValues) {
    setServerError(null);
    let cleanGithub: string | undefined;

    if (values.githubUsername && values.githubUsername.trim()) {
      const parsed = parseGitHubInput(values.githubUsername);
      if (!parsed.ok) {
        setError("githubUsername", { message: parsed.error });
        return;
      }
      cleanGithub = parsed.username;
    }

    try {
      const res = await authApi.signup({
        name: values.name,
        email: values.email,
        password: values.password,
        githubUsername: cleanGithub,
      });
      toast.success(`Welcome ${res.user.name}`);
      router.push(
        cleanGithub
          ? `/app/editor?claim=${encodeURIComponent(cleanGithub)}`
          : "/app/editor"
      );
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Sign up failed");
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-[#0B0D12] text-[#F6EFE6]">
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-[#9C968E] hover:text-[#E8B878] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to home</span>
          </Link>
          <Link href="/" className="flex items-center gap-2 font-semibold text-sm">
            <Compass className="h-4 w-4 text-[#E8B878]" />
            <span>GitFolio Studio</span>
          </Link>
        </div>

        <div className="mx-auto w-full max-w-md py-8">
          <div className="rounded-3xl border border-[rgba(232,184,120,0.2)] bg-[#121620] p-7 sm:p-8">
            <h1 className="font-serif text-3xl tracking-tight text-[#F6EFE6]">
              Create your studio
            </h1>
            <p className="mt-1.5 text-sm text-[#9C968E]">
              Build an ATS resume &amp; portfolio from your real GitHub repositories.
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
              <span>OR REGISTER WITH EMAIL</span>
              <span className="h-px flex-1 bg-white/[0.08]" />
            </div>

            {serverError && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#E8B878]/40 bg-[#E8B878]/10 px-3.5 py-2.5 text-xs text-[#F6EFE6]"
              >
                <AlertTriangle className="h-4 w-4 shrink-0 text-[#E8B878] mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            <form
              method="POST"
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-3.5"
            >
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-medium text-[#F6EFE6] mb-1.5"
                  >
                    Full name
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    {...register("name")}
                    placeholder="Jane Doe"
                    className="min-h-[48px] w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] px-3.5 text-sm text-[#F6EFE6] placeholder:text-[#9C968E]/60 focus:border-[#E8B878] focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-[#EF4444]">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="signup-github"
                    className="block text-xs font-medium text-[#F6EFE6] mb-1.5"
                  >
                    GitHub URL or handle
                  </label>
                  <input
                    id="signup-github"
                    type="text"
                    autoComplete="username"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    aria-invalid={Boolean(errors.githubUsername)}
                    {...register("githubUsername")}
                    placeholder="https://github.com/torvalds"
                    className="min-h-[48px] w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] px-3.5 font-mono text-xs text-[#F6EFE6] placeholder:text-[#9C968E]/60 focus:border-[#E8B878] focus:outline-none"
                  />
                  {errors.githubUsername && (
                    <p className="mt-1 text-xs text-[#EF4444]">
                      {errors.githubUsername.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-xs font-medium text-[#F6EFE6] mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={Boolean(errors.email)}
                  {...register("email")}
                  placeholder="you@domain.dev"
                  className="min-h-[48px] w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] px-3.5 text-sm text-[#F6EFE6] placeholder:text-[#9C968E]/60 focus:border-[#E8B878] focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#EF4444]">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-xs font-medium text-[#F6EFE6] mb-1.5"
                >
                  Password (8+ characters)
                </label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    aria-invalid={Boolean(errors.password)}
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
                  <p className="mt-1 text-xs text-[#EF4444]">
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
                <span>
                  {isSubmitting ? "Creating account..." : "Create Account & Launch Studio"}
                </span>
              </MagneticButton>
            </form>

            <p className="mt-5 text-center text-xs text-[#9C968E]">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-[#E8B878] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center font-mono text-[11px] text-[#9C968E] lg:text-left">
          Connected to POST /api/v1/auth/register
        </div>
      </div>

      <AuthShowcasePanel />
    </div>
  );
}
