// Persistent profile in localStorage: collection, campaign stars, coins,
// level/XP, achievements, lifetime stats, custom deck and sound preference.

import { STARTER_DECK, CARDS } from './cards-data.js';

const KEY = 'lanternfall-duels-v1';

export function defaultProfile() {
  const owned = {};
  for (const id of STARTER_DECK) owned[id] = (owned[id] || 0) + 1;
  // A few extra commons so the album and deck builder have something to show.
  for (const id of ['ember-02', 'tide-02', 'thorn-02', 'star-04', 'ember-04', 'thorn-04']) {
    owned[id] = (owned[id] || 0) + 1;
  }
  return {
    owned,
    deck: [...STARTER_DECK],
    stars: {},            // rivalId -> 0..3
    coins: 120,
    xp: 0,
    level: 1,
    achievements: {},     // achievementId -> true
    stats: {
      wins: 0, losses: 0, cardsPlayed: 0, combos: 0, bestCombo: 0,
      damageDealt: 0, healingDone: 0, drafts: 0, dailyWins: 0,
      towerBest: 0, streak: 0, bestStreak: 0, legendariesPlayed: 0,
    },
    muted: false,
    dailyDone: '',        // date string of last daily win
  };
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultProfile();
    const parsed = JSON.parse(raw);
    const base = defaultProfile();
    return {
      ...base, ...parsed,
      stats: { ...base.stats, ...(parsed.stats || {}) },
      owned: { ...base.owned, ...(parsed.owned || {}) },
    };
  } catch {
    return defaultProfile();
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    // Private-mode storage failures must never break a duel.
  }
}

export function resetProfile() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  return defaultProfile();
}

export function ownedCount(profile) {
  return CARDS.filter((c) => (profile.owned[c.id] || 0) > 0).length;
}

export function totalCopies(profile) {
  return Object.values(profile.owned).reduce((s, n) => s + n, 0);
}

// XP curve: each level needs 100 more XP than the last.
export function xpForLevel(level) {
  return level * 100;
}

export function grantXp(profile, amount) {
  profile.xp += amount;
  let leveled = 0;
  while (profile.xp >= xpForLevel(profile.level)) {
    profile.xp -= xpForLevel(profile.level);
    profile.level += 1;
    leveled += 1;
  }
  return leveled;
}
