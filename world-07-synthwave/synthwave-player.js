export class SynthwavePlayer {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.positionX = 0;
        this.positionZ = 0;
        this.targetX = 0;
        this.moveState = { left: false, right: false };
    }

    init() {
        this.camera.position.set(0, 4, 8);

        this.onKeyDown = (e) => {
            if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.moveState.left = true;
            if (e.code === 'KeyD' || e.code === 'ArrowRight') this.moveState.right = true;
        };

        this.onKeyUp = (e) => {
            if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.moveState.left = false;
            if (e.code === 'KeyD' || e.code === 'ArrowRight') this.moveState.right = false;
        };

        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
    }

    update(delta) {
        // Dirección lateral fluida
        let steer = 0;
        if (this.moveState.left) steer -= 1;
        if (this.moveState.right) steer += 1;

        this.targetX += steer * 15.0 * delta;
        this.targetX = Math.max(-15, Math.min(15, this.targetX));
        
        // Interpolación suave (Lerp) para la posición de la nave
        this.positionX += (this.targetX - this.positionX) * (delta * 10.0);

        // Actualizar la posición de la cámara detrás de la nave
        this.camera.position.x = this.positionX * 0.5;
        this.camera.position.y = 4.0;
        this.camera.position.z = this.positionZ + 8.0;
        this.camera.lookAt(this.positionX * 0.2, 1.0, this.positionZ - 10.0);

        return {
            x: this.positionX,
            z: this.positionZ,
            tilt: steer * 0.4
        };
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
    }
}