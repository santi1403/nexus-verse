export class SatelliteConstellation {
    constructor(scene) {
        this.scene = scene;
        this.satellitesGroup = null;
        this.satelliteMeshes = [];
        this.cleanups = [];
    }

    init() {
        this.satellitesGroup = new THREE.Group();
        const count = 60;
        const radius = 10;

        const satGeo = new THREE.BoxGeometry(0.2, 0.2, 0.4);
        const satMat = new THREE.MeshStandardMaterial({
            color: 0x00f3ff,
            emissive: 0x00f3ff,
            emissiveIntensity: 0.8,
            metalness: 0.9,
            roughness: 0.1
        });

        for (let i = 0; i < count; i++) {
            const mesh = new THREE.Mesh(satGeo, satMat);
            
            // Distribuir en diferentes órbitas esféricas
            const phi = Math.acos(-1 + (2 * i) / count);
            const theta = Math.sqrt(count * Math.PI) * phi;

            mesh.userData = {
                phi: phi,
                theta: theta,
                speed: 0.2 + Math.random() * 0.3,
                radius: radius + (Math.random() - 0.5) * 2
            };

            const x = mesh.userData.radius * Math.sin(phi) * Math.cos(theta);
            const y = mesh.userData.radius * Math.sin(phi) * Math.sin(theta);
            const z = mesh.userData.radius * Math.cos(phi);

            mesh.position.set(x, y, z);
            this.satellitesGroup.add(mesh);
            this.satelliteMeshes.push(mesh);
        }

        this.scene.add(this.satellitesGroup);

        this.cleanups.push(() => {
            this.scene.remove(this.satellitesGroup);
            satGeo.dispose();
            satMat.dispose();
        });
    }

    update(delta, elapsed) {
        this.satelliteMeshes.forEach(mesh => {
            mesh.userData.theta += delta * mesh.userData.speed * 0.5;
            const phi = mesh.userData.phi;
            const theta = mesh.userData.theta;
            const r = mesh.userData.radius;

            mesh.position.x = r * Math.sin(phi) * Math.cos(theta);
            mesh.position.y = r * Math.sin(phi) * Math.sin(theta);
            mesh.position.z = r * Math.cos(phi);
            mesh.rotation.y += delta;
        });
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}