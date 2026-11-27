// 11. Catedral del Vacío — universo de cierre con arquitectura procedural
import { VoidGeometry } from './void-geometry.js';
import { VoidParticles } from './void-particles.js';

export class VoidWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.config = null;
        this.geometry = null;
        this.particles = null;
        this.singularity = null;
        this.hud = null;
        this.theta = 0;
        this.distance = 70;
        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.pitch = 0;
    }

    async init() {
        const response = await fetch('./worlds/world-11-void/void-data.json');
        if (!response.ok) throw new Error('void-data.json HTTP ' + response.status);
        this.config = await response.json();

        const [vert, frag] = await Promise.all([
            fetch('./worlds/world-11-void/void.vert').then(r => r.text()),
            fetch('./worlds/world-11-void/void.frag').then(r => r.text())
        ]);

        const p = this.config.palette;
        this.scene.background = new THREE.Color(p.background);
        this.scene.fog = new THREE.FogExp2(p.background, 0.004);
        this.scene.add(new THREE.AmbientLight(0x3b2e77, 0.9));
        const light = new THREE.PointLight(0x00f3ff, 3.2, 240, 2);
        light.position.set(0, 30, 0);
        this.scene.add(light);
        const rim = new THREE.PointLight(0xff2d95, 2.4, 200, 2);
        rim.position.set(-40, -20, -30);
        this.scene.add(rim);

        const coreGeo = new THREE.IcosahedronGeometry(this.config.singularity.radius, 4);
        const coreMat = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uColorA: { value: new THREE.Color(p.primary) },
                uColorB: { value: new THREE.Color(p.secondary) }
            },
            vertexShader: vert,
            fragmentShader: frag
        });
        this.singularity = new THREE.Mesh(coreGeo, coreMat);
        this.scene.add(this.singularity);

        const haloGeo = new THREE.TorusGeometry(this.config.singularity.radius * 1.9, 0.18, 8, 96);
        const haloMat = new THREE.MeshBasicMaterial({ color: p.accent, transparent: true, opacity: 0.7 });
        this.halo = new THREE.Mesh(haloGeo, haloMat);
        this.halo.rotation.x = Math.PI / 2.4;
        this.scene.add(this.halo);

        this.geometry = new VoidGeometry(this.scene, this.config.cathedral, p, vert, frag);
        this.geometry.init();

        this.particles = new VoidParticles(this.scene, this.config.particles, p);
        this.particles.init();

        this.hud = new VoidHUD();
        this.hud.init();

        this.bindInputs();
        this.camera.position.set(0, 12, this.distance);
        this.camera.lookAt(0, 0, 0);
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
            this.pitch = Math.max(-0.8, Math.min(0.8, this.pitch + (event.clientY - this.lastY) * 0.003));
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onWheel = event => {
            this.distance = Math.max(this.config.camera.minDistance,
                Math.min(this.config.camera.maxDistance, this.distance + event.deltaY * 0.05));
            event.preventDefault();
        };
        canvas.addEventListener('pointerdown', this.onDown);
        window.addEventListener('pointerup', this.onUp);
        window.addEventListener('pointermove', this.onMove);
        canvas.addEventListener('wheel', this.onWheel, { passive: false });
    }

    update(delta, elapsed) {
        if (this.singularity) {
            this.singularity.rotation.y += this.config.singularity.rotationSpeed * delta;
            this.singularity.material.uniforms.uTime.value = elapsed;
            const s = 1 + Math.sin(elapsed * 1.3) * 0.04;
            this.singularity.scale.setScalar(s);
        }
        if (this.halo) {
            this.halo.rotation.z += delta * 0.3;
            this.halo.rotation.y += delta * 0.12;
        }
        if (this.geometry) this.geometry.update(delta, elapsed);
        if (this.particles) this.particles.update(delta, elapsed);

        this.theta += delta * this.config.camera.orbitSpeed * 0.15;
        this.camera.position.set(
            Math.sin(this.theta) * Math.cos(this.pitch) * this.distance,
            Math.sin(this.pitch) * this.distance + 8,
            Math.cos(this.theta) * Math.cos(this.pitch) * this.distance
        );
        this.camera.lookAt(0, 0, 0);
        this.hud?.update(elapsed);
    }

    resize() {}

    dispose() {
        const canvas = this.renderer.domElement;
        canvas.removeEventListener('pointerdown', this.onDown);
        window.removeEventListener('pointerup', this.onUp);
        window.removeEventListener('pointermove', this.onMove);
        canvas.removeEventListener('wheel', this.onWheel);
        this.geometry?.dispose();
        this.particles?.dispose();
        this.hud?.dispose();
        if (this.singularity) {
            this.scene.remove(this.singularity);
            this.singularity.geometry.dispose();
            this.singularity.material.dispose();
        }
        if (this.halo) {
            this.scene.remove(this.halo);
            this.halo.geometry.dispose();
            this.halo.material.dispose();
        }
    }
}

class VoidHUD {
    init() {
        if (document.getElementById('void-hud-overlay')) return;
        const overlay = document.createElement('div');
        overlay.id = 'void-hud-overlay';
        overlay.innerHTML = `
            <div class="void-panel">
                <h3>🕳️ CATEDRAL DEL VACÍO</h3>
                <p>Realidad límite · Arquitectura procedural</p>
                <div class="void-status" id="void-status">SINGULARIDAD ESTABLE</div>
            </div>`;
        document.body.appendChild(overlay);
        const style = document.createElement('style');
        style.id = 'void-hud-style';
        style.textContent = `
            #void-hud-overlay { position:fixed; top:76px; left:25px; z-index:20; pointer-events:none;
                font-family:'Courier New',monospace; color:#e8d9ff; }
            .void-panel { background:rgba(10,2,30,.82); border:1px solid #7d00ff; padding:14px 18px;
                border-radius:6px; width:310px; box-shadow:0 0 22px rgba(125,0,255,.35); }
            .void-panel h3 { color:#bd7dff; font-size:.95rem; margin-bottom:6px; }
            .void-panel p { font-size:.72rem; color:#9f8fc0; margin-bottom:8px; }
            .void-status { font-size:.7rem; color:#00f3ff; letter-spacing:1px; }
        `;
        document.head.appendChild(style);
        this.overlay = overlay;
    }

    update(elapsed) {
        const el = document.getElementById('void-status');
        if (el) el.textContent = 'SINGULARIDAD ' + (Math.sin(elapsed * 1.3) > 0 ? 'ESTABLE ▲' : 'EN FLUJO ▼');
    }

    dispose() {
        this.overlay?.remove();
        document.getElementById('void-hud-style')?.remove();
    }
}
