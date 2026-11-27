import { AudioAnalyzer } from './audio-analyzer.js';
import { VisualizerMesh } from './visualizer-mesh.js';
import { AudioRings } from './audio-rings.js';
import { AudioParticles } from './audio-particles.js';
import { AudioHUD } from './audio-hud.js';
import { AudioPlayer } from './audio-player.js';
import { VinylPlayer } from './vinyl-player.js';
import { SynthPads } from './synth-pads.js';

export class AudioWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.analyzer = null;
        this.visualizerMesh = null;
        this.rings = null;
        this.particles = null;
        this.hud = null;
        this.player = null;
        this.vinyl = null;
        this.synthPads = null;
    }

    async init() {
        const [vertShader, fragShader] = await Promise.all([
            fetch('./worlds/world-04-audio/audio.vert').then(r => r.text()),
            fetch('./worlds/world-04-audio/audio.frag').then(r => r.text())
        ]);

        this.scene.background = new THREE.Color(0x02030a);
        this.scene.fog = new THREE.FogExp2(0x02030a, 0.015);

        const ambient = new THREE.AmbientLight(0x112244, 0.8);
        this.scene.add(ambient);

        const light = new THREE.PointLight(0x00f3ff, 3.0, 60);
        light.position.set(0, 15, 0);
        this.scene.add(light);

        this.analyzer = new AudioAnalyzer(window.NEXUS?.audio || null);

        this.visualizerMesh = new VisualizerMesh(this.scene);
        await this.visualizerMesh.init(vertShader, fragShader);

        this.rings = new AudioRings(this.scene);
        this.rings.init();

        this.particles = new AudioParticles(this.scene);
        this.particles.init();

        this.player = new AudioPlayer(this.scene, this.camera);
        this.player.init();

        this.hud = new AudioHUD(this.analyzer);
        this.hud.init();

        this.vinyl = new VinylPlayer(this.scene, this.camera);
        this.vinyl.init();
        this.synthPads = new SynthPads(this.scene, this.camera);
        this.synthPads.init();

        this.onKeyDown = (e) => {
            if (e.code === 'KeyV') this.vinyl.setPlaying(!this.vinyl.playing);
            if (e.code === 'KeyP') this.vinyl.playing = !this.vinyl.playing;
            this.synthPads.pads.forEach(p => {
                if (e.code === p.userData.freq) p.userData.active = true;
            });
        };
        window.addEventListener('keydown', this.onKeyDown);
    }

    update(delta, elapsed) {
        const freqs = this.analyzer.getFrequencies();
        
        // Extraer bandas de frecuencia aproximadas
        const bass = freqs[4] || 0;
        const treble = freqs[120] || 0;

        if (this.visualizerMesh) {
            this.visualizerMesh.update(elapsed, bass, treble);
        }

        if (this.rings) {
            this.rings.update(delta, elapsed, bass);
        }

        if (this.particles) {
            this.particles.update(delta, treble);
        }

        if (this.player) {
            this.player.update(delta);
        }

        if (this.vinyl) {
            this.vinyl.update(delta, elapsed);
        }

        if (this.synthPads) {
            this.synthPads.update(delta);
        }
    }

    dispose() {
        if (this.analyzer) this.analyzer.dispose();
        if (this.visualizerMesh) this.visualizerMesh.dispose();
        if (this.rings) this.rings.dispose();
        if (this.particles) this.particles.dispose();
        if (this.hud) this.hud.dispose();
        if (this.player) this.player.dispose();
        if (this.vinyl) this.vinyl.dispose();
        if (this.synthPads) this.synthPads.dispose();
        if (this.onKeyDown) window.removeEventListener('keydown', this.onKeyDown);
    }
}