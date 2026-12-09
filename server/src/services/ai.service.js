import { z } from "zod";
import { env } from "../config/env.js";

const AIProjectOutputSchema = z.object({
  headline: z.string().min(4),
  bio: z.string().min(10),
  projects: z.array(
    z.object({
      name: z.string(),
      aiSummary: z.string(),
      atsBullets: z.array(z.string()).min(1).max(3),
    })
  ),
});

export function cleanResumeText(raw) {
  return String(raw || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/(^|\s)#{1,6}\s*/g, " ")
    .replace(/^[=\-*_]{3,}\s*$/gm, " ")
    .replace(/[=]{3,}|[-]{3,}|[*]{3,}|[_]{3,}/g, " ")
    .replace(/^\s*[-*+•]\s+/gm, " ")
    .replace(/[*_~>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractReadmeHighlights(repo) {
  const cleaned = cleanResumeText(repo.readmeText);
  const baseDesc = cleanResumeText(repo.description);
  const sentences = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => cleanResumeText(s))
    .filter((s) => s.length >= 28 && s.length <= 210 && !/^https?:\/\//i.test(s));

  const stackList = [repo.language, ...(repo.topics || [])]
    .filter(Boolean)
    .slice(0, 4)
    .join(", ");

  const summary =
    baseDesc ||
    sentences[0] ||
    `Engineered ${repo.name} using ${stackList || "modern open-source tooling"}.`;

  const bullets = [];
  if (baseDesc) {
    bullets.push(
      `Built ${repo.name} (${stackList || repo.language}): ${baseDesc.replace(/\.$/, "")}.`
    );
  }
  if (sentences[0] && sentences[0] !== baseDesc) {
    bullets.push(sentences[0]);
  }
  if (repo.stargazers_count > 0 || repo.forks_count > 0) {
    bullets.push(
      `Achieved ${repo.stargazers_count.toLocaleString()} GitHub stars and ${repo.forks_count.toLocaleString()} community forks.`
    );
  } else if (sentences[1]) {
    bullets.push(sentences[1]);
  }

  if (bullets.length === 0) {
    bullets.push(
      `Developed and maintained ${repo.name} with ${stackList || "version-controlled source architecture"}.`
    );
  }

  return {
    name: repo.name,
    aiSummary: cleanResumeText(summary).slice(0, 260),
    atsBullets: bullets.map((b) => cleanResumeText(b)).filter(Boolean).slice(0, 3),
  };
}

async function callGeminiOrGroq(prompt) {
  if (!env.aiApiKey) return null;

  if (env.aiProvider === "groq") {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.aiApiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You are a technical resume writer. Return strictly valid JSON matching the requested schema. Never invent metrics not supported by the provided GitHub data.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.3,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return content ? JSON.parse(content) : null;
  }

  // Default: Gemini REST generateContent
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(env.aiApiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.3,
      },
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return text ? JSON.parse(text) : null;
}

/**
 * Generates clean, factual headline, bio, and project ATS bullets.
 * Uses Gemini/Groq when AI_API_KEY is configured and validates with Zod,
 * otherwise cleanly distills real GitHub profile & README text.
 */
export async function synthesizePortfolioCopy(profile, rankedRepos) {
  const topRepos = rankedRepos.slice(0, 6);
  const topLangs = [...new Set(topRepos.map((r) => r.language).filter(Boolean))].slice(0, 3);

  const fallbackHeadline = topLangs.length
    ? `Software Engineer — ${topLangs.join(" · ")} & Open Source`
    : "Software Engineer & Open Source Contributor";

  const fallbackBio = cleanResumeText(
    profile.bio?.trim() ||
      `Software engineer (@${profile.login}) building ${topLangs.join(", ") || "open-source"} systems across ${profile.public_repos || topRepos.length} public repositories on GitHub.`
  );

  const fallbackResult = {
    headline: fallbackHeadline,
    bio: fallbackBio,
    projects: topRepos.map(extractReadmeHighlights),
  };

  if (!env.aiApiKey || topRepos.length === 0) {
    return fallbackResult;
  }

  try {
    const prompt = JSON.stringify({
      task: "Generate a concise engineering headline, 2-sentence bio, and 2 factual ATS resume bullets per repository from the real GitHub metadata below. Return JSON { headline, bio, projects: [{ name, aiSummary, atsBullets }] }.",
      profile: {
        name: profile.name || profile.login,
        login: profile.login,
        bio: profile.bio,
        company: profile.company,
        location: profile.location,
        publicRepos: profile.public_repos,
      },
      repositories: topRepos.map((r) => ({
        name: r.name,
        description: r.description,
        language: r.language,
        topics: r.topics,
        stars: r.stargazers_count,
        forks: r.forks_count,
        homepage: r.homepage,
        readmeExcerpt: cleanResumeText(r.readmeText).slice(0, 900),
      })),
    });

    const rawAi = await callGeminiOrGroq(prompt);
    const parsed = AIProjectOutputSchema.safeParse(rawAi);
    if (parsed.success) {
      return parsed.data;
    }
  } catch {
    // Fall back cleanly to deterministic README distillation
  }

  return fallbackResult;
}
