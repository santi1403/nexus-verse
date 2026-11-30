// Niebla volumétrica: capas de sprites suaves que derivan y respiran
export class AbyssFog {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.group = new THREE.Group();
        this.disposables = [];
        this.sprites = [];
        this.texture = null;
    }

    // Textura de niebla con degradado radial, sin archivos externos.
    createFogTexture() {
        if (typeof document === 'undefined') return null;
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 128;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
        grad.addColorStop(0, 'rgba(255,255,255,0.65)');
        grad.addColorStop(0.5, 'rgba(255,255,255,0.22)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        return new THREE.CanvasTexture(canvas);
    }

    init() {
        const c = this.config;
        const p = this.palette;
        this.texture = this.createFogTexture();
        for (let i = 0; i < c.layers; i++) {
            const mat = new THREE.SpriteMaterial({
                map: this.texture,
                color: new THREE.Color(i % 2 ? p.secondary : p.primary),
                transparent: true,
                opacity: c.opacity * (0.6 + Math.random() * 0.8),
                depthWrite: false,
                blending: THREE.AdditiveBlending
            });
            const sprite = new THREE.Sprite(mat);
            sprite.position.set(
                (Math.random() - 0.5) * c.radius,
                -4 + Math.random() * c.height,
                (Math.random() - 0.5) * c.radius
            );
            const size = c.size * (0.7 + Math.random() * 0.8);
            sprite.scale.set(size, size, 1);
            sprite.userData = {
                speed: (0.1 + Math.random() * 0.4) * (Math.random() > 0.5 ? 1 : -1),
                base: mat.opacity,
                phase: Math.random() * Math.PI * 2
            };
            this.sprites.push(sprite);
            this.group.add(sprite);
            this.disposables.push(mat);
        }
        this.scene.add(this.group);
    }

    update(delta, elapsed, pulse) {
        const limit = this.config.radius * 0.7;
        this.sprites.forEach(sprite => {
            sprite.position.x += sprite.userData.speed * delta;
            if (sprite.position.x > limit) sprite.position.x = -limit;
            if (sprite.position.x < -limit) sprite.position.x = limit;
            sprite.material.opacity = sprite.userData.base
                * (0.75 + Math.sin(elapsed * 0.35 + sprite.userData.phase) * 0.25)
                * (1 + pulse * 0.8);
        });
    }

    dispose() {
        this.scene.remove(this.group);
        this.disposables.forEach(item => item.dispose());
        this.texture?.dispose();
        this.disposables = [];
        this.sprites = [];
    }
}
