import { GalleryArchitecture } from './gallery-architecture.js';
import { ArtExhibits } from './art-exhibits.js';
import { MuseumHUD } from './museum-hud.js';
import { MuseumPlayer } from './museum-player.js';
import { MuseumEffects } from './museum-effects.js';
import { LightingMoods } from './lighting-moods.js';

export class MuseumWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.architecture = null;
        this.exhibits = null;
        this.hud = null;
        this.player = null;
        this.effects = null;
        this.exhibitsData = [];
    }

    async init() {
        const res = await fetch('./worlds/world-03-museum/museum-data.json');
        const museumConfig = await res.json();
        this.exhibitsData = museumConfig.exhibits;

        const [vertShader, fragShader] = await Promise.all([
            fetch('./worlds/world-03-museum/exhibit.vert').then(r => r.text()),
            fetch('./worlds/world-03-museum/exhibit.frag').then(r => r.text())
        ]);

        this.scene.background = new THREE.Color(0x02040c);
        this.scene.fog = new THREE.FogExp2(0x02040c, 0.02);

        const ambient = new THREE.AmbientLight(0x223355, 0.8);
        this.scene.add(ambient);

        const pointLight = new THREE.PointLight(0x00f3ff, 2.0, 50);
        pointLight.position.set(0, 12, 0);
        this.scene.add(pointLight);

        this.architecture = new GalleryArchitecture(this.scene);
        this.architecture.init();

        this.exhibits = new ArtExhibits(this.scene);
        await this.exhibits.init(this.exhibitsData, vertShader, fragShader);

        this.player = new MuseumPlayer(this.scene, this.camera, this.renderer);
        this.player.init();

        this.hud = new MuseumHUD();
        this.hud.init();

        this.effects = new MuseumEffects(this.scene);
        this.effects.init();

        this.moods = new LightingMoods(this.scene);
        this.moods.init();
        this.hud.setMoodButtons(idx => this.moods.setMood(idx));
    }

    update(delta, elapsed) {
        if (this.player) {
            this.player.update(delta);
        }

        if (this.exhibits) {
            this.exhibits.update(elapsed);
        }

        if (this.effects) {
            this.effects.update(delta);
        }

        if (this.moods) {
            this.moods.update(delta);
        }

        let nearest = null;
        let minDist = 8.0;
        if (this.exhibits && this.player) {
            this.exhibits.exhibitMeshes.forEach(item => {
                const dist = item.group.position.distanceTo(this.camera.position);
                if (dist < minDist) {
                    minDist = dist;
                    nearest = item.data;
                }
            });
            if (this.hud) {
                this.hud.update(nearest);
            }
        }
    }

    dispose() {
        if (this.architecture) this.architecture.dispose();
        if (this.exhibits) this.exhibits.dispose();
        if (this.player) this.player.dispose();
        if (this.hud) this.hud.dispose();
        if (this.effects) this.effects.dispose();
        if (this.moods) this.moods.dispose();
    }
}