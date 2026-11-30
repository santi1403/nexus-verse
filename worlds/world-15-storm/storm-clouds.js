// Nubes volumétricas procedurales: esferas de ruido 3D que derivan y se hinchan
export class StormClouds {
    constructor(scene, config, palette, vertShader, fragShader) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.group = new THREE.Group();
        this.puffs = [];
        this.disposables = [];
    }

    init() {
        const c = this.config;
        const geo = new THREE.IcosahedronGeometry(1, 2);
        this.material = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uFlash: { value: 0 },
                uNoiseScale: { value: c.noiseScale },
                uColorA: { value: new THREE.Color(this.palette.primary) },
                uColorB: { value: new THREE.Color(this.palette.secondary) },
                uColorC: { value: new THREE.Color(this.palette.flash) }
            },
            vertexShader: this.vertShader,
            fragmentShader: this.fragShader,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide
        });
        this.disposables.push(geo, this.material);

        for (let i = 0; i < c.puffCount; i++) {
            const puff = new THREE.Mesh(geo, this.material);
            const a = Math.random() * Math.PI * 2;
            const r = 12 + Math.random() * c.radius;
            const layer = i % c.layers;
            puff.position.set(
                Math.cos(a) * r,
                c.height + layer * 9 + (Math.random() - 0.5) * 10,
                Math.sin(a) * r
            );
            const s = 9 + Math.random() * 16;
            puff.scale.set(s * (1 + Math.random() * 0.5), s * 0.5, s * (1 + Math.random() * 0.4));
            puff.userData = {
                phase: Math.random() * Math.PI * 2,
                drift: 0.6 + Math.random() * 1.2,
                baseY: puff.position.y,
                spin: (Math.random() - 0.5) * 0.1
            };
            this.puffs.push(puff);
            this.group.add(puff);
        }

        // Suelo húmedo que refleja los destellos
        const groundGeo = new THREE.PlaneGeometry(c.radius * 3.6, c.radius * 3.6);
        const groundMat = new THREE.MeshStandardMaterial({
            color: 0x0a1020, roughness: 0.28, metalness: 0.65
        });
        const ground = new THREE.Mesh(groundGeo, groundMat);
        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -3;
        this.disposables.push(groundGeo, groundMat);
        this.group.add(ground);

        this.scene.add(this.group);
    }

    // Intensidad del relámpago compartida con el shader
    setFlash(value) {
        if (this.material) this.material.uniforms.uFlash.value = value;
    }

    update(delta, elapsed) {
        if (this.material) this.material.uniforms.uTime.value = elapsed;
        this.puffs.forEach(p => {
            p.position.x += p.userData.drift * delta;
            if (p.position.x > this.config.radius + 30) p.position.x = -(this.config.radius + 30);
            p.position.y = p.userData.baseY + Math.sin(elapsed * 0.4 + p.userData.phase) * 1.6;
            p.rotation.y += p.userData.spin * delta;
        });
    }

    dispose() {
        this.scene.remove(this.group);
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
        this.puffs = [];
    }
}
