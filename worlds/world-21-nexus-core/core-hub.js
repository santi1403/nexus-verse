// Hub central: anillos de portal a los 21 universos
export class CoreHub {
    constructor(scene, config, palette, worlds) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.worlds = worlds || [];
        this.portals = [];
        this.group = new THREE.Group();
    }

    init() {
        const count = this.config.portalCount;
        const geo = new THREE.TorusGeometry(2.6, 0.18, 8, 48);
        const mat = new THREE.MeshStandardMaterial({
            color: this.palette.primary, emissive: this.palette.primary, emissiveIntensity: 1.2,
            metalness: 0.6, roughness: 0.25
        });

        for (let i = 0; i < count; i++) {
            const portal = new THREE.Mesh(geo, mat);
            const angle = (i / count) * Math.PI * 2;
            const level = (i % 3) - 1;
            const radius = this.config.ringRadius + (i % 2) * 8;
            portal.position.set(Math.cos(angle) * radius, level * 16, Math.sin(angle) * radius);
            portal.rotation.y = -angle + Math.PI / 2;
            portal.userData.worldId = i + 1;
            portal.userData.phase = angle;
            this.group.add(portal);
            this.portals.push(portal);
        }
        this.scene.add(this.group);
    }

    update(delta, elapsed) {
        this.group.rotation.y += delta * this.config.orbitSpeed * 0.2;
        this.portals.forEach((p, i) => {
            p.rotation.z += delta * 0.25;
            p.material.emissiveIntensity = 1.0 + Math.sin(elapsed * 2 + i) * 0.35;
        });
    }

    /** Devuelve el universo más cercano a la cámara. */
    nearest(cameraPosition) {
        let nearest = null;
        let min = Infinity;
        this.portals.forEach(p => {
            const pos = new THREE.Vector3();
            p.getWorldPosition(pos);
            const d = pos.distanceTo(cameraPosition);
            if (d < min) { min = d; nearest = p; }
        });
        return { portal: nearest, distance: min };
    }

    dispose() {
        this.scene.remove(this.group);
        this.portals.forEach(p => {
            if (p.geometry) p.geometry.dispose();
            if (p.material) p.material.dispose();
        });
        this.portals = [];
    }
}
