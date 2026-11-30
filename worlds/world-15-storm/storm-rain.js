// Lluvia de partículas: miles de gotas que caen y se reciclan en lo alto
export class StormRain {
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
        const colorA = new THREE.Color(this.palette.accent);
        const colorB = new THREE.Color(this.palette.secondary);

        for (let i = 0; i < c.count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * c.area;
            positions[i * 3 + 1] = Math.random() * c.height;
            positions[i * 3 + 2] = (Math.random() - 0.5) * c.area;
            this.speeds[i] = c.speed * (0.7 + Math.random() * 0.6);
            const col = i % 3 === 0 ? colorB : colorA;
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
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.points = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.points);
    }

    update(delta) {
        if (!this.points) return;
        const pos = this.geometry.attributes.position.array;
        const c = this.config;
        for (let i = 0; i < c.count; i++) {
            const yIndex = i * 3 + 1;
            pos[yIndex] -= this.speeds[i] * delta;
            if (pos[yIndex] < -4) {
                pos[yIndex] = c.height;
                pos[i * 3] = (Math.random() - 0.5) * c.area;
                pos[i * 3 + 2] = (Math.random() - 0.5) * c.area;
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
