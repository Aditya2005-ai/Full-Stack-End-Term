"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Code2,
  ExternalLink,
  Star,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import {
  ContactLinksPage,
  EmbeddedResumePage,
  ProjectsExplorerPage,
  TelemetryActivityPage,
  type PortfolioPageKey,
  type ThemePalette,
} from "./shared/PortfolioPages";
import {
  cleanResumeText,
  cn,
  formatCompactNumber,
  sanitizeExternalUrl,
} from "@/lib/utils";
import type { PortfolioTemplateProps } from "./types";

const NAV_TABS: Array<{ key: PortfolioPageKey; label: string }> = [
  { key: "overview", label: "Overview" },
  { key: "projects", label: "Projects" },
  { key: "telemetry", label: "Tech & Activity" },
  { key: "resume", label: "ATS Resume" },
  { key: "contact", label: "Contact" },
];

export function MonolithBentoTemplate({
  data,
  theme,
  variant,
  onProjectClick,
}: PortfolioTemplateProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activePage, setActivePage] = useState<PortfolioPageKey>("overview");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [chartMounted, setChartMounted] = useState(false);

  useEffect(() => {
    setChartMounted(true);
  }, []);

  const visibleProjects = useMemo(
    () =>
      [...data.projects]
        .filter((p) => p.visible)
        .sort((a, b) => a.order - b.order),
    [data.projects]
  );

  const palette: ThemePalette = {
    bg: variant?.bg || "#0B0D12",
    surface: variant?.surface || "#12151E",
    text: variant?.text || "#F6EFE6",
    muted: variant?.muted || "#94A3B8",
    accent: theme.accentColor || variant?.accent || "#E8B878",
    border: variant?.border || "rgba(255, 255, 255, 0.1)",
    isDark: true,
  };

  const totalStars = data.projects.reduce((s, p) => s + p.stars, 0);

  return (
    <div
      className="min-h-full transition-colors duration-200"
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      {/* Top Bar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: `${palette.bg}EA`,
          borderColor: palette.border,
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
          <button
            type="button"
            onClick={() => setActivePage("overview")}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.profile.avatarUrl}
              alt={data.profile.name}
              className="h-7 w-7 rounded-lg object-cover border border-white/15"
            />
            <span className="text-sm font-semibold">{data.profile.name}</span>
          </button>

          <nav aria-label="Portfolio navigation" className="flex flex-wrap gap-1">
            {NAV_TABS.map((tab) => {
              const active = activePage === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActivePage(tab.key)}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    active ? "font-semibold" : "opacity-75 hover:opacity-100"
                  )}
                  style={{
                    backgroundColor: active ? palette.accent : "transparent",
                    color: active ? "#0B0D12" : palette.text,
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            {activePage === "overview" && (
              <div className="space-y-5">
                {/* Top Asymmetric Bento Row */}
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <div
                    className="rounded-3xl border p-7 lg:col-span-8 space-y-4"
                    style={{
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    }}
                  >
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                      <span
                        className="rounded-full px-2.5 py-0.5"
                        style={{
                          backgroundColor: `${palette.accent}22`,
                          color: palette.accent,
                        }}
                      >
                        @{data.profile.handle}
                      </span>
                      {data.profile.openToWork && (
                        <span className="rounded-full bg-[#34D399]/15 px-2.5 py-0.5 text-[#34D399]">
                          Open for {data.profile.targetRole}
                        </span>
                      )}
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                      {data.profile.name}
                    </h1>
                    <p className="text-sm font-medium" style={{ color: palette.accent }}>
                      {cleanResumeText(data.profile.headline)}
                    </p>
                    <p className="text-sm leading-relaxed" style={{ color: palette.muted }}>
                      {cleanResumeText(data.profile.bio)}
                    </p>
                  </div>

                  {/* Right KPI + Language Ring */}
                  <div
                    className="rounded-3xl border p-5 lg:col-span-4 flex flex-col justify-between gap-4"
                    style={{
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    }}
                  >
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-3">
                        <div className="font-mono text-[10px]" style={{ color: palette.muted }}>
                          STARS
                        </div>
                        <div className="mt-1 font-mono text-xl font-bold">
                          {formatCompactNumber(totalStars)}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-3">
                        <div className="font-mono text-[10px]" style={{ color: palette.muted }}>
                          ATS
                        </div>
                        <div className="mt-1 font-mono text-xl font-bold text-[#34D399]">
                          {data.ats.total}/100
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="h-24 w-24 shrink-0">
                        {chartMounted ? (
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={data.languages}
                                dataKey="percentage"
                                nameKey="name"
                                innerRadius={24}
                                outerRadius={40}
                                paddingAngle={3}
                                stroke="none"
                              >
                                {data.languages.map((l) => (
                                  <Cell key={l.name} fill={l.color} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        ) : (
                          <div className="h-full w-full rounded-full border-4 border-white/10" />
                        )}
                      </div>
                      <div className="flex-1 space-y-1 font-mono text-[11px]">
                        <div className="flex items-center gap-1 opacity-75 mb-1">
                          <Code2 className="h-3.5 w-3.5" /> Stack
                        </div>
                        {data.languages.slice(0, 3).map((l) => (
                          <div key={l.name} className="flex justify-between">
                            <span>{l.name}</span>
                            <span style={{ color: palette.muted }}>{l.percentage}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bento Project Cards with Expandable Case Drawers */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {visibleProjects.slice(0, 4).map((proj) => {
                    const isExpanded = expandedId === proj.id;
                    const repoHref = sanitizeExternalUrl(proj.repoUrl);
                    const liveHref = sanitizeExternalUrl(proj.liveUrl);

                    return (
                      <article
                        key={proj.id}
                        className="rounded-3xl border p-6 flex flex-col justify-between transition-colors hover:border-[rgba(232,184,120,0.4)]"
                        style={{
                          backgroundColor: palette.surface,
                          borderColor: palette.border,
                        }}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 font-mono text-xs">
                            <span style={{ color: palette.accent }}>
                              {proj.language}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Star className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                              {formatCompactNumber(proj.stars)}
                            </span>
                          </div>

                          <h2 className="mt-2 text-xl font-bold">{proj.name}</h2>
                          <p
                            className="mt-2 text-xs leading-relaxed sm:text-sm"
                            style={{ color: palette.muted }}
                          >
                            {cleanResumeText(proj.aiSummary || proj.description)}
                          </p>

                          {isExpanded && proj.atsBullets.length > 0 && (
                            <ul className="mt-3 space-y-1.5 border-t border-white/[0.08] pt-3 text-xs">
                              {proj.atsBullets.map((b, i) => (
                                <li key={i} className="flex gap-2">
                                  <span style={{ color: palette.accent }}>▸</span>
                                  <span>{cleanResumeText(b)}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-3.5 text-xs font-mono">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId(isExpanded ? null : proj.id)
                            }
                            className="inline-flex items-center gap-1 text-[#94A3B8] hover:text-white cursor-pointer"
                          >
                            {isExpanded ? (
                              <>
                                Less <ChevronUp className="h-3.5 w-3.5" />
                              </>
                            ) : (
                              <>
                                Details <ChevronDown className="h-3.5 w-3.5" />
                              </>
                            )}
                          </button>

                          <div className="flex items-center gap-3">
                            {repoHref && (
                              <a
                                href={repoHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => onProjectClick?.(proj.id)}
                                className="inline-flex items-center gap-1 hover:underline"
                              >
                                Repo <ArrowUpRight className="h-3.5 w-3.5" />
                              </a>
                            )}
                            {liveHref && (
                              <a
                                href={liveHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => onProjectClick?.(proj.id)}
                                className="inline-flex items-center gap-1 font-semibold"
                                style={{ color: palette.accent }}
                              >
                                Live <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {activePage === "projects" && (
              <ProjectsExplorerPage
                data={data}
                palette={palette}
                onProjectClick={onProjectClick}
              />
            )}

            {activePage === "telemetry" && (
              <TelemetryActivityPage data={data} palette={palette} />
            )}

            {activePage === "resume" && (
              <EmbeddedResumePage data={data} palette={palette} />
            )}

            {activePage === "contact" && (
              <ContactLinksPage data={data} palette={palette} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
