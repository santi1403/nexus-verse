export class GalleryArchitecture {
    constructor(scene) {
        this.scene = scene;
        this.cleanups = [];
    }

    init() {
        // Suelo brillante del museo minimalista
        const floorGeo = new THREE.PlaneGeometry(80, 80);
        const floorMat = new THREE.MeshStandardMaterial({
            color: 0x050814,
            roughness: 0.15,
            metalness: 0.85
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.scene.add(floor);

        this.cleanups.push(() => {
            this.scene.remove(floor);
            floorGeo.dispose();
            floorMat.dispose();
        });

        // Techo cenital con iluminación lineal futurista
        const ceilingGeo = new THREE.PlaneGeometry(80, 80);
        const ceilingMat = new THREE.MeshBasicMaterial({ color: 0x010206 });
        const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.y = 16;
        this.scene.add(ceiling);

        this.cleanups.push(() => {
            this.scene.remove(ceiling);
            ceilingGeo.dispose();
            ceilingMat.dispose();
        });

        // Columnas estructurales decorativas
        const colGeo = new THREE.BoxGeometry(1.5, 16, 1.5);
        const colMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.9, roughness: 0.3 });
        
        [-30, 30].forEach(x => {
            [-15, 0, -30].forEach(z => {
                const column = new THREE.Mesh(colGeo, colMat);
                column.position.set(x, 8, z);
                this.scene.add(column);
                this.cleanups.push(() => {
                    this.scene.remove(column);
                });
            });
        });
        this.cleanups.push(() => {
            colGeo.dispose();
            colMat.dispose();
        });
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}