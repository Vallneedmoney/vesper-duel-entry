// autopilot.mjs — playability proof on the shipped engine: a reading policy
// (cheapest winning play, else best defence) must win often; a weakest-card
// policy must lose. Run: node tools/autopilot.mjs
import { newGame, playTrick, playerScore } from '../game/src/engine.js';
import { subsets } from '../game/src/opponent.js';

function playGame(seed, policy) {
  const st = newGame(seed);
  let guard = 0;
  while (st.phase === 'pick' && guard++ < 20) {
    const opts = subsets(st.player, st.energy)
      .map(idx => ({ idx, total: playerScore(st, idx).total }));
    let choice;
    if (policy === 'reader') {
      const wins = opts.filter(o => o.total > st.foeScore.total)
        .sort((a, b) => a.idx.length - b.idx.length || a.total - b.total);
      choice = wins[0] || opts.sort((a, b) => b.total - a.total)[0];
    } else if (policy === 'greedy') {
      choice = opts.sort((a, b) => b.total - a.total)[0];
    } else {
      choice = opts.sort((a, b) => a.total - b.total)[0];
    }
    playTrick(st, choice.idx);
  }
  return st;
}

for (const policy of ['reader', 'greedy', 'weakest']) {
  let wins = 0; const N = 400;
  for (let s = 1; s <= N; s++) if (playGame(s, policy).result === 'win') wins++;
  console.log(`${policy}: ${wins}/${N} wins (${(wins / N * 100).toFixed(1)}%)`);
}
const demo = playGame(26, 'reader');
console.log('seed26 reader:', demo.result, demo.playerLife, '-', demo.foeLife,
  demo.log.map(l => `${l.mine}-${l.theirs}`).join(' '));
const demoLoss = playGame(26, 'weakest');
console.log('seed26 weakest:', demoLoss.result, demoLoss.playerLife, '-', demoLoss.foeLife);
if (demo.result !== 'win' || demoLoss.result !== 'loss') { console.error('FAIL: seed26 paths'); process.exit(1); }
console.log('AUTOPILOT OK — win and loss paths both reachable');
