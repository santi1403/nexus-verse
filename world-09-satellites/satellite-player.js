export class SatellitePlayer {
    constructor(camera, domElement, config) {
        this.camera = camera;
        this.domElement = domElement;
        this.config = config;

        this.target = new THREE.Vector3(0, 0, 0);
        this.distance = config.distance;
        this.azimuth = 0.9;
        this.polar = 1.16;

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
            this.polar = THREE.MathUtils.clamp(this.polar + dy * 0.004, 0.28, 1.48);
        };

        this.onPointerUp = () => {
            this.isDragging = false;
            this.autoRotate = true;
        };

        this.onWheel = event => {
            event.preventDefault();
            this.distance = THREE.MathUtils.clamp(
                this.distance + event.deltaY * 0.04,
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
        if (this.autoRotate) {
            this.azimuth += delta * (this.config.autoRotateSpeed || 0.07);
        }
        this.applyCamera();
    }

    applyCamera() {
        const horizontal = Math.cos(this.polar) * this.distance;
        const vertical = Math.sin(this.polar) * this.distance;

        this.camera.position.set(
            Math.cos(this.azimuth) * horizontal,
            vertical,
            Math.sin(this.azimuth) * horizontal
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
