// 17. Laboratorio Temporal — cinta, relojes, corrientes, distorsión y HUD
import { TimeLabRibbon } from './time-lab-ribbon.js';
import { TimeLabClocks } from './time-lab-clocks.js';
import { TimeLabParticles } from './time-lab-particles.js';
import { TimeLabWarp } from './time-lab-warp.js';

export class TimeLabWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.config = null;
        this.ribbon = null;
        this.clocks = null;
        this.particles = null;
        this.warp = null;
        this.core = null;
        this.hud = null;
        this.lights = [];
        this.theta = 0;
        this.distance = 92;
        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.pitch = 0.25;
        this.timeDirection = 1;
        this.paused = false;
        this.shaderTime = 0;
        this.width = 1280;
        this.height = 720;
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
        this.config = await this.fetchJSON('./worlds/world-17-time-lab/time-lab-data.json', 'time-lab-data.json');
        const [vert, frag] = await Promise.all([
            this.loadShader('./worlds/world-17-time-lab/time-lab.vert'),
            this.loadShader('./worlds/world-17-time-lab/time-lab.frag')
        ]);

        const p = this.config.palette;
        this.scene.background = new THREE.Color(p.background);
        this.scene.fog = new THREE.FogExp2(p.background, 0.0028);

        const ambient = new THREE.AmbientLight(0x24406b, 0.9);
        const lightA = new THREE.PointLight(p.primary, 2.6, 190, 2);
        lightA.position.set(30, 26, 20);
        const lightB = new THREE.PointLight(p.secondary, 2.2, 190, 2);
        lightB.position.set(-35, -12, -25);
        this.lights = [ambient, lightA, lightB];
        this.lights.forEach(light => this.scene.add(light));

        // Núcleo temporal con el mismo shader de distorsión
        const coreGeo = new THREE.IcosahedronGeometry(this.config.core.radius, 3);
        const coreMat = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uDirection: { value: 1 },
                uDistortion: { value: 0.5 },
                uResolution: { value: new THREE.Vector2(this.width, this.height) },
                uColorA: { value: new THREE.Color(p.primary) },
                uColorB: { value: new THREE.Color(p.secondary) },
                uColorC: { value: new THREE.Color(p.accent) }
            },
            vertexShader: vert,
            fragmentShader: frag,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });
        this.core = new THREE.Mesh(coreGeo, coreMat);
        this.scene.add(this.core);

        this.warp = new TimeLabWarp(this.scene, this.config.warp, p, vert, frag);
        this.warp.init();
        this.warp.setResolution(this.width, this.height);

        this.ribbon = new TimeLabRibbon(this.scene, this.config.ribbon, p);
        this.ribbon.init();

        this.clocks = new TimeLabClocks(this.scene, this.config.clocks, p);
        this.clocks.init();

        this.particles = new TimeLabParticles(this.scene, this.config.particles, p);
        this.particles.init();

        this.hud = new TimeLabHUD();
        this.hud.init();

        this.distance = this.config.camera.distance;
        this.bindInputs();
        this.camera.position.set(0, 16, this.distance);
        this.camera.lookAt(0, 2, 0);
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
            this.pitch = Math.max(-0.5, Math.min(0.9, this.pitch + (event.clientY - this.lastY) * 0.003));
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onWheel = event => {
            this.distance = Math.max(this.config.camera.minDistance,
                Math.min(this.config.camera.maxDistance, this.distance + event.deltaY * 0.06));
            event.preventDefault();
        };
        this.onKey = event => {
            if (event.code === 'KeyA') this.timeDirection = -1;
            if (event.code === 'KeyD') this.timeDirection = 1;
            if (event.code === 'Space') {
                event.preventDefault();
                this.paused = !this.paused;
            }
            this.hud?.update(this.shaderTime, this.timeDirection, this.paused);
        };
        canvas.addEventListener('pointerdown', this.onDown);
        window.addEventListener('pointerup', this.onUp);
        window.addEventListener('pointermove', this.onMove);
        canvas.addEventListener('wheel', this.onWheel, { passive: false });
        window.addEventListener('keydown', this.onKey);
    }

    update(delta, elapsed) {
        const flow = this.paused ? 0 : this.timeDirection;
        this.shaderTime += delta * flow;

        if (this.core) {
            this.core.rotation.y += this.config.core.rotationSpeed * delta * flow;
            this.core.rotation.x += delta * 0.07 * flow;
            const u = this.core.material.uniforms;
            u.uTime.value = this.shaderTime;
            u.uDirection.value = flow;
            const s = 1 + Math.sin(elapsed * 1.6) * 0.05;
            this.core.scale.setScalar(s);
        }
        this.warp?.update(this.shaderTime, flow);
        this.ribbon?.update(delta, elapsed, flow);
        this.clocks?.update(delta, elapsed, flow, 1);
        this.particles?.update(delta, flow);

        this.theta += delta * this.config.camera.orbitSpeed * 0.15;
        const cp = Math.cos(this.pitch);
        this.camera.position.set(
            Math.sin(this.theta) * cp * this.distance,
            Math.sin(this.pitch) * this.distance + 8,
            Math.cos(this.theta) * cp * this.distance
        );
        this.camera.lookAt(0, 2, 0);
        this.hud?.update(this.shaderTime, this.timeDirection, this.paused);
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
        this.warp?.setResolution(width, height);
        if (this.core) this.core.material.uniforms.uResolution.value.set(width, height);
    }

    dispose() {
        const canvas = this.renderer.domElement;
        canvas.removeEventListener('pointerdown', this.onDown);
        window.removeEventListener('pointerup', this.onUp);
        window.removeEventListener('pointermove', this.onMove);
        canvas.removeEventListener('wheel', this.onWheel);
        window.removeEventListener('keydown', this.onKey);
        this.ribbon?.dispose();
        this.clocks?.dispose();
        this.particles?.dispose();
        this.warp?.dispose();
        this.hud?.dispose();
        if (this.core) {
            this.scene.remove(this.core);
            this.core.geometry.dispose();
            this.core.material.dispose();
            this.core = null;
        }
        this.lights.forEach(light => this.scene.remove(light));
        this.lights = [];
    }
}

// HUD propio del laboratorio temporal
class TimeLabHUD {
    init() {
        document.getElementById('time-hud-overlay')?.remove();
        document.getElementById('time-hud-style')?.remove();
        const overlay = document.createElement('div');
        overlay.id = 'time-hud-overlay';
        overlay.innerHTML = `
            <div class="time-panel">
                <h3>⏳ LABORATORIO TEMPORAL</h3>
                <p>Cinta de tiempo · Relojes · Distorsión</p>
                <div class="time-status" id="time-status">FLUJO → ADELANTE</div>
                <div class="time-meter"><div id="time-flash-bar"></div></div>
                <div class="time-help">ARRASTRA · RUEDA = ZOOM · A/D = SENTIDO · ESPACIO = PAUSA</div>
            </div>`;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'time-hud-style';
        style.textContent = `
            #time-hud-overlay { position:fixed; top:76px; left:25px; z-index:20; pointer-events:none;
                font-family:'Courier New',monospace; color:#d8f6ff; }
            .time-panel { background:rgba(5,7,15,.85); border:1px solid #00e5ff; padding:14px 18px;
                border-radius:6px; width:330px; box-shadow:0 0 24px rgba(0,229,255,.32); }
            .time-panel h3 { color:#00e5ff; font-size:.95rem; margin-bottom:6px; letter-spacing:1px; }
            .time-panel p { font-size:.72rem; color:#8bb0c8; margin-bottom:8px; }
            .time-status { font-size:.72rem; color:#ffe45c; letter-spacing:1px; }
            .time-meter { margin-top:7px; width:100%; height:5px; background:rgba(0,229,255,.18); border-radius:3px; overflow:hidden; }
            #time-flash-bar { height:100%; width:50%; background:linear-gradient(90deg,#ff4fd8,#00e5ff); transition:width .2s linear; }
            .time-help { margin-top:8px; font-size:.62rem; color:#6c8ba0; }
        `;
        document.head.appendChild(style);
        this.overlay = overlay;
    }

    update(elapsed, direction, paused) {
        const status = document.getElementById('time-status');
        if (status) status.textContent = paused
            ? '⏸ TIEMPO EN PAUSA'
            : (direction < 0 ? '⏪ RETROCESO TEMPORAL' : '⏩ FLUJO ADELANTE');
        const bar = document.getElementById('time-flash-bar');
        if (bar) {
            const value = 50 + Math.sin(elapsed * 0.9) * 40 * direction;
            bar.style.width = Math.round(Math.min(100, Math.max(0, value))) + '%';
        }
    }

    dispose() {
        this.overlay?.remove();
        document.getElementById('time-hud-style')?.remove();
    }
}
