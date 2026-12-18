// 24 achievements plus lifetime-stat bookkeeping.
// Each achievement checks the profile; newly unlocked ones are reported
// on the win screen and listed on the stats page.

import { ownedCount } from './save.js';
import { RIVALS } from './rivals-data.js';

function starsTotal(p) {
  return Object.values(p.stars).reduce((s, n) => s + n, 0);
}
function rivalsBeaten(p) {
  return RIVALS.filter((r) => (p.stars[r.id] || 0) > 0).length;
}

// [id, icon, name, description, test(profile)]
const ROWS = [
  ['first-win',    '🏮', 'First Lantern Lit',   'Win your first duel.',              (p) => p.stats.wins >= 1],
  ['wins-5',       '🔥', 'Festival Regular',    'Win 5 duels.',                      (p) => p.stats.wins >= 5],
  ['wins-15',      '🎆', 'Lantern Veteran',     'Win 15 duels.',                     (p) => p.stats.wins >= 15],
  ['wins-40',      '👑', 'Festival Legend',     'Win 40 duels.',                     (p) => p.stats.wins >= 40],
  ['streak-3',     '⚡', 'Hot Streak',          'Win 3 duels in a row.',             (p) => p.stats.bestStreak >= 3],
  ['streak-7',     '🌠', 'Unstoppable Glow',    'Win 7 duels in a row.',             (p) => p.stats.bestStreak >= 7],
  ['combo-3',      '🔗', 'Chain Reaction',      'Reach a ×3 same-suit combo.',       (p) => p.stats.bestCombo >= 3],
  ['combo-5',      '💥', 'Constellation Chain', 'Reach a ×5 same-suit combo.',       (p) => p.stats.bestCombo >= 5],
  ['cards-50',     '🃏', 'Card Slinger',        'Play 50 cards.',                    (p) => p.stats.cardsPlayed >= 50],
  ['cards-250',    '🎴', 'Deck Whisperer',      'Play 250 cards.',                   (p) => p.stats.cardsPlayed >= 250],
  ['damage-200',   '⚔️', 'Heavy Hitter',        'Deal 200 total damage.',            (p) => p.stats.damageDealt >= 200],
  ['damage-1000',  '🐉', 'Dragon of the Court', 'Deal 1,000 total damage.',          (p) => p.stats.damageDealt >= 1000],
  ['heal-100',     '💚', 'Kind Lantern',        'Heal 100 total life.',              (p) => p.stats.healingDone >= 100],
  ['collect-24',   '📖', 'Half the Album',      'Own 24 different cards.',           (p) => ownedCount(p) >= 24],
  ['collect-48',   '🏆', 'Complete Collection', 'Own all 48 cards.',                 (p) => ownedCount(p) >= 48],
  ['legendary',    '✦',  'Legend in Hand',      'Play a legendary card.',            (p) => p.stats.legendariesPlayed >= 1],
  ['rivals-4',     '🗺️', 'Realm Walker',        'Beat 4 campaign rivals.',           (p) => rivalsBeaten(p) >= 4],
  ['rivals-12',    '🌕', 'Queen\'s Equal',      'Beat all 12 campaign rivals.',      (p) => rivalsBeaten(p) >= 12],
  ['stars-18',     '⭐', 'Star Collector',      'Earn 18 campaign stars.',           (p) => starsTotal(p) >= 18],
  ['stars-36',     '🌟', 'Perfect Festival',    'Earn all 36 campaign stars.',       (p) => starsTotal(p) >= 36],
  ['draft-1',      '🎲', 'Draft Debut',         'Finish a draft run deck.',          (p) => p.stats.drafts >= 1],
  ['daily-1',      '📅', 'Daily Devotee',       'Win a daily challenge.',            (p) => p.stats.dailyWins >= 1],
  ['tower-5',      '🗼', 'Tower Climber',       'Reach Endless Tower floor 5.',      (p) => p.stats.towerBest >= 5],
  ['level-5',      '🎖️', 'Rising Lantern',      'Reach player level 5.',             (p) => p.level >= 5],
];

export const ACHIEVEMENTS = ROWS.map(([id, icon, name, desc, test]) => ({ id, icon, name, desc, test }));
export const achievementCount = ACHIEVEMENTS.length; // 24

// Returns the list of achievements unlocked by this check (and records them).
export function checkAchievements(profile) {
  const fresh = [];
  for (const a of ACHIEVEMENTS) {
    if (!profile.achievements[a.id] && a.test(profile)) {
      profile.achievements[a.id] = true;
      fresh.push(a);
    }
  }
  return fresh;
}

export function unlockedCount(profile) {
  return ACHIEVEMENTS.filter((a) => profile.achievements[a.id]).length;
}
