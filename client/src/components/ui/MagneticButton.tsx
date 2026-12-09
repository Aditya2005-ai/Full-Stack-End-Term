"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "lime" | "emerald" | "ghost";
  isLoading?: boolean;
}

/**
 * Zero-lag tactile CTA button powered by pure CSS transform/opacity transitions.
 */
export function MagneticButton({
  children,
  className,
  variant = "primary",
  isLoading = false,
  disabled,
  type = "button",
  ...rest
}: MagneticButtonProps) {
  const variantClasses: Record<
    NonNullable<MagneticButtonProps["variant"]>,
    string
  > = {
    primary:
      "bg-[#E8B878] hover:bg-[#F3D3A3] text-[#0B0D12] font-semibold border border-[#F6E6D6]/35 shadow-sm",
    lime: "bg-[#E8B878] hover:bg-[#F3D3A3] text-[#0B0D12] font-semibold border border-[#F6E6D6]/35",
    emerald:
      "bg-[#34D399] hover:bg-[#6EE7B7] text-[#0B0D12] font-semibold border border-[#34D399]/40",
    secondary:
      "bg-[#121620] hover:bg-[#191F2D] text-[#F6EFE6] border border-[rgba(232,184,120,0.24)] hover:border-[rgba(232,184,120,0.45)]",
    ghost:
      "bg-transparent hover:bg-white/[0.06] text-[#F6EFE6] border border-transparent",
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-medium",
        "transition-transform transition-colors duration-150 active:scale-[0.98]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B878] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D12]",
        "disabled:opacity-55 disabled:pointer-events-none cursor-pointer",
        variantClasses[variant],
        className
      )}
      {...rest}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
