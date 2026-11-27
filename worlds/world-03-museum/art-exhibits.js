export class ArtExhibits {
    constructor(scene) {
        this.scene = scene;
        this.exhibitsData = [];
        this.exhibitMeshes = [];
        this.cleanups = [];
    }

    async init(exhibitsData, vertShader, fragShader) {
        this.exhibitsData = exhibitsData;

        for (let i = 0; i < exhibitsData.length; i++) {
            const data = exhibitsData[i];
            
            // Marco físico de la obra de arte
            const frameGeo = new THREE.BoxGeometry(6.4, 4.4, 0.3);
            const frameMat = new THREE.MeshStandardMaterial({
                color: 0x1a2238,
                metalness: 0.9,
                roughness: 0.2,
                emissive: 0x00f3ff,
                emissiveIntensity: 0.15
            });
            const frame = new THREE.Mesh(frameGeo, frameMat);
            
            // Lienzo digital con ShaderMaterial personalizado
            const canvasGeo = new THREE.PlaneGeometry(6.0, 4.0);
            const canvasMat = new THREE.ShaderMaterial({
                vertexShader: vertShader,
                fragmentShader: fragShader,
                uniforms: {
                    uTime: { value: 0 },
                    uPatternType: { value: i }
                },
                side: THREE.DoubleSide
            });
            const canvas = new THREE.Mesh(canvasGeo, canvasMat);
            canvas.position.z = 0.18;
            
            const group = new THREE.Group();
            group.add(frame);
            group.add(canvas);

            group.position.set(data.position.x, data.position.y, data.position.z);
            group.rotation.set(data.rotation.x, data.rotation.y, data.rotation.z);
            
            this.scene.add(group);
            this.exhibitMeshes.push({ group, material: canvasMat, data });

            this.cleanups.push(() => {
                this.scene.remove(group);
                frameGeo.dispose();
                frameMat.dispose();
                canvasGeo.dispose();
                canvasMat.dispose();
            });
        }
    }

    update(elapsed) {
        this.exhibitMeshes.forEach(item => {
            if (item.material.uniforms && item.material.uniforms.uTime) {
                item.material.uniforms.uTime.value = elapsed;
            }
        });
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
        this.exhibitMeshes = [];
    }
}