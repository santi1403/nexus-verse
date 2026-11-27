// Arquitectura procedural: arcos flotantes y agujas de la catedral del vacío
export class VoidGeometry {
    constructor(scene, config, palette, vertShader, fragShader) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.archGroup = new THREE.Group();
        this.disposables = [];
    }

    init() {
        const archCount = this.config.archCount;
        const archGeo = new THREE.TorusGeometry(this.config.archRadius, this.config.archTube, 8, 96, Math.PI * 1.45);
        const archMat = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uColorA: { value: new THREE.Color(this.palette.primary) },
                uColorB: { value: new THREE.Color(this.palette.secondary) }
            },
            vertexShader: this.vertShader,
            fragmentShader: this.fragShader
        });
        this.archMaterial = archMat;
        this.disposables.push(archGeo, archMat);

        for (let i = 0; i < archCount; i++) {
            const arch = new THREE.Mesh(archGeo, archMat);
            const a = (i / archCount) * Math.PI * 2;
            arch.position.set(Math.cos(a) * this.config.archRadius, i % 2 === 0 ? -8 : 8, Math.sin(a) * this.config.archRadius);
            arch.rotation.y = -a + Math.PI / 2;
            arch.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.25;
            arch.userData.angle = a;
            arch.userData.speed = 0.03 + (i % 3) * 0.015;
            this.archGroup.add(arch);
        }

        const spireGeo = new THREE.ConeGeometry(2.2, this.config.archHeight, 6);
        const spireMat = new THREE.MeshStandardMaterial({
            color: this.palette.primary, emissive: this.palette.accent, emissiveIntensity: 0.55, metalness: 0.7, roughness: 0.3
        });
        this.disposables.push(spireGeo, spireMat);
        for (let i = 0; i < this.config.spireCount; i++) {
            const a = (i / this.config.spireCount) * Math.PI * 2;
            const spire = new THREE.Mesh(spireGeo, spireMat);
            spire.position.set(Math.cos(a) * 58, 6, Math.sin(a) * 58);
            spire.rotation.z = Math.cos(a) * 0.18;
            this.archGroup.add(spire);
        }

        this.scene.add(this.archGroup);
    }

    update(delta, elapsed) {
        if (this.archMaterial) this.archMaterial.uniforms.uTime.value = elapsed;
        this.archGroup.children.forEach((child, i) => {
            if (child.userData.angle !== undefined) {
                child.rotation.y += child.userData.speed * delta;
                child.position.y += Math.sin(elapsed * 0.5 + i) * 0.01;
            }
        });
    }

    dispose() {
        this.scene.remove(this.archGroup);
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
    }
}
