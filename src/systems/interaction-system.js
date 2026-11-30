/**
 * NEXUS-VERSE // Sistema de interacción transversal
 * Coloca nodos interactivos delante de la cámara en CADA universo. Al acercarse
 * (estar en el cono central) se muestra [E] y al activarlos se registra una
 * acción real para la misión del mundo. Los nodos se regeneran para poder
 * seguir jugando indefinidamente.
 */

const WORLD_FLAVOR = {
    1:  { label: 'HUELLA NEÓN', color: '#00f3ff', glyph: '◈' },
    2:  { label: 'SIGNAL SOLAR', color: '#ffaa00', glyph: '✦' },
    3:  { label: 'EXHIBITO GLSL', color: '#00ff66', glyph: '▣' },
    4:  { label: 'PULSO DE AUDIO', color: '#ff0055', glyph: '♫' },
    5:  { label: 'PROCESO OS', color: '#00a2ff', glyph: '▤' },
    6:  { label: 'MUESTRA DE FLUIDO', color: '#22e0ff', glyph: '◉' },
    7:  { label: 'TURBO SYNTHWAVE', color: '#ff2d95', glyph: '⏵' },
    8:  { label: 'SEMILLA FRACTAL', color: '#bd00ff', glyph: '✳' },
    9:  { label: 'ENLACE SATELITAL', color: '#2b7bff', glyph: '✧' },
    10: { label: 'PAQUETE CUÁNTICO', color: '#ff2244', glyph: '⌘' },
    11: { label: 'ECOS DEL VACÍO', color: '#bd7dff', glyph: '◇' },
    12: { label: 'NÚCLEO DE FORJA', color: '#ffaa00', glyph: '⚙' },
    13: { label: 'BIOLUZ ABISAL', color: '#22e0ff', glyph: '❖' },
    14: { label: 'FRAGMENTO DE CRISTAL', color: '#bd7dff', glyph: '◆' },
    15: { label: 'CARGAS ELÉCTRICAS', color: '#f3e600', glyph: '⚡' },
    16: { label: 'PIEZA DE JUGUETE', color: '#ff8ab3', glyph: '★' },
    17: { label: 'ANCLA TEMPORAL', color: '#00ffc8', glyph: '⧗' },
    18: { label: 'ANILLO ZERO-G', color: '#ff2d95', glyph: '◎' },
    19: { label: 'CÉLULA VIVA', color: '#00ff66', glyph: '❋' },
    20: { label: 'ECO DEL DESIERTO', color: '#ffaa55', glyph: '☼' },
    21: { label: 'FRAGMENTO NEXUS', color: '#00f3ff', glyph: '✺' }
};

const NODE_OFFSETS = [
    [-2.3, 0.2, 0], [2.3, 0.2, 0], [0, 1.7, 0], [0, -1.5, 0], [1.2, 0.9, 0]
];

export class InteractionSystem {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.camera = engine.camera;
        this.group = new THREE.Group();
        this.nodes = [];
        this.worldId = null;
        this.flavor = WORLD_FLAVOR[1];
        this.prompt = null;
        this.actionCount = 0;
        this.onAction = null;
        this.forward = new THREE.Vector3();
        this.right = new THREE.Vector3();
        this.up = new THREE.Vector3(0, 1, 0);
        this.target = new THREE.Vector3();
        this.selected = null;
        this.time = 0;
    }

    init() {
        if (this.group.parent) return;
        this.scene.add(this.group);

        const geo = new THREE.IcosahedronGeometry(0.62, 1);
        const glowGeo = new THREE.SphereGeometry(0.95, 12, 10);
        NODE_OFFSETS.forEach((offset, i) => {
            const mat = new THREE.MeshStandardMaterial({
                color: this.flavor.color, emissive: this.flavor.color, emissiveIntensity: 1.2,
                metalness: 0.5, roughness: 0.25, transparent: true, opacity: 0.95, depthTest: false
            });
            const node = new THREE.Mesh(geo, mat);
            node.renderOrder = 850;
            node.userData = { offset, index: i, respawnAt: 0, phase: Math.random() * 6.28 };

            const glowMat = new THREE.MeshBasicMaterial({
                color: this.flavor.color, transparent: true, opacity: 0.18,
                depthTest: false, blending: THREE.AdditiveBlending
            });
            const glow = new THREE.Mesh(glowGeo, glowMat);
            glow.renderOrder = 849;
            node.add(glow);

            this.group.add(node);
            this.nodes.push(node);
        });

        const prompt = document.createElement('button');
        prompt.id = 'interaction-prompt';
        prompt.innerHTML = '<span class="interact-key">[E]</span> <span id="interaction-label">INTERACTUAR</span>';
        document.body.appendChild(prompt);
        this.prompt = prompt;
        prompt.addEventListener('click', () => this.activate());

        this.onKeyDown = event => {
            if ((event.code === 'KeyE' || event.code === 'KeyG') && !event.repeat) {
                const modal = document.getElementById('holo-modal');
                if (modal && !modal.classList.contains('hidden')) return;
                event.preventDefault();
                this.activate();
            }
        };
        window.addEventListener('keydown', this.onKeyDown);
    }

    setWorld(worldId) {
        this.worldId = Number(worldId);
        this.flavor = WORLD_FLAVOR[this.worldId] || WORLD_FLAVOR[1];
        this.actionCount = 0;
        this.selected = null;
        this.nodes.forEach(node => {
            node.material.color.set(this.flavor.color);
            node.material.emissive.set(this.flavor.color);
            node.children[0].material.color.set(this.flavor.color);
            node.visible = true;
            node.userData.respawnAt = 0;
        });
        const label = document.getElementById('interaction-label');
        if (label) label.textContent = this.flavor.label;
        if (this.prompt) this.prompt.classList.remove('visible');
        if (this.group && !this.scene.children.includes(this.group)) this.scene.add(this.group);
    }

    update(delta, elapsed) {
        if (!this.group.visible && this.nodes.length) return;
        this.time = elapsed;
        this.camera.getWorldDirection(this.forward);
        this.right.crossVectors(this.forward, this.up).normalize();

        let best = null;
        let bestScore = -Infinity;
        this.nodes.forEach(node => {
            if (!node.visible) {
                if (elapsed >= node.userData.respawnAt) {
                    node.visible = true;
                    node.userData.offset = [
                        (Math.random() - 0.5) * 5.5,
                        (Math.random() - 0.5) * 3.6,
                        0
                    ];
                }
                return;
            }
            this.target.copy(this.camera.position)
                .addScaledVector(this.forward, 8.5)
                .addScaledVector(this.right, node.userData.offset[0])
                .addScaledVector(this.up, node.userData.offset[1]);
            node.position.lerp(this.target, Math.min(1, delta * 6));
            node.lookAt(this.camera.position);
            node.material.emissiveIntensity = 1.0 + Math.sin(elapsed * 3 + node.userData.phase) * 0.45;
            node.children[0].material.opacity = 0.14 + Math.sin(elapsed * 2 + node.userData.phase) * 0.08;

            const d = node.position.distanceTo(this.camera.position);
            const score = 1 / (1 + d) + (node.userData.index === 4 ? 0.02 : 0);
            if (score > bestScore) { bestScore = score; best = node; }
        });

        this.selected = best;
        if (this.prompt) {
            this.prompt.classList.toggle('visible', !!best && !this.engine.loading);
        }
    }

    activate() {
        if (!this.selected || this.engine.loading || this.engine.settings?.paused) return;
        const node = this.selected;
        node.visible = false;
        node.userData.respawnAt = this.time + 2.5;
        this.actionCount++;
        if (this.engine.soundscape) this.engine.soundscape.playAction(this.actionCount);
        else this.engine.audioBus.playTone({ frequency: 520 + Math.min(this.actionCount, 12) * 45, type: 'triangle', duration: 0.22, gain: 0.1 });
        this.onAction?.(this.worldId, 1);
        this.prompt?.classList.remove('visible');
        this.selected = null;
    }

    getInfo() {
        return { worldId: this.worldId, actions: this.actionCount, nodes: this.nodes.length, label: this.flavor.label };
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        this.scene.remove(this.group);
        this.nodes.forEach(n => {
            n.geometry?.dispose();
            n.material?.dispose();
            n.children.forEach(c => { c.geometry?.dispose(); c.material?.dispose(); });
        });
        this.nodes = [];
        this.prompt?.remove();
    }
}
