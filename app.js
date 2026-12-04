import { CyberpunkWorld } from './world-01-cyberpunk/cyberpunk-world.js';
import { SolarWorld } from './world-02-solar/solar-world.js';
import { MuseumWorld } from './world-03-museum/museum-world.js';
import { AudioWorld } from './world-04-audio/audio-world.js';
import { OSWorld } from './world-05-os/os-world.js';
import { FluidWorld } from './world-06-fluids/fluid-world.js';
import { SynthwaveWorld } from './world-07-synthwave/synthwave-world.js';
import { FractalWorld } from './world-08-fractals/fractal-world.js';
import { SatelliteWorld } from './world-09-satellites/satellite-world.js';
import { HackingWorld } from './world-10-hacking/hacking-world.js';

class NexusEngine {
    constructor() {
        this.container = document.getElementById('webgl-container');
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 2000);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.autoClear = true;

        this.renderer.domElement.style.position = 'absolute';
        this.renderer.domElement.style.top = '0';
        this.renderer.domElement.style.left = '0';
        this.container.appendChild(this.renderer.domElement);

        this.clock = new THREE.Clock();
        this.activeWorld = null;

        this.initManifest();
        this.bindEvents();
    }

    async initManifest() {
        const res = await fetch('./manifest.json');
        const manifest = await res.json();
        const dropdown = document.getElementById('world-dropdown');
        dropdown.innerHTML = '';

        manifest.worlds.forEach(w => {
            const opt = document.createElement('option');
            opt.value = w.id;
            opt.textContent = w.active ? w.name : `${w.name} [EN CONSTRUCCIÓN]`;
            opt.disabled = !w.active;
            dropdown.appendChild(opt);
        });

        await this.loadWorld(1);
    }

    async loadWorld(id) {
        if (this.activeWorld && this.activeWorld.dispose) {
            this.activeWorld.dispose();
        }
        while(this.scene.children.length > 0) {
            this.scene.remove(this.scene.children[0]);
        }

        this.scene.background = new THREE.Color(0x000000);

        if (id === 1) {
            this.activeWorld = new CyberpunkWorld(this.scene, this.camera, this.renderer);
            await this.activeWorld.init();
        } else if (id === 2) {
            this.activeWorld = new SolarWorld(this.scene, this.camera, this.renderer);
            await this.activeWorld.init();
        } else if (id === 3) {
            this.activeWorld = new MuseumWorld(this.scene, this.camera, this.renderer);
            await this.activeWorld.init();
        } else if (id === 4) {
            this.activeWorld = new AudioWorld(this.scene, this.camera, this.renderer);
            await this.activeWorld.init();
        } else if (id === 5) {
            this.activeWorld = new OSWorld(this.scene, this.camera, this.renderer);
            await this.activeWorld.init();
        } else if (id === 6) {
            this.activeWorld = new FluidWorld(this.scene, this.camera, this.renderer);
            await this.activeWorld.init();
        } else if (id === 7) {
            this.activeWorld = new SynthwaveWorld(this.scene, this.camera, this.renderer);
            await this.activeWorld.init();
        } else if (id === 8) {
            this.activeWorld = new FractalWorld(this.scene, this.camera, this.renderer);
            await this.activeWorld.init();
        } else if (id === 9) {
            this.activeWorld = new SatelliteWorld(this.scene, this.camera, this.renderer);
            await this.activeWorld.init();
        } else if (id === 10) {
            this.activeWorld = new HackingWorld(this.scene, this.camera, this.renderer);
            await this.activeWorld.init();
        }
    }

    bindEvents() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            if (this.activeWorld && this.activeWorld.resize) {
                this.activeWorld.resize(window.innerWidth, window.innerHeight);
            }
        });

        document.getElementById('world-dropdown').addEventListener('change', (e) => {
            this.loadWorld(parseInt(e.target.value));
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const delta = this.clock.getDelta();
        const elapsed = this.clock.getElapsedTime();

        if (this.activeWorld) {
            this.activeWorld.update(delta, elapsed);
        }

        this.renderer.render(this.scene, this.camera);
    }
}

const engine = new NexusEngine();
engine.animate();