import React from "react";
import { cn } from "@/lib/utils";

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
  tilt?: boolean;
  maxTilt?: number;
}

/**
 * Lightweight obsidian card surface using GPU-friendly CSS border/transform transitions
 * with zero JS pointer/scroll listeners for 0ms click responsiveness.
 */
export function SpotlightCard({ children, className }: SpotlightCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[rgba(232,184,120,0.18)] bg-[#121620] transition-colors duration-150 hover:border-[rgba(232,184,120,0.34)]",
        className
      )}
    >
      {children}
    </div>
  );
}
