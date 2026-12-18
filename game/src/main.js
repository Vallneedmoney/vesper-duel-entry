// main.js — wires input to the engine; ?seed= reproducible, ?shot= for screenshots.
import { newGame, playTrick } from './engine.js';
import { render, showOverlay, hideOverlay } from './table.js';
import { sfx, toggleMute } from './audio.js';
import { floatText, shake, flourish } from './effects.js';
import { subsets } from './opponent.js';
import { playerScore } from './engine.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 26);
const shot = params.get('shot');
let st = newGame(seed);
let selected = new Set();
let busy = false;

const SUIT_LINE = '<span style="color:#ff7a2f">▲ EMBER</span> · <span style="color:#2fb7ff">≋ TIDE</span> · ' +
  '<span style="color:#3ddc74">◆ THORN</span> · <span style="color:#b78bff">☾ MOON</span>';

function titleScreen() {
  showOverlay(`
    <h1>☾ VESPER DUEL</h1>
    <h2>Read the Ferryman. Beat his hand. Cross before dawn.</h2>
    <p>His hand lies <b>face-up</b> and the cards he will play are marked
    <b style="color:#ff8a8a">WILL PLAY</b>. Spend up to <b>3 energy</b> a trick to beat
    that total — ride the trick's <b>omen</b>, stack <b>combinations</b>, and save your
    giants for later. He knows combinations but is blind to omens. That is his flaw.</p>
    <p style="margin-top:10px">6 tricks · 20 life each · damage is the margin (max 8).<br>
    Empty his life, or lead after trick 6 — he keeps ties.</p>
    <div class="suits">${SUIT_LINE}</div>
    <button id="start-btn">▶ &nbsp;BOARD THE FERRY</button>
    <p style="font-size:15px;margin-top:14px;color:#b9b4dd">Mouse or keys 1–7 to pick · ⏎ play trick · R restart · M sound</p>`);
  document.getElementById('start-btn').addEventListener('click', () => { hideOverlay(); sfx.play(); });
}

function endScreen() {
  const win = st.result === 'win';
  showOverlay(`
    <h1>${win ? '☾ YOU CROSS' : '≋ THE RIVER KEEPS YOU'}</h1>
    <h2>${win ? 'The Ferryman bows and poles you to the far shore.' : 'The Ferryman pockets your fare and turns the boat around.'}</h2>
    <div class="final-score">YOU ${Math.max(0, st.playerLife)} LIFE &nbsp;—&nbsp; FERRYMAN ${Math.max(0, st.foeLife)} LIFE</div>
    <p style="margin-top:10px">${st.log.map(l => `Trick ${l.trick}: ${l.mine}–${l.theirs}`).join(' &nbsp;·&nbsp; ')}</p>
    <div class="suits">${SUIT_LINE}</div>
    <button id="again-btn">↻ &nbsp;DUEL AGAIN (R)</button>`);
  document.getElementById('again-btn').addEventListener('click', restart);
  if (win) { sfx.win(); flourish(document.getElementById('fx')); } else sfx.loss();
}

function restart() {
  st = newGame(seed + Math.floor(Math.random() * 100000));
  selected = new Set(); busy = false;
  hideOverlay(); draw();
}

function draw() { render(st, selected, pick); }

function pick(i) {
  if (busy || st.phase !== 'pick') return;
  if (selected.has(i)) { selected.delete(i); sfx.unpick(); }
  else {
    const spent = [...selected].reduce((a, j) => a + st.player[j].cost, 0);
    if (spent + st.player[i].cost > st.energy || selected.size >= 3) { shake(document.getElementById('energy')); return; }
    selected.add(i); sfx.pick();
  }
  draw();
}

function play() {
  if (busy || !selected.size || st.phase !== 'pick') return;
  busy = true; sfx.play();
  const sum = playTrick(st, [...selected]);
  selected = new Set();
  draw();
  const fx = document.getElementById('fx');
  if (sum.winner === 'player') { floatText(fx, `−${sum.dmg} FERRYMAN`, 'good'); shake(document.getElementById('foe-fighter')); }
  else if (sum.winner === 'foe') { floatText(fx, `−${sum.dmg} YOU`, 'bad'); shake(document.getElementById('player-fighter')); sfx.hurt(); }
  else floatText(fx, 'STALEMATE', 'tie');
  setTimeout(() => { busy = false; if (st.phase === 'end') endScreen(); else draw(); }, 1150);
}

document.getElementById('play-btn').addEventListener('click', play);
document.getElementById('clear-btn').addEventListener('click', () => { selected.clear(); draw(); });
document.getElementById('mute-btn').addEventListener('click', e => {
  e.target.textContent = toggleMute() ? 'SOUND OFF' : 'SOUND ON';
});
addEventListener('keydown', e => {
  if (e.key >= '1' && e.key <= '7') pick(Number(e.key) - 1);
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hideOverlay(); play(); }
  else if (e.key === 'r' || e.key === 'R') restart();
  else if (e.key === 'm' || e.key === 'M') document.getElementById('mute-btn').click();
});

// Screenshot presets: real engine states, staged for the camera.
function stageShot() {
  if (shot === 'title') { draw(); titleScreen(); return; }
  if (shot === 'cover') {
    // Advance two tricks with the cheapest winning plays, then pre-select a winner.
    for (let t = 0; t < 2 && st.phase === 'pick'; t++) {
      const opts = subsets(st.player, st.energy)
        .map(idx => ({ idx, total: playerScore(st, idx).total }));
      const wins = opts.filter(o => o.total > st.foeScore.total)
        .sort((a, b) => a.idx.length - b.idx.length || a.total - b.total);
      playTrick(st, (wins[0] || opts.sort((a, b) => b.total - a.total)[0]).idx);
    }
    const win = subsets(st.player, st.energy)
      .map(idx => ({ idx, total: playerScore(st, idx).total }))
      .filter(o => o.total > st.foeScore.total)
      .sort((a, b) => b.idx.length - a.idx.length || b.total - a.total)[0];
    if (win) selected = new Set(win.idx);
    draw(); return;
  }
  if (shot === 'win' || shot === 'loss') {
    // Play the whole duel with a strong (win) or weakest (loss) policy.
    while (st.phase === 'pick') {
      const opts = subsets(st.player, st.energy)
        .map(idx => ({ idx, total: playerScore(st, idx).total }));
      let choice;
      if (shot === 'win') {
        const wins = opts.filter(o => o.total > st.foeScore.total)
          .sort((a, b) => a.idx.length - b.idx.length || a.total - b.total);
        choice = wins[0] || opts.sort((a, b) => b.total - a.total)[0];
      } else {
        choice = opts.sort((a, b) => a.total - b.total)[0];
      }
      playTrick(st, choice.idx);
    }
    draw(); endScreen(); return;
  }
  draw(); titleScreen();
}
stageShot();
