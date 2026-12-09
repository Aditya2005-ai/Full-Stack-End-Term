import { Octokit } from "@octokit/rest";
import { env } from "../config/env.js";
import { store } from "./store.service.js";
import { AppError } from "../middleware/errorHandler.js";

const octokit = new Octokit({
  auth: env.githubAppToken || undefined,
  userAgent: "GitFolio-Studio/2.0",
});

const LANGUAGE_COLORS = {
  TypeScript: "#E8B878",
  JavaScript: "#FACC15",
  Python: "#38BDF8",
  Rust: "#4ADE80",
  Go: "#2DD4BF",
  Java: "#F97316",
  "C++": "#F472B6",
  C: "#94A3B8",
  Ruby: "#FB7185",
  PHP: "#818CF8",
  Swift: "#FB923C",
  Kotlin: "#A78BFA",
  Dart: "#22D3EE",
  HTML: "#F59E0B",
  CSS: "#60A5FA",
  Shell: "#34D399",
};

function updateQuotaFromHeaders(headers, cacheHit = false) {
  const limit = Number(headers?.["x-ratelimit-limit"]);
  const remaining = Number(headers?.["x-ratelimit-remaining"]);
  const reset = Number(headers?.["x-ratelimit-reset"]);

  store
    .recordQuota({
      limit: Number.isFinite(limit) ? limit : undefined,
      remaining: Number.isFinite(remaining) ? remaining : undefined,
      resetEpochSec: Number.isFinite(reset) ? reset : undefined,
      cacheHit,
      apiCall: !cacheHit,
    })
    .catch(() => {});
}

function buildContributionsFromEvents(events) {
  const countsByDate = new Map();
  const today = new Date();

  for (const ev of events || []) {
    if (!ev?.created_at) continue;
    const day = ev.created_at.slice(0, 10);
    const weight =
      ev.type === "PushEvent"
        ? Math.max(1, ev.payload?.size || ev.payload?.commits?.length || 1)
        : 1;
    countsByDate.set(day, (countsByDate.get(day) || 0) + weight);
  }

  const days = [];
  for (let i = 139; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const count = countsByDate.get(dateStr) || 0;
    const level =
      count >= 8 ? 4 : count >= 5 ? 3 : count >= 2 ? 2 : count >= 1 ? 1 : 0;
    days.push({ date: dateStr, count, level });
  }
  return days;
}

function computeLanguageBreakdown(repos) {
  const tally = new Map();
  let totalWeight = 0;

  for (const repo of repos) {
    if (!repo.language) continue;
    const weight = Math.max(1, (repo.size || 10) + (repo.stargazers_count || 0) * 5);
    tally.set(repo.language, (tally.get(repo.language) || 0) + weight);
    totalWeight += weight;
  }

  if (totalWeight === 0) {
    return [{ name: "Markdown", percentage: 100, color: "#E8B878", bytes: 1024 }];
  }

  return [...tally.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, weight]) => ({
      name,
      percentage: Math.max(1, Math.round((weight / totalWeight) * 100)),
      color: LANGUAGE_COLORS[name] || "#94A3B8",
      bytes: weight * 1024,
    }));
}

async function fetchReadmeSafe(owner, repo) {
  try {
    const res = await octokit.rest.repos.getReadme({ owner, repo });
    updateQuotaFromHeaders(res.headers, false);
    if (!res.data?.content) return "";
    return Buffer.from(res.data.content, "base64").toString("utf8").slice(0, 4500);
  } catch {
    return "";
  }
}

/**
 * Fetches 100% real GitHub profile, repositories, READMEs, languages, and activity
 * using ETag (If-None-Match) caching against the 24h Snapshot TTL store.
 */
export async function fetchRealGitHubSnapshot(rawUsername, { forceFresh = false } = {}) {
  const username = rawUsername.trim().toLowerCase();
  const cached = await store.getSnapshot(username);

  let apiCallsUsed = 0;
  let cacheHits = 0;

  // Short-circuit if fetched within the last 5 minutes and not forced
  if (
    cached &&
    !forceFresh &&
    Date.now() - new Date(cached.fetchedAt).getTime() < 5 * 60 * 1000
  ) {
    cacheHits += 1;
    await store.recordQuota({ cacheHit: true });
    return { snapshot: cached, apiCallsUsed: 0, cacheHits: 1 };
  }

  let profile = cached?.profile || null;
  let profileEtag = cached?.profileEtag;
  let repos = cached?.repos || [];
  let reposEtag = cached?.reposEtag;

  // 1. Fetch Profile with ETag
  try {
    const res = await octokit.rest.users.getByUsername({
      username,
      headers: profileEtag ? { "If-None-Match": profileEtag } : undefined,
    });
    apiCallsUsed += 1;
    updateQuotaFromHeaders(res.headers, false);
    profile = res.data;
    profileEtag = res.headers.etag || profileEtag;
  } catch (err) {
    if (err?.status === 304 && cached?.profile) {
      cacheHits += 1;
      updateQuotaFromHeaders(err.response?.headers, true);
      profile = cached.profile;
    } else if (err?.status === 404) {
      throw new AppError(`GitHub user "@${username}" was not found.`, 404);
    } else if (err?.status === 403 || err?.status === 429) {
      if (cached) {
        return { snapshot: cached, apiCallsUsed, cacheHits: cacheHits + 1 };
      }
      throw new AppError(
        "GitHub API rate limit reached. Add GITHUB_APP_TOKEN in server/.env or retry shortly.",
        429
      );
    } else {
      throw new AppError(
        err?.message || `Failed to fetch GitHub user "@${username}".`,
        err?.status || 502
      );
    }
  }

  // 2. Fetch Public Repositories (non-fork prioritized, up to 30) with ETag
  try {
    const res = await octokit.rest.repos.listForUser({
      username,
      type: "owner",
      sort: "pushed",
      direction: "desc",
      per_page: 30,
      headers: reposEtag ? { "If-None-Match": reposEtag } : undefined,
    });
    apiCallsUsed += 1;
    updateQuotaFromHeaders(res.headers, false);
    reposEtag = res.headers.etag || reposEtag;

    const nonForks = res.data.filter((r) => !r.fork && !r.archived);
    const pool = nonForks.length >= 3 ? nonForks : res.data;

    // Sort top repos by stars + recency before fetching READMEs
    const sorted = [...pool].sort(
      (a, b) =>
        b.stargazers_count * 3 +
        b.forks_count * 2 -
        (a.stargazers_count * 3 + a.forks_count * 2)
    );

    const topForReadme = sorted.slice(0, 6);
    const readmes = await Promise.all(
      topForReadme.map(async (r) => {
        const text = await fetchReadmeSafe(r.owner?.login || username, r.name);
        apiCallsUsed += 1;
        return [r.id, text];
      })
    );
    const readmeMap = new Map(readmes);

    repos = sorted.slice(0, 12).map((r) => ({
      id: r.id,
      name: r.name,
      full_name: r.full_name,
      description: r.description || "",
      html_url: r.html_url,
      homepage: r.homepage || "",
      language: r.language || "Code",
      stargazers_count: r.stargazers_count || 0,
      forks_count: r.forks_count || 0,
      topics: Array.isArray(r.topics) ? r.topics : [],
      pushed_at: r.pushed_at || r.updated_at,
      updated_at: r.updated_at || r.pushed_at,
      size: r.size || 0,
      readmeText: readmeMap.get(r.id) || "",
    }));
  } catch (err) {
    if (err?.status === 304 && cached?.repos?.length) {
      cacheHits += 1;
      updateQuotaFromHeaders(err.response?.headers, true);
      repos = cached.repos;
    } else if (!cached?.repos?.length) {
      repos = [];
    }
  }

  // 3. Fetch real recent public events for contribution pulse
  let contributions = cached?.contributions || [];
  try {
    const eventsRes = await octokit.rest.activity.listPublicEventsForUser({
      username,
      per_page: 100,
    });
    apiCallsUsed += 1;
    updateQuotaFromHeaders(eventsRes.headers, false);
    contributions = buildContributionsFromEvents(eventsRes.data);
  } catch {
    if (!contributions.length) {
      contributions = buildContributionsFromEvents([]);
    }
  }

  const languages = computeLanguageBreakdown(repos);

  const saved = await store.upsertSnapshot(username, {
    profileEtag,
    reposEtag,
    profile,
    repos,
    languages,
    contributions,
  });

  return { snapshot: saved, apiCallsUsed, cacheHits };
}
