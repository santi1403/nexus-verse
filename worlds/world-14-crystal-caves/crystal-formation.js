// Cueva procedural: roca ondulada, cristales con shader de refracción y estalactitas
export class CrystalFormation {
    constructor(scene, config, palette, vertShader, fragShader) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.group = new THREE.Group();
        this.disposables = [];
        this.crystals = [];
    }

    // Ondulación compartida por el suelo y la base de cada cristal.
    heightAt(x, z) {
        return Math.sin(x * 0.09) * 1.6 + Math.cos(z * 0.12) * 1.3 + Math.sin((x - z) * 0.05) * 1.0;
    }

    init() {
        const cave = this.config.cave;
        const crystalCfg = this.config.crystals;
        const p = this.palette;

        const rockMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(p.rock), roughness: 0.95, metalness: 0.05,
            emissive: new THREE.Color(p.primary), emissiveIntensity: 0.08, side: THREE.DoubleSide
        });

        // Suelo de roca con vértices desplazados proceduralmente.
        const floorGeo = new THREE.PlaneGeometry(cave.size, cave.size, 44, 44);
        floorGeo.rotateX(-Math.PI / 2);
        const floorPos = floorGeo.attributes.position;
        for (let i = 0; i < floorPos.count; i++) {
            floorPos.setY(i, this.heightAt(floorPos.getX(i), floorPos.getZ(i)));
        }
        floorGeo.computeVertexNormals();
        this.floor = new THREE.Mesh(floorGeo, rockMat);
        this.scene.add(this.floor);

        // Techo de la cueva, espejo invertido del suelo.
        const ceilGeo = new THREE.PlaneGeometry(cave.size, cave.size, 44, 44);
        ceilGeo.rotateX(Math.PI / 2);
        const ceilPos = ceilGeo.attributes.position;
        for (let i = 0; i < ceilPos.count; i++) {
            const x = ceilPos.getX(i);
            const z = ceilPos.getZ(i);
            ceilPos.setY(i, cave.height - this.heightAt(x, z) * 0.7);
        }
        ceilGeo.computeVertexNormals();
        this.ceiling = new THREE.Mesh(ceilGeo, rockMat);
        this.scene.add(this.ceiling);
        this.disposables.push(floorGeo, ceilGeo, rockMat);

        // Cristales: cono unitario reescalado, compartiendo un ShaderMaterial.
        const crystalGeo = new THREE.ConeGeometry(1, 1, 6);
        this.crystalMaterial = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uRefraction: { value: crystalCfg.refraction },
                uColorA: { value: new THREE.Color(p.primary) },
                uColorB: { value: new THREE.Color(p.secondary) },
                uColorC: { value: new THREE.Color(p.accent) }
            },
            vertexShader: this.vertShader,
            fragmentShader: this.fragShader,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide
        });
        this.disposables.push(crystalGeo, this.crystalMaterial);

        for (let i = 0; i < crystalCfg.count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = Math.random() * crystalCfg.radius;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const height = crystalCfg.minHeight + Math.random() * crystalCfg.heightRange;
            const width = crystalCfg.width * (0.5 + Math.random());
            const crystal = new THREE.Mesh(crystalGeo, this.crystalMaterial);
            crystal.position.set(x, this.heightAt(x, z) + height * 0.5, z);
            crystal.scale.set(width, height, width);
            crystal.rotation.set((Math.random() - 0.5) * 0.22, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.22);
            crystal.userData = { baseHeight: height, phase: Math.random() * Math.PI * 2 };
            this.crystals.push(crystal);
            this.group.add(crystal);
        }

        // Estalactitas colgando del techo con material de roca luminosa.
        const spireGeo = new THREE.ConeGeometry(1, 1, 6);
        const spireMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(p.stalactite), roughness: 0.55, metalness: 0.2,
            emissive: new THREE.Color(p.accent), emissiveIntensity: 0.16
        });
        this.disposables.push(spireGeo, spireMat);
        for (let i = 0; i < this.config.stalactites.count; i++) {
            const x = (Math.random() - 0.5) * cave.size * 0.85;
            const z = (Math.random() - 0.5) * cave.size * 0.85;
            const height = this.config.stalactites.minHeight
                + Math.random() * this.config.stalactites.heightRange;
            const spire = new THREE.Mesh(spireGeo, spireMat);
            spire.position.set(x, cave.height - height * 0.5 - 1.5, z);
            spire.scale.set(1 + Math.random() * 1.2, height, 1 + Math.random() * 1.2);
            spire.rotation.set(Math.PI, Math.random() * Math.PI, (Math.random() - 0.5) * 0.25);
            this.group.add(spire);
        }

        this.scene.add(this.group);
    }

    update(delta, elapsed) {
        const cfg = this.config.crystals;
        this.crystalMaterial.uniforms.uTime.value = elapsed;
        this.crystalMaterial.uniforms.uRefraction.value =
            cfg.refraction + Math.sin(elapsed * 0.8) * 0.04;
        this.crystals.forEach(crystal => {
            crystal.rotation.y += delta * 0.04;
            const d = crystal.userData;
            crystal.scale.y = d.baseHeight * (1 + Math.sin(elapsed * 1.2 + d.phase) * 0.015);
        });
    }

    dispose() {
        this.scene.remove(this.group);
        this.scene.remove(this.floor);
        this.scene.remove(this.ceiling);
        this.disposables.forEach(item => item.dispose());
        this.disposables = [];
        this.crystals = [];
    }
}
