// Túnel de anillos procedural: los aros se reciclan para simular una carrera infinita
export class ZeroGTunnel {
    constructor(scene, config, palette, vertShader, fragShader) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.group = new THREE.Group();
        this.disposables = [];
        this.rings = [];
    }

    init() {
        const cfg = this.config;
        const ringGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 8, cfg.segments);
        const ringMat = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uSpeed: { value: 0 },
                uColorA: { value: new THREE.Color(this.palette.primary) },
                uColorB: { value: new THREE.Color(this.palette.secondary) }
            },
            vertexShader: this.vertShader,
            fragmentShader: this.fragShader
        });
        this.ringMaterial = ringMat;
        this.disposables.push(ringGeo, ringMat);

        const gateGeo = new THREE.TorusGeometry(cfg.radius * 1.04, cfg.tube * 3.2, 8, cfg.segments);
        const gateMat = new THREE.MeshBasicMaterial({
            color: this.palette.accent,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.disposables.push(gateGeo, gateMat);

        for (let i = 0; i < cfg.ringCount; i++) {
            const isGate = i % cfg.gateEvery === 0;
            const ring = new THREE.Mesh(isGate ? gateGeo : ringGeo, isGate ? gateMat : ringMat);
            ring.position.z = -i * cfg.spacing;
            ring.rotation.z = i * 0.08;
            ring.userData.spin = (i % 2 === 0 ? 1 : -1) * (0.08 + (i % 3) * 0.04);
            ring.userData.gate = isGate;
            this.rings.push(ring);
            this.group.add(ring);
        }

        // Luces de la compuerta que refuerzan la sensación de velocidad
        this.gateLight = new THREE.PointLight(this.palette.accent, 2.2, 90, 2);
        this.gateLight.position.set(0, 0, -cfg.spacing * cfg.gateEvery);
        this.group.add(this.gateLight);

        this.scene.add(this.group);
    }

    update(delta, elapsed, speed) {
        if (this.ringMaterial) {
            this.ringMaterial.uniforms.uTime.value = elapsed;
            this.ringMaterial.uniforms.uSpeed.value = speed;
        }
        const span = this.config.ringCount * this.config.spacing;
        for (const ring of this.rings) {
            ring.position.z += speed * delta;
            ring.rotation.z += ring.userData.spin * delta;
            if (ring.position.z > 10) ring.position.z -= span;
        }
        if (this.gateLight) {
            this.gateLight.position.z += speed * delta;
            if (this.gateLight.position.z > 10) this.gateLight.position.z -= this.config.spacing * this.config.gateEvery;
            this.gateLight.intensity = 1.8 + Math.sin(elapsed * 5.0) * 0.5;
        }
    }

    dispose() {
        this.scene.remove(this.group);
        this.rings = [];
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
    }
}
