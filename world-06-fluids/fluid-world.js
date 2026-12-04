import { FluidContainer } from './fluid-container.js';
import { FluidParticles } from './fluid-particles.js';
import { FluidHUD } from './fluid-hud.js';
import { FluidPlayer } from './fluid-player.js';
import { FluidEffects } from './fluid-effects.js';

export class FluidWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.container = null;
        this.fluidParticles = null;
        this.hud = null;
        this.player = null;
        this.effects = null;
    }

    async init() {
        const [vertShader, fragShader] = await Promise.all([
            fetch('./world-06-fluids/fluids.vert').then(r => r.text()),
            fetch('./world-06-fluids/fluids.frag').then(r => r.text())
        ]);

        this.scene.background = new THREE.Color(0x02030a);
        this.scene.fog = new THREE.FogExp2(0x02030a, 0.015);

        const ambient = new THREE.AmbientLight(0x112244, 0.8);
        this.scene.add(ambient);

        const light = new THREE.PointLight(0x00f3ff, 3.0, 50);
        light.position.set(0, 15, 0);
        this.scene.add(light);

        this.container = new FluidContainer(this.scene);
        this.container.init();

        this.fluidParticles = new FluidParticles(this.scene);
        await this.fluidParticles.init(vertShader, fragShader);

        this.player = new FluidPlayer(this.scene, this.camera);
        this.player.init();

        this.hud = new FluidHUD();
        this.hud.init();

        this.effects = new FluidEffects(this.scene);
        this.effects.init();
    }

    update(delta, elapsed) {
        if (this.player) {
            this.player.update(delta);
        }

        if (this.fluidParticles) {
            this.fluidParticles.update(delta, elapsed);
        }

        if (this.effects) {
            this.effects.update(delta);
        }
    }

    dispose() {
        if (this.container) this.container.dispose();
        if (this.fluidParticles) this.fluidParticles.dispose();
        if (this.hud) this.hud.dispose();
        if (this.player) this.player.dispose();
        if (this.effects) this.effects.dispose();
    }
}