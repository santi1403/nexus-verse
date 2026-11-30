// Distorsión espacio-temporal: rejilla animada por el shader del laboratorio
export class TimeLabWarp {
    constructor(scene, config, palette, vertShader, fragShader) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.mesh = null;
    }

    init() {
        const c = this.config;
        this.geometry = new THREE.PlaneGeometry(c.size, c.size, c.segments, c.segments);
        this.material = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uDirection: { value: 1 },
                uDistortion: { value: c.distortion },
                uResolution: { value: new THREE.Vector2(1280, 720) },
                uColorA: { value: new THREE.Color(this.palette.primary) },
                uColorB: { value: new THREE.Color(this.palette.secondary) },
                uColorC: { value: new THREE.Color(this.palette.grid) }
            },
            vertexShader: this.vertShader,
            fragmentShader: this.fragShader,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });
        this.mesh = new THREE.Mesh(this.geometry, this.material);
        this.mesh.rotation.x = -Math.PI / 2;
        this.mesh.position.y = -18;
        this.scene.add(this.mesh);
    }

    setResolution(width, height) {
        if (this.material) this.material.uniforms.uResolution.value.set(width, height);
    }

    update(elapsed, direction) {
        if (!this.material) return;
        this.material.uniforms.uTime.value = elapsed;
        this.material.uniforms.uDirection.value = direction;
    }

    dispose() {
        this.scene.remove(this.mesh);
        this.geometry?.dispose();
        this.material?.dispose();
        this.mesh = null;
    }
}
