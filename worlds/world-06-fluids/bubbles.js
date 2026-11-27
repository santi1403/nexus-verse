// Burbujas que suben por el fluido de la Arenero Física de Fluidos
export class Bubbles {
    constructor(scene, container) {
        this.scene = scene;
        this.container = container;
        this.bubbles = [];
        this.time = 0;
    }

    init() {
        this.emitter = this.container ? this.container.getEmitter() : null;
        this.bounds = this.container ? this.container.getBounds() : null;
        this.geo = new THREE.SphereGeometry(0.15, 8, 6);
        this.mat = new THREE.MeshStandardMaterial({
            color: 0x22f2ff, transparent: true, opacity: 0.6, roughness: 0.2
        });
        this.spawn(4);
    }

    spawn(count = 2) {
        if (!this.emitter) return;
        for (let i = 0; i < count; i++) {
            const bubble = new THREE.Mesh(this.geo, this.mat.clone());
            const r = this.emitter.radius || 2;
            bubble.position.set(
                this.emitter.x + (Math.random() - 0.5) * r,
                this.emitter.y + Math.random() * r,
                this.emitter.z + (Math.random() - 0.5) * r
            );
            bubble.userData.speed = 0.5 + Math.random() * 0.7;
            bubble.userData.phase = Math.random() * Math.PI * 2;
            this.scene.add(bubble);
            this.bubbles.push(bubble);
        }
    }

    update(delta) {
        this.time = (this.time || 0) + delta;
        this.bubbles.forEach((b, i) => {
            b.position.y += b.userData.speed * delta;
            b.position.x += Math.sin(b.userData.phase + this.time * 0.5) * 0.02;
            b.position.z += Math.cos(b.userData.phase + this.time * 0.3) * 0.02;
            const inBounds = !this.bounds ||
                (b.position.x >= this.bounds.minX && b.position.x <= this.bounds.maxX &&
                 b.position.z >= this.bounds.minZ && b.position.z <= this.bounds.maxZ &&
                 b.position.y <= this.bounds.ceilingY);
            if (!inBounds) {
                this.scene.remove(b);
                this.bubbles.splice(i, 1);
            }
        });
        if (this.bubbles.length < 15 && Math.random() < 0.2) {
            this.spawn(1 + Math.floor(Math.random() * 3));
        }
    }

    dispose() {
        this.bubbles.forEach(b => this.scene.remove(b));
        this.bubbles = [];
        if (this.geo) this.geo.dispose();
        if (this.mat) this.mat.dispose();
    }
}
