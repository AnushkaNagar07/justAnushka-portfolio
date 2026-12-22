/**
 * Centralized Coding Profiles & Statistics Configuration
 * ---------------------------------------------------------------------------
 * AUTOMATIC UPDATES:
 * - GitHub: Uses the official public GitHub REST API + public contributions
 *   endpoint (no API key required).
 * - LeetCode: Uses the public `alfa-leetcode-api` endpoint (community-hosted
 *   read-only proxy, CORS enabled). May cold-start occasionally on free tier;
 *   handled gracefully with timeouts and caching.
 * - CodeChef: Uses the public `codechef-api` endpoint (community-hosted
 *   read-only proxy, CORS enabled).
 * - Codolio: Does not expose a documented public unauthenticated API. Use
 *   `manualStats` below to add verified values whenever you wish to show them.
 *
 * HONESTY & FALLBACK RULES:
 * - Leave any unknown value as `null` (never enter 0 as a placeholder).
 * - Values set to `null` are automatically omitted or shown gracefully.
 * - Live API values take priority when available; `manualStats` serve as
 *   editable fallback/supplemental verified statistics (e.g. Codolio stats or
 *   CodeChef problems solved, which the public proxy does not return).
 * - Do NOT store private keys, tokens, or passwords in this file.
 */

export const CODING_STATS_CONFIG = {
  cacheKey: 'justanushka_coding_stats_v1',
  cacheTtlMs: 30 * 60 * 1000, // 30 minutes
  requestTimeoutMs: 9000,
};

export const CODING_PROFILES_META = {
  eyebrow: '04 // Practice & Activity',
  heading: 'Coding Profiles & Statistics.',
  subtitle:
    'Live public snapshots from my problem-solving platforms. Each platform is reported separately to avoid double-counting.',
};

export const CODING_PROFILES = [
  {
    id: 'leetcode',
    name: 'LeetCode',
    username: 'AnushkaNagar07',
    url: 'https://leetcode.com/u/AnushkaNagar07/',
    icon: 'leetcode',
    accent: 'accent-blue',
    source: 'live-api',
    apiNote: 'Synced via public LeetCode stats API',
    // Editable fallback / verified manual stats (leave null when unknown)
    manualStats: {
      totalSolved: null,
      easySolved: null,
      mediumSolved: null,
      hardSolved: null,
      contestRating: null,
      ranking: null,
      streak: null,
      totalActiveDays: null,
      badgesCount: null,
    },
  },
  {
    id: 'codechef',
    name: 'CodeChef',
    username: 'wh0_mee',
    url: 'https://www.codechef.com/users/wh0_mee',
    icon: 'codechef',
    accent: 'sand',
    source: 'live-api',
    apiNote: 'Synced via public CodeChef stats API',
    // Note: The public proxy does not expose `problemsSolved`.
    // Add your verified count below whenever you'd like it displayed.
    manualStats: {
      currentRating: null,
      highestRating: null,
      stars: null,
      problemsSolved: null,
      contestsParticipated: null,
      globalRank: null,
      countryRank: null,
    },
  },
  {
    id: 'codolio',
    name: 'Codolio',
    username: 'anushkaNagar',
    url: 'https://codolio.com/profile/anushkaNagar',
    icon: 'codolio',
    accent: 'soft-pink',
    source: 'manual',
    apiNote: 'No public API — editable verified snapshot',
    // Enter verified Codolio figures here (leave null to keep clean profile view).
    manualStats: {
      totalSolved: null,
      activeDays: null,
      maxStreak: null,
      platformsTracked: null,
      note: '', // Optional short verified summary, e.g. 'Aggregates LeetCode & CodeChef activity'
    },
  },
  {
    id: 'github',
    name: 'GitHub',
    username: 'AnushkaNagar07',
    url: 'https://github.com/AnushkaNagar07',
    icon: 'github',
    accent: 'ink',
    source: 'live-api',
    apiNote: 'Synced via official GitHub API',
    // Editable fallback if GitHub rate-limits the visitor's IP
    manualStats: {
      publicRepos: null,
      followers: null,
      contributionsLastYear: null,
    },
  },
];
