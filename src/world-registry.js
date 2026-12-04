/**
 * NEXUS-VERSE // Registro de universos
 * Cada universo se carga de forma perezosa (dynamic import) para que un fallo
 * en un módulo no tumbe el resto de la aplicación.
 */
// String de versión: se añade a los imports dinámicos para evitar caché de módulos borrados/actualizados.
export const NEXUS_VERSION = 'nx-2026-12-04-fpsfix38';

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
    },
    {
        id: 12,
        folder: 'worlds/world-12-neutron-forge',
        name: '12. Forja de Neutrones',
        badge: 'WORLD 12: NEUTRON FORGE',
        accent: '#ffaa00',
        grade: { tint: '#ffb347', saturation: 1.12, contrast: 1.1 },
        hints: [['ARRASTRAR', 'Orbitar el reactor'], ['RUEDA', 'Zoom'], ['F', 'Portal'], ['F9 / F10', 'Foto / HUD']],
        load: () => import('../worlds/world-12-neutron-forge/neutron-forge-world.js?v=' + NEXUS_VERSION).then(m => m.NeutronForgeWorld)
    },
    {
        id: 13,
        folder: 'worlds/world-13-abyss',
        name: '13. Abismo Bioluminiscente',
        badge: 'WORLD 13: THE ABYSS',
        accent: '#22e0ff',
        grade: { tint: '#39c9ff', saturation: 1.2, contrast: 1.08 },
        hints: [['ARRASTRAR', 'Orbitar el abismo'], ['RUEDA', 'Zoom'], ['F', 'Portal'], ['F9 / F10', 'Foto / HUD']],
        load: () => import('../worlds/world-13-abyss/abyss-world.js?v=' + NEXUS_VERSION).then(m => m.AbyssWorld)
    },
    {
        id: 14,
        folder: 'worlds/world-14-crystal-caves',
        name: '14. Cuevas de Cristal',
        badge: 'WORLD 14: CRYSTAL CAVES',
        accent: '#bd7dff',
        grade: { tint: '#b38cff', saturation: 1.18, contrast: 1.12 },
        hints: [['ARRASTRAR', 'Orbitar las cuevas'], ['RUEDA', 'Zoom'], ['F', 'Portal'], ['F9 / F10', 'Foto / HUD']],
        load: () => import('../worlds/world-14-crystal-caves/crystal-world.js?v=' + NEXUS_VERSION).then(m => m.CrystalWorld)
    },
    {
        id: 15,
        folder: 'worlds/world-15-storm',
        name: '15. Frente de Tormenta',
        badge: 'WORLD 15: STORM FRONT',
        accent: '#f3e600',
        grade: { tint: '#d8d0ff', saturation: 1.05, contrast: 1.18 },
        hints: [['ARRASTRAR', 'Orbitar la tormenta'], ['RUEDA', 'Zoom'], ['F', 'Portal'], ['F9 / F10', 'Foto / HUD']],
        load: () => import('../worlds/world-15-storm/storm-world.js?v=' + NEXUS_VERSION).then(m => m.StormWorld)
    },
    {
        id: 16,
        folder: 'worlds/world-16-toybox',
        name: '16. Diorama de Juguetes',
        badge: 'WORLD 16: TOYBOX',
        accent: '#ff8ab3',
        grade: { tint: '#ffd0e0', saturation: 1.25, contrast: 1.02 },
        hints: [['ARRASTRAR', 'Orbitar el diorama'], ['RUEDA', 'Zoom'], ['F', 'Portal'], ['F9 / F10', 'Foto / HUD']],
        load: () => import('../worlds/world-16-toybox/toybox-world.js?v=' + NEXUS_VERSION).then(m => m.ToyboxWorld)
    },
    {
        id: 17,
        folder: 'worlds/world-17-time-lab',
        name: '17. Laboratorio Temporal',
        badge: 'WORLD 17: TIME LAB',
        accent: '#00ffc8',
        grade: { tint: '#7affe4', saturation: 1.15, contrast: 1.1 },
        hints: [['ARRASTRAR', 'Orbitar la línea temporal'], ['RUEDA', 'Zoom'], ['F', 'Portal'], ['F9 / F10', 'Foto / HUD']],
        load: () => import('../worlds/world-17-time-lab/time-lab-world.js?v=' + NEXUS_VERSION).then(m => m.TimeLabWorld)
    },
    {
        id: 18,
        folder: 'worlds/world-18-zero-g',
        name: '18. Carrera Gravedad Cero',
        badge: 'WORLD 18: ZERO-G',
        accent: '#ff2d95',
        grade: { tint: '#ff79c6', saturation: 1.2, contrast: 1.14 },
        hints: [['W / S', 'Acelerar / Frenar'], ['A / D', 'Cambiar de carril'], ['F', 'Portal'], ['F9 / F10', 'Foto / HUD']],
        load: () => import('../worlds/world-18-zero-g/zero-g-world.js?v=' + NEXUS_VERSION).then(m => m.ZeroGWorld)
    },
    {
        id: 19,
        folder: 'worlds/world-19-bio-lab',
        name: '19. Laboratorio Biológico',
        badge: 'WORLD 19: BIO LAB',
        accent: '#00ff66',
        grade: { tint: '#70ff9e', saturation: 1.18, contrast: 1.08 },
        hints: [['ARRASTRAR', 'Orbitar el especimen'], ['RUEDA', 'Zoom'], ['F', 'Portal'], ['F9 / F10', 'Foto / HUD']],
        load: () => import('../worlds/world-19-bio-lab/bio-lab-world.js?v=' + NEXUS_VERSION).then(m => m.BioLabWorld)
    },
    {
        id: 20,
        folder: 'worlds/world-20-desert',
        name: '20. Eco del Desierto',
        badge: 'WORLD 20: DESERT ECHO',
        accent: '#ffaa55',
        grade: { tint: '#ffcf8c', saturation: 1.1, contrast: 1.12 },
        hints: [['ARRASTRAR', 'Orbitar el desierto'], ['RUEDA', 'Zoom'], ['F', 'Portal'], ['F9 / F10', 'Foto / HUD']],
        load: () => import('../worlds/world-20-desert/desert-world.js?v=' + NEXUS_VERSION).then(m => m.DesertWorld)
    },
    {
        id: 21,
        folder: 'worlds/world-21-nexus-core',
        name: '21. Núcleo NEXUS',
        badge: 'WORLD 21: NEXUS CORE',
        accent: '#00f3ff',
        grade: { tint: '#79dfff', saturation: 1.16, contrast: 1.1 },
        hints: [['ARRASTRAR', 'Orbitar el núcleo'], ['RUEDA', 'Zoom'], ['ENTER', 'Entrar al portal más cercano'], ['F', 'Portal siguiente']],
        load: () => import('../worlds/world-21-nexus-core/nexus-core-world.js?v=' + NEXUS_VERSION).then(m => m.NexusCoreWorld)
    },
    {
        id: 22,
        folder: 'worlds/world-22-mercury',
        name: '22. Mercurio // Viaje al núcleo',
        badge: 'WORLD 22: MERCURY DIVE',
        accent: '#ff8844',
        grade: { tint: '#ffc09a', saturation: 1.1, contrast: 1.12 },
        hints: [['CLICK / E', 'Aterrizar en el planeta'], ['WASD', 'Caminar por la superficie'], ['E', 'Leer dato'], ['X', 'Volver a órbita']],
        load: () => import('../worlds/world-22-mercury/mercury-world.js?v=' + NEXUS_VERSION).then(m => m.MercuryWorld)
    },
    {
        id: 23,
        folder: 'worlds/world-23-venus',
        name: '23. Venus // Invernadero',
        badge: 'WORLD 23: VENUS DIVE',
        accent: '#ffdd66',
        grade: { tint: '#ffe1a0', saturation: 1.15, contrast: 1.1 },
        hints: [['CLICK / E', 'Aterrizar en Venus'], ['WASD', 'Caminar por la superficie'], ['E', 'Leer dato'], ['X', 'Volver a órbita']],
        load: () => import('../worlds/world-23-venus/venus-world.js?v=' + NEXUS_VERSION).then(m => m.VenusWorld)
    },
    {
        id: 24,
        folder: 'worlds/world-24-earth',
        name: '24. La Tierra // Biosfera',
        badge: 'WORLD 24: EARTH DIVE',
        accent: '#00ffc8',
        grade: { tint: '#9cf8ff', saturation: 1.18, contrast: 1.08 },
        hints: [['CLICK / E', 'Aterrizar en la Tierra'], ['WASD', 'Caminar por la superficie'], ['E', 'Leer dato'], ['X', 'Volver a órbita']],
        load: () => import('../worlds/world-24-earth/earth-world.js?v=' + NEXUS_VERSION).then(m => m.EarthWorld)
    },
    {
        id: 25,
        folder: 'worlds/world-25-mars',
        name: '25. Marte // Colonia Ares',
        badge: 'WORLD 25: MARS DIVE',
        accent: '#ffaa55',
        grade: { tint: '#ffb27a', saturation: 1.12, contrast: 1.12 },
        hints: [['CLICK / E', 'Aterrizar en Marte'], ['WASD', 'Caminar por la superficie'], ['E', 'Leer dato'], ['X', 'Volver a órbita']],
        load: () => import('../worlds/world-25-mars/mars-world.js?v=' + NEXUS_VERSION).then(m => m.MarsWorld)
    },
    {
        id: 26,
        folder: 'worlds/world-26-jupiter',
        name: '26. Júpiter // Gigante Gaseoso',
        badge: 'WORLD 26: JUPITER DIVE',
        accent: '#ff8844',
        grade: { tint: '#ffd6a0', saturation: 1.15, contrast: 1.14 },
        hints: [['CLICK / E', 'Aterrizar en Júpiter'], ['WASD', 'Caminar por la superficie'], ['E', 'Leer dato'], ['X', 'Volver a órbita']],
        load: () => import('../worlds/world-26-jupiter/jupiter-world.js?v=' + NEXUS_VERSION).then(m => m.JupiterWorld)
    },
    {
        id: 27,
        folder: 'worlds/world-27-saturn',
        name: '27. Saturno // Anillos de hielo',
        badge: 'WORLD 27: SATURN DIVE',
        accent: '#ffeebb',
        grade: { tint: '#fff0c8', saturation: 1.1, contrast: 1.1 },
        hints: [['CLICK / E', 'Aterrizar en Saturno'], ['WASD', 'Caminar por la superficie'], ['E', 'Leer dato'], ['X', 'Volver a órbita']],
        load: () => import('../worlds/world-27-saturn/saturn-world.js?v=' + NEXUS_VERSION).then(m => m.SaturnWorld)
    },
    {
        id: 28,
        folder: 'worlds/world-28-uranus',
        name: '28. Urano // Gigante de hielo',
        badge: 'WORLD 28: URANUS DIVE',
        accent: '#88ffff',
        grade: { tint: '#b8ffff', saturation: 1.16, contrast: 1.1 },
        hints: [['CLICK / E', 'Aterrizar en Urano'], ['WASD', 'Caminar por la superficie'], ['E', 'Leer dato'], ['X', 'Volver a órbita']],
        load: () => import('../worlds/world-28-uranus/uranus-world.js?v=' + NEXUS_VERSION).then(m => m.UranusWorld)
    },
    {
        id: 29,
        folder: 'worlds/world-29-neptune',
        name: '29. Neptuno // Vientos supersónicos',
        badge: 'WORLD 29: NEPTUNE DIVE',
        accent: '#66ddff',
        grade: { tint: '#8fd9ff', saturation: 1.2, contrast: 1.14 },
        hints: [['CLICK / E', 'Aterrizar en Neptuno'], ['WASD', 'Caminar por la superficie'], ['E', 'Leer dato'], ['X', 'Volver a órbita']],
        load: () => import('../worlds/world-29-neptune/neptune-world.js?v=' + NEXUS_VERSION).then(m => m.NeptuneWorld)
    }
    ,{
        id: 30,
        folder: 'worlds/world-30-olympus-zeus',
        name: '30. Olimpo de Zeus // Trono del Rayo',
        badge: 'WORLD 30: OLYMPUS',
        accent: '#ffd966',
        grade: { tint: '#ffe8a3', saturation: 1.18, contrast: 1.12 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-30-olympus-zeus/olympus-zeus-world.js?v=' + NEXUS_VERSION).then(m => m.OlympusZeusWorld)
    }
    ,{
        id: 31,
        folder: 'worlds/world-31-egypt-ra',
        name: '31. Egipto de Ra // Sol Eterno',
        badge: 'WORLD 31: RA',
        accent: '#ffb300',
        grade: { tint: '#ffd27a', saturation: 1.2, contrast: 1.14 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-31-egypt-ra/egypt-ra-world.js?v=' + NEXUS_VERSION).then(m => m.EgyptRaWorld)
    }
    ,{
        id: 32,
        folder: 'worlds/world-32-asgard-thor',
        name: '32. Asgard de Thor // Reino del Trueno',
        badge: 'WORLD 32: ASGARD',
        accent: '#66ccff',
        grade: { tint: '#b0e4ff', saturation: 1.15, contrast: 1.16 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-32-asgard-thor/asgard-thor-world.js?v=' + NEXUS_VERSION).then(m => m.AsgardThorWorld)
    }
    ,{
        id: 33,
        folder: 'worlds/world-33-mictlan',
        name: '33. Mictlán // Inframundo Azteca',
        badge: 'WORLD 33: MICTLÁN',
        accent: '#ff5533',
        grade: { tint: '#ff9980', saturation: 1.2, contrast: 1.18 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-33-mictlan/mictlan-world.js?v=' + NEXUS_VERSION).then(m => m.MictlanWorld)
    }
    ,{
        id: 34,
        folder: 'worlds/world-34-fuji-feudal',
        name: '34. Monte Fuji // Japón Feudal',
        badge: 'WORLD 34: FUJI',
        accent: '#ff88aa',
        grade: { tint: '#ffd0e0', saturation: 1.15, contrast: 1.08 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-34-fuji-feudal/fuji-feudal-world.js?v=' + NEXUS_VERSION).then(m => m.FujiFeudalWorld)
    }
    ,{
        id: 35,
        folder: 'worlds/world-35-rome-mars',
        name: '35. Roma de Marte // Imperio Eterno',
        badge: 'WORLD 35: ROME',
        accent: '#ff6644',
        grade: { tint: '#ffb090', saturation: 1.15, contrast: 1.14 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-35-rome-mars/rome-mars-world.js?v=' + NEXUS_VERSION).then(m => m.RomeMarsWorld)
    }
    ,{
        id: 36,
        folder: 'worlds/world-36-atlantis',
        name: '36. Atlántida // Reino Sumergido',
        badge: 'WORLD 36: ATLANTIS',
        accent: '#44ddff',
        grade: { tint: '#90e8ff', saturation: 1.2, contrast: 1.1 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-36-atlantis/atlantis-world.js?v=' + NEXUS_VERSION).then(m => m.AtlantisWorld)
    }
    ,{
        id: 37,
        folder: 'worlds/world-37-amazon-jungle',
        name: '37. Amazonas // Pulmón del Mundo',
        badge: 'WORLD 37: AMAZON',
        accent: '#44ff88',
        grade: { tint: '#90ffb8', saturation: 1.22, contrast: 1.08 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-37-amazon-jungle/amazon-jungle-world.js?v=' + NEXUS_VERSION).then(m => m.AmazonJungleWorld)
    }
    ,{
        id: 38,
        folder: 'worlds/world-38-indra-vimana',
        name: '38. Vimana de Indra // Cielo Hindú',
        badge: 'WORLD 38: INDRA',
        accent: '#ffcc44',
        grade: { tint: '#ffe79a', saturation: 1.18, contrast: 1.12 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-38-indra-vimana/indra-vimana-world.js?v=' + NEXUS_VERSION).then(m => m.IndraVimanaWorld)
    }
    ,{
        id: 39,
        folder: 'worlds/world-39-great-wall',
        name: '39. Gran Muralla // Dragón de Piedra',
        badge: 'WORLD 39: GREAT WALL',
        accent: '#ff8844',
        grade: { tint: '#ffc898', saturation: 1.12, contrast: 1.12 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-39-great-wall/great-wall-world.js?v=' + NEXUS_VERSION).then(m => m.GreatWallWorld)
    }
    ,{
        id: 40,
        folder: 'worlds/world-40-valhalla',
        name: '40. Valhalla // Salón de los Caídos',
        badge: 'WORLD 40: VALHALLA',
        accent: '#ffdd88',
        grade: { tint: '#ffeab0', saturation: 1.12, contrast: 1.1 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-40-valhalla/valhalla-world.js?v=' + NEXUS_VERSION).then(m => m.ValhallaWorld)
    }
    ,{
        id: 41,
        folder: 'worlds/world-41-anubis-duat',
        name: '41. Duat de Anubis // Juicio Eterno',
        badge: 'WORLD 41: DUAT',
        accent: '#66ffcc',
        grade: { tint: '#a8ffe0', saturation: 1.15, contrast: 1.15 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-41-anubis-duat/anubis-duat-world.js?v=' + NEXUS_VERSION).then(m => m.AnubisDuatWorld)
    }
    ,{
        id: 42,
        folder: 'worlds/world-42-machu-picchu',
        name: '42. Machu Picchu // Ciudad del Sol',
        badge: 'WORLD 42: MACHU PICCHU',
        accent: '#88dd66',
        grade: { tint: '#c0f0a0', saturation: 1.15, contrast: 1.1 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-42-machu-picchu/machu-picchu-world.js?v=' + NEXUS_VERSION).then(m => m.MachuPicchuWorld)
    }
    ,{
        id: 43,
        folder: 'worlds/world-43-oshun-river',
        name: '43. Río de Oshun // Oro Yoruba',
        badge: 'WORLD 43: OSHUN',
        accent: '#ffcc33',
        grade: { tint: '#ffe680', saturation: 1.22, contrast: 1.08 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-43-oshun-river/oshun-river-world.js?v=' + NEXUS_VERSION).then(m => m.OshunRiverWorld)
    }
    ,{
        id: 44,
        folder: 'worlds/world-44-pompeii-vesuvius',
        name: '44. Pompeya // Furia del Vesubio',
        badge: 'WORLD 44: POMPEII',
        accent: '#ff6633',
        grade: { tint: '#ffb090', saturation: 1.18, contrast: 1.16 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-44-pompeii-vesuvius/pompeii-vesuvius-world.js?v=' + NEXUS_VERSION).then(m => m.PompeiiVesuviusWorld)
    }
    ,{
        id: 45,
        folder: 'worlds/world-45-kukulkan-pyramid',
        name: '45. Kukulkán // Pirámide del Viento',
        badge: 'WORLD 45: KUKULKAN',
        accent: '#66ffaa',
        grade: { tint: '#b0ffd0', saturation: 1.18, contrast: 1.12 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-45-kukulkan-pyramid/kukulkan-pyramid-world.js?v=' + NEXUS_VERSION).then(m => m.KukulkanPyramidWorld)
    }
    ,{
        id: 46,
        folder: 'worlds/world-46-sedna-arctic',
        name: '46. Ártico de Sedna // Reina del Hielo',
        badge: 'WORLD 46: SEDNA',
        accent: '#88ddff',
        grade: { tint: '#b8eeff', saturation: 1.1, contrast: 1.14 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-46-sedna-arctic/sedna-arctic-world.js?v=' + NEXUS_VERSION).then(m => m.SednaArcticWorld)
    }
    ,{
        id: 47,
        folder: 'worlds/world-47-troy-war',
        name: '47. Troya // Guerra de Héroes',
        badge: 'WORLD 47: TROY',
        accent: '#ffaa44',
        grade: { tint: '#ffd0a0', saturation: 1.15, contrast: 1.15 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-47-troy-war/troy-war-world.js?v=' + NEXUS_VERSION).then(m => m.TroyWarWorld)
    }
    ,{
        id: 48,
        folder: 'worlds/world-48-jerusalem-ancient',
        name: '48. Jerusalén Antigua // Ciudad de Luz',
        badge: 'WORLD 48: JERUSALEM',
        accent: '#ffe088',
        grade: { tint: '#fff0c0', saturation: 1.1, contrast: 1.1 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-48-jerusalem-ancient/jerusalem-ancient-world.js?v=' + NEXUS_VERSION).then(m => m.JerusalemAncientWorld)
    }
    ,{
        id: 49,
        folder: 'worlds/world-49-ragnarok',
        name: '49. Ragnarök // Fin de los Mundos',
        badge: 'WORLD 49: RAGNAROK',
        accent: '#ff4422',
        grade: { tint: '#ff9980', saturation: 1.25, contrast: 1.2 },
        hints: [['CLICK / E', 'Entrar al reino'], ['WASD', 'Caminar'], ['CLIC', 'Disparar al boss'], ['X', 'Volver']],
        load: () => import('../worlds/world-49-ragnarok/ragnarok-world.js?v=' + NEXUS_VERSION).then(m => m.RagnarokWorld)
    }
];

export function getWorldEntry(id) {
    return WORLDS.find(world => world.id === Number(id)) || null;
}
