const GITHUB_USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

const RESERVED_GITHUB_PATHS = new Set([
  "features",
  "enterprise",
  "pricing",
  "login",
  "join",
  "explore",
  "topics",
  "trending",
  "collections",
  "events",
  "sponsors",
  "settings",
  "marketplace",
  "orgs",
  "organizations",
  "about",
  "security",
  "search",
  "notifications",
]);

/**
 * Extracts a GitHub username from full URLs or plain handles:
 * - https://github.com/aman-codes
 * - https://github.com/aman-codes/
 * - github.com/aman-codes?tab=repositories
 * - @aman-codes
 * - aman-codes
 */
export function parseGitHubInput(rawInput) {
  if (typeof rawInput !== "string") {
    return { ok: false, error: "Enter a GitHub profile URL or username." };
  }

  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: "Enter a GitHub profile URL or username." };
  }

  // Handle @username or plain username
  if (!trimmed.includes("/") && !trimmed.includes(".")) {
    const handle = trimmed.replace(/^@+/, "");
    if (!GITHUB_USERNAME_REGEX.test(handle) || RESERVED_GITHUB_PATHS.has(handle.toLowerCase())) {
      return {
        ok: false,
        error: "Invalid GitHub username. Use letters, numbers, and single hyphens (max 39 chars).",
      };
    }
    return { ok: true, username: handle.toLowerCase() };
  }

  // Normalize URL without scheme (e.g., github.com/aman-codes?tab=repositories)
  const candidateUrl = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let parsed;
  try {
    parsed = new URL(candidateUrl);
  } catch {
    return {
      ok: false,
      error: "Invalid URL format. Paste a GitHub profile URL like https://github.com/torvalds.",
    };
  }

  const hostname = parsed.hostname.toLowerCase().replace(/^www\./, "");
  if (hostname !== "github.com") {
    return {
      ok: false,
      error: "Only github.com profile URLs are supported (e.g., https://github.com/torvalds).",
    };
  }

  const segments = parsed.pathname
    .split("/")
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length === 0) {
    return {
      ok: false,
      error: "GitHub URL must include a username (e.g., https://github.com/torvalds).",
    };
  }

  if (segments.length > 1) {
    const probableUser = segments[0].replace(/^@+/, "");
    return {
      ok: false,
      error: `That looks like a repository URL. Enter the profile URL instead (e.g. https://github.com/${probableUser}).`,
    };
  }

  const username = segments[0].replace(/^@+/, "");
  if (!GITHUB_USERNAME_REGEX.test(username) || RESERVED_GITHUB_PATHS.has(username.toLowerCase())) {
    return {
      ok: false,
      error: "Invalid GitHub username in URL.",
    };
  }

  return { ok: true, username: username.toLowerCase() };
}
