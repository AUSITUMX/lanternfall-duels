// AI opponent: readable intent + card choice by difficulty.
// The intent shown to the player is computed from the AI's actual hand,
// so countering it (shield up vs attack, save burn vs heal) really works.

import { CARD_BY_ID } from './cards-data.js';
import { canPlay, playCard } from './duel-engine.js';

// Score how attractive a card is for the AI right now.
function cardScore(duel, card, difficulty) {
  const foe = duel.foe;
  const player = duel.player;
  let score = card.attack * 2 + card.guard * 1.2 + card.heal * 1.4 - card.cost * 0.6;
  if (card.effect === 'burn') score += 3;
  if (card.effect === 'freeze') score += 2.5;
  if (card.effect === 'draw' || card.effect === 'surge') score += 2;
  if (card.effect === 'break' && player.shield >= 4) score += 4;
  if (card.effect === 'combo' && duel.comboSuit === card.suit) score += duel.comboCount * 2;
  if (card.heal > 0 && foe.life > foe.maxLife * 0.8) score -= 4; // don't waste heals
  if (foe.life < foe.maxLife * 0.35) score += card.guard + card.heal; // turtle when low
  if (player.life <= card.attack) score += 50; // lethal: always take it
  if (difficulty === 1) score += duel.rng() * 6 - 3; // easy AI plays loosely
  if (difficulty === 2) score += duel.rng() * 2 - 1;
  return score;
}

export function chooseCard(duel, difficulty = 2) {
  // Gentler rivals hold back: easy plays at most 2 cards a turn, normal 4.
  const cap = difficulty === 1 ? 2 : difficulty === 2 ? 4 : 99;
  if ((duel.aiPlayedThisTurn || 0) >= cap) return -1;
  let best = -1;
  let bestScore = -Infinity;
  duel.foe.hand.forEach((id, i) => {
    if (!canPlay(duel, 'foe', i)) return;
    const score = cardScore(duel, CARD_BY_ID[id], difficulty);
    if (score > bestScore) { bestScore = score; best = i; }
  });
  return best;
}

// Play the AI's whole turn, returning the list of played-card events so the
// renderer can animate them one by one. Stops when nothing is affordable.
export function planAiTurn(duel, difficulty = 2) {
  const plays = [];
  let guard = 0;
  while (!duel.result && guard < 10) {
    guard += 1;
    const idx = chooseCard(duel, difficulty);
    if (idx < 0) break;
    const events = playCard(duel, 'foe', idx);
    if (!events) break;
    plays.push(events);
  }
  return plays;
}

// Intent preview: what the AI is most likely to do next turn, from its hand.
export function intentFor(duel, difficulty = 2) {
  const hand = duel.foe.hand.map((id) => CARD_BY_ID[id]);
  if (hand.length === 0) return { icon: '💤', label: 'Resting', detail: 'No cards in hand' };
  const nextEnergy = Math.min(8, 3 + duel.turn);
  const playable = hand.filter((c) => c.cost <= nextEnergy);
  const pool = playable.length ? playable : hand;
  const best = [...pool].sort((a, b) => cardScore(duel, b, difficulty) - cardScore(duel, a, difficulty))[0];

  if (best.attack >= 7) return { icon: '⚔️', label: `Heavy strike ~${best.attack}`, detail: 'Raise shield or freeze them' };
  if (best.effect === 'burn') return { icon: '🔥', label: 'Burn incoming', detail: 'Shield absorbs the ticks' };
  if (best.effect === 'freeze') return { icon: '❄️', label: 'Freeze incoming', detail: 'Spend energy before you lose it' };
  if (best.heal >= 4 && duel.foe.life < duel.foe.maxLife * 0.7) return { icon: '💚', label: `Healing ~${best.heal}`, detail: 'Burst now before they recover' };
  if (best.guard >= 5) return { icon: '🛡️', label: `Guarding ~${best.guard}`, detail: 'Shield-break cards shine here' };
  if (best.attack > 0) return { icon: '🗡️', label: `Strike ~${best.attack}`, detail: 'A light hit is coming' };
  return { icon: '🏮', label: 'Gathering light', detail: 'A quiet turn — press the attack' };
}
