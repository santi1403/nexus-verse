export class HackingMatrix {
    constructor(scene) {
        this.scene = scene;
        this.particles = null;
        this.cleanups = [];
    }

    init() {
        const count = 800;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count * 3; i += 3) {
            positions[i]     = (Math.random() - 0.5) * 40;
            positions[i + 1] = (Math.random() - 0.5) * 40;
            positions[i + 2] = (Math.random() - 0.5) * 40;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0x00ff66,
            size: 0.45,
            transparent: true,
            opacity: 0.75
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);

        this.cleanups.push(() => {
            this.scene.remove(this.particles);
            geometry.dispose();
            material.dispose();
        });
    }

    update(delta) {
        if (!this.particles) return;
        const pos = this.particles.geometry.attributes.position.array;
        for (let i = 1; i < pos.length; i += 3) {
            pos[i] -= delta * 6.0;
            if (pos[i] < -20) {
                pos[i] = 20;
            }
        }
        this.particles.geometry.attributes.position.needsUpdate = true;
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}