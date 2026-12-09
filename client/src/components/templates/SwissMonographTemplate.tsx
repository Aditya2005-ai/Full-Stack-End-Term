"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ExternalLink, Star } from "lucide-react";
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
  { key: "overview", label: "01 Overview" },
  { key: "projects", label: "02 Projects" },
  { key: "telemetry", label: "03 Activity" },
  { key: "resume", label: "04 Resume" },
  { key: "contact", label: "05 Contact" },
];

export function SwissMonographTemplate({
  data,
  theme,
  variant,
  onProjectClick,
}: PortfolioTemplateProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activePage, setActivePage] = useState<PortfolioPageKey>("overview");

  const visibleProjects = useMemo(
    () =>
      [...data.projects]
        .filter((p) => p.visible)
        .sort((a, b) => a.order - b.order),
    [data.projects]
  );

  const palette: ThemePalette = {
    bg: variant?.bg || "#FAFAF9",
    surface: variant?.surface || "#FFFFFF",
    text: variant?.text || "#0A0A0A",
    muted: variant?.muted || "#525252",
    accent: theme.accentColor && theme.accentColor !== "#E8B878"
      ? theme.accentColor
      : variant?.accent || "#0A0A0A",
    border: variant?.border || "rgba(10, 10, 10, 0.16)",
    isDark: false,
  };

  return (
    <div
      className="min-h-full transition-colors duration-200"
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      {/* 1px Hairline Swiss Masthead */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: `${palette.bg}F0`,
          borderColor: palette.border,
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => setActivePage("overview")}
            className="font-mono text-xs font-bold uppercase tracking-[0.2em] cursor-pointer"
          >
            {data.profile.name} — @{data.profile.handle}
          </button>

          <nav aria-label="Monograph sections" className="flex flex-wrap gap-1">
            {NAV_TABS.map((tab) => {
              const active = activePage === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActivePage(tab.key)}
                  className={cn(
                    "border px-3 py-1.5 font-mono text-[11px] uppercase transition-colors cursor-pointer",
                    active ? "font-bold" : "opacity-70 hover:opacity-100"
                  )}
                  style={{
                    borderColor: active ? palette.text : "transparent",
                    backgroundColor: active ? palette.text : "transparent",
                    color: active ? palette.bg : palette.text,
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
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
                {/* Split Swiss Hero */}
                <section
                  className="grid grid-cols-1 gap-8 border-b pb-10 lg:grid-cols-12"
                  style={{ borderColor: palette.border }}
                >
                  <div className="lg:col-span-8 space-y-4">
                    <div className="font-mono text-xs uppercase tracking-[0.2em]">
                      MONOGRAPH // ATS {data.ats.total}/100
                    </div>
                    <h1 className="text-4xl font-black tracking-tight sm:text-6xl leading-[0.98]">
                      {cleanResumeText(data.profile.headline)}
                    </h1>
                  </div>
                  <div className="lg:col-span-4 flex flex-col justify-between gap-4">
                    <p className="text-sm leading-relaxed" style={{ color: palette.muted }}>
                      {cleanResumeText(data.profile.bio)}
                    </p>
                    <div className="flex flex-wrap gap-2 font-mono text-xs">
                      <button
                        type="button"
                        onClick={() => setActivePage("resume")}
                        className="border px-4 py-2 font-bold uppercase cursor-pointer"
                        style={{
                          borderColor: palette.text,
                          backgroundColor: palette.text,
                          color: palette.bg,
                        }}
                      >
                        ATS Resume PDF
                      </button>
                      <button
                        type="button"
                        onClick={() => setActivePage("projects")}
                        className="border px-4 py-2 font-bold uppercase cursor-pointer"
                        style={{ borderColor: palette.text }}
                      >
                        Archive ({visibleProjects.length})
                      </button>
                    </div>
                  </div>
                </section>

                {/* Split-Column Case Studies with 1px Hairlines */}
                <section className="divide-y" style={{ borderColor: palette.border }}>
                  {visibleProjects.slice(0, 4).map((proj, idx) => {
                    const repoHref = sanitizeExternalUrl(proj.repoUrl);
                    const liveHref = sanitizeExternalUrl(proj.liveUrl);

                    return (
                      <article
                        key={proj.id}
                        className="grid grid-cols-1 gap-6 py-8 md:grid-cols-12"
                      >
                        <div className="md:col-span-4 space-y-2">
                          <div className="font-mono text-3xl font-black">
                            {String(idx + 1).padStart(2, "0")}
                          </div>
                          <h2 className="text-xl font-bold">{proj.name}</h2>
                          <div
                            className="flex items-center gap-3 font-mono text-xs"
                            style={{ color: palette.muted }}
                          >
                            <span>{proj.language}</span>
                            <span className="inline-flex items-center gap-1">
                              <Star className="h-3.5 w-3.5" />
                              {formatCompactNumber(proj.stars)}
                            </span>
                          </div>
                        </div>

                        <div className="md:col-span-8 space-y-3">
                          <p className="text-sm leading-relaxed">
                            {cleanResumeText(proj.aiSummary || proj.description)}
                          </p>
                          {proj.atsBullets.length > 0 && (
                            <ul
                              className="space-y-1 text-xs leading-relaxed"
                              style={{ color: palette.muted }}
                            >
                              {proj.atsBullets.slice(0, 2).map((b, i) => (
                                <li key={i}>— {cleanResumeText(b)}</li>
                              ))}
                            </ul>
                          )}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 font-mono text-xs">
                            <div className="flex flex-wrap gap-1.5">
                              {proj.techStack.slice(0, 4).map((t) => (
                                <span
                                  key={t}
                                  className="border px-2 py-0.5 text-[11px]"
                                  style={{ borderColor: palette.border }}
                                >
                                  {t}
                                </span>
                              ))}
                            </div>
                            <div className="flex gap-4 font-bold uppercase">
                              {repoHref && (
                                <a
                                  href={repoHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => onProjectClick?.(proj.id)}
                                  className="inline-flex items-center gap-1 underline"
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
                                  className="inline-flex items-center gap-1 underline"
                                >
                                  Demo <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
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
