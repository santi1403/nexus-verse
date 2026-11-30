// 18. Carrera en Gravedad Cero — túnel de anillos, nave y turbo
import { ZeroGTunnel } from './zero-g-tunnel.js';
import { ZeroGShip } from './zero-g-ship.js';
import { ZeroGParticles } from './zero-g-particles.js';

export class ZeroGWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.config = null;
        this.tunnel = null;
        this.ship = null;
        this.particles = null;
        this.hud = null;
        this.input = { x: 0, y: 0 };
        this.keys = {};
        this.speed = 0;
        this.travelled = 0;
        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
    }

    async init() {
        const response = await fetch('./worlds/world-18-zero-g/zero-g-data.json');
        if (!response.ok) throw new Error('No se pudo cargar zero-g-data.json (HTTP ' + response.status + ')');
        this.config = await response.json();

        const [vert, frag] = await Promise.all([
            fetch('./worlds/world-18-zero-g/zero-g.vert').then(r => {
                if (!r.ok) throw new Error('zero-g.vert HTTP ' + r.status);
                return r.text();
            }),
            fetch('./worlds/world-18-zero-g/zero-g.frag').then(r => {
                if (!r.ok) throw new Error('zero-g.frag HTTP ' + r.status);
                return r.text();
            })
        ]);

        const p = this.config.palette;
        this.scene.background = new THREE.Color(p.background);
        this.scene.fog = new THREE.FogExp2(p.background, 0.0035);
        this.scene.add(new THREE.AmbientLight(0x224466, 1.1));

        const keyLight = new THREE.DirectionalLight(p.primary, 1.2);
        keyLight.position.set(20, 30, 12);
        this.scene.add(keyLight);

        const rimLight = new THREE.PointLight(p.secondary, 2.4, 140, 2);
        rimLight.position.set(-14, -8, -25);
        this.scene.add(rimLight);

        this.tunnel = new ZeroGTunnel(this.scene, this.config.tunnel, p, vert, frag);
        this.tunnel.init();

        this.ship = new ZeroGShip(this.scene, this.config.ship, p);
        this.ship.init();

        this.particles = new ZeroGParticles(this.scene, this.config.particles, p);
        this.particles.init();

        this.hud = new ZeroGHUD();
        this.hud.init();

        this.speed = this.config.ship.speed;
        this.camera.fov = this.config.camera.fov;
        this.camera.updateProjectionMatrix();
        this.camera.position.set(0, this.config.camera.height, this.config.camera.distance);
        this.camera.lookAt(0, 0, -40);

        this.bindInputs();
    }

    bindInputs() {
        const canvas = this.renderer.domElement;
        const limit = this.config.ship.limit;

        this.onDown = event => {
            this.isDragging = true;
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onUp = () => { this.isDragging = false; };
        this.onMove = event => {
            if (!this.isDragging) return;
            this.input.x = Math.max(-1, Math.min(1, this.input.x + (event.clientX - this.lastX) * 0.01));
            this.input.y = Math.max(-1, Math.min(1, this.input.y - (event.clientY - this.lastY) * 0.01));
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onKeyDown = event => {
            this.keys[event.code] = true;
            if (event.code === 'Space') event.preventDefault();
        };
        this.onKeyUp = event => { this.keys[event.code] = false; };

        canvas.addEventListener('pointerdown', this.onDown);
        window.addEventListener('pointerup', this.onUp);
        window.addEventListener('pointermove', this.onMove);
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
    }

    // Turbo con Space / Shift; dirección con WASD o flechas
    readInput(delta) {
        const k = this.keys;
        const step = delta * 1.8;
        if (k['KeyA'] || k['ArrowLeft']) this.input.x -= step;
        if (k['KeyD'] || k['ArrowRight']) this.input.x += step;
        if (k['KeyW'] || k['ArrowUp']) this.input.y += step;
        if (k['KeyS'] || k['ArrowDown']) this.input.y -= step;
        this.input.x = Math.max(-1, Math.min(1, this.input.x));
        this.input.y = Math.max(-1, Math.min(1, this.input.y));
        return Boolean(k['Space'] || k['ShiftLeft'] || k['ShiftRight']);
    }

    update(delta, elapsed) {
        if (!this.config) return;
        const turbo = this.readInput(delta);
        const target = turbo ? this.config.ship.turboSpeed : this.config.ship.speed;
        this.speed += (target - this.speed) * Math.min(1, delta * 2.5);
        this.travelled += this.speed * delta;

        if (this.tunnel) this.tunnel.update(delta, elapsed, this.speed);
        if (this.ship) this.ship.update(delta, elapsed, this.input, turbo);
        if (this.particles) this.particles.update(delta, elapsed, this.speed);

        const c = this.config.camera;
        const follow = Math.min(1, delta * c.follow * 10);
        const shipX = this.ship ? this.ship.group.position.x : 0;
        const shipY = this.ship ? this.ship.group.position.y : 0;
        this.camera.position.x += (shipX * 0.55 - this.camera.position.x) * follow;
        this.camera.position.y += (shipY * 0.55 + c.height - this.camera.position.y) * follow;
        this.camera.position.z = c.distance;
        this.camera.lookAt(shipX * 0.35, shipY * 0.35, -40);
        const targetFov = turbo ? c.turboFov : c.fov;
        this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, delta * 3);
        this.camera.updateProjectionMatrix();

        if (this.hud) {
            const span = this.config.tunnel.ringCount * this.config.tunnel.spacing;
            this.hud.update(elapsed, {
                speed: this.speed,
                turbo,
                progress: (this.travelled % span) / span
            });
        }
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
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        this.keys = {};
        this.tunnel?.dispose();
        this.ship?.dispose();
        this.particles?.dispose();
        this.hud?.dispose();
    }
}

class ZeroGHUD {
    init() {
        if (document.getElementById('zerog-hud-overlay')) return;
        const overlay = document.createElement('div');
        overlay.id = 'zerog-hud-overlay';
        overlay.innerHTML = `
            <div class="zerog-panel">
                <h3>🚀 CARRERA EN GRAVEDAD CERO</h3>
                <p>Túnel de anillos · Propulsión libre</p>
                <div class="zerog-row"><span>VELOCIDAD</span><strong id="zerog-speed">000 u/s</strong></div>
                <div class="zerog-bar"><div id="zerog-turbo-fill"></div></div>
                <div class="zerog-row"><span>SECTOR</span><strong id="zerog-sector">01 · 00%</strong></div>
                <div class="zerog-hint">Arrastra / WASD para dirigir · SPACE = TURBO</div>
            </div>`;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'zerog-hud-style';
        style.textContent = `
            #zerog-hud-overlay { position:fixed; top:76px; left:25px; z-index:20; pointer-events:none;
                font-family:'Courier New',monospace; color:#d8f6ff; }
            .zerog-panel { background:rgba(3,8,24,.84); border:1px solid #00e5ff; padding:14px 18px;
                border-radius:6px; width:320px; box-shadow:0 0 24px rgba(0,229,255,.32); }
            .zerog-panel h3 { color:#00e5ff; font-size:.95rem; margin-bottom:6px; letter-spacing:1px; }
            .zerog-panel p { font-size:.7rem; color:#89a9bd; margin-bottom:10px; }
            .zerog-row { display:flex; justify-content:space-between; font-size:.72rem; margin:6px 0; }
            .zerog-row strong { color:#ffe14d; }
            .zerog-bar { height:7px; background:rgba(255,255,255,.12); border-radius:4px; overflow:hidden; }
            #zerog-turbo-fill { height:100%; width:0%; background:linear-gradient(90deg,#00e5ff,#ff2d95,#ffe14d);
                transition:width .12s linear; }
            .zerog-hint { font-size:.62rem; color:#6f92a8; margin-top:10px; }
        `;
        document.head.appendChild(style);
        this.overlay = overlay;
    }

    update(elapsed, state) {
        const speed = document.getElementById('zerog-speed');
        const fill = document.getElementById('zerog-turbo-fill');
        const sector = document.getElementById('zerog-sector');
        if (speed) speed.textContent = String(Math.round(state.speed)).padStart(3, '0') + ' u/s';
        if (fill) fill.style.width = Math.round(state.progress * 100) + '%';
        if (sector) {
            const n = String(Math.floor(elapsed / 8) % 99 + 1).padStart(2, '0');
            sector.textContent = n + ' · ' + Math.round(state.progress * 100) + '%' + (state.turbo ? ' ⚡' : '');
        }
    }

    dispose() {
        this.overlay?.remove();
        document.getElementById('zerog-hud-style')?.remove();
    }
}
