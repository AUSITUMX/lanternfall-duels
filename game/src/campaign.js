// Campaign progress: which rivals are unlocked, star ratings (36 total),
// reward calculation and the endless-tower / daily-challenge generators.

import { RIVALS, REALMS } from './rivals-data.js';
import { makeRng, hashSeed, randomDeck, pick } from './deck.js';
import { CARDS } from './cards-data.js';

export function starsFor(profile, rivalId) {
  return profile.stars[rivalId] || 0;
}

export function totalStarsEarned(profile) {
  return RIVALS.reduce((s, r) => s + starsFor(profile, r.id), 0);
}

// A rival unlocks once the previous rival has at least one star.
export function isUnlocked(profile, index) {
  if (index === 0) return true;
  return starsFor(profile, RIVALS[index - 1].id) > 0;
}

export function nextRival(profile) {
  return RIVALS.find((r, i) => isUnlocked(profile, i) && starsFor(profile, r.id) === 0) || null;
}

// Star rating for a campaign win: 1 for winning, +1 for finishing above
// half life, +1 for a fast win (8 turns or fewer).
export function rateWin(duel) {
  let stars = 1;
  if (duel.player.life > duel.player.maxLife / 2) stars += 1;
  if (duel.turn <= 8) stars += 1;
  return stars;
}

export function recordCampaignWin(profile, rival, duel) {
  const earned = rateWin(duel);
  const previous = starsFor(profile, rival.id);
  if (earned > previous) profile.stars[rival.id] = earned;
  const firstClear = previous === 0;
  return {
    earned,
    firstClear,
    coins: firstClear ? rival.rewardCoins : Math.round(rival.rewardCoins / 3),
    xp: firstClear ? rival.rewardXp : Math.round(rival.rewardXp / 3),
  };
}

export function realmProgress(profile, realmIndex) {
  const rivals = RIVALS.filter((r) => r.realm === realmIndex);
  return {
    beaten: rivals.filter((r) => starsFor(profile, r.id) > 0).length,
    stars: rivals.reduce((s, r) => s + starsFor(profile, r.id), 0),
    total: rivals.length,
  };
}

export { REALMS };

// ---- Daily challenge: date-seeded rival + modifier -----------------------

export const DAILY_MODIFIERS = [
  { id: 'ember-rain',   name: 'Ember Rain',   text: 'Both duelists take 1 burn damage each turn.', burnPerTurn: 1 },
  { id: 'rich-festival',name: 'Rich Festival',text: 'Start with +1 energy every turn.', bonusEnergy: 1 },
  { id: 'paper-walls',  name: 'Paper Walls',  text: 'Shields are half as strong.', shieldHalf: true },
  { id: 'generous-sky', name: 'Generous Sky', text: 'Draw 2 cards each turn instead of 1.', drawPerTurn: 2 },
  { id: 'glass-lanterns',name:'Glass Lanterns',text: 'All attack values +2.', attackBonus: 2 },
];

export function dailyChallenge(date = new Date()) {
  const key = date.toISOString().slice(0, 10);
  const rng = makeRng(hashSeed(`lanternfall-daily-${key}`));
  const base = pick(RIVALS.slice(3), rng);
  const modifier = pick(DAILY_MODIFIERS, rng);
  return {
    dateKey: key,
    modifier,
    rival: {
      ...base,
      name: `${base.name} (Daily)`,
      title: `Daily Challenge · ${modifier.name}`,
      life: base.life + 6,
      deck: randomDeck(rng, 1),
    },
  };
}

// ---- Endless tower: scaling floors ---------------------------------------

const TOWER_NAMES = ['Wisp', 'Sentinel', 'Gardener', 'Archivist', 'Stormcaller', 'Warden', 'Oracle', 'Champion', 'Sovereign', 'Eternal Flame'];
const TOWER_GLYPHS = ['👻', '🗿', '🌱', '📚', '⛈️', '🛡️', '🔮', '⚔️', '👑', '🔥'];

export function towerRival(floor) {
  const rng = makeRng(hashSeed(`lanternfall-tower-${floor}`));
  const tier = Math.min(TOWER_NAMES.length - 1, Math.floor((floor - 1) / 2));
  return {
    id: `tower-${floor}`,
    name: `${TOWER_NAMES[tier]} of Floor ${floor}`,
    title: `Endless Tower · Floor ${floor}`,
    life: 24 + floor * 4,
    difficulty: floor < 3 ? 1 : floor < 6 ? 2 : 3,
    glyph: TOWER_GLYPHS[tier],
    suit: pick(['ember', 'tide', 'thorn', 'star'], rng),
    deck: randomDeck(rng, Math.min(3, Math.floor(floor / 3))),
    taunt: `Floor ${floor}. The lanterns grow dimmer here.`,
    rewardCoins: 20 + floor * 10,
    rewardXp: 15 + floor * 8,
  };
}

// Card reward choices after a win: 3 cards, rarity improves with rival tier.
export function rewardChoices(rng, tier = 1) {
  const pool = CARDS.filter((c) => {
    if (tier >= 3) return c.rarity !== 'common';
    if (tier === 2) return c.rarity !== 'legendary';
    return c.rarity === 'common' || c.rarity === 'rare';
  });
  const out = [];
  while (out.length < 3) {
    const card = pick(pool, rng);
    if (!out.includes(card.id)) out.push(card.id);
  }
  return out;
}
