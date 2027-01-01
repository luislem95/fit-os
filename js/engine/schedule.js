// Calendario: plan semanal + cambios puntuales. Los movimientos nunca alteran el historial.
import { S, saveKV, logChange } from '../core/store.js';
import { ymd, dow, addDays, weekStart, fdate } from '../core/util.js';
export const routine = id => S.routines.find(r => r.id === id);
export function schedule(d) {
  const done = S.sessions.filter(s => ymd(s.start) === d), today = ymd(); let rid = null, moved = false;
  if (d in S.overrides) { rid = S.overrides[d]; moved = true; } else if (S.plan && d >= ymd(S.plan.startedAt)) rid = S.plan.days[dow(d)] || null;
  const r = rid ? routine(rid) : null; return { r, rid, moved, done, state: done.length ? 'done' : r ? (d < today ? 'missed' : 'plan') : 'rest' };
}
export function nextWorkout(from = ymd(), incl = true) { for (let i = incl ? 0 : 1; i < 21; i++) { const d = addDays(from, i), s = schedule(d); if (s.r && !s.done.length) return { d, ...s }; } return null; }
export function move(from, to) { const a = schedule(from), b = schedule(to); S.overrides[from] = to >= ymd() && b.rid && !b.done.length ? b.rid : null; S.overrides[to] = a.rid; logChange(`${a.r?.name || 'Entrenamiento'} pasó del ${fdate(from)} al ${fdate(to)}`); return saveKV('overrides'); }
export function setDay(d, rid) { S.overrides[d] = rid; logChange(rid ? `${routine(rid)?.name} asignado al ${fdate(d)}` : `Descanso el ${fdate(d)}`); return saveKV('overrides'); }
export function recover(d) { for (let i = 0; i < 7; i++) { const t = addDays(ymd(), i), s = schedule(t); if (!s.r && !s.done.length) { move(d, t); return t; } } return null; }
// Retoma hoy: corre los entrenamientos de la semana a los días que quedan.
export function reflow() { const t = ymd(), end = addDays(weekStart(), 6), q = []; for (let d = weekStart(); d <= end; d = addDays(d, 1)) { const s = schedule(d); if (s.r && !s.done.length) q.push(s.rid); } const free = []; for (let d = t; d <= end; d = addDays(d, 1)) if (!schedule(d).done.length) free.push(d); const k = Math.min(q.length, free.length); const step = k > 1 ? (free.length - 1) / (k - 1) : 1; const use = new Map(); q.slice(0, k).forEach((r, i) => use.set(free[Math.floor(i * step)], r)); free.forEach(d => S.overrides[d] = use.get(d) || null); for (let d = weekStart(); d < t; d = addDays(d, 1)) if (!schedule(d).done.length) S.overrides[d] = null; logChange(`Semana reorganizada: ${k} entrenamientos desde hoy`); saveKV('overrides'); return k; }
