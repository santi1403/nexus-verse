export class Spaceship {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.group = new THREE.Group();
        this.velocity = new THREE.Vector3();
        this.rotationSpeed = 0.02;
        this.speed = 0.0;
        this.maxSpeed = 120.0;
        this.keys = {};
    }

    init() {
        // Geometría futurista de la nave exploradora orbital
        const bodyGeo = new THREE.ConeGeometry(1.2, 4.5, 6);
        bodyGeo.rotateX(Math.PI / 2);
        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0x112233,
            metalness: 0.95,
            roughness: 0.15,
            emissive: 0x00f3ff,
            emissiveIntensity: 0.3
        });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        this.group.add(body);

        // Alas laterales estabilizadoras
        const wingGeo = new THREE.BoxGeometry(4.0, 0.1, 1.8);
        const wingMat = new THREE.MeshStandardMaterial({ color: 0x00f3ff, metalness: 0.8, roughness: 0.2 });
        const wings = new THREE.Mesh(wingGeo, wingMat);
        wings.position.z = -0.5;
        this.group.add(wings);

        // Propulsor trasero con luz de neón
        const engineGeo = new THREE.CylinderGeometry(0.5, 0.7, 1.2, 12);
        engineGeo.rotateX(Math.PI / 2);
        const engineMat = new THREE.MeshBasicMaterial({ color: 0xff0055 });
        const engine = new THREE.Mesh(engineGeo, engineMat);
        engine.position.z = 2.2;
        this.group.add(engine);

        const engineLight = new THREE.PointLight(0xff0055, 2.0, 25);
        engineLight.position.z = 2.5;
        this.group.add(engineLight);

        this.group.position.set(0, 15, 80);
        this.scene.add(this.group);

        this.setupListeners();
    }

    setupListeners() {
        this.onKeyDown = (e) => { this.keys[e.code] = true; };
        this.onKeyUp = (e) => { this.keys[e.code] = false; };

        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
    }

    update(delta) {
        // Controles de aceleración y navegación espacial
        if (this.keys['KeyW'] || this.keys['ArrowUp']) {
            this.speed = Math.min(this.maxSpeed, this.speed + 35.0 * delta);
        } else if (this.keys['KeyS'] || this.keys['ArrowDown']) {
            this.speed = Math.max(-this.maxSpeed * 0.4, this.speed - 35.0 * delta);
        } else {
            this.speed *= 0.96; // Fricción espacial suave
        }

        if (this.keys['KeyA'] || this.keys['ArrowLeft']) {
            this.group.rotation.y += 1.2 * delta;
        }
        if (this.keys['KeyD'] || this.keys['ArrowRight']) {
            this.group.rotation.y -= 1.2 * delta;
        }
        if (this.keys['KeyQ']) {
            this.group.rotation.z += 1.2 * delta;
        }
        if (this.keys['KeyE']) {
            this.group.rotation.z -= 1.2 * delta;
        }

        // Movimiento direccional basado en la orientación de la nave
        const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.group.quaternion);
        this.group.position.addScaledVector(forward, this.speed * delta);

        // Seguir la cámara en tercera persona detrás de la nave
        const camOffset = new THREE.Vector3(0, 4.5, 14).applyQuaternion(this.group.quaternion);
        const targetCamPos = this.group.position.clone().add(camOffset);
        this.camera.position.lerp(targetCamPos, 0.15);
        this.camera.lookAt(this.group.position);
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
    }
}