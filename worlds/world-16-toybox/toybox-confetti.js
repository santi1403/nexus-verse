// Confeti pastel: partículas que caen y giran sobre el diorama
export class ToyboxConfetti {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.points = null;
    }

    init() {
        const c = this.config;
        const positions = new Float32Array(c.count * 3);
        const colors = new Float32Array(c.count * 3);
        this.speeds = new Float32Array(c.count);
        const palette = [
            new THREE.Color(this.palette.primary),
            new THREE.Color(this.palette.secondary),
            new THREE.Color(this.palette.accent),
            new THREE.Color(this.palette.blue)
        ];
        for (let i = 0; i < c.count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * c.area;
            positions[i * 3 + 1] = Math.random() * c.height;
            positions[i * 3 + 2] = (Math.random() - 0.5) * c.area;
            this.speeds[i] = c.speed * (0.5 + Math.random());
            const col = palette[i % palette.length];
            colors[i * 3] = col.r;
            colors[i * 3 + 1] = col.g;
            colors[i * 3 + 2] = col.b;
        }
        this.geometry = new THREE.BufferGeometry();
        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.material = new THREE.PointsMaterial({
            size: c.size,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            depthWrite: false
        });
        this.points = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.points);
    }

    update(delta, elapsed) {
        if (!this.points) return;
        const pos = this.geometry.attributes.position.array;
        const c = this.config;
        for (let i = 0; i < c.count; i++) {
            const ix = i * 3;
            pos[ix + 1] -= this.speeds[i] * delta;
            pos[ix] += Math.sin(elapsed * 1.5 + i) * delta * 0.7;
            if (pos[ix + 1] < 0) {
                pos[ix + 1] = c.height;
                pos[ix] = (Math.random() - 0.5) * c.area;
                pos[ix + 2] = (Math.random() - 0.5) * c.area;
            }
        }
        this.geometry.attributes.position.needsUpdate = true;
    }

    dispose() {
        this.scene.remove(this.points);
        this.geometry?.dispose();
        this.material?.dispose();
        this.points = null;
    }
}
