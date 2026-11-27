export class SatelliteLinks {
    constructor(scene, config) {
        this.scene = scene;
        this.config = config;
        this.geometry = null;
        this.material = null;
        this.lines = null;
        this.positions = null;
        this.activeLinks = 0;
        this.timer = 0;
        this.maxLinks = config.maxLinks || 220;
    }

    init() {
        this.positions = new Float32Array(this.maxLinks * 2 * 3);

        this.geometry = new THREE.BufferGeometry();
        const attribute = new THREE.BufferAttribute(this.positions, 3);
        attribute.setUsage(THREE.DynamicDrawUsage);
        this.geometry.setAttribute('position', attribute);
        this.geometry.setDrawRange(0, 0);

        this.material = new THREE.LineBasicMaterial({
            color: 0x39c6ff,
            transparent: true,
            opacity: 0.45,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.lines = new THREE.LineSegments(this.geometry, this.material);
        this.lines.frustumCulled = false;
        this.scene.add(this.lines);
    }

    update(delta, satellitePositions, stationPositions, elapsed) {
        this.timer += delta;
        if (this.timer < this.config.updateInterval) return;
        this.timer = 0;

        let linkCount = 0;
        const maxDistanceSq = this.config.maxDistance * this.config.maxDistance;
        const maxGroundSq = this.config.maxGroundDistance * this.config.maxGroundDistance;
        const positions = this.positions;

        const addLink = (a, b) => {
            if (linkCount >= this.maxLinks) return;
            const offset = linkCount * 6;
            positions[offset] = a.x;
            positions[offset + 1] = a.y;
            positions[offset + 2] = a.z;
            positions[offset + 3] = b.x;
            positions[offset + 4] = b.y;
            positions[offset + 5] = b.z;
            linkCount++;
        };

        // Enlaces satélite <-> satélite
        outer:
        for (let i = 0; i < satellitePositions.length; i++) {
            const a = satellitePositions[i];
            for (let j = i + 1; j < satellitePositions.length; j++) {
                const b = satellitePositions[j];
                if (a.distanceToSquared(b) < maxDistanceSq) {
                    addLink(a, b);
                    if (linkCount >= this.maxLinks) break outer;
                }
            }
        }

        // Enlaces estación terrestre <-> satélite
        for (let s = 0; s < stationPositions.length; s++) {
            const station = stationPositions[s];
            for (let i = 0; i < satellitePositions.length; i++) {
                if (satellitePositions[i].distanceToSquared(station) < maxGroundSq) {
                    addLink(station, satellitePositions[i]);
                    if (linkCount >= this.maxLinks) break;
                }
            }
            if (linkCount >= this.maxLinks) break;
        }

        this.activeLinks = linkCount;
        this.geometry.setDrawRange(0, linkCount * 2);
        this.geometry.attributes.position.needsUpdate = true;

        if (this.material) {
            this.material.opacity = 0.32 + Math.sin(elapsed * 2.2) * 0.12;
        }
    }

    getActiveLinks() {
        return this.activeLinks;
    }

    dispose() {
        if (this.lines) {
            this.scene.remove(this.lines);
            this.geometry.dispose();
            this.material.dispose();
            this.lines = null;
            this.geometry = null;
            this.material = null;
        }
    }
}
