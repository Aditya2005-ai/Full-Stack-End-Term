export type PortfolioStatus = "DRAFT" | "PUBLISHED" | "TAKEN_DOWN";

export type TemplateSlug =
  | "etoffe-atelier"
  | "odaline-runway"
  | "aerie-contour"
  | "monolith-bento"
  | "terminal-os"
  | "swiss-monograph";

export type LegacyTemplateSlug =
  | "minimal"
  | "bento"
  | "terminal"
  | "minimal-editorial"
  | "bento-obsidian"
  | "terminal-matrix"
  | "aurum-executive"
  | "swiss-grid"
  | "cyber-forensic";

export type TemplateId = TemplateSlug | LegacyTemplateSlug;

export type ThemeMode = "dark" | "light";

export interface ThemeConfig {
  templateId: TemplateId;
  mode: ThemeMode;
  accentColor: string;
  fontScale: "compact" | "default" | "relaxed";
  showHeatmap: boolean;
  showLanguageChart: boolean;
}

export interface SocialLinks {
  github: string;
  linkedin?: string;
  website?: string;
  twitter?: string;
  email?: string;
}

export interface PortfolioProfile {
  name: string;
  handle: string;
  headline: string;
  bio: string;
  bioEdited?: boolean;
  location?: string;
  company?: string;
  avatarUrl: string;
  openToWork: boolean;
  targetRole: string;
  yearsExperience: number;
  socials: SocialLinks;
}

export interface ProjectItem {
  id: string;
  repoId: number;
  name: string;
  fullName: string;
  description: string;
  aiSummary: string;
  atsBullets: string[];
  summaryEdited?: boolean;
  bulletsEdited?: boolean;
  techStack: string[];
  stars: number;
  forks: number;
  language: string;
  repoUrl: string;
  liveUrl?: string;
  visible: boolean;
  featured: boolean;
  order: number;
  isCustom?: boolean;
  score: number;
  updatedAt: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location?: string;
  startDate: string;
  endDate: string;
  current?: boolean;
  highlights: string[];
  visible: boolean;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  graduationYear: string;
  visible: boolean;
}

export type ATSSuggestionCategory = "impact" | "stack" | "links" | "docs";

export interface ATSSuggestion {
  id: string;
  category: ATSSuggestionCategory;
  title: string;
  description: string;
  impactPoints: number;
  targetProjectId?: string;
  applied: boolean;
  actionType: "ADD_LIVE_URL" | "ENHANCE_BULLETS" | "ADD_METRICS" | "EXPAND_README";
  suggestedValue?: string;
}

export interface ATSScoreBreakdown {
  total: number;
  impactVerbs: number;
  techStackDensity: number;
  liveDemoLinks: number;
  documentationQuality: number;
  suggestions: ATSSuggestion[];
}

export interface LanguageStat {
  name: string;
  percentage: number;
  color: string;
  bytes?: number;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface DailyAnalyticsPoint {
  date: string;
  views: number;
  downloads: number;
  clicks: number;
}

export interface PortfolioAnalytics {
  totalViews: number;
  resumeDownloads: number;
  projectClicks: number;
  dailySeries: DailyAnalyticsPoint[];
}

export interface PortfolioData {
  id: string;
  slug: string;
  userId: string;
  githubUsername: string;
  status: PortfolioStatus;
  takedownReason?: string;
  lastSyncedAt: string;
  syncCooldownUntil?: string;
  etag?: string;
  profile: PortfolioProfile;
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  skills: string[];
  languages: LanguageStat[];
  contributions: ContributionDay[];
  ats: ATSScoreBreakdown;
  theme: ThemeConfig;
  analytics: PortfolioAnalytics;
  createdAt: string;
  updatedAt: string;
}

export type GenerationStepId =
  | "FETCH_PROFILE"
  | "FETCH_REPOS"
  | "SCORE_REPOS"
  | "AI_DESCRIBE"
  | "ATS_CALCULATE"
  | "COMPLETE";

export interface GenerationStepState {
  step: GenerationStepId;
  label: string;
  detail: string;
  status: "pending" | "running" | "done" | "error";
  durationMs?: number;
}

export interface GenerationEvent {
  jobId: string;
  step: GenerationStepId;
  status: "pending" | "running" | "done" | "error";
  durationMs?: number;
  message: string;
  apiCallsUsed: number;
  cacheHits: number;
  progress: number;
  portfolioSlug?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  githubUsername?: string;
  avatarUrl?: string;
  role: "USER" | "ADMIN";
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface GitHubQuotaStatus {
  limit: number;
  remaining: number;
  used: number;
  resetAt: string;
  etagCacheHitRate: number;
}

export interface GenerationLogItem {
  id: string;
  jobId: string;
  username: string;
  status: "SUCCESS" | "FAILED" | "RUNNING";
  durationMs: number;
  apiCallsUsed: number;
  cacheHits: number;
  createdAt: string;
}

export interface AdminPortfolioRow {
  id: string;
  slug: string;
  githubUsername: string;
  ownerName: string;
  status: PortfolioStatus;
  atsScore: number;
  views: number;
  takedownReason?: string;
  updatedAt: string;
}

export interface AdminDashboardData {
  kpis: {
    totalPortfolios: number;
    publishedPortfolios: number;
    totalGenerations24h: number;
    avgAtsScore: number;
    avgGenerationTimeMs: number;
  };
  quota: GitHubQuotaStatus;
  quotaHistory: Array<{
    hour: string;
    apiCalls: number;
    cacheHits: number;
  }>;
  generationLogs: GenerationLogItem[];
  portfolios: AdminPortfolioRow[];
}
