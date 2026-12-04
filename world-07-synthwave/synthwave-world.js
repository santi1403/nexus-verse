import { SynthwaveTrack } from './synthwave-track.js';
import { SynthwaveShip } from './synthwave-ship.js';
import { SynthwaveHUD } from './synthwave-hud.js';
import { SynthwavePlayer } from './synthwave-player.js';
import { SynthwaveEffects } from './synthwave-effects.js';

export class SynthwaveWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.track = null;
        this.ship = null;
        this.hud = null;
        this.player = null;
        this.effects = null;
    }

    async init() {
        const [vertShader, fragShader] = await Promise.all([
            fetch('./world-07-synthwave/synthwave.vert').then(r => r.text()),
            fetch('./world-07-synthwave/synthwave.frag').then(r => r.text())
        ]);

        this.scene.background = new THREE.Color(0x05021a);
        this.scene.fog = new THREE.FogExp2(0x05021a, 0.008);

        const ambient = new THREE.AmbientLight(0xff007f, 0.6);
        this.scene.add(ambient);

        const light = new THREE.DirectionalLight(0x00f3ff, 2.0);
        light.position.set(0, 30, 20);
        this.scene.add(light);

        this.track = new SynthwaveTrack(this.scene);
        await this.track.init(vertShader, fragShader);

        this.ship = new SynthwaveShip(this.scene);
        this.ship.init();

        this.player = new SynthwavePlayer(this.scene, this.camera);
        this.player.init();

        this.hud = new SynthwaveHUD();
        this.hud.init();

        this.effects = new SynthwaveEffects(this.scene);
        this.effects.init();
    }

    update(delta, elapsed) {
        if (this.player) {
            const shipData = this.player.update(delta);
            if (this.ship) {
                this.ship.update(shipData.x, shipData.z, shipData.tilt);
            }
            if (this.hud) {
                this.hud.updateSpeed(850);
            }
        }

        if (this.track) {
            this.track.update(elapsed);
        }

        if (this.effects) {
            this.effects.update(delta);
        }
    }

    dispose() {
        if (this.track) this.track.dispose();
        if (this.ship) this.ship.dispose();
        if (this.hud) this.hud.dispose();
        if (this.player) this.player.dispose();
        if (this.effects) this.effects.dispose();
    }
}