"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  GitFork,
  Star,
} from "lucide-react";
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
  { key: "overview", label: "Showcase" },
  { key: "projects", label: "All Projects" },
  { key: "telemetry", label: "Skills" },
  { key: "resume", label: "Resume" },
  { key: "contact", label: "Contact" },
];

export function OdalineRunwayTemplate({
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
    bg: variant?.bg || "#F6F2EC",
    surface: variant?.surface || "#FFFDF9",
    text: variant?.text || "#18181B",
    muted: variant?.muted || "#6B655D",
    accent: theme.accentColor || variant?.accent || "#B48A5A",
    border: variant?.border || "rgba(24, 24, 27, 0.12)",
    isDark: false,
  };

  function stepQueue(dir: -1 | 1) {
    if (featured.length === 0) return;
    setActiveIdx((prev) => (prev + dir + featured.length) % featured.length);
  }

  return (
    <div
      className="min-h-full transition-colors duration-200"
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      {/* Top Gallery Navigation */}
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
            className="flex items-baseline gap-2.5 cursor-pointer"
          >
            <span className="font-serif text-2xl tracking-tight">
              {data.profile.name}
            </span>
            <span
              className="font-mono text-[11px] uppercase tracking-widest"
              style={{ color: palette.accent }}
            >
              Lookbook
            </span>
          </button>

          <nav aria-label="Gallery navigation" className="flex flex-wrap items-center gap-1">
            {NAV_TABS.map((tab) => {
              const active = activePage === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActivePage(tab.key)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    active ? "font-semibold" : "opacity-70 hover:opacity-100"
                  )}
                  style={{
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
                {/* Editorial Intro */}
                <div className="border-b pb-8" style={{ borderColor: palette.border }}>
                  <div
                    className="font-mono text-xs uppercase tracking-[0.22em]"
                    style={{ color: palette.accent }}
                  >
                    Odaline Runway · @{data.profile.handle}
                  </div>
                  <h1 className="mt-3 font-serif text-4xl leading-[1.04] tracking-tight sm:text-6xl">
                    {cleanResumeText(data.profile.headline)}
                  </h1>
                  <p
                    className="mt-4 max-w-2xl text-sm leading-relaxed sm:text-base"
                    style={{ color: palette.muted }}
                  >
                    {cleanResumeText(data.profile.bio)}
                  </p>
                </div>

                {/* Synced Left Spec Inspector + Right Depth-of-Field Runway Queue */}
                {currentProject && (
                  <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
                    {/* Left: Synced Lookbook Spec Card */}
                    <aside
                      className="lg:col-span-4 rounded-3xl border p-6 space-y-5"
                      style={{
                        backgroundColor: palette.surface,
                        borderColor: palette.border,
                      }}
                    >
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span style={{ color: palette.accent }}>
                          PROJECT {String(activeIdx + 1).padStart(2, "0")} /{" "}
                          {String(featured.length).padStart(2, "0")}
                        </span>
                        <span style={{ color: palette.muted }}>
                          {currentProject.language || "Core"}
                        </span>
                      </div>

                      <div>
                        <h2 className="font-serif text-3xl tracking-tight">
                          {currentProject.name}
                        </h2>
                        <p
                          className="mt-2 text-xs leading-relaxed sm:text-sm"
                          style={{ color: palette.muted }}
                        >
                          {cleanResumeText(
                            currentProject.atsBullets[0] ||
                              currentProject.aiSummary ||
                              currentProject.description
                          )}
                        </p>
                      </div>

                      <div
                        className="grid grid-cols-2 gap-3 border-y py-4 font-mono text-xs"
                        style={{ borderColor: palette.border }}
                      >
                        <div>
                          <div className="text-[10px]" style={{ color: palette.muted }}>
                            GITHUB STARS
                          </div>
                          <div className="mt-1 flex items-center gap-1 font-bold">
                            <Star className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                            {formatCompactNumber(currentProject.stars)}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px]" style={{ color: palette.muted }}>
                            FORKS
                          </div>
                          <div className="mt-1 flex items-center gap-1 font-bold">
                            <GitFork className="h-3.5 w-3.5" />
                            {formatCompactNumber(currentProject.forks)}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {currentProject.techStack.slice(0, 5).map((t) => (
                          <span
                            key={t}
                            className="rounded-full border px-2.5 py-0.5 font-mono text-[11px]"
                            style={{ borderColor: palette.border }}
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1 font-mono text-xs">
                        {sanitizeExternalUrl(currentProject.repoUrl) && (
                          <a
                            href={sanitizeExternalUrl(currentProject.repoUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => onProjectClick?.(currentProject.id)}
                            className="inline-flex items-center gap-1 rounded-full border px-3.5 py-2 hover:opacity-80"
                            style={{ borderColor: palette.border }}
                          >
                            Source <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {sanitizeExternalUrl(currentProject.liveUrl) && (
                          <a
                            href={sanitizeExternalUrl(currentProject.liveUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => onProjectClick?.(currentProject.id)}
                            className="inline-flex items-center gap-1 rounded-full px-3.5 py-2 font-semibold text-white"
                            style={{ backgroundColor: palette.accent }}
                          >
                            Live Demo <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </aside>

                    {/* Right: Interactive Depth-of-Field Runway Queue */}
                    <div className="lg:col-span-8 space-y-4">
                      <div className="flex items-center justify-between">
                        <span
                          className="font-mono text-[11px] uppercase tracking-[0.2em]"
                          style={{ color: palette.muted }}
                        >
                          Runway Queue · Drag or Click Piece
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label="Previous project"
                            onClick={() => stepQueue(-1)}
                            className="flex h-9 w-9 items-center justify-center rounded-full border transition-colors hover:bg-black/5 cursor-pointer"
                            style={{ borderColor: palette.border }}
                          >
                            <ArrowLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Next project"
                            onClick={() => stepQueue(1)}
                            className="flex h-9 w-9 items-center justify-center rounded-full border transition-colors hover:bg-black/5 cursor-pointer"
                            style={{ borderColor: palette.border }}
                          >
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <motion.div
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.15}
                        onDragEnd={(_e, info) => {
                          if (info.offset.x < -40) stepQueue(1);
                          else if (info.offset.x > 40) stepQueue(-1);
                        }}
                        className="flex gap-4 overflow-x-auto pb-3 cursor-grab active:cursor-grabbing"
                      >
                        {featured.map((proj, idx) => {
                          const offset = (idx - activeIdx + featured.length) % featured.length;
                          const isCurrent = offset === 0;
                          const depthScale = isCurrent
                            ? 1
                            : offset === 1
                            ? 0.94
                            : 0.88;
                          const depthOpacity = isCurrent
                            ? 1
                            : offset === 1
                            ? 0.72
                            : 0.48;

                          return (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => setActiveIdx(idx)}
                              style={{
                                transform: `scale(${depthScale})`,
                                opacity: depthOpacity,
                                backgroundColor: palette.surface,
                                borderColor: isCurrent
                                  ? palette.accent
                                  : palette.border,
                              }}
                              className={cn(
                                "min-w-[250px] sm:min-w-[280px] shrink-0 rounded-3xl border p-6 text-left transition-all duration-200 cursor-pointer",
                                isCurrent && "shadow-lg"
                              )}
                            >
                              <div className="flex items-center justify-between font-mono text-xs">
                                <span style={{ color: palette.accent }}>
                                  PIECE {String(idx + 1).padStart(2, "0")}
                                </span>
                                <span style={{ color: palette.muted }}>
                                  {formatCompactNumber(proj.stars)}★
                                </span>
                              </div>
                              <h3 className="mt-4 font-serif text-2xl leading-tight">
                                {proj.name}
                              </h3>
                              <p
                                className="mt-2 line-clamp-3 text-xs leading-relaxed"
                                style={{ color: palette.muted }}
                              >
                                {cleanResumeText(proj.aiSummary || proj.description)}
                              </p>
                              <div className="mt-4 flex flex-wrap gap-1">
                                {proj.techStack.slice(0, 3).map((t) => (
                                  <span
                                    key={t}
                                    className="rounded px-2 py-0.5 font-mono text-[10px]"
                                    style={{
                                      backgroundColor: "rgba(180, 138, 90, 0.12)",
                                      color: palette.accent,
                                    }}
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            </button>
                          );
                        })}
                      </motion.div>
                    </div>
                  </div>
                )}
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
