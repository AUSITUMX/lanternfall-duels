// Lanternfall Duels — boot, screen routing and game-flow orchestration.
// Screens: title · campaign · quick · draft · collection · stats · duel · win · loss

import { CARD_BY_ID, STARTER_DECK } from './cards-data.js';
import { RIVALS, QUICK_RIVALS } from './rivals-data.js';
import { createDuel, playCard, endPlayerTurn, endFoeTurn } from './duel-engine.js';
import { chooseCard } from './ai-opponent.js';
import { draftOffer, makeRng } from './deck.js';
import { loadProfile, saveProfile, resetProfile, grantXp } from './save.js';
import { checkAchievements } from './achievements.js';
import { recordCampaignWin, nextRival, dailyChallenge, towerRival, rewardChoices } from './campaign.js';
import { addToDeck, removeFromDeck, grantCard, DECK_SIZE } from './collection.js';
import { sfx, setMuted } from './audio.js';
import { duelHtml } from './render-table.js';
import {
  titleHtml, campaignHtml, quickHtml, draftHtml, collectionHtml,
  statsHtml, winHtml, lossHtml, helpHtml, pauseHtml,
} from './render-screens.js';
import { bindInput } from './input.js';
import { shotFromUrl, applyShot } from './shots.js';

const appEl = document.getElementById('app');
const overlayEl = document.getElementById('overlay');

const state = {
  profile: loadProfile(),
  screen: 'title',
  overlay: null,          // null | 'help' | 'pause'
  duel: null,
  draft: null,
  filter: { ownedOnly: false },
  resultInfo: null,
  towerFloor: 1,
  lastDuel: null,         // config for retry
  settled: false,
  shotMode: false,
};
setMuted(state.profile.muted);

function persist() {
  if (!state.shotMode) saveProfile(state.profile);
}

function toast(message) {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function render() {
  const screens = {
    title: titleHtml, campaign: campaignHtml, quick: quickHtml,
    draft: draftHtml, collection: collectionHtml, stats: statsHtml,
    duel: () => duelHtml(state), win: winHtml, loss: lossHtml,
  };
  appEl.innerHTML = (screens[state.screen] || titleHtml)(state);
  if (state.overlay === 'help') {
    overlayEl.innerHTML = helpHtml();
    overlayEl.classList.add('open');
  } else if (state.overlay === 'pause') {
    overlayEl.innerHTML = pauseHtml(state);
    overlayEl.classList.add('open');
  } else {
    overlayEl.innerHTML = '';
    overlayEl.classList.remove('open');
  }
  window.scrollTo({ top: 0 });
}

// Re-render only the duel (keeps scroll position during play).
function renderDuel() {
  if (state.screen === 'duel') appEl.innerHTML = duelHtml(state);
}

// ---- duel lifecycle -------------------------------------------------------

function playerDeck() {
  const deck = state.profile.deck.filter((id) => CARD_BY_ID[id]);
  return deck.length >= 10 ? deck : [...STARTER_DECK];
}

function startDuel(config) {
  state.lastDuel = config;
  state.settled = false;
  state.duel = createDuel({
    mode: config.mode,
    rival: config.rival,
    modifier: config.modifier || null,
    playerDeck: config.playerDeck || playerDeck(),
    playerLife: config.playerLife || 36,
  });
  state.screen = 'duel';
  state.overlay = null;
  sfx.draw();
  render();
}

function playHandIndex(index) {
  const duel = state.duel;
  if (!duel || duel.phase !== 'player' || duel.result) return;
  const events = playCard(duel, 'player', index);
  if (!events) { sfx.error(); toast('Not enough energy for that card.'); return; }
  if (events.combo >= 2) sfx.combo(events.combo);
  else if (events.damage > 0) sfx.hit();
  else if (events.healed > 0) sfx.heal();
  else if (events.shield > 0) sfx.shield();
  else sfx.play();
  renderDuel();
  if (duel.result) setTimeout(settleDuel, 900);
}

function endTurn() {
  const duel = state.duel;
  if (!duel || duel.phase !== 'player' || duel.result) return;
  sfx.click();
  endPlayerTurn(duel);
  renderDuel();
  if (duel.result) { setTimeout(settleDuel, 900); return; }
  setTimeout(aiStep, 650);
}

// AI plays one card at a time so the player can follow the turn.
function aiStep() {
  const duel = state.duel;
  if (!duel || state.screen !== 'duel' || duel.result) {
    if (duel?.result) setTimeout(settleDuel, 700);
    return;
  }
  const idx = chooseCard(duel, duel.rival.difficulty || 2);
  if (idx < 0) {
    endFoeTurn(duel);
    sfx.draw();
    renderDuel();
    if (duel.result) setTimeout(settleDuel, 900);
    return;
  }
  const events = playCard(duel, 'foe', idx);
  if (events?.damage > 0) sfx.hit();
  else if (events?.healed > 0) sfx.heal();
  else sfx.play();
  renderDuel();
  setTimeout(aiStep, 750);
}

function settleDuel() {
  const duel = state.duel;
  if (!duel || !duel.result || state.settled) return;
  state.settled = true;
  const p = state.profile;
  const won = duel.result === 'win';
  const config = state.lastDuel || {};
  const rng = makeRng(Date.now() % 2147483647);

  // Lifetime stats from this duel.
  p.stats.cardsPlayed += duel.stats.cardsPlayed;
  p.stats.damageDealt += duel.stats.damageDealt;
  p.stats.healingDone += duel.stats.healingDone;
  p.stats.combos += duel.stats.combos;
  p.stats.legendariesPlayed += duel.stats.legendaries;
  p.stats.bestCombo = Math.max(p.stats.bestCombo, duel.bestCombo);

  let coins = 0;
  let xp = 0;
  let stars = 0;
  let headline = '';

  if (won) {
    p.stats.wins += 1;
    p.stats.streak += 1;
    p.stats.bestStreak = Math.max(p.stats.bestStreak, p.stats.streak);
    sfx.win(); setTimeout(() => sfx.coin(), 450);
    if (duel.mode === 'campaign') {
      const reward = recordCampaignWin(p, duel.rival, duel);
      stars = reward.earned; coins = reward.coins; xp = reward.xp;
      headline = `${duel.rival.name}'s lantern goes dark${reward.firstClear ? ' — new rival beaten!' : '.'}`;
    } else if (duel.mode === 'tower') {
      coins = duel.rival.rewardCoins; xp = duel.rival.rewardXp;
      p.stats.towerBest = Math.max(p.stats.towerBest, state.towerFloor);
      headline = `Floor ${state.towerFloor} cleared. The tower lanterns bow to you.`;
    } else if (duel.mode === 'daily') {
      coins = 70; xp = 45;
      p.stats.dailyWins += 1;
      p.dailyDone = config.dateKey || '';
      headline = `Daily challenge complete under “${duel.modifier?.name || 'festival skies'}”.`;
    } else if (duel.mode === 'draft') {
      coins = 55; xp = 40;
      headline = 'Your drafted deck takes the festival crown!';
    } else {
      coins = config.coins || 35; xp = config.xp || 25;
      headline = `${duel.rival.name} applauds your lantern work.`;
    }
  } else {
    p.stats.losses += 1;
    p.stats.streak = 0;
    xp = 8;
    sfx.lose();
    headline = `${duel.rival.name} keeps the brighter lantern this time.`;
  }

  p.coins += coins;
  const leveled = grantXp(p, xp);
  const newAchievements = checkAchievements(p);
  persist();

  state.resultInfo = {
    mode: duel.mode, headline, stars, coins, xp, leveled,
    lifeLeft: duel.player.life, foeLifeLeft: duel.foe.life,
    turns: duel.turn, bestCombo: duel.bestCombo,
    towerFloor: state.towerFloor,
    rewardChoices: won ? rewardChoices(rng, duel.rival.difficulty || 1) : [],
    newAchievements,
  };
  state.screen = won ? 'win' : 'loss';
  render();
}

// ---- actions ---------------------------------------------------------------

function startCampaignRival(rival) {
  startDuel({ mode: 'campaign', rival });
}

function handleAction(action) {
  const [verb, arg] = action.split(/:(.*)/s).filter((s) => s !== '');
  const p = state.profile;
  switch (verb) {
    case 'nav':
      state.screen = arg; state.overlay = null; sfx.click(); render(); break;
    case 'campaign-next': {
      const next = nextRival(p) || RIVALS[RIVALS.length - 1];
      startCampaignRival(next); break;
    }
    case 'rival': {
      const rival = RIVALS.find((r) => r.id === arg);
      if (rival) startCampaignRival(rival);
      break;
    }
    case 'quick': {
      const rewards = { easy: [25, 15], normal: [45, 30], hard: [80, 55] }[arg];
      startDuel({ mode: 'quick', rival: QUICK_RIVALS[arg], coins: rewards[0], xp: rewards[1] });
      break;
    }
    case 'draft-start': {
      const rng = makeRng(Date.now() % 2147483647);
      state.draft = { picked: [], offer: draftOffer(rng), rng };
      state.screen = 'draft'; sfx.click(); render(); break;
    }
    case 'draft-pick': {
      const draft = state.draft;
      if (!draft) break;
      draft.picked.push(arg);
      sfx.play();
      if (draft.picked.length >= DECK_SIZE) {
        p.stats.drafts += 1;
        persist();
        toast('Draft complete — duel time!');
        startDuel({ mode: 'draft', rival: { ...QUICK_RIVALS.normal, name: 'Draft Champion', title: 'Draft Duel' }, playerDeck: [...draft.picked] });
        state.draft = null;
      } else {
        draft.offer = draftOffer(draft.rng);
        render();
      }
      break;
    }
    case 'daily-start': {
      const daily = dailyChallenge();
      startDuel({ mode: 'daily', rival: daily.rival, modifier: daily.modifier, dateKey: daily.dateKey });
      break;
    }
    case 'tower-start':
      state.towerFloor = 1;
      startDuel({ mode: 'tower', rival: towerRival(1) });
      break;
    case 'tower-next':
      state.towerFloor += 1;
      startDuel({ mode: 'tower', rival: towerRival(state.towerFloor), playerLife: 36 + Math.min(10, state.towerFloor) });
      break;
    case 'play':
      playHandIndex(Number(arg)); break;
    case 'end-turn':
      endTurn(); break;
    case 'pause':
      state.overlay = 'pause'; render(); break;
    case 'help':
      state.overlay = 'help'; render(); break;
    case 'close-overlay':
      state.overlay = null; render(); break;
    case 'quit-duel':
      state.duel = null; state.overlay = null; state.screen = 'title'; render(); break;
    case 'mute':
      toggleMute(); break;
    case 'filter-suit':
      state.filter.suit = arg === 'all' ? 'all' : arg;
      if (state.filter.suit === 'all') delete state.filter.suit;
      render(); break;
    case 'filter-rarity':
      if (arg === 'all') delete state.filter.rarity; else state.filter.rarity = arg;
      render(); break;
    case 'filter-owned':
      state.filter.ownedOnly = !state.filter.ownedOnly; render(); break;
    case 'deck-add': {
      const error = addToDeck(p, arg);
      if (error) { sfx.error(); toast(error); } else { sfx.click(); persist(); }
      render(); break;
    }
    case 'deck-remove':
      removeFromDeck(p, arg); persist(); render(); break;
    case 'reward-pick': {
      const copies = grantCard(p, arg);
      state.resultInfo.rewardChoices = [];
      checkAchievements(p);
      persist(); sfx.coin();
      toast(`${CARD_BY_ID[arg].name} added to your collection (×${copies}).`);
      render(); break;
    }
    case 'retry':
      if (state.lastDuel) startDuel(state.lastDuel);
      break;
    case 'reset-save':
      state.profile = resetProfile();
      setMuted(false);
      toast('Save reset. A fresh festival begins!');
      state.screen = 'title'; render(); break;
    default:
      break;
  }
}

function toggleMute() {
  state.profile.muted = !state.profile.muted;
  setMuted(state.profile.muted);
  persist();
  if (!state.profile.muted) sfx.click();
  render();
}

bindInput(appEl, overlayEl, {
  getState: () => state,
  handleAction,
  playHandIndex,
  endTurn,
  toggleMute,
  closeOverlay: () => { state.overlay = null; render(); },
  togglePause: () => {
    state.overlay = state.overlay ? null : (state.screen === 'duel' ? 'pause' : 'help');
    render();
  },
});

// Screenshot scenes render a dressed, deterministic state immediately.
const shot = shotFromUrl();
if (shot) applyShot(state, shot);
render();
