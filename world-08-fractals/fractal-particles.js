export class FractalParticles {
    constructor(scene, engine, types) {
        this.scene = scene;
        this.engine = engine;
        this.types = types;
        this.points = null;
        this.material = null;
        this.geometry = null;
        this.currentType = types[0]?.id || 'sierpinski';
        this.currentIndex = 0;
        this.pointCount = 0;
        this.rotationSpeed = 0.055;
    }

    async init(vertShader, fragShader, pixelRatio = 1) {
        const data = this.engine.generate(this.currentType);
        this.buildGeometry(data);

        this.material = new THREE.ShaderMaterial({
            vertexShader: vertShader,
            fragmentShader: fragShader,
            uniforms: {
                uTime: { value: 0 },
                uBass: { value: 0 },
                uTreble: { value: 0 },
                uPixelRatio: { value: pixelRatio }
            },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });

        this.points = new THREE.Points(this.geometry, this.material);
        this.points.frustumCulled = false;
        this.scene.add(this.points);
    }

    buildGeometry(data) {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
        geometry.setAttribute('aColor', new THREE.BufferAttribute(data.colors, 3));
        geometry.setAttribute('aSize', new THREE.BufferAttribute(data.sizes, 1));
        this.geometry = geometry;
        this.pointCount = data.count;
    }

    setFractal(type) {
        const index = this.types.findIndex(item => item.id === type);
        if (index === -1 || type === this.currentType) return false;

        const data = this.engine.generate(type);

        if (this.points) {
            this.points.geometry.dispose();
            this.buildGeometry(data);
            this.points.geometry = this.geometry;
        } else {
            this.buildGeometry(data);
        }

        this.currentType = type;
        this.currentIndex = index;
        return true;
    }

    nextFractal() {
        const nextIndex = (this.currentIndex + 1) % this.types.length;
        this.setFractal(this.types[nextIndex].id);
        return this.types[nextIndex];
    }

    update(delta, elapsed, bands) {
        if (!this.points || !this.material) return;

        this.points.rotation.y += delta * this.rotationSpeed * (1 + bands.bass * 0.6);
        this.points.rotation.x = Math.sin(elapsed * 0.12) * 0.14;

        const pulse = 1 + bands.bass * 0.035;
        this.points.scale.setScalar(pulse);

        this.material.uniforms.uTime.value = elapsed;
        this.material.uniforms.uBass.value = bands.bass;
        this.material.uniforms.uTreble.value = bands.treble;
    }

    getInfo() {
        const type = this.types[this.currentIndex] || { id: this.currentType, label: this.currentType, detail: '' };
        return {
            type: type.id,
            label: type.label,
            detail: type.detail,
            pointCount: this.pointCount,
            index: this.currentIndex
        };
    }

    resize(pixelRatio) {
        if (this.material) this.material.uniforms.uPixelRatio.value = pixelRatio;
    }

    dispose() {
        if (this.points) {
            this.scene.remove(this.points);
            this.points.geometry.dispose();
            this.points.material.dispose();
            this.points = null;
        }
    }
}
