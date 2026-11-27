// Reproductor de vinilo interactive en la sala de audición
export class VinylPlayer {
    constructor(scene, camera, containerSize) {
        this.scene = scene;
        this.camera = camera;
        this.playing = false;
        this.speed = 0;
        this.dpi = 0.003; // RPM (0 = Stop)
        this.platters = [];
    }

    init() {
        this.table = new THREE.Mesh(
            new THREE.CylinderGeometry(14, 16, 0.8, 32),
            new THREE.MeshStandardMaterial({ color: 0x223344, metalness: 0.5, roughness: 0.4 })
        );
        this.table.position.set(0, -12, 0);
        this.table.castShadow = true;
        this.table.receiveShadow = true;
        this.scene.add(this.table);

        const platterGeo = new THREE.CylinderGeometry(9.5, 10, 0.5, 48);
        const platterMat = new THREE.MeshStandardMaterial({ color: 0x17263d, metalness: 0.2, roughness: 0.8 });
        const platter = new THREE.Mesh(platterGeo, platterMat);
        platter.rotateX(Math.PI / 2);
        platter.position.y = -12.1;
        platter.name = 'platter';
        this.scene.add(platter);
        this.platters.push(platter);

        // center spindle
        const spindle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.35, 0.6, 0.2, 12),
            new THREE.MeshStandardMaterial({ color: 0x444444 })
        );
        spindle.position.y = -12.25;
        this.scene.add(spindle);

        // pick up the stylus
        this.needle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.06, 1.2, 6),
            new THREE.MeshStandardMaterial({ color: 0xc5d9e8 })
        );
        this.needle.name = 'needle';
        this.needle.position.set(0, -10.5, -3);
        this.needle.rotateX(Math.PI / 2.6);
        this.scene.add(this.needle);

        // A content layer that spins with it
        this.groove = new THREE.Group();
        this.groove.name = 'vinyl-groove';
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(9.4, 9.3, 512),
            new THREE.MeshBasicMaterial({ color: 0x2b5a84, side: THREE.DoubleSide })
        );
        this.groove.add(ring);
        this.platters.push(ring);
    }

    setPlaying(playing) {
        this.playing = playing;
    }

    update(delta, elapsed) {
        const rpm = this.playing ? this.dpi : 0;
        this.speed += (rpm - this.speed) * Math.min(delta * 4, 1);
        if (this.speed > 0.0001) {
            this.groove.rotation.z += this.speed * delta;
            if (this.platters[0]) this.platters[0].rotation.z += this.speed * delta;
        }
    }

    dispose() {
        this.platters.forEach(p => {
            this.scene.remove(p);
            if (p.geometry) p.geometry.dispose();
            if (p.material) p.material.dispose();
        });
        this.platters = [];
        [this.table, this.needle].forEach(p => {
            if (p) {
                this.scene.remove(p);
                if (p.geometry) p.geometry.dispose();
                if (p.material) p.material.dispose();
            }
        });
        this.table = null;
        this.needle = null;
        this.groove = null;
    }
}
