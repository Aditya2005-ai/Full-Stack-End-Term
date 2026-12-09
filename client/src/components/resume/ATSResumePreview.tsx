"use client";

import React, { useState } from "react";
import { Download, FileCheck2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cleanResumeText, formatCompactNumber } from "@/lib/utils";
import type { PortfolioData } from "@/types/portfolio";

interface ATSResumePreviewProps {
  data: PortfolioData;
  onDownloadTracked?: () => void;
}

export async function downloadATSPdf(data: PortfolioData) {
  const [{ pdf }, { ATSResumeDocument }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./ATSResumeDocument"),
  ]);
  const blob = await pdf(<ATSResumeDocument data={data} />).toBlob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${data.slug || data.githubUsername}-ats-resume.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export function ATSResumePreview({
  data,
  onDownloadTracked,
}: ATSResumePreviewProps) {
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
      onDownloadTracked?.();
      toast.success("1-Page ATS Resume PDF downloaded");
    } catch {
      toast.error("Could not generate PDF. Please retry.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgba(232,184,120,0.2)] bg-[#0E1118] px-4 py-3">
        <div className="flex items-center gap-2.5 text-xs">
          <FileCheck2 className="h-4 w-4 text-[#34D399]" />
          <span className="font-medium text-[#F3EFEA]">
            Single-Column Zero-Table ATS Standard (A4)
          </span>
          <span className="hidden rounded-full bg-[#34D399]/15 px-2 py-0.5 font-mono text-[11px] text-[#34D399] sm:inline">
            100% Parseable Text
          </span>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="inline-flex items-center gap-2 rounded-lg bg-[#E8B878] px-3.5 py-1.5 text-xs font-semibold text-[#07090E] transition hover:bg-[#F3D3A3] disabled:opacity-60 cursor-pointer"
        >
          {downloading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          <span>{downloading ? "Rendering PDF..." : "Export 1-Page PDF"}</span>
        </button>
      </div>

      {/* Crisp Paper Sheet */}
      <div className="mx-auto max-w-[794px] rounded-lg bg-white p-8 text-[#111827] shadow-2xl sm:p-10">
        <header className="border-b border-gray-300 pb-3">
          <h1 className="text-2xl font-bold tracking-tight text-[#0B0D12]">
            {data.profile.name}
          </h1>
          <p className="text-sm text-gray-700 mt-0.5">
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
          <h2 className="border-b border-gray-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-900">
            Professional Summary
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-gray-800">
            {cleanResumeText(data.profile.bio)}
          </p>
        </section>

        <section className="mt-4">
          <h2 className="border-b border-gray-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-900">
            Technical Skills
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-gray-800">
            <span className="font-semibold">Core Stack:</span>{" "}
            {data.skills.join(" • ")}
          </p>
        </section>

        {visibleExperiences.length > 0 && (
          <section className="mt-4">
            <h2 className="border-b border-gray-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-900">
              Experience
            </h2>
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
          <h2 className="border-b border-gray-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-900">
            Key Open Source & Engineering Projects
          </h2>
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
            <h2 className="border-b border-gray-200 pb-1 text-[11px] font-bold uppercase tracking-wider text-gray-900">
              Education
            </h2>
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
