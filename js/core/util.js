// Utilidades generales: fechas locales, formato, escape de HTML.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const sum = a => a.reduce((x, y) => x + (+y || 0), 0);
export const avg = a => a.length ? sum(a) / a.length : 0;
export const DAY = 864e5;
const p2 = n => String(n).padStart(2, '0');
export const ymd = (d = new Date()) => { d = new Date(d); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
export const dow = s => (parse(s).getDay() + 6) % 7; // 0 = lunes
export const weekStart = (s = ymd()) => addDays(s, -dow(s));
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / DAY);
export const DAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export const DS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
export const fdate = (s, o = { day: 'numeric', month: 'short' }) => parse(s).toLocaleDateString('es', o);
export const fdlong = s => fdate(s, { weekday: 'long', day: 'numeric', month: 'long' });
export const n = (v, d = 1) => { const f = 10 ** d; return (Math.round((+v || 0) * f) / f).toLocaleString('es-MX', { maximumFractionDigits: d }); };
export const clock = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600); return (h ? h + ':' + p2(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + p2(s % 60); };
export const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
export const by = (a, f) => a.reduce((o, x) => { const k = f(x); (o[k] ??= []).push(x); return o; }, {});
export const plural = (k, a, b) => `${k} ${k === 1 ? a : b}`;
