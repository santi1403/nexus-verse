export class FluidPlayer {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.angle = 0;
    }

    init() {
        this.camera.position.set(0, 8, 25);
        this.camera.lookAt(0, 2, 0);
    }

    update(delta) {
        // Rotación orbital cinematográfica suave alrededor del arenero de fluidos
        this.angle += delta * 0.1;
        this.camera.position.x = Math.cos(this.angle) * 25;
        this.camera.position.z = Math.sin(this.angle) * 25;
        this.camera.position.y = 8 + Math.sin(this.angle * 0.5) * 3;
        this.camera.lookAt(0, 2, 0);
    }

    dispose() {
        // No requiere limpieza compleja
    }
}