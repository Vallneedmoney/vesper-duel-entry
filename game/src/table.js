// table.js — renders the duel: both hands face-up, telegraph, totals, overlays.
import { suitById } from './deck.js';
import { COMBO_LEGEND } from './combos.js';
import { omenOf, playerScore, TRICKS, LIFE } from './engine.js';

const $ = id => document.getElementById(id);

export function cardEl(card, opts = {}) {
  const suit = suitById(card.suit);
  const el = document.createElement('div');
  el.className = 'card' + (opts.cls ? ' ' + opts.cls : '');
  el.style.setProperty('--suit', suit.color);
  el.style.setProperty('--dark', suit.dark);
  el.style.animationDelay = `${(opts.i || 0) * 70}ms`;
  el.innerHTML = `
    ${opts.ribbon ? `<div class="ribbon">${opts.ribbon}</div>` : ''}
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
    <div class="corner"><span class="value">${card.value}</span><span class="glyph">${suit.glyph}</span></div>
    <div class="art">${suit.glyph}</div>
    <div class="cname">${card.name}</div>
    <div class="csuit">${suit.name.toUpperCase()}</div>
    <div class="cost">${'◆'.repeat(card.cost)}<span style="opacity:.35">${'◆'.repeat(3 - card.cost)}</span> cost ${card.cost}</div>`;
  if (opts.onClick) el.addEventListener('click', opts.onClick);
  return el;
}

export function render(st, selected, onPick) {
  const omen = omenOf(st);
  $('trick-chip').textContent = `TRICK ${Math.min(st.trick, TRICKS)} / ${TRICKS}`;
  $('seed-chip').textContent = `SEED ${st.seed}`;
  $('omen-banner').innerHTML = `${omen.icon} OMEN — <b>${omen.title}</b> · ${omen.text}`;
  $('foe-life-fill').style.width = `${Math.max(0, st.foeLife) / LIFE * 100}%`;
  $('player-life-fill').style.width = `${Math.max(0, st.playerLife) / LIFE * 100}%`;
  $('foe-life-text').textContent = `${Math.max(0, st.foeLife)} / ${LIFE} LIFE`;
  $('player-life-text').textContent = `${Math.max(0, st.playerLife)} / ${LIFE} LIFE`;
  $('foe-total').innerHTML = `FOE<b>${st.foeScore.total}</b>`;
  $('deck-chip').innerHTML = `DECK<b>${st.deck.length}</b>`;

  const foeHand = $('foe-hand'); foeHand.innerHTML = '';
  st.foe.forEach((c, i) => {
    const tel = st.foePick.includes(i);
    foeHand.appendChild(cardEl(c, { i, cls: tel ? 'telegraphed' : 'dim', ribbon: tel ? 'WILL PLAY' : '' }));
  });
  const myHand = $('player-hand'); myHand.innerHTML = '';
  st.player.forEach((c, i) => {
    myHand.appendChild(cardEl(c, {
      i, key: i + 1, cls: selected.has(i) ? 'selected' : '',
      onClick: () => onPick(i),
    }));
  });

  const spent = [...selected].reduce((a, i) => a + st.player[i].cost, 0);
  $('energy').innerHTML = '●'.repeat(Math.max(0, st.energy - spent)) +
    `<span class="spent">${'●'.repeat(Math.min(spent, st.energy))}</span>`;
  $('energy').title = `Energy ${st.energy - spent}/${st.energy}`;

  if (selected.size) {
    const sc = playerScore(st, [...selected]);
    const diff = sc.total - st.foeScore.total;
    $('my-total').textContent = `YOU ${sc.total}`;
    $('his-total').textContent = `FOE ${st.foeScore.total}`;
    $('breakdown').textContent = sc.parts.map(p => p.label).join('  +  ');
    $('verdict').textContent = diff > 0
      ? `That beats him — he takes ${Math.min(8, diff)} damage.`
      : diff === 0 ? 'Dead even — a stalemate, +1 energy next trick.'
      : `Not enough — you would take ${Math.min(8, -diff)} damage.`;
    $('play-btn').disabled = spent > st.energy;
  } else {
    $('my-total').textContent = 'YOU —';
    $('his-total').textContent = `FOE ${st.foeScore.total}`;
    $('breakdown').textContent = `His telegraphed hand scores ${st.foeScore.total} (${st.foeScore.parts.map(p => p.label).join(' + ')}). Spend ≤${st.energy} energy.`;
    $('verdict').textContent = 'Read his hand. Ride the omen. Beat the telegraph.';
    $('play-btn').disabled = true;
  }
  $('momentum-line').textContent = st.momentum
    ? `Momentum: ${st.momentum.owner === 'player' ? 'you' : 'the Ferryman'} hold ${suitById(st.momentum.suit).glyph} ${suitById(st.momentum.suit).name} (+2 if repeated)`
    : '';

  $('combo-legend').innerHTML = '<h3>COMBINATIONS</h3>' +
    COMBO_LEGEND.map(([a, b]) => `<b>${a}</b> ${b}`).join('<br>');
  $('trick-log').innerHTML = '<h3>THE CROSSING</h3>' + (st.log.length
    ? st.log.map(l => `Trick ${l.trick}: ${l.mine}–${l.theirs} ${l.winner === 'tie' ? '· stalemate' : l.winner === 'player' ? `· he −${l.dmg}` : `· you −${l.dmg}`}`).join('<br>')
    : 'No tricks yet.<br>First to empty<br>the other\'s life,<br>or lead after 6.');
}

export function showOverlay(html) {
  const ov = $('overlay');
  ov.innerHTML = `<div class="panel">${html}</div>`;
  ov.classList.add('show');
  return ov;
}
export function hideOverlay() { $('overlay').classList.remove('show'); }
