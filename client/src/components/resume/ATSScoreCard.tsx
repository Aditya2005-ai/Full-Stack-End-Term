"use client";

import React from "react";
import { CheckCircle2, Sparkles, Wand2 } from "lucide-react";
import { calculateLiveATS } from "@/lib/atsCalculator";
import { cn } from "@/lib/utils";
import type {
  ATSScoreBreakdown,
  ATSSuggestion,
  PortfolioData,
} from "@/types/portfolio";

interface ATSScoreCardProps {
  ats: ATSScoreBreakdown;
  portfolio?: PortfolioData;
  onApplySuggestion?: (suggestion: ATSSuggestion) => void;
  compact?: boolean;
}

export function ATSScoreCard({
  ats,
  portfolio,
  onApplySuggestion,
  compact = false,
}: ATSScoreCardProps) {
  const live = portfolio ? calculateLiveATS(portfolio) : null;
  const totalScore = live ? live.total : ats.total;

  const dimensions = live
    ? [
        {
          label: "Action Verbs & Impact",
          value: live.actionVerbsImpact,
          max: 30,
          color: "#34D399",
        },
        {
          label: "Tech Keyword Match",
          value: live.techKeywordMatch,
          max: 25,
          color: "#E8B878",
        },
        {
          label: "Live Demo Links",
          value: live.liveDemoLinks,
          max: 25,
          color: "#2DD4BF",
        },
        {
          label: "Commit Recency",
          value: live.commitRecency,
          max: 20,
          color: "#4ADE80",
        },
      ]
    : [
        {
          label: "Action Verbs & Impact",
          value: Math.round((ats.impactVerbs / 100) * 30),
          max: 30,
          color: "#34D399",
        },
        {
          label: "Tech Keyword Match",
          value: Math.round((ats.techStackDensity / 100) * 25),
          max: 25,
          color: "#E8B878",
        },
        {
          label: "Live Demo Links",
          value: Math.round((ats.liveDemoLinks / 100) * 25),
          max: 25,
          color: "#2DD4BF",
        },
        {
          label: "Commit Recency",
          value: Math.round((ats.documentationQuality / 100) * 20),
          max: 20,
          color: "#4ADE80",
        },
      ];

  const scoreTone =
    totalScore >= 88
      ? "text-[#34D399]"
      : totalScore >= 70
      ? "text-[#E8B878]"
      : "text-amber-400";

  return (
    <div className="rounded-2xl border border-[rgba(232,184,120,0.2)] bg-[rgba(14,17,24,0.78)] p-5 space-y-5 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#9C968E]">
            <Sparkles className="h-3.5 w-3.5 text-[#E8B878]" />
            <span>Live Repo-to-ATS Analyzer</span>
          </div>
          <h3 className="mt-1 text-base font-semibold text-[#F3EFEA]">
            Recruiter Readiness Score
          </h3>
        </div>

        <div className="flex items-baseline gap-1 rounded-xl border border-[rgba(232,184,120,0.24)] bg-[#07090E] px-3.5 py-2 font-mono">
          <span className={cn("text-2xl font-bold", scoreTone)}>{totalScore}</span>
          <span className="text-xs text-[#9C968E]">/100</span>
        </div>
      </div>

      <div className="space-y-3">
        {dimensions.map((dim) => {
          const pct = Math.min(100, Math.round((dim.value / dim.max) * 100));
          return (
            <div key={dim.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#F3EFEA]/90">{dim.label}</span>
                <span className="font-mono text-[#9C968E]">
                  <span className="text-[#F3EFEA] font-semibold">{dim.value}</span> / {dim.max} pts
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: dim.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {!compact && ats.suggestions.length > 0 && (
        <div className="border-t border-white/[0.08] pt-4 space-y-2.5">
          <div className="font-mono text-[11px] uppercase tracking-wider text-[#9C968E]">
            1-Click AI Optimizations
          </div>
          {ats.suggestions.map((sug) => (
            <div
              key={sug.id}
              className={cn(
                "rounded-xl border p-3.5 transition",
                sug.applied
                  ? "border-[#34D399]/35 bg-[#34D399]/[0.05]"
                  : "border-white/[0.08] bg-[#07090E]/75"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#F3EFEA]">
                      {sug.title}
                    </span>
                    <span className="rounded-full bg-[#34D399]/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#34D399]">
                      +{sug.impactPoints} pts
                    </span>
                  </div>
                  <p className="text-xs text-[#9C968E] leading-relaxed">
                    {sug.description}
                  </p>
                </div>

                {onApplySuggestion && (
                  <button
                    type="button"
                    disabled={sug.applied}
                    onClick={() => onApplySuggestion(sug)}
                    className={cn(
                      "shrink-0 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer",
                      sug.applied
                        ? "bg-[#34D399]/15 text-[#34D399] cursor-default"
                        : "bg-[#E8B878] text-[#07090E] font-semibold hover:bg-[#F3D3A3]"
                    )}
                  >
                    {sug.applied ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Applied
                      </>
                    ) : (
                      <>
                        <Wand2 className="h-3.5 w-3.5" />
                        Apply
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
