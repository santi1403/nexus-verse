// Descarga de nuevos satélites que aparecen en el órbita de forma aleatoria
export class SatelliteBursts {
    constructor(scene, globeRadius, config) {
        this.scene = scene;
        this.globeRadius = globeRadius;
        this.config = config;
        this.activeBursts = new Map();
    }

    init() {
        this.geo = new THREE.IcosahedronGeometry(2.6, 0);
        this.mat = new THREE.MeshStandardMaterial({
            color: 0xff2d95, metalness: 0.8, roughness: 0.2, emissive: 0xff2d95, emissiveIntensity: 1.2
        });
    }

    spawn(count = 1) {
        const time = performance.now();
        for (let i = 0; i < count; i++) {
            const mesh = new THREE.Mesh(this.geo, this.mat.clone());
            const radius = this.globeRadius + 45 + Math.random() * 25;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            mesh.position.set(
                Math.sin(phi) * Math.cos(theta) * radius,
                Math.sin(phi) * Math.sin(theta) * radius,
                Math.cos(phi) * radius
            );
            this.scene.add(mesh);
            this.activeBursts.set(mesh, { born: time, radius: 4, mesh });
        }
    }

    update(delta, elapsed) {
        this.activeBursts.forEach((burst, mesh) => {
            if (burst.radius > 18) {
                this.scene.remove(mesh);
                this.activeBursts.delete(mesh);
                return;
            }
            mesh.scale.setScalar(burst.radius / 2.6);
            mesh.rotation.y += 0.01;
            burst.radius += delta * 8;
            mesh.material.emissiveIntensity = 1.2 * (1 - burst.radius / 18);
        });
        if (Math.random() < 0.15) this.spawn(1);
    }

    dispose() {
        this.activeBursts.forEach((_, mesh) => this.scene.remove(mesh));
        this.activeBursts.clear();
        if (this.geo) this.geo.dispose();
        if (this.mat) this.mat.dispose();
    }
}
