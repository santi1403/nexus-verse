export class FluidContainer {
    constructor(scene, arena) {
        this.scene = scene;
        this.arena = arena;
        this.cleanups = [];
        this.emitterRing = null;
        this.emitterLight = null;
        this.grid = null;
    }

    init() {
        const width = this.arena.width;
        const depth = this.arena.depth;
        const height = this.arena.height;
        const wallColor = new THREE.Color(this.arena.wallColor);

        // Suelo metálico del arenero
        const floorGeo = new THREE.PlaneGeometry(width, depth);
        const floorMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(this.arena.floorColor),
            roughness: 0.18,
            metalness: 0.92
        });
        const floor = new THREE.Mesh(floorGeo, floorMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = this.floorY();
        this.scene.add(floor);
        this.cleanups.push(() => {
            this.scene.remove(floor);
            floorGeo.dispose();
            floorMat.dispose();
        });

        // Rejilla de referencia
        this.grid = new THREE.GridHelper(width, 18, wallColor, new THREE.Color(0x0a1b33));
        this.grid.position.y = this.floorY() + 0.02;
        this.scene.add(this.grid);
        this.cleanups.push(() => {
            this.scene.remove(this.grid);
            this.grid.geometry.dispose();
            this.grid.material.dispose();
        });

        // Paredes de cristal (box transparente) + aristas de neón
        const boxGeo = new THREE.BoxGeometry(width, height, depth);
        const boxMat = new THREE.MeshBasicMaterial({
            color: wallColor,
            transparent: true,
            opacity: 0.035,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        const glassBox = new THREE.Mesh(boxGeo, boxMat);
        glassBox.position.y = height / 2;
        this.scene.add(glassBox);

        const edgesGeo = new THREE.EdgesGeometry(boxGeo);
        const edgesMat = new THREE.LineBasicMaterial({
            color: wallColor,
            transparent: true,
            opacity: 0.4
        });
        const edges = new THREE.LineSegments(edgesGeo, edgesMat);
        edges.position.y = height / 2;
        this.scene.add(edges);

        this.cleanups.push(() => {
            this.scene.remove(glassBox);
            this.scene.remove(edges);
            boxGeo.dispose();
            boxMat.dispose();
            edgesGeo.dispose();
            edgesMat.dispose();
        });

        // Pilones de energía en las esquinas
        const pylonGeo = new THREE.CylinderGeometry(0.18, 0.32, height * 0.62, 8);
        const pylonMat = new THREE.MeshStandardMaterial({
            color: 0x0b1f38,
            metalness: 0.9,
            roughness: 0.25,
            emissive: wallColor,
            emissiveIntensity: 0.25
        });
        const offsets = [
            [-width / 2 + 1, -depth / 2 + 1],
            [width / 2 - 1, -depth / 2 + 1],
            [-width / 2 + 1, depth / 2 - 1],
            [width / 2 - 1, depth / 2 - 1]
        ];
        offsets.forEach(([x, z]) => {
            const pylon = new THREE.Mesh(pylonGeo, pylonMat);
            pylon.position.set(x, this.floorY() + height * 0.31, z);
            this.scene.add(pylon);
            this.cleanups.push(() => this.scene.remove(pylon));
        });
        this.cleanups.push(() => {
            pylonGeo.dispose();
            pylonMat.dispose();
        });

        // Anillo emisor: de aquí brota el fluido reciclado
        const ringGeo = new THREE.TorusGeometry(3.4, 0.12, 10, 64);
        const ringMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color(this.arena.emitterRingColor),
            transparent: true,
            opacity: 0.85
        });
        this.emitterRing = new THREE.Mesh(ringGeo, ringMat);
        this.emitterRing.rotation.x = -Math.PI / 2;
        this.emitterRing.position.y = this.floorY() + height * 0.7;
        this.scene.add(this.emitterRing);
        this.cleanups.push(() => {
            this.scene.remove(this.emitterRing);
            ringGeo.dispose();
            ringMat.dispose();
        });

        this.emitterLight = new THREE.PointLight(0xff0055, 2.2, 32, 2);
        this.emitterLight.position.set(0, this.floorY() + height * 0.72, 0);
        this.scene.add(this.emitterLight);
        this.cleanups.push(() => this.scene.remove(this.emitterLight));
    }

    floorY() {
        return 1.15;
    }

    getBounds() {
        const margin = 1.1;
        const halfX = this.arena.width / 2 - margin;
        const halfZ = this.arena.depth / 2 - margin;
        return {
            minX: -halfX,
            maxX: halfX,
            minZ: -halfZ,
            maxZ: halfZ,
            floorY: this.floorY() + 0.6,
            ceilingY: this.arena.height - 1.0
        };
    }

    getEmitter() {
        return {
            x: 0,
            y: this.floorY() + this.arena.height * 0.7,
            z: 0,
            radius: 3.2
        };
    }

    update(delta, elapsed) {
        if (this.emitterRing) {
            this.emitterRing.rotation.z += delta * 0.9;
            const pulse = 1 + Math.sin(elapsed * 2.4) * 0.06;
            this.emitterRing.scale.set(pulse, pulse, pulse);
        }
        if (this.emitterLight) {
            this.emitterLight.intensity = 2.0 + Math.sin(elapsed * 3.1) * 0.65;
        }
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}
