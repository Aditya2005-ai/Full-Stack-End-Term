"use client";

import React from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

export function StudioSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("animate-pulse space-y-6 p-6", className)}>
      <div className="flex items-center justify-between gap-4">
        <div className="h-9 w-56 rounded-xl bg-white/[0.06]" />
        <div className="flex gap-3">
          <div className="h-9 w-28 rounded-xl bg-white/[0.06]" />
          <div className="h-9 w-32 rounded-xl bg-[#4F46E5]/20" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="h-44 rounded-2xl border border-white/[0.06] bg-[#151922]" />
          <div className="h-64 rounded-2xl border border-white/[0.06] bg-[#151922]" />
        </div>
        <div className="h-[540px] rounded-2xl border border-white/[0.06] bg-[#151922] lg:col-span-7" />
      </div>
    </div>
  );
}

export function CardSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="animate-pulse rounded-2xl border border-white/[0.08] bg-[#151922] p-6 space-y-4">
      <div className="h-5 w-1/3 rounded-lg bg-white/[0.08]" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 w-full rounded-xl bg-white/[0.04]" />
      ))}
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.12] bg-[#151922]/60 px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#4F46E5]/15 text-[#6366F1]">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-[#E6E8EE]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-[#8E95A5]">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#5B52F0] cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

interface ErrorRetryCardProps {
  title?: string;
  message: string;
  onRetry: () => void;
}

export function ErrorRetryCard({
  title = "Unable to load studio data",
  message,
  onRetry,
}: ErrorRetryCardProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-[#EF4444]/30 bg-[#151922] px-6 py-12 text-center"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EF4444]/15 text-[#EF4444]">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-[#E6E8EE]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#8E95A5]">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.05] px-4 py-2 text-sm font-medium text-[#E6E8EE] transition hover:bg-white/[0.1] cursor-pointer"
      >
        <RefreshCw className="h-4 w-4" />
        Retry Connection
      </button>
    </div>
  );
}
