export class HackingFirewall {
    constructor(scene, config, vertShader, fragShader) {
        this.scene = scene;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.shells = [];
        this.cleanups = [];

        this.alert = 0;
        this.breachRing = null;
        this.breachProgress = 1;
        this.breachActive = false;
    }

    init() {
        const definitions = [
            { radius: 24.0, color: '#ff2d95', speed: 0.16, detail: 1 },
            { radius: 27.5, color: '#bd00ff', speed: -0.11, detail: 1 },
            { radius: 31.0, color: '#00f3ff', speed: 0.07, detail: 1 }
        ];

        definitions.forEach(definition => {
            const geometry = new THREE.IcosahedronGeometry(definition.radius, definition.detail);
            const material = new THREE.ShaderMaterial({
                vertexShader: this.vertShader,
                fragmentShader: this.fragShader,
                uniforms: {
                    uTime: { value: 0 },
                    uAlert: { value: 0 },
                    uColor: { value: new THREE.Color(definition.color) }
                },
                wireframe: true,
                transparent: true,
                opacity: 0.45,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });

            const mesh = new THREE.Mesh(geometry, material);
            mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
            mesh.scale.setScalar(1);

            this.scene.add(mesh);
            this.shells.push({
                mesh,
                material,
                speed: definition.speed,
                baseScale: 1
            });

            this.cleanups.push(() => {
                this.scene.remove(mesh);
                geometry.dispose();
                material.dispose();
            });
        });

        // Onda expansiva de brecha
        const ringGeometry = new THREE.RingGeometry(1, 1.14, 72);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: 0xff2244,
            transparent: true,
            opacity: 0,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.breachRing = new THREE.Mesh(ringGeometry, ringMaterial);
        this.breachRing.visible = false;
        this.scene.add(this.breachRing);

        this.cleanups.push(() => {
            this.scene.remove(this.breachRing);
            ringGeometry.dispose();
            ringMaterial.dispose();
        });
    }

    triggerBreach() {
        this.alert = 1;
        this.breachActive = true;
        this.breachProgress = 0;

        if (this.breachRing) {
            this.breachRing.visible = true;
            this.breachRing.scale.setScalar(1);
            this.breachRing.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
            this.breachRing.material.opacity = 0.9;
        }
    }

    update(delta, elapsed) {
        this.alert = Math.max(0, this.alert - delta * 0.42);

        this.shells.forEach((shell, index) => {
            shell.mesh.rotation.y += delta * shell.speed;
            shell.mesh.rotation.x += delta * shell.speed * 0.42;
            shell.mesh.rotation.z += delta * shell.speed * 0.26;

            const pulse = 1 + Math.sin(elapsed * 0.8 + index) * 0.012 + this.alert * 0.02;
            shell.mesh.scale.setScalar(shell.baseScale * pulse);

            shell.material.uniforms.uTime.value = elapsed;
            shell.material.uniforms.uAlert.value = this.alert;
        });

        if (this.breachActive && this.breachRing) {
            this.breachProgress += delta * 0.75;

            if (this.breachProgress >= 1) {
                this.breachActive = false;
                this.breachRing.visible = false;
                this.breachRing.material.opacity = 0;
            } else {
                const scale = 2 + this.breachProgress * 42;
                this.breachRing.scale.setScalar(scale);
                this.breachRing.material.opacity = (1 - this.breachProgress) * 0.85;
            }
        }
    }

    getAlert() {
        return this.alert;
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
        this.shells = [];
        this.breachRing = null;
    }
}
