// Ejercicios creados por el usuario. Se registran en la biblioteca y funcionan igual que los demás.
import { S, U, saveKV, photos } from '../core/store.js';
import * as db from '../core/db.js';
import { on, go, back, refresh, sheet, closeSheet, toast, ask, scope, field, input, $, cur } from '../core/ui.js';
import { esc, uid, ymd, n } from '../core/util.js';
import { icon } from '../core/icons.js';
import { EX, X } from '../data/exercises.js';
import { MUSCLES, CATS } from '../data/options.js';
import { setPic, hasPic } from '../ui/expic.js';

const PAT = { chest: ['hpush', 'fly'], back: ['hpull', 'pullo'], shoulders: ['vpush', 'lat'], biceps: ['bi', 'bi'], triceps: ['tri', 'trioh'], forearms: ['fore', 'fore'], abs: ['core', 'core'], obliques: ['obl', 'obl'], quads: ['squat', 'ext'], hams: ['hinge', 'legcurl'], glutes: ['bridge', 'gluteiso'], calves: ['calf', 'calf'] };
export function register(c) {
  const comp = c.comp === 'y', e = { id: c.id, es: c.name, en: 'Ejercicio propio', m: c.m, sec: (c.sec || []).filter(m => m !== c.m), eq: [['body']], cat: c.cat, lvl: 1, comp, pat: c.unit === 'min' ? 'cardio' : PAT[c.m][comp ? 0 : 1], load: c.unit === 'reps' && c.wt !== 'n' ? .1 : 0, kg0: c.kg || 0, stress: [], demo: null, start: '', move: (c.how || '').split('\n').map(s => s.trim().replace(/\.$/, '')).filter(Boolean), err: [], safe: '', vars: '', unit: c.unit, breath: '', custom: true, auto: c.auto === 'y' };
  const i = EX.findIndex(x => x.id === c.id); if (c.gone) { if (i >= 0) EX.splice(i, 1); } else if (i >= 0) EX[i] = e; else EX.unshift(e); X[c.id] = e;
}
export async function loadCustom() { for (const c of S.customEx) { register(c); try { const p = await db.get('photos', 'ex:' + c.id); if (p) setPic(c.id, p); } catch (e) { console.warn(e); } } }
const F = () => [{ k: 'name', l: 'Nombre', t: 'text', ph: 'Ej.: Remo en máquina Hammer' }, { k: 'm', l: 'Músculo principal', t: 'chips', o: MUSCLES }, { k: 'sec', l: 'También trabaja', t: 'multi', o: MUSCLES }, { k: 'cat', l: 'Equipo', t: 'chips', o: CATS }, { k: 'unit', l: 'Se mide en', t: 'seg', o: { reps: 'Repeticiones', s: 'Segundos', min: 'Minutos' } }, { k: 'comp', l: '¿Mueve varias articulaciones?', t: 'seg', o: { y: 'Sí, como un press', n: 'No, como un curl' } }, { k: 'wt', l: '¿Usa peso?', t: 'seg', o: { y: 'Sí', n: 'No' } }, { k: 'kg', l: 'Peso para empezar', t: 'wt', min: 0, max: 500 }, { k: 'auto', l: 'Usarlo en rutinas generadas', t: 'seg', o: { y: 'Sí', n: 'No, solo a mano' } }];
let c = null, ph; scope('cx', { fields: F, get: k => c[k], set: (k, v) => c[k] = v });
const form = () => `<div class="form">${F().map(f => field(f, c[f.k], 'cx')).join('')}<div class="fl"><label for="cxh">Ajustes o pasos</label><div class="inp"><textarea id="cxh" rows="3" maxlength="600" data-i="cxhow" placeholder="Uno por línea. Ej.: Asiento en 4">${esc(c.how || '')}</textarea></div></div></div><label class="btn file">${icon('cam')}<span id="cxp">${hasPic(c.id) ? 'Cambiar foto' : 'Añadir foto de la máquina'}</span><input type="file" accept="image/*" data-i="cxpic"></label><div class="stackb"><button class="btn pri" data-a="cxSave">Guardar ejercicio</button></div>`;
// Se reduce la foto: aquí solo sirve para reconocer la máquina.
async function shrink(f) { const u = URL.createObjectURL(f); try { const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('No se pudo leer la imagen')); i.src = u; }), k = Math.min(1, 900 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', .82)); if (!b) throw new Error('No se pudo leer la imagen'); return { type: 'image/jpeg', buf: await b.arrayBuffer() }; } finally { URL.revokeObjectURL(u); } }
input({ cxhow: v => { c.how = v; }, cxpic: async (v, d, el) => { const f = el.files[0]; if (!f) return; try { ph = await shrink(f); $('#cxp').textContent = 'Foto lista'; } catch (e) { toast(e.message, 'err'); } } });
on({
  cxNew: d => { c = { id: 'cx' + uid(), name: d.name || '', sec: [], cat: 'machine', unit: 'reps', wt: 'y', comp: 'y', auto: 'y' }; ph = null; sheet('Crear ejercicio', form()); },
  cxEdit: d => { c = structuredClone(S.customEx.find(x => x.id === d.id)); ph = null; sheet('Editar ejercicio', form()); },
  cxSave: async () => { if ($('.sheet .bad')) return toast('Revisa el campo marcado', 'err'); c.name = (c.name || '').trim(); if (!c.name) return toast('Ponle un nombre', 'err'); if (!c.m) return toast('Elige el músculo principal', 'err'); if (EX.some(e => e.id !== c.id && e.es.toLowerCase() === c.name.toLowerCase())) return toast('Ya existe un ejercicio con ese nombre', 'err');
    if (ph) { try { const p = { id: 'ex:' + c.id, date: ymd(), pose: 'ex', ...ph }; await photos.put(p); setPic(c.id, p); } catch { return toast('No se pudo guardar la foto. Revisa el espacio libre.', 'err'); } }
    const i = S.customEx.findIndex(x => x.id === c.id); if (i < 0) S.customEx.push(c); else S.customEx[i] = c; register(c); await saveKV('customEx'); closeSheet(); if (i < 0 && cur().v !== 'library') go('exercise', { id: c.id }); else refresh(); toast('Ejercicio guardado'); },
  cxDel: async d => { if (!await ask('Quitar ejercicio', 'Sale de la biblioteca y no se usará en rutinas nuevas. Las rutinas y sesiones donde ya está se conservan.', 'Quitar', true)) return; const x = S.customEx.find(q => q.id === d.id); x.gone = true; register(x); await saveKV('customEx'); back(); toast('Ejercicio quitado'); },
});
