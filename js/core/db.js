// Capa IndexedDB. Si el navegador la bloquea, se trabaja en memoria y se avisa al usuario.
const NAME = 'fitos', VERSION = 1;
export const STORES = ['kv', 'routines', 'sessions', 'metrics', 'foods', 'meals', 'habits', 'photos'];
let db = null; const mem = {};
export let persistent = true;

export async function open() {
  try {
    db = await new Promise((ok, no) => {
      const r = indexedDB.open(NAME, VERSION);
      r.onupgradeneeded = () => STORES.forEach(s => { if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s, { keyPath: 'id' }); });
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked'));
      setTimeout(() => no(new Error('timeout')), 6000);
    });
    db.onversionchange = () => db.close();
  } catch (e) { console.warn('IndexedDB no disponible', e); persistent = false; STORES.forEach(s => mem[s] = new Map()); }
}
const run = (store, mode, fn) => new Promise((ok, no) => {
  const t = db.transaction(store, mode); const r = fn(t.objectStore(store));
  t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error || new Error('No se pudo guardar'));
});
export const all = s => db ? run(s, 'readonly', o => o.getAll()) : Promise.resolve([...mem[s].values()]);
export const get = (s, id) => db ? run(s, 'readonly', o => o.get(id)) : Promise.resolve(mem[s].get(id));
export const put = (s, v) => db ? run(s, 'readwrite', o => o.put(v)) : Promise.resolve(mem[s].set(v.id, v));
export const del = (s, id) => db ? run(s, 'readwrite', o => o.delete(id)) : Promise.resolve(mem[s].delete(id));
export const clear = s => db ? run(s, 'readwrite', o => o.clear()) : Promise.resolve(mem[s].clear());
// Sustituye todo el contenido en una sola transacción: si algo falla, no se pierde nada.
export const replaceAll = data => {
  if (!db) { STORES.forEach(s => mem[s] = new Map((data[s] || []).map(x => [x.id, x]))); return Promise.resolve(); }
  return new Promise((ok, no) => {
    const t = db.transaction(STORES, 'readwrite');
    try { STORES.forEach(s => { const o = t.objectStore(s); o.clear(); (data[s] || []).forEach(x => o.put(x)); }); } catch (e) { t.abort(); no(e); }
    t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error || new Error('Respaldo no válido'));
  });
};
