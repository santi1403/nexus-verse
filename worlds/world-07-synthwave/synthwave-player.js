export class SynthwavePlayer {
    constructor(camera, config) {
        this.camera = camera;
        this.config = config;
        this.initialized = false;
        this.tempPosition = new THREE.Vector3();
        this.lookTarget = new THREE.Vector3();
    }

    init() {
        this.camera.fov = this.config.fovBase;
        this.camera.updateProjectionMatrix();
        this.initialized = false;
    }

    update(delta, shipState, track) {
        const frame = track.getFrame(shipState.progress);

        const desired = frame.position.clone()
            .addScaledVector(frame.tangent, -this.config.distance)
            .addScaledVector(frame.side, shipState.lateral * 0.45);
        desired.y += this.config.height;

        const look = frame.position.clone()
            .addScaledVector(frame.tangent, this.config.lookAhead);
        look.y += 1.1;

        if (!this.initialized) {
            this.camera.position.copy(desired);
            this.initialized = true;
        } else {
            const alpha = 1 - Math.exp(-this.config.smoothing * Math.min(delta, 0.05));
            this.camera.position.lerp(desired, alpha);
        }

        this.camera.lookAt(look);

        const speedFactor = THREE.MathUtils.clamp(shipState.speed / shipState.maxSpeed, 0, 1);
        const targetFov = this.config.fovBase + (this.config.fovMax - this.config.fovBase) * speedFactor;
        if (Math.abs(this.camera.fov - targetFov) > 0.08) {
            this.camera.fov += (targetFov - this.camera.fov) * 0.12;
            this.camera.updateProjectionMatrix();
        }
    }

    dispose() {
        this.initialized = false;
    }
}
