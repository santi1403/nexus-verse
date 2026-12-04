import { SatelliteGlobe } from './satellite-globe.js';
import { SatelliteConstellation } from './satellite-constellation.js';
import { SatelliteHUD } from './satellite-hud.js';
import { SatellitePlayer } from './satellite-player.js';
import { SatelliteLinks } from './satellite-links.js';

export class SatelliteWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.globe = null;
        this.constellation = null;
        this.hud = null;
        this.player = null;
        this.links = null;
    }

    async init() {
        this.scene.background = new THREE.Color(0x010409);
        this.scene.fog = new THREE.FogExp2(0x010409, 0.005);

        const ambient = new THREE.AmbientLight(0x113355, 1.0);
        this.scene.add(ambient);

        const sunLight = new THREE.DirectionalLight(0x00f3ff, 2.5);
        sunLight.position.set(30, 20, 30);
        this.scene.add(sunLight);

        this.globe = new SatelliteGlobe(this.scene);
        this.globe.init();

        this.constellation = new SatelliteConstellation(this.scene);
        this.constellation.init();

        this.links = new SatelliteLinks(this.scene);
        this.links.init();

        this.player = new SatellitePlayer(this.scene, this.camera);
        this.player.init();

        this.hud = new SatelliteHUD();
        this.hud.init();
    }

    update(delta, elapsed) {
        if (this.globe) this.globe.update(delta);
        if (this.constellation) this.constellation.update(delta, elapsed);
        if (this.links) this.links.update(delta);
        if (this.player) this.player.update(delta);
    }

    dispose() {
        if (this.globe) this.globe.dispose();
        if (this.constellation) this.constellation.dispose();
        if (this.links) this.links.dispose();
        if (this.player) this.player.dispose();
        if (this.hud) this.hud.dispose();
    }
}