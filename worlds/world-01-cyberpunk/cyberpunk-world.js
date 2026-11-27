import { CityGenerator } from './city-generator.js';
import { NeonTrails } from './neon-trails.js';
import { DroneSwarm } from './drone-swarm.js';

export class CyberpunkWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.keys = {};
        this.yaw = 0;
        this.pitch = 0.25;
        this.isMouseDown = false;
        this.nearbyHologram = null;
        this.trails = null;
        this.drones = null;
    }

    async init() {
        const [configRes, vertRes, fragRes] = await Promise.all([
            fetch('./worlds/world-01-cyberpunk/config.json'),
            fetch('./worlds/world-01-cyberpunk/neon.vert'),
            fetch('./worlds/world-01-cyberpunk/neon.frag')
        ]);

        this.config = await configRes.json();
        const vertShader = await vertRes.text();
        const fragShader = await fragRes.text();

        this.scene.fog = new THREE.FogExp2(this.config.fogColor, this.config.fogDensity);
        this.scene.background = new THREE.Color(this.config.fogColor);

        const hemiLight = new THREE.HemisphereLight(0x00f3ff, 0xff0055, 0.9);
        this.scene.add(hemiLight);

        this.city = new CityGenerator(this.scene, this.config, vertShader, fragShader);
        this.city.build();

        this.createPlayerAvatar();
        this.setupInputs();

        this.trails = new NeonTrails(this.scene, this.player);
        this.trails.init();
        this.drones = new DroneSwarm(this.scene, this.player);
        this.drones.init();
    }

    createPlayerAvatar() {
        this.player = new THREE.Group();
        this.player.position.set(0, 8, 15);

        const bodyGeo = new THREE.ConeGeometry(1.1, 3.6, 6);
        bodyGeo.rotateX(-Math.PI / 2);
        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0x0a0f24,
            emissive: 0x00f3ff,
            emissiveIntensity: 0.4,
            metalness: 0.9,
            roughness: 0.1
        });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        this.player.add(body);

        const thrusterGeo = new THREE.SphereGeometry(0.55, 12, 12);
        const thrusterMat = new THREE.MeshBasicMaterial({ color: 0xff0055 });
        const thruster = new THREE.Mesh(thrusterGeo, thrusterMat);
        thruster.position.z = 1.8;
        this.player.add(thruster);

        const playerLight = new THREE.PointLight(0x00f3ff, 2, 30);
        this.player.add(playerLight);

        this.scene.add(this.player);
    }

    setupInputs() {
        this.onKeyDown = (e) => {
            this.keys[e.code] = true;
            if (e.code === 'KeyE' && this.nearbyHologram) {
                this.openHologramModal(this.nearbyHologram);
            }
        };
        this.onKeyUp = (e) => { this.keys[e.code] = false; };
        this.onMouseDown = () => { this.isMouseDown = true; };
        this.onMouseUp = () => { this.isMouseDown = false; };
        this.onMouseMove = (e) => {
            if (!this.isMouseDown) return;
            this.yaw -= e.movementX * 0.005;
            this.pitch = Math.max(-0.4, Math.min(1.1, this.pitch + e.movementY * 0.005));
        };

        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        window.addEventListener('mousedown', this.onMouseDown);
        window.addEventListener('mouseup', this.onMouseUp);
        window.addEventListener('mousemove', this.onMouseMove);

        document.getElementById('close-modal').onclick = () => {
            document.getElementById('holo-modal').classList.add('hidden');
        };
    }

    openHologramModal(data) {
        document.getElementById('modal-title').innerText = data.title;
        document.getElementById('modal-category').innerText = data.category;
        document.getElementById('modal-description').innerText = data.description;
        
        const statsDiv = document.getElementById('modal-stats');
        statsDiv.innerHTML = data.stats.map(s => `<span>${s}</span>`).join('');
        
        document.getElementById('holo-modal').classList.remove('hidden');
    }

    update(delta, elapsed) {
        if (!this.player || !this.city) return;

        this.city.update(delta, elapsed);

        if (this.trails) this.trails.update(delta, elapsed);
        if (this.drones) this.drones.update(delta, elapsed);

        const speed = this.config.playerSpeed * delta;
        const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

        let moved = false;
        if (this.keys['KeyW'] || this.keys['ArrowUp']) { this.player.position.addScaledVector(forward, speed); moved = true; }
        if (this.keys['KeyS'] || this.keys['ArrowDown']) { this.player.position.addScaledVector(forward, -speed); moved = true; }
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) { this.player.position.addScaledVector(right, -speed); moved = true; }
        if (this.keys['KeyD'] || this.keys['ArrowRight']) { this.player.position.addScaledVector(right, speed); moved = true; }
        if (this.keys['Space']) { this.player.position.y += speed * 0.7; }
        if (this.keys['ShiftLeft']) { this.player.position.y = Math.max(2, this.player.position.y - speed * 0.7); }

        this.player.rotation.y = this.yaw;
        this.player.rotation.z = moved ? Math.sin(elapsed * 10) * 0.06 : 0;

        const camDist = 14;
        const camX = this.player.position.x + Math.sin(this.yaw) * camDist * Math.cos(this.pitch);
        const camY = this.player.position.y + Math.sin(this.pitch) * camDist + 3;
        const camZ = this.player.position.z + Math.cos(this.yaw) * camDist * Math.cos(this.pitch);

        this.camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.12);
        this.camera.lookAt(this.player.position.x, this.player.position.y + 1.5, this.player.position.z);

        document.getElementById('player-coords').innerText = 
            `POS: X:${this.player.position.x.toFixed(1)} Y:${this.player.position.y.toFixed(1)} Z:${this.player.position.z.toFixed(1)}`;

        this.nearbyHologram = null;
        for (const h of this.city.hologramMeshes) {
            const dist = this.player.position.distanceTo(h.position);
            if (dist < 14) {
                this.nearbyHologram = h.userData;
                break;
            }
        }

        const prompt = document.getElementById('proximity-prompt');
        if (this.nearbyHologram) {
            prompt.classList.remove('hidden');
        } else {
            prompt.classList.add('hidden');
        }
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        window.removeEventListener('mousedown', this.onMouseDown);
        window.removeEventListener('mouseup', this.onMouseUp);
        window.removeEventListener('mousemove', this.onMouseMove);
        if (this.trails) this.trails.dispose();
        if (this.drones) this.drones.dispose();
    }
}