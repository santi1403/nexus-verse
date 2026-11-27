export class AudioParticles {
    constructor(scene) {
        this.scene = scene;
        this.particleSystem = null;
        this.cleanups = [];
    }

    init() {
        const count = 800;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count * 3; i += 3) {
            const radius = 5 + Math.random() * 25;
            const theta = Math.random() * Math.PI * 2;
            const phi = (Math.random() - 0.5) * Math.PI;

            positions[i]     = radius * Math.cos(phi) * Math.cos(theta);
            positions[i + 1] = Math.random() * 10 - 2;
            positions[i + 2] = radius * Math.cos(phi) * Math.sin(theta);
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0x00f3ff,
            size: 1.2,
            transparent: true,
            opacity: 0.7
        });

        this.particleSystem = new THREE.Points(geometry, material);
        this.scene.add(this.particleSystem);

        this.cleanups.push(() => {
            this.scene.remove(this.particleSystem);
            geometry.dispose();
            material.dispose();
        });
    }

    update(delta, treble) {
        if (!this.particleSystem) return;
        this.particleSystem.rotation.y += delta * 0.1 * (1 + treble / 100);
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}