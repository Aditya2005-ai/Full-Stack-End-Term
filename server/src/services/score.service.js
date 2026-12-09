const STRONG_ACTION_VERBS = [
  "architected",
  "engineered",
  "built",
  "designed",
  "developed",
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
  "created",
  "improved",
  "published",
  "maintained",
];

/**
 * Ranks raw GitHub repositories by engineering signal:
 * stars, forks, recency, live homepage, description, topics, and README depth.
 */
export function rankRepositories(repos) {
  const now = Date.now();
  return [...(repos || [])]
    .map((repo) => {
      const starPts = Math.min(35, Math.round(Math.log10(repo.stargazers_count + 1) * 14));
      const forkPts = Math.min(12, Math.round(Math.log10(repo.forks_count + 1) * 7));
      const ageDays = Math.max(
        0,
        (now - new Date(repo.pushed_at || repo.updated_at || now).getTime()) /
          (1000 * 60 * 60 * 24)
      );
      const recencyPts = ageDays <= 30 ? 20 : ageDays <= 90 ? 15 : ageDays <= 365 ? 9 : 4;
      const docPts =
        (repo.description ? 8 : 0) +
        (repo.readmeText && repo.readmeText.length > 200 ? 12 : repo.readmeText ? 6 : 0);
      const demoPts = repo.homepage && repo.homepage.startsWith("http") ? 10 : 0;
      const topicPts = Math.min(5, (repo.topics?.length || 0) * 2);

      const computedScore = Math.min(
        100,
        Math.max(35, starPts + forkPts + recencyPts + docPts + demoPts + topicPts)
      );

      return { ...repo, computedScore };
    })
    .sort((a, b) => b.computedScore - a.computedScore);
}

/**
 * Calculates real 0-100 ATS score across 4 dimensions:
 * - Action Verbs & Impact (30 pts)
 * - Tech Keyword Match (25 pts)
 * - Live Demo Links (25 pts)
 * - Commit Recency (20 pts)
 */
export function calculateRepoATS({ profile, projects, skills, contributions }) {
  const visibleProjects = (projects || []).filter((p) => p.visible !== false);
  const topProjects = visibleProjects.slice(0, 4);

  // 1. Action Verbs & Impact (0-30)
  const bullets = visibleProjects.flatMap((p) => p.atsBullets || []);
  let verbMatches = 0;
  let metricMatches = 0;

  for (const b of bullets) {
    const lower = String(b).toLowerCase();
    if (STRONG_ACTION_VERBS.some((v) => lower.includes(v))) verbMatches += 1;
    if (/\d+%|\d+x|\d+ms|\d+k|\d+m|\d+\+/i.test(b)) metricMatches += 1;
  }

  const denom = Math.max(4, bullets.length);
  const verbPts = Math.min(18, Math.round((verbMatches / denom) * 18));
  const metricPts = Math.min(12, Math.round((metricMatches / denom) * 14));
  const actionVerbsImpact = Math.min(30, verbPts + metricPts);

  // 2. Tech Keyword Match (0-25)
  const uniqueTech = new Set([
    ...(skills || []).map((s) => s.toLowerCase()),
    ...visibleProjects.flatMap((p) => (p.techStack || []).map((t) => t.toLowerCase())),
  ]);
  const techKeywordMatch = Math.min(
    25,
    Math.round((Math.min(14, uniqueTech.size) / 14) * 25)
  );

  // 3. Live Demo Links (0-25)
  const withLiveUrl = topProjects.filter(
    (p) => typeof p.liveUrl === "string" && /^https?:\/\//i.test(p.liveUrl.trim())
  );
  const projectDemoPts =
    topProjects.length > 0
      ? Math.round((withLiveUrl.length / topProjects.length) * 21)
      : 0;
  const websiteBonus = profile?.socials?.website ? 4 : 0;
  const liveDemoLinks = Math.min(25, projectDemoPts + websiteBonus);

  // 4. Commit Recency (0-20)
  const recentCommits = (contributions || [])
    .slice(-30)
    .reduce((sum, d) => sum + (d.count || 0), 0);
  const recentRepos = visibleProjects.filter((p) => {
    const ageDays =
      (Date.now() - new Date(p.updatedAt || Date.now()).getTime()) /
      (1000 * 60 * 60 * 24);
    return Number.isFinite(ageDays) && ageDays <= 90;
  }).length;
  const commitPts = Math.min(12, Math.round((Math.min(30, recentCommits) / 30) * 12));
  const repoRecencyPts =
    visibleProjects.length > 0
      ? Math.min(8, Math.round((recentRepos / Math.min(3, visibleProjects.length)) * 8))
      : 0;
  const commitRecency = Math.min(20, commitPts + repoRecencyPts);

  const total = Math.min(
    100,
    actionVerbsImpact + techKeywordMatch + liveDemoLinks + commitRecency
  );

  // Actionable Suggestions derived from actual repo gaps
  const suggestions = [];
  const missingLiveProj = topProjects.find(
    (p) => !p.liveUrl || !/^https?:\/\//i.test(p.liveUrl)
  );
  if (missingLiveProj) {
    suggestions.push({
      id: `sug-live-${missingLiveProj.id}`,
      category: "links",
      title: `Add live demo URL to ${missingLiveProj.name}`,
      description:
        "Recruiters and ATS scorers prioritize verifiable live deployments on top repositories.",
      impactPoints: 6,
      targetProjectId: missingLiveProj.id,
      applied: false,
      actionType: "ADD_LIVE_URL",
      suggestedValue: `https://${missingLiveProj.name.toLowerCase()}.vercel.app`,
    });
  }

  if (metricMatches < 2 && topProjects[0]) {
    suggestions.push({
      id: `sug-metric-${topProjects[0].id}`,
      category: "impact",
      title: `Quantify impact in ${topProjects[0].name}`,
      description:
        "Add measurable scale (stars, latency, or user count) to strengthen Action Verbs & Impact.",
      impactPoints: 5,
      targetProjectId: topProjects[0].id,
      applied: false,
      actionType: "ADD_METRICS",
      suggestedValue: `Engineered ${topProjects[0].name} in ${topProjects[0].language}, earning ${topProjects[0].stars.toLocaleString()} GitHub stars and ${topProjects[0].forks.toLocaleString()} forks.`,
    });
  }

  if (topProjects[1] && (topProjects[1].atsBullets || []).length < 2) {
    suggestions.push({
      id: `sug-docs-${topProjects[1].id}`,
      category: "docs",
      title: `Expand technical bullet for ${topProjects[1].name}`,
      description:
        "Include architecture, stack keywords, and outcomes for stronger ATS keyword density.",
      impactPoints: 4,
      targetProjectId: topProjects[1].id,
      applied: false,
      actionType: "ENHANCE_BULLETS",
      suggestedValue: `Implemented ${topProjects[1].techStack.slice(0, 3).join(", ")} architecture with automated CI verification.`,
    });
  }

  return {
    total,
    actionVerbsImpact,
    techKeywordMatch,
    liveDemoLinksScore: liveDemoLinks,
    commitRecency,
    impactVerbs: Math.round((actionVerbsImpact / 30) * 100),
    techStackDensity: Math.round((techKeywordMatch / 25) * 100),
    liveDemoLinks: Math.round((liveDemoLinks / 25) * 100),
    documentationQuality: Math.round((commitRecency / 20) * 100),
    suggestions,
  };
}
