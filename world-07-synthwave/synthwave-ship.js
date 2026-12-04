export class SynthwaveShip {
    constructor(scene) {
        this.scene = scene;
        this.shipGroup = null;
        this.cleanups = [];
    }

    init() {
        this.shipGroup = new THREE.Group();

        // Chasis principal aerodinámico de la nave
        const bodyGeo = new THREE.ConeGeometry(1.2, 3.5, 4);
        bodyGeo.rotateX(Math.PI / 2);
        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0xff0055,
            metalness: 0.9,
            roughness: 0.2,
            emissive: 0xff0055,
            emissiveIntensity: 0.4
        });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        this.shipGroup.add(body);

        // Alerones laterales de alta velocidad
        const wingGeo = new THREE.BoxGeometry(4.0, 0.1, 1.2);
        const wingMat = new THREE.MeshStandardMaterial({
            color: 0x00f3ff,
            metalness: 0.8,
            roughness: 0.2,
            emissive: 0x00f3ff,
            emissiveIntensity: 0.5
        });
        const wings = new THREE.Mesh(wingGeo, wingMat);
        wings.position.set(0, 0, 0.5);
        this.shipGroup.add(wings);

        // Propulsor trasero de iones luminosos
        const engineGeo = new THREE.CylinderGeometry(0.4, 0.6, 1.0, 16);
        engineGeo.rotateX(Math.PI / 2);
        const engineMat = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        const engine = new THREE.Mesh(engineGeo, engineMat);
        engine.position.set(0, 0, 1.8);
        this.shipGroup.add(engine);

        this.shipGroup.position.set(0, 0, 0);
        this.scene.add(this.shipGroup);

        this.cleanups.push(() => {
            this.scene.remove(this.shipGroup);
            bodyGeo.dispose();
            bodyMat.dispose();
            wingGeo.dispose();
            wingMat.dispose();
            engineGeo.dispose();
            engineMat.dispose();
        });
    }

    update(positionX, positionZ, tilt) {
        if (this.shipGroup) {
            this.shipGroup.position.x = positionX;
            this.shipGroup.position.z = positionZ;
            this.shipGroup.rotation.y = tilt * -0.5;
            this.shipGroup.rotation.z = tilt;
        }
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}