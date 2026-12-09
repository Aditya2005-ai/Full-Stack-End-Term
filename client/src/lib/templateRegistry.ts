import type { TemplateId, TemplateSlug, ThemeMode } from "@/types/portfolio";

export type LayoutEngineId =
  | "etoffe"
  | "odaline"
  | "aerie"
  | "monolith"
  | "terminal-os"
  | "swiss";

export type TemplateCategory =
  | "Editorial"
  | "Gallery Runway"
  | "Cinematic"
  | "Bento"
  | "Developer CLI"
  | "Swiss Grid";

export interface TemplateDefinition {
  id: TemplateSlug;
  name: string;
  subtitle: string;
  category: TemplateCategory;
  engine: LayoutEngineId;
  defaultMode: ThemeMode;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  border: string;
  fontStyle: "serif" | "sans" | "mono";
}

export const TEMPLATE_REGISTRY: TemplateDefinition[] = [
  {
    id: "etoffe-atelier",
    name: "Étoffe Atelier",
    subtitle: "Moody editorial backdrop with oversized background serif keywords & numbered rooms",
    category: "Editorial",
    engine: "etoffe",
    defaultMode: "dark",
    bg: "#0C0D10",
    surface: "#14161C",
    text: "#F5F0EA",
    muted: "#9E9890",
    accent: "#D8B48A",
    border: "rgba(216, 180, 138, 0.22)",
    fontStyle: "serif",
  },
  {
    id: "odaline-runway",
    name: "Odaline Runway",
    subtitle: "Warm gallery ivory lookbook with depth-of-field project queue & synced spec rail",
    category: "Gallery Runway",
    engine: "odaline",
    defaultMode: "light",
    bg: "#F6F2EC",
    surface: "#FFFDF9",
    text: "#18181B",
    muted: "#6B655D",
    accent: "#B48A5A",
    border: "rgba(24, 24, 27, 0.12)",
    fontStyle: "serif",
  },
  {
    id: "aerie-contour",
    name: "Aerie Contour",
    subtitle: "Golden-hour horizon to obsidian with burnished gold topographic contours",
    category: "Cinematic",
    engine: "aerie",
    defaultMode: "dark",
    bg: "#07090E",
    surface: "#10141E",
    text: "#F6EFE6",
    muted: "#9C968E",
    accent: "#E8B878",
    border: "rgba(232, 184, 120, 0.22)",
    fontStyle: "serif",
  },
  {
    id: "monolith-bento",
    name: "Monolith Bento",
    subtitle: "Kinetic asymmetric glassmorphic bento grid with language ring & expandable drawers",
    category: "Bento",
    engine: "monolith",
    defaultMode: "dark",
    bg: "#0B0D12",
    surface: "#12151E",
    text: "#F6EFE6",
    muted: "#94A3B8",
    accent: "#E8B878",
    border: "rgba(255, 255, 255, 0.1)",
    fontStyle: "sans",
  },
  {
    id: "terminal-os",
    name: "Terminal OS",
    subtitle: "Authentic dark IDE file-tree explorer & interactive command prompt workspace",
    category: "Developer CLI",
    engine: "terminal-os",
    defaultMode: "dark",
    bg: "#070A0F",
    surface: "#0D121B",
    text: "#E6F4EA",
    muted: "#8492A6",
    accent: "#34D399",
    border: "rgba(52, 211, 153, 0.24)",
    fontStyle: "mono",
  },
  {
    id: "swiss-monograph",
    name: "Swiss Monograph",
    subtitle: "High-contrast off-white & jet-black architectural grid with 1px hairline rules",
    category: "Swiss Grid",
    engine: "swiss",
    defaultMode: "light",
    bg: "#FAFAF9",
    surface: "#FFFFFF",
    text: "#0A0A0A",
    muted: "#525252",
    accent: "#0A0A0A",
    border: "rgba(10, 10, 10, 0.16)",
    fontStyle: "sans",
  },
];

const LEGACY_ALIAS_MAP: Record<string, TemplateSlug> = {
  minimal: "etoffe-atelier",
  "minimal-editorial": "etoffe-atelier",
  bento: "monolith-bento",
  "bento-obsidian": "monolith-bento",
  terminal: "terminal-os",
  "terminal-matrix": "terminal-os",
  "aurum-executive": "aerie-contour",
  "swiss-grid": "swiss-monograph",
  "cyber-forensic": "terminal-os",
};

export function resolveTemplate(templateId?: TemplateId): TemplateDefinition {
  if (!templateId) return TEMPLATE_REGISTRY[0];
  const mappedSlug = LEGACY_ALIAS_MAP[templateId] ?? templateId;
  return (
    TEMPLATE_REGISTRY.find((t) => t.id === mappedSlug) ?? TEMPLATE_REGISTRY[0]
  );
}
