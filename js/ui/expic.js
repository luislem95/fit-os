// Imagen de los ejercicios propios: foto del usuario o, si no hay, el músculo trabajado.
import { X } from '../data/exercises.js';
import { figure, worked } from './bodymap.js';
const urls = {};
export const setPic = (id, p) => { if (urls[id]) URL.revokeObjectURL(urls[id]); if (p) urls[id] = URL.createObjectURL(new Blob([p.buf], { type: p.type })); else delete urls[id]; };
export const hasPic = id => !!urls[id];
export const pic = id => { const e = X[id]; return `<span class="demo cx" role="img" aria-label="${urls[id] ? 'Foto del ejercicio' : 'Músculo trabajado'}">${urls[id] ? `<img src="${urls[id]}" alt="">` : figure(['back', 'triceps', 'glutes', 'hams', 'calves'].includes(e.m) ? 'back' : 'front', worked([e.m], e.sec))}</span>`; };
