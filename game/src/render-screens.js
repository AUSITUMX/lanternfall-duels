// Non-duel screens: title, campaign map, draft, collection album with deck
// builder, stats + achievements, win/loss celebrations and the help overlay.

import { CARDS, CARD_BY_ID, SUITS, RARITIES, cardCount } from './cards-data.js';
import { RIVALS, REALMS, rivalCount, totalStars } from './rivals-data.js';
import { ACHIEVEMENTS, achievementCount, unlockedCount } from './achievements.js';
import { albumEntries, collectionSummary, deckSummary, DECK_SIZE } from './collection.js';
import { ownedCount, xpForLevel } from './save.js';
import { isUnlocked, starsFor, totalStarsEarned, realmProgress, nextRival, dailyChallenge } from './campaign.js';
import { cardHtml } from './render-table.js';

export function topbarHtml(state) {
  const p = state.profile;
  return `<div class="topbar">
    <span class="brand">🏮 Lanternfall Duels</span>
    <span class="pill">⭐ Lv <b>${p.level}</b> · ${p.xp}/${xpForLevel(p.level)} XP</span>
    <span class="pill">🪙 <b>${p.coins}</b> coins</span>
    <span class="pill">🃏 <b>${ownedCount(p)}/${cardCount}</b> cards</span>
    <span class="pill">★ <b>${totalStarsEarned(p)}/${totalStars}</b> stars</span>
    <span class="pill">🔥 streak <b>${p.stats.streak}</b></span>
    <span class="spacer"></span>
    <button class="ghost small" data-action="nav:collection">📖 Collection</button>
    <button class="ghost small" data-action="nav:stats">📊 Stats</button>
    <button class="ghost small" data-action="help">❓ Help</button>
    <button class="ghost small" data-action="mute">${p.muted ? '🔇' : '🔊'}</button>
  </div>`;
}

function starRow(earned, size = '') {
  let out = '';
  for (let i = 0; i < 3; i++) out += i < earned ? '★' : '<span class="dim">★</span>';
  return `<span class="stars" ${size}>${out}</span>`;
}

export function titleHtml(state) {
  const p = state.profile;
  const next = nextRival(p);
  const daily = dailyChallenge();
  const dailyDone = p.dailyDone === daily.dateKey;
  const fan = ['ember-12', 'tide-12', 'star-12', 'thorn-12', 'ember-09']
    .map((id) => cardHtml(CARD_BY_ID[id])).join('');

  return `${topbarHtml(state)}
  <div class="title-hero">
    <div class="logo">🏮 LANTERNFALL<br>DUELS</div>
    <p class="tagline">Chain the suits, read your rival's intent, and keep your lantern burning.</p>
    <div class="counts-strip">
      <div class="count-chip"><div class="num">${cardCount}</div><div class="lbl">Collectible cards</div></div>
      <div class="count-chip"><div class="num">${rivalCount}</div><div class="lbl">Campaign rivals</div></div>
      <div class="count-chip"><div class="num">${totalStars}</div><div class="lbl">Stars to earn</div></div>
      <div class="count-chip"><div class="num">${achievementCount}</div><div class="lbl">Achievements</div></div>
      <div class="count-chip"><div class="num">5</div><div class="lbl">Game modes</div></div>
    </div>
  </div>

  <div class="mode-grid">
    <button class="mode-card" data-action="nav:campaign">
      <span class="mode-icon">🗺️</span><span class="mode-name">Campaign</span>
      <span class="mode-desc">Duel ${rivalCount} rivals across 4 festival realms, from Spark Apprentice to the Lanternfall Queen.</span>
      <span class="mode-meta">${next ? `Next: ${next.name} · ★ ${totalStarsEarned(p)}/${totalStars}` : 'All rivals beaten! ★ ' + totalStars}</span>
    </button>
    <button class="mode-card" data-action="nav:quick">
      <span class="mode-icon">⚔️</span><span class="mode-name">Quick Duel</span>
      <span class="mode-desc">One-off duels at three difficulties. Perfect for testing a new deck.</span>
      <span class="mode-meta">Easy · Normal · Hard</span>
    </button>
    <button class="mode-card" data-action="draft-start">
      <span class="mode-icon">🎲</span><span class="mode-name">Draft</span>
      <span class="mode-desc">Pick 1 of 3 cards, fifteen times, then duel with the deck you built on the spot.</span>
      <span class="mode-meta">15 picks · then battle</span>
    </button>
    <button class="mode-card" data-action="daily-start">
      <span class="mode-icon">📅</span><span class="mode-name">Daily Challenge</span>
      <span class="mode-desc">Today: ${daily.rival.name} under “${daily.modifier.name}” — ${daily.modifier.text}</span>
      <span class="mode-meta">${dailyDone ? '✓ Completed today' : 'New rival every day'}</span>
    </button>
    <button class="mode-card" data-action="tower-start">
      <span class="mode-icon">🗼</span><span class="mode-name">Endless Tower</span>
      <span class="mode-desc">Climb floor after floor against ever-stronger guardians. How high can your lantern go?</span>
      <span class="mode-meta">Best floor: ${p.stats.towerBest || '—'}</span>
    </button>
    <button class="mode-card" data-action="nav:collection">
      <span class="mode-icon">📖</span><span class="mode-name">Collection &amp; Deck</span>
      <span class="mode-desc">Browse all ${cardCount} cards, check owned counts and build your ${DECK_SIZE}-card duel deck.</span>
      <span class="mode-meta">${ownedCount(p)}/${cardCount} owned · deck ${p.deck.length}/${DECK_SIZE}</span>
    </button>
  </div>

  <div class="title-fan">${fan}</div>
  <p class="center muted" style="margin-top:14px">Four suits: <b style="color:#ff5a3c">▲ Ember</b> burn · <b style="color:#3fa9ff">● Tide</b> guard &amp; heal · <b style="color:#4ade6a">◆ Thorn</b> lifesteal · <b style="color:#ffd23c">★ Star</b> combo chains.
  Keyboard: <kbd>1</kbd>–<kbd>7</kbd> play card · <kbd>Space</kbd> end turn · <kbd>Esc</kbd> pause · arrows + <kbd>Enter</kbd> in menus.</p>`;
}

export function campaignHtml(state) {
  const p = state.profile;
  const realms = REALMS.map((realm, ri) => {
    const prog = realmProgress(p, ri);
    const cards = RIVALS.filter((r) => r.realm === ri).map((r) => {
      const unlocked = isUnlocked(p, r.index);
      const stars = starsFor(p, r.id);
      return `<button class="rival-card ${unlocked ? '' : 'locked'}" data-action="rival:${r.id}" ${unlocked ? '' : 'disabled'}>
        <span class="portrait">${unlocked ? r.glyph : '🔒'}</span>
        <span>
          <span class="rival-name">${r.name}</span> ${starRow(stars)}<br>
          <span class="rival-meta">${r.title} · ♥ ${r.life} · ${'⚔'.repeat(r.difficulty)}${'·'.repeat(3 - r.difficulty)}<br>
          “${r.taunt}”<br>Reward: 🪙 ${r.rewardCoins} · ${r.rewardXp} XP</span>
        </span>
      </button>`;
    }).join('');
    return `<div class="realm-block">
      <div class="realm-head">
        <h2 style="color:${realm.hue}">${SUITS[realm.suit].icon} ${realm.name}</h2>
        <span class="pill">${prog.beaten}/${prog.total} beaten · ★ ${prog.stars}/9</span>
        <span class="muted">${realm.blurb}</span>
      </div>
      <div class="rival-grid">${cards}</div>
    </div>`;
  }).join('');

  return `${topbarHtml(state)}
  <div class="panel" style="margin-bottom:16px">
    <h2>🗺️ Campaign — Four Realms, ${rivalCount} Rivals, ${totalStars} Stars</h2>
    <p class="muted">Beat a rival to unlock the next. Earn bonus stars by finishing above half life and winning within 8 turns.</p>
    <div class="button-row" style="justify-content:flex-start">
      <button class="ghost" data-action="nav:title">← Title</button>
      <button class="primary" data-action="campaign-next">▶ Duel next rival</button>
    </div>
  </div>
  ${realms}`;
}

export function quickHtml(state) {
  return `${topbarHtml(state)}
  <div class="panel center">
    <h2>⚔️ Quick Duel</h2>
    <p class="muted">Pick a difficulty. Your collection deck (${state.profile.deck.length} cards) comes with you.</p>
    <div class="mode-grid" style="text-align:left">
      <button class="mode-card" data-action="quick:easy"><span class="mode-icon">🎈</span><span class="mode-name">Easy</span>
        <span class="mode-desc">Festival Novice · ♥ 24. Learn the ropes, try wild combos.</span><span class="mode-meta">🪙 25 · 15 XP</span></button>
      <button class="mode-card" data-action="quick:normal"><span class="mode-icon">🎭</span><span class="mode-name">Normal</span>
        <span class="mode-desc">Harbour Duelist · ♥ 34. A fair fight with real intent-reading.</span><span class="mode-meta">🪙 45 · 30 XP</span></button>
      <button class="mode-card" data-action="quick:hard"><span class="mode-icon">🏆</span><span class="mode-name">Hard</span>
        <span class="mode-desc">Summit Champion · ♥ 46. Optimal plays, lethal awareness.</span><span class="mode-meta">🪙 80 · 55 XP</span></button>
    </div>
    <button class="ghost" data-action="nav:title">← Title</button>
  </div>`;
}

export function draftHtml(state) {
  const draft = state.draft;
  const picked = draft.picked;
  const summary = deckSummary(picked);
  const offer = draft.offer.map((id) => cardHtml(CARD_BY_ID[id], { action: `draft-pick:${id}`, playable: true })).join('');
  const chips = picked.map((id) => {
    const c = CARD_BY_ID[id];
    return `<span class="deck-chip ${c.suit}">${SUITS[c.suit].icon} ${c.name} (${c.cost})</span>`;
  }).join('');
  return `${topbarHtml(state)}
  <div class="panel">
    <h2 class="center">🎲 Draft — Pick ${picked.length + 1} of ${DECK_SIZE}</h2>
    <p class="center muted">Choose 1 of 3. Rarity odds: common 55% · rare 28% · epic 12% · legendary 5%.
    Curve so far: avg cost ${summary.averageCost} · ▲${summary.bySuit.ember} ●${summary.bySuit.tide} ◆${summary.bySuit.thorn} ★${summary.bySuit.star}</p>
    <div class="progress-track" style="margin:14px 0"><div class="progress-fill" style="width:${(picked.length / DECK_SIZE) * 100}%"></div></div>
    <div class="draft-row">${offer}</div>
    <h3>Your drafted deck (${picked.length}/${DECK_SIZE})</h3>
    <div class="deck-strip">${chips || '<span class="muted">Nothing picked yet.</span>'}</div>
    <div class="button-row"><button class="ghost" data-action="nav:title">Abandon draft</button></div>
  </div>`;
}

export function collectionHtml(state) {
  const p = state.profile;
  const filter = state.filter || {};
  const summary = collectionSummary(p);
  const deck = deckSummary(p.deck);
  const suitButtons = ['all', ...Object.keys(SUITS)].map((s) => {
    const active = (filter.suit || 'all') === s ? 'active' : '';
    const label = s === 'all' ? `All suits (${ownedCount(p)}/${cardCount})` : `${SUITS[s].icon} ${SUITS[s].name} ${summary.bySuit[s].owned}/12`;
    return `<button class="small ${active}" data-action="filter-suit:${s}">${label}</button>`;
  }).join('');
  const rarityButtons = ['all', ...Object.keys(RARITIES)].map((r) => {
    const active = (filter.rarity || 'all') === r ? 'active' : '';
    const label = r === 'all' ? 'All rarities' : `${RARITIES[r].gem} ${RARITIES[r].name} ${summary.byRarity[r].owned}/${summary.byRarity[r].total}`;
    return `<button class="small ${active}" data-action="filter-rarity:${r}">${label}</button>`;
  }).join('');

  const entries = albumEntries(p, filter).map(({ card, owned, inDeck }) => `
    <div>
      ${cardHtml(card, { owned, unowned: owned === 0 })}
      <div class="button-row" style="margin-top:14px;gap:8px">
        <button class="small" data-action="deck-add:${card.id}" ${owned === 0 || p.deck.length >= DECK_SIZE ? 'disabled' : ''}>+ Deck (${inDeck})</button>
        <button class="small ghost" data-action="deck-remove:${card.id}" ${inDeck === 0 ? 'disabled' : ''}>− Remove</button>
      </div>
    </div>`).join('');

  const chips = p.deck.map((id) => {
    const c = CARD_BY_ID[id];
    return `<span class="deck-chip ${c.suit}">${SUITS[c.suit].icon} ${c.name} (${c.cost})</span>`;
  }).join('');

  return `${topbarHtml(state)}
  <div class="panel" style="margin-bottom:16px">
    <h2>📖 Collection Album — ${ownedCount(p)}/${cardCount} cards owned</h2>
    <p class="muted">Win duels to earn new cards. Build a ${DECK_SIZE}-card deck below (max 3 copies of a card, no more than you own).
    Current deck: <b>${deck.size}/${DECK_SIZE}</b> · avg cost ${deck.averageCost} · ▲ Ember ${deck.bySuit.ember} · ● Tide ${deck.bySuit.tide} · ◆ Thorn ${deck.bySuit.thorn} · ★ Star ${deck.bySuit.star}</p>
    <div class="deck-strip">${chips}</div>
    <div class="filter-row">${suitButtons}</div>
    <div class="filter-row">${rarityButtons}
      <button class="small ${filter.ownedOnly ? 'active' : ''}" data-action="filter-owned">Owned only</button>
      <span style="flex:1"></span>
      <button class="ghost small" data-action="nav:title">← Title</button>
    </div>
  </div>
  <div class="album-grid">${entries || '<p class="muted">No cards match this filter.</p>'}</div>`;
}

export function statsHtml(state) {
  const p = state.profile;
  const s = p.stats;
  const winRate = s.wins + s.losses ? Math.round((s.wins / (s.wins + s.losses)) * 100) : 0;
  const boxes = [
    [s.wins, 'Duels won'], [s.losses, 'Duels lost'], [`${winRate}%`, 'Win rate'],
    [s.bestStreak, 'Best win streak'], [s.cardsPlayed, 'Cards played'], [`×${Math.max(1, s.bestCombo)}`, 'Best combo'],
    [s.damageDealt, 'Damage dealt'], [s.healingDone, 'Life healed'], [s.combos, 'Combo chains'],
    [`${ownedCount(p)}/${cardCount}`, 'Cards owned'], [`${totalStarsEarned(p)}/${totalStars}`, 'Campaign stars'],
    [s.towerBest || '—', 'Tower best floor'], [s.drafts, 'Drafts finished'], [s.dailyWins, 'Daily wins'],
    [`Lv ${p.level}`, 'Player level'], [`${unlockedCount(p)}/${achievementCount}`, 'Achievements'],
  ].map(([num, lbl]) => `<div class="stat-box"><div class="num">${num}</div><div class="lbl">${lbl}</div></div>`).join('');

  const achs = ACHIEVEMENTS.map((a) => {
    const got = !!p.achievements[a.id];
    return `<div class="ach ${got ? '' : 'locked'}">
      <span class="ach-icon">${got ? a.icon : '🔒'}</span>
      <span><span class="ach-name">${a.name}</span><br><span class="ach-desc">${a.desc}</span></span>
    </div>`;
  }).join('');

  return `${topbarHtml(state)}
  <div class="panel">
    <h2>📊 Duelist Record</h2>
    <div class="stats-grid">${boxes}</div>
    <h2 style="margin-top:10px">🏅 Achievements (${unlockedCount(p)}/${achievementCount})</h2>
    <div class="ach-grid">${achs}</div>
    <div class="button-row">
      <button class="ghost" data-action="nav:title">← Title</button>
      <button class="ghost" data-action="reset-save">🗑 Reset save</button>
    </div>
  </div>`;
}

export function winHtml(state) {
  const r = state.resultInfo;
  const next = nextRival(state.profile);
  const rewardCards = (r.rewardChoices || []).map((id) =>
    cardHtml(CARD_BY_ID[id], { action: `reward-pick:${id}`, playable: true, owned: state.profile.owned[id] || 0 })).join('');
  const fresh = (r.newAchievements || []).map((a) =>
    `<div class="ach"><span class="ach-icon">${a.icon}</span><span><span class="ach-name">Unlocked: ${a.name}</span><br><span class="ach-desc">${a.desc}</span></span></div>`).join('');

  return `${topbarHtml(state)}
  <div class="panel end-hero win-hero">
    <div class="confetti">🎆 🏮 ✨ 🏮 🎆</div>
    <div class="end-title win">VICTORY!</div>
    <p style="font-size:19px;line-height:1.25" class="muted">${r.headline}</p>
    ${r.stars ? `<div class="end-stars">${starRow(r.stars)}</div>` : ''}
    <div class="reward-row">
      <div class="reward-box"><div class="num">🪙 +${r.coins}</div><div class="lbl">Coins</div></div>
      <div class="reward-box"><div class="num">⭐ +${r.xp} XP</div><div class="lbl">Experience${r.leveled ? ` · Level up to ${state.profile.level}!` : ''}</div></div>
      <div class="reward-box"><div class="num">♥ ${Math.max(0, r.lifeLeft)}</div><div class="lbl">Life remaining</div></div>
      <div class="reward-box"><div class="num">${r.turns} turns</div><div class="lbl">Best combo ×${Math.max(1, r.bestCombo)}</div></div>
    </div>
    ${fresh ? `<div class="ach-grid" style="text-align:left;margin:6px 0">${fresh}</div>` : ''}
    ${rewardCards ? `<h3>🎁 Choose a card to add to your collection</h3><div class="draft-row">${rewardCards}</div>` : ''}
    <div class="button-row">
      ${r.mode === 'tower' ? `<button class="primary" data-action="tower-next">🗼 Climb to floor ${r.towerFloor + 1}</button>` : ''}
      ${r.mode === 'campaign' && next ? `<button class="primary" data-action="rival:${next.id}">▶ Next rival: ${next.name}</button>` : ''}
      <button data-action="nav:campaign">🗺️ Campaign map</button>
      <button class="ghost" data-action="nav:title">🏮 Title</button>
    </div>
  </div>`;
}

export function lossHtml(state) {
  const r = state.resultInfo;
  return `${topbarHtml(state)}
  <div class="panel end-hero">
    <div class="confetti">🌧 🏮 🌧</div>
    <div class="end-title loss">DEFEAT</div>
    <p style="font-size:22px" class="muted">${r.headline}</p>
    <div class="reward-row">
      <div class="reward-box"><div class="num">♥ ${Math.max(0, r.foeLifeLeft)}</div><div class="lbl">Rival life left</div></div>
      <div class="reward-box"><div class="num">${r.turns} turns</div><div class="lbl">Duel length</div></div>
      <div class="reward-box"><div class="num">×${Math.max(1, r.bestCombo)}</div><div class="lbl">Best combo</div></div>
      <div class="reward-box"><div class="num">⭐ +${r.xp} XP</div><div class="lbl">Consolation XP</div></div>
    </div>
    <p class="muted" style="font-size:18px">Tip: watch the intent box — shield up before heavy strikes, and chain same-suit cards for combo damage.</p>
    <div class="button-row">
      <button class="primary" data-action="retry">↻ Retry this duel</button>
      <button data-action="nav:collection">📖 Adjust deck</button>
      <button class="ghost" data-action="nav:title">🏮 Title</button>
    </div>
  </div>`;
}

export function helpHtml() {
  const suitRows = Object.values(SUITS).map((s) =>
    `<li><b style="color:${s.color}">${s.icon} ${s.name}</b> — ${{ ember: 'direct damage + burn over time', tide: 'guard, healing, card draw, freeze', thorn: 'lifesteal, shield break, snares', star: 'energy surge + combo finishers' }[s.id]}</li>`).join('');
  return `<div class="overlay-card panel">
    <h2>❓ How to play Lanternfall Duels</h2>
    <p>Reduce your rival's ♥ life to zero before yours goes out. Each turn your energy grows (3 → 8); cards cost ⚡ energy to play.</p>
    <ul>
      <li><b>Attack</b> damages the rival (🛡 shield absorbs first). <b>Guard</b> adds shield. <b>Heal</b> restores life.</li>
      <li><b>Combo chain:</b> play same-suit cards back-to-back — combo cards gain +2 attack per chain link, and ×3 chains add momentum damage.</li>
      <li><b>Intent:</b> the red box shows what your rival plans next. Counter it: shield vs strikes, burst vs heals, shield-break vs guards.</li>
      <li><b>Effects:</b> 🔥 burn (2 dmg × 2 turns) · ❄ freeze (−1 energy) · ⚡ surge (+1 energy) · 💚 lifesteal · 💥 shield break · 🃏 draw · ↩ echo.</li>
    </ul>
    <h3>The four suits</h3>
    <ul>${suitRows}</ul>
    <h3>Modes</h3>
    <ul>
      <li>🗺️ <b>Campaign</b> — 12 rivals, 4 realms, 36 stars.</li>
      <li>⚔️ <b>Quick Duel</b> — easy / normal / hard one-offs.</li>
      <li>🎲 <b>Draft</b> — pick 1 of 3, build 15, then duel.</li>
      <li>📅 <b>Daily</b> — date-seeded rival + modifier.</li>
      <li>🗼 <b>Endless Tower</b> — scaling floors, chase your best.</li>
    </ul>
    <p>Controls: click cards or <kbd>1</kbd>–<kbd>7</kbd> · <kbd>Space</kbd> end turn · <kbd>Esc</kbd> pause · <kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> + <kbd>Enter</kbd> in menus · <kbd>M</kbd> mute.</p>
    <div class="button-row"><button class="primary" data-action="close-overlay">Back to the festival</button></div>
  </div>`;
}

export function pauseHtml(state) {
  return `<div class="overlay-card panel center">
    <h2>⏸ Paused</h2>
    <p class="muted">${state.duel ? `${state.duel.rival.name} waits beneath the lanterns. Turn ${state.duel.turn}.` : 'The festival holds its breath.'}</p>
    <div class="button-row">
      <button class="primary" data-action="close-overlay">▶ Resume</button>
      <button data-action="help">❓ Rules</button>
      <button data-action="mute">${state.profile.muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
      <button class="ghost" data-action="quit-duel">🏳 Quit to title</button>
    </div>
  </div>`;
}

export { CARDS };
