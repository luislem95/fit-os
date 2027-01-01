// Navegación, acciones delegadas, hojas inferiores, avisos y campos.
import { S, U, saveKV } from './store.js';
import { esc, n, clamp } from './util.js';
import { icon } from './icons.js';
import { startDemos } from '../ui/demo.js';

const views = {}, actions = {}, inputs = {}; export const view = (name, v) => views[name] = v; export const on = o => Object.assign(actions, o); export const input = o => Object.assign(inputs, o);
export const $ = (q, r = document) => r.querySelector(q);
let stack = [{ v: 'home', p: {} }]; const scroll = new Map(); export const cur = () => stack[stack.length - 1];
const TABS = [['home', 'Inicio', 'home'], ['routines', 'Rutinas', 'list'], ['train', 'Entrenar', 'bar'], ['evolution', 'Evolución', 'chart'], ['profile', 'Perfil', 'user']]; let tab = 'home';
export function go(v, p = {}, o = {}) { if (o.replace) stack.pop(); else scroll.set(stack.length, scrollY); if (TABS.some(t => t[0] === v)) { stack = []; tab = v; } stack.push({ v, p }); if (!o.silent && !o.replace) { try { history.pushState({ d: stack.length }, ''); } catch {} } render(true, o.replace ? '' : 'fwd'); }
export function back() { if (stack.length > 1) { stack.pop(); render(true, 'bk'); scrollTo(0, scroll.get(stack.length) || 0); } else if (tab !== 'home') go('home', {}, { silent: true }); }
addEventListener('popstate', () => { if (sheetEl) closeSheet(); else if (!cur().v.startsWith('live')) back(); });
export function render(top, anim = '') {
  const { v, p } = cur(), V = views[v], app = $('#app'); let html;
  try { html = V.html(p); } catch (e) { console.error(e); html = `${head('Algo falló')}<div class="empty">${icon('warn')}<h2>No se pudo mostrar esta pantalla</h2><p>Tus datos siguen guardados. Vuelve al inicio o recarga la app.</p><button class="btn" data-a="tab" data-v="home">Ir al inicio</button></div>`; }
  const full = V?.full; document.body.classList.toggle('full', !!full); const y = scrollY;
  app.innerHTML = `<main class="view ${anim}" data-view="${v}">${html}</main>`;
  const nav = $('#nav'); nav.hidden = !!full; nav.innerHTML = TABS.map(([k, l, i]) => `<button class="${tab === k ? 'on' : ''} ${k === 'train' ? 'mid' : ''}" data-a="tab" data-v="${k}" ${tab === k ? 'aria-current="page"' : ''}>${icon(i)}<span>${l}</span></button>`).join('');
  scrollTo(0, top ? 0 : y); V?.after?.(p, app); startDemos();
}
export const refresh = () => render(false);
export const head = (t, right = '', sub = '') => `<header class="top"><div>${stack.length > 1 ? `<button class="ib" data-a="back" aria-label="Volver">${icon('back')}</button>` : ''}</div><div class="acts">${right}</div><h1>${esc(t)}</h1>${sub ? `<p>${sub}</p>` : ''}</header>`;

// Hojas inferiores
let sheetEl = null, sheetClose = null, lastFocus = null;
export function sheet(title, html, o = {}) {
  if (sheetEl) { sheetEl.remove(); sheetEl = null; const f = sheetClose; sheetClose = null; f?.(); } else lastFocus = document.activeElement;
  const d = document.createElement('div'); d.className = 'sheet ' + (o.cls || ''); d.innerHTML = `<div class="scrim" data-a="closeSheet"></div><section role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><button class="ib" data-a="closeSheet" aria-label="Cerrar">${icon('x')}</button></header><div class="sb">${html}</div></section>`;
  document.body.append(d); sheetEl = d; sheetClose = o.onClose; document.body.classList.add('lock'); requestAnimationFrame(() => d.classList.add('in')); $('section', d).tabIndex = -1; $('section', d).focus({ preventScroll: true }); o.after?.(d); startDemos(); return d;
}
export const sheetBody = h => { if (sheetEl) { const b = $('.sb', sheetEl), y = b.scrollTop; b.innerHTML = h; b.scrollTop = y; startDemos(); } };
export const sheetOpen = () => sheetEl;
export function closeSheet() { if (!sheetEl) return; const d = sheetEl, f = sheetClose; sheetEl = sheetClose = null; d.classList.remove('in'); document.body.classList.remove('lock'); setTimeout(() => d.remove(), 260); f?.(); lastFocus?.isConnected && lastFocus.focus({ preventScroll: true }); }
let askRes = null;
export const ask = (title, text, yes = 'Continuar', danger = false) => new Promise(r => { sheet(title, `<p class="lead">${esc(text)}</p><div class="stackb"><button class="btn ${danger ? 'danger' : 'pri'}" data-a="askYes">${esc(yes)}</button><button class="btn" data-a="closeSheet">Cancelar</button></div>`, { onClose: () => { const f = askRes; askRes = null; f?.(false); } }); askRes = r; });
let toastT; export function toast(t, kind = '') { const el = $('#toast'); el.innerHTML = `${icon(kind === 'err' ? 'warn' : kind === 'pr' ? 'trophy' : 'check')}<span>${esc(t)}</span>`; el.className = 'show ' + kind; clearTimeout(toastT); toastT = setTimeout(() => el.className = '', kind ? 4200 : 2400); }

const act = (el, e) => { const f = actions[el.dataset.a]; if (!f) return console.error('Acción sin definir', el.dataset.a); Promise.resolve().then(() => f(el.dataset, el, e)).catch(err => { console.error(err); toast('No se pudo completar: ' + (err.message || 'error inesperado'), 'err'); }); };
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el && !el.disabled) { act(el, e); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheetEl) closeSheet(); if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-a]:not(button)')) { e.preventDefault(); act(e.target, e); } });
document.addEventListener('input', e => { const f = inputs[e.target.dataset?.i]; if (f) f(e.target.value, e.target.dataset, e.target); });
on({ tab: d => { if (d.v !== cur().v) go(d.v); else scrollTo({ top: 0, behavior: 'smooth' }); }, back, go: d => go(d.v, d.id ? { id: d.id } : {}), closeSheet, askYes: () => { const f = askRes; askRes = null; closeSheet(); f?.(true); } });

// Campos. Guardan solos y validan rango.
export const show = (f, v) => v == null || v === '' ? '' : f.t === 'wt' ? n(U.toW(v), 1).replace(/,/g, '') : f.t === 'len' ? n(U.toL(v), 1).replace(/,/g, '') : v;
export const unit = f => f.t === 'wt' ? U.w() : f.t === 'len' ? U.l() : f.t === 'pct' ? '%' : f.u || '';
export function parseField(f, raw) { if (raw === '' || raw == null) return { v: null }; if (!['num', 'wt', 'len', 'pct'].includes(f.t)) return { v: raw }; const x = parseFloat(String(raw).replace(',', '.')); if (!isFinite(x)) return { e: 'Escribe un número.' }; const v = f.t === 'wt' ? U.fromW(x) : f.t === 'len' ? U.fromL(x) : x; if (f.min != null && (v < f.min - .01 || v > f.max + .01)) return { e: `Debe estar entre ${show(f, f.min)} y ${show(f, f.max)} ${unit(f)}.` }; return { v: Math.round(v * 100) / 100 }; }
export function field(f, val, scope = 'prof') {
  const id = scope + '-' + f.k, hint = f.h ? `<small>${esc(f.h)}</small>` : '';
  if (f.t === 'seg' || f.t === 'chips' || f.t === 'multi') { const multi = f.t === 'multi', cur = multi ? val || [] : val; return `<fieldset class="fl"><legend>${esc(f.l)}</legend><div class="${f.t === 'seg' ? 'seg' : 'chips'}">${Object.entries(f.o).map(([k, l]) => { const s = multi ? cur.includes(k) : cur === k; return `<button type="button" class="${s ? 'on' : ''}" aria-pressed="${s}" data-a="pick" data-s="${scope}" data-k="${f.k}" data-v="${k}" ${multi ? 'data-m="1"' : ''}>${esc(l)}</button>`; }).join('')}</div>${hint}</fieldset>`; }
  const num = ['num', 'wt', 'len', 'pct'].includes(f.t); return `<div class="fl ${num || f.t === 'time' ? 'row' : ''}"><label for="${id}">${esc(f.l)}</label><div class="inp"><input id="${id}" data-i="field" data-s="${scope}" data-k="${f.k}" type="${num ? 'text' : f.t}" ${num ? 'inputmode="decimal"' : ''} value="${esc(show(f, val))}" placeholder="${esc(f.ph || (num ? '–' : ''))}" autocomplete="off" maxlength="${num ? 8 : 80}">${unit(f) ? `<span>${unit(f)}</span>` : ''}</div>${hint}<em class="err" role="alert"></em></div>`;
}
const scopes = {}; export const scope = (k, o) => scopes[k] = o; // { fields(), get(k), set(k, v), redraw() }
input({ field: (raw, d, el) => { const sc = scopes[d.s], f = sc.fields().find(x => x.k === d.k), r = parseField(f, raw), w = el.closest('.fl'); w.classList.toggle('bad', !!r.e); $('.err', w).textContent = r.e || ''; if (!r.e) sc.set(d.k, r.v); } });
on({ pick: (d, el) => { const sc = scopes[d.s]; if (d.m) { const a = [...(sc.get(d.k) || [])], i = a.indexOf(d.v); i < 0 ? a.push(d.v) : a.splice(i, 1); sc.set(d.k, a); const s = i < 0; el.classList.toggle('on', s); el.setAttribute('aria-pressed', s); } else { sc.set(d.k, d.v); [...el.parentNode.children].forEach(b => { const s = b === el; b.classList.toggle('on', s); b.setAttribute('aria-pressed', s); }); sc.after?.(d.k); } } });

export const stepper = (id, v, { step = 1, min = 0, max = 999, unit = '', big, label }) => `<div class="stp ${big ? 'big' : ''}"><button data-a="stp" data-id="${id}" data-d="-1" aria-label="Menos ${esc(label || '')}">${icon('minus')}</button><div><input id="${id}" type="text" inputmode="decimal" value="${v}" data-step="${step}" data-min="${min}" data-max="${max}" data-i="stp" aria-label="${esc(label || '')}"><span>${unit}</span></div><button data-a="stp" data-id="${id}" data-d="1" aria-label="Más ${esc(label || '')}">${icon('plus')}</button></div>`;
export const val = id => { const e = $('#' + id); if (!e) return 0; const x = parseFloat(e.value.replace(',', '.')); return isFinite(x) ? clamp(x, +e.dataset.min || 0, +e.dataset.max || 9999) : 0; };
const stpCb = {}; export const onStep = (id, f) => stpCb[id] = f;
on({ stp: d => { const e = $('#' + d.id), s = +e.dataset.step; e.value = +clamp(Math.round((val(d.id) + d.d * s) * 100) / 100, +e.dataset.min, +e.dataset.max); stpCb[d.id]?.(val(d.id)); } }); input({ stp: (v, d, el) => stpCb[el.id]?.(val(el.id)) });
document.addEventListener('focusin', e => { if (e.target.matches('.stp input')) setTimeout(() => e.target.select?.(), 0); });
export const toggle = (k, on, l, sub = '') => `<button class="rowb" role="switch" aria-checked="${!!on}" data-a="toggle" data-k="${k}"><span><b>${esc(l)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><i class="sw"></i></button>`;
export function theme() { const t = S.settings.theme, r = document.documentElement; t === 'auto' ? r.removeAttribute('data-theme') : r.setAttribute('data-theme', t); const dark = t === 'dark' || t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches; document.querySelectorAll('meta[name=theme-color]').forEach(m => m.content = dark ? '#000000' : '#eceeed'); try { localStorage.fitosTheme = t; } catch {} }
export const saveSettings = () => saveKV('settings');
