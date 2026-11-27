export class SatelliteConstellation {
    constructor(scene, globeRadius, config) {
        this.scene = scene;
        this.globeRadius = globeRadius;
        this.config = config;
        this.satellites = [];
        this.positions = [];
        this.sharedGeometries = [];
        this.sharedMaterials = [];
        this.group = new THREE.Group();
    }

    init() {
        const bodyGeometry = new THREE.IcosahedronGeometry(this.config.size, 0);
        const panelGeometry = new THREE.BoxGeometry(this.config.size * 3.4, 0.018, this.config.size * 1.35);
        const relayGeometry = new THREE.TorusGeometry(this.config.size * 1.8, 0.018, 6, 24);

        this.sharedGeometries.push(bodyGeometry, panelGeometry, relayGeometry);

        const types = [
            { type: 'RELAY', color: 0x00f3ff },
            { type: 'OBS', color: 0xff2d95 },
            { type: 'COM', color: 0x00ff66 }
        ];

        const materials = types.map(item => {
            const material = new THREE.MeshStandardMaterial({
                color: 0x081426,
                metalness: 0.85,
                roughness: 0.25,
                emissive: new THREE.Color(item.color),
                emissiveIntensity: 0.85
            });
            this.sharedMaterials.push(material);
            return material;
        });

        for (let i = 0; i < this.config.count; i++) {
            const typeIndex = i % types.length;
            const type = types[typeIndex];

            const group = new THREE.Group();

            const body = new THREE.Mesh(bodyGeometry, materials[typeIndex]);
            body.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
            group.add(body);

            const panelLeft = new THREE.Mesh(panelGeometry, materials[typeIndex]);
            panelLeft.position.x = -this.config.size * 2.0;
            group.add(panelLeft);

            const panelRight = new THREE.Mesh(panelGeometry, materials[typeIndex]);
            panelRight.position.x = this.config.size * 2.0;
            group.add(panelRight);

            if (typeIndex === 0) {
                const relay = new THREE.Mesh(relayGeometry, materials[typeIndex]);
                relay.rotation.x = Math.PI / 2;
                relay.scale.setScalar(1.5);
                group.add(relay);
            }

            this.group.add(group);

            const orbitRadius = this.globeRadius + this.config.minAltitude
                + Math.random() * (this.config.maxAltitude - this.config.minAltitude);

            this.satellites.push({
                id: 'SAT-' + String(i + 1).padStart(2, '0'),
                type: type.type,
                group,
                orbitRadius,
                inclination: 0.25 + Math.random() * 2.55,
                node: Math.random() * Math.PI * 2,
                phase: Math.random() * Math.PI * 2,
                speed: this.config.minSpeed + Math.random() * (this.config.maxSpeed - this.config.minSpeed),
                spin: (Math.random() - 0.5) * 1.6
            });

            this.positions.push(group.position);
        }

        this.scene.add(this.group);
    }

    update(delta, elapsed) {
        const tiltAxis = new THREE.Vector3(1, 0, 0);
        const nodeAxis = new THREE.Vector3(0, 1, 0);

        this.satellites.forEach(satellite => {
            const angle = satellite.phase + elapsed * satellite.speed;
            const vector = new THREE.Vector3(
                Math.cos(angle) * satellite.orbitRadius,
                0,
                Math.sin(angle) * satellite.orbitRadius
            );

            vector.applyAxisAngle(tiltAxis, satellite.inclination);
            vector.applyAxisAngle(nodeAxis, satellite.node);

            satellite.group.position.copy(vector);
            satellite.group.rotation.y += delta * satellite.spin;
            satellite.group.rotation.z = Math.sin(elapsed * 1.2 + satellite.phase) * 0.25;
        });
    }

    getPositions() {
        return this.positions;
    }

    getSatellites() {
        return this.satellites;
    }

    getNearest(target) {
        let nearest = null;
        let minDistanceSq = Infinity;

        this.satellites.forEach(satellite => {
            const distanceSq = satellite.group.position.distanceToSquared(target);
            if (distanceSq < minDistanceSq) {
                minDistanceSq = distanceSq;
                nearest = satellite;
            }
        });

        return nearest ? { satellite: nearest, distance: Math.sqrt(minDistanceSq) } : null;
    }

    getAltitudeKm(satellite) {
        return Math.round((satellite.orbitRadius - this.globeRadius) * 380);
    }

    dispose() {
        this.scene.remove(this.group);
        this.sharedGeometries.forEach(geometry => geometry.dispose());
        this.sharedMaterials.forEach(material => material.dispose());
        this.sharedGeometries = [];
        this.sharedMaterials = [];
        this.satellites = [];
        this.positions = [];
    }
}
