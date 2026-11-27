export class SolarEffects {
    constructor(scene) {
        this.scene = scene;
        this.warpParticles = null;
    }

    init() {
        // Partículas de deformación estelar (efecto Warp cuando la nave acelera)
        const count = 600;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count * 3; i += 3) {
            positions[i]     = (Math.random() - 0.5) * 400;
            positions[i + 1] = (Math.random() - 0.5) * 400;
            positions[i + 2] = (Math.random() - 0.5) * 400;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0x00f3ff,
            size: 1.2,
            transparent: true,
            opacity: 0.5
        });

        this.warpParticles = new THREE.Points(geometry, material);
        this.scene.add(this.warpParticles);
    }

    update(delta, spaceshipSpeed) {
        if (!this.warpParticles) return;

        // Animar partículas hacia la nave según la velocidad de vuelo
        const positions = this.warpParticles.geometry.attributes.position.array;
        for (let i = 2; i < positions.length; i += 3) {
            positions[i] += spaceshipSpeed * delta * 0.8;
            if (positions[i] > 200) {
                positions[i] = -200;
            }
        }
        this.warpParticles.geometry.attributes.position.needsUpdate = true;
    }

    dispose() {
        if (this.warpParticles) {
            this.scene.remove(this.warpParticles);
            this.warpParticles.geometry.dispose();
            this.warpParticles.material.dispose();
        }
    }
}