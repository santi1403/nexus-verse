# NEXUS-VERSE · 49 universos 3D

Sitio web estático (HTML + CSS + JavaScript ES modules + Three.js r128 local). Cuarenta y nueve universos 3D cargados de forma perezosa con `window.NEXUS` como API de depuración.

Los universos 22–29 son viajes a los planetas del sistema solar (NASA). Los universos 30–49 son reinos míticos e históricos (dioses, civilizaciones y lugares reales) con la misma mecánica jugable: entrar, caminar con WASD, leer 4 datos con `E`, y derrotar un boss gigante disparando a 3 puntos débiles con clic. Vuelves con `X`.

## Estructura

- `index.html`, `manifest.json`, `server.py` (raíz)
- `vendor/three.min.js` (Three.js r128, sin CDN)
- `src/` — motor, sistemas y UI (`core/`, `systems/`, `ui/`)
- `worlds/world-01-cyberpunk/` … `worlds/world-49-ragnarok/` (un módulo por universo)

## Arrancar en local

Desde la carpeta del proyecto:

```powershell
python -m http.server 8123 --bind 127.0.0.1
```

Abre http://127.0.0.1:8123/index.html

> No abras `index.html` con doble clic (`file://`): los módulos ES y `fetch` necesitan HTTP.

## Controles generales

Cada universo tiene su propio HUD con sus controles; en la esquina inferior izquierda aparecen las teclas del mundo activo. El desplegable de arriba cambia entre universos.

## Probar los 49 universos en el navegador

```js
await window.NEXUS.loadWorld(2);
window.NEXUS.status; // { ready, activeId, activeName, fps, objects }
```

## Subir a GitHub

1. Entra a https://github.com/new y crea un repositorio (por ejemplo `nexus-verse`). **No** marques "Add a README".
2. En PowerShell, dentro de esta carpeta:

```powershell
git init
git add .
git commit -m "NEXUS-VERSE: 10 universos 3D + Docker para Render"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/nexus-verse.git
git push -u origin main
```

Si `git add .` muestra archivos que no quieres, revisa `.gitignore`.

## Desplegar en Render

Opción A — Blueprint (recomendada):
1. Sube `render.yaml` al repo (ya está incluido).
2. En Render → **New** → **Blueprint** → conecta el repo de GitHub → **Apply**.

Opción B — Manual:
1. Render → **New** → **Web Service** → conecta el repo.
2. Environment: **Docker**.
3. Dockerfile path: `./Dockerfile`.
4. Plan: Free.
5. Render inyecta `PORT` (normalmente `10000`); el `CMD` del Dockerfile lo respeta.
6. Health check path: `/health`.
7. **Create Web Service**.

El contenedor sirve los archivos estáticos con `server.py` (Python estándar) enlazado a `0.0.0.0`, con cabeceras de seguridad, caché de revalidación y endpoint `/health` para Render.

## Sistemas profesionales incluidos

- **AssetManager**: progreso real de carga y precarga de mundos vecinos.
- **Perfil**: logros y visitas persistentes en `localStorage`.
- **Ajustes**: pausa global, calidad, volumen, movimiento reducido, bloom y controles táctiles (`O` / botón ⚙).
- **Diagnóstico**: FPS, draw calls y triángulos en vivo con `F3`.
- **AudioBus + Soundscape**: bus maestro WebAudio con crossfade y 21 paisajes sonoros procedurales únicos (uno por universo), con melodías y sonido de interacción propio.
- **TouchControls**: joystick y botones para móvil.
- **PostFX**: bloom, FXAA y vignette (conmutable en ajustes).
- **Física de paso fijo** a 60 Hz para simulaciones estables.
- **CI**: tests E2E con Playwright en `.github/workflows/ci.yml`.
- **Seguridad**: CSP, `nosniff`, `health check` y errores estructurados.

### Segunda tanda (11 universos)
- **Portales interuniversales**: anillo flotante delante de la cámara; `F` o clic salta al siguiente universo (cíclico 1→…→11→1).
- **Universo 11 · Catedral del Vacío**: arquitectura procedural, singularidad shader, 4200 partículas y órbita con ratón.
- **Color grading por mundo**: tinte, saturación, contraste, aberración cromática, grano y vignette.
- **Calidad Ultra**: sombras PCF suaves y exposición HDR alta.
- **Misiones y XP jugables**: cada universo tiene nodos interactivos `[E]`, misión de acciones reales, barra de progreso, sonido y recompensa en el perfil.
- **Modo foto**: `F9` descarga PNG, `F10` oculta el HUD.
- **Replay de cámara**: `F7` graba/reproduce hasta 60 s.
- **Tutorial guiado**: primer acceso a cada universo con sus controles.
- **Récords y niveles**: mejor tiempo por universo y nivel por XP en ajustes.
- **Accesibilidad**: alto contraste, escala de texto y navegación por teclado.

## Notas

- Los módulos llevan parámetros de versión (`?v=`) para evitar caché de navegador al actualizar.
- No hay dependencias de build: `Dockerfile` solo copia el repo y lanza el servidor.
