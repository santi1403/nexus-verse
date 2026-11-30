// 13. Abismo Bioluminiscente — coral, criaturas, burbujas y niebla volumétrica
import { AbyssCoral } from './abyss-coral.js';
import { AbyssCreatures } from './abyss-creatures.js';
import { AbyssBubbles } from './abyss-particles.js';
import { AbyssFog } from './abyss-fog.js';

export class AbyssWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.config = null;
        this.coral = null;
        this.creatures = null;
        this.bubbles = null;
        this.fog = null;
        this.hud = null;
        this.lights = [];
        this.theta = 0;
        this.distance = 72;
        this.pitch = 0.08;
        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.sonar = false;
    }

    // Descarga de texto con error explícito si la red o el servidor fallan.
    fetchText(path) {
        return fetch(path)
            .then(r => {
                if (!r.ok) throw new Error(path + ' HTTP ' + r.status);
                return r;
            })
            .then(r => r.text())
            .catch(error => {
                throw new Error('No se pudo cargar ' + path + ': ' + error.message);
            });
    }

    async init() {
        let response;
        try {
            response = await fetch('./worlds/world-13-abyss/abyss-data.json');
        } catch (error) {
            throw new Error('No se pudo descargar abyss-data.json: ' + error.message);
        }
        if (!response || !response.ok) {
            throw new Error('abyss-data.json HTTP ' + (response ? response.status : 'sin respuesta'));
        }
        try {
            this.config = await response.json();
        } catch (error) {
            throw new Error('abyss-data.json no contiene JSON válido: ' + error.message);
        }

        let vert, frag;
        try {
            [vert, frag] = await Promise.all([
                this.fetchText('./worlds/world-13-abyss/abyss.vert'),
                this.fetchText('./worlds/world-13-abyss/abyss.frag')
            ]);
        } catch (error) {
            throw new Error('Error al cargar los shaders del abismo: ' + error.message);
        }

        const p = this.config.palette;
        this.scene.background = new THREE.Color(p.background);
        this.scene.fog = new THREE.FogExp2(p.background, this.config.atmosphere.fogDensity);

        const ambient = new THREE.AmbientLight(p.ambient, 0.85);
        const glow = new THREE.PointLight(p.primary, 2.8, 200, 2);
        glow.position.set(0, 26, 0);
        const beam = new THREE.SpotLight(p.secondary, 1.8, 160, Math.PI / 5, 0.6, 1.4);
        beam.position.set(0, 48, 0);
        beam.target.position.set(0, -8, 0);
        this.scene.add(beam.target);
        this.scene.add(ambient, glow, beam);
        this.lights = [ambient, glow, beam];

        this.coral = new AbyssCoral(this.scene, this.config.coral, p, vert, frag);
        this.coral.init();
        this.creatures = new AbyssCreatures(this.scene, this.config.creatures, p);
        this.creatures.init();
        this.bubbles = new AbyssBubbles(this.scene, this.config.bubbles, p);
        this.bubbles.init();
        this.fog = new AbyssFog(this.scene, this.config.fog, p);
        this.fog.init();
        this.hud = new AbyssHUD();
        this.hud.init();

        this.bindInputs();
        this.distance = this.config.camera.distance;
        this.camera.position.set(0, 6, this.distance);
        this.camera.lookAt(0, -4, 0);
    }

    // Arrastre orbital, zoom y teclado (W/S = inclinación, espacio = sonar).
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
            this.pitch = Math.max(-0.5, Math.min(0.9, this.pitch + (event.clientY - this.lastY) * 0.003));
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onWheel = event => {
            const c = this.config.camera;
            this.distance = Math.max(c.minDistance, Math.min(c.maxDistance, this.distance + event.deltaY * 0.05));
            event.preventDefault();
        };
        this.onKeyDown = event => {
            if (event.code === 'KeyW' || event.code === 'ArrowUp') {
                this.pitch = Math.min(0.9, this.pitch + 0.08);
                event.preventDefault();
            } else if (event.code === 'KeyS' || event.code === 'ArrowDown') {
                this.pitch = Math.max(-0.5, this.pitch - 0.08);
                event.preventDefault();
            } else if (event.code === 'Space') {
                this.sonar = !this.sonar;
                event.preventDefault();
            }
        };
        canvas.addEventListener('pointerdown', this.onDown);
        window.addEventListener('pointerup', this.onUp);
        window.addEventListener('pointermove', this.onMove);
        canvas.addEventListener('wheel', this.onWheel, { passive: false });
        window.addEventListener('keydown', this.onKeyDown);
    }

    update(delta, elapsed) {
        if (!this.config) return;
        // El sonar ilumina brevemente el coral, la niebla y las criaturas.
        const pulse = this.sonar ? Math.sin(elapsed * 5) * 0.5 + 0.5 : 0;
        this.coral?.update(delta, elapsed, pulse);
        this.creatures?.update(delta, elapsed, pulse);
        this.bubbles?.update(delta, elapsed);
        this.fog?.update(delta, elapsed, pulse);

        this.lights[1].intensity = 2.4 + Math.sin(elapsed * 0.8) * 0.4 + pulse * 1.6;
        this.lights[2].intensity = 1.5 + pulse * 1.2;

        this.theta += delta * this.config.camera.orbitSpeed;
        this.camera.position.set(
            Math.sin(this.theta) * Math.cos(this.pitch) * this.distance,
            Math.sin(this.pitch) * this.distance + 6,
            Math.cos(this.theta) * Math.cos(this.pitch) * this.distance
        );
        this.camera.lookAt(0, -4, 0);
        this.hud?.update(elapsed, this.sonar, this.pitch);
    }

    resize(width, height) {
        if (!width || !height) return;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
    }

    dispose() {
        const canvas = this.renderer.domElement;
        canvas.removeEventListener('pointerdown', this.onDown);
        window.removeEventListener('pointerup', this.onUp);
        window.removeEventListener('pointermove', this.onMove);
        canvas.removeEventListener('wheel', this.onWheel);
        window.removeEventListener('keydown', this.onKeyDown);
        this.coral?.dispose();
        this.creatures?.dispose();
        this.bubbles?.dispose();
        this.fog?.dispose();
        this.hud?.dispose();
        this.scene.remove(this.lights[2]?.target);
        this.lights.forEach(light => this.scene.remove(light));
        this.lights = [];
    }
}

// HUD propio del abismo, creado íntegramente por JavaScript.
class AbyssHUD {
    init() {
        if (document.getElementById('abyss-hud-overlay')) return;
        const overlay = document.createElement('div');
        overlay.id = 'abyss-hud-overlay';
        overlay.innerHTML = `
            <div class="abyss-panel">
                <h3>🌊 ABISMO BIOLUMINISCENTE</h3>
                <p>Coral procedural · Fauna luminosa</p>
                <div class="abyss-row"><span>PROFUNDIDAD</span><span id="abyss-depth">1200 m</span></div>
                <div class="abyss-status" id="abyss-status">SONAR EN ESPERA · ESPACIO = PULSO</div>
            </div>`;
        document.body.appendChild(overlay);
        const style = document.createElement('style');
        style.id = 'abyss-hud-style';
        style.textContent = `
            #abyss-hud-overlay { position:fixed; top:76px; left:25px; z-index:20; pointer-events:none;
                font-family:'Courier New',monospace; color:#cffcf5; }
            .abyss-panel { background:rgba(2,14,22,.82); border:1px solid #00ffd5; padding:14px 18px;
                border-radius:6px; width:318px; box-shadow:0 0 24px rgba(0,255,213,.28); }
            .abyss-panel h3 { color:#68ffe4; font-size:.95rem; margin-bottom:6px; }
            .abyss-panel p { font-size:.72rem; color:#88b8bd; margin-bottom:10px; }
            .abyss-row { display:flex; justify-content:space-between; font-size:.72rem; letter-spacing:1px; color:#9fe9ff; }
            .abyss-status { font-size:.68rem; color:#00ffd5; margin-top:8px; letter-spacing:.5px; }
        `;
        document.head.appendChild(style);
        this.overlay = overlay;
    }

    update(elapsed, sonar, pitch) {
        const depth = document.getElementById('abyss-depth');
        const status = document.getElementById('abyss-status');
        const meters = Math.round(1200 + pitch * 180 + Math.sin(elapsed * 0.35) * 24);
        if (depth) depth.textContent = meters + ' m';
        if (status) status.textContent = sonar
            ? '◉ SONAR ACTIVO · ECO ' + Math.round(Math.abs(Math.sin(elapsed * 5)) * 100) + '%'
            : 'SONAR EN ESPERA · ESPACIO = PULSO · W/S = INCLINAR';
    }

    dispose() {
        this.overlay?.remove();
        document.getElementById('abyss-hud-style')?.remove();
    }
}
