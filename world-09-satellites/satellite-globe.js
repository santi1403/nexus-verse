export class SatelliteGlobe {
    constructor(scene) {
        this.scene = scene;
        this.earthMesh = null;
        this.atmosphereMesh = null;
        this.cleanups = [];
    }

    init() {
        // Planeta Tierra holográfico
        const earthGeo = new THREE.SphereGeometry(6, 64, 64);
        const earthMat = new THREE.MeshStandardMaterial({
            color: 0x0a192f,
            roughness: 0.8,
            metalness: 0.2,
            emissive: 0x020c1b,
            emissiveIntensity: 0.5,
            wireframe: true
        });
        this.earthMesh = new THREE.Mesh(earthGeo, earthMat);
        this.scene.add(this.earthMesh);

        this.cleanups.push(() => {
            this.scene.remove(this.earthMesh);
            earthGeo.dispose();
            earthMat.dispose();
        });

        // Atmósfera exterior brillante
        const atmosGeo = new THREE.SphereGeometry(6.4, 32, 32);
        const atmosMat = new THREE.MeshBasicMaterial({
            color: 0x00f3ff,
            transparent: true,
            opacity: 0.15,
            side: THREE.BackSide
        });
        this.atmosphereMesh = new THREE.Mesh(atmosGeo, atmosMat);
        this.scene.add(this.atmosphereMesh);

        this.cleanups.push(() => {
            this.scene.remove(this.atmosphereMesh);
            atmosGeo.dispose();
            atmosMat.dispose();
        });
    }

    update(delta) {
        if (this.earthMesh) {
            this.earthMesh.rotation.y += delta * 0.05;
        }
        if (this.atmosphereMesh) {
            this.atmosphereMesh.rotation.y -= delta * 0.02;
        }
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}