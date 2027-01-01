# FIT OS

App web instalable (PWA) de entrenamiento, evolución corporal, nutrición y hábitos. Sin servidor, sin cuentas, sin dependencias y sin paso de compilación.

Requiere iOS 16.4 o posterior.

## Instalar en el iPhone

Una PWA necesita una dirección web con HTTPS. No funciona abriendo `index.html` desde Archivos.

1. Sube el ZIP a un alojamiento estático:
   - **Vercel Drop** (vercel.com/drop): eliges el `.zip` y te da una dirección. Pide cuenta gratuita.
   - **Netlify Drop** (app.netlify.com/drop): acepta el `.zip`. Reclama el sitio con una cuenta o se borrará.
   - **GitHub Pages** u otro servidor: sube el contenido de la carpeta. Funciona también en una subcarpeta.
2. Abre esa dirección en **Safari**.
3. Toca **Compartir** y luego **Agregar a pantalla de inicio**.
4. Ábrela desde el icono y completa el cuestionario **ahí**, no en Safari: cada uno guarda sus datos por separado.

Mantén siempre la misma dirección. Si cambias de dominio, exporta un respaldo antes y restáuralo en el nuevo.

## Límites de iOS que conviene conocer

| Tema | Qué pasa |
|---|---|
| Descanso con pantalla bloqueada | El tiempo es exacto al volver, porque se calcula con la hora real. El aviso puede no sonar: iOS suspende la app. La opción "Mantener pantalla encendida" lo evita. |
| Vibración | Safari en iPhone no la permite a apps web. Se usa sonido. En Android sí vibra. |
| Recordatorios con la app cerrada | Requieren un servidor. En su lugar, Perfil > Recordatorios crea eventos con alarma en tu calendario. |
| Almacenamiento | Safari puede borrar sitios sin uso durante 7 días si no están en la pantalla de inicio. Instala la app y haz respaldos. |

## Estructura

```
index.html, manifest.json, sw.js   Entrada, instalación y modo sin conexión
css/app.css                        Estilos y temas claro y oscuro
icons/                             Iconos y pantallas de inicio
js/core/      db (IndexedDB), store (estado y respaldos), ui (navegación, hojas, campos)
js/data/      exercises (93 ejercicios), foods (alimentos y comidas), options (catálogos y cuestionario)
js/engine/    routine (generador), stats (volumen, récords, recuperación), schedule, nutrition, mealplan (menú semanal), balance (agua y excesos), coach (test, chequeo, retos, carrera, resumen), insights
js/ui/        demo (animaciones 3D giratorias), poses (posiciones y agarres), bodymap (mapa muscular), charts (gráficos)
js/views/     Pantallas
js/services/  sync y ai: puntos de extensión, inactivos
```

## Cómo decide el motor

- **Nivel real:** una pausa de más de 6 meses, no tener experiencia en gimnasio o hacer pocas flexiones reducen el nivel declarado.
- **Etapas:** adaptación (65 % del volumen, RIR 4), construcción (82 %, RIR 3) y progresión (100 %). Subir de etapa siempre requiere tu aprobación.
- **Volumen:** series por músculo y semana. El trabajo indirecto cuenta la mitad. Estrés, mal sueño, trabajo físico y edad lo reducen.
- **Cargas:** la primera es una estimación conservadora. Después, doble progresión: primero repeticiones, luego peso.
- **Recuperación:** fatiga por músculo que decae con las horas, más lenta si duermes poco.
- **Calorías:** Mifflin-St Jeor, o Katch-McArdle si registras grasa corporal. Déficit máximo de 18 % o 500 kcal, nunca bajo el metabolismo basal, y desactivado para menores de 18, embarazo o peso bajo.

- **Test físico:** propone nuevas repeticiones y nivel, y pide permiso antes de aplicarlos.
- **Chequeo diario:** sueño, energía, cuerpo y estrés deciden entre normal, suave o descanso. Fiebre o dolor de lesión siempre dan descanso.
- **Menú:** respeta restricciones, alimentos eliminados y las bebidas que elijas. El café solo aparece si lo marcas.
- **Agua:** 32 ml por kg, 8 ml por minuto de entrenamiento y 500 ml con calor, entre 1.5 y 4 L. Se desactiva con problemas de corazón o riñón.
- **Excesos:** consejos según lo registrado. Nunca propone ayuno ni ejercicio de castigo.

Son reglas prácticas y estimaciones, no consejo médico.

## Modificar

- **Añadir un ejercicio desde la app:** Rutinas > Ejercicios > Crear mi ejercicio.
- **Añadirlo en el código:** una línea en `js/data/exercises.js`. Si necesita una animación nueva, una pose en `js/ui/poses.js`.
- **Publicar cambios:** cambia el texto `VERSION` en `sw.js`, o los teléfonos seguirán usando la copia guardada. Si añades archivos, agrégalos a `FILES`.
- **Probar en una computadora:** `python3 -m http.server` en esta carpeta y abre `http://localhost:8000`.
- **Nube:** implementa `{ push(cambios) }` y regístralo con `setAdapter()` en `js/services/sync.js`.
- **IA externa:** `configure('https://tu-servidor')` en `js/services/ai.js` y llama a `externalInsights()`. La clave va en tu servidor, nunca en la app.
