export class MuseumPlayer {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.moveState = { forward: false, backward: false, left: false, right: false };
        this.velocity = new THREE.Vector3();
        this.direction = new THREE.Vector3();
        this.euler = new THREE.Euler(0, 0, 0, 'YXZ');
        this.isLocked = false;
        this.moveSpeed = 12.0;
    }

    init() {
        this.camera.position.set(0, 4, 15);
        this.euler.setFromQuaternion(this.camera.quaternion);

        this.onKeyDown = (e) => {
            if (e.code === 'KeyW' || e.code === 'ArrowUp') this.moveState.forward = true;
            if (e.code === 'KeyS' || e.code === 'ArrowDown') this.moveState.backward = true;
            if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.moveState.left = true;
            if (e.code === 'KeyD' || e.code === 'ArrowRight') this.moveState.right = true;
        };

        this.onKeyUp = (e) => {
            if (e.code === 'KeyW' || e.code === 'ArrowUp') this.moveState.forward = false;
            if (e.code === 'KeyS' || e.code === 'ArrowDown') this.moveState.backward = false;
            if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.moveState.left = false;
            if (e.code === 'KeyD' || e.code === 'ArrowRight') this.moveState.right = false;
        };

        this.onMouseMove = (e) => {
            if (!this.isLocked) return;
            const movementX = e.movementX || e.mozMovementX || e.webkitMovementX || 0;
            const movementY = e.movementY || e.mozMovementY || e.webkitMovementY || 0;

            this.euler.y -= movementX * 0.003;
            this.euler.x -= movementY * 0.003;
            this.euler.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.euler.x));
            this.camera.quaternion.setFromEuler(this.euler);
        };

        this.onClick = () => {
            if (this.isLocked) return;
            const target = this.renderer ? this.renderer.domElement : document.body;
            target.requestPointerLock?.();
        };

        this.onPointerLockChange = () => {
            this.isLocked = (document.pointerLockElement === document.body);
        };

        this.clickTarget = this.renderer ? this.renderer.domElement : document.body;

        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
        window.addEventListener('mousemove', this.onMouseMove);
        this.clickTarget.addEventListener('click', this.onClick);
        document.addEventListener('pointerlockchange', this.onPointerLockChange);
    }

    update(delta) {
        this.direction.z = Number(this.moveState.forward) - Number(this.moveState.backward);
        this.direction.x = Number(this.moveState.right) - Number(this.moveState.left);
        this.direction.normalize();

        const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
        forward.y = 0; right.y = 0;
        forward.normalize(); right.normalize();

        const moveVector = new THREE.Vector3();
        moveVector.addScaledVector(forward, this.direction.z);
        moveVector.addScaledVector(right, this.direction.x);
        
        this.camera.position.addScaledVector(moveVector, this.moveSpeed * delta);
        
        // Mantener altura fija de caminata en el museo
        this.camera.position.y = 4;
        
        // Límites espaciales de las salas del museo
        this.camera.position.x = Math.max(-35, Math.min(35, this.camera.position.x));
        this.camera.position.z = Math.max(-35, Math.min(25, this.camera.position.z));
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        window.removeEventListener('mousemove', this.onMouseMove);
        this.clickTarget?.removeEventListener('click', this.onClick);
        document.removeEventListener('pointerlockchange', this.onPointerLockChange);
        if (document.pointerLockElement) {
            document.exitPointerLock();
        }
    }
}