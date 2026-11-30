// Relojes giratorios: esferas con agujas que avanzan en ambos sentidos
export class TimeLabClocks {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.group = new THREE.Group();
        this.clocks = [];
        this.disposables = [];
    }

    init() {
        const c = this.config;
        const colors = [this.palette.primary, this.palette.secondary, this.palette.accent];
        const ringGeo = new THREE.TorusGeometry(c.size, 0.18, 6, 32);
        const tickGeo = new THREE.BoxGeometry(0.16, 0.55, 0.16);
        const handLongGeo = new THREE.BoxGeometry(0.12, c.size * 0.72, 0.1);
        const handShortGeo = new THREE.BoxGeometry(0.18, c.size * 0.46, 0.12);
        const mats = colors.map(color => new THREE.MeshStandardMaterial({
            color: color,
            emissive: color,
            emissiveIntensity: 0.45,
            flatShading: true,
            metalness: 0.35,
            roughness: 0.4
        }));
        this.disposables.push(ringGeo, tickGeo, handLongGeo, handShortGeo, ...mats);

        const speeds = c.speeds.length ? c.speeds : [1];
        for (let i = 0; i < c.count; i++) {
            const outer = new THREE.Group();
            const a = (i / c.count) * Math.PI * 2;
            outer.position.set(Math.cos(a) * c.radius, 2 + Math.sin(a * 3) * 7, Math.sin(a) * c.radius);
            outer.lookAt(0, 4, 0);

            const dial = new THREE.Group();
            const ring = new THREE.Mesh(ringGeo, mats[i % mats.length]);
            dial.add(ring);
            for (let k = 0; k < 12; k++) {
                const tick = new THREE.Mesh(tickGeo, mats[(i + 1) % mats.length]);
                const ta = (k / 12) * Math.PI * 2;
                tick.position.set(Math.sin(ta) * c.size * 0.82, Math.cos(ta) * c.size * 0.82, 0);
                tick.rotation.z = -ta;
                dial.add(tick);
            }
            const long = new THREE.Mesh(handLongGeo, mats[(i + 2) % mats.length]);
            long.position.y = c.size * 0.34;
            const short = new THREE.Mesh(handShortGeo, mats[i % mats.length]);
            short.position.y = c.size * 0.2;
            short.rotation.z = 1.1;
            dial.add(long, short);

            outer.add(dial);
            outer.userData = { dial: dial, speed: speeds[i % speeds.length], phase: i * 1.3 };
            this.clocks.push(outer);
            this.group.add(outer);
        }
        this.scene.add(this.group);
    }

    update(delta, elapsed, direction, timeScale) {
        const dir = direction || 1;
        const scale = timeScale || 1;
        this.clocks.forEach(clock => {
            clock.userData.dial.rotation.z += clock.userData.speed * dir * scale * delta;
            const pulse = 1 + Math.sin(elapsed * 2 + clock.userData.phase) * 0.04;
            clock.userData.dial.scale.setScalar(pulse);
        });
    }

    dispose() {
        this.scene.remove(this.group);
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
        this.clocks = [];
    }
}
