// 16. Caja de Juguetes — diorama low-poly, carrusel, sombras y HUD
import { ToyboxBlocks } from './toybox-blocks.js';
import { ToyboxCarousel } from './toybox-carousel.js';
import { ToyboxConfetti } from './toybox-confetti.js';

export class ToyboxWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.config = null;
        this.blocks = null;
        this.carousel = null;
        this.confetti = null;
        this.hud = null;
        this.lights = [];
        this.theta = 0;
        this.distance = 66;
        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.pitch = 0.35;
        this.mode = 1;
        this.modeNames = ['CALMO', 'ALEGRE', 'TURBINA'];
        this.modeSpeeds = [0.4, 1.0, 2.4];
        this.width = 0;
        this.height = 0;
    }

    // Configuración JSON con error explícito si la petición falla
    async fetchJSON(url, label) {
        let response;
        try {
            response = await fetch(url);
        } catch (error) {
            throw new Error('No se pudo cargar ' + label + ' (' + url + '): ' + error.message);
        }
        if (!response.ok) throw new Error(label + ': HTTP ' + response.status + ' al cargar ' + url);
        try {
            return await response.json();
        } catch (error) {
            throw new Error(label + ': JSON inválido (' + url + '): ' + error.message);
        }
    }

    // Los shaders se leen como texto; cualquier fallo se reporta con claridad
    loadShader(url) {
        return fetch(url)
            .then(r => {
                if (!r.ok) throw new Error('HTTP ' + r.status + ' al cargar ' + url);
                return r.text();
            })
            .catch(error => {
                throw new Error('No se pudo cargar el shader ' + url + ': ' + error.message);
            });
    }

    async init() {
        this.config = await this.fetchJSON('./worlds/world-16-toybox/toybox-data.json', 'toybox-data.json');
        const [vert, frag] = await Promise.all([
            this.loadShader('./worlds/world-16-toybox/toybox.vert'),
            this.loadShader('./worlds/world-16-toybox/toybox.frag')
        ]);

        const p = this.config.palette;
        this.scene.background = new THREE.Color(p.background);
        this.scene.fog = new THREE.Fog(p.background, 110, 230);

        const ambient = new THREE.AmbientLight(0xffffff, 0.85);
        const sun = new THREE.DirectionalLight(0xfff3e0, 1.1);
        sun.position.set(38, 70, 30);
        sun.castShadow = true;
        sun.shadow.mapSize.set(1024, 1024);
        sun.shadow.camera.left = -70;
        sun.shadow.camera.right = 70;
        sun.shadow.camera.top = 70;
        sun.shadow.camera.bottom = -70;
        sun.shadow.camera.far = 220;
        const fill = new THREE.PointLight(p.blue, 0.9, 160, 2);
        fill.position.set(-35, 22, -25);
        this.lights = [ambient, sun, fill];
        this.lights.forEach(light => this.scene.add(light));

        this.blocks = new ToyboxBlocks(this.scene, this.config.blocks, p);
        this.blocks.init();

        this.carousel = new ToyboxCarousel(this.scene, this.config.carousel, p, vert, frag);
        this.carousel.init();

        this.confetti = new ToyboxConfetti(this.scene, this.config.confetti, p);
        this.confetti.init();

        this.hud = new ToyboxHUD();
        this.hud.init();

        this.distance = this.config.camera.distance;
        this.bindInputs();
        this.camera.position.set(0, 22, this.distance);
        this.camera.lookAt(0, 4, 0);
    }

    bindInputs() {
        const canvas = this.renderer.domElement;
        this.onDown = event => {
            this.isDragging = true;
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onUp = () => { this.isDragging = false; };
        this.onMove = event => {
            if (!this.isDragging) return;
            this.theta -= (event.clientX - this.lastX) * 0.005;
            this.pitch = Math.max(-0.05, Math.min(1.0, this.pitch + (event.clientY - this.lastY) * 0.003));
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onWheel = event => {
            this.distance = Math.max(this.config.camera.minDistance,
                Math.min(this.config.camera.maxDistance, this.distance + event.deltaY * 0.06));
            event.preventDefault();
        };
        this.onKey = event => {
            const modes = { Digit1: 0, Digit2: 1, Digit3: 2 };
            if (event.code in modes) {
                this.mode = modes[event.code];
                this.hud?.update(0, this.modeNames[this.mode]);
            }
        };
        canvas.addEventListener('pointerdown', this.onDown);
        window.addEventListener('pointerup', this.onUp);
        window.addEventListener('pointermove', this.onMove);
        canvas.addEventListener('wheel', this.onWheel, { passive: false });
        window.addEventListener('keydown', this.onKey);
    }

    update(delta, elapsed) {
        const speed = this.modeSpeeds[this.mode];
        this.blocks?.update(delta, elapsed);
        this.carousel?.update(delta, elapsed, speed);
        this.confetti?.update(delta, elapsed);

        this.theta += delta * this.config.camera.orbitSpeed * 0.15 * speed;
        const cp = Math.cos(this.pitch);
        this.camera.position.set(
            Math.sin(this.theta) * cp * this.distance,
            Math.sin(this.pitch) * this.distance + 8,
            Math.cos(this.theta) * cp * this.distance
        );
        this.camera.lookAt(0, 4, 0);
        this.hud?.update(elapsed, this.modeNames[this.mode]);
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
    }

    dispose() {
        const canvas = this.renderer.domElement;
        canvas.removeEventListener('pointerdown', this.onDown);
        window.removeEventListener('pointerup', this.onUp);
        window.removeEventListener('pointermove', this.onMove);
        window.removeEventListener('wheel', this.onWheel);
        window.removeEventListener('keydown', this.onKey);
        this.blocks?.dispose();
        this.carousel?.dispose();
        this.confetti?.dispose();
        this.hud?.dispose();
        this.lights.forEach(light => this.scene.remove(light));
        this.lights = [];
    }
}

// HUD propio del diorama de juguetes
class ToyboxHUD {
    init() {
        document.getElementById('toybox-hud-overlay')?.remove();
        document.getElementById('toybox-hud-style')?.remove();
        const overlay = document.createElement('div');
        overlay.id = 'toybox-hud-overlay';
        overlay.innerHTML = `
            <div class="toybox-panel">
                <h3>🧸 CAJA DE JUGUETES</h3>
                <p>Diorama low-poly · Carrusel pastel</p>
                <div class="toybox-status">MODO: <span id="toybox-mode">ALEGRE</span></div>
                <div class="toybox-help">ARRASTRA · RUEDA = ZOOM · 1/2/3 = VELOCIDAD</div>
            </div>`;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'toybox-hud-style';
        style.textContent = `
            #toybox-hud-overlay { position:fixed; top:76px; left:25px; z-index:20; pointer-events:none;
                font-family:'Trebuchet MS',sans-serif; color:#5b3c46; }
            .toybox-panel { background:rgba(255,248,242,.9); border:2px solid #ffb3c6; padding:14px 18px;
                border-radius:14px; width:310px; box-shadow:0 8px 24px rgba(255,140,170,.28); }
            .toybox-panel h3 { color:#e8739b; font-size:.95rem; margin-bottom:6px; }
            .toybox-panel p { font-size:.72rem; color:#9d8189; margin-bottom:8px; }
            .toybox-status { font-size:.75rem; color:#e8739b; font-weight:bold; }
            #toybox-mode { color:#7cbf9b; }
            .toybox-help { margin-top:8px; font-size:.62rem; color:#b39aa2; }
        `;
        document.head.appendChild(style);
        this.overlay = overlay;
    }

    update(elapsed, mode) {
        const el = document.getElementById('toybox-mode');
        if (el && mode) el.textContent = mode;
    }

    dispose() {
        this.overlay?.remove();
        document.getElementById('toybox-hud-style')?.remove();
    }
}
