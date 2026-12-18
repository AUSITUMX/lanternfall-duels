// Duel engine: turn flow, energy, card effects, same-suit combo chains,
// burn/freeze status, shield math and win/lose detection.
// Pure state transitions — rendering and sound live elsewhere; every action
// appends human-readable events the table renderer turns into animations.

import { CARD_BY_ID } from './cards-data.js';
import { buildPile, drawCards, makeRng } from './deck.js';

export const HAND_LIMIT = 8;
export const START_HAND = 5;

function makeDuelist(name, life, deckIds, rng) {
  return {
    name,
    life,
    maxLife: life,
    shield: 0,
    energy: 0,
    maxEnergy: 0,
    deck: buildPile(deckIds, rng),
    hand: [],
    discard: [],
    burnTurns: 0,     // remaining turns taking burn damage
    frozen: 0,        // energy lost next turn
    reshuffles: 0,
  };
}

// options: { mode, rival, playerDeck, seed, modifier }
export function createDuel(options) {
  const rng = makeRng(options.seed ?? Math.floor(Math.random() * 1e9));
  const duel = {
    mode: options.mode || 'quick',
    rival: options.rival,
    modifier: options.modifier || null,
    rng,
    turn: 1,
    phase: 'player',        // 'player' | 'ai' | 'over'
    player: makeDuelist('You', options.playerLife || 30, options.playerDeck, rng),
    foe: makeDuelist(options.rival.name, options.rival.life, options.rival.deck, rng),
    comboSuit: null,
    comboCount: 0,
    bestCombo: 0,
    playedThisTurn: [],     // card ids shown in the middle of the table
    aiPlayedThisTurn: 0,
    foePlayed: [],
    log: [],
    floaters: [],           // {side, text, kind} damage numbers for the renderer
    result: null,           // 'win' | 'loss'
    stats: { cardsPlayed: 0, damageDealt: 0, healingDone: 0, combos: 0, legendaries: 0 },
  };
  drawCards(duel.player, START_HAND, rng);
  drawCards(duel.foe, START_HAND, rng);
  startTurn(duel, 'player');
  log(duel, `Duel start — ${options.rival.name}: “${options.rival.taunt || 'Let us duel.'}”`);
  return duel;
}

export function log(duel, text) {
  duel.log.unshift(text);
  if (duel.log.length > 30) duel.log.length = 30;
}

function floater(duel, side, text, kind) {
  duel.floaters.push({ side, text, kind, id: Math.random().toString(36).slice(2) });
}

export function energyForTurn(turn) {
  return Math.min(8, 2 + turn); // 3, 4, 5 … capped at 8
}

export function startTurn(duel, side) {
  const me = duel[side];
  duel.phase = side;
  duel.comboSuit = null;
  duel.comboCount = 0;
  if (side === 'player') duel.playedThisTurn = [];
  else duel.foePlayed = [];

  // Burn ticks at the start of the victim's turn.
  if (me.burnTurns > 0) {
    me.burnTurns -= 1;
    applyDamage(duel, side, 2, 'burn');
    log(duel, `${me.name} burns for 2.`);
  }
  if (duel.modifier?.burnPerTurn) {
    applyDamage(duel, side, duel.modifier.burnPerTurn, 'burn');
  }
  if (checkEnd(duel)) return;

  me.maxEnergy = energyForTurn(duel.turn) + (duel.modifier?.bonusEnergy || 0);
  me.energy = Math.max(0, me.maxEnergy - me.frozen);
  if (me.frozen > 0) log(duel, `${me.name} is frozen: −${me.frozen} energy.`);
  me.frozen = 0;

  const drawCount = duel.modifier?.drawPerTurn || 1;
  if (duel.turn > 1) {
    drawCards(me, drawCount, duel.rng);
    // Catch-up: a duelist never starts a turn with fewer than 3 cards.
    if (me.hand.length < 3) drawCards(me, 3 - me.hand.length, duel.rng);
    while (me.hand.length > HAND_LIMIT) me.discard.push(me.hand.pop());
  }
  if (side === 'foe') duel.aiPlayedThisTurn = 0;
}

// Damage hits shield first, then life. Returns life damage actually dealt.
export function applyDamage(duel, side, amount, kind = 'hit') {
  const target = duel[side];
  if (amount <= 0) return 0;
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  const through = amount - absorbed;
  target.life -= through;
  floater(duel, side, absorbed > 0 && through === 0 ? `🛡 −${absorbed}` : `−${amount}`, kind);
  return through;
}

export function healDuelist(duel, side, amount) {
  const target = duel[side];
  const healed = Math.min(amount, target.maxLife - target.life);
  if (healed > 0) {
    target.life += healed;
    floater(duel, side, `+${healed} ♥`, 'heal');
  }
  return healed;
}

export function canPlay(duel, side, handIndex) {
  if (duel.phase !== side || duel.result) return false;
  const card = CARD_BY_ID[duel[side].hand[handIndex]];
  return !!card && card.cost <= duel[side].energy;
}

// Play the card at handIndex for `side`. Returns an event summary or null.
export function playCard(duel, side, handIndex) {
  if (!canPlay(duel, side, handIndex)) return null;
  const me = duel[side];
  const foeSide = side === 'player' ? 'foe' : 'player';
  const foe = duel[foeSide];
  const [cardId] = me.hand.splice(handIndex, 1);
  const card = CARD_BY_ID[cardId];
  me.energy -= card.cost;
  me.discard.push(cardId);
  (side === 'player' ? duel.playedThisTurn : duel.foePlayed).push(cardId);
  if (side === 'foe') duel.aiPlayedThisTurn += 1;

  // Same-suit combo chain: consecutive cards of one suit stack a bonus.
  if (duel.comboSuit === card.suit) duel.comboCount += 1;
  else { duel.comboSuit = card.suit; duel.comboCount = 1; }
  if (side === 'player') {
    duel.bestCombo = Math.max(duel.bestCombo, duel.comboCount);
    if (duel.comboCount >= 2) duel.stats.combos += 1;
    duel.stats.cardsPlayed += 1;
    if (card.rarity === 'legendary') duel.stats.legendaries += 1;
  }

  let attack = card.attack + (duel.modifier?.attackBonus && card.attack > 0 ? duel.modifier.attackBonus : 0);
  if (card.effect === 'combo' && duel.comboCount > 1) attack += (duel.comboCount - 1) * 2;
  if (duel.comboCount >= 3 && attack > 0) attack += 1; // chain momentum

  const events = { card, combo: duel.comboCount, damage: 0, healed: 0, shield: 0 };

  if (card.effect === 'break' && foe.shield > 0) {
    log(duel, `${card.name} shatters ${foe.name}'s shield (${foe.shield})!`);
    floater(duel, foeSide, '💥 shield break', 'break');
    foe.shield = 0;
  }

  if (attack > 0) {
    events.damage = applyDamage(duel, foeSide, attack, 'hit');
    if (side === 'player') duel.stats.damageDealt += attack;
    log(duel, `${me.name} plays ${card.name} for ${attack} damage${duel.comboCount > 1 ? ` (combo ×${duel.comboCount})` : ''}.`);
  } else {
    log(duel, `${me.name} plays ${card.name}.`);
  }

  let guard = card.guard + (card.effect === 'ward' ? 3 : 0);
  if (duel.modifier?.shieldHalf) guard = Math.ceil(guard / 2);
  if (guard > 0) {
    me.shield += guard;
    events.shield = guard;
    floater(duel, side, `🛡 +${guard}`, 'shield');
  }

  let heal = card.heal;
  if (card.effect === 'lifesteal') heal += Math.floor(events.damage / 2);
  if (heal > 0) {
    events.healed = healDuelist(duel, side, heal);
    if (side === 'player') duel.stats.healingDone += events.healed;
  }

  switch (card.effect) {
    case 'burn':
      foe.burnTurns = Math.max(foe.burnTurns, 2);
      floater(duel, foeSide, '🔥 burning', 'burn');
      break;
    case 'freeze':
      foe.frozen += 1;
      floater(duel, foeSide, '❄ frozen', 'freeze');
      break;
    case 'draw':
      drawCards(me, 1, duel.rng);
      break;
    case 'surge':
      me.energy += 1;
      floater(duel, side, '⚡ +1 energy', 'surge');
      break;
    case 'echo':
      if (me.discard.length > 1) {
        const idx = Math.floor(duel.rng() * (me.discard.length - 1));
        me.hand.push(me.discard.splice(idx, 1)[0]);
      }
      break;
    default:
      break;
  }

  checkEnd(duel);
  return events;
}

export function checkEnd(duel) {
  if (duel.result) return true;
  if (duel.foe.life <= 0) {
    duel.result = 'win';
    duel.phase = 'over';
    log(duel, `${duel.foe.name}'s lantern goes dark. Victory!`);
    return true;
  }
  if (duel.player.life <= 0) {
    duel.result = 'loss';
    duel.phase = 'over';
    log(duel, 'Your lantern flickers out…');
    return true;
  }
  return false;
}

// Player ends turn -> AI turn begins (the caller drives AI card plays).
export function endPlayerTurn(duel) {
  if (duel.phase !== 'player' || duel.result) return;
  startTurn(duel, 'foe');
}

export function endFoeTurn(duel) {
  if (duel.phase !== 'foe' || duel.result) return;
  duel.turn += 1;
  startTurn(duel, 'player');
}
