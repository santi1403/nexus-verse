export class FractalControls {
    constructor(camera, domElement, config, types) {
        this.camera = camera;
        this.domElement = domElement;
        this.config = config;
        this.types = types;

        this.azimuth = 0.6;
        this.polar = 1.05;
        this.distance = config.distance;
        this.target = new THREE.Vector3(0, 0, 0);

        this.isDragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.autoRotate = true;
        this.onTypeChange = null;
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

            this.azimuth -= dx * 0.0055;
            this.polar = THREE.MathUtils.clamp(this.polar + dy * 0.0045, 0.22, 1.52);
        };

        this.onPointerUp = () => {
            this.isDragging = false;
            this.autoRotate = true;
        };

        this.onWheel = event => {
            event.preventDefault();
            this.distance = THREE.MathUtils.clamp(
                this.distance + event.deltaY * 0.045,
                this.config.minDistance,
                this.config.maxDistance
            );
        };

        this.onKeyDown = event => {
            if (event.code === 'Digit1' || event.code === 'Numpad1') this.selectIndex(0);
            if (event.code === 'Digit2' || event.code === 'Numpad2') this.selectIndex(1);
            if (event.code === 'Digit3' || event.code === 'Numpad3') this.selectIndex(2);
            if (event.code === 'KeyR') this.reset();
        };

        this.domElement.addEventListener('pointerdown', this.onPointerDown);
        window.addEventListener('pointermove', this.onPointerMove);
        window.addEventListener('pointerup', this.onPointerUp);
        window.addEventListener('pointercancel', this.onPointerUp);
        this.domElement.addEventListener('wheel', this.onWheel, { passive: false });
        window.addEventListener('keydown', this.onKeyDown);
    }

    selectIndex(index) {
        if (!this.types[index]) return;
        const type = this.types[index];
        this.onTypeChange?.(type);
    }

    reset() {
        this.azimuth = 0.6;
        this.polar = 1.05;
        this.distance = this.config.distance;
        this.autoRotate = true;
    }

    update(delta) {
        if (this.autoRotate) {
            this.azimuth += delta * (this.config.autoRotateSpeed || 0.1);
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
        window.removeEventListener('keydown', this.onKeyDown);
    }
}
