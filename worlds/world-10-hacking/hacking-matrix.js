export class HackingMatrix {
    constructor(scene, nodes, config) {
        this.scene = scene;
        this.nodes = nodes;
        this.config = config;

        this.links = [];
        this.linkLines = null;
        this.linkMaterial = null;
        this.packets = null;
        this.packetData = [];
        this.packetGeometry = null;
        this.packetMaterial = null;
        this.rain = null;
        this.rainSpeeds = null;
        this.rainGeometry = null;
        this.rainMaterial = null;
        this.tempA = new THREE.Vector3();
        this.tempB = new THREE.Vector3();
    }

    init() {
        this.buildLinks();
        this.buildPackets();
        this.buildRain();
    }

    buildLinks() {
        const nodeList = this.nodes.getNodes();
        const core = this.nodes.getCore();
        const maxDistance = this.config.network.linkDistance;
        const maxDistanceSq = maxDistance * maxDistance;

        for (let i = 0; i < nodeList.length; i++) {
            const a = nodeList[i];

            for (let j = i + 1; j < nodeList.length; j++) {
                const b = nodeList[j];
                if (a.group.position.distanceToSquared(b.group.position) <= maxDistanceSq) {
                    this.links.push({
                        a: a.group.position,
                        b: b.group.position,
                        colorA: new THREE.Color(a.color),
                        colorB: new THREE.Color(b.color)
                    });
                }
            }

            if (core) {
                this.links.push({
                    a: core.group.position,
                    b: a.group.position,
                    colorA: new THREE.Color('#00f3ff'),
                    colorB: new THREE.Color(a.color)
                });
            }
        }

        const positions = new Float32Array(this.links.length * 2 * 3);
        const colors = new Float32Array(this.links.length * 2 * 3);

        this.links.forEach((link, index) => {
            const offset = index * 6;

            positions[offset] = link.a.x;
            positions[offset + 1] = link.a.y;
            positions[offset + 2] = link.a.z;
            positions[offset + 3] = link.b.x;
            positions[offset + 4] = link.b.y;
            positions[offset + 5] = link.b.z;

            colors[offset] = link.colorA.r * 0.5;
            colors[offset + 1] = link.colorA.g * 0.5;
            colors[offset + 2] = link.colorA.b * 0.5;
            colors[offset + 3] = link.colorB.r * 0.5;
            colors[offset + 4] = link.colorB.g * 0.5;
            colors[offset + 5] = link.colorB.b * 0.5;
        });

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        this.linkMaterial = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.28,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.linkLines = new THREE.LineSegments(geometry, this.linkMaterial);
        this.scene.add(this.linkLines);
    }

    buildPackets() {
        const count = this.config.network.packetCount;
        const positions = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            this.packetData.push({
                linkIndex: Math.floor(Math.random() * Math.max(1, this.links.length)),
                t: Math.random(),
                speed: 0.18 + Math.random() * 0.42
            });
        }

        this.packetGeometry = new THREE.BufferGeometry();
        this.packetGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        this.packetMaterial = new THREE.PointsMaterial({
            color: 0xaefcff,
            size: 0.5,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.packets = new THREE.Points(this.packetGeometry, this.packetMaterial);
        this.packets.frustumCulled = false;
        this.scene.add(this.packets);
    }

    buildRain() {
        const count = this.config.network.rainCount;
        const positions = new Float32Array(count * 3);
        this.rainSpeeds = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            const radius = 10 + Math.random() * 30;
            const angle = Math.random() * Math.PI * 2;

            positions[i3] = Math.cos(angle) * radius;
            positions[i3 + 1] = -34 + Math.random() * 68;
            positions[i3 + 2] = Math.sin(angle) * radius;
            this.rainSpeeds[i] = 3 + Math.random() * 12;
        }

        this.rainGeometry = new THREE.BufferGeometry();
        this.rainGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        this.rainMaterial = new THREE.PointsMaterial({
            color: 0x00ff88,
            size: 0.16,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.rain = new THREE.Points(this.rainGeometry, this.rainMaterial);
        this.scene.add(this.rain);
    }

    update(delta, elapsed) {
        if (this.linkMaterial) {
            this.linkMaterial.opacity = 0.2 + Math.sin(elapsed * 1.6) * 0.08;
        }

        if (this.packets && this.links.length > 0) {
            const positions = this.packetGeometry.attributes.position.array;

            this.packetData.forEach((packet, index) => {
                packet.t += packet.speed * delta;

                if (packet.t > 1) {
                    packet.t = 0;
                    packet.linkIndex = Math.floor(Math.random() * this.links.length);
                    packet.speed = 0.18 + Math.random() * 0.42;
                }

                const link = this.links[packet.linkIndex % this.links.length];
                const i3 = index * 3;

                this.tempA.copy(link.a).lerp(link.b, packet.t);
                positions[i3] = this.tempA.x;
                positions[i3 + 1] = this.tempA.y;
                positions[i3 + 2] = this.tempA.z;
            });

            this.packetGeometry.attributes.position.needsUpdate = true;
        }

        if (this.rain) {
            const positions = this.rainGeometry.attributes.position.array;

            for (let i = 0; i < this.rainSpeeds.length; i++) {
                const i3 = i * 3;
                positions[i3 + 1] -= this.rainSpeeds[i] * delta;

                if (positions[i3 + 1] < -34) {
                    const radius = 10 + Math.random() * 30;
                    const angle = Math.random() * Math.PI * 2;
                    positions[i3] = Math.cos(angle) * radius;
                    positions[i3 + 1] = 34;
                    positions[i3 + 2] = Math.sin(angle) * radius;
                }
            }

            this.rainGeometry.attributes.position.needsUpdate = true;
            this.rain.rotation.y = elapsed * 0.03;
        }
    }

    getLinkCount() {
        return this.links.length;
    }

    dispose() {
        if (this.linkLines) {
            this.scene.remove(this.linkLines);
            this.linkLines.geometry.dispose();
            this.linkMaterial.dispose();
            this.linkLines = null;
        }
        if (this.packets) {
            this.scene.remove(this.packets);
            this.packetGeometry.dispose();
            this.packetMaterial.dispose();
            this.packets = null;
        }
        if (this.rain) {
            this.scene.remove(this.rain);
            this.rainGeometry.dispose();
            this.rainMaterial.dispose();
            this.rain = null;
        }
        this.links = [];
        this.packetData = [];
    }
}
