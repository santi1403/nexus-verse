export class FractalEngine {
    constructor(scene, renderer) {
        this.scene = scene;
        this.renderer = renderer;
        this.mesh = null;
        this.material = null;
        this.cleanups = [];
    }

    async init(vertShader, fragShader) {
        const geometry = new THREE.PlaneGeometry(2, 2);

        this.material = new THREE.ShaderMaterial({
            vertexShader: vertShader,
            fragmentShader: fragShader,
            uniforms: {
                uTime: { value: 0 },
                uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) }
            },
            depthWrite: false,
            depthTest: false
        });

        this.mesh = new THREE.Mesh(geometry, this.material);
        this.scene.add(this.mesh);

        this.cleanups.push(() => {
            this.scene.remove(this.mesh);
            geometry.dispose();
            this.material.dispose();
        });
    }

    update(elapsed) {
        if (this.material && this.material.uniforms) {
            this.material.uniforms.uTime.value = elapsed;
        }
    }

    resize(width, height) {
        if (this.material && this.material.uniforms) {
            this.material.uniforms.uResolution.value.set(width, height);
        }
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}