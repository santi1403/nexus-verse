// Carrusel de juguete con dosel animado por shader y caballitos low-poly
export class ToyboxCarousel {
    constructor(scene, config, palette, vertShader, fragShader) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.group = new THREE.Group();
        this.rotor = new THREE.Group();
        this.horses = [];
        this.disposables = [];
    }

    init() {
        const c = this.config;
        const p = this.palette;
        this.group.add(this.rotor);

        // Base circular y eje central
        const baseGeo = new THREE.CylinderGeometry(c.radius, c.radius * 1.08, 1.2, 16);
        const baseMat = new THREE.MeshStandardMaterial({ color: p.blue, flatShading: true, roughness: 0.55 });
        const base = new THREE.Mesh(baseGeo, baseMat);
        base.position.y = 0.1;
        base.castShadow = true;
        base.receiveShadow = true;
        this.group.add(base);

        const poleGeo = new THREE.CylinderGeometry(0.32, 0.32, c.poleHeight, 8);
        const poleMat = new THREE.MeshStandardMaterial({
            color: p.accent, flatShading: true, roughness: 0.5, metalness: 0.25
        });
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.y = c.poleHeight * 0.5;
        pole.castShadow = true;
        this.group.add(pole);

        // Dosel de caramelo gobernado por los shaders del mundo
        const canopyGeo = new THREE.ConeGeometry(c.radius * 1.18, c.canopyHeight, 16, 1, true);
        this.canopyMat = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uColorA: { value: new THREE.Color(p.primary) },
                uColorB: { value: new THREE.Color(p.accent) },
                uColorC: { value: new THREE.Color(p.secondary) }
            },
            vertexShader: this.vertShader,
            fragmentShader: this.fragShader,
            side: THREE.DoubleSide
        });
        const canopy = new THREE.Mesh(canopyGeo, this.canopyMat);
        canopy.position.y = c.poleHeight + c.canopyHeight * 0.5 - 0.6;
        this.group.add(canopy);

        // Caballitos geométricos: cuerpo, cabeza, patas y cola
        const bodyGeo = new THREE.BoxGeometry(2.0, 1.1, 0.9);
        const headGeo = new THREE.ConeGeometry(0.55, 1.2, 4);
        const legGeo = new THREE.BoxGeometry(0.22, 1.1, 0.22);
        const tailGeo = new THREE.ConeGeometry(0.35, 1.0, 4);
        const horseMats = [p.primary, p.secondary, p.accent, p.blue].map(color =>
            new THREE.MeshStandardMaterial({ color: color, flatShading: true, roughness: 0.6 })
        );
        this.disposables.push(
            baseGeo, baseMat, poleGeo, poleMat, canopyGeo, this.canopyMat,
            bodyGeo, headGeo, legGeo, tailGeo, ...horseMats
        );

        for (let i = 0; i < c.horseCount; i++) {
            const a = (i / c.horseCount) * Math.PI * 2;
            const horse = new THREE.Group();
            const mat = horseMats[i % horseMats.length];
            const body = new THREE.Mesh(bodyGeo, mat);
            const head = new THREE.Mesh(headGeo, mat);
            head.position.set(1.05, 0.75, 0);
            head.rotation.z = -Math.PI / 2.6;
            const tail = new THREE.Mesh(tailGeo, mat);
            tail.position.set(-1.1, 0.35, 0);
            tail.rotation.z = Math.PI / 3;
            const legs = [];
            for (let k = 0; k < 4; k++) {
                const leg = new THREE.Mesh(legGeo, mat);
                leg.position.set(k < 2 ? 0.6 : -0.6, -0.95, k % 2 === 0 ? 0.3 : -0.3);
                legs.push(leg);
            }
            [body, head, tail, ...legs].forEach(mesh => {
                mesh.castShadow = true;
                horse.add(mesh);
            });
            horse.position.set(Math.cos(a) * c.radius * 0.72, 2.8, Math.sin(a) * c.radius * 0.72);
            horse.rotation.y = -a + Math.PI / 2;
            horse.userData = { phase: i * 0.9, baseY: 2.8 };
            this.horses.push(horse);
            this.rotor.add(horse);
        }

        this.scene.add(this.group);
    }

    update(delta, elapsed, speedMultiplier = 1) {
        this.rotor.rotation.y += this.config.rotationSpeed * speedMultiplier * delta;
        this.canopyMat.uniforms.uTime.value = elapsed;
        this.horses.forEach(horse => {
            horse.position.y = horse.userData.baseY +
                Math.sin(elapsed * 2.2 * speedMultiplier + horse.userData.phase) * 0.7;
            horse.rotation.z = Math.sin(elapsed * 1.5 + horse.userData.phase) * 0.07;
        });
    }

    dispose() {
        this.scene.remove(this.group);
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
        this.horses = [];
    }
}
