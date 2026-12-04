import { FractalEngine } from './fractal-engine.js';
import { FractalControls } from './fractal-controls.js';
import { FractalHUD } from './fractal-hud.js';
import { FractalParticles } from './fractal-particles.js';
import { FractalAudio } from './fractal-audio.js';

export class FractalWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.engine = null;
        this.controls = null;
        this.hud = null;
        this.particles = null;
        this.audio = null;
    }

    async init() {
        const [vertShader, fragShader] = await Promise.all([
            fetch('./world-08-fractals/fractal.vert').then(r => r.text()),
            fetch('./world-08-fractals/fractal.frag').then(r => r.text())
        ]);

        this.scene.background = new THREE.Color(0x02010a);

        this.engine = new FractalEngine(this.scene, this.renderer);
        await this.engine.init(vertShader, fragShader);

        this.controls = new FractalControls();
        this.controls.init();

        this.hud = new FractalHUD();
        this.hud.init();

        this.particles = new FractalParticles(this.scene);
        this.particles.init();

        this.audio = new FractalAudio();
        this.audio.init();
    }

    update(delta, elapsed) {
        if (this.engine) {
            this.engine.update(elapsed);
        }

        if (this.particles) {
            this.particles.update(delta);
        }

        if (this.audio) {
            this.audio.update(elapsed);
        }
    }

    resize(width, height) {
        if (this.engine) {
            this.engine.resize(width, height);
        }
    }

    dispose() {
        if (this.engine) this.engine.dispose();
        if (this.controls) this.controls.dispose();
        if (this.hud) this.hud.dispose();
        if (this.particles) this.particles.dispose();
        if (this.audio) this.audio.dispose();
    }
}