export class VisualizerMesh {
    constructor(scene) {
        this.scene = scene;
        this.terrainMesh = null;
        this.material = null;
        this.cleanups = [];
    }

    async init(vertShader, fragShader) {
        const geometry = new THREE.PlaneGeometry(60, 60, 64, 64);
        geometry.rotateX(-Math.PI / 2);

        this.material = new THREE.ShaderMaterial({
            vertexShader: vertShader,
            fragmentShader: fragShader,
            uniforms: {
                uTime: { value: 0 },
                uAudioBass: { value: 0 },
                uAudioTreble: { value: 0 }
            },
            wireframe: false,
            side: THREE.DoubleSide,
            transparent: true
        });

        this.terrainMesh = new THREE.Mesh(geometry, this.material);
        this.terrainMesh.position.set(0, -2, 0);
        this.scene.add(this.terrainMesh);

        this.cleanups.push(() => {
            this.scene.remove(this.terrainMesh);
            geometry.dispose();
            this.material.dispose();
        });
    }

    update(elapsed, bass, treble) {
        if (this.material && this.material.uniforms) {
            this.material.uniforms.uTime.value = elapsed;
            this.material.uniforms.uAudioBass.value = bass;
            this.material.uniforms.uAudioTreble.value = treble;
        }
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}