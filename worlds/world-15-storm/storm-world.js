// 15. Frente de Tormenta Electromagnética — nubes, rayos, lluvia y HUD
import { StormClouds } from './storm-clouds.js';
import { StormLightning } from './storm-lightning.js';
import { StormRain } from './storm-rain.js';

export class StormWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.config = null;
        this.clouds = null;
        this.lightning = null;
        this.rain = null;
        this.hud = null;
        this.lights = [];
        this.theta = 0;
        this.distance = 96;
        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.pitch = 0.12;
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
        this.config = await this.fetchJSON('./worlds/world-15-storm/storm-data.json', 'storm-data.json');
        const [vert, frag] = await Promise.all([
            this.loadShader('./worlds/world-15-storm/storm.vert'),
            this.loadShader('./worlds/world-15-storm/storm.frag')
        ]);

        const p = this.config.palette;
        this.scene.background = new THREE.Color(p.background);
        this.scene.fog = new THREE.FogExp2(p.background, 0.0035);

        const ambient = new THREE.AmbientLight(0x40507a, 0.85);
        const moon = new THREE.DirectionalLight(0x8fa8ff, 0.65);
        moon.position.set(-40, 60, -30);
        const rim = new THREE.PointLight(0x4d6bff, 1.6, 180, 2);
        rim.position.set(30, 8, -40);
        this.lights = [ambient, moon, rim];
        this.lights.forEach(light => this.scene.add(light));

        this.clouds = new StormClouds(this.scene, this.config.clouds, p, vert, frag);
        this.clouds.init();

        this.lightning = new StormLightning(this.scene, this.config.lightning, p);
        this.lightning.init();

        this.rain = new StormRain(this.scene, this.config.rain, p);
        this.rain.init();

        this.hud = new StormHUD();
        this.hud.init();

        this.distance = this.config.camera.distance;
        this.bindInputs();
        this.camera.position.set(0, 10, this.distance);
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
            this.pitch = Math.max(-0.15, Math.min(0.75, this.pitch + (event.clientY - this.lastY) * 0.003));
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onWheel = event => {
            this.distance = Math.max(this.config.camera.minDistance,
                Math.min(this.config.camera.maxDistance, this.distance + event.deltaY * 0.06));
            event.preventDefault();
        };
        this.onKey = event => {
            if (event.code === 'Space') {
                event.preventDefault();
                this.lightning?.forceStrike();
            }
            if (event.code === 'KeyR' && this.rain?.points) {
                this.rain.points.visible = !this.rain.points.visible;
            }
        };
        canvas.addEventListener('pointerdown', this.onDown);
        window.addEventListener('pointerup', this.onUp);
        window.addEventListener('pointermove', this.onMove);
        canvas.addEventListener('wheel', this.onWheel, { passive: false });
        window.addEventListener('keydown', this.onKey);
    }

    update(delta, elapsed) {
        const flash = this.lightning ? this.lightning.update(delta, elapsed) : 0;
        this.clouds?.update(delta, elapsed);
        this.clouds?.setFlash(flash);
        this.rain?.update(delta, elapsed);

        this.theta += delta * this.config.camera.orbitSpeed * 0.15;
        const cp = Math.cos(this.pitch);
        this.camera.position.set(
            Math.sin(this.theta) * cp * this.distance,
            Math.sin(this.pitch) * this.distance + 10,
            Math.cos(this.theta) * cp * this.distance
        );
        this.camera.lookAt(0, 4, 0);
        this.hud?.update(elapsed, flash);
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
        canvas.removeEventListener('wheel', this.onWheel);
        window.removeEventListener('keydown', this.onKey);
        this.clouds?.dispose();
        this.lightning?.dispose();
        this.rain?.dispose();
        this.hud?.dispose();
        this.lights.forEach(light => this.scene.remove(light));
        this.lights = [];
    }
}

// HUD propio del frente de tormenta
class StormHUD {
    init() {
        document.getElementById('storm-hud-overlay')?.remove();
        document.getElementById('storm-hud-style')?.remove();
        const overlay = document.createElement('div');
        overlay.id = 'storm-hud-overlay';
        overlay.innerHTML = `
            <div class="storm-panel">
                <h3>⚡ FRENTE DE TORMENTA</h3>
                <p>Electromagnetismo · Nubes volumétricas procedurales</p>
                <div class="storm-status" id="storm-status">CARGANDO CAMPO...</div>
                <div class="storm-meter"><div id="storm-flash-bar"></div></div>
                <div class="storm-help">ARRASTRA · RUEDA = ZOOM · ESPACIO = RAYO · R = LLUVIA</div>
            </div>`;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'storm-hud-style';
        style.textContent = `
            #storm-hud-overlay { position:fixed; top:76px; left:25px; z-index:20; pointer-events:none;
                font-family:'Courier New',monospace; color:#dce9ff; }
            .storm-panel { background:rgba(5,9,18,.84); border:1px solid #7b8fff; padding:14px 18px;
                border-radius:6px; width:320px; box-shadow:0 0 26px rgba(123,143,255,.4); }
            .storm-panel h3 { color:#c9e6ff; font-size:.95rem; margin-bottom:6px; letter-spacing:1px; }
            .storm-panel p { font-size:.72rem; color:#8fa4cc; margin-bottom:8px; }
            .storm-status { font-size:.72rem; color:#ffd97d; letter-spacing:1px; }
            .storm-meter { margin-top:7px; width:100%; height:5px; background:rgba(123,143,255,.2); border-radius:3px; overflow:hidden; }
            #storm-flash-bar { height:100%; width:0%; background:linear-gradient(90deg,#7b8fff,#eaf6ff); transition:width .08s linear; }
            .storm-help { margin-top:8px; font-size:.62rem; color:#6d80ad; }
        `;
        document.head.appendChild(style);
        this.overlay = overlay;
    }

    update(elapsed, flash) {
        const status = document.getElementById('storm-status');
        if (status) status.textContent = flash > 0.35 ? '⚡ DESCARGA ACTIVA' : '⚡ CARGANDO CAMPO...';
        const bar = document.getElementById('storm-flash-bar');
        if (bar) bar.style.width = Math.round(Math.min(1, Math.max(0, flash)) * 100) + '%';
    }

    dispose() {
        this.overlay?.remove();
        document.getElementById('storm-hud-style')?.remove();
    }
}
