export class FluidContainer {
    constructor(scene) {
        this.scene = scene;
        this.containerMesh = null;
        this.cleanups = [];
    }

    init() {
        // Suelo receptor de fluidos con rejilla brillante
        const floorGeo = new THREE.PlaneGeometry(30, 30);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x020617,
            roughness: 0.3,
            metalness: 0.8
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        this.cleanups.push(() => {
            this.scene.remove(floor);
            floorGeo.dispose();
            floorMat.dispose();
        });

        // Obstáculo central cilíndrico para desviar el flujo de partículas
        const obstacleGeo = new THREE.CylinderGeometry(1.5, 1.5, 6, 32);
        const obstacleMat = new THREE.MeshStandardMaterial({
            color: 0x00f3ff,
            metalness: 0.9,
            roughness: 0.1,
            emissive: 0x00f3ff,
            emissiveIntensity: 0.2,
            wireframe: true
        });
        const obstacle = new THREE.Mesh(obstacleGeo, obstacleMat);
        obstacle.position.set(0, 1, 0);
        this.scene.add(obstacle);

        this.cleanups.push(() => {
            this.scene.remove(obstacle);
            obstacleGeo.dispose();
            obstacleMat.dispose();
        });
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}