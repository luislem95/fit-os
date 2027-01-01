// Estado en memoria con escritura inmediata a IndexedDB.
import * as db from './db.js';
import { ymd, uid, n } from './util.js';
import { track } from '../services/sync.js';

const DEF = {
  profile: { units: 'metric', goals: [], equip: ['gym'], days: [], muscles: {}, injuries: [], minutes: 60, split: 'auto', focus: 'auto', step: 0, done: false },
  settings: { theme: 'auto', waterAuto: true, bar: null, bars: {}, home: null, rest: 90, autoRest: true, sound: true, vibrate: true, wake: true, notify: false, remind: { workout: true, weigh: true, water: false, time: '18:00' }, targets: { water: 2000, sleep: 8, steps: 8000, cardio: 20, stretch: 10, mobility: 10 }, lastBackup: null, backupEvery: 14 },
  plan: null, overrides: {}, recs: {}, log: [], active: null, mealPlan: null, tests: [], testDraft: null, recipes: [], customEx: [], challenges: { on: {}, custom: [], done: {} }, run: { w: 1, s: 0, done: [] }, player: null,
};
export const S = { ...structuredClone(DEF), routines: [], sessions: [], metrics: [], foods: [], meals: [], habits: [] };
let onError = () => {}; export const setErrorHandler = f => onError = f;
const guard = p => p.catch(e => { console.error(e); onError(e); });

export async function load() {
  await db.open();
  for (const s of db.STORES) { if (s === 'kv' || s === 'photos') continue; S[s] = await db.all(s); }
  for (const { id, v } of await db.all('kv')) S[id] = v && !Array.isArray(v) && DEF[id] ? { ...DEF[id], ...v } : v;
  S.settings.targets = { ...DEF.settings.targets, ...S.settings.targets }; S.settings.remind = { ...DEF.settings.remind, ...S.settings.remind };
  S.sessions.sort((a, b) => a.start - b.start); S.metrics.sort((a, b) => a.date < b.date ? -1 : 1);
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
}
export const saveKV = (...keys) => Promise.all(keys.map(k => { track('kv', k); return guard(db.put('kv', { id: k, v: S[k] })); }));
export function save(store, obj) {
  obj.id ??= uid(); obj.updatedAt = Date.now();
  const i = S[store].findIndex(x => x.id === obj.id); if (i < 0) S[store].push(obj); else S[store][i] = obj;
  if (store === 'sessions') S.sessions.sort((a, b) => a.start - b.start);
  if (store === 'metrics') S.metrics.sort((a, b) => a.date < b.date ? -1 : 1);
  track(store, obj.id); return guard(db.put(store, obj)).then(() => obj);
}
export function remove(store, id) { S[store] = S[store].filter(x => x.id !== id); track(store, id, true); return guard(db.del(store, id)); }
export const photos = { all: () => db.all('photos'), put: p => db.put('photos', p), del: id => db.del('photos', id) };
export const isPersistent = () => db.persistent;

export const habit = (d = ymd()) => S.habits.find(h => h.id === d) || { id: d };
export const setHabit = (d, patch) => save('habits', { ...habit(d), ...patch });
export const logChange = text => { S.log.push({ date: ymd(), text }); S.log = S.log.slice(-300); saveKV('log'); };
export const lastMetric = k => { for (let i = S.metrics.length - 1; i >= 0; i--) if (S.metrics[i][k] != null) return S.metrics[i][k]; return S.profile[k] ?? null; };
export const weightNow = () => lastMetric('weight');

// Unidades: internamente siempre kg y cm.
export const imp = () => S.profile.units === 'imperial';
export const U = {
  w: () => imp() ? 'lb' : 'kg', l: () => imp() ? 'in' : 'cm',
  toW: kg => imp() ? kg * 2.20462 : +kg, fromW: v => imp() ? v / 2.20462 : +v,
  toL: cm => imp() ? cm / 2.54 : +cm, fromL: v => imp() ? v * 2.54 : +v,
  step: () => imp() ? 5 : 2.5,
  // redondeo a un peso que exista en el gimnasio
  round: (kg, st) => { const s = st || U.step(); return U.fromW(Math.round(U.toW(kg) / s) * s); },
};
export const W = (kg, d = 1) => `${n(U.toW(kg), d)} ${U.w()}`;
export const L = (cm, d = 1) => `${n(U.toL(cm), d)} ${U.l()}`;

const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
export async function exportData(withPhotos = true) {
  const data = {}; for (const s of db.STORES) data[s] = await db.all(s);
  data.photos = withPhotos ? data.photos.map(p => ({ ...p, buf: b64(p.buf) })) : [];
  return JSON.stringify({ app: 'FIT OS', version: 1, exportedAt: new Date().toISOString(), data });
}
export function readBackup(text) {
  let j; try { j = JSON.parse(text); } catch { throw new Error('El archivo no es un JSON válido.'); }
  if (j?.app !== 'FIT OS' || !j.data) throw new Error('Este archivo no es un respaldo de FIT OS.');
  if (j.version > 1) throw new Error('El respaldo es de una versión más nueva de la app.');
  for (const s of db.STORES) { j.data[s] ??= []; if (!Array.isArray(j.data[s]) || j.data[s].some(x => x == null || typeof x !== 'object' || x.id == null)) throw new Error(`El respaldo está dañado (sección ${s}).`); }
  return j;
}
export async function importData(j) { const d = j.data; d.photos = d.photos.map(p => ({ ...p, buf: typeof p.buf === 'string' ? unb64(p.buf) : p.buf })); await db.replaceAll(d); }
export const wipe = () => db.replaceAll({});
