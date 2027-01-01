// Guarda la app completa para usarla sin conexión. VERSION cambia con cada publicación.
const VERSION = 'fitos-aa9d1b9a81';
const FILES = ["./", "index.html", "manifest.json", "css/app.css", "icons/icon-180.png", "icons/icon-192.png", "js/app.js", "js/core/db.js", "js/core/icons.js", "js/core/store.js", "js/core/ui.js", "js/core/util.js", "js/data/exercises.js", "js/data/foods.js", "js/data/options.js", "js/data/stretches.js", "js/engine/balance.js", "js/engine/coach.js", "js/engine/insights.js", "js/engine/mealplan.js", "js/engine/nutrition.js", "js/engine/routine.js", "js/engine/schedule.js", "js/engine/stats.js", "js/services/ai.js", "js/services/sync.js", "js/ui/bodymap.js", "js/ui/charts.js", "js/ui/demo.js", "js/ui/expic.js", "js/ui/poses.js", "js/views/balance.js", "js/views/coach.js", "js/views/custom.js", "js/views/evolution.js", "js/views/food.js", "js/views/home.js", "js/views/live.js", "js/views/mealplan.js", "js/views/profile.js", "js/views/routines.js", "js/views/setup.js"];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('fitos-') && x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { e.respondWith(caches.match('index.html').then(r => r || fetch(e.request))); return; }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) { const c = n.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); } return n; })));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./'))); });
