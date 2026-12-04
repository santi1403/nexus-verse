export class SatellitePlayer {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.angle = 0;
    }

    init() {
        this.camera.position.set(0, 5, 22);
        this.camera.lookAt(0, 0, 0);
    }

    update(delta) {
        // Rotación orbital suave de la cámara alrededor de la Tierra
        this.angle += delta * 0.1;
        this.camera.position.x = Math.cos(this.angle) * 22;
        this.camera.position.z = Math.sin(this.angle) * 22;
        this.camera.position.y = 5 + Math.sin(this.angle * 0.5) * 4;
        this.camera.lookAt(0, 0, 0);
    }

    dispose() {
        // Sin eventos complejos que limpiar
    }
}