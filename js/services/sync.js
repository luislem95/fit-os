// Punto de extensión para sincronización en la nube (aún no activa).
// Cada escritura pasa por track(). Un adaptador futuro implementa { push(changes), pull(since) }
// y se registra con setAdapter(). Sin adaptador, ningún dato sale del dispositivo.
let adapter = null; const queue = new Map(); let timer;
export const setAdapter = a => { adapter = a; };
export function track(store, id, deleted = false) {
  if (!adapter) return;
  queue.set(store + '/' + id, { store, id, deleted, at: Date.now() });
  clearTimeout(timer); timer = setTimeout(flush, 2000);
}
export async function flush() { if (!adapter || !queue.size) return; const c = [...queue.values()]; try { await adapter.push(c); queue.clear(); } catch (e) { console.warn('Sync pendiente', e); } }
