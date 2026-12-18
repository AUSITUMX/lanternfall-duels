// Campaign rivals: 12 opponents across 4 festival realms (3 per realm).
// Each rival has a life total, a favoured suit, a difficulty tier and a
// deck recipe (card ids, duplicates allowed) that grows stronger per realm.

export const REALMS = [
  { id: 'ember-court',  name: 'Ember Court',  suit: 'ember', hue: '#ff5a3c', blurb: 'Braziers, dancers and very flammable paper.' },
  { id: 'tide-harbour', name: 'Tide Harbour', suit: 'tide',  hue: '#3fa9ff', blurb: 'Lanterns float on black harbour water.' },
  { id: 'thorn-garden', name: 'Thorn Garden', suit: 'thorn', hue: '#4ade6a', blurb: 'Hedges trimmed into duelling arenas.' },
  { id: 'star-summit',  name: 'Star Summit',  suit: 'star',  hue: '#ffd23c', blurb: 'The highest lanterns touch the constellations.' },
];

// [id, name, title, realmIndex, life, difficulty 1-3, portrait glyph, deck ids, taunt]
const ROWS = [
  ['r01', 'Pippa',   'Spark Apprentice',   0, 22, 1, '🔥', ['ember-01','ember-02','ember-03','ember-01','ember-04','star-01','ember-03','ember-02','star-02','ember-05','ember-01','ember-04','ember-03','star-03','ember-02'], 'Careful — my lantern bites!'],
  ['r02', 'Marco',   'Lantern Lancer',     0, 26, 1, '🏮', ['ember-03','ember-03','ember-05','ember-04','ember-06','ember-01','ember-02','star-03','ember-05','ember-07','ember-03','ember-04','star-05','ember-06','ember-02'], 'En garde, festival style!'],
  ['r03', 'Seraphine','Pyre Herald',       0, 30, 2, '👑', ['ember-06','ember-05','ember-08','ember-09','ember-04','ember-07','ember-03','star-05','ember-06','ember-10','ember-05','ember-08','ember-02','ember-09','star-08'], 'The burning hour is mine.'],
  ['r04', 'Nami',    'Pond Sprite Keeper', 1, 28, 1, '💧', ['tide-01','tide-02','tide-03','tide-04','tide-01','tide-05','star-02','tide-03','tide-02','tide-04','tide-06','tide-01','tide-05','star-01','tide-03'], 'The pond always wins eventually.'],
  ['r05', 'Captain Rho','Harbour Warden',  1, 32, 2, '⚓', ['tide-06','tide-05','tide-08','tide-04','tide-03','tide-07','tide-02','tide-09','tide-05','tide-06','star-04','tide-08','tide-04','tide-07','tide-03'], 'No ship leaves without my toll.'],
  ['r06', 'Yuki',    'Frost Lantern Sage', 1, 36, 2, '❄️', ['tide-05','tide-08','tide-11','tide-07','tide-10','tide-06','tide-04','tide-09','tide-05','tide-08','star-07','tide-07','tide-10','tide-06','tide-11'], 'Freeze. Then think. Then lose.'],
  ['r07', 'Bram',    'Hedge Knight',       2, 34, 2, '🌿', ['thorn-03','thorn-01','thorn-05','thorn-02','thorn-04','thorn-06','thorn-03','thorn-07','star-03','thorn-05','thorn-01','thorn-06','thorn-04','thorn-03','thorn-02'], 'The garden gate holds!'],
  ['r08', 'Lilith',  'Venom Duchess',      2, 38, 2, '🌹', ['thorn-08','thorn-06','thorn-10','thorn-05','thorn-04','thorn-02','thorn-09','thorn-08','thorn-06','star-05','thorn-10','thorn-07','thorn-05','thorn-08','thorn-11'], 'Mind the thorns, darling.'],
  ['r09', 'Oldroot', 'Elder Treant',       2, 40, 3, '🌳', ['thorn-09','thorn-07','thorn-11','thorn-06','thorn-10','thorn-03','thorn-08','thorn-09','thorn-12','thorn-05','thorn-07','star-10','thorn-06','thorn-11','thorn-09'], 'I was old when lanterns were new.'],
  ['r10', 'Altair',  'Astral Archer',      3, 40, 2, '🏹', ['star-03','star-05','star-01','star-02','star-06','star-08','star-04','star-03','star-07','star-05','ember-05','star-06','star-08','star-02','star-09'], 'I never miss twice.'],
  ['r11', 'Vega',    'Eclipse Oracle',     3, 46, 3, '🌙', ['star-07','star-08','star-10','star-09','star-06','star-05','star-11','star-04','star-07','tide-07','star-10','star-08','star-09','star-06','star-11'], 'I have seen this duel. You lose.'],
  ['r12', 'Aurora',  'Lanternfall Queen',  3, 50, 3, '✨', ['star-12','star-11','star-09','star-10','star-08','star-06','ember-12','star-07','star-05','tide-12','star-11','star-09','thorn-12','star-08','star-06'], 'I lit every lantern you see.'],
];

export const RIVALS = ROWS.map(([id, name, title, realm, life, difficulty, glyph, deck, taunt], i) => ({
  id, name, title, realm, life, difficulty, glyph, deck, taunt,
  suit: REALMS[realm].suit,
  index: i,
  rewardCoins: 30 + i * 15,
  rewardXp: 20 + i * 10,
}));

export const rivalCount = RIVALS.length; // 12
export const totalStars = RIVALS.length * 3; // 36

// Quick-duel opponents by difficulty tier.
export const QUICK_RIVALS = {
  easy:   { name: 'Festival Novice', title: 'Quick Duel · Easy',   life: 24, difficulty: 1, glyph: '🎈', suit: 'ember', deck: RIVALS[0].deck, taunt: 'First festival? Same!' },
  normal: { name: 'Harbour Duelist', title: 'Quick Duel · Normal', life: 34, difficulty: 2, glyph: '🎭', suit: 'tide',  deck: RIVALS[4].deck, taunt: 'A fair duel, then.' },
  hard:   { name: 'Summit Champion', title: 'Quick Duel · Hard',   life: 46, difficulty: 3, glyph: '🏆', suit: 'star',  deck: RIVALS[10].deck, taunt: 'Bring your best chain.' },
};
