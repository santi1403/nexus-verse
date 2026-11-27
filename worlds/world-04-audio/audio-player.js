export class AudioPlayer {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.angle = 0;
    }

    init() {
        this.camera.position.set(0, 15, 35);
        this.camera.lookAt(0, 0, 0);
    }

    update(delta) {
        // Órbita cinematográfica suave alrededor del visualizador central
        this.angle += delta * 0.15;
        this.camera.position.x = Math.cos(this.angle) * 35;
        this.camera.position.z = Math.sin(this.angle) * 35;
        this.camera.position.y = 15 + Math.sin(this.angle * 0.5) * 5;
        this.camera.lookAt(0, 0, 0);
    }

    dispose() {
        // No requiere limpieza compleja de eventos de ratón
    }
}