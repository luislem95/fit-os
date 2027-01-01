// Estiramientos y movilidad. id|nombre|zona|demo|indicación|por lado (1)
const R = `
st_cat|Gato y vaca|back|catcow|Redondea la espalda al exhalar y arquéala suave al inhalar. Sin forzar el cuello.|0
st_child|Postura del niño|back|child|Lleva la cadera hacia los talones y estira los brazos al frente. Respira profundo.|0
st_cobra|Extensión boca abajo|abs|cobra|Eleva el pecho apoyando las manos. Cadera en el suelo y hombros lejos de las orejas.|0
st_knee|Rodilla al pecho|glutes|kneechest|Abraza una rodilla y pega la espalda baja al suelo. La otra pierna queda larga.|1
st_hip|Flexor de cadera|quads|hipflex|Rodilla de atrás en el suelo. Aprieta el glúteo y avanza la cadera sin arquear la espalda.|1
st_ham|Isquiotibiales sentado|hams|hamfold|Inclínate desde la cadera con la espalda larga. No hace falta tocar los pies.|0
st_quad|Cuádriceps de pie|quads|quadst|Lleva el talón al glúteo con rodillas juntas. Apóyate en una pared si pierdes equilibrio.|1
st_calf|Pantorrilla en la pared|calves|calfwall|Pierna de atrás recta y talón en el suelo. Avanza la cadera hacia la pared.|1
st_chest|Apertura de pecho|chest|chestopen|Abre los brazos con las palmas al frente y junta suave los omóplatos.|0
st_shoulder|Hombro cruzado|shoulders|crossarm|Cruza un brazo frente al pecho y acércalo con el otro. Hombro abajo.|1
st_neck|Cuello lateral|shoulders|neck|Acerca la oreja al hombro sin girar la cabeza. No tires con la mano.|1
st_side|Inclinación con brazos arriba|obliques|sidereach|Estira un costado como si alcanzaras algo alto. Alterna ambos lados.|1
st_twist|Rotación de tronco sentado|obliques|twist|Gira despacio de un lado al otro con la espalda larga.|0
`;
export const STRETCH = R.trim().split('\n').map(l => { const [id, es, m, demo, cue, sides] = l.split('|'); return { id, es, en: '', m, sec: [], demo, cue, sides: +sides, unit: 's', pat: 'stretch', load: 0, comp: false, eq: [['body']], cat: 'body', stress: [] }; });
// Sesiones guiadas: ejercicio:segundos (por lado cuando aplica)
export const FLOWS = [
  { id: 'sleep', name: 'Antes de dormir', sub: 'Baja el ritmo del día', kind: 'stretch', s: 'st_cat:45 st_child:60 st_knee:40 st_ham:60 st_twist:45 st_neck:30' },
  { id: 'back', name: 'Espalda después de estar sentado', sub: 'Para trabajo de oficina, call center o manejo', kind: 'mobility', s: 'st_cat:45 st_hip:40 st_cobra:40 birddog:40 bridge:40 st_chest:30 st_child:45' },
  { id: 'warm', name: 'Movilidad para calentar', sub: 'Antes de entrenar', kind: 'mobility', s: 'st_cat:30 bwsquat:40 st_hip:25 st_chest:30 st_twist:30 birddog:30' },
  { id: 'post', name: 'Después de entrenar', sub: 'Cuerpo completo', kind: 'stretch', s: 'st_quad:35 st_calf:35 st_ham:45 st_hip:35 st_shoulder:30 st_chest:30 st_child:45' },
  { id: 'neck', name: 'Cuello y hombros', sub: 'Puedes hacerla de pie en el trabajo', kind: 'stretch', s: 'st_neck:30 st_shoulder:30 st_chest:40 st_side:30' },
];
