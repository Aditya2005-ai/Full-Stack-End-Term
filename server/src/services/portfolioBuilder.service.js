import { rankRepositories, calculateRepoATS } from "./score.service.js";
import { cleanResumeText, synthesizePortfolioCopy } from "./ai.service.js";

function normalizeExternalUrl(url) {
  if (!url || typeof url !== "string") return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.includes(".")) return `https://${trimmed}`;
  return undefined;
}

/**
 * Builds a full PortfolioData payload purely from real GitHub snapshot data.
 * If existingPortfolio is provided, preserves user-edited fields (non-destructive sync).
 */
export async function buildPortfolioFromSnapshot(
  snapshot,
  { userId = "public_preview", existingPortfolio = null } = {}
) {
  const ghProfile = snapshot.profile;
  const rankedRepos = rankRepositories(snapshot.repos || []);
  const aiCopy = await synthesizePortfolioCopy(ghProfile, rankedRepos);
  const aiProjectMap = new Map(
    aiCopy.projects.map((p) => [p.name.toLowerCase(), p])
  );

  // Extract unique skills from languages, topics, and repo primary languages
  const skillSet = new Set();
  for (const lang of snapshot.languages || []) {
    if (lang.name) skillSet.add(lang.name);
  }
  for (const r of rankedRepos) {
    if (r.language && r.language !== "Code") skillSet.add(r.language);
    for (const topic of r.topics || []) {
      if (topic.length <= 24) skillSet.add(topic);
    }
  }

  const existingProjectByRepoId = new Map(
    (existingPortfolio?.projects || []).map((p) => [p.repoId, p])
  );

  const syncedProjects = rankedRepos.slice(0, 8).map((repo, idx) => {
    const ai = aiProjectMap.get(repo.name.toLowerCase());
    const prev = existingProjectByRepoId.get(repo.id);
    const techStack = [
      repo.language && repo.language !== "Code" ? repo.language : null,
      ...(repo.topics || []).slice(0, 4),
    ].filter(Boolean);

    const cleanDesc = cleanResumeText(repo.description);
    return {
      id: prev?.id || `repo-${repo.id}`,
      repoId: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      description: cleanDesc || `Open-source ${repo.language} repository.`,
      aiSummary:
        prev?.summaryEdited && prev.aiSummary
          ? cleanResumeText(prev.aiSummary)
          : cleanResumeText(
              ai?.aiSummary || cleanDesc || `Built ${repo.name} in ${repo.language}.`
            ),
      atsBullets:
        prev?.bulletsEdited && prev.atsBullets?.length
          ? prev.atsBullets.map((b) => cleanResumeText(b)).filter(Boolean)
          : (ai?.atsBullets || [
              `Developed ${repo.name} (${techStack.join(", ") || repo.language}) with ${repo.stargazers_count} GitHub stars.`,
            ])
              .map((b) => cleanResumeText(b))
              .filter(Boolean),
      summaryEdited: Boolean(prev?.summaryEdited),
      bulletsEdited: Boolean(prev?.bulletsEdited),
      techStack: techStack.length ? techStack : ["Git", "Open Source"],
      stars: repo.stargazers_count || 0,
      forks: repo.forks_count || 0,
      language: repo.language || "Code",
      repoUrl: repo.html_url,
      liveUrl: prev?.liveUrl || normalizeExternalUrl(repo.homepage),
      visible: prev?.visible ?? idx < 6,
      featured: prev?.featured ?? idx < 2,
      order: prev?.order ?? idx,
      isCustom: false,
      score: repo.computedScore,
      updatedAt: repo.pushed_at || repo.updated_at || new Date().toISOString(),
    };
  });

  // Preserve any custom user-created projects on sync
  const customProjects = (existingPortfolio?.projects || []).filter((p) => p.isCustom);
  const allProjects = [...syncedProjects, ...customProjects].sort(
    (a, b) => a.order - b.order
  );

  const createdYear = ghProfile.created_at
    ? new Date(ghProfile.created_at).getUTCFullYear()
    : new Date().getUTCFullYear() - 2;
  const yearsExperience = Math.max(1, new Date().getUTCFullYear() - createdYear);

  const handle = ghProfile.login.toLowerCase();
  const profile = {
    name: existingPortfolio?.profile?.name || ghProfile.name || ghProfile.login,
    handle,
    headline: existingPortfolio?.profile?.headline || aiCopy.headline,
    bio:
      existingPortfolio?.profile?.bioEdited && existingPortfolio.profile.bio
        ? existingPortfolio.profile.bio
        : aiCopy.bio,
    bioEdited: Boolean(existingPortfolio?.profile?.bioEdited),
    location: existingPortfolio?.profile?.location ?? ghProfile.location ?? undefined,
    company: existingPortfolio?.profile?.company ?? ghProfile.company ?? undefined,
    avatarUrl: ghProfile.avatar_url,
    openToWork: existingPortfolio?.profile?.openToWork ?? Boolean(ghProfile.hireable),
    targetRole: existingPortfolio?.profile?.targetRole || "Software Engineer",
    yearsExperience,
    socials: {
      github: ghProfile.html_url || `https://github.com/${handle}`,
      website:
        existingPortfolio?.profile?.socials?.website ||
        normalizeExternalUrl(ghProfile.blog),
      twitter:
        existingPortfolio?.profile?.socials?.twitter ||
        (ghProfile.twitter_username
          ? `https://x.com/${ghProfile.twitter_username}`
          : undefined),
      linkedin: existingPortfolio?.profile?.socials?.linkedin,
      email: existingPortfolio?.profile?.socials?.email || ghProfile.email || undefined,
    },
  };

  const skills = existingPortfolio?.skills?.length
    ? existingPortfolio.skills
    : [...skillSet].slice(0, 14);

  const experiences = existingPortfolio?.experiences?.length
    ? existingPortfolio.experiences
    : ghProfile.company
    ? [
        {
          id: "exp-gh-1",
          role: "Software Engineer",
          company: ghProfile.company.replace(/^@/, ""),
          location: ghProfile.location || undefined,
          startDate: `${Math.max(createdYear, new Date().getUTCFullYear() - 3)}-01`,
          endDate: "Present",
          current: true,
          highlights: [
            `Maintained public open-source tooling and repositories on GitHub (@${handle}).`,
          ],
          visible: true,
        },
      ]
    : [];

  const education = existingPortfolio?.education || [];
  const contributions = snapshot.contributions || [];

  const ats = calculateRepoATS({
    profile,
    projects: allProjects,
    skills,
    contributions,
  });

  const nowIso = new Date().toISOString();

  return {
    id: existingPortfolio?.id || `preview_${handle}`,
    slug: existingPortfolio?.slug || handle,
    userId: existingPortfolio?.userId || userId,
    githubUsername: handle,
    status: existingPortfolio?.status || "DRAFT",
    takedownReason: existingPortfolio?.takedownReason,
    lastSyncedAt: nowIso,
    syncCooldownUntil: existingPortfolio?.syncCooldownUntil,
    etag: snapshot.profileEtag,
    profile,
    projects: allProjects,
    experiences,
    education,
    skills,
    languages: snapshot.languages || [],
    contributions,
    ats,
    theme: existingPortfolio?.theme || {
      templateId: "bento-obsidian",
      mode: "dark",
      accentColor: "#E8B878",
      fontScale: "default",
      showHeatmap: true,
      showLanguageChart: true,
    },
    analytics: existingPortfolio?.analytics || {
      totalViews: 0,
      resumeDownloads: 0,
      projectClicks: 0,
      dailySeries: [],
    },
    createdAt: existingPortfolio?.createdAt || nowIso,
    updatedAt: nowIso,
  };
}
