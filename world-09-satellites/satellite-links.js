export class SatelliteLinks {
    constructor(scene) {
        this.scene = scene;
        this.lines = null;
        this.stars = null;
        this.cleanups = [];
    }

    init() {
        // Estrellas profundas del espacio exterior
        const starCount = 600;
        const starGeo = new THREE.BufferGeometry();
        const starPos = new Float32Array(starCount * 3);

        for (let i = 0; i < starCount * 3; i += 3) {
            starPos[i]     = (Math.random() - 0.5) * 300;
            starPos[i + 1] = (Math.random() - 0.5) * 300;
            starPos[i + 2] = (Math.random() - 0.5) * 300;
        }

        starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
        const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, transparent: true, opacity: 0.8 });
        this.stars = new THREE.Points(starGeo, starMat);
        this.scene.add(this.stars);

        this.cleanups.push(() => {
            this.scene.remove(this.stars);
            starGeo.dispose();
            starMat.dispose();
        });

        // Anillos orbitales de telemetría láser
        const ringGeo = new THREE.RingGeometry(9.8, 10.2, 64);
        const ringMat = new THREE.MeshBasicMaterial({
            color: 0xff00ff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.35
        });

        const ring1 = new THREE.Mesh(ringGeo, ringMat);
        ring1.rotation.x = Math.PI / 3;
        this.scene.add(ring1);

        const ring2 = new THREE.Mesh(ringGeo, ringMat);
        ring2.rotation.y = Math.PI / 4;
        ring2.rotation.x = -Math.PI / 4;
        this.scene.add(ring2);

        this.lines = [ring1, ring2];

        this.cleanups.push(() => {
            this.scene.remove(ring1);
            this.scene.remove(ring2);
            ringGeo.dispose();
            ringMat.dispose();
        });
    }

    update(delta) {
        if (this.stars) {
            this.stars.rotation.y += delta * 0.005;
        }
        if (this.lines) {
            this.lines[0].rotation.z += delta * 0.1;
            this.lines[1].rotation.z -= delta * 0.08;
        }
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}