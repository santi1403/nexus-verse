// Polvo de cristal: partículas BufferGeometry que flotan y se reciclan
export class CrystalDust {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.points = null;
        this.phases = null;
        this.texture = null;
    }

    // Textura de mota luminosa generada en memoria.
    createDustTexture() {
        if (typeof document === 'undefined') return null;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 64;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.4, 'rgba(255,255,255,.5)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(canvas);
    }

    init() {
        const c = this.config;
        const positions = new Float32Array(c.count * 3);
        const colors = new Float32Array(c.count * 3);
        this.phases = new Float32Array(c.count);
        const tones = [
            new THREE.Color(this.palette.primary),
            new THREE.Color(this.palette.secondary),
            new THREE.Color(this.palette.accent)
        ];

        const spawn = (i) => {
            const ix = i * 3;
            const angle = Math.random() * Math.PI * 2;
            const radius = Math.random() * c.radius;
            positions[ix] = Math.cos(angle) * radius;
            positions[ix + 1] = Math.random() * c.height;
            positions[ix + 2] = Math.sin(angle) * radius;
            this.phases[i] = Math.random() * Math.PI * 2;
            const tone = tones[i % tones.length];
            colors[ix] = tone.r;
            colors[ix + 1] = tone.g;
            colors[ix + 2] = tone.b;
        };
        for (let i = 0; i < c.count; i++) spawn(i);
        this.spawnParticle = spawn;

        this.geometry = new THREE.BufferGeometry();
        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.texture = this.createDustTexture();
        this.material = new THREE.PointsMaterial({
            size: c.size, vertexColors: true, map: this.texture,
            transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false
        });
        this.points = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.points);
    }

    update(delta, elapsed) {
        if (!this.points) return;
        const c = this.config;
        const attribute = this.geometry.attributes.position;
        const array = attribute.array;
        for (let i = 0; i < c.count; i++) {
            const ix = i * 3;
            array[ix] += Math.sin(elapsed * 0.5 + this.phases[i]) * delta * c.speed;
            array[ix + 1] += (0.25 + Math.cos(elapsed * 0.7 + this.phases[i]) * 0.5) * delta * c.speed;
            array[ix + 2] += Math.cos(elapsed * 0.45 + this.phases[i]) * delta * c.speed;
            if (array[ix + 1] > c.height || array[ix + 1] < 0) this.spawnParticle(i);
        }
        attribute.needsUpdate = true;
        this.material.opacity = 0.6 + Math.sin(elapsed * 0.9) * 0.18;
    }

    dispose() {
        this.scene.remove(this.points);
        this.geometry?.dispose();
        this.material?.dispose();
        this.texture?.dispose();
    }
}
