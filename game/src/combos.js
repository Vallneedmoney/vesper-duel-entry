// combos.js — how a played set scores: values + omen + named combinations.
import { suitById } from './deck.js';

export const OMENS = [
  { id: 'surge-ember', icon: '▲', title: 'EMBER SURGE', text: 'Ember cards +3 each', mod: c => c.suit === 'ember' ? 3 : 0 },
  { id: 'surge-tide', icon: '≋', title: 'TIDE SURGE', text: 'Tide cards +3 each', mod: c => c.suit === 'tide' ? 3 : 0 },
  { id: 'surge-moon', icon: '☾', title: 'MOON SURGE', text: 'Moon cards +3 each', mod: c => c.suit === 'moon' ? 3 : 0 },
  { id: 'surge-thorn', icon: '◆', title: 'THORN SURGE', text: 'Thorn cards +3 each', mod: c => c.suit === 'thorn' ? 3 : 0 },
  { id: 'small', icon: '·', title: 'SMALL HOURS', text: 'Cards 2–4 score +3', mod: c => c.value <= 4 ? 3 : 0 },
  { id: 'giants', icon: '↓', title: 'GIANTS SLEEP', text: 'Cards 8–9 score −3', mod: c => c.value >= 8 ? -3 : 0 },
  { id: 'cheap', icon: '◆', title: 'CHEAP TRICK', text: 'Cost-1 cards +2', mod: c => c.cost === 1 ? 2 : 0 },
  { id: 'heavy', icon: '■', title: 'HEAVY HAND', text: 'Cost-3 cards +3', mod: c => c.cost === 3 ? 3 : 0 },
];

const PAIRS = {
  'ember+tide': 'STEAM', 'ember+moon': 'ECLIPSE', 'ember+thorn': 'WILDFIRE',
  'moon+thorn': 'NIGHT GARDEN', 'moon+tide': 'MOON TIDE', 'thorn+tide': 'ROOT ROT',
};

// Score a set of 1–3 cards. Returns { total, parts:[{label,pts}] } for the UI breakdown.
export function scorePlay(cards, omen, momentumSuit) {
  const parts = [];
  let total = 0;
  for (const c of cards) {
    const om = omen ? omen.mod(c) : 0;
    total += c.value + om;
    parts.push({ label: `${suitById(c.suit).glyph} ${c.value}${om ? ` ${om > 0 ? '+' : ''}${om} omen` : ''}`, pts: c.value + om });
  }
  if (cards.length === 1) { total += 2; parts.push({ label: 'LONE BLADE', pts: 2 }); }
  if (cards.length >= 2) {
    const suits = cards.map(c => c.suit);
    if (new Set(suits).size === 1) { total += 4; parts.push({ label: 'RESONANCE +4', pts: 4 }); }
    else if (cards.length === 2) {
      const key = [...suits].sort().join('+');
      if (PAIRS[key]) { total += 3; parts.push({ label: `${PAIRS[key]} +3`, pts: 3 }); }
    }
    const vals = cards.map(c => c.value).sort((a, b) => a - b);
    if (vals.every((v, i) => i === 0 || v === vals[i - 1] + 1)) {
      total += 3; parts.push({ label: 'LADDER +3', pts: 3 });
    }
  }
  if (momentumSuit && cards.some(c => c.suit === momentumSuit)) {
    total += 2; parts.push({ label: 'MOMENTUM +2', pts: 2 });
  }
  return { total, parts };
}

export const COMBO_LEGEND = [
  ['RESONANCE', 'same suit +4'], ['STEAM…', 'mixed pair +3'],
  ['LADDER', 'consecutive +3'], ['LONE BLADE', 'single +2'],
  ['MOMENTUM', 'repeat suit +2'],
];
