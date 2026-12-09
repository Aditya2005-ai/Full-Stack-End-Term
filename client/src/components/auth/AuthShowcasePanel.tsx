import React from "react";
import { CheckCircle2, FileText, Gauge, GitBranch } from "lucide-react";

const PIPELINE_STEPS = [
  {
    icon: GitBranch,
    title: "Real GitHub REST + ETag Sync",
    desc: "Fetches live repositories, READMEs, and language telemetry with conditional 304 caching.",
  },
  {
    icon: Gauge,
    title: "Repo-Calculated ATS Score (0–100)",
    desc: "Scores Action Verbs, Tech Keywords, Live Demo URLs, and Commit Recency with 1-click tips.",
  },
  {
    icon: FileText,
    title: "1-Page Selectable PDF + Live Site",
    desc: "Export an ATS-parser-safe A4 resume PDF and publish your portfolio at /u/[slug].",
  },
];

export function AuthShowcasePanel() {
  return (
    <div className="hidden lg:flex flex-col justify-center bg-[#090B10] border-l border-[rgba(232,184,120,0.16)] p-12">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(232,184,120,0.28)] bg-[#121620] px-3.5 py-1.5 font-mono text-xs text-[#E8B878]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#34D399]" />
          <span>Real-Time GitHub → ATS Studio</span>
        </div>

        <h2 className="font-serif text-4xl leading-tight text-[#F6EFE6]">
          Turn live commits into{" "}
          <span className="italic text-[#E8B878]">recruiter proof.</span>
        </h2>

        <div className="space-y-3">
          {PIPELINE_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="rounded-2xl border border-[rgba(232,184,120,0.16)] bg-[#121620] p-4 flex items-start gap-3.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[rgba(232,184,120,0.12)] text-[#E8B878]">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#F6EFE6]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#9C968E]">
                    {step.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
