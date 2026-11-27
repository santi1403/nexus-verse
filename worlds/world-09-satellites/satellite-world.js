import { SatelliteGlobe } from './satellite-globe.js';
import { SatelliteConstellation } from './satellite-constellation.js';
import { SatelliteLinks } from './satellite-links.js';
import { SatelliteBursts } from './satellite-bursts.js';
import { SatellitePlayer } from './satellite-player.js';
import { SatelliteHUD } from './satellite-hud.js';

export class SatelliteWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;

        this.globe = null;
        this.constellation = null;
        this.links = null;
        this.player = null;
        this.hud = null;
        this.nearest = null;
        this.telemetryTimer = 0;
        this.bursts = null;
    }

    async init() {
        const response = await fetch('./worlds/world-09-satellites/satellite-data.json');
        if (!response.ok) throw new Error('No se pudo cargar satellite-data.json (HTTP ' + response.status + ')');
        this.config = await response.json();

        const [vertShader, fragShader] = await Promise.all([
            fetch('./worlds/world-09-satellites/satellite.vert').then(r => {
                if (!r.ok) throw new Error('satellite.vert HTTP ' + r.status);
                return r.text();
            }),
            fetch('./worlds/world-09-satellites/satellite.frag').then(r => {
                if (!r.ok) throw new Error('satellite.frag HTTP ' + r.status);
                return r.text();
            })
        ]);

        this.scene.background = new THREE.Color(0x01040d);
        this.scene.fog = new THREE.FogExp2(0x01040d, 0.0022);

        const ambient = new THREE.AmbientLight(0x335588, 0.9);
        this.scene.add(ambient);

        const sunLight = new THREE.DirectionalLight(0xbfd8ff, 1.35);
        sunLight.position.set(40, 60, 30);
        this.scene.add(sunLight);

        const rimLight = new THREE.PointLight(0x2b7bff, 2.0, 120, 2);
        rimLight.position.set(-30, -20, -25);
        this.scene.add(rimLight);

        this.globe = new SatelliteGlobe(this.scene, this.config.globe);
        this.globe.init(vertShader, fragShader, this.config.groundStations);

        this.constellation = new SatelliteConstellation(this.scene, this.config.globe.radius, this.config.constellation);
        this.constellation.init();

        this.links = new SatelliteLinks(this.scene, this.config.links);
        this.links.init();

        this.bursts = new SatelliteBursts(this.scene, this.globe.radius, this.config.constellation);
        this.bursts.init();
        this.bursts.spawn(3);

        this.player = new SatellitePlayer(this.camera, this.renderer.domElement, this.config.camera);
        this.player.init();

        this.hud = new SatelliteHUD();
        this.hud.init();
    }

    update(delta, elapsed) {
        if (this.constellation) this.constellation.update(delta, elapsed);
        if (this.globe) this.globe.update(delta, elapsed);

        if (this.links && this.constellation && this.globe) {
            const stations = this.globe.getStations().map(station => station.position);
            this.links.update(delta, this.constellation.getPositions(), stations, elapsed);
        }

        if (this.bursts) this.bursts.update(delta, elapsed);
        if (this.player) this.player.update(delta);

        this.telemetryTimer += delta;
        if (this.telemetryTimer >= 0.35 && this.constellation) {
            this.telemetryTimer = 0;
            this.nearest = this.constellation.getNearest(this.camera.position);
        }

        if (this.hud && this.constellation && this.links) {
            const satellite = this.nearest ? this.nearest.satellite : null;
            this.hud.update({
                satelliteCount: this.constellation.getSatellites().length,
                activeLinks: this.links.getActiveLinks(),
                stationCount: this.globe ? this.globe.getStations().length : 0,
                satellite,
                altitudeKm: satellite ? this.constellation.getAltitudeKm(satellite) : 0
            }, delta);
        }
    }

    dispose() {
        if (this.hud) this.hud.dispose();
        if (this.player) this.player.dispose();
        if (this.links) this.links.dispose();
        if (this.constellation) this.constellation.dispose();
        if (this.globe) this.globe.dispose();
        if (this.bursts) this.bursts.dispose();
    }
}
