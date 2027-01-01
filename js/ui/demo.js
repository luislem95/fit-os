// Demostraciones en 3D: esqueleto con cinemática inversa, proyectado a SVG y ordenado por profundidad.
// Se puede girar. La flecha marca el recorrido de la mano, el pie o la cadera.
import { X } from '../data/exercises.js';
import { pic } from './expic.js';
import { icon } from '../core/icons.js';
import { esc } from '../core/util.js';
import { MUSCLES } from '../data/options.js';
import { P, HZ, FLARE, FZ, GRIP, YAW } from './poses.js';
const UA = 21, FA = 20, TH = 32, SH = 31, TO = 42, rad = Math.PI / 180, PITCH = .17;
const lerp = (a, b, k) => a + (b - a) * k;
const mix = (a, b, k) => a.map((v, i) => { const w = b[i]; if (typeof v === 'number') return lerp(v, w ?? v, k); if (Array.isArray(v)) return mix(v, w || v, k); const o = {}; for (const q of new Set([...Object.keys(v || {}), ...Object.keys(w || {})])) { const d = q === 'al' ? 1 : ['tt', 'tw', 'su', 'hn'].includes(q) ? 0 : (v?.[q] ?? w?.[q]), x = v?.[q] ?? d, y = w?.[q] ?? d; o[q] = Array.isArray(x) ? mix(x, y, k) : lerp(x, y, k); } return o; });
const norm = p => { const q = p.filter(v => v !== undefined); return typeof q[q.length - 1] === 'object' ? q : [...q, {}]; };
// vectores
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), mul = (a, k) => a.map(v => v * k), uni = a => mul(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mid = (a, b, k = .5) => add(a, sub(b, a), k);
function ik(a, b, l1, l2, pole) { const v = sub(b, a), d0 = len(v) || .01, d = Math.min(d0, l1 + l2 - .2), u = mul(v, 1 / d0), x = Math.max(-l1, Math.min(l1, (l1 * l1 - l2 * l2 + d * d) / (2 * d))), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); let p = add(pole, u, -dot(pole, u)); if (len(p) < .05) p = add([-.3, .9, 0], u, -dot([-.3, .9, 0], u)); p = uni(p); return { j: add(add(a, u, x), p, h), b: add(a, u, d), p }; }
function hull(pts) { pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = l => { const h = []; for (const p of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(pts), ...half([...pts].reverse())]; }
const C = { b: 'var(--fig)', f: 'var(--fig2)', h: 'var(--hot)', s: 'var(--hot2)', g: 'var(--gear)', g2: 'var(--gear2)', p: 'var(--plate)', e: 'var(--edge)' }, r1 = v => Math.round(v * 10) / 10;

// Brazos o piernas que giran desde la articulación (no en línea recta): así un brazo estirado se queda estirado.
const ARC = new Set('lateral cablelat frontraise reardelt revpec pecdeck cablefly straightarm swing woodchop twist curl inccurl cablecurl preacher pushdown ohext skull kickbackt deadbug birddog chestopen crossarm quadst bwsquat facepull'.split(' ')), ARCL = new Set('legext lyingcurl seatcurl hangleg legraise kickback abduct deadbug birddog kneechest quadst'.split(' ')), LOOP = new Set(['walk', 'farmer', 'bike', 'climber']);
const slerp = (a, b, k) => { const c = Math.max(-1, Math.min(1, dot(a, b))), g = Math.acos(c); if (g < .01) return b; if (g > 3.1) return uni(mid(a, b, k)); return add(mul(a, Math.sin((1 - k) * g) / Math.sin(g)), b, Math.sin(k * g) / Math.sin(g)); };
const STR = new Set(['frontraise', 'lateral', 'cablelat', 'straightarm']), ext = A => ({ a: A.a, ...ik(A.a, add(A.a, uni(sub(A.b, A.a)), 40.78), UA, FA, A.p) }); // brazos estirados, codo apenas suelto
const turn = (o, A, B, k, l1, l2) => { const d = q => [uni(sub(q.j, q.a)), uni(sub(q.b, q.j))], [u1, v1] = d(A), [u2, v2] = d(B), j = add(o, slerp(u1, u2, k), l1), b = add(j, slerp(v1, v2, k), l2), v = uni(sub(b, o)), h = add(sub(j, o), v, -dot(sub(j, o), v)); return { a: o, j, b, p: len(h) > .8 ? uni(h) : uni(mid(A.p, B.p, k)) }; };
const fk = (o, a1, a2, l1, l2) => { const q = g => [Math.sin(g * rad), Math.cos(g * rad), 0], j = add(o, q(a1), l1); return { a: o, j, b: add(j, q(a2), l2), p: [-Math.cos(a1 * rad), Math.sin(a1 * rad), 0] }; };

/** Esqueleto en 3D para un instante k. 0 inicio, 1 final; de 1 a 2 vuelve al inicio en los ejercicios continuos. */
export function pose(id, k) {
  const e = X[id], [key, ex] = e.demo.split(':'), D = P[key]; if (!D) return null; if (LOOP.has(key)) return build(id, norm(D.s), 0, k / 2);
  const seq = [D.s, ...(D.m || []), D.e].map(norm); let n = seq.length - 1, i, q; if (k > 1) { seq.push(seq[0]); i = n; q = k - 1; } else { i = Math.min(n - 1, Math.floor(k * n)); q = k * n - i; }
  const s = seq[i], t = [...seq[i + 1]]; for (const j of [5, 6]) if (Math.abs(s[5] - t[5]) <= 4 && Math.abs(s[6] - t[6]) <= 3 && s[6] > 130) t[j] = s[j]; // pies plantados
  const B = build(id, mix(s, t, q), k); if (!ARC.has(key) && !ARCL.has(key)) return B; const A0 = build(id, s, 0), A1 = build(id, t, 1);
  if (STR.has(key)) for (const q of [A0, A1]) { q.aR = ext(q.aR); if (!q.one) q.aL = ext(q.aL); } if (ARC.has(key)) { B.aR = turn(B.shR, A0.aR, A1.aR, q, UA, FA); B.aL = turn(B.shL, A0.aL, A1.aL, q, UA, FA); }
  if (ARCL.has(key)) { B.gR = turn(B.at(0, 0, 7.5), A0.gR, A1.gR, q, TH, SH); B.gL = turn(B.at(0, 0, -7.5), A0.gL, A1.gL, q, TH, SH); B.tR = B.foot(B.gR, 1); B.tL = B.foot(B.gL, 0); }
  return B;
}
// Ciclo de paso: apoyo (el pie viaja hacia atrás en el suelo) y vuelo (se levanta y pasa al frente).
function step(u, L, slope) { u = ((u % 1) + 1) % 1; let x, y = 0, g; if (u < .6) { const v = u / .6; x = L - 2 * L * v; g = v < .12 ? -14 * (1 - v / .12) : v > .68 ? 48 * (v - .68) / .32 : 0; y = v > .68 ? -7 * (v - .68) / .32 : 0; } else { const v = (u - .6) / .4, w = v * v * (3 - 2 * v); x = -L + 2 * L * w; y = -7 * (1 - v) - 9 * Math.sin(Math.PI * v); g = 48 - 62 * w; } return { p: [100 + x, 141 + y - slope * x], g: g - Math.atan(slope) / rad }; }
function build(id, p, k, ph) {
  const e = X[id], [key, ex] = e.demo.split(':'), D = P[key]; let [hx, hy, t, Hx, Hy, Fx, Fy, o] = p, gait = null;
  if (ph != null) { const w = 2 * Math.PI * ph; if (key === 'walk' || key === 'farmer') { const L = key === 'walk' ? 20 : 13, sl = ex === 'mill' ? .13 : 0; gait = [step(ph, L, sl), step(ph + .5, L, sl)]; hx = 100; hy = (key === 'walk' ? 83.5 : 81.5) - 1.2 * Math.cos(2 * w + 1); t = ex === 'mill' ? 7 : key === 'walk' ? 4 : 1; }
    else if (key === 'bike') gait = [0, Math.PI].map(s => ({ p: [102 + 11 * Math.cos(w + s), 118 + 11 * Math.sin(w + s)], g: 8 + 12 * Math.sin(w + s) })); else gait = [0, Math.PI].map(s => { const c = .5 - .5 * Math.cos(w + s); return { p: [26 + 74 * c, 137 - 12 * Math.abs(Math.sin(w + s))], g: 100 }; });
    [Fx, Fy] = gait[0].p; o = { ...o, F2: gait[1].p }; if (key === 'climber') o.H2 = undefined; if (key === 'farmer') o.H2 = undefined; }
  const st = Math.sin(t * rad), ct = Math.cos(t * rad), tt = (o.tt || 0) * rad, u = [st * Math.cos(tt), -ct * Math.cos(tt), Math.sin(tt)]; let f = [ct, st, 0], l = uni(cross(u, f));
  const rot = (v, a) => add(mul(v, Math.cos(a)), cross(u, v), Math.sin(a)); if (o.roll) { f = rot(f, o.roll * rad); l = rot(l, o.roll * rad); } const fs = o.tw ? rot(f, o.tw * rad) : f, ls = o.tw ? rot(l, o.tw * rad) : l;
  const hip = [hx, hy, 0], at = (q, d = 0, w = 0) => { const a = (o.arch || 0) * 4 * Math.max(0, q * (1 - q)); const up = q > .5; return add(add(add(hip, u, TO * q), up ? fs : f, d + a), up ? ls : l, w); };
  const su = o.su || 0, shR = add(at(.97, 0, 15), u, su), shL = add(at(.97, 0, -15), u, su), head = add(add(at(1.4, 3), l, (o.hn || 0) * 11), u, -(o.hn || 0) * 3);
  const hz = HZ[key] ? lerp(...HZ[key], Math.min(1, k)) : 16, z = o.z ?? (id === 'chinup' ? 15 : id === 'cgbench' ? 15 : hz), z2 = o.z2 ?? -z;
  let R = [Hx, Hy, z], Lh = [Hx, Hy, z2]; if (o.H2) Lh = [...o.H2, o.z2 ?? -z]; if (key === 'farmer') { R = [hx + 1, 80, 21]; Lh = [hx + 1, 80, -21]; }
  if (o.chest > .5) { R = at(.72, 11, -5); Lh = at(.66, 11, 5); } if (o.head > .5) { R = add(head, add(mul(l, 10), f, 2)); Lh = add(head, add(mul(l, -10), f, 2)); } if (o.bk) { R = at(1.02, -5, 25); Lh = at(1.02, -5, -25); }
  const fl = id === 'cgbench' ? .15 : FLARE[key] ?? Math.max(.06, Math.min(.9, (1 - (o.al ?? 1)) * 2.2)), sg = o.up > .5 ? 1 : -1;
  const arm = (s, h, side) => { const d = uni([h[0] - s[0], h[1] - s[1], 0]), q = sg < 0 ? [-d[1], d[0], 0] : [d[1], -d[0], 0]; return { a: s, ...ik(s, h, UA, FA, add(mul(q, 1 - fl), ls, side * fl)) }; };
  let aR, aL; if (key === 'walk') { const c = Math.cos(2 * Math.PI * ph) * 24; aR = fk(shR, -c - 4, -c + 26, UA, FA); aL = fk(shL, c - 4, c + 26, UA, FA); } else { aR = arm(shR, R, 1); aL = arm(shL, Lh, -1); }
  const zf = o.zf ?? FZ[key] ?? 8, leg = (h, a, side) => { const d = uni([a[0] - h[0], a[1] - h[1], 0]); const q = o.roll ? f : [d[1], -d[0], (key === 'abduct' ? zf / 30 : .14) * side]; return { a: h, ...ik(h, a, TH, SH, q) }; };
  const hj = z => o.tt ? [hx, hy, z] : at(0, 0, z), gR = leg(hj(7.5), [Fx, Fy, zf], 1), gL = leg(hj(-7.5), o.F2 ? [...o.F2, -zf] : [Fx, Fy, -zf], -1);
  // El pie sigue a la pantorrilla; solo se aplana si de verdad está apoyado.
  const foot = (G, main) => { const a = G.b, w = a[2] > 0 ? 1.2 : -1.2; if (o.roll) return add(a, add(mul(f, 9), u, -4)); if (gait) { const g = gait[main ? 0 : 1].g * rad; return add(a, [11 * Math.cos(g), 11 * Math.sin(g) + (key === 'climber' ? 0 : 1.5), w]); } if (o.toe) return [o.toe[0], o.toe[1], a[2]]; if (D.toes && main !== 0 || D.toes2 && !main) return add(a, [-1.5, 9, 0]);
    const d = uni(sub(a, G.j)); let n = add(G.p, d, -dot(G.p, d)); n = len(n) > .05 ? uni(n) : [1, 0, 0]; if (a[1] >= 133) { if (d[1] > .7) return add(a, [n[0] < -.2 ? -11 : 11, 2, w]); if (n[1] > 0) return add(a, d, 9.5); } return add(add(a, n, 10.5), d, 2); };
  return { e, key, ex, D, o, hip, u, f, l, fs, ls, at, shR, shL, head, aR, aL, gR, gL, foot, tR: foot(gR, 1), tL: foot(gL, 0), zf, hx, hy, s0: norm(D.s), one: key === 'dbrow' || key === 'cablelat' || key === 'sidebend' };
}
const LV = [[-.1, 9.5, 7], [.1, 10.5, 8], [.36, 9.8, 7], [.7, 14, 9], [.93, 15.5, 7.5], [1.09, 7, 5]];
export function frame(id, k, yaw = viewOf(id), trail = false, back = false) {
  const B = pose(id, k); if (!B) return ''; const { e, key, ex, D, o, at, u, f, l, aR, aL, gR, gL, s0 } = B, cy = Math.cos(yaw * rad), sy = Math.sin(yaw * rad);
  const pr = p => { const x = p[0] - 100, d = -x * sy + p[2] * cy; return [100 + x * cy + p[2] * sy, p[1] + d * PITCH, d - (p[1] - 90) * PITCH]; }, L = [], V = [-sy, -PITCH, cy], td = pr(at(.5))[2], gear = c => c === C.g || c === C.g2, BP = [...[-.1, .5, 1.1].flatMap(q => [at(q, 0, 12), at(q, 0, -12)]), B.head, gR.j, gR.b, gL.j, gL.b, aR.j, aR.b, aL.j, aL.b].map(pr), bb = [0, 1].flatMap(i => [Math.min(...BP.map(q => q[i])) - 3, Math.max(...BP.map(q => q[i])) + 3]), veil = (d, c, bias, q) => gear(c) && bias > -20 && d > td + 5 && Math.max(...q.map(v => v[0])) > bb[0] && Math.min(...q.map(v => v[0])) < bb[1] && Math.max(...q.map(v => v[1])) > bb[2] && Math.min(...q.map(v => v[1])) < bb[3] ? .25 : 1;
  const put = (d, s) => L.push([d, s]);
  const cap = (a, b, w, c, { bias = 0, edge = 1.3, x = '' } = {}) => { const A = pr(a), Z = pr(b), q = `x1="${r1(A[0])}" y1="${r1(A[1])}" x2="${r1(Z[0] + .01)}" y2="${r1(Z[1])}" stroke-linecap="round"`; const vo = veil((A[2] + Z[2]) / 2, c, bias, [A, Z]); put((A[2] + Z[2]) / 2 + bias, (vo < 1 ? '<g opacity=".3">' : '') + (edge ? `<line ${q} stroke="${C.e}" stroke-width="${w + edge * 2}"/>` : '') + `<line ${q} stroke="${c}" stroke-width="${w}" ${x}/>` + (vo < 1 ? '</g>' : '')); };
  const ball = (p, r, c, bias = 0, edge = 1.3) => { const q = pr(p); put(q[2] + bias, `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r}" fill="${c}" ${edge ? `stroke="${C.e}" stroke-width="${edge}"` : ''}/>`); };
  const solid = (pts, c, bias = 0, edge = .8, op = 1) => { const q = pts.map(pr); op = Math.min(op, veil(q.reduce((s, v) => s + v[2], 0) / q.length, c, bias, q)); const h = hull(q.map(v => [v[0], v[1]])); put(q.reduce((s, v) => s + v[2], 0) / q.length + bias, `<path d="M${h.map(v => r1(v[0]) + ' ' + r1(v[1])).join('L')}Z" fill="${c}" ${edge ? `stroke="${C.e}" stroke-width="${edge}" stroke-linejoin="round"` : ''}${op < 1 ? ` opacity="${op}"` : ''}/>`); };
  const slab = (a, b, w, hz, c = C.g, bias = 0, z = 0) => { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m * w / 2, ny = dx / m * w / 2; solid([a, b].flatMap(q => [1, -1].flatMap(s => [hz, -hz].map(h => [q[0] + nx * s, q[1] + ny * s, z + h]))), c, bias); };
  const post = (x, y0, y1, hz = 2.5, z = 0, w = 4, c = C.g2, bias = 0) => slab([x, y0], [x, y1], w, hz, c, bias, z);
  const disc = (c0, ax, r, th, c, bias = 0, op = 1) => { const a = uni(ax), m = uni(Math.abs(a[1]) < .9 ? cross(a, [0, 1, 0]) : cross(a, [1, 0, 0])), q = cross(a, m), pts = []; for (const s of [-th / 2, th / 2]) for (let i = 0; i < 18; i++) { const g = i * Math.PI / 9; pts.push(add(add(add(c0, a, s), m, r * Math.cos(g)), q, r * Math.sin(g))); } solid(pts, c, bias, .8, op); };
  const bell = (p, ax, r = 5.5, h = 8) => { const a = uni(ax); cap(add(p, a, -h), add(p, a, h), 3, C.g, { bias: .5, edge: 0 }); disc(add(p, a, h), a, r, 5, C.p, 1); disc(add(p, a, -h), a, r, 5, C.p, 1); };
  const rodz = (p, w, c = C.g, h = 30, bias = 0) => cap([p[0], p[1], -h], [p[0], p[1], h], w, c, { bias, edge: .8 });
  const barbell = (p, r = 13, h = 46) => { const pz = z => { const q = pr([p[0], p[1], z]); return q[2] > td + 5 && q[0] > bb[0] - r && q[0] < bb[1] + r && q[1] > bb[2] - r && q[1] < bb[3] + r ? .32 : 1; }; rodz(p, 3, C.g, h + 5, 1); disc([p[0], p[1], h], [0, 0, 1], r, 5, C.p, 2, pz(h)); disc([p[0], p[1], -h], [0, 0, 1], r, 5, C.p, 2, pz(-h)); };
  const col = m => e.m === m ? C.h : e.sec.includes(m) ? C.s : null;
  // cuerpo
  const torso = LV.map(([q, w, d]) => Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return pr(at(q, Math.cos(a) * d, Math.sin(a) * w)); })); let tp = '';
  for (let i = 0; i < LV.length - 1; i++) { const h = hull([...torso[i], ...torso[i + 1]].map(v => [v[0], v[1]])), q = 'M' + h.map(v => r1(v[0]) + ' ' + r1(v[1])).join('L') + 'Z'; tp += q; } put(td, `<path d="${tp}" fill="${C.b}" stroke="${C.e}" stroke-width="2.6" stroke-linejoin="round"/><path d="${tp}" fill="${C.b}" stroke="${C.b}" stroke-width=".7" stroke-linejoin="round"/>`);
  cap(at(1), mid(at(1), B.head, .7), 7.5, C.b, { edge: 0 }); ball(B.head, 9, C.b, .5); ball(add(B.head, f, 8.6), 2.3, C.b, 1, 0);
  const far = d => d < td - 7 ? C.f : C.b, flat = { edge: 0 };
  const arm = (A, s, side) => { const d = pr(A.j)[2], c = far(d); cap(s, A.j, 9, c); cap(A.j, A.b, 7.2, c); ball(A.b, 4, c, .3, 0); const on = (a, b, n, w, m, q0 = .18, q1 = .86) => { const cc = col(m); if (!cc) return; const A1 = add(mid(a, b, q0), n), B1 = add(mid(a, b, q1), n), vis = dot(n, V) > -1.4; cap(A1, B1, w, cc, { edge: 0, bias: vis ? 1.6 : -3 }); };
    if (B.one && side < 0) return; on(s, A.j, mul(A.p, -1.7), 6.6, 'biceps'); on(s, A.j, mul(A.p, 1.7), 6.6, 'triceps'); on(A.j, A.b, [0, 0, 0], 5.6, 'forearms', .08, .72); if (col('shoulders')) { const q = add(s, B.ls, side * 1.5), dd = Math.max(pr(q)[2], (pr(s)[2] + pr(A.j)[2]) / 2); const z0 = pr(add(mid(s, A.j, .12), e.pat === 'rear' ? mul(B.fs, -2) : [0, 0, 0])), z1 = pr(mid(s, A.j, .42)); put(dd + 1.5, `<line x1="${r1(z0[0])}" y1="${r1(z0[1])}" x2="${r1(z1[0] + .01)}" y2="${r1(z1[1])}" stroke="${col('shoulders')}" stroke-width="8.6" stroke-linecap="round"/>`); } };
  const solo = key === 'kickback' ? -1 : key === 'kneechest' || key === 'quadst' || key === 'hipflex' || key === 'calfwall' || key === 'split' || key === 'bulgarian' || key === 'stepup' ? 1 : 0;
  const leg = (G, h, toe, side) => { const c = far(pr(G.j)[2]); cap(h, G.j, 13, c); cap(G.j, G.b, 9.5, c); cap(G.b, toe, 6.5, c); if (solo && solo !== side) return; const on = (a, b, n, w, m, q0, q1) => { const cc = col(m); if (cc) { const vis = dot(n, V) > -2; cap(add(mid(a, b, q0), n), add(mid(a, b, q1), n), w, cc, { edge: 0, bias: vis ? 1.6 : -4 }); } }; on(h, G.j, mul(G.p, 2.4), 8.6, 'quads', .15, .86); on(h, G.j, mul(G.p, -2.4), 8.2, 'hams', .18, .86); on(G.j, G.b, mul(G.p, -1.5), 7.2, 'calves', .1, .6); };
  arm(aR, B.shR, 1); arm(aL, B.shL, -1); leg(gR, at(0, 0, 7.5), B.tR, 1); leg(gL, at(0, 0, -7.5), B.tL, -1);
  // Zonas del torso: se dibujan encima solo si esa cara mira hacia la cámara.
  const pt = (m, n, q0, d0, w0, q1, d1, w1, w) => { const c = col(m); if (!c) return; for (const s of [1, -1]) { const nn = n(s), vis = dot(nn, V); if (vis < (key === 'backext' || key === 'cobra' || key === 'climber' ? -.75 : m === 'back' ? .02 : -.16)) continue; const A = pr(at(q0, d0, w0 * s)), Z = pr(at(q1, d1, w1 * s)); put(td + .05, `<line x1="${r1(A[0])}" y1="${r1(A[1])}" x2="${r1(Z[0] + .01)}" y2="${r1(Z[1])}" stroke="${c}" stroke-width="${r1(w * Math.max(.5, Math.min(1, .45 + vis)))}" stroke-linecap="round"/>`); } };
  const nf = () => f, nfs = () => B.fs, nb = () => mul(B.fs, -1), nl = s => add(mul(l, s), f, .35);
  pt('chest', nfs, .8, 7, 4.8, .85, 6, 10.5, 10.5); pt('abs', nf, .1, 7, 3, .52, 6, 3, 5.6); pt('obliques', nl, .1, 2.5, 9.4, .52, 2.5, 9, 6); pt('back', nb, .36, -6, 4.2, .84, -7, 9, 10.5);
  if (key === 'abduct') for (const s of [1, -1]) { const z = pr(at(.04, 1, 11 * s)); put(td + 3, `<circle cx="${r1(z[0])}" cy="${r1(z[1])}" r="6.5" fill="${col('glutes')}"/>`); } else if (col('glutes')) for (const s of [1, -1]) if (!solo || solo === s) { const q = at(-.03, -5.5, 5.6 * s), n = add(mul(f, -1), l, s * .55); if (dot(n, V) > -.1) { const z = pr(q); put(Math.max(z[2], td - 2, pr(at(-.3, 0, 7.5 * s))[2]) + 2, `<circle cx="${r1(z[0])}" cy="${r1(z[1])}" r="7.8" fill="${col('glutes')}"/>`); } }
  // equipo
  const H = aR.b, H2 = aL.b, M = mid(H, H2), G = gR, S = [s0[0], s0[1]], sr = s0[2] * rad, Sf = [Math.cos(sr), Math.sin(sr)], Su = [Math.sin(sr), -Math.cos(sr)], g = GRIP[id]?.[0] || 'x';
  const axis = A => g === 'z' ? [0, 0, 1] : g === 'y' ? [0, 1, 0] : g === 'p' ? cross(uni(sub(A.b, A.j)), [0, 0, 1]) : key === 'reardelt' ? u : [1, 0, 0], grips = [...D.q, ...(ex ? [ex] : [])];
  const tower = (x, y, z = 0) => { post(x, -14, 146, 4, z, 7); disc([x, y, z], [0, 0, 1], 5, 3, C.g, 3); }, wire = (a, b, c = C.g, w = 1.5, x = '') => cap(a, b, w, c, { edge: 0, bias: 1, x });
  for (const it of grips) {
    const [n, a, b, c] = it.split(' '), x = +a, y = +b, z = +c;
    if (n === 'flat') { slab([x, z], [y, z], 6, 11, C.g, -30); for (const q of [x + 8, y - 8]) post(q, z + 3, 146, 9, 0, 4, C.g2, -34); }
    if (n === 'pad') { const q = d => [S[0] - Sf[0] * 13 + Su[0] * d, S[1] - Sf[1] * 13 + Su[1] * d]; slab(q(-2), q(50), 6, 10, C.g, key === 'hack' ? 0 : -4); post(q(0)[0], q(0)[1], 146, 3, 0, 4, C.g2, -12); }
    if (n === 'hackpad') { slab([64, 26], [118, 122], 6, 13, C.g, -4); post(60, 28, 146, 10, 0, 4, C.g2, -12); slab([44, 146], [150, 146], 4, 14, C.g2, -30); }
    if (n === 'seat') { slab([S[0] - 9, S[1] + 12], [S[0] + 21, S[1] + 12], 6, 11, C.g, -18); post(S[0] + 6, S[1] + 14, 146, 4, 0, 6, C.g2, -24); }
    if (n === 'box') slab([x, (z + 146) / 2], [y, (z + 146) / 2], 146 - z, 16, C.g, key === 'calfwall' ? 0 : -30);
    if (n === 'mat') slab([10, 147], [190, 147], 2, 20, C.g2, -99);
    if (n === 'topbar') { rodz([x, y], 4, C.g, 40, key === 'invrow' ? 0 : 1); for (const s of [40, -40]) post(x, y, 146, 2, s, 4, C.g2); }
    if (n === 'cable' || n === 'band') { const bd = n === 'band'; const off = { pulldown: 34, bandpull: 26, cablecrunch: 26 }[key]; if (off) { post(x + off, -14, 146, 4, 0, 7); cap([x, y - 1, 0], [x + off, y - 1, 0], 4, C.g2); disc([x, y, 0], [0, 0, 1], 4, 3, C.g, 3); } else if (bd) post(x, -14, 146, 3); else tower(x, y); if (grips.includes('grip')) wire([x, y, 0], M); else for (const q of [H, H2]) wire([x, y, 0], q, bd ? C.p : C.g, bd ? 2.6 : 1.5); }
    if (n === 'cablel') { tower(x, y, z); wire([x, y, z], H); ball(H, 4.3, C.p, 2, 0); }
    if (n === 'cablef') { tower(x, y); wire([x, y, 0], gL.b); }
    if (n === 'grip') { const w = Math.abs(H[2] - H2[2]) / 2 + (key === 'pulldown' ? 8 : 4); rodz(M, 4, C.p, w, 2); }
    if (n === 'rail') { post(x, y, 146, 2, 14); post(x, y, 146, 2, -14); rodz([x, y], 4, C.g, 16); }
    if (n === 'lever') { const v = isNaN(x) ? [62, 44] : [x, y]; for (const q of [H, H2]) { wire([v[0], v[1], q[2] * .8], q, C.g, 4); ball(q, 4.6, C.p, 2, 0); } rodz(v, 6, C.g2, 18); }
    if (n === 'stack') { slab([x - 12, 93], [x + 2, 93], 106, 10, C.g2, -20); }
    if (n === 'pbar') for (const s of [22, -22]) { cap([72, 86, s], [124, 86, s], 4.5, C.g, { edge: .8 }); for (const q of [78, 118]) post(q, 88, 146, 2, s, 4); }
    if (n === 'asis') { slab([G.j[0] - 15, G.j[1] + 9], [G.j[0] + 15, G.j[1] + 9], 5, 13, C.p, -6); post(150, 20, 146, 3); wire([G.j[0], G.j[1] + 9, 0], [150, G.j[1] + 9, 0], C.g2, 3); }
    if (n === 'kneepad') rodz([112, 88], 8, C.g, 16, 2);
    if (n === 'chestpad') { slab([S[0] + 15, S[1] - 40], [S[0] + 16, S[1] - 14], 7, 8, C.g, 0); post(S[0] + 17, S[1] - 12, 146, 3); }
    if (n === 'plate') slab([x, z], [y, z - 46], 5, 17, C.g, -6); if (n === 'fplate') { slab([x, 132], [y, z], 5, 15, C.g, -6); slab([x - 44, 134], [x + 4, 134], 5, 4, C.g2, -40); }
    if (n === 'sled') { const q = [G.b[0] + 5, G.b[1] - 4.5]; slab([q[0] - 11, q[1] - 12], [q[0] + 7, q[1] + 8], 5, 20, C.g, 0); cap([66, 142, 20], [172, 46, 20], 3.5, C.g2); cap([66, 142, -20], [172, 46, -20], 3.5, C.g2); for (const s of [26, -26]) disc([q[0] + 13, q[1] - 12, s], [0, 0, 1], 12, 5, C.p); }
    if (n === 'roller') { const v = [(gR.b[0] - x), (gR.b[1] - y)], m = Math.hypot(...v) || 1, s = z > 0 ? 1 : -1, q = [gR.b[0] + s * 6.5 * v[1] / m, gR.b[1] - s * 6.5 * v[0] / m]; rodz(q, 8, C.p, 14, 2); cap([x, y, 17], [q[0], q[1], 17], 3, C.g); cap([x, y, -17], [q[0], q[1], -17], 3, C.g); }
    if (n === 'hyper') { slab([90, 97], [107, 91], 9, 13, C.g, 0); post(100, 98, 146, 4); slab([52, 146], [118, 146], 3, 14, C.g2, -40); rodz([60, 122], 6, C.g, 14); }
    if (n === 'hipbar') barbell([B.hx + f[0] * 12, B.hy + f[1] * 12], 12);
    if (n === 'kneeload') { rodz([G.j[0] - 4, G.j[1] - 9], 8, C.g, 15, 2); cap([G.j[0] - 4, G.j[1] - 9, 0], [G.j[0] + 24, G.j[1] - 8, 0], 4, C.g); disc([G.j[0] + 24, G.j[1] - 8, 0], [0, 0, 1], 9, 6, C.p, 2); }
    if (n === 'preach') { slab([94, 74], [120, 100], 8, 16, C.g, -12); post(108, 92, 146, 4, 0, 5, C.g2, -14); }
    if (n === 'wheel') { disc(M, [0, 0, 1], 11, 5, C.p, -1); rodz(M, 3.5, C.g, 13, 0); }
    if (n === 'mill') { slab([48, 153.5], [160, 139], 5, 17, C.g, -99); for (const s of [21, -21]) { cap([158, 138, s], [158, 62, s], 3.2, C.g2); cap([140, 66, s], [158, 62, s], 3.6, C.g); } slab([154, 48], [160, 62], 5, 15, C.g); }
    if (n === 'bike') { disc([104, 123, 0], [0, 0, 1], 10, 4, C.g2); disc([150, 124, 0], [0, 0, 1], 18, 5, C.g); cap([104, 123, 0], [80, 90, 0], 4.5, C.g2); slab([68, 88], [92, 88], 5, 7, C.g, -4); cap([104, 123, 0], [138, 78, 0], 4.5, C.g2); rodz([135, 73], 4.5, C.g, 16); slab([60, 146], [170, 146], 3, 10, C.g2, -40); for (const q of [gR, gL]) cap([104, 123, q.b[2] * .6], [q.b[0], q.b[1] + 4, q.b[2]], 3, C.g2); }
    if (n === 'arms') { const t = [S[0] - 14, 4]; for (const q of [H, H2]) { cap([t[0], t[1], q[2] * .25], [lerp(t[0], q[0], .8), 8, q[2]], 3.5, C.g2); wire([lerp(t[0], q[0], .8), 8, q[2]], [q[0], q[1] - 6, q[2]], C.g, 3); cap([q[0], q[1] - 7, q[2]], [q[0], q[1] + 7, q[2]], 5, C.p, { bias: 1 }); } post(t[0] - 4, -2, 146, 4, 0, 5, C.g2, -14); }
    if (n === 'fcable') for (const [q, s] of [[H, 1], [H2, -1]]) { tower(88, y, x * s); wire([88, y, x * s], q); ball(q, 4.3, C.p, 2, 0); }
    if (n === 'kpads') for (const [q, s] of [[gR, 1], [gL, -1]]) { const v = add(q.j, [2, 0, 10 * s]); cap(add(v, [-9, 0, 0]), add(v, [7, 2, 0]), 7, C.p, { bias: 1 }); }
    if (n === 'smith' || n === 'smithb') { const X0 = n === 'smith' ? H[0] : at(1, -8)[0]; for (const s of [38, -38]) post(X0, -14, 146, 2, s, 3.5); }
    if (n === 'bar') barbell([M[0], M[1]], x || 13, x === 11 || key === 'curl' ? 36 : 46); if (n === 'smith') barbell([M[0], M[1]], 12); if (n === 'bbar' || n === 'smithb') { const q = at(1.02, -9); barbell(q, 14); }
    if (n === 'db' || n === 'dbv') { if (key === 'goblet') bell(add(M, [3, 3, 0]), [0, 1, 0], 6.5, 8); else { bell(H, axis(aR)); if (!B.one) bell(H2, axis(aL)); } } if (n === 'db1') bell(H, [1, 0, 0]);
    if (n === 'kb') { const kb = (p, A) => { const d = uni(sub(A.b, A.j)); ball(add(p, d, 11), 8, C.p, 1, 1); cap(add(p, d, 2), add(p, d, 6), 7, C.p, { edge: 0 }); }; if (key === 'swing') kb(M, aR); else { kb(H, aR); kb(H2, aL); } }
    if (n === 'wdb') for (const q of [H, H2]) { const w = add(q, [9 * Math.cos(o.wr * rad), 9 * Math.sin(o.wr * rad), 0]); cap(q, w, 6, C.b, { edge: 0 }); bell(w, [0, 0, 1], 5, 7); }
  }
  L.sort((a, b) => a[0] - b[0]); return L.map(q => q[1]).join('') + (trail ? arrow(id, pr, back) : '');
}
// Recorrido: lo que más se mueve entre el inicio y el final.
const cyclic = e => ['s', 'min'].includes(e.unit) && e.pat !== 'stretch' || e.pat === 'cond' && e.id !== 'burpee', paths = {};
function track(id) {
  if (paths[id]) return paths[id]; const N = 10, q = Array.from({ length: N + 1 }, (_, i) => pose(id, i / N)), e = X[id]; if (!q[0] || id === 'burpee' || e.pat !== 'stretch' && cyclic(e) && e.id !== 'sideplank') return paths[id] = [];
  const g = { hR: b => b.aR.b, hL: b => b.aL.b, fR: b => b.gR.b, fL: b => b.gL.b, hip: b => add(b.hip, b.f, 12), head: b => b.head }, d = {}; for (const k in g) d[k] = Math.max(...q.map(b => len(sub(g[k](b), g[k](q[0])))));
  const key = q[0].key, hands = Math.max(d.hR, d.hL), feet = Math.max(d.fR, d.fL), body = ['squat', 'goblet', 'bwsquat', 'hack', 'split', 'bulgarian', 'hipthrust', 'bridge', 'stepup', 'calfst', 'sideplank', 'hipflex', 'calfwall', 'dips', 'benchdip'].includes(key); let w;
  if (body) w = ['hip']; else if (['crunch', 'cablecrunch', 'backext', 'superman', 'cobra', 'neck', 'pullup', 'invrow', 'pushup', 'incpush', 'kneepush', 'child', 'catcow'].includes(key)) w = ['head']; else if (['deadbug', 'birddog'].includes(key)) w = ['hL', 'fL']; else if (feet > hands) w = [d.fR > 8 && 'fR', d.fL > 8 && 'fL']; else w = [d.hR > 8 && 'hR', d.hL > 8 && 'hL']; if (key === 'calfseat') w = ['hip']; if (key === 'shrug') w = ['hR', 'hL'];
  return paths[id] = w.filter(Boolean).filter(k => d[k] > 5).map(k => q.map(b => g[k](b)));
}
function arrow(id, pr, back) { return track(id).map(t => { const q = (back ? [...t].reverse() : t).map(pr), a = q[q.length - 1]; let i = q.length - 2; while (i > 0 && Math.hypot(a[0] - q[i][0], a[1] - q[i][1]) < 5) i--; const L = Math.hypot(a[0] - q[i][0], a[1] - q[i][1]); let m = 0; q.forEach((v, j) => { if (j) m += Math.hypot(v[0] - q[j - 1][0], v[1] - q[j - 1][1]); }); if (m < 6 || L < 1) return ''; const g = Math.atan2(a[1] - q[i][1], a[0] - q[i][0]), h = s => `${r1(a[0] - 8 * Math.cos(g + s))} ${r1(a[1] - 8 * Math.sin(g + s))}`, d = 'M' + q.map(v => r1(v[0]) + ' ' + r1(v[1])).join('L'); return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}M${h(.55)}L${r1(a[0])} ${r1(a[1])}L${h(-.55)}" stroke="${C.e}" stroke-width="4.4" opacity=".75"/><path d="${d}" stroke="var(--trail)" stroke-width="2.4" stroke-dasharray="1 5"/><path d="M${h(.55)}L${r1(a[0])} ${r1(a[1])}L${h(-.55)}" stroke="var(--trail)" stroke-width="2.8"/></g>`; }).join(''); }
export function viewOf(id) { const e = X[id], k = e.demo.split(':')[0]; return YAW[k] ?? (['back', 'glutes', 'hams', 'calves'].includes(e.m) ? 34 : e.m === 'triceps' ? 24 : -38); }
export const gripOf = id => GRIP[id]?.[1] || '';
const VB = '12 -22 176 184';
export const demoStatic = (id, k = 1, cls = '', trail = false) => X[id].custom ? pic(id) : `<svg class="demo ${cls}" viewBox="${VB}" aria-hidden="true">${frame(id, k, viewOf(id), trail)}</svg>`;
export const demoLive = (id, cls = '') => X[id].custom ? pic(id) : `<svg class="demo ${cls}" viewBox="${VB}" role="img" aria-label="Demostración animada: ${esc(X[id].es)}" data-demo="${id}" data-yaw="${viewOf(id)}">${frame(id, 0, viewOf(id), true)}</svg>`;
/** Visor completo: gira con el dedo y trae vistas fijas. */
export const demoStage = id => X[id].custom ? `<div class="stage">${pic(id)}</div>` : `<div class="stage rot">${demoLive(id)}<button class="ib" data-a="demoPlay" aria-label="Pausar demostración">${icon('pause')}</button><div class="vw" role="group" aria-label="Ángulo de la demostración">${[['3/4', viewOf(id)], ['Lado', 0], ['Frente', -90], ['Atrás', 90]].map(([l, y], i) => `<button class="${i ? '' : 'on'}" data-a="demoView" data-y="${y}">${l}</button>`).join('')}</div></div><div class="lgm"><span><i class="a"></i>${MUSCLES[X[id].m]}<small>principal</small></span>${X[id].sec.length ? `<span><i class="b"></i>${X[id].sec.map(m => MUSCLES[m]).join(', ')}<small>también trabaja</small></span>` : ''}</div><p class="note rotn">Desliza el dedo sobre la figura para girarla. La flecha marca hacia dónde va el movimiento.</p>`;
export const hasDemo = id => X[id].custom || !!P[X[id].demo.split(':')[0]];

// Un solo bucle anima las demostraciones visibles; se detiene cuando no hay ninguna.
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
let raf = 0, last = 0; const calm = matchMedia('(prefers-reduced-motion: reduce)');
const phase = (e, now) => { const key = e.demo.split(':')[0]; if (LOOP.has(key)) return now % (key === 'walk' ? 1250 : key === 'bike' ? 1100 : key === 'climber' ? 1300 : 1500) / (key === 'walk' ? 625 : key === 'bike' ? 550 : key === 'climber' ? 650 : 750); if (key === 'burpee') { const t = now % 5600 / 5600; return t < .85 ? t / .85 : 1 + (t - .85) / .15; } const cyc = cyclic(e), T = e.pat === 'stretch' ? 6500 : cyc ? 2600 : 3800, t = now % T / T; return cyc ? .5 - .5 * Math.cos(t * 2 * Math.PI) : t < .1 ? 0 : t < .42 ? ease((t - .1) / .32) : t < .54 ? 1 : t < .95 ? 1 - ease((t - .54) / .41) : 0; };
const draw = (el, k) => { if (el._k != null && Math.abs(k - el._k) > .002) el._b = k < el._k; else if (k >= 1) el._b = true; else if (k <= 0) el._b = false; el._k = k; const y = +el.dataset.yaw, g = el._y; let v = y; if (g != null && Math.abs(y - g) > .5) v = el._y = g + (y - g) * .25; else el._y = y; el.innerHTML = frame(el.dataset.demo, k, v, true, !!el._b); };
function tick(now) {
  raf = 0; const els = document.querySelectorAll('svg[data-demo]'); if (!els.length || document.hidden) return;
  if (now - last > 32) { last = now; for (const el of els) if (!el.hasAttribute('data-paused')) draw(el, phase(X[el.dataset.demo], now)); else if (el._y != null && Math.abs(el._y - el.dataset.yaw) > .5) draw(el, el._k ?? 0); }
  raf = requestAnimationFrame(tick);
}
export const startDemos = () => { if (calm.matches) { document.querySelectorAll('svg[data-demo]').forEach(el => { el._y = null; draw(el, 1); }); return; } if (!raf) raf = requestAnimationFrame(tick); };
document.addEventListener?.('visibilitychange', () => { if (!document.hidden) startDemos(); });
// Girar con el dedo
let drag = null;
document.addEventListener?.('pointerdown', e => { const el = e.target.closest?.('.rot svg[data-demo]'); if (el) drag = { el, x: e.clientX, y: +el.dataset.yaw, id: e.pointerId }; });
document.addEventListener?.('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x; if (Math.abs(dx) < 4 && !drag.on) return; drag.on = 1; const y = drag.y + dx * .7; drag.el.dataset.yaw = y; drag.el._y = y; if (drag.el.hasAttribute('data-paused') || calm.matches) draw(drag.el, drag.el._k ?? (calm.matches ? 1 : 0)); drag.el.parentNode.querySelectorAll('.vw .on').forEach(b => b.classList.remove('on')); });
for (const t of ['pointerup', 'pointercancel']) document.addEventListener?.(t, () => drag = null);
