"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Globe,
  Loader2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { PortfolioRenderer } from "@/components/templates/PortfolioRenderer";
import { ATSResumePreview } from "@/components/resume/ATSResumePreview";
import { ATSScoreCard } from "@/components/resume/ATSScoreCard";
import { StudioSkeleton, ErrorRetryCard } from "@/components/ui/SkeletonLoaders";
import { getStoredToken, portfolioApi } from "@/lib/api";
import { calculateLiveATS } from "@/lib/atsCalculator";
import { parseGitHubInput } from "@/lib/parseGitHubInput";
import { TEMPLATE_REGISTRY, resolveTemplate } from "@/lib/templateRegistry";
import { cn } from "@/lib/utils";
import type { ATSSuggestion, PortfolioData, TemplateId } from "@/types/portfolio";

export default function InstantPreviewPage() {
  const router = useRouter();
  const params = useParams<{ username: string }>();
  const rawParam = decodeURIComponent(params?.username || "");

  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"resume" | "portfolio">("resume");
  const [templateId, setTemplateId] = useState<TemplateId>("etoffe-atelier");
  const [claiming, setClaiming] = useState(false);

  async function loadRealPreview() {
    const parsed = parseGitHubInput(rawParam);
    if (!parsed.ok) {
      setError(parsed.error);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await portfolioApi.getPreviewByInput(parsed.username);
      setPortfolio(data);
      setTemplateId(data.theme.templateId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to fetch live GitHub profile."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRealPreview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawParam]);

  function handleApplySuggestion(sug: ATSSuggestion) {
    setPortfolio((prev) => {
      if (!prev) return prev;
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
    toast.success("Applied ATS tip to resume preview");
  }

  async function handleClaimInStudio() {
    if (!portfolio) return;
    const token = getStoredToken();
    if (!token) {
      router.push(
        `/login?next=${encodeURIComponent(`/app/editor?claim=${portfolio.githubUsername}`)}`
      );
      return;
    }
    setClaiming(true);
    try {
      await portfolioApi.claimPortfolio(portfolio.githubUsername);
      toast.success(`Claimed @${portfolio.githubUsername} in Studio`);
      router.push("/app/editor");
    } catch {
      router.push(`/app/editor?claim=${encodeURIComponent(portfolio.githubUsername)}`);
    } finally {
      setClaiming(false);
    }
  }

  const liveTotal = portfolio ? calculateLiveATS(portfolio).total : 0;

  return (
    <div className="min-h-screen bg-[#0B0D12] text-[#F6EFE6]">
      {/* Sticky Dual Studio Preview Bar */}
      <header className="sticky top-0 z-40 border-b border-[rgba(232,184,120,0.18)] bg-[#0B0D12]/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(232,184,120,0.2)] bg-[#121620] px-3 py-1.5 text-xs text-[#9C968E] hover:text-[#F6EFE6]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              New URL
            </Link>
            <div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="text-[#34D399]">LIVE GITHUB</span>
                <span className="text-[#F6EFE6]">@{portfolio?.githubUsername || rawParam}</span>
              </div>
              <p className="hidden text-[11px] text-[#9C968E] sm:block">
                Real-time GitHub REST synthesis · No dummy data
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Primary Tab Switcher: ATS Resume vs Live Portfolio */}
            <div className="inline-flex rounded-xl border border-[rgba(232,184,120,0.2)] bg-[#121620] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab("resume")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors cursor-pointer",
                  activeTab === "resume"
                    ? "bg-[#E8B878] text-[#0B0D12] font-semibold"
                    : "text-[#9C968E] hover:text-[#F6EFE6]"
                )}
              >
                <FileText className="h-3.5 w-3.5" />
                ATS Resume
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("portfolio")}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors cursor-pointer",
                  activeTab === "portfolio"
                    ? "bg-[#E8B878] text-[#0B0D12] font-semibold"
                    : "text-[#9C968E] hover:text-[#F6EFE6]"
                )}
              >
                <Globe className="h-3.5 w-3.5" />
                Live Portfolio
              </button>
            </div>

            {activeTab === "portfolio" && (
              <select
                aria-label="Select portfolio template"
                value={resolveTemplate(templateId).id}
                onChange={(e) => setTemplateId(e.target.value as TemplateId)}
                className="rounded-xl border border-[rgba(232,184,120,0.22)] bg-[#121620] px-3 py-1.5 font-mono text-xs text-[#E8B878] focus:border-[#E8B878] focus:outline-none cursor-pointer"
              >
                {TEMPLATE_REGISTRY.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name} · {tpl.category}
                  </option>
                ))}
              </select>
            )}

            {portfolio && (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#34D399]/35 bg-[#34D399]/10 px-3 py-1.5 font-mono text-xs font-semibold text-[#34D399]">
                <Sparkles className="h-3.5 w-3.5" />
                ATS {liveTotal}/100
              </span>
            )}

            <button
              type="button"
              onClick={handleClaimInStudio}
              disabled={!portfolio || claiming}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E8B878] px-3.5 py-1.5 text-xs font-semibold text-[#0B0D12] hover:bg-[#F3D3A3] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {claiming && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Edit &amp; Publish in Studio</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {loading ? (
          <StudioSkeleton />
        ) : error || !portfolio ? (
          <ErrorRetryCard
            title="Could not load GitHub profile"
            message={error || "Profile unavailable"}
            onRetry={loadRealPreview}
          />
        ) : activeTab === "resume" ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-4 space-y-4">
              <ATSScoreCard
                ats={portfolio.ats}
                portfolio={portfolio}
                onApplySuggestion={handleApplySuggestion}
              />

              {/* Quick Inline Summary Editor for Instant Preview */}
              <div className="rounded-2xl border border-[rgba(232,184,120,0.18)] bg-[#121620] p-4 space-y-3">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[#E8B878]">
                  Quick Resume Tune
                </div>
                <div>
                  <label className="block text-xs text-[#9C968E] mb-1">
                    Summary Bio
                  </label>
                  <textarea
                    rows={3}
                    value={portfolio.profile.bio}
                    onChange={(e) =>
                      setPortfolio((prev) =>
                        prev
                          ? {
                              ...prev,
                              profile: { ...prev.profile, bio: e.target.value },
                            }
                          : prev
                      )
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] p-2.5 text-xs text-[#F6EFE6] focus:border-[#E8B878] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#9C968E] mb-1">
                    Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={portfolio.skills.join(", ")}
                    onChange={(e) =>
                      setPortfolio((prev) =>
                        prev
                          ? {
                              ...prev,
                              skills: e.target.value
                                .split(",")
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }
                          : prev
                      )
                    }
                    className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D12] px-2.5 py-2 font-mono text-xs text-[#F6EFE6] focus:border-[#E8B878] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <ATSResumePreview data={portfolio} />
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[rgba(232,184,120,0.2)]">
            <PortfolioRenderer
              data={portfolio}
              variant={resolveTemplate(templateId)}
              theme={{
                ...portfolio.theme,
                templateId,
                mode: resolveTemplate(templateId).defaultMode,
                accentColor: resolveTemplate(templateId).accent,
              }}
            />
          </div>
        )}
      </main>
    </div>
  );
}
