export class CityGenerator {
    constructor(scene, config, vertexShader, fragmentShader) {
        this.scene = scene;
        this.config = config;
        this.vertexShader = vertexShader;
        this.fragmentShader = fragmentShader;
        this.shaderMaterials = [];
        this.hologramMeshes = [];
        this.flyingCars = [];
    }

    build() {
        this.createGroundGrid();
        this.createBuildings();
        this.createHolograms();
        this.createFlyingTraffic();
    }

    createGroundGrid() {
        const gridHelper = new THREE.GridHelper(500, 100, 0x00f3ff, 0x1a0b2e);
        gridHelper.position.y = 0;
        this.scene.add(gridHelper);

        const planeGeo = new THREE.PlaneGeometry(500, 500);
        const planeMat = new THREE.MeshStandardMaterial({
            color: 0x03030c,
            roughness: 0.2,
            metalness: 0.8
        });
        const plane = new THREE.Mesh(planeGeo, planeMat);
        plane.rotation.x = -Math.PI / 2;
        plane.position.y = -0.1;
        this.scene.add(plane);
    }

    createBuildings() {
        const colorsA = [new THREE.Color(0x00f3ff), new THREE.Color(0xbd00ff), new THREE.Color(0x00ff66)];
        const colorsB = [new THREE.Color(0xff0055), new THREE.Color(0xf3e600), new THREE.Color(0x0088ff)];

        for (let i = 0; i < this.config.buildingCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 25 + Math.random() * this.config.cityRadius;
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;

            const width = 8 + Math.random() * 14;
            const depth = 8 + Math.random() * 14;
            const height = 25 + Math.random() * 95;

            const mat = new THREE.ShaderMaterial({
                vertexShader: this.vertexShader,
                fragmentShader: this.fragmentShader,
                uniforms: {
                    uTime: { value: 0 },
                    uColorA: { value: colorsA[i % colorsA.length] },
                    uColorB: { value: colorsB[i % colorsB.length] }
                }
            });
            this.shaderMaterials.push(mat);

            const geo = new THREE.BoxGeometry(width, height, depth);
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(x, height / 2, z);
            this.scene.add(mesh);

            if (height > 75) {
                const beaconGeo = new THREE.SphereGeometry(0.8, 8, 8);
                const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff0055 });
                const beacon = new THREE.Mesh(beaconGeo, beaconMat);
                beacon.position.set(x, height + 2, z);
                this.scene.add(beacon);
            }
        }
    }

    createHolograms() {
        this.config.holograms.forEach(data => {
            const group = new THREE.Group();
            group.position.set(...data.position);

            const ringGeo = new THREE.TorusGeometry(4.5, 0.15, 16, 64);
            const ringMat = new THREE.MeshBasicMaterial({ color: data.color });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            group.add(ring);

            const coreGeo = new THREE.OctahedronGeometry(2.2, 0);
            const coreMat = new THREE.MeshStandardMaterial({
                color: data.color,
                emissive: data.color,
                emissiveIntensity: 0.7,
                wireframe: true
            });
            const core = new THREE.Mesh(coreGeo, coreMat);
            group.add(core);

            const light = new THREE.PointLight(data.color, 2.5, 35);
            group.add(light);

            group.userData = { ...data, ring, core };
            this.scene.add(group);
            this.hologramMeshes.push(group);
        });
    }

    createFlyingTraffic() {
        const carGeo = new THREE.BoxGeometry(1.5, 0.4, 3.5);
        for (let i = 0; i < 45; i++) {
            const isCyan = i % 2 === 0;
            const carMat = new THREE.MeshBasicMaterial({ color: isCyan ? 0x00f3ff : 0xff0055 });
            const car = new THREE.Mesh(carGeo, carMat);
            
            const altitude = 15 + Math.random() * 65;
            const lane = (Math.random() - 0.5) * 350;
            const dir = Math.random() > 0.5 ? 1 : -1;
            const axis = Math.random() > 0.5 ? 'x' : 'z';

            if (axis === 'x') {
                car.position.set((Math.random() - 0.5) * 400, altitude, lane);
                car.rotation.y = Math.PI / 2;
            } else {
                car.position.set(lane, altitude, (Math.random() - 0.5) * 400);
            }

            car.userData = { speed: (25 + Math.random() * 35) * dir, axis };
            this.scene.add(car);
            this.flyingCars.push(car);
        }
    }

    update(delta, elapsed) {
        this.shaderMaterials.forEach(mat => {
            mat.uniforms.uTime.value = elapsed;
        });

        this.hologramMeshes.forEach(h => {
            h.userData.ring.rotation.y += delta * 1.2;
            h.userData.ring.rotation.x = Math.sin(elapsed) * 0.3;
            h.userData.core.rotation.y -= delta * 2.0;
            h.userData.core.position.y = Math.sin(elapsed * 2.5) * 0.8;
        });

        this.flyingCars.forEach(car => {
            if (car.userData.axis === 'x') {
                car.position.x += car.userData.speed * delta;
                if (car.position.x > 220) car.position.x = -220;
                if (car.position.x < -220) car.position.x = 220;
            } else {
                car.position.z += car.userData.speed * delta;
                if (car.position.z > 220) car.position.z = -220;
                if (car.position.z < -220) car.position.z = 220;
            }
        });
    }
}