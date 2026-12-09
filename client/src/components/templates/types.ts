import type { PortfolioData, ThemeConfig } from "@/types/portfolio";
import type { TemplateDefinition } from "@/lib/templateRegistry";

export interface PortfolioTemplateProps {
  data: PortfolioData;
  theme: ThemeConfig;
  variant?: TemplateDefinition;
  onProjectClick?: (projectId: string) => void;
}
