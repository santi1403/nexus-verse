export class OSArchitecture {
    constructor(scene) {
        this.scene = scene;
        this.cleanups = [];
    }

    init() {
        // Suelo reflectante del entorno de escritorio virtual
        const floorGeo = new THREE.PlaneGeometry(60, 60);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x02030a,
            roughness: 0.2,
            metalness: 0.9
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        this.cleanups.push(() => {
            this.scene.remove(floor);
            floorGeo.dispose();
            floorMat.dispose();
        });

        // Servidor central holográfico emitiendo datos
        const coreGeo = new THREE.CylinderGeometry(1.5, 2.0, 8, 32);
        const coreMat = new THREE.MeshStandardMaterial({
            color: 0x00f3ff,
            emissive: 0x00f3ff,
            emissiveIntensity: 0.6,
            wireframe: true
        });
        const core = new THREE.Mesh(coreGeo, coreMat);
        core.position.set(0, 4, -14);
        this.scene.add(core);

        this.cleanups.push(() => {
            this.scene.remove(core);
            coreGeo.dispose();
            coreMat.dispose();
        });
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}