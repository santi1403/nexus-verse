// Nave del jugador: casco, alas, motor y luz de estera con inclinación dinámica
export class ZeroGShip {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.group = new THREE.Group();
        this.disposables = [];
    }

    init() {
        const hullGeo = new THREE.ConeGeometry(0.75, 3.4, 6);
        hullGeo.rotateX(-Math.PI / 2);
        const hullMat = new THREE.MeshStandardMaterial({
            color: 0xd8f6ff, metalness: 0.85, roughness: 0.22,
            emissive: new THREE.Color(this.palette.primary), emissiveIntensity: 0.3
        });
        this.disposables.push(hullGeo, hullMat);
        this.group.add(new THREE.Mesh(hullGeo, hullMat));

        const wingGeo = new THREE.BoxGeometry(3.6, 0.12, 1.25);
        const wingMat = new THREE.MeshStandardMaterial({
            color: this.palette.secondary, metalness: 0.7, roughness: 0.3,
            emissive: new THREE.Color(this.palette.secondary), emissiveIntensity: 0.45
        });
        this.disposables.push(wingGeo, wingMat);
        const wing = new THREE.Mesh(wingGeo, wingMat);
        wing.position.z = 0.45;
        this.group.add(wing);

        const finGeo = new THREE.BoxGeometry(0.12, 0.9, 1.1);
        this.disposables.push(finGeo);
        const finL = new THREE.Mesh(finGeo, wingMat);
        finL.position.set(-1.75, 0.42, 0.55);
        const finR = new THREE.Mesh(finGeo, wingMat);
        finR.position.set(1.75, 0.42, 0.55);
        this.group.add(finL, finR);

        const engineGeo = new THREE.SphereGeometry(0.42, 12, 8);
        const engineMat = new THREE.MeshBasicMaterial({
            color: this.palette.primary, transparent: true, opacity: 0.9,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        this.disposables.push(engineGeo, engineMat);
        this.engine = new THREE.Mesh(engineGeo, engineMat);
        this.engine.position.z = 1.0;
        this.group.add(this.engine);

        const flameGeo = new THREE.ConeGeometry(0.34, 2.4, 10);
        flameGeo.rotateX(Math.PI / 2);
        const flameMat = new THREE.MeshBasicMaterial({
            color: this.palette.secondary, transparent: true, opacity: 0.6,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        this.disposables.push(flameGeo, flameMat);
        this.flame = new THREE.Mesh(flameGeo, flameMat);
        this.flame.position.z = 2.4;
        this.group.add(this.flame);

        this.engineLight = new THREE.PointLight(this.palette.primary, 2.6, 30, 2);
        this.engineLight.position.set(0, 0, 1.6);
        this.group.add(this.engineLight);

        this.scene.add(this.group);
    }

    // input.x / input.y en [-1, 1]; turbo alarga la llama y la luz del motor
    update(delta, elapsed, input, turbo) {
        const limit = this.config.limit;
        this.group.position.x += (input.x * limit - this.group.position.x) * Math.min(1, delta * 5);
        this.group.position.y += (input.y * limit * 0.7 - this.group.position.y) * Math.min(1, delta * 5);
        this.group.rotation.z += (-input.x * this.config.banking - this.group.rotation.z) * Math.min(1, delta * 4);
        this.group.rotation.x += (input.y * 0.18 - this.group.rotation.x) * Math.min(1, delta * 4);
        this.group.position.y += Math.sin(elapsed * 2.4) * 0.006;

        const boost = turbo ? 1.9 : 1.0;
        this.flame.scale.z = boost + Math.sin(elapsed * 18) * 0.08;
        this.flame.material.opacity = (turbo ? 0.85 : 0.55) + Math.sin(elapsed * 20) * 0.1;
        this.engineLight.intensity = (turbo ? 4.6 : 2.4) + Math.sin(elapsed * 9) * 0.3;
        this.engine.scale.setScalar(turbo ? 1.3 : 1.0);
    }

    dispose() {
        this.scene.remove(this.group);
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
    }
}
