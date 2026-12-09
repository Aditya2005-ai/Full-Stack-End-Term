"use client";

import React, { useMemo, useState } from "react";
import { Check, Eye, Sparkles } from "lucide-react";
import {
  TEMPLATE_REGISTRY,
  resolveTemplate,
  type TemplateCategory,
  type TemplateDefinition,
} from "@/lib/templateRegistry";
import { cn } from "@/lib/utils";
import type { TemplateId } from "@/types/portfolio";

interface TemplateGalleryBrowserProps {
  selectedId: TemplateId;
  onSelect: (tpl: TemplateDefinition) => void;
  onPreview?: (tpl: TemplateDefinition) => void;
  compact?: boolean;
}

const CATEGORIES: Array<"All" | TemplateCategory> = [
  "All",
  "Editorial",
  "Gallery Runway",
  "Cinematic",
  "Bento",
  "Developer CLI",
  "Swiss Grid",
];

export function TemplateGalleryBrowser({
  selectedId,
  onSelect,
  onPreview,
  compact = false,
}: TemplateGalleryBrowserProps) {
  const [category, setCategory] = useState<"All" | TemplateCategory>("All");
  const resolvedSelected = resolveTemplate(selectedId);

  const filtered = useMemo(() => {
    if (category === "All") return TEMPLATE_REGISTRY;
    return TEMPLATE_REGISTRY.filter((t) => t.category === category);
  }, [category]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-[11px] transition-colors duration-150 cursor-pointer",
                active
                  ? "border-[#E8B878] bg-[#E8B878] text-[#0B0D12] font-semibold"
                  : "border-[rgba(232,184,120,0.2)] bg-[#121620] text-[#9C968E] hover:text-[#F6EFE6]"
              )}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div
        className={cn(
          "grid gap-3",
          compact
            ? "grid-cols-1 sm:grid-cols-2"
            : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        )}
      >
        {filtered.map((tpl) => {
          const isActive = resolvedSelected.id === tpl.id;
          return (
            <div
              key={tpl.id}
              className={cn(
                "flex flex-col justify-between rounded-2xl border p-4 transition-colors duration-150",
                isActive
                  ? "border-[#E8B878] bg-[rgba(232,184,120,0.08)]"
                  : "border-white/[0.08] bg-[#121620] hover:border-[rgba(232,184,120,0.35)]"
              )}
            >
              <div>
                <div
                  className="mb-3 flex h-16 items-end justify-between rounded-xl border p-2.5 overflow-hidden"
                  style={{
                    backgroundColor: tpl.bg,
                    borderColor: tpl.border,
                    color: tpl.text,
                  }}
                >
                  <div>
                    <div
                      className="text-[10px] font-mono uppercase tracking-wider"
                      style={{ color: tpl.accent }}
                    >
                      {tpl.category}
                    </div>
                    <div
                      className={cn(
                        "text-sm font-semibold leading-tight",
                        tpl.fontStyle === "serif" && "font-serif",
                        tpl.fontStyle === "mono" && "font-mono"
                      )}
                    >
                      {tpl.name}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/20"
                      style={{ backgroundColor: tpl.surface }}
                    />
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/20"
                      style={{ backgroundColor: tpl.accent }}
                    />
                  </div>
                </div>

                <p className="text-[11px] leading-snug text-[#9C968E]">
                  {tpl.subtitle}
                </p>
              </div>

              <div className="mt-3.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelect(tpl)}
                  className={cn(
                    "flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors duration-150 cursor-pointer",
                    isActive
                      ? "bg-[#34D399]/20 text-[#34D399] border border-[#34D399]/35"
                      : "bg-[#E8B878] text-[#0B0D12] hover:bg-[#F3D3A3]"
                  )}
                >
                  {isActive ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Active
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Apply
                    </>
                  )}
                </button>

                {onPreview && (
                  <button
                    type="button"
                    onClick={() => onPreview(tpl)}
                    aria-label={`Preview ${tpl.name}`}
                    className="inline-flex items-center justify-center rounded-xl border border-white/[0.1] bg-[#0B0D12] px-2.5 py-1.5 text-xs text-[#F6EFE6] hover:border-[#E8B878] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
