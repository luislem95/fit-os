// Catálogos: músculos, objetivos, equipamiento y preguntas.
import { DIET, DRINKS } from './foods.js';
export const MUSCLES = { chest: 'Pecho', back: 'Espalda', shoulders: 'Hombros', biceps: 'Bíceps', triceps: 'Tríceps', forearms: 'Antebrazos', abs: 'Abdomen', obliques: 'Oblicuos', quads: 'Cuádriceps', hams: 'Isquiotibiales', glutes: 'Glúteos', calves: 'Pantorrillas' };
export const MK = Object.keys(MUSCLES);
export const PRIO = { pri: 'Prioritario', sec: 'Secundario', norm: 'Normal', mant: 'Mantener', off: 'No trabajar' };
// id: [nombre, músculos resaltados, efecto en el plan, complexión ilustrativa]
export const GOALS = {
  fat: ['Perder grasa', ['abs', 'obliques'], 'fatloss', 'lean'], weight: ['Bajar de peso', ['quads', 'glutes', 'back'], 'fatloss', 'lean'],
  muscle: ['Ganar masa muscular', ['chest', 'shoulders', 'biceps', 'quads'], 'hyper', 'muscular'], volume: ['Aumentar volumen', ['chest', 'back', 'shoulders', 'quads'], 'hyper', 'big'],
  define: ['Definir músculos', ['abs', 'obliques', 'shoulders'], 'hyper', 'lean'], athletic: ['Cuerpo atlético', ['shoulders', 'abs', 'quads', 'calves'], 'functional', 'athletic'],
  strength: ['Mejorar fuerza', ['back', 'quads', 'glutes', 'chest'], 'strength', 'big'], endurance: ['Mejorar resistencia', ['quads', 'calves', 'hams'], 'endurance', 'lean'],
  abs: ['Desarrollar abdomen', ['abs', 'obliques'], null, 'lean'], arms: ['Aumentar brazos', ['biceps', 'triceps', 'forearms'], 'hyper', 'muscular'],
  chest: ['Desarrollar pecho', ['chest'], 'hyper', 'muscular'], back: ['Desarrollar espalda', ['back'], 'hyper', 'muscular'],
  legs: ['Desarrollar piernas', ['quads', 'hams', 'calves'], 'hyper', 'athletic'], glutes: ['Mejorar glúteos', ['glutes', 'hams'], 'hyper', 'athletic'],
  cardio: ['Condición cardiovascular', ['quads', 'calves'], 'endurance', 'lean'], recomp: ['Recomposición corporal', ['chest', 'back', 'abs', 'quads'], 'hyper', 'athletic'],
};
export const LOOKS = { lean: ['Delgado y definido', 'Poca grasa, músculo visible'], athletic: ['Atlético', 'Equilibrado y ágil'], muscular: ['Musculoso', 'Hombros anchos, cintura estrecha'], big: ['Voluminoso y fuerte', 'Máxima masa y fuerza'], healthy: ['Sano, sin buscar un físico', 'Energía, salud y constancia'] };
export const BACK_VIEW = { back: 1, legs: 0, glutes: 1, strength: 1 };
export const EQUIP = { gym: 'Gimnasio completo', home: 'Gimnasio en casa', dumbbell: 'Mancuernas', barbell: 'Barra y discos', bench: 'Banco plano', incline: 'Banco inclinado', cable: 'Poleas', machines: 'Máquinas guiadas', smith: 'Smith machine', m_legpress: 'Prensa', band: 'Bandas elásticas', kettlebell: 'Kettlebell', pullupbar: 'Barra de dominadas', cardio: 'Equipo de cardio', body: 'Peso corporal' };
export const MACHINES = { m_chest: 'Press de pecho', m_pec: 'Pec deck', m_shoulder: 'Press de hombro', m_row: 'Remo sentado', m_legpress: 'Prensa de piernas', m_legext: 'Extensión de cuádriceps', m_legcurl: 'Curl femoral', m_hack: 'Hack squat', m_abd: 'Abductores', m_calf: 'Pantorrillas', m_dip: 'Fondos asistidos', m_glute: 'Patada o empuje de glúteo' };
export const EQ_NAMES = { ...EQUIP, ...MACHINES, wheel: 'Rueda abdominal' };
export const CATS = { machine: 'Máquina', cable: 'Polea', barbell: 'Barra', dumbbell: 'Mancuernas', body: 'Peso corporal', bench: 'Banco', band: 'Bandas', other: 'Otros' };
export const SPLITS = { auto: 'Recomendado', fullbody: 'Full Body', ppl: 'Push / Pull / Legs', ul: 'Upper / Lower', tp: 'Torso / Pierna', bro: 'Bro Split', custom: 'Personalizada' };
export const FOCUS = { auto: 'Según mis objetivos', hyper: 'Hipertrofia', strength: 'Fuerza', endurance: 'Resistencia', fatloss: 'Pérdida de grasa', functional: 'Funcional' };
export const INJ = { shoulder: 'Hombro', elbow: 'Codo', wrist: 'Muñeca', lumbar: 'Espalda baja', neck: 'Cuello', hip: 'Cadera', knee: 'Rodilla', ankle: 'Tobillo' };
export const LEVELS = { beg: 'Principiante', int: 'Intermedio', adv: 'Avanzado' };

const yn = { y: 'Sí', n: 'No' };
// Secciones del cuestionario. t: tipo de campo. Las mismas definiciones sirven en Perfil.
export const FORM = [
  { id: 'personal', title: 'Sobre ti', sub: 'Lo básico para que los cálculos sean tuyos.', f: [
    { k: 'units', l: 'Unidades', t: 'seg', o: { metric: 'kg / cm', imperial: 'lb / in' } },
    { k: 'name', l: 'Nombre o apodo', t: 'text', ph: 'Cómo quieres que te llame' },
    { k: 'age', l: 'Edad', t: 'num', min: 13, max: 100, u: 'años' },
    { k: 'sex', l: 'Sexo biológico', t: 'seg', o: { m: 'Hombre', f: 'Mujer', x: 'Prefiero no decir' }, h: 'Solo se usa para estimar metabolismo y pesos iniciales.' },
    { k: 'country', l: 'País', t: 'text', ph: 'Opcional' },
    { k: 'height', l: 'Estatura', t: 'len', min: 100, max: 250 },
    { k: 'weight', l: 'Peso actual', t: 'wt', min: 30, max: 350 },
    { k: 'goalWeight', l: 'Peso deseado', t: 'wt', min: 30, max: 350 } ] },
  { id: 'body', title: 'Tus medidas', sub: 'Todo es opcional. Puedes medirte otro día desde Evolución.', opt: true, f: [
    { k: 'waist', l: 'Cintura', t: 'len', min: 40, max: 250 }, { k: 'chest', l: 'Pecho', t: 'len', min: 50, max: 250 }, { k: 'arm', l: 'Brazo', t: 'len', min: 15, max: 80 }, { k: 'thigh', l: 'Muslo', t: 'len', min: 25, max: 120 }, { k: 'hip', l: 'Cadera', t: 'len', min: 50, max: 250 }, { k: 'calf', l: 'Pantorrilla', t: 'len', min: 15, max: 80 },
    { k: 'fat', l: 'Grasa corporal', t: 'num', min: 3, max: 65, u: '%' }, { k: 'muscle', l: 'Masa muscular', t: 'wt', min: 10, max: 150 } ] },
  { id: 'fitness', title: 'Tu condición hoy', sub: 'Tu plan empieza donde estás, no donde estabas.', f: [
    { k: 'active', l: '¿Haces ejercicio actualmente?', t: 'seg', o: yn },
    { k: 'gap', l: '¿Cuánto llevas sin entrenar?', t: 'chips', o: { none: 'Entreno ahora', m1: 'Menos de 1 mes', m3: '1 a 3 meses', m6: '3 a 6 meses', m12: '6 a 12 meses', more: 'Más de un año', never: 'Nunca he entrenado' } },
    { k: 'level', l: '¿Cómo te consideras?', t: 'seg', o: LEVELS },
    { k: 'gymexp', l: '¿Tienes experiencia en gimnasio?', t: 'seg', o: yn },
    { k: 'run', l: '¿Puedes correr?', t: 'chips', o: { n: 'No', b: 'Un poco', y: 'Sí, 10 min o más' } },
    { k: 'stairs', l: '¿Subes escaleras sin agotarte?', t: 'seg', o: yn },
    { k: 'pushups', l: 'Flexiones seguidas', t: 'num', min: 0, max: 200, u: 'reps' }, { k: 'squats', l: 'Sentadillas seguidas', t: 'num', min: 0, max: 500, u: 'reps' }, { k: 'walk', l: '¿Cuánto puedes caminar?', t: 'num', min: 0, max: 600, u: 'min' },
    { k: 'known', l: '¿Qué ejercicios conoces?', t: 'multi', o: { bench: 'Press de banca', squat: 'Sentadilla', dead: 'Peso muerto', pull: 'Dominadas', row: 'Remo', ohp: 'Press militar', curl: 'Curl de bíceps', mach: 'Máquinas' } } ] },
  { id: 'health', title: 'Lesiones y molestias', sub: 'El plan evitará cargar esas zonas. Puedes omitirlo.', opt: true, f: [
    { k: 'injuries', l: 'Zonas con lesión o molestia', t: 'multi', o: INJ },
    { k: 'cond', l: 'Condiciones a considerar', t: 'multi', o: { heart: 'Corazón', bp: 'Presión alta', diab: 'Diabetes', asthma: 'Asma', preg: 'Embarazo', kidney: 'Riñón', other: 'Otra' }, h: 'Si marcas alguna, consulta con tu médico antes de empezar. El plan será más suave.' },
    { k: 'healthNote', l: 'Algo más que debas recordar', t: 'text', ph: 'Opcional' } ] },
  { id: 'life', title: 'Tu día a día', sub: 'El trabajo, el sueño y el estrés cambian cuánto puedes recuperar.', f: [
    { k: 'job', l: 'Tipo de trabajo', t: 'chips', o: { office: 'Oficina', call: 'Call center', remote: 'Remoto', drive: 'Conducción', stand: 'De pie', physical: 'Trabajo físico', build: 'Construcción', study: 'Estudio', none: 'No trabajo' } },
    { k: 'workIn', l: 'Entrada', t: 'time' }, { k: 'workOut', l: 'Salida', t: 'time' },
    { k: 'sit', l: 'Horas sentado al día', t: 'num', min: 0, max: 24, u: 'h' }, { k: 'stand', l: 'Horas de pie al día', t: 'num', min: 0, max: 24, u: 'h' },
    { k: 'jobAct', l: 'Actividad en el trabajo', t: 'seg', o: { low: 'Baja', mid: 'Media', high: 'Alta' } },
    { k: 'wake', l: 'Despiertas', t: 'time' }, { k: 'sleep', l: 'Duermes', t: 'time' },
    { k: 'sleepQ', l: 'Calidad del sueño', t: 'seg', o: { bad: 'Mala', ok: 'Regular', good: 'Buena' } }, { k: 'stress', l: 'Nivel de estrés', t: 'seg', o: { low: 'Bajo', mid: 'Medio', high: 'Alto' } },
    { k: 'extra', l: 'Actividad fuera del gimnasio', t: 'multi', o: { walk: 'Caminar', sport: 'Deporte', bike: 'Bicicleta', dance: 'Baile', kids: 'Cuidar niños' } } ] },
  { id: 'food', title: 'Tu alimentación', sub: 'Para armar un menú que puedas comer y pagar.', opt: true, f: [
    { k: 'diet', l: 'Preferencias y restricciones', t: 'multi', o: DIET },
    { k: 'drinks', l: '¿Qué tomas con las comidas?', t: 'multi', o: DRINKS, h: 'Siempre sin azúcar. Lo que no marques no saldrá en tu menú.' },
    { k: 'budget', l: 'Presupuesto para comida', t: 'seg', o: { low: 'Bajo', mid: 'Medio', high: 'Alto' } } ] },
  { id: 'goals', title: '¿Qué quieres lograr?', sub: 'Elige varios. El orden en que los tocas es la prioridad.', custom: 'goals' },
  { id: 'look', title: '¿Cómo quieres verte?', sub: 'Figuras ilustrativas, no resultados garantizados.', custom: 'look' },
  { id: 'days', title: '¿Cuándo puedes entrenar?', sub: 'Escoge días que de verdad puedas cumplir.', custom: 'days' },
  { id: 'equip', title: '¿Con qué cuentas?', sub: 'Solo verás ejercicios que puedas hacer.', custom: 'equip' },
  { id: 'muscles', title: 'Tus músculos', sub: 'Toca un músculo para cambiar su prioridad.', custom: 'muscles', opt: true },
  { id: 'split', title: 'Tipo de entrenamiento', sub: 'Si dudas, deja la recomendación.', custom: 'split' },
];
export const MEASURES = { weight: ['Peso', 'wt'], fat: ['Grasa corporal', 'pct'], muscle: ['Masa muscular', 'wt'], waist: ['Cintura', 'len'], chest: ['Pecho', 'len'], arm: ['Brazos', 'len'], thigh: ['Muslos', 'len'], hip: ['Cadera', 'len'], calf: ['Pantorrillas', 'len'] };
