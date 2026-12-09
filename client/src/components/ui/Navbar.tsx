"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface NavbarProps {
  variant?: "overlay" | "solid";
}

export function Navbar({ variant = "solid" }: NavbarProps) {
  const pathname = usePathname();
  const isOverlay = variant === "overlay";

  const navItems = [
    { href: "/preview/torvalds", label: "Live Demo" },
    { href: "/#templates", label: "Templates" },
    { href: "/app/editor", label: "Studio" },
  ];

  return (
    <header
      className={cn(
        "z-50 transition-colors duration-150",
        isOverlay
          ? "fixed inset-x-0 top-0 border-b border-[rgba(232,184,120,0.16)] bg-[rgba(7,9,14,0.68)] backdrop-blur-md"
          : "sticky top-0 border-b border-[rgba(232,184,120,0.16)] bg-[#07090E]/95"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          prefetch={true}
          className="flex items-center gap-2.5 rounded-lg transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B878]"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E8B878] text-[#07090E]">
            <Compass className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-[#F6EFE6]">
            GitFolio{" "}
            <span className="font-mono text-xs text-[#E8B878]">Studio</span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 sm:flex">
          {navItems.map((item) => {
            const active =
              item.href !== "/#templates" &&
              (pathname === item.href || pathname?.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-xs font-medium transition-all duration-150 active:scale-95",
                  active
                    ? "bg-[rgba(232,184,120,0.14)] text-[#E8B878]"
                    : "text-[#F6EFE6]/85 hover:bg-white/[0.06] hover:text-[#F6EFE6]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            prefetch={true}
            className="rounded-xl px-3.5 py-2 text-xs font-medium text-[#F6EFE6]/85 transition-all duration-150 hover:text-[#E8B878] active:scale-95"
          >
            Sign In
          </Link>
          <Link
            href="/app/editor"
            prefetch={true}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E8B878] px-3.5 py-2 text-xs font-semibold text-[#07090E] transition-transform duration-150 hover:bg-[#F3D3A3] active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Launch Studio</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
