"use client";

import React, { Suspense, useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function ProgressBarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);

  // Stop bar as soon as route commits
  useEffect(() => {
    setNavigating(false);
  }, [pathname, searchParams]);

  // Start bar at 0ms on any internal link click
  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        anchor.target === "_blank"
      ) {
        return;
      }
      if (href === pathname) return;
      setNavigating(true);
    }

    document.addEventListener("click", handleDocumentClick, { capture: true });
    return () => document.removeEventListener("click", handleDocumentClick, { capture: true });
  }, [pathname]);

  if (!navigating) return null;

  return (
    <div
      role="progressbar"
      aria-label="Navigating"
      className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px] overflow-hidden bg-transparent"
    >
      <div className="h-full w-2/3 animate-pulse bg-gradient-to-r from-[#E8B878] via-[#F6E6D6] to-[#4ADE80] shadow-gold" />
    </div>
  );
}

export function NavigationProgressBar() {
  return (
    <Suspense fallback={null}>
      <ProgressBarInner />
    </Suspense>
  );
}
