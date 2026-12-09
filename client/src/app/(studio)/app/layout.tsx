"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, LogOut, Sliders } from "lucide-react";
import { authApi } from "@/lib/api";

export default function StudioAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  function handleLogout() {
    authApi.logout();
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-[#0B0D12] text-[#F6EFE6] flex flex-col">
      <header className="sticky top-0 z-40 border-b border-[rgba(232,184,120,0.18)] bg-[#0B0D12]/95">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 font-semibold text-sm">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E8B878] text-[#0B0D12]">
                <Compass className="h-3.5 w-3.5" />
              </div>
              <span>GitFolio</span>
              <span className="font-mono text-[11px] text-[#E8B878]">STUDIO</span>
            </Link>

            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[rgba(232,184,120,0.12)] px-3 py-1 text-xs font-medium text-[#E8B878]">
              <Sliders className="h-3.5 w-3.5" />
              Dual Resume &amp; Portfolio Editor
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#121620] px-3 py-1.5 text-xs text-[#9C968E] hover:text-[#F6EFE6] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1">{children}</div>
    </div>
  );
}
