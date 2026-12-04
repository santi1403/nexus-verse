export class FluidEffects {
    constructor(scene) {
        this.scene = scene;
        this.dustParticles = null;
    }

    init() {
        const count = 400;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count * 3; i += 3) {
            positions[i]     = (Math.random() - 0.5) * 40;
            positions[i + 1] = Math.random() * 20;
            positions[i + 2] = (Math.random() - 0.5) * 40;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0x00f3ff,
            size: 0.5,
            transparent: true,
            opacity: 0.3
        });

        this.dustParticles = new THREE.Points(geometry, material);
        this.scene.add(this.dustParticles);
    }

    update(delta) {
        if (!this.dustParticles) return;
        this.dustParticles.rotation.y += delta * 0.03;
    }

    dispose() {
        if (this.dustParticles) {
            this.scene.remove(this.dustParticles);
            this.dustParticles.geometry.dispose();
            this.dustParticles.material.dispose();
        }
    }
}