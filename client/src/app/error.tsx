"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0B0D12] px-4 text-[#E6E8EE]">
      <div
        role="alert"
        className="w-full max-w-md rounded-3xl border border-[#EF4444]/30 bg-[#151922] p-8 text-center shadow-glass"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EF4444]/15 text-[#EF4444]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-bold">Something went wrong</h1>
        <p className="mt-2 text-sm text-[#8E95A5]">
          {error.message || "An unexpected studio error occurred."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#E8B878] px-5 py-2.5 text-sm font-semibold text-[#07090E] hover:bg-[#F3D3A3] cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    </div>
  );
}
