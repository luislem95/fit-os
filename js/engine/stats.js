// Estadísticas derivadas del historial: volumen, récords, recuperación, racha.
import { S, weightNow, U } from '../core/store.js';
import { X } from '../data/exercises.js';
import { MK } from '../data/options.js';
import { ymd, sum, addDays, weekStart, DAY, clamp, daysBetween } from '../core/util.js';

export const e1rm = (kg, r) => r > 0 ? kg * (1 + Math.min(r, 15) / 30) : 0;
export const good = e => e.sets.filter(s => s.r > 0);
export const setVol = (e, s) => X[e.id]?.unit === 'reps' ? s.r * s.kg * (['dumbbell'].includes(X[e.id].cat) && !['goblet', 'dbrow', 'sidebend'].includes(e.id) ? 2 : 1) : 0;
export const sesVol = s => sum(s.ex.flatMap(e => good(e).map(x => setVol(e, x))));
export const sesSets = s => sum(s.ex.map(e => good(e).length));
export const sesReps = s => sum(s.ex.filter(e => X[e.id]?.unit === 'reps').flatMap(e => good(e).map(x => x.r)));
// series efectivas por músculo: directas = 1, indirectas = 0.5
export function muscleSets(list) { const o = Object.fromEntries(MK.map(m => [m, 0])); for (const [id, n] of list) { const e = X[id]; if (!e || e.pat === 'cardio') continue; o[e.m] += n; e.sec.forEach(m => o[m] += n * .5); } return o; }
export const sesMuscles = s => muscleSets(s.ex.map(e => [e.id, good(e).length]));
export const inRange = (a, b) => S.sessions.filter(s => { const d = ymd(s.start); return d >= a && d <= b; });
export const weekSessions = (w = weekStart()) => inRange(w, addDays(w, 6));
export const musclesIn = l => { const o = Object.fromEntries(MK.map(m => [m, 0])); l.forEach(s => Object.entries(sesMuscles(s)).forEach(([m, v]) => o[m] += v)); return o; };

export function exHistory(id, before = Infinity) { return S.sessions.filter(s => s.start < before && s.ex.some(e => e.id === id && good(e).length)).map(s => { const sets = s.ex.filter(e => e.id === id).flatMap(good); return { s, date: ymd(s.start), sets, best: Math.max(...sets.map(x => x.kg)), reps: Math.max(...sets.map(x => x.r)), rm: Math.max(...sets.map(x => e1rm(x.kg, x.r))) }; }); }
export function records(before = Infinity) {
  const o = {};
  for (const s of S.sessions) { if (s.start >= before) continue; for (const e of s.ex) for (const x of good(e)) { const r = o[e.id] ??= { id: e.id, kg: 0, reps: 0, rm: 0 }; if (x.kg > r.kg) Object.assign(r, { kg: x.kg, kgR: x.r, kgD: s.start }); if (x.r > r.reps) Object.assign(r, { reps: x.r, repsK: x.kg, repsD: s.start }); const m = e1rm(x.kg, x.r); if (m > r.rm) Object.assign(r, { rm: m, rmD: s.start }); } }
  return o;
}
// Récord solo si ya existía una marca anterior que superar.
export function newPRs(ses) { const old = records(ses.start), out = []; for (const e of ses.ex) { const g = good(e), o = old[e.id]; if (!g.length || !o || out.some(p => p.id === e.id)) continue; const kg = Math.max(...g.map(x => x.kg)), rm = Math.max(...g.map(x => e1rm(x.kg, x.r))), r = Math.max(...g.map(x => x.r)); if (kg > o.kg + .01) out.push({ id: e.id, t: 'kg', v: kg, p: o.kg }); else if (rm > o.rm + .3) out.push({ id: e.id, t: 'rm', v: rm, p: o.rm }); else if (o.kg === 0 && r > o.reps) out.push({ id: e.id, t: 'reps', v: r, p: o.reps }); } return out; }
export const kcal = (sec, focus) => Math.round((({ strength: 4, hyper: 4.8, endurance: 5.5, fatloss: 5.8, functional: 6 })[focus] || 4.8) * (weightNow() || 70) * sec / 3600);

// Racha en semanas cumplidas: no castiga los días de descanso.
export function streak() {
  const goal = Math.max(1, Math.min(S.profile.days.length || 3, 7)), need = Math.max(1, Math.ceil(goal * .6)); let w = weekStart(), n = 0;
  const cnt = w => new Set(weekSessions(w).map(s => ymd(s.start))).size;
  if (cnt(w) >= need) n++; for (w = addDays(w, -7); cnt(w) >= need; w = addDays(w, -7)) n++; return n;
}
export const lastSession = () => S.sessions[S.sessions.length - 1];
export const idleDays = () => { const l = lastSession(); return l ? daysBetween(ymd(l.start), ymd()) : null; };

// Recuperación por músculo (0-100): fatiga por series que decae con ~36 h de constante; el mal sueño y el estrés la alargan.
export function recovery(now = Date.now()) {
  const p = S.profile, h = [0, 1, 2].map(i => S.habits.find(x => x.id === addDays(ymd(now), -i))?.sleep).filter(x => x > 0), sl = h.length ? sum(h) / h.length : ({ bad: 6, ok: 7, good: 8 })[p.sleepQ] || 7.5;
  const tau = 34 * (sl < 6 ? 1.3 : sl < 7 ? 1.12 : 1) * (p.stress === 'high' ? 1.12 : 1) * (p.age > 50 ? 1.12 : 1), f = Object.fromEntries(MK.map(m => [m, 0]));
  for (const s of S.sessions) { const hrs = (now - (s.end || s.start)) / 36e5; if (hrs > 168 || hrs < 0) continue; for (const [m, v] of Object.entries(sesMuscles(s))) f[m] += v * 10 * Math.exp(-hrs / tau); }
  const o = {}; MK.forEach(m => o[m] = Math.round(clamp(100 - f[m], 0, 100))); return { m: o, sleep: sl, all: Math.round(sum(Object.values(o)) / MK.length * .8 + clamp(sl / 8, 0, 1) * 20) };
}
export const recLabel = v => v >= 80 ? 'Listo' : v >= 55 ? 'Recuperándose' : 'Fatigado';

// Doble progresión: primero repeticiones, luego peso.
export function nextLoad(id, lo, hi, fallback) {
  const h = exHistory(id); if (!h.length) return { kg: fallback, why: null }; const l = h[h.length - 1], e = X[id], top = l.best, work = l.sets.filter(s => s.kg >= top * .95), st = ['legs', 1].includes(e.pat) || ['squat', 'hinge', 'bridge'].includes(e.pat) ? U.fromW(U.step() * 2) : U.fromW(e.cat === 'dumbbell' && U.w() === 'kg' ? 2 : U.step());
  if (!top || e.unit !== 'reps') return { kg: top, why: null, last: l };
  if (daysBetween(l.date, ymd()) > 21) return { kg: U.round(top * .85), why: 'Llevas más de 3 semanas sin este ejercicio: baja un poco y retoma.', last: l, dir: -1 };
  if (work.length >= 2 && work.every(s => s.r >= hi && !s.fail)) return { kg: U.round(Math.max(top + st, top * 1.02), U.w() === 'kg' ? (e.cat === 'dumbbell' ? 1 : 2.5) : 2.5), why: `Completaste todas las series con ${hi} repeticiones. Toca subir.`, last: l, dir: 1 };
  const p = h[h.length - 2]; const bad = x => x && x.best >= top * .98 && x.sets.filter(s => s.r < lo || s.fail).length >= 2;
  if (bad(l) && bad(p)) return { kg: U.round(top * .9), why: 'Dos sesiones por debajo del rango: baja 10 % y recupera la técnica.', last: l, dir: -1 };
  return { kg: top, why: `Mantén el peso y busca llegar a ${hi} repeticiones.`, last: l, dir: 0 };
}
