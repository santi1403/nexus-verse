// Bloques apilados y muñecos geométricos del diorama de juguetes
export class ToyboxBlocks {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.group = new THREE.Group();
        this.dolls = [];
        this.disposables = [];
    }

    init() {
        const c = this.config;
        const p = this.palette;
        const colors = [p.primary, p.secondary, p.accent, p.blue];

        // Mesa/base del diorama que recibe las sombras
        const groundGeo = new THREE.BoxGeometry(c.area * 2.4, 1.4, c.area * 2.4);
        const groundMat = new THREE.MeshStandardMaterial({ color: p.ground, roughness: 0.9, metalness: 0.0 });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.position.y = -1.6;
        ground.receiveShadow = true;
        this.group.add(ground);
        this.disposables.push(groundGeo, groundMat);

        // Materiales pastel con facetas visibles (low-poly)
        const mats = colors.map(color => new THREE.MeshStandardMaterial({
            color: color, flatShading: true, roughness: 0.62, metalness: 0.04
        }));
        this.disposables.push(...mats);

        const boxGeo = new THREE.BoxGeometry(1, 1, 1);
        this.disposables.push(boxGeo);
        for (let i = 0; i < c.stackCount; i++) {
            const block = new THREE.Mesh(boxGeo, mats[i % mats.length]);
            const stack = i % 6;
            const a = (stack / 6) * Math.PI * 2;
            const level = Math.floor(i / 6);
            const size = c.boxSize * (0.85 + Math.random() * 0.3);
            block.scale.set(size, size * (0.6 + Math.random() * 0.4), size);
            block.position.set(
                Math.cos(a) * c.area * 0.55 + (Math.random() - 0.5) * 1.5,
                size * 0.3 + level * size * 0.85,
                Math.sin(a) * c.area * 0.55 + (Math.random() - 0.5) * 1.5
            );
            block.rotation.y = a + (Math.random() - 0.5) * 0.5;
            block.castShadow = true;
            block.receiveShadow = true;
            this.group.add(block);
        }

        // Muñecos: cuerpo cónico, cabeza icosaédrica, brazos y piernas
        const bodyGeo = new THREE.ConeGeometry(1.2, 2.6, 5);
        const headGeo = new THREE.IcosahedronGeometry(1.0, 0);
        const armGeo = new THREE.CylinderGeometry(0.16, 0.16, 1.5, 5);
        const legGeo = new THREE.CylinderGeometry(0.2, 0.2, 1.2, 5);
        this.disposables.push(bodyGeo, headGeo, armGeo, legGeo);

        for (let d = 0; d < c.dollCount; d++) {
            const doll = new THREE.Group();
            const mat = mats[(d + 1) % mats.length];
            const body = new THREE.Mesh(bodyGeo, mat);
            body.position.y = 0.3;
            const head = new THREE.Mesh(headGeo, mats[(d + 2) % mats.length]);
            head.position.y = 2.1;
            const armL = new THREE.Mesh(armGeo, mat);
            armL.position.set(-1.0, 0.9, 0);
            armL.rotation.z = 0.5;
            const armR = new THREE.Mesh(armGeo, mat);
            armR.position.set(1.0, 0.9, 0);
            armR.rotation.z = -0.5;
            const legL = new THREE.Mesh(legGeo, mats[(d + 3) % mats.length]);
            legL.position.set(-0.45, -1.2, 0);
            const legR = new THREE.Mesh(legGeo, mats[(d + 3) % mats.length]);
            legR.position.set(0.45, -1.2, 0);
            [body, head, armL, armR, legL, legR].forEach(mesh => {
                mesh.castShadow = true;
                doll.add(mesh);
            });
            const a = (d / c.dollCount) * Math.PI * 2 + 0.4;
            doll.position.set(Math.cos(a) * c.area * 0.9, 2.6, Math.sin(a) * c.area * 0.9);
            doll.rotation.y = -a;
            doll.userData = { phase: d * 1.4, baseY: 2.6 };
            this.dolls.push(doll);
            this.group.add(doll);
        }

        this.scene.add(this.group);
    }

    update(delta, elapsed) {
        this.dolls.forEach(doll => {
            doll.position.y = doll.userData.baseY +
                Math.sin(elapsed * this.config.bobSpeed + doll.userData.phase) * 0.4;
            doll.rotation.y += delta * 0.25;
        });
    }

    dispose() {
        this.scene.remove(this.group);
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
        this.dolls = [];
    }
}
