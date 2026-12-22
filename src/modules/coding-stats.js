import {
  CODING_PROFILES,
  CODING_STATS_CONFIG,
} from '../data/codingStats.js';

/**
 * Fetches public coding statistics asynchronously without blocking initial paint.
 * - Uses per-request timeouts (`AbortController`) for compatibility and reliability.
 * - Caches successful payloads in `localStorage` to respect API rate limits.
 * - Never fabricates values or substitutes `0` when an actual value is unknown.
 * - Never exposes sensitive personal fields (e.g. birthday) from public profiles.
 */
export class CodingStatsService {
  constructor() {
    this.cacheKey = CODING_STATS_CONFIG.cacheKey;
    this.cacheTtl = CODING_STATS_CONFIG.cacheTtlMs;
    this.timeoutMs = CODING_STATS_CONFIG.requestTimeoutMs;
  }

  readCache() {
    try {
      const raw = localStorage.getItem(this.cacheKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      return parsed;
    } catch {
      return null;
    }
  }

  writeCache(platformId, data) {
    try {
      const current = this.readCache() || {};
      current[platformId] = {
        updatedAt: Date.now(),
        data,
      };
      localStorage.setItem(this.cacheKey, JSON.stringify(current));
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }

  getCached(platformId, ignoreExpiry = false) {
    const cache = this.readCache();
    const entry = cache?.[platformId];
    if (!entry || !entry.data) return null;
    if (!ignoreExpiry && Date.now() - entry.updatedAt > this.cacheTtl) {
      return null;
    }
    return entry.data;
  }

  async fetchJson(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  isNumber(val) {
    return typeof val === 'number' && Number.isFinite(val);
  }

  /**
   * LeetCode via public read-only `alfa-leetcode-api`.
   * Explicitly picks ONLY coding stats fields (no birthday/personal fields).
   */
  async fetchLeetCode(username) {
    const base = `https://alfa-leetcode-api.onrender.com/${encodeURIComponent(username)}`;
    const [solvedRes, profileRes, contestRes, badgesRes, calendarRes] =
      await Promise.allSettled([
        this.fetchJson(`${base}/solved`),
        this.fetchJson(base),
        this.fetchJson(`${base}/contest`),
        this.fetchJson(`${base}/badges`),
        this.fetchJson(`${base}/calendar`),
      ]);

    const solved = solvedRes.status === 'fulfilled' ? solvedRes.value : null;
    const profile = profileRes.status === 'fulfilled' ? profileRes.value : null;
    const contest = contestRes.status === 'fulfilled' ? contestRes.value : null;
    const badges = badgesRes.status === 'fulfilled' ? badgesRes.value : null;
    const calendar =
      calendarRes.status === 'fulfilled' ? calendarRes.value : null;

    const hasAny =
      (solved && this.isNumber(solved.solvedProblem)) ||
      (profile && this.isNumber(profile.ranking)) ||
      (calendar && this.isNumber(calendar.totalActiveDays));

    if (!hasAny) {
      throw new Error('LeetCode stats unavailable');
    }

    // Parse contest rating only if API explicitly returns a positive finite number
    let contestRating = null;
    if (contest && this.isNumber(contest.contestRating) && contest.contestRating > 0) {
      contestRating = Math.round(contest.contestRating);
    }

    // Parse recent activity heatmap from submissionCalendar JSON string
    let heatmap = [];
    if (calendar && typeof calendar.submissionCalendar === 'string') {
      try {
        const parsed = JSON.parse(calendar.submissionCalendar);
        heatmap = Object.entries(parsed).map(([ts, count]) => ({
          date: new Date(Number(ts) * 1000).toISOString().slice(0, 10),
          count: Number(count) || 0,
        }));
      } catch {
        heatmap = [];
      }
    }

    return {
      totalSolved: this.isNumber(solved?.solvedProblem) ? solved.solvedProblem : null,
      easySolved: this.isNumber(solved?.easySolved) ? solved.easySolved : null,
      mediumSolved: this.isNumber(solved?.mediumSolved) ? solved.mediumSolved : null,
      hardSolved: this.isNumber(solved?.hardSolved) ? solved.hardSolved : null,
      contestRating,
      ranking:
        this.isNumber(profile?.ranking) && profile.ranking > 0
          ? profile.ranking
          : null,
      streak: this.isNumber(calendar?.streak) ? calendar.streak : null,
      totalActiveDays: this.isNumber(calendar?.totalActiveDays)
        ? calendar.totalActiveDays
        : null,
      badgesCount: this.isNumber(badges?.badgesCount) ? badges.badgesCount : null,
      badges: Array.isArray(badges?.badges)
        ? badges.badges
            .filter((b) => b && b.displayName)
            .slice(0, 3)
            .map((b) => ({ name: b.displayName }))
        : [],
      heatmap,
    };
  }

  /**
   * CodeChef via public read-only `codechef-api`.
   */
  async fetchCodeChef(username) {
    const url = `https://codechef-api.vercel.app/handle/${encodeURIComponent(username)}`;
    const data = await this.fetchJson(url);

    if (!data || data.success === false) {
      throw new Error('CodeChef stats unavailable');
    }

    const heatmap = Array.isArray(data.heatMap)
      ? data.heatMap.map((entry) => ({
          date: String(entry.date || ''),
          count: Number(entry.value) || 0,
        }))
      : [];

    const ratingData = Array.isArray(data.ratingData) ? data.ratingData : null;

    return {
      currentRating: this.isNumber(data.currentRating) ? data.currentRating : null,
      highestRating: this.isNumber(data.highestRating) ? data.highestRating : null,
      stars: typeof data.stars === 'string' && data.stars.trim() ? data.stars.trim() : null,
      globalRank:
        this.isNumber(data.globalRank) && data.globalRank > 0
          ? data.globalRank
          : null,
      countryRank:
        this.isNumber(data.countryRank) && data.countryRank > 0
          ? data.countryRank
          : null,
      contestsParticipated: ratingData ? ratingData.length : null,
      problemsSolved: this.isNumber(data.problemsSolved)
        ? data.problemsSolved
        : null,
      heatmap,
    };
  }

  /**
   * GitHub via official GitHub REST API + public contribution graph API.
   */
  async fetchGitHub(username) {
    const [userRes, contribRes] = await Promise.allSettled([
      this.fetchJson(`https://api.github.com/users/${encodeURIComponent(username)}`),
      this.fetchJson(
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`
      ),
    ]);

    const user = userRes.status === 'fulfilled' ? userRes.value : null;
    const contrib = contribRes.status === 'fulfilled' ? contribRes.value : null;

    if (!user && !contrib) {
      throw new Error('GitHub stats unavailable');
    }

    const contributions = Array.isArray(contrib?.contributions)
      ? contrib.contributions.map((d) => ({
          date: d.date,
          count: Number(d.count) || 0,
          level: Number(d.level) || 0,
        }))
      : [];

    return {
      publicRepos: this.isNumber(user?.public_repos) ? user.public_repos : null,
      followers: this.isNumber(user?.followers) ? user.followers : null,
      following: this.isNumber(user?.following) ? user.following : null,
      contributionsLastYear: this.isNumber(contrib?.total?.lastYear)
        ? contrib.total.lastYear
        : null,
      heatmap: contributions,
    };
  }

  async loadPlatform(profile, forceRefresh = false) {
    if (profile.source === 'manual') {
      return {
        status: 'manual',
        stats: { ...profile.manualStats },
      };
    }

    if (!forceRefresh) {
      const cached = this.getCached(profile.id);
      if (cached) {
        return {
          status: 'live',
          cached: true,
          stats: this.mergeWithManual(cached, profile.manualStats),
        };
      }
    }

    try {
      let data;
      if (profile.id === 'leetcode') {
        data = await this.fetchLeetCode(profile.username);
      } else if (profile.id === 'codechef') {
        data = await this.fetchCodeChef(profile.username);
      } else if (profile.id === 'github') {
        data = await this.fetchGitHub(profile.username);
      } else {
        return { status: 'manual', stats: { ...profile.manualStats } };
      }

      this.writeCache(profile.id, data);
      return {
        status: 'live',
        cached: false,
        stats: this.mergeWithManual(data, profile.manualStats),
      };
    } catch {
      // Fallback to stale cache if present, then manual verified stats
      const stale = this.getCached(profile.id, true);
      if (stale) {
        return {
          status: 'stale',
          stats: this.mergeWithManual(stale, profile.manualStats),
        };
      }
      return {
        status: 'unavailable',
        stats: { ...profile.manualStats },
      };
    }
  }

  mergeWithManual(live, manual = {}) {
    const merged = { ...live };
    Object.keys(manual || {}).forEach((key) => {
      if (
        (merged[key] === null || merged[key] === undefined) &&
        manual[key] !== null &&
        manual[key] !== undefined &&
        manual[key] !== ''
      ) {
        merged[key] = manual[key];
      }
    });
    return merged;
  }

  async loadAll(onPlatformLoaded, forceRefresh = false) {
    const tasks = CODING_PROFILES.map(async (profile) => {
      const result = await this.loadPlatform(profile, forceRefresh);
      if (typeof onPlatformLoaded === 'function') {
        onPlatformLoaded(profile, result);
      }
      return { profile, result };
    });
    return Promise.allSettled(tasks);
  }
}

/**
 * Generates a compact, palette-consistent inline SVG heatmap strip
 * covering the last ~16 weeks (112 days) from normalized { date, count } data.
 */
export function buildActivityHeatmapSvg(entries, label, accent = 'blue') {
  if (!Array.isArray(entries) || entries.length === 0) return '';

  const countsByDate = new Map();
  entries.forEach((e) => {
    if (!e || !e.date) return;
    const normalized = normalizeDateKey(e.date);
    if (normalized) {
      countsByDate.set(normalized, (countsByDate.get(normalized) || 0) + (Number(e.count) || 0));
    }
  });

  const weeks = 16;
  const rows = 7;
  const cell = 7;
  const gap = 2;
  const totalDays = weeks * rows;

  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);
  // Align to Saturday so columns look tidy
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - (totalDays - 1));

  const palettes = {
    blue: ['#EDE8DF', '#CBE3F3', '#9BCBE8', '#6EA3D1', '#4D83B5'],
    pink: ['#EDE8DF', '#F6D7E1', '#F2BACB', '#EFA7BB', '#C96F8C'],
    ink: ['#EDE8DF', '#D5C7B5', '#9BCBE8', '#4D83B5', '#222321'],
  };
  const colors = palettes[accent] || palettes.blue;

  const rects = [];
  for (let i = 0; i < totalDays; i++) {
    const d = new Date(start);
    d.setUTCDate(start.getUTCDate() + i);
    const key = d.toISOString().slice(0, 10);
    const count = countsByDate.get(key) || 0;
    let level = 0;
    if (count >= 10) level = 4;
    else if (count >= 5) level = 3;
    else if (count >= 2) level = 2;
    else if (count >= 1) level = 1;

    const col = Math.floor(i / rows);
    const row = i % rows;
    const x = col * (cell + gap);
    const y = row * (cell + gap);
    rects.push(
      `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2" fill="${colors[level]}"><title>${escapeAttr(key)}: ${count}</title></rect>`
    );
  }

  const width = weeks * (cell + gap) - gap;
  const height = rows * (cell + gap) - gap;

  return `
    <div class="heatmap-wrap" aria-label="${escapeAttr(label)}">
      <div class="heatmap-meta">
        <span>Recent activity (16 weeks)</span>
        <span class="heatmap-legend" aria-hidden="true">
          ${colors.map((c) => `<i style="background:${c}"></i>`).join('')}
        </span>
      </div>
      <svg class="heatmap-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeAttr(label)}">
        ${rects.join('')}
      </svg>
    </div>
  `;
}

function normalizeDateKey(raw) {
  const parts = String(raw).trim().split('-');
  if (parts.length !== 3) return null;
  const y = parts[0].padStart(4, '0');
  const m = parts[1].padStart(2, '0');
  const d = parts[2].padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function escapeAttr(str) {
  return String(str).replace(/[&<>"']/g, (ch) => {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return map[ch];
  });
}
