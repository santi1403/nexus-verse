// 14. Cuevas de Cristal — refracción, estalactitas y polvo flotante
import { CrystalFormation } from './crystal-formation.js';
import { CrystalDust } from './crystal-particles.js';

export class CrystalWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.config = null;
        this.formation = null;
        this.dust = null;
        this.hud = null;
        this.lights = [];
        this.theta = 0;
        this.distance = 58;
        this.pitch = 0.14;
        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.autoOrbit = true;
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
            response = await fetch('./worlds/world-14-crystal-caves/crystal-data.json');
        } catch (error) {
            throw new Error('No se pudo descargar crystal-data.json: ' + error.message);
        }
        if (!response || !response.ok) {
            throw new Error('crystal-data.json HTTP ' + (response ? response.status : 'sin respuesta'));
        }
        try {
            this.config = await response.json();
        } catch (error) {
            throw new Error('crystal-data.json no contiene JSON válido: ' + error.message);
        }

        let vert, frag;
        try {
            [vert, frag] = await Promise.all([
                this.fetchText('./worlds/world-14-crystal-caves/crystal.vert'),
                this.fetchText('./worlds/world-14-crystal-caves/crystal.frag')
            ]);
        } catch (error) {
            throw new Error('Error al cargar los shaders de las cuevas: ' + error.message);
        }

        const p = this.config.palette;
        this.scene.background = new THREE.Color(p.background);
        this.scene.fog = new THREE.FogExp2(p.background, this.config.atmosphere.fogDensity);

        const ambient = new THREE.AmbientLight(p.ambient, 0.7);
        const core = new THREE.PointLight(p.primary, 3.0, 180, 2);
        core.position.set(0, 10, 0);
        const magenta = new THREE.PointLight(p.accent, 2.0, 150, 2);
        magenta.position.set(-30, 18, -22);
        const top = new THREE.DirectionalLight(p.secondary, 1.1);
        top.position.set(16, 40, 20);
        this.scene.add(ambient, core, magenta, top);
        this.lights = [ambient, core, magenta, top];

        this.formation = new CrystalFormation(this.scene, this.config, p, vert, frag);
        this.formation.init();
        this.dust = new CrystalDust(this.scene, this.config.dust, p);
        this.dust.init();
        this.hud = new CrystalHUD();
        this.hud.init();

        this.bindInputs();
        this.distance = this.config.camera.distance;
        this.camera.position.set(0, 8, this.distance);
        this.camera.lookAt(0, 6, 0);
    }

    // Cámara orbital con arrastre, zoom y teclado (R reinicia, espacio pausa, Q/E giran).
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
            this.pitch = Math.max(-0.4, Math.min(1.0, this.pitch + (event.clientY - this.lastY) * 0.003));
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onWheel = event => {
            const c = this.config.camera;
            this.distance = Math.max(c.minDistance, Math.min(c.maxDistance, this.distance + event.deltaY * 0.05));
            event.preventDefault();
        };
        this.onKeyDown = event => {
            if (event.code === 'KeyR') {
                this.theta = 0;
                this.pitch = 0.14;
                this.distance = this.config.camera.distance;
            } else if (event.code === 'Space') {
                this.autoOrbit = !this.autoOrbit;
                event.preventDefault();
            } else if (event.code === 'KeyQ') {
                this.theta -= 0.12;
                this.autoOrbit = false;
            } else if (event.code === 'KeyE') {
                this.theta += 0.12;
                this.autoOrbit = false;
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
        if (this.autoOrbit) this.theta += delta * this.config.camera.orbitSpeed;
        this.formation?.update(delta, elapsed);
        this.dust?.update(delta, elapsed);

        const shimmer = Math.sin(elapsed * 1.6) * 0.3;
        this.lights[1].intensity = 3.0 + shimmer;
        this.lights[2].intensity = 2.0 - shimmer * 0.6;

        this.camera.position.set(
            Math.sin(this.theta) * Math.cos(this.pitch) * this.distance,
            Math.sin(this.pitch) * this.distance + 6,
            Math.cos(this.theta) * Math.cos(this.pitch) * this.distance
        );
        this.camera.lookAt(0, 6, 0);
        this.hud?.update(elapsed, this.autoOrbit);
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
        this.formation?.dispose();
        this.dust?.dispose();
        this.hud?.dispose();
        this.lights.forEach(light => this.scene.remove(light));
        this.lights = [];
    }
}

// HUD propio de la cueva, creado íntegramente por JavaScript.
class CrystalHUD {
    init() {
        if (document.getElementById('crystal-hud-overlay')) return;
        const overlay = document.createElement('div');
        overlay.id = 'crystal-hud-overlay';
        overlay.innerHTML = `
            <div class="crystal-panel">
                <h3>💎 CUEVAS DE CRISTAL</h3>
                <p>Refracción en tiempo real · Cámara orbital</p>
                <div class="crystal-row"><span>ÍNDICE DE REFRACCIÓN</span><span id="crystal-index">1.58</span></div>
                <div class="crystal-status" id="crystal-status">ÓRBITA AUTOMÁTICA · ESPACIO = PAUSA</div>
            </div>`;
        document.body.appendChild(overlay);
        const style = document.createElement('style');
        style.id = 'crystal-hud-style';
        style.textContent = `
            #crystal-hud-overlay { position:fixed; top:76px; left:25px; z-index:20; pointer-events:none;
                font-family:'Courier New',monospace; color:#e7e0ff; }
            .crystal-panel { background:rgba(12,6,28,.84); border:1px solid #b388ff; padding:14px 18px;
                border-radius:6px; width:330px; box-shadow:0 0 24px rgba(179,136,255,.35); }
            .crystal-panel h3 { color:#7df9ff; font-size:.95rem; margin-bottom:6px; }
            .crystal-panel p { font-size:.72rem; color:#a99ac6; margin-bottom:10px; }
            .crystal-row { display:flex; justify-content:space-between; font-size:.72rem; letter-spacing:1px; color:#7df9ff; }
            .crystal-status { font-size:.68rem; color:#b388ff; margin-top:8px; letter-spacing:.5px; }
        `;
        document.head.appendChild(style);
        this.overlay = overlay;
    }

    update(elapsed, autoOrbit) {
        const index = document.getElementById('crystal-index');
        const status = document.getElementById('crystal-status');
        if (index) index.textContent = (1.58 + Math.sin(elapsed * 0.7) * 0.03).toFixed(2);
        if (status) status.textContent = autoOrbit
            ? 'ÓRBITA AUTOMÁTICA · ESPACIO = PAUSA · R = REINICIAR'
            : 'ÓRBITA MANUAL · Q/E = GIRAR · ARRASTRE = CÁMARA';
    }

    dispose() {
        this.overlay?.remove();
        document.getElementById('crystal-hud-style')?.remove();
    }
}
