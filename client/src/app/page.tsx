"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileText,
  Gauge,
  Layers,
  RefreshCw,
} from "lucide-react";
import { Navbar } from "@/components/ui/Navbar";
import { CinematicScrollWorld } from "@/components/3d/CinematicScrollWorld";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import { parseGitHubInput } from "@/lib/parseGitHubInput";
import { TEMPLATE_REGISTRY } from "@/lib/templateRegistry";

const CORE_FEATURES = [
  {
    icon: Cpu,
    title: "Real GitHub REST + ETag Caching",
    metric: "304 Cache Hit",
    description:
      "Fetches live repositories, READMEs, and languages via @octokit/rest with conditional If-None-Match caching and 24h MongoDB TTL snapshots.",
  },
  {
    icon: Gauge,
    title: "Repo-Calculated ATS Score (0–100)",
    metric: "4 Real Axes",
    description:
      "Evaluates Action Verbs & Impact (30), Tech Keyword Match (25), Live Demo Links (25), and Commit Recency (20) with actionable fixes.",
  },
  {
    icon: FileText,
    title: "1-Page Selectable ATS PDF",
    metric: "React-PDF A4",
    description:
      "Exports a single-column, zero-table, parser-safe PDF resume directly from your live GitHub projects and inline Studio edits.",
  },
  {
    icon: RefreshCw,
    title: "Non-Destructive GitHub Sync",
    metric: "Edited Lock",
    description:
      "Custom bios, project order (dnd-kit), and tuned resume bullets stay protected whenever you re-sync stars and commits.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  const [bottomInput, setBottomInput] = useState("");
  const [bottomError, setBottomError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleBottomSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = parseGitHubInput(bottomInput);
    if (!parsed.ok) {
      setBottomError(parsed.error);
      return;
    }
    setBottomError(null);
    setSubmitting(true);
    router.push(`/preview/${encodeURIComponent(parsed.username)}`);
  }

  return (
    <div className="min-h-screen bg-[#07090E] text-[#F6EFE6]">
      <Navbar variant="overlay" />

      {/* Full 5-Chapter Aerie Scroll-Scrubbed 3D Experience */}
      <CinematicScrollWorld />

      {/* Post-Film Real Product Sections */}
      <div className="relative z-20 bg-[#07090E] pb-24">
        {/* 6 Portfolio Templates Overview */}
        <section
          id="templates"
          aria-labelledby="templates-heading"
          className="mx-auto max-w-6xl px-4 py-20 sm:px-6"
        >
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#E8B878]">
                <Layers className="h-3.5 w-3.5" />
                <span>Multi-Page Luxury Architecture · 6 Flagship Templates</span>
              </div>
              <h2
                id="templates-heading"
                className="mt-2 font-serif text-4xl tracking-tight text-[#F6EFE6] sm:text-5xl"
              >
                Étoffe, Odaline &amp; 4 signature engines.
              </h2>
            </div>

            <Link
              href="/preview/torvalds"
              className="inline-flex items-center gap-2 rounded-xl border border-[rgba(232,184,120,0.28)] bg-[#0E1118] px-4 py-2 text-xs font-medium text-[#E8B878] hover:bg-[#E8B878] hover:text-[#07090E] transition-colors"
            >
              <span>Preview Live with @torvalds</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEMPLATE_REGISTRY.map((tpl) => (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-2xl border border-[rgba(232,184,120,0.18)] bg-[#0E1118] p-5 transition-colors hover:border-[rgba(232,184,120,0.4)]"
              >
                <div>
                  <div
                    className="mb-4 flex h-20 items-end justify-between rounded-xl border p-3"
                    style={{
                      backgroundColor: tpl.bg,
                      borderColor: tpl.border,
                      color: tpl.text,
                    }}
                  >
                    <div>
                      <div
                        className="font-mono text-[10px] uppercase tracking-wider"
                        style={{ color: tpl.accent }}
                      >
                        {tpl.engine}
                      </div>
                      <div className="text-sm font-semibold">{tpl.name}</div>
                    </div>
                    <span
                      className="h-4 w-4 rounded-full border border-white/20"
                      style={{ backgroundColor: tpl.accent }}
                    />
                  </div>
                  <p className="text-xs leading-relaxed text-[#9C968E]">
                    {tpl.subtitle}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3 text-[11px] font-mono text-[#9C968E]">
                  <span>{tpl.category}</span>
                  <span className="inline-flex items-center gap-1 text-[#34D399]">
                    <CheckCircle2 className="h-3.5 w-3.5" /> 5-Page Interactive
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Core Architecture Cards */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {CORE_FEATURES.map((card) => {
              const Icon = card.icon;
              return (
                <SpotlightCard key={card.title} className="p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[rgba(232,184,120,0.14)] text-[#E8B878]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-[rgba(232,184,120,0.2)] bg-[#07090E] px-3 py-1 font-mono text-[11px] text-[#4ADE80]">
                      {card.metric}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[#F6EFE6]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9C968E]">
                    {card.description}
                  </p>
                </SpotlightCard>
              );
            })}
          </div>
        </section>

        {/* Final Instant GitHub URL Launcher */}
        <section className="mx-auto max-w-4xl px-4 pt-12 sm:px-6">
          <SpotlightCard className="p-8 sm:p-12 text-center space-y-5">
            <h2 className="font-serif text-4xl tracking-tight text-[#F6EFE6] sm:text-5xl">
              Generate your real ATS Resume &amp; Portfolio.
            </h2>
            <p className="mx-auto max-w-xl text-sm text-[#9C968E]">
              Paste any public GitHub profile URL below to fetch live repositories from the GitHub REST API.
            </p>

            <form
              onSubmit={handleBottomSubmit}
              noValidate
              className="mx-auto max-w-lg space-y-2"
            >
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="flex flex-1 items-center gap-2.5 rounded-xl border border-[rgba(232,184,120,0.28)] bg-[#07090E] px-3.5">
                  <GitHubIcon className="h-4 w-4 shrink-0 text-[#E8B878]" />
                  <input
                    type="text"
                    value={bottomInput}
                    onChange={(e) => {
                      setBottomInput(e.target.value);
                      if (bottomError) setBottomError(null);
                    }}
                    placeholder="https://github.com/torvalds"
                    aria-label="GitHub profile URL or username"
                    className="min-h-[46px] w-full bg-transparent font-mono text-xs text-[#F6EFE6] placeholder:text-[#9C968E] focus:outline-none"
                  />
                </div>
                <MagneticButton type="submit" variant="primary" isLoading={submitting}>
                  <span>{submitting ? "Fetching..." : "Generate Now"}</span>
                  {!submitting && <ArrowRight className="h-4 w-4" />}
                </MagneticButton>
              </div>
              {bottomError && (
                <p role="alert" className="font-mono text-xs text-[#EF4444]">
                  {bottomError}
                </p>
              )}
            </form>
          </SpotlightCard>
        </section>
      </div>
    </div>
  );
}
