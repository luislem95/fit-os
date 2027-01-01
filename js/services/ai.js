// Punto de extensión para un modelo de IA externo (aún no activo).
// La clave secreta NUNCA va aquí: `endpoint` debe ser un servidor propio que la guarde y reenvíe la petición.
// El servidor recibe un resumen anónimo y devuelve [{ id, level, title, text }].
let endpoint = null;
export const configure = url => { if (!/^https:\/\//.test(url)) throw new Error('Se requiere HTTPS'); endpoint = url; };
export async function externalInsights(summary) {
  if (!endpoint || !navigator.onLine) return []; // el motor local de reglas sigue funcionando
  const r = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ summary }) });
  if (!r.ok) return []; const j = await r.json();
  return Array.isArray(j) ? j.filter(x => x.id && x.title && x.text).map(x => ({ id: 'ai:' + String(x.id), level: 'info', title: String(x.title), text: String(x.text) })) : [];
}
