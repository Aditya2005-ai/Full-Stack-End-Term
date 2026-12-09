"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Compass, ExternalLink, Star } from "lucide-react";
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

export function AerieContourTemplate({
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

  const palette: ThemePalette = {
    bg: variant?.bg || "#07090E",
    surface: variant?.surface || "#10141E",
    text: variant?.text || "#F6EFE6",
    muted: variant?.muted || "#9C968E",
    accent: theme.accentColor || variant?.accent || "#E8B878",
    border: variant?.border || "rgba(232, 184, 120, 0.22)",
    isDark: true,
  };

  return (
    <div
      className="relative min-h-full overflow-hidden transition-colors duration-200"
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      {/* Topographic Gold Contour SVG Backdrop — strictly pointer-events-none */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 420"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-14 h-80 w-full opacity-25"
      >
        <path
          d="M0,280 Q280,110 580,220 T1200,150"
          fill="none"
          stroke={palette.accent}
          strokeWidth="1.4"
        />
        <path
          d="M0,330 Q320,160 620,260 T1200,210"
          fill="none"
          stroke={palette.accent}
          strokeWidth="1.1"
          opacity="0.7"
        />
        <path
          d="M0,380 Q360,210 660,310 T1200,270"
          fill="none"
          stroke="#4ADE80"
          strokeWidth="0.9"
          opacity="0.45"
        />
      </svg>

      {/* Top Navigation */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: `${palette.bg}EA`,
          borderColor: palette.border,
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => setActivePage("overview")}
            className="flex items-center gap-2.5 cursor-pointer"
          >
            <Compass className="h-4 w-4" style={{ color: palette.accent }} />
            <span className="font-serif text-xl">{data.profile.name}</span>
          </button>

          <nav aria-label="Portfolio sections" className="flex flex-wrap gap-1">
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
                    color: active ? "#07090E" : palette.text,
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 py-10 sm:px-8 space-y-10">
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
                {/* Golden-Hour Horizon Hero */}
                <section
                  className="rounded-3xl border p-8 sm:p-12"
                  style={{
                    borderColor: palette.border,
                    background:
                      "linear-gradient(155deg, rgba(234,208,184,0.16) 0%, rgba(16,20,30,0.92) 55%, rgba(7,9,14,0.98) 100%)",
                  }}
                >
                  <div
                    className="font-mono text-xs uppercase tracking-[0.22em]"
                    style={{ color: palette.accent }}
                  >
                    ▲ Elevation Profile · @{data.profile.handle}
                  </div>
                  <h1 className="mt-4 font-serif text-4xl leading-[1.05] tracking-tight sm:text-6xl">
                    {cleanResumeText(data.profile.headline)}
                  </h1>
                  <p
                    className="mt-4 max-w-2xl text-sm leading-relaxed sm:text-base"
                    style={{ color: palette.muted }}
                  >
                    {cleanResumeText(data.profile.bio)}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setActivePage("resume")}
                      className="rounded-xl px-4 py-2.5 text-xs font-semibold cursor-pointer"
                      style={{ backgroundColor: palette.accent, color: "#07090E" }}
                    >
                      1-Page ATS Resume ({data.ats.total}/100)
                    </button>
                    <button
                      type="button"
                      onClick={() => setActivePage("projects")}
                      className="rounded-xl border px-4 py-2.5 text-xs font-medium cursor-pointer"
                      style={{ borderColor: palette.border }}
                    >
                      Explore Milestones →
                    </button>
                  </div>
                </section>

                {/* Numbered Elevation Milestones */}
                <section className="space-y-4">
                  <div
                    className="font-mono text-xs uppercase tracking-[0.2em]"
                    style={{ color: palette.accent }}
                  >
                    Elevation Milestones
                  </div>
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                    {featured.slice(0, 3).map((proj, idx) => {
                      const repoHref = sanitizeExternalUrl(proj.repoUrl);
                      const liveHref = sanitizeExternalUrl(proj.liveUrl);
                      return (
                        <article
                          key={proj.id}
                          className="flex flex-col justify-between rounded-2xl border p-6"
                          style={{
                            backgroundColor: palette.surface,
                            borderColor: palette.border,
                          }}
                        >
                          <div>
                            <div className="flex items-center justify-between font-mono text-xs">
                              <span style={{ color: palette.accent }}>
                                ▲ {String(idx + 1).padStart(2, "0")} ·{" "}
                                {proj.language || "CORE"}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Star className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                                {formatCompactNumber(proj.stars)}
                              </span>
                            </div>
                            <h2 className="mt-3 font-serif text-2xl">{proj.name}</h2>
                            <p
                              className="mt-2 text-xs leading-relaxed"
                              style={{ color: palette.muted }}
                            >
                              {cleanResumeText(proj.aiSummary || proj.description)}
                            </p>
                          </div>

                          <div
                            className="mt-5 flex items-center gap-4 border-t pt-3 font-mono text-xs"
                            style={{ borderColor: palette.border }}
                          >
                            {repoHref && (
                              <a
                                href={repoHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => onProjectClick?.(proj.id)}
                                className="inline-flex items-center gap-1 hover:underline"
                              >
                                Source <ArrowUpRight className="h-3 w-3" />
                              </a>
                            )}
                            {liveHref && (
                              <a
                                href={liveHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => onProjectClick?.(proj.id)}
                                className="inline-flex items-center gap-1 font-semibold hover:underline"
                                style={{ color: palette.accent }}
                              >
                                Demo <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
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
