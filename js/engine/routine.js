// Motor de rutinas. Decide distribución, ejercicios, volumen, cargas y duración a partir del perfil.
import { S, U, weightNow } from '../core/store.js';
import { EX, X, available, alternatives } from '../data/exercises.js';
import { MUSCLES, MK, GOALS } from '../data/options.js';
import { muscleSets, nextLoad, recovery } from './stats.js';
import { uid, clamp, sum } from '../core/util.js';

const LV = { beg: 0, int: 1, adv: 2 };
export const longGap = p => ['m6', 'm12', 'more', 'never'].includes(p.gap);
// Nivel real: una pausa larga o pocas repeticiones bajan el punto de partida aunque te consideres avanzado.
export function level(p = S.profile) {
  let l = LV[p.level] ?? 0; if (['m12', 'more', 'never'].includes(p.gap)) l = 0; else if (p.gap === 'm6') l = Math.min(l, 1) - (l ? 1 : 0);
  if (l > 0 && p.pushups != null && p.pushups < (p.sex === 'f' ? 3 : 8)) l--; if (p.gymexp === 'n') l = 0; return clamp(l, 0, 2);
}
export const STAGES = [{ k: .65, rir: 4, t: 'Adaptación', d: 'Poco volumen y mucha técnica' }, { k: .82, rir: 3, t: 'Construcción', d: 'Más series, esfuerzo moderado' }, { k: 1, rir: 2, t: 'Progresión', d: 'Volumen completo' }];
export const startStage = p => longGap(p) || p.active === 'n' && p.gap !== 'none' ? 0 : p.gap === 'm3' ? 1 : p.cond?.length ? 1 : 2;
export function capacity(p = S.profile) { // cuánto volumen tolera hoy
  let k = STAGES[S.plan?.stage ?? startStage(p)].k;
  if (p.stress === 'high') k -= .1; if (p.sleepQ === 'bad') k -= .1; if (p.jobAct === 'high' || ['build', 'physical'].includes(p.job)) k -= .08; if (p.age >= 60) k -= .1; if (p.cond?.length) k -= .1;
  return clamp(k, .5, 1);
}
export const focusOf = (p = S.profile) => { if (p.focus && p.focus !== 'auto') return p.focus; for (const g of p.goals) if (GOALS[g]?.[2]) return GOALS[g][2]; return 'hyper'; };
export const prio = (m, p = S.profile) => { if (p.muscles[m]) return p.muscles[m]; const spec = p.goals.filter(g => ['abs', 'arms', 'chest', 'back', 'legs', 'glutes'].includes(g)); return spec.some(g => GOALS[g][1].includes(m)) ? 'sec' : 'norm'; };
const BIG = ['chest', 'back', 'quads', 'hams', 'glutes', 'shoulders'], SMALL = { biceps: [6, 9, 13], triceps: [6, 9, 13], calves: [3, 6, 9], abs: [3, 6, 8], forearms: [1.5, 3, 5], obliques: [1.5, 3, 5] };
// Series semanales objetivo y límite por músculo (contando el trabajo indirecto como media serie).
export function targets(p = S.profile) { const l = level(p), c = capacity(p), o = {}; for (const m of MK) { const b = (BIG.includes(m) ? [9, 13, 17] : SMALL[m])[l], k = { pri: 1.35, sec: 1.12, norm: 1, mant: .6, off: 0 }[prio(m, p)]; o[m] = { min: Math.round(b * k * c * .75), goal: Math.round(b * k * c), max: Math.round([14, 20, 25][l] * (c * .4 + .6)) }; } return o; }

// Tipos de día: lista de huecos [músculo, patrones] en orden deportivo.
const T = {
  push: ['Empuje', 'red', [['chest', 'hpush ipush'], ['shoulders', 'vpush'], ['chest', 'ipush hpush'], ['shoulders', 'lat'], ['triceps', 'tri'], ['chest', 'fly'], ['triceps', 'trioh']]],
  pull: ['Tirón', 'blue', [['back', 'vpull'], ['back', 'hpull'], ['shoulders', 'rear'], ['biceps', 'bi'], ['back', 'hpull pullo'], ['biceps', 'bi'], ['forearms', 'fore']]],
  legs: ['Pierna', 'yellow', [['quads', 'squat'], ['hams', 'hinge'], ['quads', 'lunge ext'], ['hams', 'legcurl'], ['glutes', 'bridge gluteiso'], ['calves', 'calf'], ['abs', 'core']]],
  legs2: ['Pierna y glúteo', 'yellow', [['glutes', 'bridge'], ['quads', 'lunge squat'], ['hams', 'legcurl hinge'], ['quads', 'ext squat'], ['glutes', 'gluteiso lunge'], ['calves', 'calf'], ['obliques', 'obl']]],
  upper: ['Torso', 'green', [['chest', 'hpush ipush'], ['back', 'hpull'], ['shoulders', 'vpush'], ['back', 'vpull'], ['biceps', 'bi'], ['triceps', 'tri trioh'], ['shoulders', 'lat rear']]],
  upper2: ['Torso, énfasis espalda', 'green', [['back', 'vpull'], ['chest', 'ipush hpush'], ['back', 'hpull'], ['shoulders', 'lat'], ['triceps', 'trioh tri'], ['biceps', 'bi'], ['chest', 'fly']]],
  lower: ['Pierna y core', 'yellow', [['quads', 'squat'], ['hams', 'hinge'], ['quads', 'ext lunge'], ['hams', 'legcurl'], ['calves', 'calf'], ['abs', 'core'], ['glutes', 'gluteiso bridge']]],
  lower2: ['Pierna, énfasis cadena posterior', 'yellow', [['hams', 'hinge'], ['quads', 'lunge squat'], ['glutes', 'bridge gluteiso'], ['hams', 'legcurl'], ['obliques', 'obl'], ['calves', 'calf'], ['abs', 'core']]],
  fbA: ['Cuerpo completo A', 'green', [['quads', 'squat'], ['chest', 'hpush'], ['back', 'hpull'], ['hams', 'hinge legcurl'], ['shoulders', 'lat'], ['abs', 'core'], ['biceps', 'bi']]],
  fbB: ['Cuerpo completo B', 'blue', [['hams', 'hinge'], ['back', 'vpull'], ['shoulders', 'vpush'], ['quads', 'lunge ext'], ['triceps', 'tri'], ['calves', 'calf'], ['obliques', 'obl']]],
  fbC: ['Cuerpo completo C', 'red', [['glutes', 'bridge'], ['chest', 'ipush hpush'], ['back', 'hpull vpull'], ['quads', 'squat lunge'], ['shoulders', 'rear lat'], ['biceps', 'bi'], ['abs', 'core']]],
  chesttri: ['Pecho y tríceps', 'red', [['chest', 'hpush'], ['chest', 'ipush'], ['chest', 'fly'], ['triceps', 'tri'], ['triceps', 'trioh'], ['chest', 'hpush'], ['abs', 'core']]],
  backbi: ['Espalda y bíceps', 'blue', [['back', 'vpull'], ['back', 'hpull'], ['back', 'hpull pullo'], ['biceps', 'bi'], ['biceps', 'bi'], ['shoulders', 'rear'], ['forearms', 'fore']]],
  shoulder: ['Hombros y abdomen', 'green', [['shoulders', 'vpush'], ['shoulders', 'lat'], ['shoulders', 'rear'], ['abs', 'core'], ['obliques', 'obl'], ['back', 'shrug'], ['shoulders', 'lat']]],
  arms: ['Brazos', 'red', [['biceps', 'bi'], ['triceps', 'tri'], ['biceps', 'bi'], ['triceps', 'trioh'], ['forearms', 'fore'], ['abs', 'core'], ['shoulders', 'lat']]],
  cond: ['Cardio y core', 'white', [['calves', 'cardio'], ['abs', 'core'], ['obliques', 'obl'], ['abs', 'core'], ['back', 'hinge2']]],
};
export const dayName = k => T[k][0]; export const TYPES = T;
export function layout(split, n, lv) {
  const s = split === 'auto' || split === 'custom' ? null : split;
  const FB = [[], ['fbA'], ['fbA', 'fbB'], ['fbA', 'fbB', 'fbC'], ['fbA', 'fbB', 'cond', 'fbC'], ['fbA', 'cond', 'fbB', 'cond', 'fbC'], ['fbA', 'cond', 'fbB', 'cond', 'fbC', 'cond'], ['fbA', 'cond', 'fbB', 'cond', 'fbC', 'cond', 'cond']];
  const UL = [[], ['fbA'], ['upper', 'lower'], ['upper', 'lower', 'upper2'], ['upper', 'lower', 'upper2', 'lower2'], ['upper', 'lower', 'cond', 'upper2', 'lower2'], ['upper', 'lower', 'cond', 'upper2', 'lower2', 'cond'], ['upper', 'lower', 'cond', 'upper2', 'lower2', 'cond', 'cond']];
  const PPL = [[], ['fbA'], ['fbA', 'fbB'], ['push', 'pull', 'legs'], ['push', 'pull', 'legs', 'upper'], ['push', 'pull', 'legs', 'upper2', 'lower2'], ['push', 'pull', 'legs', 'push', 'pull', 'legs2'], ['push', 'pull', 'legs', 'cond', 'push', 'pull', 'legs2']];
  const BRO = [[], ['fbA'], ['fbA', 'fbB'], ['chesttri', 'legs', 'backbi'], ['chesttri', 'backbi', 'legs', 'shoulder'], ['chesttri', 'backbi', 'legs', 'shoulder', 'arms'], ['chesttri', 'backbi', 'legs', 'shoulder', 'arms', 'legs2'], ['chesttri', 'backbi', 'legs', 'shoulder', 'arms', 'legs2', 'cond']];
  if (s) return { fullbody: FB, ul: UL, tp: UL, ppl: PPL, bro: BRO }[s][n];
  return n <= 2 ? FB[n] : n === 3 ? (lv ? PPL[3] : FB[3]) : n === 4 ? UL[4] : lv ? PPL[n] : UL[n];
}
export const splitWhy = (n, lv) => n <= 2 ? 'Con pocos días, el cuerpo completo estimula cada músculo más de una vez por semana.' : n === 3 ? (lv ? 'Tres días y experiencia: empuje, tirón y pierna permiten más trabajo por músculo.' : 'Tres días de cuerpo completo repiten los movimientos básicos y aceleran el aprendizaje.') : n === 4 ? 'Torso y pierna dos veces por semana equilibran volumen y descanso.' : lv ? 'Empuje, tirón y pierna con días extra reparten el volumen sin saturar.' : 'Torso y pierna con días suaves de cardio y core: entrenas más días sin sobrecargarte.';

const REPS = { hyper: { c: [8, 12, 105], i: [10, 15, 75] }, strength: { c: [4, 6, 180], i: [8, 12, 90] }, endurance: { c: [15, 20, 60], i: [15, 20, 45] }, fatloss: { c: [10, 15, 75], i: [12, 15, 60] }, functional: { c: [10, 15, 60], i: [12, 15, 45] } };
export function prescribe(e, focus, stage, lv, sets) {
  let [lo, hi, rest] = (REPS[focus] || REPS.hyper)[e.comp ? 'c' : 'i']; if (focus === 'strength' && (!lv || stage < 2)) { if (e.comp) [lo, hi, rest] = [6, 8, 150]; }
  if (stage === 0 && lo < 10) { lo = 10; hi = 12; } if (['core', 'obl', 'calf', 'hinge2'].includes(e.pat)) { lo = 10; hi = 15; rest = 45; } if (e.unit === 's') { const pk = S.profile.plank, b = pk && ['core', 'obl'].includes(e.pat) ? clamp(Math.round(pk * .6 / 5) * 5, 10, 90) : [20, 30, 45][lv]; lo = b; hi = b + 15; rest = 45; } if (e.unit === 'min') { const p = S.profile, b = p.walk && p.walk < 15 ? 8 : [15, 20, 25][lv]; lo = b; hi = b + 5; rest = 60; sets = 1; }
  if (e.unit === 'reps' && !e.load) { // sin carga: parte de lo que hoy puedes hacer
    const p = S.profile, m = /push/.test(e.id) ? (p.pushups == null ? null : p.pushups * (e.id === 'pushup' ? 1 : 1.5)) : e.pat === 'squat' ? p.squats : null;
    if (m != null) { lo = clamp(Math.round(m * .6), 5, 25); hi = lo + 5; } else if (e.cat === 'band') { lo = 12; hi = 18; } else if (e.pat === 'vpull' || e.id === 'dips') { lo = [3, 5, 6][lv]; hi = lo + 4; } else if (lo < 10) { lo = 10; hi = 15; }
  }
  return { id: e.id, sets, lo, hi, rest, rir: e.unit === 'reps' ? STAGES[stage].rir - (stage === 2 && !e.comp ? 1 : 0) : null, kg: startKg(e, lv, lo, hi), note: '' };
}
// Peso de la barra: por ejercicio, general o el estándar.
export const barKg = id => S.settings.bars?.[id] ?? (['curl', 'revcurl', 'skull', 'preacher'].includes(id) ? U.fromW(U.w() === 'lb' ? 20 : 10) : S.settings.bar ?? U.fromW(U.w() === 'lb' ? 45 : 20));
export function startKg(e, lv = level(), lo = 8, hi = 12) {
  const eq = S.profile.equip; if (e.eq.some(g => g[0] === 'band') && !e.eq.some(g => g[0] !== 'band' && available({ eq: [g] }, eq, S.profile.noMachines))) return 0;
  if (e.custom) return nextLoad(e.id, lo, hi, e.kg0).kg || 0;
  if (!e.load) return nextLoad(e.id, lo, hi, 0).kg || 0; const p = S.profile, bw = Math.min(weightNow() || (p.sex === 'f' ? 62 : 74), 110), up = !['quads', 'hams', 'glutes', 'calves'].includes(e.m);
  let k = bw * e.load * [1, 1.35, 1.75][lv] * (p.sex === 'f' ? (up ? .6 : .78) : p.sex === 'x' ? .8 : 1) * (longGap(p) ? .8 : 1) * (p.age >= 55 ? .85 : 1) * (hi <= 8 ? 1.15 : hi >= 18 ? .8 : 1);
  if (e.cat === 'barbell' && !['curl', 'revcurl', 'skull'].includes(e.id)) k = Math.max(k, barKg(e.id)); const st = U.w() === 'kg' ? (e.cat === 'dumbbell' ? 1 : 2.5) : (e.cat === 'dumbbell' ? 2.5 : 5);
  return nextLoad(e.id, lo, hi, Math.max(U.fromW(st), U.round(k, st))).kg;
}
const SAFE = e => { const p = S.profile, i = p.injuries || []; return !e.stress.some(s => i.includes(s)); };
export const suits = e => available(e, S.profile.equip, S.profile.noMachines) && SAFE(e) && prio(e.m) !== 'off';
const KN = { bench: ['bench', 'dbbench'], squat: ['squat', 'goblet'], dead: ['deadlift', 'rdl'], pull: ['pullup', 'chinup'], row: ['barrow', 'dbrow', 'cablerow'], ohp: ['ohp', 'dbohp'], curl: ['curl', 'dbcurl'] };
function pick(slot, ctx) {
  const [m, pats] = slot, ps = pats.split(' '), p = S.profile, known = (p.known || []).flatMap(k => KN[k] || []);
  let c = EX.filter(e => e.m === m && e.auto !== false && suits(e) && !ctx.day.has(e.id)), q = c.filter(e => ps.includes(e.pat)); if (!q.length) q = c.filter(e => e.pat !== 'cardio' && e.pat !== 'cond'); if (!q.length) return null;
  const sc = e => { let s = ps.length - ps.indexOf(e.pat); if (e.lvl > ctx.lv + 1) s -= 9; if (ctx.stage === 0 && e.lvl > 1) s -= 5; else if (e.lvl > 2 && ctx.lv < 2) s -= 3; if (ctx.used.has(e.id)) s -= e.comp ? 2.6 : 3.5; if (known.includes(e.id)) s += 1.5;
    if (!ctx.lv && ['machine', 'cable', 'dumbbell'].includes(e.cat)) s += 1.6; if (ctx.lv && e.cat === 'barbell') s += 1.4; if (ctx.focus === 'strength' && e.cat === 'barbell') s += 2; if (ctx.focus === 'functional') s += e.cat === 'body' || e.cat === 'other' ? 2 : e.cat === 'machine' ? -2 : 0;
    if (e.cat === 'band' || e.cat === 'body' && e.pat !== 'core' && ctx.focus !== 'functional') s -= p.equip.includes('gym') ? 3 : 0; if (e.id === 'treadmill' && !p.equip.includes('gym') && !p.equip.includes('cardio')) s -= 9; if (p.injuries?.includes('knee') && e.id === 'bike') s += 5; return s + ctx.rnd() * 1.5; };
  return q.map(e => [e, sc(e)]).sort((a, b) => b[1] - a[1])[0][0];
}
const work = e => e.unit === 'min' ? 60 : 3.6;
export const estMin = r => Math.round((r.ex.length ? 5 : 0) + sum(r.ex.map(x => { const e = X[x.id], each = ['lunge', 'gluteiso'].includes(e.pat) && e.id !== 'abduct' || ['dbrow', 'cablelat', 'woodchop', 'sidebend', 'sideplank', 'birddog'].includes(e.id) ? 1.7 : 1, t = e.unit === 's' ? x.hi : (x.lo + x.hi) / 2 * work(e); return x.sets * t * each + (x.sets - 1) * x.rest + (r.restEx || 90); })) / 60);
export const dayMuscles = r => { const v = muscleSets(r.ex.map(x => [x.id, x.sets])); return MK.filter(m => r.ex.some(x => X[x.id]?.m === m && X[x.id].pat !== 'cardio')).sort((a, b) => v[b] - v[a]); };
export function warmup(r) {
  const ms = dayMuscles(r), lower = ms.some(m => ['quads', 'hams', 'glutes'].includes(m)), upper = ms.some(m => ['chest', 'back', 'shoulders'].includes(m)), f = r.ex.find(x => X[x.id].comp && x.kg > 0), w = ['3 a 5 min de caminata o bicicleta suave'];
  if (lower) w.push('Balanceo de piernas, 10 por lado', 'Sentadillas sin peso, 2 × 10'); if (upper) w.push('Círculos de brazos y hombros, 15 por dirección', 'Rotaciones de tronco en cuatro apoyos, 8 por lado'); if (f) w.push(`${X[f.id].es}: 1 serie de 12 con la mitad del peso`); if (w.length === 1) w.push('Movilidad de cadera y columna, 2 min'); return w;
}
const GOALTX = { hyper: 'Hipertrofia', strength: 'Fuerza', endurance: 'Resistencia', fatloss: 'Pérdida de grasa', functional: 'Funcional' };
export function finalize(r) { r.muscles = dayMuscles(r); r.warm = warmup(r); r.est = estMin(r); return r; }
export function build(type, ctx) {
  const [name, color, slots] = T[type], p = S.profile, off = m => prio(m) === 'off'; const minutes = p.minutes || 60;
  let sl = slots.filter(s => !off(s[0])).map((s, i) => [s, i + (i > 1 && prio(s[0]) === 'pri' ? -2.5 : 0) + (prio(s[0]) === 'mant' ? 1.5 : 0)]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
  const maxEx = Math.min([5, 6, 7][ctx.lv], ctx.stage === 0 ? 5 : 7), base = ctx.stage === 0 ? 2 : 3; const r = { id: uid(), name, type, color, goal: GOALTX[ctx.focus], focus: ctx.focus, restEx: 90, ex: [], fav: false, createdAt: Date.now() }; ctx.day = new Set();
  for (const s of sl) { if (r.ex.length >= maxEx) break; const e = pick(s, ctx); if (!e) continue; const x = prescribe(e, ctx.focus, ctx.stage, ctx.lv, base); r.ex.push(x); if (estMin(r) > minutes + 3 && r.ex.length > 2) { r.ex.pop(); break; } ctx.day.add(e.id); ctx.used.add(e.id); }
  if (ctx.focus === 'fatloss' && type !== 'cond' && estMin(r) + 12 <= minutes && !(p.cond || []).includes('heart')) { const c = X[available(X.treadmill, p.equip) && SAFE(X.treadmill) ? 'treadmill' : 'walk']; const x = prescribe(c, ctx.focus, ctx.stage, ctx.lv, 1); x.lo = Math.min(10, x.lo); x.hi = x.lo + 5; r.ex.push(x); }
  // compuestos antes que aislados, core y cardio al final
  const o = e => e.pat === 'cardio' ? 9 : ['core', 'obl'].includes(e.pat) ? 5 : e.comp ? 0 : 2; r.ex = r.ex.map((x, i) => [x, type === 'cond' ? i : o(X[x.id]) * 10 + i]).sort((a, b) => a[1] - b[1]).map(a => a[0]); return finalize(r);
}
const ctxNew = () => { const p = S.profile, stage = S.plan?.stage ?? startStage(p); return { lv: level(p), stage, focus: focusOf(p), used: new Set(), rnd: Math.random }; };
// Ajusta series hasta acercarse al objetivo semanal sin pasar los límites ni el tiempo disponible.
export function balance(rs) {
  const t = targets(), mins = S.profile.minutes || 60; const vol = () => muscleSets(rs.flatMap(r => r.ex.map(x => [x.id, x.sets]))); const stage = S.plan?.stage ?? startStage(S.profile), cap = stage === 0 ? 3 : level() === 2 ? 5 : 4;
  for (let i = 0; i < 80; i++) { const v = vol(); const m = MK.filter(m => v[m] < t[m].goal - .5 && t[m].goal).sort((a, b) => v[a] / t[a].goal - v[b] / t[b].goal); let ok = false; for (const k of m) { const c = rs.flatMap(r => r.ex.filter(x => X[x.id].m === k && x.sets < cap && X[x.id].unit !== 'min').map(x => [r, x])).filter(([r, x]) => { x.sets++; const f = estMin(r) <= mins + 2; const o = muscleSets([[x.id, 1]]); const over = MK.some(q => o[q] && v[q] + o[q] > t[q].max); x.sets--; return f && !over; }).sort((a, b) => a[1].sets - b[1].sets)[0]; if (c) { c[1].sets++; ok = true; break; } } if (!ok) break; }
  for (let i = 0; i < 40; i++) { const v = vol(), k = MK.find(m => t[m].max && v[m] > t[m].max); if (!k) break; const x = rs.flatMap(r => r.ex).filter(x => (X[x.id].m === k || X[x.id].sec.includes(k)) && x.sets > 2).sort((a, b) => b.sets - a.sets)[0]; if (!x) break; x.sets--; }
  rs.forEach(finalize); return rs;
}
export function generateWeek() {
  const p = S.profile, days = [...p.days].sort((a, b) => a - b), ctx = ctxNew(), lay = layout(p.split, days.length, ctx.lv); const custom = p.split === 'custom' ? p.customDays || {} : {};
  const rs = days.map((d, i) => build(T[custom[d]] ? custom[d] : lay[i], ctx)); const seen = {}; rs.forEach(r => { seen[r.name] = (seen[r.name] || 0) + 1; if (seen[r.name] > 1) r.name += ' ' + 'ABCD'[seen[r.name] - 1]; });
  balance(rs); return { days: Object.fromEntries(days.map((d, i) => [d, rs[i].id])), routines: rs, stage: ctx.stage, focus: ctx.focus, split: p.split };
}
export function generateDay(type) { const ctx = ctxNew(); const r = build(type, ctx); return balanceDay(r); }
function balanceDay(r) { const mins = S.profile.minutes || 60, cap = (S.plan?.stage ?? startStage(S.profile)) === 0 ? 3 : 4; for (let go = 1; go;) { go = 0; for (const x of r.ex) if (x.sets < cap && X[x.id].unit !== 'min') { x.sets++; if (estMin(r) > mins) { x.sets--; } else go = 1; } } return finalize(r); }
export function swapEx(r, i, id) { const old = r.ex[i], e = X[id], same = X[old.id]; const n = prescribe(e, r.focus || focusOf(), S.plan?.stage ?? 2, level(), old.sets); if (same.unit === e.unit) { n.lo = old.lo; n.hi = old.hi; n.rest = old.rest; n.kg = startKg(e, level(), n.lo, n.hi); } r.ex[i] = n; return finalize(r); }
export function regenEx(r, i) { const a = alternatives(r.ex[i].id, S.profile.equip, S.profile.noMachines, level() + 1).filter(e => SAFE(e) && !r.ex.some(x => x.id === e.id)); if (!a.length) return null; const e = a[Math.floor(Math.random() * Math.min(4, a.length))]; swapEx(r, i, e.id); return e; }
export const subs = (id, inUse = []) => alternatives(id, S.profile.equip, S.profile.noMachines, level() + 1).filter(e => SAFE(e) && !inUse.includes(e.id));
// Versión corta: conserva lo que más aporta (compuestos y prioritarios) y recorta accesorios.
export function compress(r, mins) {
  const c = structuredClone(r); c.id = 'short-' + r.id; c.baseId = r.id; const v = x => { const e = X[x.id]; return (e.comp ? 6 : 0) + ({ pri: 3, sec: 1.5, mant: -1 }[prio(e.m)] || 0) - (['core', 'obl', 'cardio', 'calf', 'fore'].includes(e.pat) ? 2 : 0); };
  c.restEx = 60; for (let i = 0; i < 40 && estMin(c) > mins; i++) { const s = c.ex.filter(x => X[x.id].unit !== 'min' && x.sets > 2 && !X[x.id].comp)[0]; if (s) { s.sets--; continue; } const rest = c.ex.filter(x => x.rest > (X[x.id].comp ? 75 : 45)); if (rest.length) { rest.forEach(x => x.rest = X[x.id].comp ? 75 : 45); continue; } if (c.ex.length > 2) { const w = [...c.ex].sort((a, b) => v(a) - v(b))[0]; c.ex.splice(c.ex.indexOf(w), 1); continue; } const t = c.ex.find(x => x.sets > 2); if (t) t.sets--; else break; }
  return finalize(c);
}
// Versión ligera para días con poca recuperación.
export function lighten(r, all) { const c = structuredClone(r); c.id = 'light-' + r.id; c.baseId = r.id; const rec = recovery().m; c.ex.forEach(x => { if ((all || rec[X[x.id].m] < 55) && x.sets > 1) { x.sets = Math.max(1, Math.ceil(x.sets * .6)); if (x.kg) x.kg = U.round(x.kg * .85, X[x.id].cat === 'dumbbell' ? 1 : undefined); if (x.rir != null) x.rir = Math.min(5, x.rir + 1); } }); return finalize(c); }
export const isTired = r => { const rec = recovery().m; return r.muscles.slice(0, 3).filter(m => rec[m] < 50); };
export const muscleNames = ms => ms.map(m => MUSCLES[m]).join(', ');
