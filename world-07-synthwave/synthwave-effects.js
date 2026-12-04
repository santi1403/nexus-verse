export class SynthwaveEffects {
    constructor(scene) {
        this.scene = scene;
        this.stars = null;
    }

    init() {
        // Campo de estrellas retro en el cielo nocturno synthwave
        const count = 500;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count * 3; i += 3) {
            positions[i]     = (Math.random() - 0.5) * 200;
            positions[i + 1] = Math.random() * 80 + 10;
            positions[i + 2] = (Math.random() - 0.5) * 300 - 100;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0xffaaff,
            size: 0.8,
            transparent: true,
            opacity: 0.8
        });

        this.stars = new THREE.Points(geometry, material);
        this.scene.add(this.stars);
    }

    update(delta) {
        if (!this.stars) return;
        this.stars.rotation.y += delta * 0.01;
    }

    dispose() {
        if (this.stars) {
            this.scene.remove(this.stars);
            this.stars.geometry.dispose();
            this.stars.material.dispose();
        }
    }
}