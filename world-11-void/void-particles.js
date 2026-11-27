// Campo de estrellas/polvo cósmico de la catedral
export class VoidParticles {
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
        const palette = [new THREE.Color(this.palette.primary), new THREE.Color(this.palette.secondary), new THREE.Color(this.palette.accent)];
        for (let i = 0; i < count; i++) {
            const r = 18 + Math.random() * this.config.radius;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = r * Math.cos(phi) * 0.7;
            positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
            const c = palette[i % palette.length];
            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
        }
        this.geometry = new THREE.BufferGeometry();
        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.material = new THREE.PointsMaterial({
            size: this.config.size, vertexColors: true, transparent: true, opacity: 0.9,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        this.points = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.points);
    }

    update(delta, elapsed) {
        if (!this.points) return;
        this.points.rotation.y += delta * 0.02;
        this.material.opacity = 0.7 + Math.sin(elapsed * 0.6) * 0.2;
    }

    dispose() {
        this.scene.remove(this.points);
        this.geometry?.dispose();
        this.material?.dispose();
    }
}
