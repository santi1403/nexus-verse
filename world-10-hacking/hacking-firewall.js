export class HackingFirewall {
    constructor(scene) {
        this.scene = scene;
        this.firewallMesh = null;
        this.cleanups = [];
    }

    init() {
        // Escudo de Firewall Cuántico Central
        const geo = new THREE.SphereGeometry(4.5, 32, 32);
        const mat = new THREE.MeshBasicMaterial({
            color: 0x00ff66,
            wireframe: true,
            transparent: true,
            opacity: 0.2
        });

        this.firewallMesh = new THREE.Mesh(geo, mat);
        this.scene.add(this.firewallMesh);

        this.cleanups.push(() => {
            this.scene.remove(this.firewallMesh);
            geo.dispose();
            mat.dispose();
        });
    }

    update(delta) {
        if (this.firewallMesh) {
            this.firewallMesh.rotation.y -= delta * 0.3;
            this.firewallMesh.rotation.x += delta * 0.1;
        }
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}