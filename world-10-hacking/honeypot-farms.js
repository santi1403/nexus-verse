// Granjas de honeypot: nodos decoy que responden rápidamente a sondas
export class HoneypotFarms {
    constructor(scene, nodes) {
        this.scene = scene;
        this.nodes = nodes;
        this.scanned = [];
        this.activeHoneypots = new Map();
    }

    init() {
        const base = this.nodes;
        if (!base) return;
        const count = 8;
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const group = new THREE.Group();
                const geo = new THREE.IcosahedronGeometry(0.7, 1);
                const mat = new THREE.MeshStandardMaterial({
                    color: 0xff2244, emissive: 0xff2244, emissiveIntensity: 0.9
                });
                const mesh = new THREE.Mesh(geo, mat);
                mesh.name = 'honeypot-' + i;
                group.add(mesh);
                const orbit = 8 + Math.random() * 12;
                group.position.set(Math.cos(i * 0.7) * orbit, Math.sin(i) * 6, Math.sin(i * 0.7 + 2) * orbit);
                this.scene.add(group);
                this.activeHoneypots.set(mesh, { time: performance.now(), orbit });
            }, 3000 + Math.random() * 3000);
        }
    }

    update(delta, elapsed) {
        this.activeHoneypots.forEach((info, mesh) => {
            if (!mesh.material) {
                this.scene.remove(mesh);
                this.activeHoneypots.delete(mesh);
                return;
            }
            mesh.rotation.y += delta * 0.8;
            mesh.position.x += Math.sin(elapsed * 0.5 + info.time) * 0.05;
            const alpha = 1 + Math.sin(elapsed * 2.5 + info.time) * 0.4;
            mesh.material.emissiveIntensity = 0.9 * alpha;
        });
    }

    dispose() {
        this.activeHoneypots.forEach((_, mesh) => this.scene.remove(mesh));
        this.activeHoneypots.clear();
    }
}
