import { FluidContainer } from './fluid-container.js';
import { FluidParticles } from './fluid-particles.js';
import { FluidEffects } from './fluid-effects.js';
import { FluidHUD } from './fluid-hud.js';
import { FluidPlayer } from './fluid-player.js';
import { Bubbles } from './bubbles.js';
import { ColorPuddles } from './color-puddles.js';

export class FluidWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;

        this.container = null;
        this.particles = null;
        this.effects = null;
        this.hud = null;
        this.player = null;
        this.bubbles = null;
        this.puddles = null;
        this.statsAccumulator = 0;
    }

    async init() {
        const response = await fetch('./worlds/world-06-fluids/fluids-data.json');
        if (!response.ok) throw new Error('No se pudo cargar fluids-data.json (HTTP ' + response.status + ')');
        this.config = await response.json();

        const [vertShader, fragShader] = await Promise.all([
            fetch('./worlds/world-06-fluids/fluids.vert').then(r => {
                if (!r.ok) throw new Error('fluids.vert HTTP ' + r.status);
                return r.text();
            }),
            fetch('./worlds/world-06-fluids/fluids.frag').then(r => {
                if (!r.ok) throw new Error('fluids.frag HTTP ' + r.status);
                return r.text();
            })
        ]);

        this.scene.background = new THREE.Color(0x02040d);
        this.scene.fog = new THREE.FogExp2(0x02040d, 0.0085);

        const ambient = new THREE.AmbientLight(0x223355, 0.85);
        this.scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0x88ddff, 1.15);
        keyLight.position.set(18, 30, 12);
        this.scene.add(keyLight);

        const rimLight = new THREE.PointLight(0xff2d95, 2.2, 70, 2);
        rimLight.position.set(-16, 14, -16);
        this.scene.add(rimLight);

        this.container = new FluidContainer(this.scene, this.config.arena);
        this.container.init();

        this.particles = new FluidParticles(this.scene, this.config.fluid);
        await this.particles.init(vertShader, fragShader, this.renderer.getPixelRatio());
        this.particles.setBounds(this.container.getBounds());
        this.particles.setEmitter(this.container.getEmitter());

        this.effects = new FluidEffects(this.scene, this.container);
        this.effects.init();

        this.player = new FluidPlayer(this.camera, this.renderer.domElement, this.config.camera);
        this.player.init();

        this.bubbles = new Bubbles(this.scene, this.container);
        this.bubbles.init();

        this.puddles = new ColorPuddles(this.scene, this.camera, this.container, this.config);
        this.puddles.init();

        this.hud = new FluidHUD();
        this.hud.init();
        this.hud.update(this.particles.getStats());
    }

    update(delta, elapsed) {
        if (this.container) this.container.update(delta, elapsed);
        if (this.particles) this.particles.update(delta, elapsed);
        if (this.effects) this.effects.update(delta, elapsed);
        if (this.player) this.player.update(delta);
        if (this.bubbles) this.bubbles.update(delta);
        if (this.puddles) this.puddles.update(delta);

        this.statsAccumulator += delta;
        if (this.statsAccumulator > 0.25 && this.hud && this.particles) {
            this.hud.update(this.particles.getStats());
            this.statsAccumulator = 0;
        }
    }

    resize(width, height) {
        if (this.particles) {
            this.particles.resize(Math.min(window.devicePixelRatio || 1, 2));
        }
    }

    dispose() {
        if (this.player) this.player.dispose();
        if (this.hud) this.hud.dispose();
        if (this.effects) this.effects.dispose();
        if (this.particles) this.particles.dispose();
        if (this.container) this.container.dispose();
        if (this.bubbles) this.bubbles.dispose();
        if (this.puddles) this.puddles.dispose();
    }
}
