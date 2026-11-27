export class SynthwaveShip {
    constructor(scene, shipConfig, palette) {
        this.scene = scene;
        this.config = shipConfig;
        this.palette = palette;

        this.group = new THREE.Group();
        this.engineGlow = null;
        this.engineLight = null;
        this.keys = {};

        this.progress = 0.01;
        this.lateral = 0;
        this.speed = 55;
        this.targetLateral = 0;
        this.steerAmount = 0;
        this.lap = 1;
        this.autoPilot = true;
        this.finished = false;
        this.hoverPhase = Math.random() * Math.PI * 2;
    }

    init() {
        this.buildShip();
        this.setupInputs();
        this.scene.add(this.group);
    }

    buildShip() {
        const bodyGeo = new THREE.ConeGeometry(0.9, 4.2, 8);
        bodyGeo.rotateX(Math.PI / 2);
        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0x1a1030,
            metalness: 0.94,
            roughness: 0.16,
            emissive: 0x2a0a44,
            emissiveIntensity: 0.6
        });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        this.group.add(body);

        const wingGeo = new THREE.BoxGeometry(4.9, 0.12, 1.7);
        const wingMat = new THREE.MeshStandardMaterial({
            color: 0x2b1247,
            metalness: 0.85,
            roughness: 0.2,
            emissive: new THREE.Color(this.palette.grid),
            emissiveIntensity: 0.22
        });
        const wings = new THREE.Mesh(wingGeo, wingMat);
        wings.position.set(0, -0.05, -0.35);
        this.group.add(wings);

        const tipGeo = new THREE.BoxGeometry(0.35, 0.5, 1.2);
        const tipMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(this.palette.rail) });
        [-1, 1].forEach(direction => {
            const tip = new THREE.Mesh(tipGeo, tipMat);
            tip.position.set(direction * 2.4, 0.12, -0.35);
            this.group.add(tip);
        });

        const cockpitGeo = new THREE.SphereGeometry(0.52, 16, 12);
        const cockpitMat = new THREE.MeshStandardMaterial({
            color: 0x0b3a4a,
            metalness: 0.6,
            roughness: 0.1,
            emissive: new THREE.Color(this.palette.grid),
            emissiveIntensity: 0.75
        });
        const cockpit = new THREE.Mesh(cockpitGeo, cockpitMat);
        cockpit.scale.set(0.85, 0.7, 1.5);
        cockpit.position.set(0, 0.38, 0.55);
        this.group.add(cockpit);

        const engineGeo = new THREE.CylinderGeometry(0.44, 0.62, 1.3, 14);
        engineGeo.rotateX(Math.PI / 2);
        const engineMat = new THREE.MeshStandardMaterial({
            color: 0x090510,
            metalness: 0.95,
            roughness: 0.25,
            emissive: new THREE.Color(this.palette.rail),
            emissiveIntensity: 0.5
        });
        const engine = new THREE.Mesh(engineGeo, engineMat);
        engine.position.set(0, 0, -2.15);
        this.group.add(engine);

        const glowGeo = new THREE.SphereGeometry(0.72, 16, 12);
        const glowMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(this.palette.rail),
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.engineGlow = new THREE.Mesh(glowGeo, glowMat);
        this.engineGlow.position.set(0, 0, -2.9);
        this.engineGlow.scale.set(1, 1, 1.8);
        this.group.add(this.engineGlow);

        this.engineLight = new THREE.PointLight(new THREE.Color(this.palette.rail), 3.2, 30, 2);
        this.engineLight.position.set(0, 0, -2.6);
        this.group.add(this.engineLight);

        const hudLight = new THREE.PointLight(new THREE.Color(this.palette.grid), 1.4, 18, 2);
        hudLight.position.set(0, 1.4, 1.2);
        this.group.add(hudLight);
    }

    setupInputs() {
        this.onKeyDown = event => {
            this.keys[event.code] = true;

            if (event.code === 'KeyC') this.autoPilot = !this.autoPilot;
            if (event.code === 'KeyR') this.reset();
        };
        this.onKeyUp = event => {
            this.keys[event.code] = false;
        };

        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
    }

    reset() {
        this.progress = 0.01;
        this.lateral = 0;
        this.targetLateral = 0;
        this.speed = 60;
        this.lap = 1;
        this.autoPilot = true;
    }

    update(delta, elapsed, track) {
        const dt = Math.min(delta, 0.05);
        const accelerating = this.keys['KeyW'] || this.keys['ArrowUp'];
        const braking = this.keys['KeyS'] || this.keys['ArrowDown'];
        const steerLeft = this.keys['KeyA'] || this.keys['ArrowLeft'];
        const steerRight = this.keys['KeyD'] || this.keys['ArrowRight'];

        if (accelerating || braking || steerLeft || steerRight) {
            this.autoPilot = false;
        }

        if (accelerating) {
            this.speed += this.config.acceleration * dt;
        } else if (braking) {
            this.speed -= this.config.brake * dt;
        } else if (this.autoPilot) {
            const cruise = this.config.maxSpeed * 0.62;
            const difference = cruise - this.speed;
            this.speed += THREE.MathUtils.clamp(difference, -this.config.brake, this.config.acceleration * 0.6) * dt;
        } else {
            this.speed -= this.speed * this.config.drag * dt;
        }

        this.speed = THREE.MathUtils.clamp(this.speed, 0, this.config.maxSpeed);

        // Dirección lateral: manual o sinusoidal en autopiloto
        if (steerLeft) {
            this.targetLateral -= this.config.steerSpeed * dt;
        }
        if (steerRight) {
            this.targetLateral += this.config.steerSpeed * dt;
        }
        if (this.autoPilot) {
            this.targetLateral = Math.sin(elapsed * 0.55) * 2.2;
        }

        this.targetLateral = THREE.MathUtils.clamp(this.targetLateral, -this.config.maxLateral, this.config.maxLateral);
        const previousLateral = this.lateral;
        this.lateral += (this.targetLateral - this.lateral) * Math.min(1, dt * 6.5);
        this.steerAmount = (this.lateral - previousLateral) / Math.max(dt, 0.0001);

        // Avance sobre la pista
        this.progress += (this.speed * dt) / Math.max(1, track.length);
        if (this.progress >= 0.995) {
            this.progress = 0.005;
            this.lap++;
        }

        this.hoverPhase += dt * 3.2;

        const frame = track.getFrame(this.progress);
        const hover = this.config.hoverHeight + Math.sin(this.hoverPhase) * 0.16;
        const position = frame.position
            .addScaledVector(frame.side, this.lateral)
            .add(new THREE.Vector3(0, hover, 0));

        this.group.position.copy(position);
        this.group.lookAt(position.clone().add(frame.tangent));
        this.group.rotateZ(-THREE.MathUtils.clamp(this.steerAmount * 0.18, -0.45, 0.45));

        const glowPulse = 0.85 + Math.sin(elapsed * 16) * 0.12 + this.speed / this.config.maxSpeed * 0.35;
        if (this.engineGlow) {
            this.engineGlow.scale.set(glowPulse, glowPulse, glowPulse * 2.1);
            this.engineGlow.material.opacity = 0.7 + this.speed / this.config.maxSpeed * 0.3;
        }
        if (this.engineLight) {
            this.engineLight.intensity = 2.4 + this.speed / this.config.maxSpeed * 2.4;
        }
    }

    getState() {
        return {
            speed: this.speed,
            maxSpeed: this.config.maxSpeed,
            progress: this.progress,
            lap: this.lap,
            autoPilot: this.autoPilot,
            lateral: this.lateral
        };
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        this.scene.remove(this.group);
        this.group.traverse(node => {
            node.geometry?.dispose();
            if (Array.isArray(node.material)) {
                node.material.forEach(material => material.dispose());
            } else {
                node.material?.dispose();
            }
        });
    }
}
