export class FluidEffects {
    constructor(scene, container) {
        this.scene = scene;
        this.container = container;
        this.ripples = [];
        this.ambient = null;
        this.cleanups = [];
        this.timer = 0;
    }

    init() {
        // Ondas de presión que se expanden sobre el suelo del arenero
        const rippleGeometry = new THREE.RingGeometry(0.6, 0.78, 40);
        const floorY = this.container.floorY() + 0.05;

        for (let i = 0; i < 7; i++) {
            const material = new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0x22e0ff : 0xff0055,
                transparent: true,
                opacity: 0,
                side: THREE.DoubleSide,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            const mesh = new THREE.Mesh(rippleGeometry.clone(), material);
            mesh.rotation.x = -Math.PI / 2;
            mesh.position.y = floorY;
            mesh.visible = false;
            this.scene.add(mesh);

            this.ripples.push({
                mesh,
                material,
                life: 0,
                duration: 3 + Math.random() * 2,
                delay: i * 0.6
            });
        }

        // Motas de energía suspendidas en el aire
        const count = 320;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const speeds = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            positions[i3] = (Math.random() - 0.5) * 34;
            positions[i3 + 1] = 2 + Math.random() * 23;
            positions[i3 + 2] = (Math.random() - 0.5) * 34;
            speeds[i] = 0.4 + Math.random() * 1.4;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const material = new THREE.PointsMaterial({
            color: 0x22e0ff,
            size: 0.16,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.ambient = new THREE.Points(geometry, material);
        this.ambient.userData.speeds = speeds;
        this.scene.add(this.ambient);

        this.cleanups.push(() => {
            this.scene.remove(this.ambient);
            geometry.dispose();
            material.dispose();
        });
        this.cleanups.push(() => {
            this.ripples.forEach(ripple => {
                this.scene.remove(ripple.mesh);
                ripple.mesh.geometry.dispose();
                ripple.material.dispose();
            });
            this.ripples = [];
        });
        this.cleanups.push(() => rippleGeometry.dispose());
    }

    update(delta, elapsed) {
        this.timer += delta;

        this.ripples.forEach((ripple, index) => {
            if (!ripple.mesh.visible) {
                if (this.timer > ripple.delay) {
                    ripple.mesh.visible = true;
                    ripple.life = 0;
                    ripple.mesh.position.x = (Math.random() - 0.5) * 16;
                    ripple.mesh.position.z = (Math.random() - 0.5) * 16;
                }
                return;
            }

            ripple.life += delta;
            const progress = ripple.life / ripple.duration;

            if (progress >= 1) {
                ripple.mesh.visible = false;
                ripple.material.opacity = 0;
                ripple.delay = this.timer + 1.2 + index * 0.45;
                return;
            }

            const scale = 1 + progress * 9;
            ripple.mesh.scale.set(scale, scale, scale);
            ripple.material.opacity = Math.sin(progress * Math.PI) * 0.38;
        });

        if (this.ambient) {
            const positions = this.ambient.geometry.attributes.position.array;
            const speeds = this.ambient.userData.speeds;

            for (let i = 0; i < speeds.length; i++) {
                const i3 = i * 3;
                positions[i3 + 1] += speeds[i] * delta;
                if (positions[i3 + 1] > 25) {
                    positions[i3 + 1] = 1.5;
                    positions[i3] = (Math.random() - 0.5) * 34;
                    positions[i3 + 2] = (Math.random() - 0.5) * 34;
                }
            }
            this.ambient.geometry.attributes.position.needsUpdate = true;
            this.ambient.rotation.y = elapsed * 0.02;
        }
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}
