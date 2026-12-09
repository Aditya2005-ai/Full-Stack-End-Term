"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Loader2, Share2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PortfolioRenderer } from "@/components/templates/PortfolioRenderer";
import { downloadATSPdf } from "@/components/resume/ATSResumePreview";
import { portfolioApi } from "@/lib/api";
import type { PortfolioData } from "@/types/portfolio";

export function PublicPortfolioView({ portfolio }: { portfolio: PortfolioData }) {
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    portfolioApi.trackPublicEvent(portfolio.slug, "VIEW");
  }, [portfolio.slug]);

  async function handleDownloadPdf() {
    setDownloading(true);
    try {
      portfolioApi.trackPublicEvent(portfolio.slug, "RESUME_DOWNLOAD");
      await downloadATSPdf(portfolio);
      toast.success("Downloaded 1-Page ATS Resume PDF");
    } catch {
      window.open(`/u/${encodeURIComponent(portfolio.slug)}/resume.pdf`, "_blank");
    } finally {
      setDownloading(false);
    }
  }

  function handleShare() {
    if (typeof window === "undefined") return;
    navigator.clipboard?.writeText(window.location.href);
    toast.success("Portfolio link copied");
  }

  return (
    <div className="relative min-h-screen">
      <PortfolioRenderer
        data={portfolio}
        theme={portfolio.theme}
        onProjectClick={(projectId) =>
          portfolioApi.trackPublicEvent(portfolio.slug, "PROJECT_CLICK", {
            projectId,
          })
        }
      />

      {/* Sticky Subtle Floating Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 rounded-2xl border border-[rgba(232,184,120,0.28)] bg-[rgba(14,17,24,0.88)] px-3 py-2 shadow-glass backdrop-blur-xl">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#E8B878] px-4 py-2 text-xs font-semibold text-[#07090E] shadow-gold transition hover:bg-[#F3D3A3] disabled:opacity-60 cursor-pointer"
          >
            {downloading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>Download ATS Resume PDF</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            aria-label="Share portfolio URL"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#07090E]/80 px-3 py-2 text-xs text-[#F3EFEA] hover:border-[#E8B878] cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5 text-[#9C968E]" />
            <span className="hidden sm:inline">Share</span>
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-[11px] text-[#9C968E] hover:text-[#E8B878]"
          >
            <Sparkles className="h-3 w-3 text-[#E8B878]" />
            <span>GitFolio</span>
          </Link>
        </div>
      </div>

      {/* Required attribution footer note */}
      <div className="border-t border-white/[0.06] bg-[#07090E] pb-24 pt-5 text-center font-mono text-xs text-[#9C968E]">
        Generated from public GitHub data. ·{" "}
        <a
          href={`/u/${encodeURIComponent(portfolio.slug)}/resume.pdf`}
          className="text-[#E8B878] hover:underline"
        >
          Direct PDF Endpoint
        </a>
      </div>
    </div>
  );
}
