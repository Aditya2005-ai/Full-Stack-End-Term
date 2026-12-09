"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Copy,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  LayoutGrid,
  Loader2,
  Monitor,
  Palette,
  Plus,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Undo2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { SortableProjectList } from "@/components/editor/SortableProjectList";
import { PortfolioRenderer } from "@/components/templates/PortfolioRenderer";
import { TemplateGalleryBrowser } from "@/components/templates/TemplateGalleryBrowser";
import { ATSResumePreview } from "@/components/resume/ATSResumePreview";
import { ATSScoreCard } from "@/components/resume/ATSScoreCard";
import { StudioSkeleton } from "@/components/ui/SkeletonLoaders";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { ApiError, getStoredToken, portfolioApi } from "@/lib/api";
import { calculateLiveATS } from "@/lib/atsCalculator";
import { parseGitHubInput } from "@/lib/parseGitHubInput";
import { TEMPLATE_REGISTRY, resolveTemplate } from "@/lib/templateRegistry";
import { cn } from "@/lib/utils";
import type { ATSSuggestion, PortfolioData, TemplateId } from "@/types/portfolio";

type EditorTab = "ats" | "profile" | "projects" | "sections" | "theme";

function StudioEditorContent() {
  const searchParams = useSearchParams();
  const claimParam = searchParams.get("claim");

  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [history, setHistory] = useState<PortfolioData[]>([]);
  const [loading, setLoading] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [claimInput, setClaimInput] = useState(claimParam || "");
  const [claiming, setClaiming] = useState(false);

  const [activeTab, setActiveTab] = useState<EditorTab>("ats");
  const [previewMode, setPreviewMode] = useState<"resume" | "web">("resume");
  const [deviceMode, setDeviceMode] = useState<"desktop" | "mobile">("desktop");
  const [saveState, setSaveState] = useState<"saved" | "saving">("saved");
  const [syncing, setSyncing] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const saveTimerRef = useRef<number | null>(null);

  async function initStudio() {
    setLoading(true);
    setError(null);
    setNeedsAuth(false);

    const token = getStoredToken();
    if (!token) {
      setNeedsAuth(true);
      setLoading(false);
      return;
    }

    const isDemoSession = token === "demo_instant_session";

    try {
      if (isDemoSession) {
        const target = claimParam || "torvalds";
        const preview = await portfolioApi.getPreviewByInput(target);
        setPortfolio(preview);
        setLoading(false);
        return;
      }
      if (claimParam) {
        const claimed = await portfolioApi.claimPortfolio(claimParam);
        setPortfolio(claimed);
        setLoading(false);
        return;
      }
      const data = await portfolioApi.getMyPortfolio();
      setPortfolio(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setNeedsAuth(true);
      } else if (err instanceof ApiError && err.status === 404) {
        setPortfolio(null);
      } else {
        setError(err instanceof Error ? err.message : "Failed to load Studio.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    initStudio();
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claimParam]);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const id = window.setInterval(() => {
      setCooldownSec((c) => Math.max(0, c - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldownSec]);

  async function handleClaimSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseGitHubInput(claimInput);
    if (!parsed.ok) {
      toast.error(parsed.error);
      return;
    }
    setClaiming(true);
    try {
      const token = getStoredToken();
      const claimed =
        token === "demo_instant_session"
          ? await portfolioApi.getPreviewByInput(parsed.username)
          : await portfolioApi.claimPortfolio(parsed.username);
      setPortfolio(claimed);
      toast.success(`Loaded real GitHub data for @${claimed.githubUsername}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Claim failed");
    } finally {
      setClaiming(false);
    }
  }

  function applyChange(updater: (prev: PortfolioData) => PortfolioData) {
    setPortfolio((prev) => {
      if (!prev) return prev;
      setHistory((h) => [...h.slice(-14), prev]);
      const next = updater(prev);

      setSaveState("saving");
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(async () => {
        try {
          if (getStoredToken() === "demo_instant_session") {
            setSaveState("saved");
            return;
          }
          const saved = await portfolioApi.updatePortfolio(next);
          setPortfolio((curr) =>
            curr ? { ...curr, ats: saved.ats } : curr
          );
          setSaveState("saved");
        } catch {
          setSaveState("saved");
        }
      }, 450);

      return next;
    });
  }

  function handleUndo() {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setPortfolio(previous);
    portfolioApi.updatePortfolio(previous).catch(() => {});
    toast.info("Reverted last change");
  }

  async function handleSyncGitHub() {
    if (!portfolio || syncing || cooldownSec > 0) return;
    setSyncing(true);
    try {
      const synced = await portfolioApi.syncGitHub(portfolio.id);
      setPortfolio(synced);
      setCooldownSec(60);
      toast.success("Synced live GitHub repos (Edited fields preserved)");
    } catch {
      // Toast handled in api.ts
    } finally {
      setSyncing(false);
    }
  }

  async function handleTogglePublish() {
    if (!portfolio) return;
    const nextStatus = portfolio.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      const updated = await portfolioApi.publishPortfolio(
        portfolio.id,
        nextStatus
      );
      setPortfolio(updated);
      toast.success(
        nextStatus === "PUBLISHED"
          ? `Published live at /u/${updated.slug}`
          : "Moved portfolio to DRAFT"
      );
    } catch {
      // Toast handled in api.ts
    }
  }

  function handleCopyPublicUrl() {
    if (!portfolio) return;
    const origin =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    navigator.clipboard?.writeText(`${origin}/u/${portfolio.slug}`);
    setCopiedUrl(true);
    toast.success("Public portfolio URL copied");
    setTimeout(() => setCopiedUrl(false), 1800);
  }

  function handleApplyAtsSuggestion(sug: ATSSuggestion) {
    applyChange((prev) => {
      const nextProjects = prev.projects.map((p) => {
        if (p.id !== sug.targetProjectId) return p;
        if (sug.actionType === "ADD_LIVE_URL" && sug.suggestedValue) {
          return { ...p, liveUrl: sug.suggestedValue };
        }
        if (sug.suggestedValue) {
          return {
            ...p,
            atsBullets: [sug.suggestedValue, ...p.atsBullets],
            bulletsEdited: true,
          };
        }
        return p;
      });

      return {
        ...prev,
        projects: nextProjects,
        ats: {
          ...prev.ats,
          suggestions: prev.ats.suggestions.map((s) =>
            s.id === sug.id ? { ...s, applied: true } : s
          ),
        },
      };
    });
    toast.success(`Applied ATS optimization (+${sug.impactPoints} pts)`);
  }

  if (loading) return <StudioSkeleton />;

  if (needsAuth) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-5">
        <div className="rounded-3xl border border-[rgba(232,184,120,0.22)] bg-[#121620] p-8 space-y-4">
          <h1 className="font-serif text-3xl text-[#F6EFE6]">
            Sign in to save &amp; publish
          </h1>
          <p className="text-sm text-[#9C968E]">
            Create a free Studio account or sign in to edit your real GitHub resume, drag-reorder projects, and publish to <span className="font-mono text-[#F6EFE6]">/u/[slug]</span>.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={
                claimParam
                  ? `/login?next=${encodeURIComponent(`/app/editor?claim=${claimParam}`)}`
                  : "/login"
              }
              className="rounded-xl bg-[#E8B878] px-5 py-2.5 text-sm font-semibold text-[#0B0D12] hover:bg-[#F3D3A3]"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="rounded-xl border border-[rgba(232,184,120,0.26)] px-5 py-2.5 text-sm font-medium text-[#F6EFE6] hover:border-[#E8B878]"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center space-y-4">
        <div className="rounded-2xl border border-[#EF4444]/35 bg-[#121620] p-6 space-y-3">
          <h2 className="text-base font-semibold text-[#F6EFE6]">Studio Error</h2>
          <p className="text-xs text-[#9C968E]">{error}</p>
          <button
            type="button"
            onClick={initStudio}
            className="rounded-xl bg-[#E8B878] px-4 py-2 text-xs font-semibold text-[#0B0D12] cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20">
        <div className="rounded-3xl border border-[rgba(232,184,120,0.22)] bg-[#121620] p-8 space-y-5 text-center">
          <h1 className="font-serif text-3xl text-[#F6EFE6]">
            Connect a GitHub Profile
          </h1>
          <p className="text-sm text-[#9C968E]">
            Paste any real GitHub URL or username to import your repositories, ATS score, and 1-page resume.
          </p>
          <form onSubmit={handleClaimSubmit} className="space-y-3">
            <div className="flex items-center gap-2.5 rounded-xl border border-[rgba(232,184,120,0.28)] bg-[#0B0D12] px-3.5">
              <GitHubIcon className="h-5 w-5 text-[#E8B878]" />
              <input
                type="text"
                value={claimInput}
                onChange={(e) => setClaimInput(e.target.value)}
                placeholder="https://github.com/torvalds"
                className="min-h-[46px] w-full bg-transparent font-mono text-sm text-[#F6EFE6] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={claiming}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E8B878] px-5 py-3 text-sm font-semibold text-[#0B0D12] hover:bg-[#F3D3A3] disabled:opacity-55 cursor-pointer"
            >
              {claiming && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{claiming ? "Fetching GitHub..." : "Import Real GitHub Data"}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const liveAtsTotal = calculateLiveATS(portfolio).total;

  const tabs: Array<{
    id: EditorTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "ats", label: "ATS Score", icon: Sparkles },
    { id: "profile", label: "Summary", icon: User },
    { id: "projects", label: "Repos (DnD)", icon: Layers },
    { id: "sections", label: "Exp & Skills", icon: LayoutGrid },
    { id: "theme", label: "Templates (6)", icon: Palette },
  ];

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden bg-[#0B0D12]">
      {/* TOP STUDIO BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[rgba(232,184,120,0.16)] bg-[#0F131C] px-4 py-2.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold",
              portfolio.status === "PUBLISHED"
                ? "bg-[#34D399]/15 text-[#34D399]"
                : "bg-[#E8B878]/15 text-[#E8B878]"
            )}
          >
            {portfolio.status}
          </span>

          <button
            type="button"
            onClick={handleCopyPublicUrl}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(232,184,120,0.2)] bg-[#121620] px-2.5 py-1 font-mono text-xs text-[#F6EFE6] hover:border-[#E8B878] cursor-pointer"
          >
            <span>/u/{portfolio.slug}</span>
            {copiedUrl ? (
              <Check className="h-3.5 w-3.5 text-[#34D399]" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[#9C968E]" />
            )}
          </button>

          {portfolio.status === "PUBLISHED" && (
            <Link
              href={`/u/${portfolio.slug}`}
              target="_blank"
              className="font-mono text-[11px] text-[#34D399] hover:underline"
            >
              Open Live ↗
            </Link>
          )}

          <span className="font-mono text-[11px] text-[#9C968E]">
            {saveState === "saving" ? "Saving..." : "Saved"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#121620] px-3 py-1.5 text-xs text-[#F6EFE6] disabled:opacity-40 hover:bg-white/[0.06] cursor-pointer"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>

          <button
            type="button"
            onClick={handleSyncGitHub}
            disabled={syncing || cooldownSec > 0}
            title="Non-destructive sync preserves Edited bios and project bullets"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(232,184,120,0.22)] bg-[#121620] px-3 py-1.5 text-xs text-[#F6EFE6] disabled:opacity-50 hover:border-[#E8B878] cursor-pointer"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", syncing && "animate-spin")} />
            <span>
              {cooldownSec > 0 ? `Sync (${cooldownSec}s)` : "Sync GitHub"}
            </span>
            <ShieldCheck className="h-3.5 w-3.5 text-[#34D399]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("ats");
              setPreviewMode("resume");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#34D399]/35 bg-[#34D399]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[#34D399] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            ATS {liveAtsTotal}/100
          </button>

          <button
            type="button"
            onClick={handleTogglePublish}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
              portfolio.status === "PUBLISHED"
                ? "border border-[rgba(232,184,120,0.28)] bg-[#121620] text-[#F6EFE6] hover:bg-white/[0.08]"
                : "bg-[#E8B878] text-[#0B0D12] hover:bg-[#F3D3A3]"
            )}
          >
            <Globe className="h-3.5 w-3.5" />
            {portfolio.status === "PUBLISHED" ? "Unpublish" : "Publish Live"}
          </button>
        </div>
      </div>

      {/* SPLIT-SCREEN DUAL STUDIO */}
      <div className="flex-1 grid grid-cols-1 overflow-hidden lg:grid-cols-12">
        {/* LEFT CONTROL PANEL */}
        <aside className="flex flex-col border-b lg:border-b-0 lg:border-r border-[rgba(232,184,120,0.14)] bg-[#0F131C] lg:col-span-5 overflow-hidden">
          <div className="flex overflow-x-auto border-b border-white/[0.08] px-3 py-2 gap-1 shrink-0">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer",
                    active
                      ? "bg-[#E8B878] text-[#0B0D12] font-semibold"
                      : "text-[#9C968E] hover:bg-white/[0.05] hover:text-[#F6EFE6]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {activeTab === "ats" && (
              <ATSScoreCard
                ats={portfolio.ats}
                portfolio={portfolio}
                onApplySuggestion={handleApplyAtsSuggestion}
              />
            )}

            {activeTab === "profile" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#F6EFE6] mb-1.5">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={portfolio.profile.name}
                    onChange={(e) =>
                      applyChange((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, name: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-[#F6EFE6] focus:border-[#E8B878] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#F6EFE6] mb-1.5">
                    Headline / Target Role
                  </label>
                  <input
                    type="text"
                    value={portfolio.profile.headline}
                    onChange={(e) =>
                      applyChange((prev) => ({
                        ...prev,
                        profile: { ...prev.profile, headline: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] px-3.5 py-2.5 text-sm text-[#F6EFE6] focus:border-[#E8B878] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-[#F6EFE6]">
                      Professional Summary
                    </label>
                    {portfolio.profile.bioEdited && (
                      <span className="rounded bg-[#E8B878]/20 px-2 py-0.5 font-mono text-[10px] text-[#E8B878]">
                        Edited · Sync-Safe
                      </span>
                    )}
                  </div>
                  <textarea
                    rows={4}
                    value={portfolio.profile.bio}
                    onChange={(e) =>
                      applyChange((prev) => ({
                        ...prev,
                        profile: {
                          ...prev.profile,
                          bio: e.target.value,
                          bioEdited: true,
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] p-3 text-sm text-[#F6EFE6] focus:border-[#E8B878] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#F6EFE6] mb-1.5">
                      Email
                    </label>
                    <input
                      type="email"
                      value={portfolio.profile.socials.email || ""}
                      onChange={(e) =>
                        applyChange((prev) => ({
                          ...prev,
                          profile: {
                            ...prev.profile,
                            socials: {
                              ...prev.profile.socials,
                              email: e.target.value,
                            },
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] px-3 py-2 font-mono text-xs text-[#F6EFE6] focus:border-[#E8B878] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#F6EFE6] mb-1.5">
                      Website
                    </label>
                    <input
                      type="url"
                      value={portfolio.profile.socials.website || ""}
                      onChange={(e) =>
                        applyChange((prev) => ({
                          ...prev,
                          profile: {
                            ...prev.profile,
                            socials: {
                              ...prev.profile.socials,
                              website: e.target.value,
                            },
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] px-3 py-2 font-mono text-xs text-[#F6EFE6] focus:border-[#E8B878] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "projects" && (
              <SortableProjectList
                projects={portfolio.projects}
                onChange={(nextProjects) =>
                  applyChange((prev) => ({ ...prev, projects: nextProjects }))
                }
              />
            )}

            {activeTab === "sections" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-[#F6EFE6] mb-1.5">
                    Technical Skills (comma-separated)
                  </label>
                  <textarea
                    rows={3}
                    value={portfolio.skills.join(", ")}
                    onChange={(e) =>
                      applyChange((prev) => ({
                        ...prev,
                        skills: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      }))
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] p-3 font-mono text-xs text-[#F6EFE6] focus:border-[#E8B878] focus:outline-none"
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#F6EFE6]">
                      Experience
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        applyChange((prev) => ({
                          ...prev,
                          experiences: [
                            ...prev.experiences,
                            {
                              id: `exp-${Date.now()}`,
                              role: "Software Engineer",
                              company: "Company",
                              startDate: "2024-01",
                              endDate: "Present",
                              current: true,
                              highlights: [
                                "Engineered scalable services improving latency by 35%.",
                              ],
                              visible: true,
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[rgba(232,184,120,0.25)] px-2.5 py-1 text-[11px] text-[#E8B878] cursor-pointer"
                    >
                      <Plus className="h-3 w-3" /> Add Role
                    </button>
                  </div>

                  {portfolio.experiences.map((exp) => (
                    <div
                      key={exp.id}
                      className="rounded-xl border border-white/[0.08] bg-[#0B0D12] p-3 space-y-2"
                    >
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) =>
                            applyChange((prev) => ({
                              ...prev,
                              experiences: prev.experiences.map((item) =>
                                item.id === exp.id
                                  ? { ...item, role: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className="rounded-lg border border-white/[0.1] bg-[#121620] px-2.5 py-1.5 text-xs text-[#F6EFE6]"
                        />
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) =>
                            applyChange((prev) => ({
                              ...prev,
                              experiences: prev.experiences.map((item) =>
                                item.id === exp.id
                                  ? { ...item, company: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          className="rounded-lg border border-white/[0.1] bg-[#121620] px-2.5 py-1.5 text-xs text-[#F6EFE6]"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={exp.highlights.join("\n")}
                        onChange={(e) =>
                          applyChange((prev) => ({
                            ...prev,
                            experiences: prev.experiences.map((item) =>
                              item.id === exp.id
                                ? { ...item, highlights: e.target.value.split("\n") }
                                : item
                            ),
                          }))
                        }
                        className="w-full rounded-lg border border-white/[0.1] bg-[#121620] p-2 text-xs text-[#F6EFE6]"
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 border-t border-white/[0.08] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6EFE6]">
                      <GraduationCap className="h-4 w-4 text-[#E8B878]" />
                      Education
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        applyChange((prev) => ({
                          ...prev,
                          education: [
                            ...prev.education,
                            {
                              id: `edu-${Date.now()}`,
                              institution: "University",
                              degree: "B.S.",
                              field: "Computer Science",
                              graduationYear: "2024",
                              visible: true,
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[rgba(232,184,120,0.25)] px-2.5 py-1 text-[11px] text-[#E8B878] cursor-pointer"
                    >
                      <Plus className="h-3 w-3" /> Add Education
                    </button>
                  </div>

                  {portfolio.education.map((edu) => (
                    <div
                      key={edu.id}
                      className="grid grid-cols-1 gap-2 rounded-xl border border-white/[0.08] bg-[#0B0D12] p-3 sm:grid-cols-3"
                    >
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) =>
                          applyChange((prev) => ({
                            ...prev,
                            education: prev.education.map((item) =>
                              item.id === edu.id
                                ? { ...item, institution: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className="rounded-lg border border-white/[0.1] bg-[#121620] px-2.5 py-1.5 text-xs text-[#F6EFE6]"
                      />
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) =>
                          applyChange((prev) => ({
                            ...prev,
                            education: prev.education.map((item) =>
                              item.id === edu.id
                                ? { ...item, degree: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className="rounded-lg border border-white/[0.1] bg-[#121620] px-2.5 py-1.5 text-xs text-[#F6EFE6]"
                      />
                      <input
                        type="text"
                        value={edu.graduationYear}
                        onChange={(e) =>
                          applyChange((prev) => ({
                            ...prev,
                            education: prev.education.map((item) =>
                              item.id === edu.id
                                ? { ...item, graduationYear: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className="rounded-lg border border-white/[0.1] bg-[#121620] px-2.5 py-1.5 font-mono text-xs text-[#F6EFE6]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "theme" && (
              <TemplateGalleryBrowser
                compact
                selectedId={portfolio.theme.templateId}
                onSelect={(tpl) => {
                  applyChange((prev) => ({
                    ...prev,
                    theme: {
                      ...prev.theme,
                      templateId: tpl.id,
                      mode: tpl.defaultMode,
                      accentColor: tpl.accent,
                    },
                  }));
                  setPreviewMode("web");
                  toast.success(`Switched to ${tpl.name}`);
                }}
              />
            )}
          </div>
        </aside>

        {/* RIGHT DUAL LIVE PREVIEW FRAME */}
        <section className="flex flex-col bg-[#0B0D12] lg:col-span-7 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0F131C] px-4 py-2 shrink-0">
            <div className="inline-flex rounded-lg border border-[rgba(232,184,120,0.18)] bg-[#121620] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setPreviewMode("resume")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1 transition-colors cursor-pointer",
                  previewMode === "resume"
                    ? "bg-[#E8B878] text-[#0B0D12] font-semibold"
                    : "text-[#9C968E] hover:text-[#F6EFE6]"
                )}
              >
                <FileText className="h-3.5 w-3.5" />
                ATS-Friendly Resume
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("web")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1 transition-colors cursor-pointer",
                  previewMode === "web"
                    ? "bg-[#E8B878] text-[#0B0D12] font-semibold"
                    : "text-[#9C968E] hover:text-[#F6EFE6]"
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Live Portfolio Website
              </button>
            </div>

            {previewMode === "web" && (
              <div className="flex items-center gap-2">
                <select
                  aria-label="Switch portfolio template"
                  value={resolveTemplate(portfolio.theme.templateId).id}
                  onChange={(e) => {
                    const tpl = resolveTemplate(e.target.value as TemplateId);
                    applyChange((prev) => ({
                      ...prev,
                      theme: {
                        ...prev.theme,
                        templateId: tpl.id,
                        mode: tpl.defaultMode,
                        accentColor: tpl.accent,
                      },
                    }));
                    toast.success(`Switched to ${tpl.name}`);
                  }}
                  className="rounded-lg border border-[rgba(232,184,120,0.22)] bg-[#121620] px-2.5 py-1 font-mono text-xs text-[#E8B878] focus:border-[#E8B878] focus:outline-none cursor-pointer"
                >
                  {TEMPLATE_REGISTRY.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name} ({tpl.category})
                    </option>
                  ))}
                </select>
                <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#121620] p-0.5 text-xs">
                <button
                  type="button"
                  aria-label="Desktop preview"
                  onClick={() => setDeviceMode("desktop")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors cursor-pointer",
                    deviceMode === "desktop"
                      ? "bg-white/[0.1] text-[#F6EFE6]"
                      : "text-[#9C968E]"
                  )}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  Desktop
                </button>
                <button
                  type="button"
                  aria-label="Mobile 360px preview"
                  onClick={() => setDeviceMode("mobile")}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors cursor-pointer",
                    deviceMode === "mobile"
                      ? "bg-white/[0.1] text-[#F6EFE6]"
                      : "text-[#9C968E]"
                  )}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  360px
                </button>
              </div>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6">
            {previewMode === "resume" ? (
              <ATSResumePreview data={portfolio} />
            ) : (
              <div
                className={cn(
                  "mx-auto overflow-hidden rounded-2xl border border-[rgba(232,184,120,0.18)] transition-all duration-200",
                  deviceMode === "mobile" ? "w-[360px]" : "w-full"
                )}
              >
                <PortfolioRenderer
                  data={portfolio}
                  variant={resolveTemplate(portfolio.theme.templateId)}
                  theme={portfolio.theme}
                />
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function StudioEditorPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StudioSkeleton />
        </div>
      }
    >
      <StudioEditorContent />
    </Suspense>
  );
}
