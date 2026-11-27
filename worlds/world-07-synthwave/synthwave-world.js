import { SynthwaveTrack } from './synthwave-track.js';
import { SynthwaveShip } from './synthwave-ship.js';
import { SynthwavePlayer } from './synthwave-player.js';
import { SynthwaveEffects } from './synthwave-effects.js';
import { SynthwaveHUD } from './synthwave-hud.js';
import { SpectrumVisualizer } from './spectrum-visualizer.js';
import { CarCustomization } from './car-customization.js';
import { SynthwaveAnalyzer } from './synthwave-analyzer.js';

export class SynthwaveWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;

        this.track = null;
        this.ship = null;
        this.player = null;
        this.effects = null;
        this.hud = null;
        this.analyzer = null;
        this.spectrum = null;
        this.carCustom = null;
    }

    async init() {
        const response = await fetch('./worlds/world-07-synthwave/synthwave-data.json');
        if (!response.ok) throw new Error('No se pudo cargar synthwave-data.json (HTTP ' + response.status + ')');
        this.config = await response.json();

        const [vertShader, fragShader] = await Promise.all([
            fetch('./worlds/world-07-synthwave/synthwave.vert').then(r => {
                if (!r.ok) throw new Error('synthwave.vert HTTP ' + r.status);
                return r.text();
            }),
            fetch('./worlds/world-07-synthwave/synthwave.frag').then(r => {
                if (!r.ok) throw new Error('synthwave.frag HTTP ' + r.status);
                return r.text();
            })
        ]);

        this.scene.background = new THREE.Color(this.config.palette.sky);
        this.scene.fog = new THREE.FogExp2(this.config.palette.sky, 0.0015);

        const ambient = new THREE.AmbientLight(0x5544aa, 0.85);
        this.scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xff88dd, 1.2);
        keyLight.position.set(30, 60, 20);
        this.scene.add(keyLight);

        const fillLight = new THREE.DirectionalLight(0x33ffff, 0.65);
        fillLight.position.set(-25, 30, -20);
        this.scene.add(fillLight);

        this.track = new SynthwaveTrack(this.scene, this.config.track, this.config.palette);
        this.track.init(vertShader, fragShader);

        this.ship = new SynthwaveShip(this.scene, this.config.ship, this.config.palette);
        this.ship.init();

        this.player = new SynthwavePlayer(this.camera, this.config.camera);
        this.player.init();

        this.effects = new SynthwaveEffects(this.scene, this.config.palette, this.track);
        this.effects.init();

        this.analyzer = new SynthwaveAnalyzer(window.NEXUS?.audio || null);
        this.analyzer.init();

        this.spectrum = new SpectrumVisualizer();
        this.spectrum.init();

        this.carCustom = new CarCustomization(this.scene, this.ship, this.config);
        this.carCustom.init();

        this.hud = new SynthwaveHUD();
        this.hud.init({
            onToggleAuto: () => {
                if (!this.ship) return;
                this.ship.autoPilot = !this.ship.autoPilot;
                if (!this.ship.autoPilot) this.ship.targetLateral = this.ship.lateral;
            },
            onReset: () => this.ship?.reset()
        });
    }

    update(delta, elapsed) {
        if (this.ship && this.track) {
            this.ship.update(delta, elapsed, this.track);
        }

        const state = this.ship ? this.ship.getState() : null;

        if (this.track && state) {
            this.track.update(delta, elapsed, state.progress, state.speed);
        }

        if (this.player && state && this.track) {
            this.player.update(delta, state, this.track);
        }

        if (this.effects && state) {
            this.effects.update(delta, elapsed, this.camera, state);
        }

        if (this.hud && state) {
            this.hud.update(state, delta);
        }

        if (this.spectrum && this.analyzer) {
            this.spectrum.update(this.analyzer.getByteFrequencyData());
        }
    }

    dispose() {
        if (this.hud) this.hud.dispose();
        if (this.player) this.player.dispose();
        if (this.ship) this.ship.dispose();
        if (this.effects) this.effects.dispose();
        if (this.track) this.track.dispose();
        if (this.analyzer) this.analyzer.dispose();
        if (this.spectrum) this.spectrum.dispose();
        if (this.carCustom) this.carCustom.dispose();
    }
}
