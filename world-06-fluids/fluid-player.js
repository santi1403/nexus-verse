export class FluidPlayer {
    constructor(camera, domElement, config) {
        this.camera = camera;
        this.domElement = domElement;
        this.config = config;

        this.target = new THREE.Vector3(config.target[0], config.target[1], config.target[2]);
        this.distance = THREE.MathUtils.clamp(
            new THREE.Vector3(config.position[0], config.position[1], config.position[2]).distanceTo(this.target),
            config.minDistance,
            config.maxDistance
        );
        this.azimuth = 0;
        this.polar = 1.12;

        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.autoRotate = true;
    }

    init() {
        this.applyCamera();

        this.onPointerDown = event => {
            if (event.button !== 0 && event.pointerType === 'mouse') return;
            this.isDragging = true;
            this.autoRotate = false;
            this.lastX = event.clientX;
            this.lastY = event.clientY;
            this.domElement.setPointerCapture?.(event.pointerId);
        };

        this.onPointerMove = event => {
            if (!this.isDragging) return;
            const dx = event.clientX - this.lastX;
            const dy = event.clientY - this.lastY;
            this.lastX = event.clientX;
            this.lastY = event.clientY;

            this.azimuth -= dx * 0.006;
            this.polar = THREE.MathUtils.clamp(this.polar + dy * 0.004, 0.35, 1.5);
        };

        this.onPointerUp = () => {
            this.isDragging = false;
        };

        this.onWheel = event => {
            event.preventDefault();
            this.autoRotate = false;
            this.distance = THREE.MathUtils.clamp(
                this.distance + event.deltaY * 0.035,
                this.config.minDistance,
                this.config.maxDistance
            );
        };

        this.domElement.addEventListener('pointerdown', this.onPointerDown);
        window.addEventListener('pointermove', this.onPointerMove);
        window.addEventListener('pointerup', this.onPointerUp);
        window.addEventListener('pointercancel', this.onPointerUp);
        this.domElement.addEventListener('wheel', this.onWheel, { passive: false });
    }

    update(delta) {
        if (this.autoRotate && !this.isDragging) {
            this.azimuth += delta * (this.config.autoRotateSpeed || 0.06);
        }
        this.applyCamera();
    }

    applyCamera() {
        const horizontal = Math.cos(this.polar) * this.distance;
        const vertical = Math.sin(this.polar) * this.distance;

        this.camera.position.set(
            this.target.x + Math.cos(this.azimuth) * horizontal,
            this.target.y + vertical,
            this.target.z + Math.sin(this.azimuth) * horizontal
        );
        this.camera.lookAt(this.target);
    }

    dispose() {
        this.domElement.removeEventListener('pointerdown', this.onPointerDown);
        window.removeEventListener('pointermove', this.onPointerMove);
        window.removeEventListener('pointerup', this.onPointerUp);
        window.removeEventListener('pointercancel', this.onPointerUp);
        this.domElement.removeEventListener('wheel', this.onWheel);
    }
}
