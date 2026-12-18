// opponent.js — the Ferryman: his hand is face-up and his pick is telegraphed.
// His readable flaw: he scores combinations but is blind to the omen, so a
// smaller hand that rides the omen can beat him and save its giants.
import { scorePlay } from './combos.js';

export function subsets(hand, energy) {
  const out = [];
  const n = hand.length;
  for (let mask = 1; mask < (1 << n); mask++) {
    const idx = [];
    let cost = 0;
    for (let i = 0; i < n; i++) if (mask & (1 << i)) { idx.push(i); cost += hand[i].cost; }
    if (cost <= energy && idx.length <= 3) out.push(idx);
  }
  return out;
}

export function foeChoose(hand, energy) {
  let best = null, bestScore = -1;
  for (const idx of subsets(hand, energy)) {
    const sc = scorePlay(idx.map(i => hand[i]), null, null).total;
    if (sc > bestScore || (sc === bestScore && idx.length < best.length)) { best = idx; bestScore = sc; }
  }
  return best;
}
