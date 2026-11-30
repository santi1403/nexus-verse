// Campo microscópico: orgánulos y nutrientes flotando en el medio de cultivo
export class BioLabParticles {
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
        this.drift = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            const r = Math.random() * this.config.radius;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = r * Math.cos(phi);
            positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
            this.drift[i] = 0.5 + Math.random() * 1.6;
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
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true
        });
        this.points = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.points);
    }

    update(delta, elapsed) {
        if (!this.points) return;
        const positions = this.geometry.attributes.position.array;
        const limit = this.config.radius;
        for (let i = 0; i < this.config.count; i++) {
            const idx = i * 3;
            positions[idx + 1] += this.drift[i] * delta;
            positions[idx] += Math.sin(elapsed * 0.8 + i) * delta * 0.08;
            if (positions[idx + 1] > limit) positions[idx + 1] = -limit;
        }
        this.geometry.attributes.position.needsUpdate = true;
        this.material.opacity = 0.6 + Math.sin(elapsed * 1.1) * 0.2;
        this.points.rotation.y += delta * 0.015;
    }

    dispose() {
        this.scene.remove(this.points);
        this.geometry?.dispose();
        this.material?.dispose();
    }
}
