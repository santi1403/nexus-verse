// Third-eye camera mode: cámara cuenta cohete, vidaThree del paseo por la ciudad.
export class DroneSwarm {
    constructor(scene, player) {
        this.scene = scene;
        this.player = player;
        this.drones = [];
        this.time = 0;
    }

    init() {
        const geo = new THREE.SphereGeometry(0.3, 8, 6);
        for (let i = 0; i < 8; i++) {
            const mat = new THREE.MeshStandardMaterial({
                color: new THREE.Color(0x00f3ff), metalness: 0.7, roughness: 0.3, emissive: 0x00f3ff
            });
            const drone = new THREE.Mesh(geo, mat);
            drone.userData.angle = Math.random() * Math.PI * 2;
            drone.userData.height = 8 + Math.random() * 6;
            drone.userData.speed = 0.4 + Math.random() * 0.5;
            this.scene.add(drone);
            this.drones.push(drone);
        }
    }

    update(delta, elapsed) {
        this.time += delta;
        const c = this.player.position;
        this.drones.forEach(d => {
            d.userData.angle += d.userData.speed * delta * 0.6;
            const r = 9 + 4 * Math.sin(elapsed * 0.5 + d.userData.angle);
            d.position.set(
                c.x + Math.cos(d.userData.angle) * r,
                c.y + d.userData.height + Math.sin(elapsed + d.userData.angle) * 1.5,
                c.z + Math.sin(d.userData.angle) * r
            );
        });
    }

    dispose() {
        this.drones.forEach(d => this.scene.remove(d));
        this.drones = [];
    }
}
