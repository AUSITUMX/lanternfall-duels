// Deck utilities: seeded RNG, shuffling, draw/discard piles and draft pools.
// A seeded generator keeps screenshot scenes and the daily challenge stable.

import { CARDS, RARITIES } from './cards-data.js';

// mulberry32: tiny deterministic PRNG, good enough for shuffles and drafts.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffle(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function pick(list, rng) {
  return list[Math.floor(rng() * list.length)];
}

// A pile is just an array; the top of the deck is the end of the array.
export function buildPile(cardIds, rng) {
  return shuffle(cardIds, rng);
}

export function drawCards(duelist, count, rng) {
  const drawn = [];
  for (let n = 0; n < count; n++) {
    if (duelist.deck.length === 0) {
      if (duelist.discard.length === 0) break;
      // Reshuffle the discard pile back into the deck (fatigue-free rules).
      duelist.deck = shuffle(duelist.discard, rng);
      duelist.discard = [];
      duelist.reshuffles = (duelist.reshuffles || 0) + 1;
    }
    const id = duelist.deck.pop();
    duelist.hand.push(id);
    drawn.push(id);
  }
  return drawn;
}

// Draft: offer 3 cards weighted by rarity; the player keeps 1, fifteen times.
export function draftOffer(rng) {
  const offer = [];
  const totalWeight = Object.values(RARITIES).reduce((s, r) => s + r.weight, 0);
  while (offer.length < 3) {
    let roll = rng() * totalWeight;
    let rarity = 'common';
    for (const [key, r] of Object.entries(RARITIES)) {
      roll -= r.weight;
      if (roll <= 0) { rarity = key; break; }
    }
    const pool = CARDS.filter((c) => c.rarity === rarity);
    const card = pick(pool, rng);
    if (!offer.includes(card.id)) offer.push(card.id);
  }
  return offer;
}

// A random 15-card deck with a sane cost curve, for endless/daily rivals.
export function randomDeck(rng, power = 0) {
  const ids = [];
  const cheap = CARDS.filter((c) => c.cost <= 2);
  const mid = CARDS.filter((c) => c.cost === 3 || c.cost === 4);
  const big = CARDS.filter((c) => c.cost >= 5);
  for (let i = 0; i < 6; i++) ids.push(pick(cheap, rng).id);
  for (let i = 0; i < 6; i++) ids.push(pick(mid, rng).id);
  for (let i = 0; i < 3 + Math.min(3, power); i++) ids.push(pick(big, rng).id);
  return shuffle(ids.slice(0, 15 + Math.min(3, power)), rng);
}
