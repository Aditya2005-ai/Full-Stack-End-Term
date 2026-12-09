"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ExternalLink, GitFork, Star } from "lucide-react";
import {
  ContactLinksPage,
  EmbeddedResumePage,
  ProjectsExplorerPage,
  TelemetryActivityPage,
  extractProjectKeyword,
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
  { key: "telemetry", label: "Tech Stack" },
  { key: "resume", label: "Resume" },
  { key: "contact", label: "Contact" },
];

export function EtoffeAtelierTemplate({
  data,
  theme,
  variant,
  onProjectClick,
}: PortfolioTemplateProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activePage, setActivePage] = useState<PortfolioPageKey>("overview");

  const featured = useMemo(
    () =>
      [...data.projects]
        .filter((p) => p.visible)
        .sort((a, b) => a.order - b.order)
        .slice(0, 6),
    [data.projects]
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const currentProject = featured[activeIdx] ?? featured[0];

  const palette: ThemePalette = {
    bg: variant?.bg || "#0C0D10",
    surface: variant?.surface || "#14161C",
    text: variant?.text || "#F5F0EA",
    muted: variant?.muted || "#9E9890",
    accent: theme.accentColor || variant?.accent || "#D8B48A",
    border: variant?.border || "rgba(216, 180, 138, 0.22)",
    isDark: true,
  };

  const bgKeyword = currentProject
    ? extractProjectKeyword(
        currentProject.name,
        currentProject.language,
        currentProject.techStack
      )
    : "ATELIER";

  return (
    <div
      className="min-h-full transition-colors duration-200"
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      {/* Multi-Page Top Editorial Navigation */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: `${palette.bg}E6`,
          borderColor: palette.border,
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => setActivePage("overview")}
            className="flex items-baseline gap-2.5 text-left cursor-pointer"
          >
            <span className="font-serif text-xl tracking-tight">
              {data.profile.name}
            </span>
            <span
              className="font-mono text-[11px] uppercase tracking-widest"
              style={{ color: palette.accent }}
            >
              @{data.profile.handle}
            </span>
          </button>

          <nav aria-label="Portfolio sections" className="flex flex-wrap items-center gap-1">
            {NAV_TABS.map((tab) => {
              const active = activePage === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActivePage(tab.key)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    active ? "font-semibold" : "opacity-75 hover:opacity-100"
                  )}
                  style={{
                    backgroundColor: active ? palette.accent : "transparent",
                    color: active ? "#0C0D10" : palette.text,
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Page Body with GPU-accelerated AnimatePresence */}
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            {activePage === "overview" && (
              <div className="space-y-10">
                {/* Editorial Bio Header */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-end">
                  <div className="lg:col-span-8 space-y-3">
                    <div
                      className="font-mono text-xs uppercase tracking-[0.24em]"
                      style={{ color: palette.accent }}
                    >
                      Étoffe Atelier · Curated Works
                    </div>
                    <h1 className="font-serif text-4xl leading-[1.04] tracking-tight sm:text-6xl">
                      {cleanResumeText(data.profile.headline)}
                    </h1>
                    <p
                      className="max-w-2xl text-sm leading-relaxed sm:text-base"
                      style={{ color: palette.muted }}
                    >
                      {cleanResumeText(data.profile.bio)}
                    </p>
                  </div>

                  <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setActivePage("resume")}
                      className="rounded-xl px-4 py-2.5 text-xs font-semibold transition-transform active:scale-95 cursor-pointer"
                      style={{
                        backgroundColor: palette.accent,
                        color: "#0C0D10",
                      }}
                    >
                      View 1-Page ATS Resume
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePage("projects")}
                      className="rounded-xl border px-4 py-2.5 text-xs font-medium transition-colors hover:bg-white/[0.05] cursor-pointer"
                      style={{ borderColor: palette.border }}
                    >
                      All Projects →
                    </button>
                  </div>
                </div>

                {/* Giant Oversized Background Typography + Foreground Showcase */}
                {currentProject && (
                  <section
                    aria-label="Featured repository showcase"
                    className="relative overflow-hidden rounded-3xl border px-6 py-12 sm:px-10 sm:py-16"
                    style={{
                      backgroundColor: palette.surface,
                      borderColor: palette.border,
                    }}
                  >
                    {/* Oversized Display Serif Backdrop — strictly pointer-events-none */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
                    >
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={bgKeyword}
                          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 0.085, scale: 1 }}
                          exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 1.03 }}
                          transition={{ duration: 0.25 }}
                          className="font-serif whitespace-nowrap text-[5rem] leading-none tracking-tight sm:text-[10rem] lg:text-[13rem]"
                          style={{ color: palette.accent }}
                        >
                          {bgKeyword}
                        </motion.span>
                      </AnimatePresence>
                    </div>

                    {/* Foreground Glass Editorial Card */}
                    <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
                      <div className="lg:col-span-7 space-y-4">
                        <div className="flex items-center gap-3 font-mono text-xs">
                          <span style={{ color: palette.accent }}>
                            ROOM {String(activeIdx + 1).padStart(2, "0")} /{" "}
                            {String(featured.length).padStart(2, "0")}
                          </span>
                          <span style={{ color: palette.muted }}>
                            · {currentProject.language || "Systems"}
                          </span>
                        </div>

                        <h2 className="font-serif text-3xl sm:text-5xl tracking-tight">
                          {currentProject.name}
                        </h2>

                        <p
                          className="text-sm leading-relaxed sm:text-base"
                          style={{ color: palette.muted }}
                        >
                          {cleanResumeText(
                            currentProject.aiSummary || currentProject.description
                          )}
                        </p>

                        {currentProject.atsBullets.length > 0 && (
                          <ul className="space-y-2 pt-1 text-xs leading-relaxed">
                            {currentProject.atsBullets.slice(0, 2).map((b, i) => (
                              <li key={i} className="flex gap-2.5">
                                <span style={{ color: palette.accent }}>—</span>
                                <span>{cleanResumeText(b)}</span>
                              </li>
                            ))}
                          </ul>
                        )}

                        <div className="flex flex-wrap items-center gap-4 pt-3 font-mono text-xs">
                          {sanitizeExternalUrl(currentProject.repoUrl) && (
                            <a
                              href={sanitizeExternalUrl(currentProject.repoUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => onProjectClick?.(currentProject.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 transition-colors hover:bg-white/[0.06]"
                              style={{ borderColor: palette.border }}
                            >
                              Inspect Repository <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                          {sanitizeExternalUrl(currentProject.liveUrl) && (
                            <a
                              href={sanitizeExternalUrl(currentProject.liveUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => onProjectClick?.(currentProject.id)}
                              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold"
                              style={{
                                backgroundColor: palette.accent,
                                color: "#0C0D10",
                              }}
                            >
                              Live Production <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      </div>

                      <div
                        className="lg:col-span-5 rounded-2xl border p-5 backdrop-blur-md space-y-4"
                        style={{
                          backgroundColor: "rgba(12, 13, 16, 0.72)",
                          borderColor: palette.border,
                        }}
                      >
                        <div className="flex items-center justify-between font-mono text-xs">
                          <span style={{ color: palette.muted }}>TELEMETRY</span>
                          <span style={{ color: palette.accent }}>
                            ATS {currentProject.score}/100
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 font-mono">
                          <div className="rounded-xl border border-white/[0.08] p-3">
                            <div className="text-[10px]" style={{ color: palette.muted }}>
                              STARS
                            </div>
                            <div className="mt-1 flex items-center gap-1.5 text-lg font-bold">
                              <Star className="h-4 w-4" style={{ color: palette.accent }} />
                              {formatCompactNumber(currentProject.stars)}
                            </div>
                          </div>
                          <div className="rounded-xl border border-white/[0.08] p-3">
                            <div className="text-[10px]" style={{ color: palette.muted }}>
                              FORKS
                            </div>
                            <div className="mt-1 flex items-center gap-1.5 text-lg font-bold">
                              <GitFork className="h-4 w-4" style={{ color: palette.muted }} />
                              {formatCompactNumber(currentProject.forks)}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {currentProject.techStack.map((t) => (
                            <span
                              key={t}
                              className="rounded-md border px-2 py-0.5 font-mono text-[11px]"
                              style={{ borderColor: palette.border }}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>
                )}

                {/* Horizontal Numbered "Featured Rooms / Projects" Strip */}
                <div className="space-y-3">
                  <div
                    className="font-mono text-[11px] uppercase tracking-[0.22em]"
                    style={{ color: palette.muted }}
                  >
                    Featured Rooms · Select Project
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {featured.map((proj, idx) => {
                      const active = idx === activeIdx;
                      return (
                        <button
                          key={proj.id}
                          type="button"
                          onMouseEnter={() => setActiveIdx(idx)}
                          onClick={() => setActiveIdx(idx)}
                          className={cn(
                            "rounded-2xl border p-3.5 text-left transition-all duration-150 cursor-pointer",
                            active ? "-translate-y-0.5" : "opacity-75 hover:opacity-100"
                          )}
                          style={{
                            backgroundColor: active
                              ? "rgba(216, 180, 138, 0.14)"
                              : palette.surface,
                            borderColor: active ? palette.accent : palette.border,
                          }}
                        >
                          <div
                            className="font-mono text-[11px]"
                            style={{ color: palette.accent }}
                          >
                            {String(idx + 1).padStart(2, "0")}
                          </div>
                          <div className="mt-1 truncate text-xs font-semibold">
                            {proj.name}
                          </div>
                          <div
                            className="mt-0.5 font-mono text-[10px]"
                            style={{ color: palette.muted }}
                          >
                            {proj.language} · {formatCompactNumber(proj.stars)}★
                          </div>
                        </button>
                      );
                    })}
                  </div>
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
