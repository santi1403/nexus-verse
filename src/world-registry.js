/**
 * NEXUS-VERSE // Registro de universos
 * Cada universo se carga de forma perezosa (dynamic import) para que un fallo
 * en un módulo no tumbe el resto de la aplicación.
 */
// String de versión: se añade a los imports dinámicos para evitar caché de módulos borrados/actualizados.
export const NEXUS_VERSION = 'nx-2026-11-27-pro2';

export const WORLDS = [
    {
        id: 1,
        folder: 'worlds/world-01-cyberpunk',
        name: '01. Mundo Abierto Cyberpunk 3D',
        badge: 'WORLD 01: CYBERPUNK',
        accent: '#00f3ff',
        hints: [
            ['W A S D', 'Mover / Volar'],
            ['ESPACIO / SHIFT', 'Subir / Bajar'],
            ['MOUSE', 'Girar Cámara Orbital'],
            ['E', 'Interactuar con Holograma']
        ],
        load: () => import('../worlds/world-01-cyberpunk/cyberpunk-world.js?v=' + NEXUS_VERSION).then(m => m.CyberpunkWorld)
    },
    {
        id: 2,
        folder: 'worlds/world-02-solar',
        name: '02. Sistema Solar Gravitacional',
        badge: 'WORLD 02: SISTEMA SOLAR',
        accent: '#ffaa00',
        hints: [
            ['W / S', 'Acelerar / Frenar'],
            ['A / D', 'Girar Nave'],
            ['Q / E', 'Alabeo Lateral'],
            ['CÁMARA', 'Tercera Persona Automática']
        ],
        load: () => import('../worlds/world-02-solar/solar-world.js?v=' + NEXUS_VERSION).then(m => m.SolarWorld)
    },
    {
        id: 3,
        folder: 'worlds/world-03-museum',
        name: '03. Museo Virtual GLSL',
        badge: 'WORLD 03: GLSL MUSEUM',
        accent: '#00ff66',
        hints: [
            ['CLICK', 'Capturar Ratón'],
            ['W A S D', 'Caminar por la Galería'],
            ['MOUSE', 'Mirar Alrededor'],
            ['ESC', 'Liberar Ratón']
        ],
        load: () => import('../worlds/world-03-museum/museum-world.js?v=' + NEXUS_VERSION).then(m => m.MuseumWorld)
    },
    {
        id: 4,
        folder: 'worlds/world-04-audio',
        name: '04. Visualizador Audio Reactivo',
        badge: 'WORLD 04: AUDIO REACTIVE',
        accent: '#ff0055',
        hints: [
            ['BOTÓN HUD', 'Activar Sintetizador'],
            ['CÁMARA', 'Órbita Cinematográfica'],
            ['ESCALA', 'Terreno Reactivo a Bass / Treble']
        ],
        load: () => import('../worlds/world-04-audio/audio-world.js?v=' + NEXUS_VERSION).then(m => m.AudioWorld)
    },
    {
        id: 5,
        folder: 'worlds/world-05-os',
        name: '05. Escritorio OS Futurista',
        badge: 'WORLD 05: NEXUS-OS',
        accent: '#00a2ff',
        hints: [
            ['CLICK', 'Capturar Ratón'],
            ['W A S D', 'Moverse por el Escritorio'],
            ['MOUSE', 'Mirar Ventanas Holográficas'],
            ['ESC', 'Liberar Ratón']
        ],
        load: () => import('../worlds/world-05-os/os-world.js?v=' + NEXUS_VERSION).then(m => m.OSWorld)
    },
    {
        id: 6,
        folder: 'worlds/world-06-fluids',
        name: '06. Arenero Física de Fluidos',
        badge: 'WORLD 06: FLUID PHYSICS',
        accent: '#22e0ff',
        hints: [
            ['ARRASTRAR', 'Orbitar Cámara'],
            ['RUEDA', 'Zoom'],
            ['FÍSICA', 'SPH-Lite en Tiempo Real'],
            ['HUD', 'Partículas / Viscosidad']
        ],
        load: () => import('../worlds/world-06-fluids/fluid-world.js?v=' + NEXUS_VERSION).then(m => m.FluidWorld)
    },
    {
        id: 7,
        folder: 'worlds/world-07-synthwave',
        name: '07. Carreras Synthwave F-Zero',
        badge: 'WORLD 07: SYNTHWAVE GP',
        accent: '#ff2d95',
        hints: [
            ['W / S', 'Acelerar / Frenar'],
            ['A / D', 'Cambiar de Carril'],
            ['C', 'Autopiloto ON / OFF'],
            ['R', 'Reiniciar Carrera']
        ],
        load: () => import('../worlds/world-07-synthwave/synthwave-world.js?v=' + NEXUS_VERSION).then(m => m.SynthwaveWorld)
    },
    {
        id: 8,
        folder: 'worlds/world-08-fractals',
        name: '08. Explorador Fractales 3D',
        badge: 'WORLD 08: FRACTAL LAB',
        accent: '#bd00ff',
        hints: [
            ['ARRASTRAR', 'Orbitar Fractal'],
            ['RUEDA', 'Zoom'],
            ['1 / 2 / 3', 'Cambiar Fractal'],
            ['R', 'Reiniciar Vista']
        ],
        load: () => import('../worlds/world-08-fractals/fractal-world.js?v=' + NEXUS_VERSION).then(m => m.FractalWorld)
    },
    {
        id: 9,
        folder: 'worlds/world-09-satellites',
        name: '09. Tráfico Satelital Global',
        badge: 'WORLD 09: SAT-NET',
        accent: '#2b7bff',
        hints: [
            ['ARRASTRAR', 'Orbitar el Globo'],
            ['RUEDA', 'Zoom'],
            ['ENLACES', 'Malla Satelital Dinámica'],
            ['HUD', 'Telemetría en Vivo']
        ],
        load: () => import('../worlds/world-09-satellites/satellite-world.js?v=' + NEXUS_VERSION).then(m => m.SatelliteWorld)
    },
    {
        id: 10,
        folder: 'worlds/world-10-hacking',
        name: '10. Hackeo Cuántico Redes',
        badge: 'WORLD 10: QUANTUM HACK',
        accent: '#ff2244',
        hints: [
            ['ARRASTRAR', 'Orbitar la Red'],
            ['RUEDA', 'Zoom'],
            ['ESCANEAR', 'Detectar Nodos'],
            ['INTRUSIÓN', 'Simular Ataque Cuántico']
        ],
        load: () => import('../worlds/world-10-hacking/hacking-world.js?v=' + NEXUS_VERSION).then(m => m.HackingWorld)
    },
    {
        id: 11,
        folder: 'worlds/world-11-void',
        name: '11. Catedral del Vacío',
        badge: 'WORLD 11: THE VOID',
        accent: '#bd7dff',
        grade: { tint: '#7d00ff', saturation: 1.15, contrast: 1.1 },
        hints: [
            ['ARRASTRAR', 'Orbitar la Catedral'],
            ['RUEDA', 'Zoom'],
            ['F', 'Portal al siguiente universo'],
            ['F9 / F10', 'Foto / Ocultar HUD']
        ],
        load: () => import('../worlds/world-11-void/void-world.js?v=' + NEXUS_VERSION).then(m => m.VoidWorld)
    }
];

export function getWorldEntry(id) {
    return WORLDS.find(world => world.id === Number(id)) || null;
}
