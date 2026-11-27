import { OrbitManager } from './orbit-manager.js?v=3';
import { Spaceship } from './spaceship.js?v=3';
import { SolarHUD } from './solar-hud.js?v=3';
import { SolarEffects } from './solar-effects.js?v=3';
import { SunCorona } from './sun-corona.js?v=3';

export class SolarWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.bodiesData = null;
        this.orbitManager = null;
        this.spaceship = null;
        this.hud = null;
        this.effects = null;
    }

    async init() {
        const res = await fetch('./worlds/world-02-solar/planets-data.json?v=3');
        const configData = await res.json();
        this.config = configData.simulationConfig;
        this.celestialBodiesData = configData.celestialBodies;

        const [sunVert, sunFrag, atmosVert, atmosFrag] = await Promise.all([
            fetch('./worlds/world-02-solar/sun.vert?v=3').then(r => r.text()),
            fetch('./worlds/world-02-solar/sun.frag?v=3').then(r => r.text()),
            fetch('./worlds/world-02-solar/atmosphere.vert?v=3').then(r => r.text()),
            fetch('./worlds/world-02-solar/atmosphere.frag?v=3').then(r => r.text())
        ]);

        this.scene.background = new THREE.Color(0x010208);
        this.scene.fog = new THREE.FogExp2(0x010208, 0.0004);

        const ambient = new THREE.AmbientLight(0x223344, 0.6);
        this.scene.add(ambient);

        // Resetear posición de cámara para evitar artefactos al entrar
        this.camera.position.set(0, 30, 100);
        this.camera.lookAt(0, 0, 0);

        this.orbitManager = new OrbitManager(this.scene, this.config, this.celestialBodiesData);
        await this.orbitManager.init(sunVert, sunFrag, atmosVert, atmosFrag);

        this.spaceship = new Spaceship(this.scene, this.camera);
        this.spaceship.init();

        this.hud = new SolarHUD();
        this.hud.init();

        this.effects = new SolarEffects(this.scene);
        this.effects.init();

        const sunBody = this.orbitManager.bodies.find(b => b.data.id === 'sun');
        if (sunBody) {
            this.sunCorona = new SunCorona(this.scene, sunBody.group);
            this.sunCorona.init();
        }
    }

    update(delta, elapsed) {
        if (this.orbitManager) {
            this.orbitManager.update(delta, 1.0, elapsed);
        }

        if (this.spaceship) {
            this.spaceship.update(delta);
        }

        if (this.effects && this.spaceship) {
            this.effects.update(delta, this.spaceship.speed);
        }

        if (this.sunCorona) {
            this.sunCorona.update(elapsed);
        }

        let nearest = null;
        let minDist = Infinity;
        if (this.orbitManager && this.spaceship) {
            this.orbitManager.bodies.forEach(b => {
                const dist = b.group.position.distanceTo(this.spaceship.group.position);
                if (dist < minDist) {
                    minDist = dist;
                    nearest = b.data;
                }
            });
            if (this.hud) {
                this.hud.update(this.spaceship.speed, nearest);
            }
        }
    }

    dispose() {
        if (this.orbitManager) this.orbitManager.dispose();
        if (this.spaceship) this.spaceship.dispose();
        if (this.hud) this.hud.dispose();
        if (this.effects) this.effects.dispose();
        if (this.sunCorona) this.sunCorona.dispose();
    }
}