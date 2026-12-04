export class HackingPlayer {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.angle = 0;
    }

    init() {
        this.camera.position.set(0, 2, 14);
        this.camera.lookAt(0, 0, 0);
    }

    update(delta) {
        // Órbita suave alrededor del núcleo central de hackeo
        this.angle += delta * 0.15;
        this.camera.position.x = Math.cos(this.angle) * 14;
        this.camera.position.z = Math.sin(this.angle) * 14;
        this.camera.position.y = 2 + Math.sin(this.angle * 0.5) * 2;
        this.camera.lookAt(0, 0, 0);
    }

    dispose() {
        // Sin eventos complejos
    }
}