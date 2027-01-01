// Mapa anatómico propio, frontal y posterior. Coordenadas de media figura (dx desde el eje, y), reflejadas al dibujar.
import { MUSCLES, PRIO } from '../data/options.js';
const F = [
  ['', [0, 25], [5, 25], [6, 31], [12, 35], [0, 38]], ['shoulders', [13.5, 36], [20, 36.5], [25.5, 42], [27, 52], [22.5, 55], [18, 46], [13, 39.5]],
  ['chest', [.8, 40], [12, 39], [17.5, 46], [19, 54], [12, 60.5], [.8, 58]], ['biceps', [22.5, 57], [27, 54], [30, 64], [29.5, 76], [25.5, 78], [21.5, 66]],
  ['forearms', [25.5, 80], [30, 77.5], [35, 90], [36, 106], [32.5, 107], [26.5, 92]], ['', [32.5, 109], [36.5, 108], [40, 116], [37, 124], [33.5, 118]],
  ['abs', [.7, 61.5], [8.6, 63], [8.8, 71], [.7, 71]], ['abs', [.7, 72.5], [8.8, 72.5], [8.7, 81], [.7, 81.5]], ['abs', [.7, 83], [8.6, 82.5], [8, 94], [4.5, 106], [.7, 109]],
  ['obliques', [10.5, 63], [17.5, 57], [17, 72], [15.6, 86], [18, 97], [10, 95], [10.8, 78]], ['', [1, 112], [5.5, 108], [9.5, 99], [10, 111], [6.5, 126], [1.4, 117]],
  ['quads', [11.5, 99], [18.8, 99.5], [23, 118], [22, 138], [17.8, 151], [14, 140], [12, 118]], ['quads', [10.5, 114], [12.8, 140], [13.5, 152], [9, 151], [6, 135], [7.5, 124]],
  ['', [9, 154], [17, 154], [16, 163], [9.5, 163]], ['calves', [15, 165], [18, 164], [20, 178], [16, 197], [14, 180]], ['', [8.5, 165], [13.6, 165], [13, 182], [14.5, 199], [10.5, 199], [8, 180]], ['', [9.8, 201], [15, 201], [19, 208], [16, 211], [10, 210]]];
const B = [
  ['', [0, 22], [5, 23], [5.5, 28], [0, 30]], ['back', [.6, 31], [5.5, 30], [14, 36], [9, 49], [.6, 65]], ['shoulders', [13.5, 36.5], [20, 36.5], [25.5, 42], [27, 52], [22.5, 55], [17, 46], [12, 43]],
  ['back', [10, 51], [17, 47.5], [20, 56], [16, 74], [8.5, 88], [1, 90], [1, 67]], ['triceps', [22.5, 57], [27, 54], [30, 64], [29.5, 76], [25.5, 78], [21.5, 66]],
  ['forearms', [25.5, 80], [30, 77.5], [35, 90], [36, 106], [32.5, 107], [26.5, 92]], ['', [32.5, 109], [36.5, 108], [40, 116], [37, 124], [33.5, 118]],
  ['obliques', [16.8, 75], [18, 68], [16.4, 86], [17.6, 96], [15.5, 94], [13, 86]], ['back', [.8, 92], [8, 90.5], [12, 87], [15.5, 96], [.8, 102]],
  ['glutes', [.8, 104], [16, 99], [21, 110], [18.5, 122], [8.5, 126], [.8, 120]], ['hams', [6.5, 128], [12, 128], [12.8, 152], [9, 153], [5.5, 140]], ['hams', [13.5, 127.5], [19.8, 123], [21.6, 138], [17.6, 153], [14.3, 152]],
  ['calves', [8.3, 157], [12.6, 157], [13.2, 186], [10.8, 187], [6.8, 172]], ['calves', [14, 157], [17.5, 156], [20.4, 170], [16.8, 186], [14.6, 187]], ['', [10, 190], [16, 189], [14.6, 202], [10.4, 202]], ['', [9.5, 204], [15.5, 204], [18, 210], [9, 210]]];
// complexión: hombro, cintura, cadera, muslo, brazo
const BUILD = { norm: [1, 1, 1, 1, 1], lean: [.94, .84, .92, .87, .82], athletic: [1.03, .88, .97, 1, 1], muscular: [1.15, .93, 1, 1.13, 1.28], big: [1.24, 1.2, 1.16, 1.3, 1.45], healthy: [1, 1, 1, 1, 1] };
const at = (b, y) => { const k = [[30, b[0]], [48, b[0]], [80, b[1]], [104, b[2]], [128, b[3]], [165, (b[3] + 1) / 2], [212, 1]]; if (y <= 30) return b[0]; for (let i = 1; i < k.length; i++) if (y <= k[i][0]) { const t = (y - k[i - 1][0]) / (k[i][0] - k[i - 1][0]); return k[i - 1][1] + (k[i][1] - k[i - 1][1]) * t; } return 1; };
const arm = m => ['biceps', 'triceps', 'forearms'].includes(m);
function path(pts, m, b, s, hand) {
  const w = pts.map(([x, y]) => { const isArm = arm(m) || hand; const nx = isArm ? 25.5 * b[0] + (x - 25.5) * b[4] + (hand ? (x - 25.5) * (1 - b[4]) : 0) : x < 1.5 ? x : x * at(b, y); return [50 + s * nx, y]; });
  let d = `M${w[0].map(v => v.toFixed(1))}`; const L = w.length, T = .17;
  for (let i = 0; i < L; i++) { const p = w[(i - 1 + L) % L], a = w[i], c = w[(i + 1) % L], q = w[(i + 2) % L]; d += `C${(a[0] + (c[0] - p[0]) * T).toFixed(1)},${(a[1] + (c[1] - p[1]) * T).toFixed(1)} ${(c[0] - (q[0] - a[0]) * T).toFixed(1)},${(c[1] - (q[1] - a[1]) * T).toFixed(1)} ${c.map(v => v.toFixed(1))}`; }
  return d + 'Z';
}
/** level: { músculo: clase css }, tap: acción al tocar */
export function figure(view, level = {}, { build = 'norm', sex, tap, label } = {}) {
  let b = [...BUILD[build]]; if (sex === 'f') { b[0] *= .9; b[1] *= .92; b[2] *= 1.06; b[4] *= .88; }
  const parts = (view === 'back' ? B : F).map(([m, ...pts]) => { const hand = !m && pts[0][0] > 30; const d = [1, -1].map(s => path(pts, m, b, s, hand)).join(' '); const c = m && level[m] ? level[m] : ''; return m && tap ? `<path class="mus ${c}" d="${d}" data-a="${tap}" data-m="${m}" role="button" tabindex="0" aria-label="${MUSCLES[m]}"/>` : `<path class="${m ? 'mus ' + c : 'skin'}" d="${d}"/>`; }).join('');
  return `<svg class="body" viewBox="3 0 94 214" ${label ? `role="img" aria-label="${label}"` : tap ? '' : 'aria-hidden="true"'}><ellipse class="skin" cx="50" cy="13" rx="8.2" ry="10.6"/>${parts}</svg>`;
}
export const bodies = (level, o) => `<div class="bodies"><figure>${figure('front', level, o)}<figcaption>Frente</figcaption></figure><figure>${figure('back', level, o)}<figcaption>Espalda</figcaption></figure></div>`;
export const worked = (main, sec = []) => Object.fromEntries([...sec.map(m => [m, 'l1']), ...main.map(m => [m, 'l3'])]);
export const prioClass = { pri: 'l3', sec: 'l2', norm: '', mant: 'mant', off: 'off' };
