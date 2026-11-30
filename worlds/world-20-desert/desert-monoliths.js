// Monólitos del desierto y anillos expansivos del eco
export class DesertMonoliths {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.group = new THREE.Group();
        this.disposables = [];
        this.monoliths = [];
        this.rings = [];
        this.pulseLife = 0;
    }

    init() {
        const cfg = this.config;
        const p = this.palette;

        const slabGeo = new THREE.BoxGeometry(2.6, 1, 1.4);
        const stoneMat = new THREE.MeshStandardMaterial({
            color: 0x2a1c1a, metalness: 0.16, roughness: 0.86,
            emissive: new THREE.Color(p.secondary), emissiveIntensity: 0.1
        });
        const capGeo = new THREE.BoxGeometry(2.95, 0.36, 1.75);
        const capMat = new THREE.MeshStandardMaterial({
            color: 0x3b241d, metalness: 0.4, roughness: 0.5,
            emissive: new THREE.Color(p.primary), emissiveIntensity: 0.8
        });
        this.disposables.push(slabGeo, stoneMat, capGeo, capMat);

        for (let i = 0; i < cfg.count; i++) {
            const angle = (i / cfg.count) * Math.PI * 2;
            const height = cfg.height * (0.55 + Math.random() * 0.75);
            const slab = new THREE.Mesh(slabGeo, stoneMat);
            slab.scale.y = height;
            slab.position.set(
                Math.cos(angle) * cfg.radius,
                height * 0.5 - 3,
                Math.sin(angle) * cfg.radius
            );
            slab.rotation.y = -angle + (Math.random() - 0.5) * 0.35;
            slab.rotation.z = (Math.random() - 0.5) * 0.05;

            const cap = new THREE.Mesh(capGeo, capMat);
            cap.position.set(slab.position.x, height - 3, slab.position.z);
            cap.rotation.y = slab.rotation.y;

            this.group.add(slab, cap);
            this.monoliths.push(slab);

            if (i % 4 === 0) {
                const lamp = new THREE.PointLight(p.primary, 1.5, 46, 2);
                lamp.position.set(slab.position.x, height + 1, slab.position.z);
                this.group.add(lamp);
            }
        }

        // Tres anillos que se expanden desde el centro al disparar el eco
        const ringGeo = new THREE.TorusGeometry(4, 0.22, 6, 72);
        ringGeo.rotateX(Math.PI / 2);
        this.disposables.push(ringGeo);
        for (let j = 0; j < 3; j++) {
            const ringMat = new THREE.MeshBasicMaterial({
                color: p.accent,
                transparent: true,
                opacity: 0,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            this.disposables.push(ringMat);
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.position.y = -1.5 + j * 0.4;
            ring.userData.offset = j * 0.22;
            this.rings.push(ring);
            this.group.add(ring);
        }

        this.scene.add(this.group);
    }

    triggerPulse() {
        this.pulseLife = 1.8;
    }

    update(delta, elapsed) {
        this.pulseLife = Math.max(0, this.pulseLife - delta);
        for (let j = 0; j < this.rings.length; j++) {
            const ring = this.rings[j];
            const t = Math.max(0, Math.min(1, (1.8 - this.pulseLife) / 1.8 - ring.userData.offset));
            ring.scale.setScalar(1 + t * 16);
            ring.material.opacity = this.pulseLife > 0 ? (1 - t) * 0.55 : 0;
        }
        for (let i = 0; i < this.monoliths.length; i++) {
            this.monoliths[i].rotation.y += Math.sin(elapsed * 0.3 + i) * delta * 0.004;
        }
    }

    dispose() {
        this.scene.remove(this.group);
        this.monoliths = [];
        this.rings = [];
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
    }
}
