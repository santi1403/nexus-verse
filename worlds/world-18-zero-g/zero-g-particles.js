// Estelas de velocidad: partículas que se reciclan a lo largo del túnel
export class ZeroGParticles {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.points = null;
    }

    init() {
        const count = this.config.count;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const palette = [
            new THREE.Color(this.palette.primary),
            new THREE.Color(this.palette.secondary),
            new THREE.Color(this.palette.accent)
        ];
        this.speeds = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            const r = 2 + Math.random() * 16;
            const a = Math.random() * Math.PI * 2;
            positions[i * 3] = Math.cos(a) * r;
            positions[i * 3 + 1] = Math.sin(a) * r;
            positions[i * 3 + 2] = -Math.random() * this.config.depth;
            this.speeds[i] = 0.7 + Math.random() * 0.9;
            const c = palette[i % palette.length];
            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
        }

        this.geometry = new THREE.BufferGeometry();
        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.material = new THREE.PointsMaterial({
            size: this.config.size,
            vertexColors: true,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true
        });
        this.points = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.points);
    }

    update(delta, elapsed, speed) {
        if (!this.points) return;
        const positions = this.geometry.attributes.position.array;
        for (let i = 0; i < this.config.count; i++) {
            const idx = i * 3;
            positions[idx + 2] += speed * this.speeds[i] * delta;
            if (positions[idx + 2] > 8) positions[idx + 2] -= this.config.depth;
        }
        this.geometry.attributes.position.needsUpdate = true;
        this.material.opacity = 0.65 + Math.sin(elapsed * 3.0) * 0.15;
        this.points.rotation.z += delta * 0.02;
    }

    dispose() {
        this.scene.remove(this.points);
        this.geometry?.dispose();
        this.material?.dispose();
    }
}
