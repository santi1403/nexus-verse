export class SatelliteGlobe {
    constructor(scene, config) {
        this.scene = scene;
        this.config = config;
        this.radius = config.radius;
        this.group = new THREE.Group();
        this.atmosphereMaterial = null;
        this.stationMarkers = [];
        this.stations = [];
        this.cleanups = [];
    }

    init(vertShader, fragShader, groundStations) {
        const radius = this.radius;

        // Núcleo planetario
        const coreGeometry = new THREE.SphereGeometry(radius * 0.995, 48, 32);
        const coreMaterial = new THREE.MeshStandardMaterial({
            color: new THREE.Color(this.config.coreColor),
            metalness: 0.55,
            roughness: 0.45,
            emissive: new THREE.Color(this.config.atmosphereColor),
            emissiveIntensity: 0.12
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        this.group.add(core);
        this.cleanups.push(() => {
            coreGeometry.dispose();
            coreMaterial.dispose();
        });

        // Malla de coordenadas
        const gridGeometry = new THREE.SphereGeometry(radius * 1.003, 32, 20);
        const gridMaterial = new THREE.MeshBasicMaterial({
            color: new THREE.Color(this.config.gridColor),
            wireframe: true,
            transparent: true,
            opacity: 0.16
        });
        const grid = new THREE.Mesh(gridGeometry, gridMaterial);
        this.group.add(grid);
        this.cleanups.push(() => {
            gridGeometry.dispose();
            gridMaterial.dispose();
        });

        // Halo atmosférico con Fresnel
        const atmosphereGeometry = new THREE.SphereGeometry(radius * 1.16, 48, 32);
        this.atmosphereMaterial = new THREE.ShaderMaterial({
            vertexShader: vertShader,
            fragmentShader: fragShader,
            uniforms: {
                uColor: { value: new THREE.Color(this.config.atmosphereColor) },
                uTime: { value: 0 },
                uIntensity: { value: 1.0 }
            },
            transparent: true,
            depthWrite: false,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending
        });
        const atmosphere = new THREE.Mesh(atmosphereGeometry, this.atmosphereMaterial);
        this.group.add(atmosphere);
        this.cleanups.push(() => {
            atmosphereGeometry.dispose();
            this.atmosphereMaterial.dispose();
        });

        // Anillo ecuatorial orbital
        const ringGeometry = new THREE.TorusGeometry(radius * 1.22, 0.035, 8, 128);
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: new THREE.Color(this.config.equatorColor),
            transparent: true,
            opacity: 0.5
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2;
        this.group.add(ring);
        this.cleanups.push(() => {
            ringGeometry.dispose();
            ringMaterial.dispose();
        });

        // Estaciones terrestres sobre la superficie
        const markerGeometry = new THREE.OctahedronGeometry(0.16, 0);
        const markerMaterial = new THREE.MeshBasicMaterial({ color: 0xff2244 });
        const beamMaterial = new THREE.LineBasicMaterial({ color: 0xff2244, transparent: true, opacity: 0.35 });
        this.cleanups.push(() => {
            markerGeometry.dispose();
            markerMaterial.dispose();
            beamMaterial.dispose();
        });

        (groundStations || []).forEach(station => {
            const position = this.latLonToVector3(station.lat, station.lon, radius * 1.01);

            const marker = new THREE.Mesh(markerGeometry, markerMaterial);
            marker.position.copy(position);
            this.group.add(marker);
            this.stationMarkers.push(marker);

            const beamGeometry = new THREE.BufferGeometry().setFromPoints([
                position.clone(),
                position.clone().multiplyScalar(1.09)
            ]);
            const beam = new THREE.Line(beamGeometry, beamMaterial);
            this.group.add(beam);
            this.cleanups.push(() => beamGeometry.dispose());

            this.stations.push({
                id: station.id,
                name: station.name,
                lat: station.lat,
                lon: station.lon,
                position: position.clone()
            });
        });

        // Rejilla de estrellas de fondo
        const starCount = 1800;
        const starGeometry = new THREE.BufferGeometry();
        const starPositions = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;
            const r = 90 + Math.random() * 130;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            starPositions[i3] = r * Math.sin(phi) * Math.cos(theta);
            starPositions[i3 + 1] = r * Math.cos(phi);
            starPositions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        }
        starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        const starMaterial = new THREE.PointsMaterial({
            color: 0x9cc7ff,
            size: 0.55,
            transparent: true,
            opacity: 0.8,
            depthWrite: false
        });
        const stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(stars);
        this.cleanups.push(() => {
            this.scene.remove(stars);
            starGeometry.dispose();
            starMaterial.dispose();
        });

        this.scene.add(this.group);
        this.cleanups.push(() => this.scene.remove(this.group));
    }

    latLonToVector3(lat, lon, radius) {
        const phi = (90 - lat) * Math.PI / 180;
        const theta = (lon + 180) * Math.PI / 180;
        return new THREE.Vector3(
            -radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.sin(theta)
        );
    }

    getStations() {
        return this.stations;
    }

    update(delta, elapsed) {
        if (this.atmosphereMaterial) {
            this.atmosphereMaterial.uniforms.uTime.value = elapsed;
        }
        this.stationMarkers.forEach((marker, index) => {
            const pulse = 1 + Math.sin(elapsed * 3 + index) * 0.35;
            marker.scale.setScalar(pulse);
        });
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
        this.stationMarkers = [];
        this.stations = [];
    }
}
