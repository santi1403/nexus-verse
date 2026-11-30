// 12. Fábrica de Neutrones — reactor cuántico con brazos y chispas de plasma
import { ForgeReactor } from './forge-reactor.js';
import { ForgeSparks } from './forge-particles.js';

export class NeutronForgeWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.config = null;
        this.reactor = null;
        this.sparks = null;
        this.hud = null;
        this.lights = [];
        this.theta = 0;
        this.distance = 62;
        this.pitch = 0.12;
        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.boost = false;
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
            response = await fetch('./worlds/world-12-neutron-forge/neutron-forge-data.json');
        } catch (error) {
            throw new Error('No se pudo descargar neutron-forge-data.json: ' + error.message);
        }
        if (!response || !response.ok) {
            throw new Error('neutron-forge-data.json HTTP ' + (response ? response.status : 'sin respuesta'));
        }
        try {
            this.config = await response.json();
        } catch (error) {
            throw new Error('neutron-forge-data.json no contiene JSON válido: ' + error.message);
        }

        let vert, frag;
        try {
            [vert, frag] = await Promise.all([
                this.fetchText('./worlds/world-12-neutron-forge/neutron-forge.vert'),
                this.fetchText('./worlds/world-12-neutron-forge/neutron-forge.frag')
            ]);
        } catch (error) {
            throw new Error('Error al cargar los shaders de la fábrica: ' + error.message);
        }

        const p = this.config.palette;
        this.scene.background = new THREE.Color(p.background);
        this.scene.fog = new THREE.FogExp2(p.background, this.config.atmosphere.fogDensity);

        const ambient = new THREE.AmbientLight(p.ambient, 0.8);
        const key = new THREE.PointLight(p.primary, 3.4, 220, 2);
        key.position.set(0, 26, 0);
        const rim = new THREE.PointLight(p.accent, 2.2, 180, 2);
        rim.position.set(-36, -14, -26);
        const fill = new THREE.DirectionalLight(p.secondary, 0.9);
        fill.position.set(30, 22, 18);
        this.scene.add(ambient, key, rim, fill);
        this.lights = [ambient, key, rim, fill];

        this.reactor = new ForgeReactor(this.scene, this.config, p, vert, frag);
        this.reactor.init();
        this.sparks = new ForgeSparks(this.scene, this.config.sparks, p);
        this.sparks.init();
        this.hud = new ForgeHUD();
        this.hud.init();

        this.bindInputs();
        this.distance = this.config.camera.distance;
        this.camera.position.set(0, 10, this.distance);
        this.camera.lookAt(0, 0, 0);
    }

    // Arrastre orbital, rueda de zoom y teclado (espacio = sobrecarga, R = reiniciar).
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
            this.pitch = Math.max(-0.6, Math.min(0.9, this.pitch + (event.clientY - this.lastY) * 0.003));
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onWheel = event => {
            const c = this.config.camera;
            this.distance = Math.max(c.minDistance, Math.min(c.maxDistance, this.distance + event.deltaY * 0.05));
            event.preventDefault();
        };
        this.onKeyDown = event => {
            if (event.code === 'Space') {
                this.boost = !this.boost;
                event.preventDefault();
            } else if (event.code === 'KeyR') {
                this.theta = 0;
                this.pitch = 0.12;
                this.distance = this.config.camera.distance;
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
        const speed = this.boost ? 2.2 : 1;
        if (this.reactor) this.reactor.update(delta, elapsed, speed);
        if (this.sparks) this.sparks.update(delta, elapsed, speed);

        // Las luces respiran y se intensifican durante la sobrecarga.
        const pulse = Math.sin(elapsed * 3.2) * 0.25;
        this.lights[1].intensity = 3.4 + pulse + (this.boost ? 2.0 : 0);
        this.lights[2].intensity = 2.2 + pulse * 0.6 + (this.boost ? 1.2 : 0);

        this.theta += delta * this.config.camera.orbitSpeed * (this.boost ? 2 : 1);
        this.camera.position.set(
            Math.sin(this.theta) * Math.cos(this.pitch) * this.distance,
            Math.sin(this.pitch) * this.distance + 8,
            Math.cos(this.theta) * Math.cos(this.pitch) * this.distance
        );
        this.camera.lookAt(0, 0, 0);
        this.hud?.update(elapsed, this.boost, this.reactor?.energy || 0);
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
        this.reactor?.dispose();
        this.sparks?.dispose();
        this.hud?.dispose();
        this.lights.forEach(light => this.scene.remove(light));
        this.lights = [];
    }
}

// HUD propio de la fábrica, creado íntegramente por JavaScript.
class ForgeHUD {
    init() {
        if (document.getElementById('forge-hud-overlay')) return;
        const overlay = document.createElement('div');
        overlay.id = 'forge-hud-overlay';
        overlay.innerHTML = `
            <div class="forge-panel">
                <h3>⚛️ FÁBRICA DE NEUTRONES</h3>
                <p>Reactor cuántico · Brazos sincronizados</p>
                <div class="forge-row"><span>ENERGÍA</span><span id="forge-energy">0%</span></div>
                <div class="forge-bar"><div id="forge-bar-fill"></div></div>
                <div class="forge-status" id="forge-status">NÚCLEO ESTABLE · ESPACIO = SOBRECARGA</div>
            </div>`;
        document.body.appendChild(overlay);
        const style = document.createElement('style');
        style.id = 'forge-hud-style';
        style.textContent = `
            #forge-hud-overlay { position:fixed; top:76px; left:25px; z-index:20; pointer-events:none;
                font-family:'Courier New',monospace; color:#d9f7ff; }
            .forge-panel { background:rgba(4,14,24,.84); border:1px solid #00e5ff; padding:14px 18px;
                border-radius:6px; width:320px; box-shadow:0 0 24px rgba(0,229,255,.3); }
            .forge-panel h3 { color:#ffb300; font-size:.95rem; margin-bottom:6px; }
            .forge-panel p { font-size:.72rem; color:#8fb4c4; margin-bottom:10px; }
            .forge-row { display:flex; justify-content:space-between; font-size:.7rem; letter-spacing:1px; }
            .forge-bar { height:5px; background:rgba(0,229,255,.15); margin:6px 0 8px; border-radius:3px; overflow:hidden; }
            #forge-bar-fill { height:100%; width:0%; background:linear-gradient(90deg,#00e5ff,#ffb300,#ff3d00); }
            .forge-status { font-size:.68rem; color:#00e5ff; letter-spacing:.5px; }
        `;
        document.head.appendChild(style);
        this.overlay = overlay;
    }

    update(elapsed, boost, energy) {
        const pct = Math.round(Math.max(0, Math.min(1, energy)) * 100);
        const label = document.getElementById('forge-energy');
        const bar = document.getElementById('forge-bar-fill');
        const status = document.getElementById('forge-status');
        if (label) label.textContent = pct + '%';
        if (bar) bar.style.width = pct + '%';
        if (status) status.textContent = boost
            ? '⚠ SOBRECARGA ACTIVA · ' + pct + '%'
            : 'NÚCLEO ESTABLE · ' + pct + '% · ESPACIO = SOBRECARGA';
    }

    dispose() {
        this.overlay?.remove();
        document.getElementById('forge-hud-style')?.remove();
    }
}
