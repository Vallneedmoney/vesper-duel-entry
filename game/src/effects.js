// effects.js — damage numbers, screen shake, win flourish (DOM/CSS only).
export function floatText(host, text, cls) {
  const el = document.createElement('div');
  el.className = `float-text ${cls}`;
  el.textContent = text;
  host.appendChild(el);
  setTimeout(() => el.remove(), 1500);
}
export function shake(el) {
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
}
export function flourish(host) {
  const glyphs = ['▲', '≋', '◆', '☾'];
  const colors = ['#ff7a2f', '#2fb7ff', '#3ddc74', '#b78bff', '#ffd75e'];
  for (let i = 0; i < 42; i++) {
    const p = document.createElement('span');
    p.className = 'spark';
    p.textContent = glyphs[i % 4];
    p.style.left = `${4 + Math.random() * 92}%`;
    p.style.color = colors[i % 5];
    p.style.animationDelay = `${Math.random() * 0.7}s`;
    p.style.fontSize = `${16 + Math.random() * 22}px`;
    host.appendChild(p);
    setTimeout(() => p.remove(), 3400);
  }
}
