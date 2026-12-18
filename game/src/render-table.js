// Duel table renderer: opponent portrait/life/intent, face-down hand,
// played cards in the middle, piles with counts, combo meter, energy orbs
// and the player's face-up hand. Also exports the shared card-face HTML.

import { CARD_BY_ID, SUITS, RARITIES } from './cards-data.js';
import { intentFor } from './ai-opponent.js';

const SUIT_ART = { ember: '🏮', tide: '🌊', thorn: '🌿', star: '✨' };

export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suit];
  const rarity = RARITIES[card.rarity];
  const classes = ['card', `suit-${card.suit}`, `rarity-${card.rarity}`];
  if (opts.playable) classes.push('playable');
  if (opts.unplayable) classes.push('unplayable');
  if (opts.unowned) classes.push('unowned');
  const tag = opts.action ? 'button' : 'div';
  const action = opts.action ? ` data-action="${opts.action}"` : '';
  const key = opts.keyHint ? `<span class="key-hint">${opts.keyHint}</span>` : '';
  const owned = opts.owned !== undefined ? `<span class="owned-badge">×${opts.owned} owned</span>` : '';
  return `<${tag} class="${classes.join(' ')}"${action} title="${card.name} — ${card.text}">
    ${key}${owned}
    <div class="card-top">
      <div class="cost-orb">${card.cost}</div>
      <div class="card-name">${card.name}</div>
      <div class="suit-badge" style="color:${suit.color}">${suit.icon}</div>
    </div>
    <div class="card-art">${SUIT_ART[card.suit]}</div>
    <div class="card-stats">
      <div class="stat atk">${card.attack}<small>ATTACK</small></div>
      <div class="stat grd">${card.guard}<small>GUARD</small></div>
      <div class="stat hel">${card.heal}<small>HEAL</small></div>
    </div>
    <div class="card-text">${card.text}</div>
    <div class="card-foot"><span>${suit.name}</span><span style="color:${rarity.color}">${rarity.gem} ${rarity.name}</span></div>
  </${tag}>`;
}

function lifeBlock(duelist, title, isPlayer) {
  const pct = Math.max(0, Math.min(100, (duelist.life / duelist.maxLife) * 100));
  const chips = [];
  if (duelist.burnTurns > 0) chips.push(`<span class="status-chip">🔥 Burning ${duelist.burnTurns}</span>`);
  if (duelist.frozen > 0) chips.push(`<span class="status-chip frost">❄ Frozen −${duelist.frozen}⚡</span>`);
  return `<div class="life-block">
    <div class="life-head"><span class="life-name">${duelist.name}</span><span class="life-title">${title}</span></div>
    <div class="life-bar"><div class="life-fill ${isPlayer ? 'player' : ''}" style="width:${pct}%"></div></div>
    <div class="life-nums"><span class="life-num"><span class="heart">♥</span> ${Math.max(0, duelist.life)}/${duelist.maxLife}</span>
    <span class="shield-num">🛡 ${duelist.shield}</span><span class="status-chips">${chips.join('')}</span></div>
  </div>`;
}

function pileHtml(label, count, isDiscard) {
  const face = isDiscard
    ? `<div class="discard-pile">🗑</div>`
    : `<div class="card-back small">🏮</div>`;
  return `<div class="pile">${face}<div class="pile-count">${count}</div><div class="pile-label">${label}</div></div>`;
}

function energyHtml(duelist) {
  let orbs = '';
  for (let i = 0; i < duelist.maxEnergy; i++) {
    orbs += `<div class="energy-orb ${i < duelist.energy ? 'full' : ''}">⚡</div>`;
  }
  return `<div class="energy-row">${orbs}<span class="energy-text">${duelist.energy}/${duelist.maxEnergy} energy</span></div>`;
}

export function duelHtml(state) {
  const duel = state.duel;
  const { player, foe } = duel;
  const intent = intentFor(duel, duel.rival.difficulty || 2);
  const yourTurn = duel.phase === 'player' && !duel.result;
  const banner = duel.result
    ? (duel.result === 'win' ? '🏆 VICTORY!' : '🌧 DEFEAT')
    : yourTurn
      ? `⚔ YOUR TURN — Turn ${duel.turn}`
      : `🏮 ${foe.name.toUpperCase()} IS PLAYING…`;

  const foeHand = foe.hand.map(() => '<div class="card-back small">🏮</div>').join('');
  const played = [...duel.foePlayed.map((id) => ({ id, foe: true })), ...duel.playedThisTurn.map((id) => ({ id, foe: false }))]
    .map(({ id }) => cardHtml(CARD_BY_ID[id]))
    .join('');
  const hand = player.hand.map((id, i) => {
    const card = CARD_BY_ID[id];
    const playable = yourTurn && card.cost <= player.energy;
    return cardHtml(card, {
      playable,
      unplayable: yourTurn && !playable,
      keyHint: i < 7 ? i + 1 : '',
      action: playable ? `play:${i}` : '',
    });
  }).join('');

  const floaters = duel.floaters.map((f, i) => {
    const left = f.side === 'foe' ? 62 + (i % 3) * 6 : 18 + (i % 3) * 6;
    const top = f.side === 'foe' ? 6 : 46;
    return `<div class="floater ${f.kind}" style="left:${left}%;top:${top}px">${f.text}</div>`;
  }).join('');

  return `<div class="duel-wrap">
    <div class="turn-banner">${banner}</div>
    <div class="floater-layer">${floaters}</div>

    <div class="duelist-row">
      <div class="portrait" id="foe-portrait">${duel.rival.glyph || '🏮'}</div>
      ${lifeBlock(foe, duel.rival.title || 'Rival', false)}
      <div class="foe-hand">${foeHand || '<span class="muted">No cards</span>'}</div>
      <div class="intent-box">
        <div class="intent-icon">${intent.icon}</div>
        <div class="intent-label">Intent: ${intent.label}</div>
        <div class="intent-detail">${intent.detail}</div>
      </div>
    </div>

    <div class="table-middle">
      ${pileHtml('Rival deck', foe.deck.length, false)}
      <div class="played-row">${played || '<span class="vs-badge">⚔ VS ⚔</span>'}</div>
      <div class="combo-meter">
        <div class="combo-num">×${Math.max(1, duel.comboCount)}</div>
        <div class="combo-label">Combo chain${duel.comboSuit ? ` · ${SUITS[duel.comboSuit].name}` : ''}</div>
        <div class="combo-label">Best ×${Math.max(1, duel.bestCombo)}</div>
      </div>
      ${pileHtml('Rival discard', foe.discard.length, true)}
    </div>

    <div class="duelist-row">
      <div class="portrait">🧑‍🎨</div>
      ${lifeBlock(player, `Level ${state.profile.level} Lantern Duelist`, true)}
      ${energyHtml(player)}
      <div style="margin-left:auto" class="duel-controls">
        <button class="primary" data-action="end-turn" ${yourTurn ? '' : 'disabled'}>End Turn ⏎ Space</button>
        <button class="ghost small" data-action="pause">⏸ Pause (Esc)</button>
        <button class="ghost small" data-action="mute">${state.profile.muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
      </div>
    </div>

    <div class="duel-controls">
      ${pileHtml('Your deck', player.deck.length, false)}
      ${pileHtml('Discard', player.discard.length, true)}
      <div class="duel-log">${duel.log.slice(0, 3).map((l) => `<div>${l}</div>`).join('')}</div>
    </div>

    <div class="player-hand">${hand || '<p class="muted">Your hand is empty — end the turn to draw.</p>'}</div>
    <p class="center muted">Click a glowing card or press <kbd>1</kbd>–<kbd>7</kbd> to play · <kbd>Space</kbd> end turn · chain same-suit cards for combo bonuses</p>
  </div>`;
}
