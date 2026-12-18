// Lanternfall Duels — card catalogue: 48 unique collectible cards.
// Four suits, each with its own colour, shape and play style:
//   Ember (red flame)  — direct damage and burn-over-time
//   Tide  (blue drop)  — guard, healing and card draw
//   Thorn (green leaf) — lifesteal, freeze/stun and shield break
//   Star  (gold star)  — energy surge and same-suit combo bonuses
// Every card carries a cost, attack, guard and heal value plus one effect.

export const SUITS = {
  ember: { id: 'ember', name: 'Ember', color: '#ff5a3c', deep: '#8f1d0d', icon: '▲', shape: 'flame' },
  tide:  { id: 'tide',  name: 'Tide',  color: '#3fa9ff', deep: '#0d3f8f', icon: '●', shape: 'droplet' },
  thorn: { id: 'thorn', name: 'Thorn', color: '#4ade6a', deep: '#14532d', icon: '◆', shape: 'leaf' },
  star:  { id: 'star',  name: 'Star',  color: '#ffd23c', deep: '#8a5a00', icon: '★', shape: 'star' },
};

export const RARITIES = {
  common:    { name: 'Common',    gem: '◇', color: '#cbd5e1', weight: 55 },
  rare:      { name: 'Rare',      gem: '◆', color: '#38bdf8', weight: 28 },
  epic:      { name: 'Epic',      gem: '⬟', color: '#c084fc', weight: 12 },
  legendary: { name: 'Legendary', gem: '✦', color: '#fbbf24', weight: 5 },
};

// Effect glossary shown on cards and in the help overlay.
export const EFFECTS = {
  none:      'No extra effect.',
  burn:      'Burn: rival takes 2 damage at the start of their next 2 turns.',
  freeze:    'Freeze: rival loses 1 energy next turn.',
  draw:      'Draw 1 extra card.',
  surge:     'Surge: gain +1 energy this turn.',
  lifesteal: 'Lifesteal: heal for half the damage dealt.',
  break:     'Shield Break: destroy all rival shield first.',
  combo:     'Combo: +2 attack for each same-suit card chained before it.',
  ward:      'Ward: gain +3 extra shield.',
  echo:      'Echo: return a random discard to your hand.',
};

// [id, name, suit, cost, attack, guard, heal, rarity, effect, flavour text]
const ROWS = [
  // ---- Ember: burn the festival down (12) ----
  ['ember-01', 'Spark Pupil',     'ember', 1, 3, 0, 0, 'common',    'none',      'First lantern, first spark.'],
  ['ember-02', 'Cinder Toss',     'ember', 1, 2, 1, 0, 'common',    'burn',      'It smoulders long after the throw.'],
  ['ember-03', 'Lantern Lancer',  'ember', 2, 5, 0, 0, 'common',    'none',      'Charges beneath a paper moon.'],
  ['ember-04', 'Ashen Guard',     'ember', 2, 2, 5, 0, 'common',    'ward',      'Shield of cooled festival ash.'],
  ['ember-05', 'Flame Dancer',    'ember', 2, 4, 0, 0, 'rare',      'combo',     'Every step feeds the next.'],
  ['ember-06', 'Pyre Herald',     'ember', 3, 6, 0, 0, 'rare',      'burn',      'Announces the burning hour.'],
  ['ember-07', 'Ember Surgeon',   'ember', 3, 4, 0, 3, 'rare',      'lifesteal', 'Cauterise and carry on.'],
  ['ember-08', 'Wildfire Waltz',  'ember', 3, 5, 2, 0, 'rare',      'combo',     'Three turns, three rooftops.'],
  ['ember-09', 'Dragon Lantern',  'ember', 4, 9, 0, 0, 'epic',      'burn',      'Its paper skin hides real teeth.'],
  ['ember-10', 'Inferno Keeper',  'ember', 4, 7, 4, 0, 'epic',      'ward',      'Tends the great brazier alone.'],
  ['ember-11', 'Phoenix Sigil',   'ember', 5, 8, 0, 6, 'epic',      'lifesteal', 'Burn, rise, burn brighter.'],
  ['ember-12', 'Sunfall Sovereign','ember',6, 14, 0, 0, 'legendary', 'burn',      'The last lantern is the sun itself.'],
  // ---- Tide: outlast the flood (12) ----
  ['tide-01', 'Pond Sprite',      'tide', 1, 2, 2, 0, 'common',    'none',      'Small ripples, big opinions.'],
  ['tide-02', 'Mist Veil',        'tide', 1, 0, 4, 0, 'common',    'ward',      'The river hides its own.'],
  ['tide-03', 'River Medic',      'tide', 2, 1, 0, 5, 'common',    'none',      'Cool water, steady hands.'],
  ['tide-04', 'Current Reader',   'tide', 2, 3, 2, 0, 'common',    'draw',      'Reads tomorrow in the flow.'],
  ['tide-05', 'Frost Lantern',    'tide', 2, 4, 0, 0, 'rare',      'freeze',    'Its light arrives frozen.'],
  ['tide-06', 'Tidewall Monk',    'tide', 3, 2, 7, 0, 'rare',      'ward',      'Breathes with the harbour.'],
  ['tide-07', 'Moonpool Oracle',  'tide', 3, 3, 0, 4, 'rare',      'draw',      'Ask the pool, draw the answer.'],
  ['tide-08', 'Glacier Pike',     'tide', 3, 6, 0, 0, 'rare',      'freeze',    'Winter, sharpened to a point.'],
  ['tide-09', 'Leviathan Bell',   'tide', 4, 8, 3, 0, 'epic',      'break',     'One toll cracks every hull.'],
  ['tide-10', 'Eternal Spring',   'tide', 4, 0, 4, 8, 'epic',      'echo',      'What the spring gives, it returns.'],
  ['tide-11', 'Abyssal Lantern',  'tide', 5, 10, 0, 0, 'epic',     'freeze',    'Light that drowns other light.'],
  ['tide-12', 'Ocean Matriarch',  'tide', 6, 9, 6, 6, 'legendary', 'draw',      'Every tide kneels to her.'],
  // ---- Thorn: the garden fights back (12) ----
  ['thorn-01', 'Briar Scout',     'thorn', 1, 3, 0, 0, 'common',    'none',      'Knows every thorn by name.'],
  ['thorn-02', 'Sap Sipper',      'thorn', 1, 2, 0, 2, 'common',    'lifesteal', 'Sweet, then suddenly dizzy.'],
  ['thorn-03', 'Hedge Knight',    'thorn', 2, 3, 4, 0, 'common',    'none',      'Sworn to the garden gate.'],
  ['thorn-04', 'Vine Snare',      'thorn', 2, 3, 0, 0, 'common',    'freeze',    'Hold still. The vines insist.'],
  ['thorn-05', 'Thorn Breaker',   'thorn', 2, 4, 0, 0, 'rare',      'break',     'Shields are just slow hedges.'],
  ['thorn-06', 'Bloom Alchemist', 'thorn', 3, 4, 0, 4, 'rare',      'lifesteal', 'Turns petals into second chances.'],
  ['thorn-07', 'Bramble Wall',    'thorn', 3, 1, 8, 0, 'rare',      'ward',      'Do not climb. Seriously.'],
  ['thorn-08', 'Nightshade Kiss', 'thorn', 3, 6, 0, 0, 'rare',      'burn',      'A slow poison, politely delivered.'],
  ['thorn-09', 'Elder Treant',    'thorn', 4, 7, 5, 0, 'epic',      'ward',      'Older than the festival itself.'],
  ['thorn-10', 'Venom Duchess',   'thorn', 4, 8, 0, 3, 'epic',      'lifesteal', 'Her garden parties are infamous.'],
  ['thorn-11', 'Worldroot Grasp', 'thorn', 5, 9, 0, 0, 'epic',      'break',     'The roots remember every wall.'],
  ['thorn-12', 'Verdant Goddess', 'thorn', 6, 11, 4, 5, 'legendary', 'lifesteal', 'Spring arrives where she steps.'],
  // ---- Star: chain the constellations (12) ----
  ['star-01', 'Star Pupil',       'star', 1, 2, 1, 0, 'common',    'surge',     'Homework: count the sky.'],
  ['star-02', 'Comet Courier',    'star', 1, 3, 0, 0, 'common',    'draw',      'Delivers wishes, slightly singed.'],
  ['star-03', 'Astral Archer',    'star', 2, 5, 0, 0, 'common',    'none',      'Aims by constellation.'],
  ['star-04', 'Nebula Veil',      'star', 2, 0, 5, 0, 'common',    'ward',      'A curtain of sleeping stars.'],
  ['star-05', 'Zodiac Dancer',    'star', 2, 4, 0, 0, 'rare',      'combo',     'Twelve signs, one rhythm.'],
  ['star-06', 'Meteor Smith',     'star', 3, 6, 2, 0, 'rare',      'surge',     'Forges fallen light into tools.'],
  ['star-07', 'Eclipse Oracle',   'star', 3, 4, 0, 3, 'rare',      'draw',      'Sees best when the sun blinks.'],
  ['star-08', 'Nova Herald',      'star', 3, 5, 0, 0, 'rare',      'combo',     'The sky applauds in light.'],
  ['star-09', 'Celestial Judge', 'star', 4, 8, 0, 0, 'epic',      'break',     'Verdict: shield, dismissed.'],
  ['star-10', 'Aurora Weaver',    'star', 4, 5, 4, 4, 'epic',      'echo',      'Weaves yesterday into tomorrow.'],
  ['star-11', 'Supernova Bloom',  'star', 5, 11, 0, 0, 'epic',      'combo',     'A flower that ends arguments.'],
  ['star-12', 'Lanternfall Queen','star', 6, 12, 5, 5, 'legendary', 'surge',     'She lit the first lantern. All of them.'],
];

export const CARDS = ROWS.map(([id, name, suit, cost, attack, guard, heal, rarity, effect, flavour]) => ({
  id, name, suit, cost, attack, guard, heal, rarity, effect, flavour,
  text: effect === 'none' ? flavour : `${EFFECTS[effect]}`,
}));

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const cardCount = CARDS.length; // 48

export function cardsOfSuit(suit) {
  return CARDS.filter((c) => c.suit === suit);
}

export function cardsOfRarity(rarity) {
  return CARDS.filter((c) => c.rarity === rarity);
}

// A balanced 15-card starter deck: cheap curve, all four suits represented.
export const STARTER_DECK = [
  'ember-01', 'ember-03', 'ember-05', 'ember-06',
  'tide-01', 'tide-03', 'tide-05', 'tide-06',
  'thorn-01', 'thorn-03', 'thorn-05', 'thorn-06',
  'star-01', 'star-03', 'star-05',
];
