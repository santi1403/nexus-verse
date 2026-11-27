export class AudioRings {
    constructor(scene) {
        this.scene = scene;
        this.rings = [];
        this.cleanups = [];
    }

    init() {
        const count = 5;
        for (let i = 0; i < count; i++) {
            const radius = 8 + i * 4;
            const geometry = new THREE.RingGeometry(radius, radius + 0.3, 64);
            geometry.rotateX(Math.PI / 2);

            const material = new THREE.MeshBasicMaterial({
                color: i % 2 === 0 ? 0x00f3ff : 0xff0055,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.6
            });

            const ringMesh = new THREE.Mesh(geometry, material);
            ringMesh.position.set(0, 2, 0);
            this.scene.add(ringMesh);

            this.rings.push({ mesh: ringMesh, baseScale: 1, speed: (i + 1) * 0.2 });

            this.cleanups.push(() => {
                this.scene.remove(ringMesh);
                geometry.dispose();
                material.dispose();
            });
        }
    }

    update(delta, elapsed, bass) {
        this.rings.forEach((item, index) => {
            item.mesh.rotation.y += item.speed * delta;
            const scaleFactor = 1 + (bass / 255) * 0.4 * (index % 2 === 0 ? 1 : -1);
            item.mesh.scale.set(scaleFactor, scaleFactor, scaleFactor);
        });
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
        this.rings = [];
    }
}