// engine.js — pure duel state: 6 tricks, 20 life each, draw 1 a trick.
// Win by emptying the Ferryman's life or leading after trick 6; he keeps ties.
import { makeDeck, mulberry } from './deck.js';
import { OMENS, scorePlay } from './combos.js';
import { foeChoose } from './opponent.js';

export const TRICKS = 6, LIFE = 20, ENERGY = 3;

export function newGame(seed) {
  const rng = mulberry(seed);
  const deck = makeDeck(rng);
  const omens = [...OMENS];
  for (let i = omens.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [omens[i], omens[j]] = [omens[j], omens[i]];
  }
  const st = {
    seed, deck, omens, trick: 1,
    player: deck.splice(0, 6), foe: deck.splice(0, 6),
    playerLife: LIFE, foeLife: LIFE,
    energy: ENERGY, momentum: null, // {suit, owner}
    phase: 'pick', result: null, log: [],
  };
  beginTrick(st);
  return st;
}

export function omenOf(st) { return st.omens[(st.trick - 1) % st.omens.length]; }

function beginTrick(st) {
  st.foePick = foeChoose(st.foe, ENERGY);
  const mom = st.momentum && st.momentum.owner === 'foe' ? st.momentum.suit : null;
  st.foeScore = scorePlay(st.foePick.map(i => st.foe[i]), omenOf(st), mom);
}

export function playerScore(st, idx) {
  const mom = st.momentum && st.momentum.owner === 'player' ? st.momentum.suit : null;
  return scorePlay(idx.map(i => st.player[i]), omenOf(st), mom);
}

// Resolve a trick. Returns a summary the table animates; mutates state.
export function playTrick(st, idx) {
  const mine = playerScore(st, idx);
  const theirs = st.foeScore;
  const diff = mine.total - theirs.total;
  const dmg = Math.min(8, Math.abs(diff));
  let winner = 'tie';
  if (diff > 0) { st.foeLife -= dmg; winner = 'player'; }
  if (diff < 0) { st.playerLife -= dmg; winner = 'foe'; }
  const playedMine = idx.map(i => st.player[i]);
  const playedFoe = st.foePick.map(i => st.foe[i]);
  if (winner === 'player') st.momentum = { suit: playedMine[0].suit, owner: 'player' };
  if (winner === 'foe') st.momentum = { suit: playedFoe[0].suit, owner: 'foe' };
  st.log.push({ trick: st.trick, mine: mine.total, theirs: theirs.total, winner, dmg });
  st.player = st.player.filter((_, i) => !idx.includes(i));
  st.foe = st.foe.filter((_, i) => !st.foePick.includes(i));
  const summary = { mine, theirs, diff, dmg, winner, playedMine, playedFoe, trick: st.trick };
  if (st.foeLife <= 0) { st.phase = 'end'; st.result = 'win'; }
  else if (st.playerLife <= 0) { st.phase = 'end'; st.result = 'loss'; }
  else if (st.trick >= TRICKS) {
    st.phase = 'end';
    st.result = st.playerLife > st.foeLife ? 'win' : 'loss'; // Ferryman keeps ties
  } else {
    st.trick++;
    st.energy = ENERGY + (winner === 'tie' ? 1 : 0);
    for (let k = 0; k < 1 && st.deck.length && st.player.length < 7; k++) st.player.push(st.deck.pop());
    for (let k = 0; k < 1 && st.deck.length && st.foe.length < 7; k++) st.foe.push(st.deck.pop());
    beginTrick(st);
  }
  return summary;
}
