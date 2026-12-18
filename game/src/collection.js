// Collection album + deck builder state.
// The album lists all 48 cards with owned counts; the deck builder lets
// the player assemble a 15-card duel deck from cards they own.

import { CARDS, SUITS, RARITIES } from './cards-data.js';

export const DECK_SIZE = 15;
export const MAX_COPIES = 3;

export function albumEntries(profile, filter = {}) {
  return CARDS
    .filter((c) => !filter.suit || c.suit === filter.suit)
    .filter((c) => !filter.rarity || c.rarity === filter.rarity)
    .filter((c) => !filter.ownedOnly || (profile.owned[c.id] || 0) > 0)
    .map((card) => ({
      card,
      owned: profile.owned[card.id] || 0,
      inDeck: profile.deck.filter((id) => id === card.id).length,
    }));
}

export function collectionSummary(profile) {
  const bySuit = {};
  const byRarity = {};
  for (const suit of Object.keys(SUITS)) bySuit[suit] = { owned: 0, total: 0 };
  for (const rarity of Object.keys(RARITIES)) byRarity[rarity] = { owned: 0, total: 0 };
  for (const card of CARDS) {
    bySuit[card.suit].total += 1;
    byRarity[card.rarity].total += 1;
    if ((profile.owned[card.id] || 0) > 0) {
      bySuit[card.suit].owned += 1;
      byRarity[card.rarity].owned += 1;
    }
  }
  return { bySuit, byRarity };
}

export function deckSummary(deckIds) {
  const bySuit = { ember: 0, tide: 0, thorn: 0, star: 0 };
  const curve = {};
  let totalCost = 0;
  for (const id of deckIds) {
    const card = CARDS.find((c) => c.id === id);
    if (!card) continue;
    bySuit[card.suit] += 1;
    curve[card.cost] = (curve[card.cost] || 0) + 1;
    totalCost += card.cost;
  }
  return {
    size: deckIds.length,
    bySuit,
    curve,
    averageCost: deckIds.length ? (totalCost / deckIds.length).toFixed(1) : '0.0',
  };
}

// Try to add one copy; returns an error string or null on success.
export function addToDeck(profile, cardId) {
  const owned = profile.owned[cardId] || 0;
  const inDeck = profile.deck.filter((id) => id === cardId).length;
  if (owned === 0) return 'You do not own this card yet.';
  if (profile.deck.length >= DECK_SIZE) return `Deck is full (${DECK_SIZE} cards). Remove one first.`;
  if (inDeck >= Math.min(MAX_COPIES, owned)) return `At most ${MAX_COPIES} copies (and no more than you own).`;
  profile.deck.push(cardId);
  return null;
}

export function removeFromDeck(profile, cardId) {
  const i = profile.deck.lastIndexOf(cardId);
  if (i >= 0) profile.deck.splice(i, 1);
}

export function grantCard(profile, cardId) {
  profile.owned[cardId] = (profile.owned[cardId] || 0) + 1;
  return profile.owned[cardId];
}
