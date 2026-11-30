// 19. Laboratorio Biológico — ADN, mitosis y microscopio de partículas
import { BioLabHelix } from './bio-lab-helix.js';
import { BioLabCells } from './bio-lab-cells.js';
import { BioLabParticles } from './bio-lab-particles.js';

export class BioLabWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.config = null;
        this.helix = null;
        this.cells = null;
        this.particles = null;
        this.hud = null;
        this.theta = 0.4;
        this.pitch = 0.15;
        this.distance = 52;
        this.zoomLevel = 1;
        this.pulse = 0;
        this.keys = {};
        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
    }

    async init() {
        const response = await fetch('./worlds/world-19-bio-lab/bio-lab-data.json');
        if (!response.ok) throw new Error('No se pudo cargar bio-lab-data.json (HTTP ' + response.status + ')');
        this.config = await response.json();

        const [vert, frag] = await Promise.all([
            fetch('./worlds/world-19-bio-lab/bio-lab.vert').then(r => {
                if (!r.ok) throw new Error('bio-lab.vert HTTP ' + r.status);
                return r.text();
            }),
            fetch('./worlds/world-19-bio-lab/bio-lab.frag').then(r => {
                if (!r.ok) throw new Error('bio-lab.frag HTTP ' + r.status);
                return r.text();
            })
        ]);

        const p = this.config.palette;
        this.scene.background = new THREE.Color(p.background);
        this.scene.fog = new THREE.FogExp2(p.background, 0.006);
        this.scene.add(new THREE.AmbientLight(0x1d6b4a, 1.0));

        const keyLight = new THREE.PointLight(p.primary, 3.4, 160, 2);
        keyLight.position.set(18, 26, 20);
        this.scene.add(keyLight);

        const rimLight = new THREE.PointLight(p.secondary, 2.2, 130, 2);
        rimLight.position.set(-22, -14, -18);
        this.scene.add(rimLight);

        const topLight = new THREE.PointLight(p.accent, 1.4, 100, 2);
        topLight.position.set(0, 34, 0);
        this.scene.add(topLight);

        this.helix = new BioLabHelix(this.scene, this.config.helix, p, vert, frag);
        this.helix.init();

        this.cells = new BioLabCells(this.scene, this.config.cells, p, vert, frag);
        this.cells.init();

        this.particles = new BioLabParticles(this.scene, this.config.particles, p);
        this.particles.init();

        this.hud = new BioHUD();
        this.hud.init();

        this.distance = this.config.camera.distance;
        this.bindInputs();
        this.updateCamera();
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
            this.pitch = Math.max(-0.9, Math.min(0.9, this.pitch + (event.clientY - this.lastY) * 0.004));
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onWheel = event => {
            const min = this.config.camera.minDistance;
            const max = this.config.camera.maxDistance;
            this.distance = Math.max(min, Math.min(max, this.distance + event.deltaY * 0.06));
            event.preventDefault();
        };
        this.onKeyDown = event => {
            this.keys[event.code] = true;
            if (event.code === 'Space') {
                event.preventDefault();
                this.cells?.triggerDivision();
                this.pulse = 1.4;
            }
            // Teclas 1/2/3: niveles de aumento del microscopio
            if (event.code === 'Digit1') this.setZoom(1, 52);
            if (event.code === 'Digit2') this.setZoom(2, 34);
            if (event.code === 'Digit3') this.setZoom(3, 22);
        };
        this.onKeyUp = event => { this.keys[event.code] = false; };

        canvas.addEventListener('pointerdown', this.onDown);
        window.addEventListener('pointerup', this.onUp);
        window.addEventListener('pointermove', this.onMove);
        canvas.addEventListener('wheel', this.onWheel, { passive: false });
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
    }

    setZoom(level, distance) {
        this.zoomLevel = level;
        this.distance = distance;
    }

    updateCamera() {
        this.camera.position.set(
            Math.sin(this.theta) * Math.cos(this.pitch) * this.distance,
            Math.sin(this.pitch) * this.distance,
            Math.cos(this.theta) * Math.cos(this.pitch) * this.distance
        );
        this.camera.lookAt(0, 0, 0);
    }

    update(delta, elapsed) {
        if (!this.config) return;
        const k = this.keys || {};
        if (k['ArrowLeft'] || k['KeyA']) this.theta += delta * 0.6;
        if (k['ArrowRight'] || k['KeyD']) this.theta -= delta * 0.6;
        if (k['ArrowUp'] || k['KeyW']) this.pitch = Math.min(0.9, this.pitch + delta * 0.4);
        if (k['ArrowDown'] || k['KeyS']) this.pitch = Math.max(-0.9, this.pitch - delta * 0.4);

        this.theta += delta * this.config.camera.orbitSpeed;
        this.pulse = Math.max(0, this.pulse - delta);
        this.updateCamera();

        if (this.helix) this.helix.update(delta, elapsed);
        if (this.cells) this.cells.update(delta, elapsed);
        if (this.particles) this.particles.update(delta, elapsed);

        if (this.hud) {
            const t = (elapsed * this.config.cells.divisionSpeed) % 1;
            this.hud.update(elapsed, {
                phase: t < 0.5 ? 'INTERFASE' : 'MITOSIS',
                zoom: this.zoomLevel,
                pulse: this.pulse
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
        canvas.removeEventListener('wheel', this.onWheel);
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        this.keys = {};
        this.helix?.dispose();
        this.cells?.dispose();
        this.particles?.dispose();
        this.hud?.dispose();
    }
}

class BioHUD {
    init() {
        if (document.getElementById('bio-hud-overlay')) return;
        const overlay = document.createElement('div');
        overlay.id = 'bio-hud-overlay';
        overlay.innerHTML = `
            <div class="bio-panel">
                <h3>🧬 LABORATORIO BIOLÓGICO</h3>
                <p>Microscopio de campo · Cultivo vivo</p>
                <div class="bio-row"><span>FASE CELULAR</span><strong id="bio-phase">INTERFASE</strong></div>
                <div class="bio-row"><span>AUMENTO</span><strong id="bio-zoom">×1</strong></div>
                <div class="bio-seq">ADN · ATCG GCTA ATCG GCTA</div>
                <div class="bio-status" id="bio-status">CULTIVO ESTABLE</div>
                <div class="bio-hint">Arrastra para girar · 1/2/3 = zoom · SPACE = división</div>
            </div>`;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'bio-hud-style';
        style.textContent = `
            #bio-hud-overlay { position:fixed; top:76px; left:25px; z-index:20; pointer-events:none;
                font-family:'Courier New',monospace; color:#dfffe9; }
            .bio-panel { background:rgba(2,20,14,.84); border:1px solid #39ff88; padding:14px 18px;
                border-radius:6px; width:320px; box-shadow:0 0 24px rgba(57,255,136,.28); }
            .bio-panel h3 { color:#39ff88; font-size:.95rem; margin-bottom:6px; letter-spacing:1px; }
            .bio-panel p { font-size:.7rem; color:#7dbb9a; margin-bottom:10px; }
            .bio-row { display:flex; justify-content:space-between; font-size:.72rem; margin:6px 0; }
            .bio-row strong { color:#d4ff5c; }
            .bio-seq { font-size:.66rem; color:#00d9c0; letter-spacing:2px; margin:10px 0 6px; }
            .bio-status { font-size:.68rem; color:#39ff88; letter-spacing:1px; }
            .bio-hint { font-size:.62rem; color:#6da489; margin-top:10px; }
        `;
        document.head.appendChild(style);
        this.overlay = overlay;
    }

    update(elapsed, state) {
        const phase = document.getElementById('bio-phase');
        const zoom = document.getElementById('bio-zoom');
        const status = document.getElementById('bio-status');
        if (phase) phase.textContent = state.phase;
        if (zoom) zoom.textContent = '×' + state.zoom;
        if (status) status.textContent = state.pulse > 0 ? '⚡ PULSO DE MITOSIS ACTIVO' : 'CULTIVO ESTABLE';
    }

    dispose() {
        this.overlay?.remove();
        document.getElementById('bio-hud-style')?.remove();
    }
}
