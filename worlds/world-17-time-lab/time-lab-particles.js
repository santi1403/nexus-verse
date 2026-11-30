// Partículas temporales: dos corrientes, una hacia adelante y otra hacia atrás
export class TimeLabParticles {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.points = null;
    }

    init() {
        const c = this.config;
        const total = c.forwardCount + c.backwardCount;
        const positions = new Float32Array(total * 3);
        const colors = new Float32Array(total * 3);
        this.angles = new Float32Array(total);
        this.radii = new Float32Array(total);
        this.speeds = new Float32Array(total);
        this.signs = new Float32Array(total);
        const forward = new THREE.Color(this.palette.primary);
        const backward = new THREE.Color(this.palette.secondary);

        for (let i = 0; i < total; i++) {
            const isForward = i < c.forwardCount;
            this.angles[i] = Math.random() * Math.PI * 2;
            this.radii[i] = 8 + Math.random() * c.radius;
            this.speeds[i] = 0.2 + Math.random() * 0.8;
            this.signs[i] = isForward ? 1 : -1;
            positions[i * 3] = Math.cos(this.angles[i]) * this.radii[i];
            positions[i * 3 + 1] = (Math.random() - 0.5) * 34;
            positions[i * 3 + 2] = Math.sin(this.angles[i]) * this.radii[i];
            const col = isForward ? forward : backward;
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
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.points = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.points);
    }

    update(delta, direction) {
        if (!this.points) return;
        const dir = direction || 1;
        const pos = this.geometry.attributes.position.array;
        const total = this.angles.length;
        for (let i = 0; i < total; i++) {
            const flow = dir * this.signs[i] * this.speeds[i] * delta;
            this.angles[i] += flow * 0.35;
            const ix = i * 3;
            pos[ix] = Math.cos(this.angles[i]) * this.radii[i];
            pos[ix + 2] = Math.sin(this.angles[i]) * this.radii[i];
            pos[ix + 1] += flow * 3.0;
            if (pos[ix + 1] > 17) pos[ix + 1] = -17;
            if (pos[ix + 1] < -17) pos[ix + 1] = 17;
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
