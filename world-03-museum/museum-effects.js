export class MuseumEffects {
    constructor(scene) {
        this.scene = scene;
        this.dustParticles = null;
    }

    init() {
        // Partículas de polvo estelar flotando dentro de las salas del museo
        const count = 400;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count * 3; i += 3) {
            positions[i]     = (Math.random() - 0.5) * 70;
            positions[i + 1] = Math.random() * 15;
            positions[i + 2] = (Math.random() - 0.5) * 70;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color: 0x00f3ff,
            size: 0.8,
            transparent: true,
            opacity: 0.4
        });

        this.dustParticles = new THREE.Points(geometry, material);
        this.scene.add(this.dustParticles);
    }

    update(delta) {
        if (!this.dustParticles) return;
        const positions = this.dustParticles.geometry.attributes.position.array;
        
        for (let i = 1; i < positions.length; i += 3) {
            positions[i] -= delta * 0.5; // Flotar lentamente hacia abajo
            if (positions[i] < 0) {
                positions[i] = 15;
            }
        }
        this.dustParticles.geometry.attributes.position.needsUpdate = true;
    }

    dispose() {
        if (this.dustParticles) {
            this.scene.remove(this.dustParticles);
            this.dustParticles.geometry.dispose();
            this.dustParticles.material.dispose();
        }
    }
}