"use client";

import React from "react";
import { Toaster } from "sonner";

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#121620",
            border: "1px solid rgba(232, 184, 120, 0.24)",
            color: "#F6EFE6",
            fontFamily: "var(--font-jakarta), system-ui, sans-serif",
          },
        }}
      />
    </>
  );
}
