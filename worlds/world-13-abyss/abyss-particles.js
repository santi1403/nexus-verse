// Burbujas ascendentes: partículas BufferGeometry con deriva y reciclaje
export class AbyssBubbles {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.points = null;
        this.phases = null;
        this.texture = null;
    }

    // Textura de burbuja (anillo luminoso) generada en memoria.
    createBubbleTexture() {
        if (typeof document === 'undefined') return null;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 64;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(32, 32, 6, 32, 32, 31);
        grad.addColorStop(0, 'rgba(255,255,255,0.05)');
        grad.addColorStop(0.62, 'rgba(180,240,255,0.18)');
        grad.addColorStop(0.82, 'rgba(255,255,255,0.85)');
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

        const spawn = (i, initial) => {
            const ix = i * 3;
            const angle = Math.random() * Math.PI * 2;
            const radius = Math.random() * c.radius;
            positions[ix] = Math.cos(angle) * radius;
            positions[ix + 1] = initial ? Math.random() * c.height - 6 : -8 - Math.random() * 4;
            positions[ix + 2] = Math.sin(angle) * radius;
            this.phases[i] = Math.random() * Math.PI * 2;
            const tone = tones[i % tones.length];
            colors[ix] = tone.r;
            colors[ix + 1] = tone.g;
            colors[ix + 2] = tone.b;
        };
        for (let i = 0; i < c.count; i++) spawn(i, true);
        this.spawnParticle = spawn;

        this.geometry = new THREE.BufferGeometry();
        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.texture = this.createBubbleTexture();
        this.material = new THREE.PointsMaterial({
            size: c.size, vertexColors: true, map: this.texture,
            transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false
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
            array[ix + 1] += c.speed * (0.5 + (i % 7) * 0.1) * delta;
            array[ix] += Math.sin(elapsed * 1.4 + this.phases[i]) * delta * 0.5;
            array[ix + 2] += Math.cos(elapsed * 1.1 + this.phases[i]) * delta * 0.4;
            if (array[ix + 1] > c.height) this.spawnParticle(i, false);
        }
        attribute.needsUpdate = true;
        this.material.opacity = 0.65 + Math.sin(elapsed * 0.9) * 0.15;
    }

    dispose() {
        this.scene.remove(this.points);
        this.geometry?.dispose();
        this.material?.dispose();
        this.texture?.dispose();
    }
}
