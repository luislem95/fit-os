// Plan de alimentación semanal: combina comidas permitidas y ajusta porciones a la meta diaria.
import { S, saveKV } from '../core/store.js';
import { energy, suggest, food, macros, eats, minor } from './nutrition.js';
import { DRINKS, DEFDR, FOODS, MEALS } from '../data/foods.js';
import { clamp } from '../core/util.js';

export const SLOTS = { b: ['Desayuno', 'b', .25], l: ['Almuerzo', 'l', .34], s: ['Merienda', 's', .13], d: ['Cena', 'd', .28], s2: ['Segunda merienda', 's', .12] };
export const slotsFor = kc => kc >= 2100 ? ['b', 's', 'l', 's2', 'd'] : ['b', 'l', 's', 'd'];
const FIX = ['coffee', 'oil', 'olive', 'honey', 'chia', 'onion', 'lettuce', 'tomato', 'cucumber', 'cabbage', 'curtido', 'pepper', 'carrot']; // no se escalan
const WHOLE = /^1 (unidad|rebanada|pieza|lata|clara|delgada|medida)/;
const total = items => items.reduce((t, i) => { const q = macros(food(i.id), i.g); for (const k in t) t[k] += q[k]; return t; }, { k: 0, p: 0, c: 0, f: 0 });
export const totals = m => total(m.items);
function portion(m, kc) {
  const fix = total(m.items.filter(i => FIX.includes(i.id))).k, isP = i => { const q = food(i.id); return q.p * 4 / q.k > .3; }, pk = total(m.items.filter(i => !FIX.includes(i.id) && isP(i))).k, ck = m.t.k - fix - pk;
  // la proteína crece un poco más que el resto; el carbohidrato completa las calorías
  const base = (kc - fix) / (pk + ck || 1), fp = clamp(base * 1.4, .8, 2), fc = ck ? clamp((kc - fix - pk * fp) / ck, .45, 2.1) : 1;
  return { name: m.name, ...(m.skip?.length ? { skip: m.skip } : {}), items: m.items.map(i => { if (FIX.includes(i.id)) return { ...i }; const f = isP(i) ? fp : fc; const fd = food(i.id), st = WHOLE.test(fd.un) ? fd.g * (fd.g >= 100 ? .5 : 1) : i.g < 40 ? 5 : 10; return { id: i.id, g: Math.max(st, Math.round(i.g * f / st) * st) }; }) };
}
const share = (sl, kc) => { const s = sl.reduce((a, k) => a + SLOTS[k][2], 0); return k => kc * SLOTS[k][2] / s; };
export function dayTotal(day) { return Object.values(day).reduce((t, m) => { const q = totals(m); for (const k in t) t[k] += q[k]; return t; }, { k: 0, p: 0, c: 0, f: 0 }); }
// Las restricciones nunca se relajan; el presupuesto sí, solo si no queda variedad.
const choices = k => { const l = suggest(SLOTS[k][1]); if (l.length > 2) return l; const w = suggest(SLOTS[k][1], 3); return w.length > 1 ? w : [...w, ...patched(SLOTS[k][1])]; };
// Último recurso: recetas con sus ingredientes vetados ya sustituidos.
function patched(t) { const out = []; for (const m of MEALS.filter(m => m.t === t)) { const q = { items: m.items.map(i => ({ ...i })) }; for (const i of m.items.filter(i => !eats(food(i.id)))) { const x = q.items.findIndex(y => y.id === i.id), s = swaps(i.id, i.g, q.items.map(y => y.id))[0]; if (s) q.items[x] = { id: s.id, g: s.g }; else q.items.splice(x, 1); } if (q.items.length < 2) continue; rename(q); q.t = total(q.items); if (!out.some(o => o.name === q.name)) out.push(q); } return out; }
function makeDay(e, used) {
  const sl = slotsFor(e.kcal), sh = share(sl, e.kcal), pool = {}; for (const k of sl) { pool[k] = choices(k); if (!pool[k].length) return null; }
  let best = null, bs = Infinity;
  for (let i = 0; i < 500; i++) { const d = {}; let pen = 0; const names = new Set(); for (const k of sl) { const m = pool[k][Math.floor(Math.random() * pool[k].length)]; if (names.has(m.name)) pen += 900; names.add(m.name); pen += (used[m.name] || 0) * 130; d[k] = portion(m, sh(k)); } const t = dayTotal(d), s = Math.abs(t.k - e.kcal) * 1.2 + Math.max(0, e.p - t.p) * 13 + pen; if (s < bs) { bs = s; best = d; } }
  Object.values(best).forEach(m => used[m.name] = (used[m.name] || 0) + 1); return best;
}
export function generate() { const e = energy(); if (!e) return { error: 'data' }; const used = {}, days = []; for (let i = 0; i < 7; i++) { const d = makeDay(e, used); if (!d) return { error: 'pool' }; days.push(d); } S.mealPlan = { kcal: e.kcal, p: e.p, days, bought: {}, at: Date.now() }; saveKV('mealPlan'); return { ok: 1 }; }
export function regenDay(i) { const e = energy(); if (!e) return false; const used = {}; S.mealPlan.days.forEach((d, j) => j !== i && Object.values(d).forEach(m => used[m.name] = (used[m.name] || 0) + 1)); Object.values(S.mealPlan.days[i]).forEach(m => used[m.name] = (used[m.name] || 0) + 2); const d = makeDay(e, used); if (!d) return false; S.mealPlan.days[i] = d; saveKV('mealPlan'); return true; }
export function options(i, k) { const e = energy(), cur = S.mealPlan.days[i][k], kc = share(Object.keys(S.mealPlan.days[i]), e?.kcal || S.mealPlan.kcal)(k); return choices(k).filter(m => m.name !== cur.name).map(m => portion(m, kc)); }
export function setMeal(i, k, m) { S.mealPlan.days[i][k] = m; return saveKV('mealPlan'); }
export const stale = () => { const e = energy(), p = S.mealPlan; return !!(e && p && Math.abs(e.kcal - p.kcal) > 120); };
// Cantidad en medidas de casa cuando el alimento se cuenta por piezas.
const fr = v => { const w = Math.floor(v), h = v - w >= .5; return (w || !h ? w : '') + (h ? '½' : ''); };
export const amount = i => { const f = food(i.id), m = f.un?.match(WHOLE); if (!m) return `${i.g} ${/milk|juice|horchata/.test(i.id) ? 'ml' : 'g'}`; const c = i.g / f.g, w = m[1]; const pl = { unidad: 'unidades', delgada: 'delgadas' }[w] || w + 's'; return `${fr(c)} ${c > 1 ? pl : w} (${Math.round(i.g)} g)`; };
// De peso cocido a peso de compra, aproximado.
const RAW = { rice: .36, brice: .38, beans: .42, refried: .4, lentil: .4, chickpea: .42, pasta: .45, chicken: 1.35, thigh: 1.6, beef: 1.35, pork: 1.35, tilapia: 1.3, plantain: 1.4, yuca: 1.2, broccoli: 1.1, casam: .4 };
const PARTS = { casam: [['rice', .6], ['beans', .4]], refried: [['beans', 1]] };
const GR = { 'Carnes, huevo y pescado': 'egg chicken thigh beef steak pork turkey tuna sardine tilapia salmon shrimp tofu soytex', 'Lácteos y bebidas': 'milk smilk soymilk greek yogurt fcheese cuajada cottage mozz cream whey coffee', 'Granos, pan y masa': 'beans refried lentil chickpea rice brice casam tortilla tortsv pupbean puprev tamal oats wbread bread french pasta cereal quinoa wheatt corn', 'Frutas y verduras': 'curtido plantain friedpl yuca potato sweetp banana apple orange papaya mango pine melon berry guava grape avocado tomato cucumber lettuce cabbage carrot broccoli guisquil spinach onion pepper veg' };
export function shopping() { const o = {}; S.mealPlan.days.forEach(d => Object.values(d).forEach(m => m.items.forEach(i => (PARTS[i.id] || [[i.id, 1]]).forEach(([id, r]) => o[id] = (o[id] || 0) + i.g * r)))); const out = {}; for (const [id, g] of Object.entries(o)) { const f = food(id), grp = Object.keys(GR).find(k => GR[k].split(' ').includes(id)) || 'Despensa', w = WHOLE.test(f.un) && !RAW[id], q = g * (RAW[id] || 1); (out[grp] ??= []).push({ id, name: f.name.replace(/ cocid[oa]s?| en hojuelas| frito$/g, ''), q: w ? `${Math.ceil(g / f.g)} ${{ unidad: 'unidades', delgada: 'unidades' }[f.un.split(' ')[1]] || f.un.split(' ')[1] + 's'}`.replace(/^1 unidades/, '1 unidad').replace(/^1 (.+)s$/, '1 $1') : id === 'coffee' ? `${Math.ceil(g / 240)} tazas` : q >= 1000 ? `${(q / 1000).toFixed(1)} ${/milk/.test(id) ? 'L' : 'kg'}` : `${Math.ceil(q / 10) * 10} ${/milk/.test(id) ? 'ml' : 'g'}` }); } return [...Object.keys(GR), 'Despensa'].filter(k => out[k]).map(k => [k, out[k].sort((a, b) => a.name < b.name ? -1 : 1)]); }

// ---------- Bebidas
const noCaf = () => S.profile.age < 18 || S.profile.cond?.some(c => ['preg', 'heart', 'bp'].includes(c));
export const myDrinks = () => { const l = (S.profile.drinks || DEFDR).filter(d => DRINKS[d]); return l.length ? l : ['water']; };
const fits = (d, k) => !['coffee', 'tea'].includes(d) || (['b', 's'].includes(k) && !noCaf());
export function drinkFor(i, k) { const m = S.mealPlan.days[i][k], l = myDrinks().filter(d => fits(d, k)); if (m.drink && l.includes(m.drink)) return m.drink; return l.length ? l[(i * 2 + Object.keys(SLOTS).indexOf(k)) % l.length] : 'water'; }
export const drinkOptions = k => Object.keys(DRINKS).filter(d => fits(d, k));
export const sugarFree = d => ['water', 'mineral'].includes(d) ? '' : ', sin azúcar';

// ---------- Cambios por ingrediente
const short = id => food(id).name.replace(/ cocid[oa]s?| en hojuelas| en agua| natural| magra?/g, '').toLowerCase();
function rename(m) { const t = [...m.items].filter(i => !FIX.includes(i.id)).sort((a, b) => macros(food(b.id), b.g).k - macros(food(a.id), a.g).k).slice(0, 3).map(i => short(i.id)); const s = t.length > 1 ? t.slice(0, -1).join(', ') + ' y ' + t.at(-1) : t[0] || 'Comida propia'; m.name = s[0].toUpperCase() + s.slice(1); delete m.skip; }
const PLATE = { 'Lácteos y bebidas': ['whey', 'cream', 'coffee'], 'Granos, pan y masa': ['tamal', 'pupbean', 'puprev', 'cereal'] };
export function swaps(id, g, has = []) { const grp = Object.keys(GR).find(k => GR[k].split(' ').includes(id)); if (!grp) return []; const a = food(id), kc = macros(a, g).k, veg = ['tomato', 'cucumber', 'lettuce', 'cabbage', 'carrot', 'broccoli', 'guisquil', 'spinach', 'onion', 'pepper', 'veg', 'curtido'], fruit = ['banana', 'apple', 'orange', 'papaya', 'mango', 'pine', 'melon', 'berry', 'guava', 'grape'], kind = x => veg.includes(x) ? 'v' : fruit.includes(x) ? 'f' : 'x';
  const max = { low: 1, mid: 2, high: 3 }[S.profile.budget] || 2; return FOODS.filter(f => f.id !== id && !has.includes(f.id) && GR[grp].split(' ').includes(f.id) && !PLATE[grp]?.includes(f.id) && kind(f.id) === kind(id) && f.cost <= Math.max(max, a.cost) && eats(f)).map(f => { const st = WHOLE.test(f.un) ? f.g * (f.g >= 100 ? .5 : 1) : 10, q = kind(id) === 'v' ? f.g : Math.min(350, Math.max(st, Math.round(kc / f.k * 100 / st) * st)); return { id: f.id, g: q, d: Math.abs(f.p * 4 / f.k - a.p * 4 / a.k) }; }).sort((x, y) => x.d - y.d).slice(0, 8); }
export function replaceItem(i, k, id, to) { const m = S.mealPlan.days[i][k], x = m.items.findIndex(q => q.id === id); m.items[x] = { id: to.id, g: to.g }; rename(m); return saveKV('mealPlan'); }
export function dropItem(i, k, id) { const m = S.mealPlan.days[i][k]; if (m.items.length < 2) return false; const mn = minor(m, id); m.items = m.items.filter(q => q.id !== id); if (mn) m.skip = [...(m.skip || []), food(id).name.toLowerCase()]; else rename(m); saveKV('mealPlan'); return true; }
/** Ajusta el menú actual a lo que no consumes. Devuelve cuántas comidas cambió. */
export function applyAvoid() {
  const p = S.mealPlan; if (!p) return 0; let c = 0; const used = {}; p.days.forEach(d => Object.values(d).forEach(m => used[m.name] = (used[m.name] || 0) + 1));
  p.days.forEach((d, i) => Object.keys(d).forEach(k => { const m = d[k], bad = m.items.filter(q => food(q.id) && !eats(food(q.id))).map(q => q.id); if (!bad.length) return; c++;
    if (bad.every(id => minor(m, id)) && m.items.length - bad.length > 1) { m.items = m.items.filter(q => !bad.includes(q.id)); m.skip = [...(m.skip || []), ...bad.map(id => food(id).name.toLowerCase())]; return; }
    const o = options(i, k).sort((a, b) => (used[a.name] || 0) - (used[b.name] || 0))[0]; if (o) { used[o.name] = (used[o.name] || 0) + 1; d[k] = { ...o, drink: m.drink }; return; }
    for (const id of bad) { const x = m.items.findIndex(q => q.id === id), t = swaps(id, m.items[x].g, m.items.map(q => q.id))[0]; if (t) m.items[x] = { id: t.id, g: t.g }; else if (m.items.length > 1) m.items.splice(x, 1); } rename(m); }));
  if (c) saveKV('mealPlan'); return c;
}
// El café ya no es un ingrediente: pasó a las bebidas, que eliges tú.
export function migrate() { if (!S.mealPlan) return; let ch = false; S.mealPlan.days.forEach(d => Object.values(d).forEach(m => { if (m.items.length > 1 && m.items.some(i => i.id === 'coffee')) { m.items = m.items.filter(i => i.id !== 'coffee'); ch = true; } })); if (ch) saveKV('mealPlan'); }
