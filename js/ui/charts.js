// Gráficos SVG propios con lectura táctil. Una sola escala por gráfico.
import { esc, n, clamp } from '../core/util.js';
const store = new Map(); let id = 0;
const nice = (a, b, k = 3) => { const r = (b - a) || Math.abs(a) * .1 || 1, raw = r / k, p = 10 ** Math.floor(Math.log10(raw)), s = [1, 2, 2.5, 5, 10].map(m => m * p).find(v => v >= raw) || p; const lo = Math.floor(a / s) * s, out = []; for (let v = lo; v <= b + s * .999; v += s) out.push(+v.toFixed(6)); return out; };
const W = 340;
/** pts: [{ x:número, y, l:etiqueta }] */
export function line(pts, { h = 170, unit = '', goal, d = 1, label = 'Gráfico' } = {}) {
  if (!pts.length) return '';
  const ys = pts.map(p => p.y).concat(goal != null ? [goal] : []), t = nice(Math.min(...ys), Math.max(...ys)), lo = t[0], hi = t[t.length - 1];
  const x0 = pts[0].x, xr = pts[pts.length - 1].x - x0 || 1, L = 6, R = W - 40, T = 14, B = h - 24;
  const X = x => pts.length < 2 ? (L + R) / 2 : L + 4 + (x - x0) / xr * (R - L - 8), Y = y => B - (y - lo) / (hi - lo || 1) * (B - T);
  const P = pts.map(p => [X(p.x), Y(p.y)]), k = 'c' + ++id; store.set(k, { P, pts, unit, d });
  const path = P.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(''); const e = P[P.length - 1];
  return `<div class="chart" data-chart="${k}"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}: de ${n(pts[0].y, d)} a ${n(pts[pts.length - 1].y, d)} ${unit}">
  ${t.map(v => `<line class="grid" x1="${L}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${R + 6}" y="${Y(v) + 4}">${n(v, 1)}</text>`).join('')}
  ${goal != null ? `<line class="goal" x1="${L}" x2="${R}" y1="${Y(goal)}" y2="${Y(goal)}"/><text class="ax" x="${L + 2}" y="${Y(goal) - 5}">Meta</text>` : ''}
  ${pts.length > 1 ? `<path class="area" d="${path}L${e[0]} ${B}L${P[0][0]} ${B}Z"/><path class="ln" d="${path}"/>` : ''}<circle class="dot" cx="${e[0]}" cy="${e[1]}" r="4.5"/>
  <text class="ax" x="${L}" y="${h - 5}">${esc(pts[0].l)}</text>${pts.length > 1 ? `<text class="ax" x="${R}" y="${h - 5}" text-anchor="end">${esc(pts[pts.length - 1].l)}</text>` : ''}
  <g class="cur" visibility="hidden"><line y1="${T}" y2="${B}"/><circle r="5"/></g></svg><output class="tip" hidden></output></div>`;
}
/** items: [{ l, v, hi, tip }] */
export function bars(items, { h = 150, unit = '', d = 0, goal, label = 'Gráfico de barras' } = {}) {
  const mx = Math.max(1e-6, ...items.map(i => i.v), goal || 0), t = nice(0, mx, 2), hi = t[t.length - 1], L = 4, R = W - 40, T = 12, B = h - 22, s = (R - L) / items.length, bw = Math.min(24, s - 4), Y = v => B - v / hi * (B - T);
  const k = 'c' + ++id; store.set(k, { P: items.map((_, i) => [L + s * (i + .5), 0]), pts: items.map(i => ({ y: i.v, l: i.tip || i.l })), unit, d, bar: 1 });
  return `<div class="chart" data-chart="${k}"><svg viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}">${t.map(v => `<line class="grid" x1="${L}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${R + 6}" y="${Y(v) + 4}">${n(v >= 1e4 ? v / 1e3 : v, 1)}${v >= 1e4 ? 'k' : ''}</text>`).join('')}
  ${items.map((it, i) => { const x = L + s * (i + .5) - bw / 2, y = Y(it.v), H = B - y, r = Math.min(4, H, bw / 2); return (it.v > 0 ? `<path class="bar ${it.hi === false ? 'lo' : ''}" d="M${x} ${B}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + bw - r}Q${x + bw} ${y} ${x + bw} ${y + r}V${B}Z"/>` : '') + (items.length <= 8 || i % Math.ceil(items.length / 6) === 0 ? `<text class="ax" x="${x + bw / 2}" y="${h - 5}" text-anchor="middle">${esc(it.l)}</text>` : ''); }).join('')}
  ${goal ? `<line class="goal" x1="${L}" x2="${R}" y1="${Y(goal)}" y2="${Y(goal)}"/>` : ''}</svg><output class="tip" hidden></output></div>`;
}
export const spark = v => { if (v.length < 2) return ''; const a = Math.min(...v), b = Math.max(...v), p = v.map((y, i) => `${(i / (v.length - 1) * 96 + 2).toFixed(1)},${(28 - (y - a) / (b - a || 1) * 24).toFixed(1)}`); return `<svg class="spark" viewBox="0 0 100 32" aria-hidden="true"><polyline points="${p.join(' ')}"/><circle cx="${p.at(-1).split(',')[0]}" cy="${p.at(-1).split(',')[1]}" r="3"/></svg>`; };
export const ring = (k, inner = '', cls = '') => `<div class="ring ${cls}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="tr" cx="50" cy="50" r="43"/><circle class="fl" cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="${clamp(k, 0, 1) * 100} 100"/></svg><div>${inner}</div></div>`;
function move(e) {
  const el = e.target.closest?.('.chart'); if (!el) return; const c = store.get(el.dataset.chart); if (!c) return;
  const r = el.querySelector('svg').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W; let i = 0; c.P.forEach((p, j) => { if (Math.abs(p[0] - x) < Math.abs(c.P[i][0] - x)) i = j; });
  const tip = el.querySelector('.tip'), p = c.pts[i]; tip.hidden = false; tip.innerHTML = `<b>${n(p.y, c.d)} ${esc(c.unit)}</b> ${esc(p.l)}`; tip.style.left = clamp(c.P[i][0] / W * 100, 18, 82) + '%';
  const g = el.querySelector('.cur'); if (g) { g.setAttribute('visibility', 'visible'); g.children[0].setAttribute('x1', c.P[i][0]); g.children[0].setAttribute('x2', c.P[i][0]); g.children[1].setAttribute('cx', c.P[i][0]); g.children[1].setAttribute('cy', c.P[i][1]); }
}
addEventListener('pointerdown', move); addEventListener('pointermove', move);
