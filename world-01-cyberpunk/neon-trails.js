// Neon trail: partículas de humo de colores detrás de la nave del jugador.
export class NeonTrails {
    constructor(scene, player) {
        this.scene = scene;
        this.player = player;
        this.trails = [];
        this.colors = [0x00f3ff, 0xff0055, 0xffaa00, 0x7d00ff];
    }

    init() {
        this.geometry = new THREE.SphereGeometry(0.22, 6, 6);
        this.material = new THREE.MeshStandardMaterial({
            color: 0x00f3ff, transparent: true, opacity: 0.35, emissive: 0x00f3ff, emissiveIntensity: 0.8
        });
        this.lastPos = this.player.position.clone();
    }

    update(delta, elapsed) {
        const p = this.player.position;
        if (p.distanceTo(this.lastPos) > 0.6) {
            const seg = Math.min(4, Math.round(p.distanceTo(this.lastPos) / 0.6));
            for (let i = 0; i < seg; i++) {
                const t = i / seg;
                const pos = p.clone().lerp(this.lastPos, t);
                const mesh = new THREE.Mesh(this.geometry, this.material.clone());
                mesh.scale.setScalar(0.85 + Math.random() * 0.3);
                mesh.position.copy(pos);
                mesh.userData.created = elapsed;
                this.scene.add(mesh);
                this.trails.push(mesh);
            }
            this.lastPos.copy(p);
        }

        const t = elapsed;
        for (let i = this.trails.length - 1; i >= 0; i--) {
            const mesh = this.trails[i];
            const age = t - mesh.userData.created;
            const fade = Math.max(0, 1 - age * 2.5);
            if (fade <= 0) {
                this.scene.remove(mesh);
                this.trails.splice(i, 1);
                continue;
            }
            mesh.material.opacity = 0.35 * fade;
            mesh.material.emissiveIntensity = 0.8 * fade;
            mesh.material.color = new THREE.Color(this.colors[i % this.colors.length]);
        }
    }

    dispose() {
        this.trails.forEach(m => this.scene.remove(m));
        this.trails = [];
    }
}
