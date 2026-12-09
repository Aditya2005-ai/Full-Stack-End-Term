"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  GitFork,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Sparkles,
  Star,
} from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { toast } from "sonner";
import { downloadATSPdf } from "@/components/resume/ATSResumePreview";
import { GitHubIcon } from "@/components/ui/GitHubIcon";
import {
  cleanResumeText,
  formatCompactNumber,
  sanitizeExternalUrl,
} from "@/lib/utils";
import type { PortfolioData } from "@/types/portfolio";

export type PortfolioPageKey =
  | "overview"
  | "projects"
  | "telemetry"
  | "resume"
  | "contact";

export interface ThemePalette {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  border: string;
  isDark: boolean;
}

/**
 * Page 2: Filterable Interactive Case-Study Explorer
 */
export function ProjectsExplorerPage({
  data,
  palette,
  onProjectClick,
}: {
  data: PortfolioData;
  palette: ThemePalette;
  onProjectClick?: (projectId: string) => void;
}) {
  const visibleProjects = useMemo(
    () =>
      [...data.projects]
        .filter((p) => p.visible)
        .sort((a, b) => a.order - b.order),
    [data.projects]
  );

  const languages = useMemo(() => {
    const set = new Set<string>(["All"]);
    for (const p of visibleProjects) {
      if (p.language) set.add(p.language);
    }
    return [...set];
  }, [visibleProjects]);

  const [selectedLang, setSelectedLang] = useState("All");
  const filtered =
    selectedLang === "All"
      ? visibleProjects
      : visibleProjects.filter((p) => p.language === selectedLang);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className="font-mono text-xs uppercase tracking-[0.2em]"
            style={{ color: palette.accent }}
          >
            Case-Study Archive
          </span>
          <h2 className="mt-1 font-serif text-3xl sm:text-4xl">
            Selected Repositories ({filtered.length})
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {languages.map((lang) => {
            const active = selectedLang === lang;
            return (
              <button
                key={lang}
                type="button"
                onClick={() => setSelectedLang(lang)}
                className="rounded-full border px-3 py-1 font-mono text-[11px] transition-colors cursor-pointer"
                style={{
                  borderColor: active ? palette.accent : palette.border,
                  backgroundColor: active ? palette.accent : palette.surface,
                  color: active
                    ? palette.isDark
                      ? "#0A0A0A"
                      : "#FFFFFF"
                    : palette.muted,
                }}
              >
                {lang}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filtered.map((project, idx) => {
          const repoHref = sanitizeExternalUrl(project.repoUrl);
          const liveHref = sanitizeExternalUrl(project.liveUrl);

          return (
            <article
              key={project.id}
              className="flex flex-col justify-between rounded-2xl border p-6 transition-colors"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span style={{ color: palette.accent }}>
                    {String(idx + 1).padStart(2, "0")} · {project.language || "Code"}
                  </span>
                  <div className="flex items-center gap-3" style={{ color: palette.muted }}>
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                      {formatCompactNumber(project.stars)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <GitFork className="h-3.5 w-3.5" />
                      {formatCompactNumber(project.forks)}
                    </span>
                  </div>
                </div>

                <h3 className="mt-2.5 text-xl font-semibold tracking-tight">
                  {project.name}
                </h3>

                <p className="mt-2 text-sm leading-relaxed" style={{ color: palette.muted }}>
                  {cleanResumeText(project.aiSummary || project.description)}
                </p>

                {project.atsBullets.length > 0 && (
                  <ul className="mt-4 space-y-1.5 text-xs leading-relaxed">
                    {project.atsBullets.slice(0, 2).map((b, i) => (
                      <li key={i} className="flex gap-2">
                        <span style={{ color: palette.accent }}>▸</span>
                        <span>{cleanResumeText(b)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div
                className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
                style={{ borderColor: palette.border }}
              >
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border px-2 py-0.5 font-mono text-[11px]"
                      style={{
                        borderColor: palette.border,
                        color: palette.muted,
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3 font-mono text-xs">
                  {repoHref && (
                    <a
                      href={repoHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onProjectClick?.(project.id)}
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      GitHub <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {liveHref && (
                    <a
                      href={liveHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onProjectClick?.(project.id)}
                      className="inline-flex items-center gap-1 font-semibold hover:underline"
                      style={{ color: palette.accent }}
                    >
                      Live Demo <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Page 3: Engineering Telemetry (Language Donut + Velocity + Activity Grid)
 */
export function TelemetryActivityPage({
  data,
  palette,
}: {
  data: PortfolioData;
  palette: ThemePalette;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const totalStars = data.projects.reduce((s, p) => s + p.stars, 0);
  const totalForks = data.projects.reduce((s, p) => s + p.forks, 0);
  const totalCommits = data.contributions.reduce((s, d) => s + d.count, 0);

  return (
    <div className="space-y-6">
      <div>
        <span
          className="font-mono text-xs uppercase tracking-[0.2em]"
          style={{ color: palette.accent }}
        >
          Engineering Telemetry
        </span>
        <h2 className="mt-1 font-serif text-3xl sm:text-4xl">
          Stack Distribution &amp; Velocity
        </h2>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total Stars", value: formatCompactNumber(totalStars) },
          { label: "Total Forks", value: formatCompactNumber(totalForks) },
          { label: "ATS Score", value: `${data.ats.total}/100` },
          { label: "Recent Activity", value: `${totalCommits} events` },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border p-4"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <div className="font-mono text-[11px] uppercase" style={{ color: palette.muted }}>
              {kpi.label}
            </div>
            <div className="mt-1 font-mono text-2xl font-bold" style={{ color: palette.accent }}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Language Breakdown */}
        <div
          className="rounded-2xl border p-6 lg:col-span-5"
          style={{ backgroundColor: palette.surface, borderColor: palette.border }}
        >
          <div className="flex items-center justify-between mb-4">
            <span className="font-mono text-xs uppercase tracking-wider">
              Language Telemetry
            </span>
            <Code2 className="h-4 w-4" style={{ color: palette.accent }} />
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="h-36 w-36 shrink-0">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.languages}
                      dataKey="percentage"
                      nameKey="name"
                      innerRadius={36}
                      outerRadius={58}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {data.languages.map((lang) => (
                        <Cell key={lang.name} fill={lang.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0B0D12",
                        border: "1px solid rgba(255,255,255,0.15)",
                        borderRadius: "10px",
                        fontSize: "12px",
                        color: "#F6EFE6",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full rounded-full border-4 border-white/10" />
              )}
            </div>

            <div className="w-full flex-1 space-y-2.5">
              {data.languages.map((lang) => (
                <div key={lang.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: lang.color }}
                      />
                      {lang.name}
                    </span>
                    <span style={{ color: palette.muted }}>{lang.percentage}%</span>
                  </div>
                  <div className="h-1 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${lang.percentage}%`, backgroundColor: lang.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Core Skills & Activity Heatmap */}
        <div
          className="rounded-2xl border p-6 lg:col-span-7 space-y-5"
          style={{ backgroundColor: palette.surface, borderColor: palette.border }}
        >
          <div>
            <div className="font-mono text-xs uppercase tracking-wider mb-3">
              Verified Technical Stack
            </div>
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg border px-2.5 py-1 font-mono text-xs"
                  style={{ borderColor: palette.border }}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {data.contributions.length > 0 && (
            <div>
              <div className="flex items-center justify-between font-mono text-xs mb-2.5">
                <span>20-Week Contribution Grid</span>
                <span style={{ color: palette.muted }}>{totalCommits} public events</span>
              </div>
              <div className="grid grid-cols-20 gap-1 overflow-x-auto pb-1">
                {data.contributions.slice(-140).map((day) => {
                  const alpha =
                    day.level === 4
                      ? 1
                      : day.level === 3
                      ? 0.72
                      : day.level === 2
                      ? 0.48
                      : day.level === 1
                      ? 0.25
                      : 0.08;
                  return (
                    <div
                      key={day.date}
                      title={`${day.date}: ${day.count} events`}
                      className="h-3 w-full min-w-[9px] rounded-[2px]"
                      style={{
                        backgroundColor:
                          day.level === 0
                            ? palette.isDark
                              ? "rgba(255,255,255,0.06)"
                              : "rgba(0,0,0,0.07)"
                            : palette.accent,
                        opacity: day.level === 0 ? 1 : alpha,
                      }}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Page 4: Embedded 1-Page ATS Resume + Instant PDF Download
 */
export function EmbeddedResumePage({
  data,
  palette,
}: {
  data: PortfolioData;
  palette: ThemePalette;
}) {
  const [downloading, setDownloading] = useState(false);

  const visibleProjects = [...data.projects]
    .filter((p) => p.visible)
    .sort((a, b) => a.order - b.order)
    .slice(0, 4);
  const visibleExperiences = data.experiences.filter((e) => e.visible).slice(0, 3);
  const visibleEducation = data.education.filter((e) => e.visible).slice(0, 2);

  async function handleDownload() {
    setDownloading(true);
    try {
      await downloadATSPdf(data);
      toast.success("Downloaded 1-Page ATS Resume PDF");
    } catch {
      toast.error("Could not render PDF. Try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div
        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="flex items-center gap-2.5 text-xs">
          <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
          <span className="font-semibold">1-Page Single-Column ATS Standard</span>
          <span className="rounded-full bg-[#34D399]/15 px-2.5 py-0.5 font-mono text-[11px] text-[#34D399]">
            ATS {data.ats.total}/100
          </span>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-transform active:scale-95 disabled:opacity-60 cursor-pointer"
          style={{
            backgroundColor: palette.accent,
            color: palette.isDark ? "#0A0A0A" : "#FFFFFF",
          }}
        >
          {downloading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          <span>{downloading ? "Generating PDF..." : "Download PDF"}</span>
        </button>
      </div>

      <div className="mx-auto max-w-[794px] rounded-xl bg-white p-7 text-[#111827] shadow-xl sm:p-10">
        <header className="border-b border-gray-300 pb-3">
          <h2 className="text-2xl font-bold text-[#0B0D12]">{data.profile.name}</h2>
          <p className="mt-0.5 text-sm text-gray-700">
            {cleanResumeText(data.profile.headline)}
          </p>
          <p className="mt-1.5 text-xs text-gray-600">
            {[
              data.profile.location,
              data.profile.socials.email,
              `github.com/${data.profile.handle}`,
              data.profile.socials.website?.replace(/^https?:\/\//, ""),
            ]
              .filter(Boolean)
              .join("  |  ")}
          </p>
        </header>

        <section className="mt-4">
          <h3 className="border-b border-gray-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-900">
            Professional Summary
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-gray-800">
            {cleanResumeText(data.profile.bio)}
          </p>
        </section>

        <section className="mt-4">
          <h3 className="border-b border-gray-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-900">
            Technical Skills
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-gray-800">
            <span className="font-semibold">Core Stack:</span>{" "}
            {data.skills.join(" • ")}
          </p>
        </section>

        {visibleExperiences.length > 0 && (
          <section className="mt-4">
            <h3 className="border-b border-gray-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-900">
              Experience
            </h3>
            <div className="mt-2 space-y-2.5">
              {visibleExperiences.map((exp) => (
                <div key={exp.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-bold text-gray-900">
                      {exp.role} — {exp.company}
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-[11px] text-gray-600">
                      {exp.startDate} – {exp.endDate}
                    </span>
                  </div>
                  <ul className="mt-1 list-disc pl-4 space-y-0.5 text-xs text-gray-800">
                    {exp.highlights.slice(0, 3).map((hl, idx) => (
                      <li key={idx}>{cleanResumeText(hl)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-4">
          <h3 className="border-b border-gray-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-900">
            Key Open Source &amp; Engineering Projects
          </h3>
          <div className="mt-2 space-y-2.5">
            {visibleProjects.map((proj) => {
              const rawBullets =
                proj.atsBullets.length > 0
                  ? proj.atsBullets.slice(0, 2)
                  : [proj.aiSummary || proj.description];
              const bullets = rawBullets
                .map((b) => cleanResumeText(b))
                .filter(Boolean);
              return (
                <div key={proj.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-xs font-bold text-gray-900">
                      {proj.name}{" "}
                      <span className="font-normal text-gray-600">
                        ({proj.techStack.slice(0, 4).join(", ")})
                      </span>
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-[11px] text-gray-600">
                      {formatCompactNumber(proj.stars)} stars
                      {proj.liveUrl ? " · Live Demo" : ""}
                    </span>
                  </div>
                  <ul className="mt-1 list-disc pl-4 space-y-0.5 text-xs text-gray-800">
                    {bullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {visibleEducation.length > 0 && (
          <section className="mt-4">
            <h3 className="border-b border-gray-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-900">
              Education
            </h3>
            <div className="mt-1.5 space-y-1">
              {visibleEducation.map((edu) => (
                <div key={edu.id} className="flex items-baseline justify-between text-xs">
                  <span className="font-semibold text-gray-900">
                    {edu.degree}, {edu.field} — {edu.institution}
                  </span>
                  <span className="text-[11px] text-gray-600">{edu.graduationYear}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/**
 * Page 5: Contact & Links + Attribution
 */
export function ContactLinksPage({
  data,
  palette,
}: {
  data: PortfolioData;
  palette: ThemePalette;
}) {
  const githubUrl = sanitizeExternalUrl(data.profile.socials.github);
  const websiteUrl = sanitizeExternalUrl(data.profile.socials.website);
  const linkedinUrl = sanitizeExternalUrl(data.profile.socials.linkedin);
  const twitterUrl = sanitizeExternalUrl(data.profile.socials.twitter);
  const emailHref = data.profile.socials.email
    ? sanitizeExternalUrl(`mailto:${data.profile.socials.email}`)
    : undefined;

  return (
    <div className="space-y-8">
      <div
        className="rounded-3xl border p-8 sm:p-10 space-y-6"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={data.profile.avatarUrl}
            alt={data.profile.name}
            className="h-20 w-20 rounded-2xl border object-cover"
            style={{ borderColor: palette.border }}
          />
          <div>
            <span
              className="font-mono text-xs uppercase tracking-[0.2em]"
              style={{ color: palette.accent }}
            >
              Get In Touch
            </span>
            <h2 className="mt-1 font-serif text-3xl sm:text-4xl">
              {data.profile.name}
            </h2>
            <p className="mt-1 text-sm" style={{ color: palette.muted }}>
              {cleanResumeText(data.profile.headline)}
            </p>
            {data.profile.location && (
              <p
                className="mt-1.5 inline-flex items-center gap-1.5 text-xs"
                style={{ color: palette.muted }}
              >
                <MapPin className="h-3.5 w-3.5" style={{ color: palette.accent }} />
                {data.profile.location}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {githubUrl && (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border p-4 text-xs font-mono transition-colors hover:opacity-85"
              style={{ borderColor: palette.border }}
            >
              <span className="flex items-center gap-2.5">
                <GitHubIcon className="h-4 w-4" />
                github.com/{data.profile.handle}
              </span>
              <ArrowUpRight className="h-4 w-4" style={{ color: palette.accent }} />
            </a>
          )}
          {websiteUrl && (
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border p-4 text-xs font-mono transition-colors hover:opacity-85"
              style={{ borderColor: palette.border }}
            >
              <span className="flex items-center gap-2.5">
                <Globe className="h-4 w-4" />
                {websiteUrl.replace(/^https?:\/\//, "")}
              </span>
              <ArrowUpRight className="h-4 w-4" style={{ color: palette.accent }} />
            </a>
          )}
          {emailHref && (
            <a
              href={emailHref}
              className="flex items-center justify-between rounded-2xl border p-4 text-xs font-mono transition-colors hover:opacity-85"
              style={{ borderColor: palette.border }}
            >
              <span className="flex items-center gap-2.5">
                <Mail className="h-4 w-4" />
                {data.profile.socials.email}
              </span>
              <ArrowUpRight className="h-4 w-4" style={{ color: palette.accent }} />
            </a>
          )}
          {linkedinUrl && (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border p-4 text-xs font-mono transition-colors hover:opacity-85"
              style={{ borderColor: palette.border }}
            >
              <span>LinkedIn Profile</span>
              <ArrowUpRight className="h-4 w-4" style={{ color: palette.accent }} />
            </a>
          )}
          {twitterUrl && (
            <a
              href={twitterUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border p-4 text-xs font-mono transition-colors hover:opacity-85"
              style={{ borderColor: palette.border }}
            >
              <span>X / Twitter</span>
              <ArrowUpRight className="h-4 w-4" style={{ color: palette.accent }} />
            </a>
          )}
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-xs"
          style={{ borderColor: palette.border, color: palette.muted }}
        >
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" style={{ color: palette.accent }} />
            {data.profile.openToWork
              ? `Open to ${data.profile.targetRole} opportunities`
              : `${data.profile.yearsExperience}+ years building open-source systems`}
          </span>
          <span className="font-mono text-[11px]">
            Generated from public GitHub data.
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Helper to derive a bold single keyword for oversized Etoffe background typography
 */
export function extractProjectKeyword(
  name: string,
  language?: string,
  techStack?: string[]
): string {
  const cleanName = name.replace(/[-_]/g, " ").trim().split(/\s+/)[0];
  if (cleanName && cleanName.length >= 4 && cleanName.length <= 10) {
    return cleanName.toUpperCase();
  }
  if (language && language !== "Code") {
    return language.toUpperCase();
  }
  return (techStack?.[0] || "SYSTEMS").toUpperCase();
}
