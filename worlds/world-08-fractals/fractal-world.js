import { FractalEngine } from './fractal-engine.js';
import { FractalParticles } from './fractal-particles.js';
import { FractalAudio } from './fractal-audio.js';
import { FractalControls } from './fractal-controls.js';
import { FractalHUD } from './fractal-hud.js';
import { initJuliaModes } from './julia-mode.js';

export class FractalWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;

        this.engine = null;
        this.particles = null;
        this.audio = null;
        this.controls = null;
        this.hud = null;
        this.aura = null;
        this.auraGeometry = null;
        this.auraMaterial = null;
        this.orbitTraps = null;
    }

    async init() {
        initJuliaModes();
        const response = await fetch('./worlds/world-08-fractals/fractal-data.json');
        if (!response.ok) throw new Error('No se pudo cargar fractal-data.json (HTTP ' + response.status + ')');
        this.config = await response.json();

        const [vertShader, fragShader] = await Promise.all([
            fetch('./worlds/world-08-fractals/fractal.vert').then(r => {
                if (!r.ok) throw new Error('fractal.vert HTTP ' + r.status);
                return r.text();
            }),
            fetch('./worlds/world-08-fractals/fractal.frag').then(r => {
                if (!r.ok) throw new Error('fractal.frag HTTP ' + r.status);
                return r.text();
            })
        ]);

        this.scene.background = new THREE.Color(0x020108);
        this.scene.fog = new THREE.FogExp2(0x020108, 0.0055);

        const ambient = new THREE.AmbientLight(0x443366, 0.9);
        this.scene.add(ambient);

        const light = new THREE.PointLight(0x00f3ff, 2.4, 140, 2);
        light.position.set(18, 26, 30);
        this.scene.add(light);

        const light2 = new THREE.PointLight(0xbd00ff, 1.6, 140, 2);
        light2.position.set(-22, -14, -26);
        this.scene.add(light2);

        // Jaula geométrica sutil que da escala al fractal
        this.auraGeometry = new THREE.IcosahedronGeometry(22, 1);
        this.auraMaterial = new THREE.MeshBasicMaterial({
            color: 0x2b1650,
            wireframe: true,
            transparent: true,
            opacity: 0.16
        });
        this.aura = new THREE.Mesh(this.auraGeometry, this.auraMaterial);
        this.scene.add(this.aura);

        this.engine = new FractalEngine(
            this.config.fractal,
            this.config.particles,
            this.config.palette
        );

        const extra = ['julia', 'mandelbrot'];
        const existing = this.config.fractal.types || [];
        extra.forEach(id => {
            if (!existing.find(t => t.id === id)) {
                existing.push({ id, label: id.toUpperCase(), detail: 'Modo fractal (' + id + ')' });
            }
        });
        const types = existing;
        const defaultIndex = Math.max(0, types.findIndex(type => type.id === this.config.fractal.default));
        const orderedTypes = defaultIndex > 0
            ? [types[defaultIndex], ...types.filter((_, index) => index !== defaultIndex)]
            : types;

        this.particles = new FractalParticles(this.scene, this.engine, orderedTypes);
        await this.particles.init(vertShader, fragShader, this.renderer.getPixelRatio());

        this.audio = new FractalAudio();

        this.controls = new FractalControls(
            this.camera,
            this.renderer.domElement,
            this.config.camera,
            orderedTypes
        );
        this.controls.init();

        this.hud = new FractalHUD(orderedTypes);
        this.hud.init(index => {
            this.controls?.selectIndex(index);
        });

        this.controls.onTypeChange = type => {
            const changed = this.particles.setFractal(type.id);
            if (changed) this.hud.update(this.particles.getInfo());
        };

        this.hud.update(this.particles.getInfo());
    }

    update(delta, elapsed) {
        const bands = this.audio.update(elapsed);

        if (this.particles) this.particles.update(delta, elapsed, bands);
        if (this.controls) this.controls.update(delta);

        if (this.aura) {
            this.aura.rotation.y -= delta * 0.06;
            this.aura.rotation.x += delta * 0.02;
            const auraPulse = 1 + bands.bass * 0.05;
            this.aura.scale.setScalar(auraPulse);
        }
    }

    resize(width, height) {
        this.particles?.resize(Math.min(window.devicePixelRatio || 1, 2));
    }

    dispose() {
        if (this.hud) this.hud.dispose();
        if (this.controls) this.controls.dispose();
        if (this.audio) this.audio.dispose();
        if (this.particles) this.particles.dispose();

        if (this.aura) {
            this.scene.remove(this.aura);
            this.auraGeometry.dispose();
            this.auraMaterial.dispose();
            this.aura = null;
        }
    }
}
