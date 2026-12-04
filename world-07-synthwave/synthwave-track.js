export class SynthwaveTrack {
    constructor(scene) {
        this.scene = scene;
        this.trackMesh = null;
        this.cleanups = [];
    }

    async init(vertShader, fragShader) {
        // Suelo / Pista de carreras con cuadrícula Synthwave
        const geometry = new THREE.PlaneGeometry(100, 300, 64, 64);
        geometry.rotateX(-Math.PI / 2);

        const material = new THREE.ShaderMaterial({
            vertexShader: vertShader,
            fragmentShader: fragShader,
            uniforms: {
                uTime: { value: 0 }
            },
            side: THREE.DoubleSide
        });

        this.trackMesh = new THREE.Mesh(geometry, material);
        this.trackMesh.position.set(0, -2, -100);
        this.scene.add(this.trackMesh);

        this.cleanups.push(() => {
            this.scene.remove(this.trackMesh);
            geometry.dispose();
            material.dispose();
        });

        // Sol Retro Synthwave en el horizonte
        const sunGeo = new THREE.CircleGeometry(25, 32);
        const sunMat = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            transparent: true,
            opacity: 0.9
        });
        const sun = new THREE.Mesh(sunGeo, sunMat);
        sun.position.set(0, 30, -250);
        this.scene.add(sun);

        this.cleanups.push(() => {
            this.scene.remove(sun);
            sunGeo.dispose();
            sunMat.dispose();
        });
    }

    update(elapsed) {
        if (this.trackMesh && this.trackMesh.material.uniforms) {
            this.trackMesh.material.uniforms.uTime.value = elapsed;
        }
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}