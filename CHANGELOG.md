# Changelog — NEXUS-VERSE

## 1.6.0 (2026-12-02)

### Añadido
- 20 nuevos universos jugables (30–49): mitología y vida real/historia — Olimpo de Zeus, Egipto de Ra, Asgard de Thor, Mictlán, Monte Fuji feudal, Roma de Marte, Atlántida, Amazonas, Vimana de Indra, Gran Muralla, Valhalla, Duat de Anubis, Machu Picchu, Río de Oshun, Pompeya, Kukulkán, Ártico de Sedna, Troya, Jerusalén antigua y Ragnarök.
- Cada mundo incluye: entrada, superficie caminable con astronauta, 4 balizas de datos, boss gigante mitológico con 3 puntos débiles disparables, misión, logro y portal.
- PlanetDive generalizado con textos configurables para reinos no planetarios.

## 1.5.0 (2026-12-02)

### Añadido
- Ocho universos de **viaje planetario** (22–29): Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano y Neptuno.
- Cada mundo muestra el planeta desde el espacio; clic o `E` aterriza en la superficie.
- En superficie aparece un **astronauta jugable**: `WASD` para caminar por todo el planeta, `Mouse` para mirar, `Space` saltar, `E` leer datos, `X` volver a órbita.
- Balizas de información con datos reales de NASA en la superficie; leerlas completa la misión del mundo.
- Misiones, logros, banda sonora y portales extendidos a los 29 universos.

## 1.4.0 (2026-12-01)

### Añadido
- **Banda sonora procedural por universo**: 21 paisajes sonoros únicos (osciladores, ruido filtrado, LFO y melodías) enrutados al bus maestro con fade al cambiar de mundo.
- Cada mundo tiene su propio tono de interacción `[E]`.

## 1.3.0 (2026-12-01)

### Cambiado
- Las 21 misiones ahora son **basadas en acciones reales** (activar nodos con `E`), no solo en tiempo de exploración.
- Cada universo tiene nodos interactivos propio con color, etiqueta y regeneración automática.

### Añadido
- `InteractionSystem` con prompt `[E]`, sonido de recolección, XP y registro de eventos en el perfil.

## 1.2.0 (2026-11-30)

### Añadido
- Diez universos nuevos con la misma arquitectura modular: 12 Forja de Neutrones, 13 Abismo Bioluminiscente, 14 Cuevas de Cristal, 15 Frente de Tormenta, 16 Diorama de Juguetes, 17 Laboratorio Temporal, 18 Carrera Gravedad Cero, 19 Laboratorio Biológico, 20 Eco del Desierto y 21 Núcleo NEXUS.
- El universo 21 funciona como hub: 21 portales circulares, uno por universo, activables con `ENTER`.
- Misiones, logros, colores de grading y portales extendidos a los 21 universos.

## 1.1.0 (2026-11-27)

### Añadido
- Portales interuniversales (tecla `F` / botón HUD) con salto cíclico 1→…→11→1.
- Universo 11 «Catedral del Vacío»: geometría procedural, shader de singularidad, partículas y cámara orbital.
- Color grading por universo (tinte, saturación, contraste), aberración cromática, grano y vignette en el compositor.
- Perfil de calidad «Ultra» con sombras PCF suaves y exposición HDR.
- Misiones por universo con barra de progreso, XP, niveles y récords de estancia.
- Modo foto (`F9` captura PNG, `F10` oculta HUD).
- Replay de cámara (`F7`, hasta 60 s) con congelación de la física.
- Tutorial interactivo en el primer acceso a cada universo.
- Accesibilidad: alto contraste, escala de texto y navegación por teclado.
- Tests E2E ampliados a 11 universos y a los nuevos sistemas transversales.

## 1.0.0 (2026-11-26)

### Añadido
- **AssetManager**: progreso real de carga, timeout de red y precarga de mundos vecinos.
- **Perfil persistente**: visitas, tiempo de juego y 14 logros en `localStorage`.
- **Panel de ajustes**: pausa global, calidad gráfica, volumen maestro, movimiento reducido, bloom y controles táctiles.
- **Diagnóstico**: FPS, draw calls, triángulos, texturas y sparkline con `F3`; exportación vía `NEXUS.exportDiagnostics()`.
- **AudioBus**: contexto WebAudio compartido, ganancia maestro, audio espacial y crossfade entre mundos.
- **Controles táctiles**: joystick virtual y botones de acción para móvil/tablet.
- **Post-procesado**: bloom, FXAA y vignette con compositor propio; activable desde ajustes.
- **Simulación de paso fijo** a 60 Hz, determinista e independiente del framerate.
- **CI/CD**: `tests/e2e.mjs` (Playwright, 10 universos) y `tests/static-check.mjs` con workflow en GitHub Actions.
- **Producción**: `server.py` con CSP, `nosniff`, `Cache-Control: no-cache` y `/health`; `Dockerfile` y `render.yaml` para Render.
- **Error boundary** global con registro estructurado (`NEXUS.getReport().errors`).

### Cambiado
- `app.js` usa compositor, simulación fija y sistemas transversales.
- Mundo 2: Sol más pequeño y menos saturado, corona corregida.

### Arreglado
- Caché de módulos dinámicos mitigada con versionado (`?v=`) y `Cache-Control: no-cache`.
