// Screenshot scenes: ?shot=title|table|win|loss&seed=1
// Each scene builds a deterministic, fully-dressed state and renders it
// immediately — no interaction, no timers, no saving to localStorage.

import { createDuel, log } from './duel-engine.js';
import { RIVALS } from './rivals-data.js';
import { ACHIEVEMENTS } from './achievements.js';
import { STARTER_DECK } from './cards-data.js';

export function shotFromUrl() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (!['title', 'table', 'win', 'loss'].includes(shot)) return null;
  return { shot, seed: Number(params.get('seed') || 1) };
}

function dressProfile(state) {
  const p = state.profile;
  p.level = 6; p.xp = 240; p.coins = 685;
  p.stats = { ...p.stats, wins: 14, losses: 5, streak: 4, bestStreak: 6, cardsPlayed: 186, bestCombo: 5, towerBest: 7 };
  p.stars = { r01: 3, r02: 3, r03: 2, r04: 3, r05: 2, r06: 1, r07: 2 };
  // Show a well-filled album on the title counts.
  for (const id of ['ember-06','ember-09','tide-06','tide-08','thorn-06','thorn-09','star-06','star-08','ember-12','star-11','tide-10','thorn-10']) {
    p.owned[id] = (p.owned[id] || 0) + 1;
  }
}

function tableScene(state, seed) {
  const rival = RIVALS[2]; // Seraphine, Pyre Herald
  const duel = createDuel({ mode: 'campaign', rival, playerDeck: STARTER_DECK, seed });
  duel.turn = 4;
  duel.phase = 'player';
  // Mid-duel tableau: both sides hurt, shields up, burn ticking, combo live.
  duel.player.life = 21; duel.player.shield = 4;
  duel.player.energy = 5; duel.player.maxEnergy = 6;
  duel.player.hand = ['ember-09', 'star-05', 'tide-05', 'thorn-10', 'ember-05', 'star-11'];
  duel.player.deck = duel.player.deck.slice(0, 7);
  duel.player.discard = ['ember-01', 'tide-03'];
  duel.foe.life = 17; duel.foe.shield = 6; duel.foe.burnTurns = 1;
  duel.foe.hand = ['ember-06', 'ember-08', 'star-05', 'ember-04'];
  duel.foe.deck = duel.foe.deck.slice(0, 8);
  duel.foe.discard = ['ember-02', 'ember-03', 'star-03'];
  duel.playedThisTurn = ['ember-03', 'ember-06'];
  duel.foePlayed = ['star-08'];
  duel.comboSuit = 'ember';
  duel.comboCount = 3;
  duel.bestCombo = 3;
  duel.floaters = [];
  duel.log = [];
  log(duel, 'Seraphine is burning — 2 damage at her turn start.');
  log(duel, 'You play Pyre Herald for 6 damage (combo ×2).');
  log(duel, 'You play Lantern Lancer for 5 damage.');
  state.duel = duel;
  state.screen = 'duel';
}

function winScene(state) {
  state.screen = 'win';
  state.resultInfo = {
    mode: 'campaign',
    headline: 'Seraphine\'s lantern goes dark — Ember Court is yours!',
    stars: 3, coins: 60, xp: 40, leveled: 0,
    lifeLeft: 19, turns: 6, bestCombo: 4,
    rewardChoices: ['ember-09', 'star-08', 'tide-10'],
    newAchievements: [ACHIEVEMENTS.find((a) => a.id === 'combo-3')],
  };
}

function lossScene(state) {
  state.screen = 'loss';
  state.resultInfo = {
    mode: 'campaign',
    headline: 'Yuki\'s frost lantern outlasted yours this time.',
    foeLifeLeft: 8, turns: 11, bestCombo: 3, xp: 8,
  };
}

export function applyShot(state, { shot, seed }) {
  dressProfile(state);
  state.shotMode = true;
  if (shot === 'title') state.screen = 'title';
  else if (shot === 'table') tableScene(state, seed);
  else if (shot === 'win') winScene(state);
  else if (shot === 'loss') lossScene(state);
}
