import type { PortfolioData } from "@/types/portfolio";

export interface LiveATSMetrics {
  total: number;
  actionVerbsImpact: number; // out of 30
  techKeywordMatch: number; // out of 25
  liveDemoLinks: number; // out of 25
  commitRecency: number; // out of 20
}

const STRONG_ACTION_VERBS = [
  "architected",
  "engineered",
  "built",
  "designed",
  "reduced",
  "accelerated",
  "scaled",
  "implemented",
  "optimized",
  "orchestrated",
  "eliminated",
  "launched",
  "delivered",
  "automated",
  "authored",
  "led",
  "cut",
  "improved",
  "published",
];

export function calculateLiveATS(portfolio: PortfolioData): LiveATSMetrics {
  const visibleProjects = portfolio.projects.filter((p) => p.visible);

  // 1. Action Verbs & Impact (30 pts): check action verbs + quantified numbers/metrics
  const allBullets = [
    ...visibleProjects.flatMap((p) => p.atsBullets),
    ...portfolio.experiences.filter((e) => e.visible).flatMap((e) => e.highlights),
  ];

  let verbHits = 0;
  let metricHits = 0;
  for (const bullet of allBullets) {
    const lower = bullet.toLowerCase();
    if (STRONG_ACTION_VERBS.some((v) => lower.includes(v))) {
      verbHits += 1;
    }
    if (/\d+%|\d+x|\d+ms|\d+k|\d+m|\$\d+|\d+\+/i.test(bullet)) {
      metricHits += 1;
    }
  }
  const bulletDenom = Math.max(4, allBullets.length);
  const verbScore = Math.min(18, Math.round((verbHits / bulletDenom) * 18));
  const metricScore = Math.min(12, Math.round((metricHits / bulletDenom) * 14));
  const actionVerbsImpact = Math.min(30, verbScore + metricScore);

  // 2. Tech Keyword Match (25 pts): skills count + project techStack coverage
  const uniqueStack = new Set<string>([
    ...portfolio.skills.map((s) => s.toLowerCase()),
    ...visibleProjects.flatMap((p) => p.techStack.map((t) => t.toLowerCase())),
  ]);
  const techKeywordMatch = Math.min(
    25,
    Math.round((Math.min(16, uniqueStack.size) / 16) * 25)
  );

  // 3. Live Demo Links (25 pts): ratio of visible projects with liveUrl + website/github
  const topProjects = visibleProjects.slice(0, 4);
  const withLiveUrl = topProjects.filter(
    (p) => Boolean(p.liveUrl && p.liveUrl.trim().startsWith("http"))
  ).length;
  const projectDemoPts =
    topProjects.length > 0
      ? Math.round((withLiveUrl / topProjects.length) * 21)
      : 0;
  const profileSiteBonus = portfolio.profile.socials.website ? 4 : 0;
  const liveDemoLinks = Math.min(25, projectDemoPts + profileSiteBonus);

  // 4. Commit Recency (20 pts): contribution pulse + recent updatedAt timestamps
  const recentCommits = portfolio.contributions
    .slice(-30)
    .reduce((sum, d) => sum + d.count, 0);
  const recentRepos = visibleProjects.filter((p) => {
    const ageDays =
      (Date.now() - new Date(p.updatedAt).getTime()) / (1000 * 60 * 60 * 24);
    return Number.isFinite(ageDays) && ageDays <= 90;
  }).length;
  const commitPts = Math.min(12, Math.round((Math.min(40, recentCommits) / 40) * 12));
  const repoRecencyPts =
    visibleProjects.length > 0
      ? Math.min(8, Math.round((recentRepos / Math.min(3, visibleProjects.length)) * 8))
      : 4;
  const commitRecency = Math.min(20, commitPts + repoRecencyPts);

  const total = Math.min(
    100,
    actionVerbsImpact + techKeywordMatch + liveDemoLinks + commitRecency
  );

  return {
    total,
    actionVerbsImpact,
    techKeywordMatch,
    liveDemoLinks,
    commitRecency,
  };
}
