// Arranque: carga datos, tema, vistas y service worker.
import { S, load, setErrorHandler, isPersistent } from './core/store.js';
import { go, theme, toast, cur } from './core/ui.js';
import './views/setup.js'; import './views/home.js'; import './views/routines.js'; import './views/live.js'; import './views/evolution.js'; import './views/food.js'; import './views/mealplan.js'; import './views/balance.js'; import './views/coach.js'; import './views/profile.js';
import { migrate } from './engine/mealplan.js';
import { loadCustom } from './views/custom.js';
import { X } from './data/exercises.js'; import { ymd } from './core/util.js'; import { refresh, sheetOpen } from './core/ui.js';

setErrorHandler(e => toast(e?.name === 'QuotaExceededError' ? 'No queda espacio en el dispositivo. Haz un respaldo y borra fotos.' : 'No se pudo guardar el último cambio.', 'err'));
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', theme);
try {
  await load(); theme();
  await loadCustom(); migrate();
  S.routines.forEach(r => r.ex = r.ex.filter(x => X[x.id])); S.sessions.forEach(s => s.ex = s.ex.filter(x => X[x.id])); // tolera ejercicios retirados
  if (!S.profile.done) go(S.profile.step > 0 ? 'onboarding' : 'welcome', {}, { silent: true }); else { go('home', {}, { silent: true }); if (S.player) go('player'); else if (S.active) go(S.active.doneAt ? 'summary' : 'live'); }
  document.documentElement.classList.add('ready');
  if (!isPersistent()) toast('El navegador no permite guardar datos. Sal del modo privado.', 'err');
} catch (e) { console.error(e); document.getElementById('app').innerHTML = `<div class="empty"><h2>No se pudo abrir la app</h2><p>${String(e.message || e).replace(/</g, '&lt;')}</p><button class="btn pri" onclick="location.reload()">Reintentar</button></div>`; document.documentElement.classList.add('ready'); }
let today = ymd(); document.addEventListener('visibilitychange', () => { if (!document.hidden && today !== ymd()) { today = ymd(); if (cur().v === 'home' && !sheetOpen()) refresh(); } });
if ('serviceWorker' in navigator && self === top && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').then(r => r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast('Actualización lista. Se aplicará al reabrir la app.'); }); })).catch(e => console.warn('Sin modo offline', e));
