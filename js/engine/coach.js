// Test físico, chequeo diario, retos, carrera y resumen semanal.
import { S, W, U, saveKV, save, habit, logChange, weightNow } from '../core/store.js';
import { X } from '../data/exercises.js';
import { FLOWS } from '../data/stretches.js';
import { MUSCLES } from '../data/options.js';
import * as R from './routine.js';
import { sesVol, sesSets, inRange, exHistory, e1rm, good } from './stats.js';
import { energy } from './nutrition.js';
import { waterGoal } from './balance.js';
import { ymd, addDays, weekStart, sum, avg, n, daysBetween, plural, clamp, clock } from '../core/util.js';

// ---------- Test físico
export const TESTS = { pushups: ['Flexiones seguidas', 'reps', 'pushup', 'Sin límite de tiempo. Para cuando pierdas la línea del cuerpo.'], squats: ['Sentadillas en 60 segundos', 'reps', 'bwsquat', 'Cuenta solo las que bajes con control.'], plank: ['Plancha', 's', 'plank', 'Para cuando la cadera se hunda.'], km: ['Caminar 1 km', 'min', 'walk', 'A paso rápido, sin correr. Usa una distancia que conozcas o una app de mapas.'] };
export const lastTest = () => S.tests[S.tests.length - 1];
export const testDue = () => { const t = lastTest(); return S.sessions.length > 0 && (!t || daysBetween(t.date, ymd()) >= 28); };
export const planRoutines = () => Object.values(S.plan?.days || {}).map(id => S.routines.find(r => r.id === id)).filter(Boolean);
// Cambios que el test propone. Se muestran antes de aplicarlos.
export function testPlan(t) {
  const p = structuredClone(S.profile), before = R.level(), out = { prof: {}, ex: [], lvl: null };
  for (const k of ['pushups', 'squats', 'plank']) if (t[k] != null) out.prof[k] = t[k];
  const recent = S.sessions.filter(s => Date.now() - s.start < 56 * 864e5).length; if (recent >= 12) { out.prof.gap = 'none'; out.prof.active = 'y'; out.prof.gymexp = 'y'; if (p.level === 'adv' && before === 0) out.prof.level = 'int'; }
  const after = R.level({ ...p, ...out.prof }); if (after !== before) out.lvl = [before, after];
  const old = S.profile; S.profile = { ...p, ...out.prof };
  planRoutines().forEach(r => r.ex.forEach((x, i) => { const e = X[x.id], fit = e.unit === 's' ? t.plank && ['core', 'obl'].includes(e.pat) : e.unit === 'reps' && !e.load && (/push/.test(e.id) && t.pushups != null || e.pat === 'squat' && t.squats != null); if (!fit) return; const q = R.prescribe(e, r.focus, S.plan.stage, after, x.sets); if (q.lo !== x.lo || q.hi !== x.hi) out.ex.push({ r: r.id, i, id: x.id, from: [x.lo, x.hi], to: [q.lo, q.hi] }); }));
  S.profile = old; return out;
}
export async function applyTest(pl) { Object.assign(S.profile, pl.prof); await saveKV('profile'); for (const c of pl.ex) { const r = S.routines.find(x => x.id === c.r); if (!r?.ex[c.i] || r.ex[c.i].id !== c.id) continue; [r.ex[c.i].lo, r.ex[c.i].hi] = c.to; R.finalize(r); await save('routines', r); } logChange('Plan ajustado con tu test físico'); }

// ---------- Chequeo diario
export const CK = { e: ['Energía', { 1: 'Baja', 2: 'Normal', 3: 'Alta' }], p: ['Cuerpo', { 3: 'Sin molestias', 2: 'Algo adolorido', 1: 'Muy adolorido', 0: 'Dolor de lesión' }], s: ['Estrés', { 3: 'Bajo', 2: 'Medio', 1: 'Alto' }], ill: ['¿Fiebre o enfermo?', { 0: 'No', 1: 'Sí' }] };
export function readiness(c) {
  if (+c.ill) return { k: 'rest', t: 'Hoy descansa', d: 'Con fiebre o enfermedad, entrenar retrasa la recuperación. Hidrátate y vuelve cuando lleves un día completo sin fiebre.' };
  if (+c.p === 0) return { k: 'rest', t: 'No entrenes con dolor de lesión', d: 'Descansa la zona. Si el dolor es fuerte, hay hinchazón o no mejora en unos días, consulta a un profesional.' };
  const sl = c.h >= 7 ? 3 : c.h >= 5.5 ? 2 : 1, v = sl + +c.e + +c.p + +c.s;
  return v >= 8 ? { k: 'go', t: v >= 11 ? 'Día para dar todo' : 'Listo para entrenar', d: v >= 11 ? 'Buen descanso y energía. Si las series salen limpias, intenta superar una marca.' : 'Haz tu rutina como está.' } : v >= 6 ? { k: 'light', t: 'Entrena suave', d: 'Tu cuerpo pide menos: un poco menos de peso y de series mantiene el hábito sin cargarte.' } : { k: 'rest', t: 'Mejor descansa', d: 'Juntaste poco sueño, cansancio o estrés. Una caminata corta o estirar es suficiente hoy.' };
}

// ---------- Retos y logros
const soda = d => (habit(d).slips?.soda || 0) > 0 || S.meals.some(m => m.date === d && m.foodId === 'soda');
const daysFrom = (a, f) => { let c = 0; for (let d = a; d <= ymd(); d = addDays(d, 1)) if (f(d)) c++; return c; };
const walked = d => (habit(d).cardio || 0) >= 15 || (habit(d).steps || 0) >= 7000;
const protein = d => { const e = energy(); return e && sum(S.meals.filter(m => m.date === d).map(m => m.p)) >= e.p * .9; };
export const CH = {
  soda: { t: '7 días sin gaseosa', d: 'Cuenta los días completos sin gaseosa registrada. Si tomas una, empieza de nuevo.', goal: 7, u: 'días', f: a => { let last = null; for (let d = a; d <= ymd(); d = addDays(d, 1)) if (soda(d)) last = d; return last ? Math.max(0, daysBetween(last, ymd()) - 1) : daysBetween(a, ymd()); } },
  water: { t: 'Agua 5 días', d: 'Llega a tu meta de agua en 5 días distintos.', goal: 5, u: 'días', f: a => daysFrom(a, d => (habit(d).water || 0) >= waterGoal(d).total) },
  walk: { t: 'Caminar 10 días', d: '15 minutos de cardio o 7,000 pasos registrados.', goal: 10, u: 'días', f: a => daysFrom(a, walked) },
  sleep: { t: 'Dormir bien 7 noches', d: 'Siete noches de 7 horas o más.', goal: 7, u: 'noches', f: a => daysFrom(a, d => (habit(d).sleep || 0) >= 7) },
  protein: { t: 'Proteína 5 días', d: 'Llega al 90 % de tu meta de proteína.', goal: 5, u: 'días', f: a => daysFrom(a, protein) },
  weeks: { t: '4 semanas cumplidas', d: 'Completa los días de tu plan en 4 semanas.', goal: 4, u: 'semanas', f: a => { let c = 0; for (let w = weekStart(a); w <= ymd(); w = addDays(w, 7)) if (new Set(inRange(w, addDays(w, 6)).filter(s => ymd(s.start) >= a).map(s => ymd(s.start))).size >= Math.max(1, S.profile.days.length)) c++; return c; } },
  mob: { t: 'Movilidad 6 días', d: 'Haz una sesión de estiramiento o movilidad en 6 días.', goal: 6, u: 'días', f: a => daysFrom(a, d => (habit(d).stretch || 0) + (habit(d).mobility || 0) >= 3) },
};
const best = id => Math.max(0, ...exHistory(id).map(h => h.best));
export const progress = id => { const on = S.challenges.on[id]; if (!on) return null; if (id.startsWith('x:')) { const c = S.challenges.custom.find(c => c.id === id); return c ? { v: Math.min(c.kg, best(c.ex)), goal: c.kg, custom: c } : null; } const c = CH[id]; return c ? { v: Math.min(c.goal, c.f(on)), goal: c.goal } : null; };
export const ACH = [['s1', 'Primera sesión', () => S.sessions.length >= 1], ['s10', '10 sesiones', () => S.sessions.length >= 10], ['s25', '25 sesiones', () => S.sessions.length >= 25], ['s50', '50 sesiones', () => S.sessions.length >= 50], ['s100', '100 sesiones', () => S.sessions.length >= 100], ['pr', 'Primer récord', () => S.sessions.some(s => s.prs?.length)], ['t10', '10 toneladas levantadas', () => sum(S.sessions.map(sesVol)) >= 1e4], ['t100', '100 toneladas levantadas', () => sum(S.sessions.map(sesVol)) >= 1e5], ['test', 'Primer test físico', () => S.tests.length >= 1], ['imp', 'Mejoraste en un test', () => S.tests.length > 1 && ['pushups', 'squats', 'plank'].some(k => S.tests.at(-1)[k] > S.tests[0][k])], ['run', 'Primera sesión de carrera', () => S.run.done.length >= 1], ['run30', '30 minutos corriendo', () => S.run.done.some(d => d.w === 10)]];
/** Marca lo recién conseguido y devuelve los nombres. */
export function checkGoals() {
  const c = S.challenges, out = []; for (const id of Object.keys(c.on)) { const p = progress(id); if (p && p.v >= p.goal) { const nm = p.custom ? `${X[p.custom.ex].es}: ${W(p.goal)}` : CH[id].t; out.push('Reto cumplido: ' + nm); c.done[id + '@' + ymd()] = { t: nm, d: ymd() }; delete c.on[id]; if (p.custom) c.custom = c.custom.filter(x => x.id !== id); } }
  for (const [id, t, f] of ACH) if (!c.done[id] && f()) { c.done[id] = { t, d: ymd() }; out.push('Logro: ' + t); } if (out.length) saveKV('challenges'); return out;
}

// ---------- Carrera: 10 semanas, 3 días por semana. [repeticiones, trote s, caminata s]
export const RUN = [[8, 45, 90], [8, 60, 90], [6, 90, 90], [6, 120, 90], [5, 180, 90], [4, 300, 120], [3, 480, 120], [2, 720, 120], [1, 1500, 0], [1, 1800, 0]];
export const cantRun = () => { const p = S.profile; return p.run === 'n' || p.injuries?.some(i => ['knee', 'ankle', 'hip'].includes(i)) || p.cond?.some(c => ['heart', 'preg'].includes(c)); };
export function runSteps(w, soft) { const [k, a, b] = RUN[w - 1], s = [{ n: 'Calentamiento', c: 'Camina a paso cómodo', sec: 300, k: 'w' }]; for (let i = 0; i < k; i++) { s.push({ n: soft ? 'Camina rápido' : 'Trota', c: `Tramo ${i + 1} de ${k}. ${soft ? 'Paso ligero.' : 'Ritmo en el que puedas hablar.'}`, sec: a, k: 'r' }); if (b && i < k - 1) s.push({ n: 'Camina', c: 'Recupera la respiración', sec: b, k: 'w' }); } s.push({ n: 'Enfriamiento', c: 'Camina suave y respira', sec: 300, k: 'w' }); return s; }
export const flowSteps = f => f.s.split(' ').flatMap(q => { const [id, t] = q.split(':'), e = X[id], b = { n: e.es, c: e.cue || e.move[0] + '.', sec: +t, id, k: 'x' }; return e.sides ? [{ ...b, n: e.es + ', izquierda' }, { ...b, n: e.es + ', derecha' }] : [b]; });
export const stepsMin = s => Math.max(1, Math.round(sum(s.map(x => x.sec)) / 60));

// ---------- Resumen semanal
export function weekly(w) {
  const end = addDays(w, 6), t = ymd(), days = Array.from({ length: 7 }, (_, i) => addDays(w, i)).filter(d => d <= t), ss = inRange(w, end), ps = inRange(addDays(w, -7), addDays(w, -1)), goal = S.profile.days.length || 0, done = new Set(ss.map(s => ymd(s.start))).size, cur = end >= t, e = energy();
  const hv = k => days.map(d => habit(d)[k]).filter(v => v > 0), sl = hv('sleep'), wd = days.filter(d => (habit(d).water || 0) >= waterGoal(d).total).length, fd = days.filter(d => S.meals.some(m => m.date === d)), pr = fd.length ? avg(fd.map(d => sum(S.meals.filter(m => m.date === d).map(m => m.p)))) : null, sd = sum(days.map(d => habit(d).slips?.soda || 0)), vol = sum(ss.map(sesVol)), pv = sum(ps.map(sesVol)), prs = ss.flatMap(s => s.prs || []), wg = S.metrics.filter(m => m.weight && m.date <= end), a = wg.filter(m => m.date < w).at(-1), b = wg.at(-1), dw = a && b && b.date >= w ? b.weight - a.weight : null, cardio = sum(hv('cardio')), mob = sum(hv('stretch')) + sum(hv('mobility'));
  const ok = [], bad = [], foc = [];
  if (goal && done >= goal) ok.push(`Cumpliste tus ${plural(goal, 'día', 'días')} de entrenamiento`); else if (done) ok.push(`Entrenaste ${plural(done, 'día', 'días')}`); if (prs.length) ok.push(`${plural(prs.length, 'récord personal', 'récords personales')}: ${[...new Set(prs.map(p => X[p.id].es.toLowerCase()))].slice(0, 3).join(', ')}`); if (pv && vol > pv * 1.03) ok.push(`Levantaste ${n((vol / pv - 1) * 100, 0)} % más que la semana anterior`); if (sl.length >= 3 && avg(sl) >= 7) ok.push(`Dormiste ${n(avg(sl))} h en promedio`); if (wd >= 4) ok.push(`Llegaste a tu agua ${wd} días`); if (cardio >= 60) ok.push(`${cardio} minutos de cardio`); if (mob >= 15) ok.push(`${mob} minutos de estiramiento o movilidad`);
  if (goal && done < goal && !cur) bad.push(`Quedaron ${plural(goal - done, 'entrenamiento', 'entrenamientos')} sin hacer`); if (sl.length >= 3 && avg(sl) < 7) bad.push(`Dormiste ${n(avg(sl))} h en promedio`); if (sd >= 4) bad.push(`Registraste ${sd} gaseosas`); if (e && fd.length >= 3 && pr < e.p * .75) bad.push(`Comiste ${n(pr, 0)} g de proteína al día, de ${e.p}`); if (days.length >= 5 && hv('water').length >= 3 && wd < 3) bad.push(`Llegaste a tu agua solo ${plural(wd, 'día', 'días')}`);
  if (sl.length >= 3 && avg(sl) < 7) foc.push(['Dormir media hora más', 'Es lo que más mueve tu recuperación ahora.']); if (goal && done < goal * .6 && !cur) foc.push(['Asegurar dos entrenamientos', 'Apártalos en tu calendario, aunque sean de 20 minutos.']); if (sd >= 4) foc.push(['Una gaseosa menos por día', 'Cámbiala por agua mineral con limón.']); if (e && fd.length >= 3 && pr < e.p * .75) foc.push(['Proteína en el desayuno', 'Huevo, cuajada o frijoles te acercan a la meta.']); if (!fd.length) foc.push(['Registrar lo que comes 3 días', 'Con eso puedo comparar tu proteína y calorías.']); if (!sl.length) foc.push(['Hacer el chequeo diario', 'Con tu sueño y energía el plan se ajusta mejor.']); if (!foc.length) foc.push(['Mantener el ritmo', 'Repite lo que funcionó y busca una repetición más.']);
  return { w, end, cur, ss, done, goal, min: Math.round(sum(ss.map(s => s.dur)) / 60), sets: sum(ss.map(sesSets)), vol, pv, prs, sl: sl.length ? avg(sl) : null, wd, pr, dw, cardio, mob, ok, bad, foc: foc.slice(0, 2) };
}
