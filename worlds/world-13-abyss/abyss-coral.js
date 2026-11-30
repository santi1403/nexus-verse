// Suelo de coral procedural: malla ondulada y colonias ramificadas con shader
export class AbyssCoral {
    constructor(scene, config, palette, vertShader, fragShader) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.group = new THREE.Group();
        this.disposables = [];
        this.colonies = [];
    }

    // La misma función da altura al suelo y asienta cada colonia sobre él.
    heightAt(x, z) {
        return Math.sin(x * 0.11) * 1.8 + Math.cos(z * 0.09) * 1.5 + Math.sin((x + z) * 0.05) * 1.1;
    }

    init() {
        const c = this.config;
        const p = this.palette;

        // Lecho marino deformado proceduralmente.
        const floorGeo = new THREE.PlaneGeometry(c.size, c.size, 48, 48);
        floorGeo.rotateX(-Math.PI / 2);
        const position = floorGeo.attributes.position;
        for (let i = 0; i < position.count; i++) {
            position.setY(i, this.heightAt(position.getX(i), position.getZ(i)));
        }
        floorGeo.computeVertexNormals();
        const floorMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(p.floor), roughness: 1, metalness: 0.05,
            emissive: new THREE.Color(p.primary), emissiveIntensity: 0.12
        });
        this.floor = new THREE.Mesh(floorGeo, floorMat);
        this.scene.add(this.floor);
        this.disposables.push(floorGeo, floorMat);

        // Tallos, abanicos y bulbos luminosos (estos últimos con shader uTime).
        const stemGeo = new THREE.CylinderGeometry(0.16, 0.42, 2.4, 6);
        const fanGeo = new THREE.ConeGeometry(0.42, 1.9, 5);
        const bulbGeo = new THREE.IcosahedronGeometry(0.5, 1);
        const stemMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(p.secondary), roughness: 0.75, metalness: 0.1,
            emissive: new THREE.Color(p.primary), emissiveIntensity: 0.25
        });
        this.bulbMaterial = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uColorA: { value: new THREE.Color(p.primary) },
                uColorB: { value: new THREE.Color(p.accent) }
            },
            vertexShader: this.vertShader,
            fragmentShader: this.fragShader
        });
        this.stemMat = stemMat;
        this.disposables.push(stemGeo, fanGeo, bulbGeo, stemMat, this.bulbMaterial);

        for (let i = 0; i < c.colonies; i++) {
            const x = (Math.random() - 0.5) * c.size * 0.85;
            const z = (Math.random() - 0.5) * c.size * 0.85;
            const colony = new THREE.Group();
            colony.position.set(x, this.heightAt(x, z), z);
            const branches = 3 + Math.floor(Math.random() * c.branches);
            for (let j = 0; j < branches; j++) {
                const height = 0.7 + Math.random() * 1.5;
                const dx = (Math.random() - 0.5) * 2.4;
                const dz = (Math.random() - 0.5) * 2.4;
                const stem = new THREE.Mesh(stemGeo, stemMat);
                stem.scale.set(0.8 + Math.random() * 0.6, height, 0.8 + Math.random() * 0.6);
                stem.position.set(dx, height * 1.2, dz);
                stem.rotation.z = (Math.random() - 0.5) * 0.5;
                colony.add(stem);

                if (j % 2 === 0) {
                    const fan = new THREE.Mesh(fanGeo, stemMat);
                    fan.position.set(dx, height * 1.7, dz);
                    fan.rotation.z = (Math.random() - 0.5) * 0.8;
                    colony.add(fan);
                }
                if (Math.random() > 0.35) {
                    const bulb = new THREE.Mesh(bulbGeo, this.bulbMaterial);
                    bulb.position.set(dx, height * 2.4 + 0.3, dz);
                    bulb.scale.setScalar(0.7 + Math.random() * 0.8);
                    colony.add(bulb);
                }
            }
            colony.userData.phase = Math.random() * Math.PI * 2;
            this.colonies.push(colony);
            this.group.add(colony);
        }
        this.scene.add(this.group);
    }

    update(delta, elapsed, pulse) {
        this.bulbMaterial.uniforms.uTime.value = elapsed;
        this.stemMat.emissiveIntensity = 0.25 + pulse * 0.7;
        this.colonies.forEach(colony => {
            colony.rotation.z = Math.sin(elapsed * 0.6 + colony.userData.phase) * 0.045;
            colony.rotation.x = Math.cos(elapsed * 0.45 + colony.userData.phase) * 0.035;
        });
    }

    dispose() {
        this.scene.remove(this.group);
        this.scene.remove(this.floor);
        this.disposables.forEach(item => item.dispose());
        this.disposables = [];
        this.colonies = [];
    }
}
