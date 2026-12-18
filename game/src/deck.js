// deck.js — the 32-card Vesper deck: 4 suits by colour AND shape, values 2–9.
export const SUITS = [
  { id: 'ember', name: 'Ember', glyph: '▲', color: '#ff7a2f', dark: '#8a2f08',
    names: ['Cinder', 'Spark', 'Kindling', 'Coal', 'Flame', 'Pyre', 'Cinder Lance', 'Vesper Sun'] },
  { id: 'tide', name: 'Tide', glyph: '≋', color: '#2fb7ff', dark: '#0a4a6e',
    names: ['Ripple', 'Pool', 'Current', 'Wave', 'Undertow', 'Flood', 'Deep Bell', 'Drowned Star'] },
  { id: 'thorn', name: 'Thorn', glyph: '◆', color: '#3ddc74', dark: '#0d5a2c',
    names: ['Seed', 'Sprout', 'Briar', 'Vine', 'Thicket', 'Gallows Tree', 'Thorn Crown', 'Old Root'] },
  { id: 'moon', name: 'Moon', glyph: '☾', color: '#b78bff', dark: '#44207a',
    names: ['Sliver', 'Halo', 'Dream', 'Eclipse', 'Night Ferry', 'Pale Queen', 'Moon Ledger', 'Last Light'] },
];
export const suitById = id => SUITS.find(s => s.id === id);
export const costOf = value => (value <= 4 ? 1 : value <= 7 ? 2 : 3);

export function mulberry(seed) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeDeck(rng) {
  const deck = [];
  for (const suit of SUITS)
    for (let v = 2; v <= 9; v++)
      deck.push({ suit: suit.id, value: v, cost: costOf(v), name: suit.names[v - 2] });
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
