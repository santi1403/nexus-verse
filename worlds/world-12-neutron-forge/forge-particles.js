// Chispas de plasma: partículas BufferGeometry con reciclaje continuo
export class ForgeSparks {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.points = null;
        this.velocities = null;
        this.texture = null;
    }

    // Textura radial generada en memoria, sin dependencias externas.
    createGlowTexture() {
        if (typeof document === 'undefined') return null;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 64;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.3, 'rgba(255,255,255,.75)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(canvas);
    }

    init() {
        const c = this.config;
        const positions = new Float32Array(c.count * 3);
        const colors = new Float32Array(c.count * 3);
        this.velocities = new Float32Array(c.count * 3);
        const tones = [
            new THREE.Color(this.palette.primary),
            new THREE.Color(this.palette.secondary),
            new THREE.Color(this.palette.accent)
        ];

        // Coloca una chispa en órbita alrededor del núcleo.
        const spawn = (i, initial) => {
            const ix = i * 3;
            const angle = Math.random() * Math.PI * 2;
            const radius = c.radius * (0.35 + Math.random() * 0.65);
            positions[ix] = Math.cos(angle) * radius;
            positions[ix + 1] = initial ? (Math.random() - 0.5) * c.height : -8 - Math.random() * 6;
            positions[ix + 2] = Math.sin(angle) * radius;
            this.velocities[ix] = -Math.sin(angle) * c.speed * (0.3 + Math.random() * 0.7);
            this.velocities[ix + 1] = c.speed * (0.25 + Math.random() * 0.75);
            this.velocities[ix + 2] = Math.cos(angle) * c.speed * (0.3 + Math.random() * 0.7);
            const tone = tones[i % tones.length];
            colors[ix] = tone.r;
            colors[ix + 1] = tone.g;
            colors[ix + 2] = tone.b;
        };
        this.spawnParticle = spawn;
        for (let i = 0; i < c.count; i++) spawn(i, true);

        this.geometry = new THREE.BufferGeometry();
        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.texture = this.createGlowTexture();
        this.material = new THREE.PointsMaterial({
            size: c.size, vertexColors: true, map: this.texture,
            transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false
        });
        this.points = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.points);
    }

    update(delta, elapsed, speed) {
        if (!this.points) return;
        const c = this.config;
        const attribute = this.geometry.attributes.position;
        const array = attribute.array;
        for (let i = 0; i < c.count; i++) {
            const ix = i * 3;
            array[ix] += this.velocities[ix] * delta * speed;
            array[ix + 1] += this.velocities[ix + 1] * delta * speed;
            array[ix + 2] += this.velocities[ix + 2] * delta * speed;
            this.velocities[ix + 1] += delta * 1.4;
            const radius = Math.sqrt(array[ix] * array[ix] + array[ix + 2] * array[ix + 2]);
            if (array[ix + 1] > c.height || radius > c.radius * 1.6) this.spawnParticle(i, false);
        }
        attribute.needsUpdate = true;
        this.material.opacity = 0.75 + Math.sin(elapsed * 4) * 0.18;
        this.points.rotation.y += delta * 0.04 * speed;
    }

    dispose() {
        this.scene.remove(this.points);
        this.geometry?.dispose();
        this.material?.dispose();
        this.texture?.dispose();
    }
}
