import { isDbConnected } from "../config/db.js";
import { User } from "../models/User.js";
import { Snapshot } from "../models/Snapshot.js";
import { Portfolio } from "../models/Portfolio.js";
import { Generation } from "../models/Generation.js";
import { ApiQuota } from "../models/ApiQuota.js";

// In-memory fallback stores (used only if MongoDB service is not running locally)
const memUsers = new Map(); // email -> userDoc
const memUsersById = new Map(); // id -> userDoc
const memSnapshots = new Map(); // username -> snapshotDoc
const memPortfoliosBySlug = new Map(); // slug -> portfolioDoc
const memPortfoliosByUser = new Map(); // userId -> portfolioDoc
const memGenerations = new Map(); // jobId -> genDoc
let memQuota = {
  provider: "github",
  limit: 60,
  remaining: 60,
  used: 0,
  resetAt: new Date(Date.now() + 3600 * 1000),
  cacheHits: 0,
  totalRequests: 0,
};

function serializePortfolio(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  return {
    ...obj,
    id: String(obj._id || obj.id),
  };
}

export const store = {
  // USERS
  async findUserByEmail(email) {
    const clean = email.toLowerCase().trim();
    if (isDbConnected()) {
      const doc = await User.findOne({ email: clean }).lean();
      return doc ? { ...doc, id: String(doc._id) } : null;
    }
    return memUsers.get(clean) || null;
  },

  async findUserById(id) {
    if (isDbConnected()) {
      const doc = await User.findById(id).lean();
      return doc ? { ...doc, id: String(doc._id) } : null;
    }
    return memUsersById.get(String(id)) || null;
  },

  async createUser(payload) {
    if (isDbConnected()) {
      const created = await User.create(payload);
      const obj = created.toObject();
      return { ...obj, id: String(obj._id) };
    }
    const id = `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const doc = {
      ...payload,
      id,
      _id: id,
      email: payload.email.toLowerCase().trim(),
      createdAt: new Date().toISOString(),
    };
    memUsers.set(doc.email, doc);
    memUsersById.set(id, doc);
    return doc;
  },

  // SNAPSHOTS (24h TTL cache)
  async getSnapshot(username) {
    const clean = username.toLowerCase().trim();
    if (isDbConnected()) {
      return await Snapshot.findOne({ username: clean }).lean();
    }
    const snap = memSnapshots.get(clean);
    if (!snap) return null;
    if (Date.now() - new Date(snap.fetchedAt).getTime() > 86400 * 1000) {
      memSnapshots.delete(clean);
      return null;
    }
    return snap;
  },

  async upsertSnapshot(username, data) {
    const clean = username.toLowerCase().trim();
    const payload = { ...data, username: clean, fetchedAt: new Date() };
    if (isDbConnected()) {
      return await Snapshot.findOneAndUpdate(
        { username: clean },
        { $set: payload },
        { upsert: true, new: true }
      ).lean();
    }
    memSnapshots.set(clean, payload);
    return payload;
  },

  // PORTFOLIOS
  async findPortfolioByUserId(userId) {
    if (isDbConnected()) {
      const doc = await Portfolio.findOne({ userId: String(userId) });
      return serializePortfolio(doc);
    }
    return memPortfoliosByUser.get(String(userId)) || null;
  },

  async findPortfolioById(id) {
    if (isDbConnected()) {
      const doc = await Portfolio.findById(id);
      return serializePortfolio(doc);
    }
    for (const p of memPortfoliosBySlug.values()) {
      if (p.id === id) return p;
    }
    return null;
  },

  async findPortfolioBySlug(slug) {
    const clean = slug.toLowerCase().trim();
    if (isDbConnected()) {
      const doc = await Portfolio.findOne({ slug: clean });
      return serializePortfolio(doc);
    }
    return memPortfoliosBySlug.get(clean) || null;
  },

  async savePortfolioForUser(userId, portfolioData) {
    const slug = (portfolioData.slug || portfolioData.githubUsername).toLowerCase().trim();
    if (isDbConnected()) {
      const existing = await Portfolio.findOne({ userId: String(userId) });
      if (existing) {
        Object.assign(existing, { ...portfolioData, userId: String(userId), slug });
        await existing.save();
        return serializePortfolio(existing);
      }
      // Ensure slug uniqueness if another user already claimed same handle
      const slugConflict = await Portfolio.findOne({ slug });
      const finalSlug = slugConflict
        ? `${slug}-${String(userId).slice(-4)}`
        : slug;
      const created = await Portfolio.create({
        ...portfolioData,
        userId: String(userId),
        slug: finalSlug,
      });
      return serializePortfolio(created);
    }

    const existing = memPortfoliosByUser.get(String(userId));
    const id = existing?.id || `port_${Date.now()}`;
    const doc = {
      ...portfolioData,
      id,
      userId: String(userId),
      slug,
      updatedAt: new Date().toISOString(),
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    memPortfoliosByUser.set(String(userId), doc);
    memPortfoliosBySlug.set(slug, doc);
    return doc;
  },

  async updatePortfolioById(id, patch) {
    if (isDbConnected()) {
      const doc = await Portfolio.findByIdAndUpdate(
        id,
        { $set: patch },
        { new: true }
      );
      return serializePortfolio(doc);
    }
    const found = await this.findPortfolioById(id);
    if (!found) return null;
    const updated = { ...found, ...patch, updatedAt: new Date().toISOString() };
    memPortfoliosBySlug.set(updated.slug, updated);
    memPortfoliosByUser.set(String(updated.userId), updated);
    return updated;
  },

  async trackPortfolioEvent(slug, eventType) {
    const clean = slug.toLowerCase().trim();
    const todayLabel = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
    });

    const portfolio = await this.findPortfolioBySlug(clean);
    if (!portfolio) return;

    const analytics = portfolio.analytics || {
      totalViews: 0,
      resumeDownloads: 0,
      projectClicks: 0,
      dailySeries: [],
    };

    if (eventType === "VIEW") analytics.totalViews += 1;
    if (eventType === "RESUME_DOWNLOAD") analytics.resumeDownloads += 1;
    if (eventType === "PROJECT_CLICK") analytics.projectClicks += 1;

    const series = [...(analytics.dailySeries || [])];
    let todayPoint = series.find((d) => d.date === todayLabel);
    if (!todayPoint) {
      todayPoint = { date: todayLabel, views: 0, downloads: 0, clicks: 0 };
      series.push(todayPoint);
    }
    if (eventType === "VIEW") todayPoint.views += 1;
    if (eventType === "RESUME_DOWNLOAD") todayPoint.downloads += 1;
    if (eventType === "PROJECT_CLICK") todayPoint.clicks += 1;
    analytics.dailySeries = series.slice(-14);

    await this.updatePortfolioById(portfolio.id, { analytics });
  },

  // GENERATIONS
  async createGeneration(payload) {
    if (isDbConnected()) {
      return await Generation.create(payload);
    }
    const doc = { ...payload, createdAt: new Date().toISOString() };
    memGenerations.set(payload.jobId, doc);
    return doc;
  },

  async updateGeneration(jobId, patch) {
    if (isDbConnected()) {
      return await Generation.findOneAndUpdate(
        { jobId },
        { $set: patch },
        { new: true }
      ).lean();
    }
    const existing = memGenerations.get(jobId);
    if (!existing) return null;
    const updated = { ...existing, ...patch };
    memGenerations.set(jobId, updated);
    return updated;
  },

  // API QUOTA
  async recordQuota({ limit, remaining, resetEpochSec, cacheHit = false, apiCall = false }) {
    if (isDbConnected()) {
      const update = {
        $inc: {
          cacheHits: cacheHit ? 1 : 0,
          totalRequests: apiCall ? 1 : 0,
        },
      };
      if (typeof limit === "number" && typeof remaining === "number") {
        update.$set = {
          limit,
          remaining,
          used: Math.max(0, limit - remaining),
          resetAt: resetEpochSec
            ? new Date(resetEpochSec * 1000)
            : new Date(Date.now() + 3600 * 1000),
        };
      }
      return await ApiQuota.findOneAndUpdate({ provider: "github" }, update, {
        upsert: true,
        new: true,
      }).lean();
    }

    if (cacheHit) memQuota.cacheHits += 1;
    if (apiCall) memQuota.totalRequests += 1;
    if (typeof limit === "number" && typeof remaining === "number") {
      memQuota = {
        ...memQuota,
        limit,
        remaining,
        used: Math.max(0, limit - remaining),
        resetAt: resetEpochSec ? new Date(resetEpochSec * 1000) : memQuota.resetAt,
      };
    }
    return memQuota;
  },

  async getQuota() {
    if (isDbConnected()) {
      return (
        (await ApiQuota.findOne({ provider: "github" }).lean()) || memQuota
      );
    }
    return memQuota;
  },
};
