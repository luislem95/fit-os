// Estimaciones energéticas con límites de seguridad.
import { S, weightNow, lastMetric } from '../core/store.js';
import { GOALS } from '../data/options.js';
import { FOODS, MEALS, allowed, avoided } from '../data/foods.js';
export const food = id => S.foods.find(f => f.id === id) || FOODS.find(f => f.id === id);
export const macros = (f, g) => ({ k: f.k * g / 100, p: f.p * g / 100, c: f.c * g / 100, f: f.f * g / 100 });
export function bmi(kg = weightNow(), cm = S.profile.height) { return kg && cm ? kg / (cm / 100) ** 2 : null; }
export const bmiLabel = b => b < 18.5 ? 'Bajo peso' : b < 25 ? 'Rango saludable' : b < 30 ? 'Sobrepeso' : 'Obesidad';
export function energy() {
  const p = S.profile, kg = weightNow(), cm = p.height, age = p.age; if (!kg || !cm || !age) return null; const fat = lastMetric('fat');
  const bmr = fat ? 370 + 21.6 * kg * (1 - fat / 100) : 10 * kg + 6.25 * cm - 5 * age + (p.sex === 'm' ? 5 : p.sex === 'f' ? -161 : -78);
  const job = p.jobAct || (['build', 'physical'].includes(p.job) ? 'high' : p.job === 'stand' ? 'mid' : 'low'); const af = ({ low: 1.25, mid: 1.4, high: 1.6 })[job] + Math.min(p.days.length, 6) * .035 + (p.extra?.length ? .04 : 0), tdee = bmr * af;
  const b = bmi(kg, cm), fx = p.goals.map(g => GOALS[g]?.[2]), cut = p.goals.some(g => ['fat', 'weight', 'define'].includes(g)), bulk = p.goals.some(g => ['muscle', 'volume'].includes(g)); let mode = p.kcalMode && p.kcalMode !== 'auto' ? p.kcalMode : cut ? 'cut' : bulk ? 'bulk' : 'keep', note = '';
  if (mode === 'cut' && age < 18) { mode = 'keep'; note = 'Eres menor de 18 años: la app no propone déficit. Habla con un profesional de salud.'; }
  else if (mode === 'cut' && b < 20) { mode = 'keep'; note = 'Tu peso ya es bajo para tu estatura: la app no propone déficit.'; }
  else if (mode === 'cut' && p.cond?.includes('preg')) { mode = 'keep'; note = 'Durante el embarazo la app no propone déficit. Consulta con tu médico.'; }
  const floor = Math.max(bmr, p.sex === 'f' ? 1300 : 1500), cutK = Math.max(floor, tdee - Math.min(500, tdee * .18)), bulkK = tdee + Math.min(300, tdee * .1); const kc = mode === 'cut' ? cutK : mode === 'bulk' ? bulkK : tdee;
  const ref = b > 30 ? 25 * (cm / 100) ** 2 * 1.1 : kg, prot = ref * (mode === 'cut' ? 2 : 1.8), fatg = Math.max(ref * .8, kc * .25 / 9), carb = Math.max(0, (kc - prot * 4 - fatg * 9) / 4), r = v => Math.round(v / 5) * 5;
  return { bmr: Math.round(bmr), tdee: r(tdee), cut: r(cutK), bulk: r(bulkK), kcal: r(kc), p: r(prot), c: r(carb), f: r(fatg), mode, note, fx };
}
export function dayTotals(d) { const o = { k: 0, p: 0, c: 0, f: 0 }; S.meals.filter(m => m.date === d).forEach(m => ['k', 'p', 'c', 'f'].forEach(q => o[q] += m[q])); return o; }
const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const eats = f => allowed(f, S.profile.diet) && !avoided(f.id, S.profile.avoid);
// Un ingrediente menor se puede omitir; si da nombre al plato o aporta mucho, se descarta la comida.
export const minor = (m, id) => { const k = m.items.reduce((a, i) => a + macros(food(i.id), i.g).k, 0), i = m.items.find(x => x.id === id), w = fold(food(id).name).split(' ')[0].slice(0, 5); return m.items.length > 2 && macros(food(id), i.g).k <= k * .2 && !fold(m.name).includes(w); };
export function suggest(type, cap) {
  const p = S.profile, max = cap || { low: 1, mid: 2, high: 3 }[p.budget] || 2;
  return MEALS.filter(m => m.t === type).map(m => { const bad = m.items.filter(i => !eats(food(i.id))).map(i => i.id); if (bad.some(id => !minor(m, id))) return null; const items = m.items.filter(i => !bad.includes(i.id)); if (items.length < 2 && m.items.length > 1) return null; const fs = items.map(i => [food(i.id), i.g]), t = { k: 0, p: 0, c: 0, f: 0 }; fs.forEach(([f, g]) => { const q = macros(f, g); for (const z in t) t[z] += q[z]; }); return { ...m, items, skip: bad.map(id => food(id).name.toLowerCase()), fs, t, cost: Math.max(...fs.map(x => x[0].cost)) }; }).filter(m => m && m.cost <= max);
}
