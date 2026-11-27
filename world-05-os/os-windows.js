export class OSWindows {
    constructor(scene) {
        this.scene = scene;
        this.windowMeshes = [];
        this.cleanups = [];
    }

    async init(windowsData, vertShader, fragShader) {
        for (let i = 0; i < windowsData.length; i++) {
            const data = windowsData[i];

            // Marco físico de la ventana flotante
            const frameGeo = new THREE.BoxGeometry(data.size.width + 0.2, data.size.height + 0.4, 0.1);
            const frameMat = new THREE.MeshStandardMaterial({
                color: 0x00f3ff,
                metalness: 0.8,
                roughness: 0.2
            });
            const frame = new THREE.Mesh(frameGeo, frameMat);

            // Pantalla holográfica con shader de interfaz
            const screenGeo = new THREE.PlaneGeometry(data.size.width, data.size.height);
            const screenMat = new THREE.ShaderMaterial({
                vertexShader: vertShader,
                fragmentShader: fragShader,
                uniforms: {
                    uTime: { value: 0 },
                    uAppType: { value: i }
                },
                transparent: true,
                side: THREE.DoubleSide
            });
            const screen = new THREE.Mesh(screenGeo, screenMat);
            screen.position.z = 0.08;

            const group = new THREE.Group();
            group.add(frame);
            group.add(screen);

            group.position.set(data.position.x, data.position.y, data.position.z);
            this.scene.add(group);

            this.windowMeshes.push({ group, material: screenMat, data });

            this.cleanups.push(() => {
                this.scene.remove(group);
                frameGeo.dispose();
                frameMat.dispose();
                screenGeo.dispose();
                screenMat.dispose();
            });
        }
    }

    update(elapsed) {
        this.windowMeshes.forEach(win => {
            if (win.material.uniforms && win.material.uniforms.uTime) {
                win.material.uniforms.uTime.value = elapsed;
            }
        });
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
        this.windowMeshes = [];
    }
}