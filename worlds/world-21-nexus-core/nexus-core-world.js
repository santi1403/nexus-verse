// 21. Núcleo NEXUS — hub con un portal a cada universo
import { CoreHub } from './core-hub.js';
import { CoreParticles } from './core-particles.js';

export class NexusCoreWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.config = null;
        this.core = null;
        this.hub = null;
        this.particles = null;
        this.hud = null;
        this.theta = 0;
        this.pitch = 0.2;
        this.distance = 92;
        this.dragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.nearestWorld = null;
    }

    async init() {
        const response = await fetch('./worlds/world-21-nexus-core/core-data.json');
        if (!response.ok) throw new Error('core-data.json HTTP ' + response.status);
        this.config = await response.json();
        const [vert, frag] = await Promise.all([
            fetch('./worlds/world-21-nexus-core/core.vert').then(r => r.text()),
            fetch('./worlds/world-21-nexus-core/core.frag').then(r => r.text())
        ]);

        const p = this.config.palette;
        this.scene.background = new THREE.Color(p.background);
        this.scene.fog = new THREE.FogExp2(p.background, 0.0035);
        this.scene.add(new THREE.AmbientLight(0x264466, 1.0));
        const key = new THREE.PointLight(0x00f3ff, 3.4, 320, 2);
        key.position.set(0, 26, 0);
        this.scene.add(key);
        const rim = new THREE.PointLight(0xff2d95, 2.6, 280, 2);
        rim.position.set(-40, -18, -30);
        this.scene.add(rim);

        const coreGeo = new THREE.IcosahedronGeometry(this.config.hub.coreRadius, 4);
        const coreMat = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uColorA: { value: new THREE.Color(p.primary) },
                uColorB: { value: new THREE.Color(p.secondary) }
            },
            vertexShader: vert,
            fragmentShader: frag
        });
        this.core = new THREE.Mesh(coreGeo, coreMat);
        this.scene.add(this.core);

        const shellGeo = new THREE.TorusGeometry(this.config.hub.coreRadius * 1.9, 0.22, 8, 120);
        const shellMat = new THREE.MeshBasicMaterial({ color: p.accent, transparent: true, opacity: 0.65 });
        this.shell = new THREE.Mesh(shellGeo, shellMat);
        this.shell.rotation.x = Math.PI / 2.6;
        this.scene.add(this.shell);

        const worlds = window.NEXUS ? window.NEXUS.worlds : [];
        this.hub = new CoreHub(this.scene, this.config.hub, p, worlds);
        this.hub.init();

        this.particles = new CoreParticles(this.scene, this.config.particles, p);
        this.particles.init();

        this.hud = new CoreHUD();
        this.hud.init();
        this.bindInputs();
    }

    bindInputs() {
        const canvas = this.renderer.domElement;
        this.onDown = e => { this.dragging = true; this.lastX = e.clientX; this.lastY = e.clientY; };
        this.onUp = () => { this.dragging = false; };
        this.onMove = e => {
            if (!this.dragging) return;
            this.theta -= (e.clientX - this.lastX) * 0.005;
            this.pitch = Math.max(-0.9, Math.min(0.9, this.pitch + (e.clientY - this.lastY) * 0.003));
            this.lastX = e.clientX;
            this.lastY = e.clientY;
        };
        this.onWheel = e => {
            this.distance = Math.max(this.config.camera.minDistance,
                Math.min(this.config.camera.maxDistance, this.distance + e.deltaY * 0.06));
            e.preventDefault();
        };
        this.onKey = e => {
            if (e.code === 'Enter' && this.nearestWorld && window.NEXUS) {
                window.NEXUS.loadWorld(this.nearestWorld);
            }
        };
        canvas.addEventListener('pointerdown', this.onDown);
        window.addEventListener('pointerup', this.onUp);
        window.addEventListener('pointermove', this.onMove);
        canvas.addEventListener('wheel', this.onWheel, { passive: false });
        window.addEventListener('keydown', this.onKey);
    }

    update(delta, elapsed) {
        if (this.core) {
            this.core.rotation.y += delta * 0.1;
            this.core.material.uniforms.uTime.value = elapsed;
        }
        if (this.shell) { this.shell.rotation.z += delta * 0.2; this.shell.rotation.y += delta * 0.08; }
        if (this.hub) this.hub.update(delta, elapsed);
        if (this.particles) this.particles.update(delta, elapsed);

        this.theta += delta * this.config.hub.orbitSpeed * 0.12;
        this.camera.position.set(
            Math.sin(this.theta) * Math.cos(this.pitch) * this.distance,
            Math.sin(this.pitch) * this.distance + 6,
            Math.cos(this.theta) * Math.cos(this.pitch) * this.distance
        );
        this.camera.lookAt(0, 0, 0);

        const near = this.hub ? this.hub.nearest(this.camera.position) : null;
        this.nearestWorld = near && near.portal ? near.portal.userData.worldId : null;
        this.hud?.update(this.nearestWorld);
    }

    resize() {}

    dispose() {
        const canvas = this.renderer.domElement;
        canvas.removeEventListener('pointerdown', this.onDown);
        window.removeEventListener('pointerup', this.onUp);
        window.removeEventListener('pointermove', this.onMove);
        canvas.removeEventListener('wheel', this.onWheel);
        window.removeEventListener('keydown', this.onKey);
        this.hub?.dispose();
        this.particles?.dispose();
        this.hud?.dispose();
        [this.core, this.shell].forEach(mesh => {
            if (!mesh) return;
            this.scene.remove(mesh);
            mesh.geometry.dispose();
            mesh.material.dispose();
        });
    }
}

class CoreHUD {
    init() {
        if (document.getElementById('core21-hud-overlay')) return;
        const overlay = document.createElement('div');
        overlay.id = 'core21-hud-overlay';
        overlay.innerHTML = `
            <div class="core-panel">
                <h3>⚡ NÚCLEO NEXUS // 21 UNIVERSOS</h3>
                <p>Arrastra para orbitar · Rueda para acercar</p>
                <div class="core-target" id="core-target">ACÉRCATE A UN PORTAL Y PRESIONA ENTER</div>
            </div>`;
        document.body.appendChild(overlay);
        const style = document.createElement('style');
        style.id = 'core21-hud-style';
        style.textContent = `
            #core21-hud-overlay { position:fixed; top:76px; left:25px; z-index:20; pointer-events:none;
                font-family:'Courier New',monospace; color:#dff6ff; }
            .core-panel { background:rgba(2,8,22,.85); border:1px solid #00f3ff; padding:14px 18px;
                border-radius:6px; width:330px; box-shadow:0 0 22px rgba(0,243,255,.25); }
            .core-panel h3 { color:#00f3ff; font-size:.9rem; margin-bottom:6px; }
            .core-panel p { font-size:.7rem; color:#8fa6c4; margin-bottom:8px; }
            .core-target { font-size:.72rem; color:#f3e600; }
        `;
        document.head.appendChild(style);
        this.overlay = overlay;
    }

    update(worldId) {
        const el = document.getElementById('core-target');
        if (el) el.textContent = worldId
            ? '[ENTER] → UNIVERSO ' + String(worldId).padStart(2, '0')
            : 'ACÉRCATE A UN PORTAL Y PRESIONA ENTER';
    }

    dispose() {
        this.overlay?.remove();
        document.getElementById('core21-hud-style')?.remove();
    }
}
