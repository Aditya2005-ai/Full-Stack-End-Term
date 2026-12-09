"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  FileCode2,
  FileText,
  FolderOpen,
  Mail,
  Terminal,
} from "lucide-react";
import { toast } from "sonner";
import { downloadATSPdf } from "@/components/resume/ATSResumePreview";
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

const FILE_EXPLORER: Array<{
  key: PortfolioPageKey;
  filename: string;
  cmd: string;
}> = [
  { key: "overview", filename: "about.md", cmd: "cat about.md" },
  { key: "projects", filename: "featured_repos.ts", cmd: "open featured_repos.ts" },
  { key: "telemetry", filename: "telemetry.json", cmd: "jq . telemetry.json" },
  { key: "resume", filename: "resume.pdf", cmd: "preview resume.pdf" },
  { key: "contact", filename: "contact.sh", cmd: "./contact.sh" },
];

export function TerminalOSTemplate({
  data,
  theme,
  variant,
  onProjectClick,
}: PortfolioTemplateProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activePage, setActivePage] = useState<PortfolioPageKey>("overview");
  const [commandInput, setCommandInput] = useState("");
  const [terminalLog, setTerminalLog] = useState<string[]>([
    `Connected to ${data.profile.handle}@gitfolio.os — type 'help' for commands.`,
  ]);

  const visibleProjects = useMemo(
    () =>
      [...data.projects]
        .filter((p) => p.visible)
        .sort((a, b) => a.order - b.order),
    [data.projects]
  );

  const palette: ThemePalette = {
    bg: variant?.bg || "#070A0F",
    surface: variant?.surface || "#0D121B",
    text: variant?.text || "#E6F4EA",
    muted: variant?.muted || "#8492A6",
    accent: theme.accentColor || variant?.accent || "#34D399",
    border: variant?.border || "rgba(52, 211, 153, 0.24)",
    isDark: true,
  };

  async function runCommand(e: React.FormEvent) {
    e.preventDefault();
    const raw = commandInput.trim().toLowerCase();
    if (!raw) return;
    setCommandInput("");

    if (raw === "clear") {
      setTerminalLog([]);
      return;
    }
    if (raw === "help") {
      setTerminalLog((l) => [
        ...l.slice(-4),
        "$ help -> commands: about | projects | skills | resume | contact | download-resume | clear",
      ]);
      return;
    }
    if (raw === "about" || raw === "overview") {
      setActivePage("overview");
      setTerminalLog((l) => [...l.slice(-4), "$ opened about.md"]);
      return;
    }
    if (raw === "projects") {
      setActivePage("projects");
      setTerminalLog((l) => [...l.slice(-4), "$ opened featured_repos.ts"]);
      return;
    }
    if (raw === "skills" || raw === "telemetry") {
      setActivePage("telemetry");
      setTerminalLog((l) => [...l.slice(-4), "$ opened telemetry.json"]);
      return;
    }
    if (raw === "resume") {
      setActivePage("resume");
      setTerminalLog((l) => [...l.slice(-4), "$ opened resume.pdf"]);
      return;
    }
    if (raw === "contact") {
      setActivePage("contact");
      setTerminalLog((l) => [...l.slice(-4), "$ opened contact.sh"]);
      return;
    }
    if (raw === "download-resume") {
      setTerminalLog((l) => [...l.slice(-4), "$ exporting 1-page ATS PDF..."]);
      try {
        await downloadATSPdf(data);
        toast.success("Downloaded 1-Page ATS Resume PDF");
      } catch {
        toast.error("Failed to export PDF");
      }
      return;
    }

    setTerminalLog((l) => [
      ...l.slice(-4),
      `zsh: command not found: ${raw}. Try 'help'.`,
    ]);
  }

  return (
    <div
      className="min-h-full font-mono transition-colors duration-200"
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-4">
        {/* IDE Window Shell */}
        <div
          className="overflow-hidden rounded-2xl border shadow-2xl"
          style={{ backgroundColor: palette.surface, borderColor: palette.border }}
        >
          {/* Title Bar */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
            style={{ borderColor: palette.border, backgroundColor: "#090D14" }}
          >
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#34D399]" />
              <span className="ml-2 text-[#E6F4EA]">
                {data.profile.handle}@gitfolio-os — zsh
              </span>
            </div>
            <span style={{ color: palette.accent }}>
              ATS_SCORE={data.ats.total}/100
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left File Tree Explorer */}
            <aside
              className="border-b lg:border-b-0 lg:border-r lg:col-span-3 p-3 space-y-1"
              style={{ borderColor: palette.border }}
            >
              <div
                className="flex items-center gap-2 px-2 py-1.5 text-[10px] uppercase tracking-wider"
                style={{ color: palette.muted }}
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>workspace/{data.profile.handle}</span>
              </div>

              {FILE_EXPLORER.map((file) => {
                const active = activePage === file.key;
                const Icon =
                  file.key === "resume"
                    ? FileText
                    : file.key === "contact"
                    ? Mail
                    : FileCode2;
                return (
                  <button
                    key={file.key}
                    type="button"
                    onClick={() => setActivePage(file.key)}
                    className={cn(
                      "w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer",
                      active ? "font-semibold" : "opacity-75 hover:opacity-100"
                    )}
                    style={{
                      backgroundColor: active
                        ? `${palette.accent}20`
                        : "transparent",
                      color: active ? palette.accent : palette.text,
                    }}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{file.filename}</span>
                  </button>
                );
              })}

              {/* Interactive CLI Command Bar */}
              <form
                onSubmit={runCommand}
                className="mt-4 border-t pt-3 space-y-2"
                style={{ borderColor: palette.border }}
              >
                <div className="flex items-center gap-1.5 text-[11px]">
                  <Terminal className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                  <input
                    type="text"
                    value={commandInput}
                    onChange={(e) => setCommandInput(e.target.value)}
                    placeholder="type 'help' or 'resume'"
                    aria-label="Terminal command input"
                    className="w-full bg-transparent text-xs text-[#E6F4EA] placeholder:text-[#8492A6] focus:outline-none"
                  />
                </div>
                {terminalLog.slice(-2).map((line, i) => (
                  <div key={i} className="text-[10px] opacity-70 break-words">
                    {line}
                  </div>
                ))}
              </form>
            </aside>

            {/* Right Active Editor / View Pane */}
            <div className="lg:col-span-9 p-5 sm:p-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePage}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.14 }}
                >
                  {activePage === "overview" && (
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <div className="text-xs" style={{ color: palette.accent }}>
                          # whoami --profile
                        </div>
                        <h1 className="text-2xl font-bold sm:text-4xl">
                          {data.profile.name}
                        </h1>
                        <p className="text-xs sm:text-sm" style={{ color: palette.accent }}>
                          {cleanResumeText(data.profile.headline)}
                        </p>
                        <p className="text-xs leading-relaxed sm:text-sm" style={{ color: palette.muted }}>
                          {cleanResumeText(data.profile.bio)}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="text-xs" style={{ color: palette.accent }}>
                          # export const featuredRepos = [
                        </div>
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          {visibleProjects.slice(0, 4).map((proj) => {
                            const repoHref = sanitizeExternalUrl(proj.repoUrl);
                            return (
                              <div
                                key={proj.id}
                                className="rounded-xl border p-4 space-y-2"
                                style={{
                                  backgroundColor: palette.bg,
                                  borderColor: palette.border,
                                }}
                              >
                                <div className="flex items-center justify-between text-xs">
                                  <span className="font-bold" style={{ color: palette.accent }}>
                                    {proj.name}
                                  </span>
                                  <span>{formatCompactNumber(proj.stars)}★</span>
                                </div>
                                <p className="text-[11px] leading-relaxed" style={{ color: palette.muted }}>
                                  {cleanResumeText(proj.aiSummary || proj.description)}
                                </p>
                                {repoHref && (
                                  <a
                                    href={repoHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => onProjectClick?.(proj.id)}
                                    className="inline-flex items-center gap-1 text-[11px] underline"
                                  >
                                    open_repo() <ArrowUpRight className="h-3 w-3" />
                                  </a>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        <div className="text-xs" style={{ color: palette.accent }}>
                          ];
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
