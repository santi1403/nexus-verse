// 20. Desierto de Ecos — dunas procedurales, monólitos y espejismo
import { DesertDunes } from './desert-dunes.js';
import { DesertMonoliths } from './desert-monoliths.js';
import { DesertSand } from './desert-sand.js';

export class DesertWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.config = null;
        this.dunes = null;
        this.monoliths = null;
        this.sand = null;
        this.hud = null;
        this.sun = null;
        this.theta = 0.35;
        this.pitch = 0.18;
        this.distance = 78;
        this.windAngle = 0;
        this.pulse = 0;
        this.keys = {};
        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
    }

    async init() {
        const response = await fetch('./worlds/world-20-desert/desert-data.json');
        if (!response.ok) throw new Error('No se pudo cargar desert-data.json (HTTP ' + response.status + ')');
        this.config = await response.json();

        const [vert, frag] = await Promise.all([
            fetch('./worlds/world-20-desert/desert.vert').then(r => {
                if (!r.ok) throw new Error('desert.vert HTTP ' + r.status);
                return r.text();
            }),
            fetch('./worlds/world-20-desert/desert.frag').then(r => {
                if (!r.ok) throw new Error('desert.frag HTTP ' + r.status);
                return r.text();
            })
        ]);

        const p = this.config.palette;
        this.scene.background = new THREE.Color(p.background);
        this.scene.fog = new THREE.FogExp2(p.background, 0.0042);
        this.scene.add(new THREE.AmbientLight(0x664033, 1.05));

        // Sol bajo en el horizonte con luz cálida rasante
        const sunCfg = this.config.sun;
        const sunGeo = new THREE.SphereGeometry(sunCfg.radius, 24, 16);
        const sunMat = new THREE.MeshBasicMaterial({ color: p.accent, fog: false });
        this.sun = new THREE.Mesh(sunGeo, sunMat);
        this.sun.position.set(0, sunCfg.height, -sunCfg.distance);
        this.scene.add(this.sun);
        this.sunGeometry = sunGeo;
        this.sunMaterial = sunMat;

        const sunLight = new THREE.DirectionalLight(p.primary, 1.7);
        sunLight.position.set(12, 18, -sunCfg.distance);
        this.scene.add(sunLight);

        const glow = new THREE.PointLight(p.secondary, 3.0, 260, 2);
        glow.position.set(0, sunCfg.height + 4, -sunCfg.distance + 20);
        this.scene.add(glow);

        this.dunes = new DesertDunes(this.scene, this.config.dunes, p, vert, frag);
        this.dunes.init();

        this.monoliths = new DesertMonoliths(this.scene, this.config.monoliths, p);
        this.monoliths.init();

        this.sand = new DesertSand(this.scene, this.config.sand, p, vert, frag, sunCfg.distance * 0.72);
        this.sand.init();

        this.hud = new DesertHUD();
        this.hud.init();

        this.distance = this.config.camera.distance;
        this.bindInputs();
        this.updateCamera();
    }

    bindInputs() {
        const canvas = this.renderer.domElement;
        const min = this.config.camera.minDistance;
        const max = this.config.camera.maxDistance;

        this.onDown = event => {
            this.isDragging = true;
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onUp = () => { this.isDragging = false; };
        this.onMove = event => {
            if (!this.isDragging) return;
            this.theta -= (event.clientX - this.lastX) * 0.004;
            this.pitch = Math.max(-0.12, Math.min(0.7, this.pitch + (event.clientY - this.lastY) * 0.003));
            this.lastX = event.clientX;
            this.lastY = event.clientY;
        };
        this.onWheel = event => {
            this.distance = Math.max(min, Math.min(max, this.distance + event.deltaY * 0.07));
            event.preventDefault();
        };
        this.onKeyDown = event => {
            this.keys[event.code] = true;
            if (event.code === 'Space') {
                event.preventDefault();
                this.pulse = 1.8;
                this.monoliths?.triggerPulse();
            }
        };
        this.onKeyUp = event => { this.keys[event.code] = false; };

        canvas.addEventListener('pointerdown', this.onDown);
        window.addEventListener('pointerup', this.onUp);
        window.addEventListener('pointermove', this.onMove);
        canvas.addEventListener('wheel', this.onWheel, { passive: false });
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
    }

    updateCamera() {
        const height = this.config.camera.height;
        this.camera.position.set(
            Math.sin(this.theta) * Math.cos(this.pitch) * this.distance,
            height + Math.sin(this.pitch) * this.distance,
            Math.cos(this.theta) * Math.cos(this.pitch) * this.distance
        );
        this.camera.lookAt(0, 2, 0);
    }

    update(delta, elapsed) {
        if (!this.config) return;
        const k = this.keys;
        if (k['ArrowLeft'] || k['KeyA']) this.windAngle += delta * 0.8;
        if (k['ArrowRight'] || k['KeyD']) this.windAngle -= delta * 0.8;
        if (k['ArrowUp'] || k['KeyW']) this.pitch = Math.min(0.7, this.pitch + delta * 0.35);
        if (k['ArrowDown'] || k['KeyS']) this.pitch = Math.max(-0.12, this.pitch - delta * 0.35);

        this.theta += delta * this.config.camera.orbitSpeed;
        this.pulse = Math.max(0, this.pulse - delta);
        this.updateCamera();

        if (this.sun) {
            const s = 1 + Math.sin(elapsed * 0.8) * 0.015;
            this.sun.scale.setScalar(s);
        }
        if (this.dunes) this.dunes.update(delta, elapsed, this.pulse);
        if (this.monoliths) this.monoliths.update(delta, elapsed);
        if (this.sand) this.sand.update(delta, elapsed, this.windAngle, this.pulse);

        if (this.hud) {
            const degrees = ((this.windAngle * 180 / Math.PI) % 360 + 360) % 360;
            this.hud.update(elapsed, {
                wind: degrees,
                pulse: this.pulse,
                temperature: 42 + Math.sin(elapsed * 0.5) * 4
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
        this.dunes?.dispose();
        this.monoliths?.dispose();
        this.sand?.dispose();
        this.hud?.dispose();
        if (this.sun) this.scene.remove(this.sun);
        this.sunGeometry?.dispose();
        this.sunMaterial?.dispose();
    }
}

class DesertHUD {
    init() {
        if (document.getElementById('desert-hud-overlay')) return;
        const overlay = document.createElement('div');
        overlay.id = 'desert-hud-overlay';
        overlay.innerHTML = `
            <div class="desert-panel">
                <h3>🏜️ DESIERTO DE ECOS</h3>
                <p>Dunas cambiantes · Horizonte ilusorio</p>
                <div class="desert-row"><span>TEMPERATURA</span><strong id="desert-temp">42 °C</strong></div>
                <div class="desert-row"><span>DIRECCIÓN DEL VIENTO</span><strong id="desert-wind">000°</strong></div>
                <div class="desert-status" id="desert-status">ECOS EN REPOSO</div>
                <div class="desert-hint">Arrastra para mirar · A/D = viento · SPACE = eco</div>
            </div>`;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'desert-hud-style';
        style.textContent = `
            #desert-hud-overlay { position:fixed; top:76px; left:25px; z-index:20; pointer-events:none;
                font-family:'Courier New',monospace; color:#fff1d6; }
            .desert-panel { background:rgba(32,12,8,.84); border:1px solid #ffb347; padding:14px 18px;
                border-radius:6px; width:320px; box-shadow:0 0 24px rgba(255,107,53,.3); }
            .desert-panel h3 { color:#ffb347; font-size:.95rem; margin-bottom:6px; letter-spacing:1px; }
            .desert-panel p { font-size:.7rem; color:#c39b79; margin-bottom:10px; }
            .desert-row { display:flex; justify-content:space-between; font-size:.72rem; margin:6px 0; }
            .desert-row strong { color:#ffe9a8; }
            .desert-status { font-size:.68rem; color:#ffb347; letter-spacing:1px; margin-top:10px; }
            .desert-hint { font-size:.62rem; color:#a98468; margin-top:10px; }
        `;
        document.head.appendChild(style);
        this.overlay = overlay;
    }

    update(elapsed, state) {
        const temp = document.getElementById('desert-temp');
        const wind = document.getElementById('desert-wind');
        const status = document.getElementById('desert-status');
        if (temp) temp.textContent = Math.round(state.temperature) + ' °C';
        if (wind) wind.textContent = String(Math.round(state.wind)).padStart(3, '0') + '°';
        if (status) status.textContent = state.pulse > 0 ? '⟳ ECO PROPAGÁNDOSE' : 'ECOS EN REPOSO';
    }

    dispose() {
        this.overlay?.remove();
        document.getElementById('desert-hud-style')?.remove();
    }
}
