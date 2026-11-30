// Rayos intermitentes: caminatas aleatorias con ramas y destello de luz
export class StormLightning {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.group = new THREE.Group();
        this.bolts = [];
        this.timer = 0;
        this.nextStrike = 0.8;
        this.active = 0;
        this.disposables = [];
    }

    init() {
        this.material = new THREE.LineBasicMaterial({
            color: this.palette.flash,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.light = new THREE.PointLight(this.palette.flash, 0, this.config.reach * 4, 2);
        this.light.position.set(0, 22, 0);
        this.group.add(this.light);
        this.scene.add(this.group);
        this.disposables.push(this.material);
    }

    // Construye un segmento de rayo serpenteante
    makeBolt(originX, originY, originZ, length, segments, spread) {
        const points = [];
        let x = originX;
        let y = originY;
        let z = originZ;
        for (let i = 0; i <= segments; i++) {
            points.push(new THREE.Vector3(x, y, z));
            y -= length / segments;
            x += (Math.random() - 0.5) * spread;
            z += (Math.random() - 0.5) * spread * 0.6;
        }
        const geo = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geo, this.material);
        this.group.add(line);
        this.bolts.push(line);
    }

    clearBolts() {
        this.bolts.forEach(b => {
            this.group.remove(b);
            b.geometry.dispose();
        });
        this.bolts = [];
    }

    strike() {
        this.clearBolts();
        const c = this.config;
        const startX = (Math.random() - 0.5) * c.reach;
        const startZ = (Math.random() - 0.5) * c.reach;
        this.makeBolt(startX, c.reach, startZ, c.reach + 8, c.segments, 7);
        for (let b = 0; b < c.branches; b++) {
            this.makeBolt(
                startX + (Math.random() - 0.5) * c.reach * 0.8,
                c.reach * (0.35 + Math.random() * 0.5),
                startZ + (Math.random() - 0.5) * c.reach * 0.8,
                c.reach * 0.35,
                Math.max(3, Math.floor(c.segments / 3)),
                9
            );
        }
        this.light.position.set(startX, c.reach * 0.55, startZ);
        this.active = c.flashDuration;
    }

    // Disparo manual (barra espaciadora)
    forceStrike() {
        this.strike();
        this.timer = 0;
        this.nextStrike = this.config.minInterval +
            Math.random() * (this.config.maxInterval - this.config.minInterval);
    }

    update(delta, elapsed) {
        const c = this.config;
        this.timer += delta;
        if (this.timer >= this.nextStrike) {
            this.strike();
            this.timer = 0;
            this.nextStrike = c.minInterval +
                Math.random() * (c.maxInterval - c.minInterval);
        }
        this.active = Math.max(0, this.active - delta);
        const k = c.flashDuration > 0 ? this.active / c.flashDuration : 0;
        const flicker = 0.7 + 0.3 * Math.sin(elapsed * 85);
        this.material.opacity = Math.max(0, k * flicker);
        this.light.intensity = k * 9 * flicker;
        return k * flicker;
    }

    dispose() {
        this.clearBolts();
        this.scene.remove(this.group);
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
    }
}
