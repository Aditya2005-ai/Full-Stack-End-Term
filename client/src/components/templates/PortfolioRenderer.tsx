"use client";

import React from "react";
import { resolveTemplate } from "@/lib/templateRegistry";
import { EtoffeAtelierTemplate } from "./EtoffeAtelierTemplate";
import { OdalineRunwayTemplate } from "./OdalineRunwayTemplate";
import { AerieContourTemplate } from "./AerieContourTemplate";
import { MonolithBentoTemplate } from "./MonolithBentoTemplate";
import { TerminalOSTemplate } from "./TerminalOSTemplate";
import { SwissMonographTemplate } from "./SwissMonographTemplate";
import type { PortfolioTemplateProps } from "./types";

export function PortfolioRenderer({
  data,
  theme,
  variant,
  onProjectClick,
}: PortfolioTemplateProps) {
  const resolvedVariant = variant ?? resolveTemplate(theme.templateId);
  const effectiveTheme = {
    ...theme,
    mode: resolvedVariant.defaultMode,
    accentColor: theme.accentColor || resolvedVariant.accent,
  };

  switch (resolvedVariant.engine) {
    case "etoffe":
      return (
        <EtoffeAtelierTemplate
          data={data}
          theme={effectiveTheme}
          variant={resolvedVariant}
          onProjectClick={onProjectClick}
        />
      );
    case "odaline":
      return (
        <OdalineRunwayTemplate
          data={data}
          theme={effectiveTheme}
          variant={resolvedVariant}
          onProjectClick={onProjectClick}
        />
      );
    case "aerie":
      return (
        <AerieContourTemplate
          data={data}
          theme={effectiveTheme}
          variant={resolvedVariant}
          onProjectClick={onProjectClick}
        />
      );
    case "terminal-os":
      return (
        <TerminalOSTemplate
          data={data}
          theme={effectiveTheme}
          variant={resolvedVariant}
          onProjectClick={onProjectClick}
        />
      );
    case "swiss":
      return (
        <SwissMonographTemplate
          data={data}
          theme={effectiveTheme}
          variant={resolvedVariant}
          onProjectClick={onProjectClick}
        />
      );
    case "monolith":
    default:
      return (
        <MonolithBentoTemplate
          data={data}
          theme={effectiveTheme}
          variant={resolvedVariant}
          onProjectClick={onProjectClick}
        />
      );
  }
}
