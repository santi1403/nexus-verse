export class HackingNodes {
    constructor(scene, config, vertShader, fragShader) {
        this.scene = scene;
        this.config = config;
        this.vertShader = vertShader;
        this.fragShader = fragShader;

        this.group = new THREE.Group();
        this.nodes = [];
        this.core = null;
        this.coreMaterial = null;
        this.coreGroup = null;
        this.cleanups = [];
    }

    init() {
        this.buildCore();
        this.buildNodes();
        this.scene.add(this.group);
    }

    createShaderMaterial(color) {
        return new THREE.ShaderMaterial({
            vertexShader: this.vertShader,
            fragmentShader: this.fragShader,
            uniforms: {
                uTime: { value: 0 },
                uAlert: { value: 0 },
                uColor: { value: new THREE.Color(color) }
            }
        });
    }

    buildCore() {
        const coreGroup = new THREE.Group();
        const geometry = new THREE.IcosahedronGeometry(2.6, 1);
        this.coreMaterial = this.createShaderMaterial('#00f3ff');

        const core = new THREE.Mesh(geometry, this.coreMaterial);
        coreGroup.add(core);

        const cageGeometry = new THREE.IcosahedronGeometry(3.9, 0);
        const cageMaterial = new THREE.MeshBasicMaterial({
            color: 0x00f3ff,
            wireframe: true,
            transparent: true,
            opacity: 0.22
        });
        const cage = new THREE.Mesh(cageGeometry, cageMaterial);
        coreGroup.add(cage);

        const light = new THREE.PointLight(0x00f3ff, 3.2, 70, 2);
        coreGroup.add(light);

        this.group.add(coreGroup);
        this.coreGroup = coreGroup;
        this.core = {
            id: 'CORE-00',
            name: 'NÚCLEO NEXUS',
            type: 'CORE',
            color: '#00f3ff',
            risk: 0,
            integrity: 100,
            alert: 0,
            group: coreGroup,
            material: this.coreMaterial
        };

        this.cleanups.push(() => {
            geometry.dispose();
            cageGeometry.dispose();
            cageMaterial.dispose();
            this.coreMaterial.dispose();
        });
    }

    buildNodes() {
        const network = this.config.network;
        const types = this.config.nodeTypes;
        const prefixNames = ['NEXUS', 'ORION', 'VANTA', 'HELIX', 'QUASAR', 'ECHO', 'ONYX', 'CIPHER', 'AXIOM', 'ZERO'];

        const bodyGeometry = new THREE.IcosahedronGeometry(0.82, 0);
        const ringGeometry = new THREE.TorusGeometry(1.24, 0.02, 6, 32);
        this.cleanups.push(() => {
            bodyGeometry.dispose();
            ringGeometry.dispose();
        });

        const goldenAngle = Math.PI * (3 - Math.sqrt(5));

        for (let i = 0; i < network.nodeCount; i++) {
            const type = types[i % types.length];
            const y = 1 - (i / Math.max(1, network.nodeCount - 1)) * 2;
            const horizontal = Math.sqrt(Math.max(0, 1 - y * y));
            const theta = i * goldenAngle;

            const distance = network.radiusMin + Math.random() * (network.radiusMax - network.radiusMin);
            const position = new THREE.Vector3(
                Math.cos(theta) * horizontal,
                y * 0.82,
                Math.sin(theta) * horizontal
            ).multiplyScalar(distance);

            const group = new THREE.Group();
            group.position.copy(position);

            const material = this.createShaderMaterial(type.color);
            const body = new THREE.Mesh(bodyGeometry, material);
            group.add(body);

            const ringMaterial = new THREE.MeshBasicMaterial({
                color: new THREE.Color(type.color),
                transparent: true,
                opacity: 0.65
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
            group.add(ring);

            const shellGeometry = new THREE.OctahedronGeometry(1.55, 0);
            const shellMaterial = new THREE.MeshBasicMaterial({
                color: new THREE.Color(type.color),
                wireframe: true,
                transparent: true,
                opacity: 0.16
            });
            const shell = new THREE.Mesh(shellGeometry, shellMaterial);
            group.add(shell);

            this.group.add(group);

            const id = 'NODE-' + String(i + 1).padStart(2, '0');
            const prefix = prefixNames[i % prefixNames.length];

            this.nodes.push({
                id,
                name: prefix + '-' + String(i + 1).padStart(2, '0'),
                type: type.label,
                color: type.color,
                risk: type.risk,
                integrity: 100,
                alert: 0,
                spin: (Math.random() - 0.5) * 1.4,
                group,
                material,
                ring,
                ringMaterial
            });

            this.cleanups.push(() => {
                material.dispose();
                ringMaterial.dispose();
                shellGeometry.dispose();
                shellMaterial.dispose();
            });
        }
    }

    update(delta, elapsed) {
        if (this.coreGroup) {
            this.coreGroup.rotation.y += delta * 0.18;
            this.coreGroup.rotation.x += delta * 0.06;
        }

        if (this.coreMaterial) {
            this.coreMaterial.uniforms.uTime.value = elapsed;
            this.coreMaterial.uniforms.uAlert.value = this.core.alert;
        }

        if (this.core) {
            this.core.alert = Math.max(0, this.core.alert - delta * 0.4);
        }

        this.nodes.forEach(node => {
            node.group.rotation.y += delta * node.spin;
            node.ring.rotation.z += delta * (0.8 + node.ring.rotation.x * 0.2);

            node.material.uniforms.uTime.value = elapsed;
            node.material.uniforms.uAlert.value = node.alert;
            node.ringMaterial.opacity = 0.45 + node.alert * 0.35;

            if (node.alert > 0.01) {
                node.alert = Math.max(0, node.alert - delta * 0.28);
                node.integrity = Math.max(0, node.integrity - delta * 4.5);
            } else if (node.integrity < 100) {
                node.integrity = Math.min(100, node.integrity + delta * 1.8);
            }
        });
    }

    scanRandom() {
        if (this.nodes.length === 0) return null;
        const index = Math.floor(Math.random() * this.nodes.length);
        const node = this.nodes[index];
        node.alert = 0.85;
        return node;
    }

    breachRandom(count = 3) {
        const breached = [];
        for (let i = 0; i < count; i++) {
            const node = this.nodes[Math.floor(Math.random() * this.nodes.length)];
            if (!node) continue;
            node.alert = 1;
            node.integrity = Math.max(0, node.integrity - 18 - Math.random() * 22);
            breached.push(node);
        }
        if (this.core) this.core.alert = 0.7;
        return breached;
    }

    getNodes() {
        return this.nodes;
    }

    getCore() {
        return this.core;
    }

    getStats() {
        if (this.nodes.length === 0) {
            return { total: 0, compromised: 0, integrity: 100 };
        }
        const totalIntegrity = this.nodes.reduce((sum, node) => sum + node.integrity, 0);
        const compromised = this.nodes.filter(node => node.alert > 0.05 || node.integrity < 90).length;
        return {
            total: this.nodes.length,
            compromised,
            integrity: totalIntegrity / this.nodes.length
        };
    }

    dispose() {
        this.scene.remove(this.group);
        this.group.traverse(node => {
            node.geometry?.dispose();
            if (Array.isArray(node.material)) {
                node.material.forEach(material => material.dispose());
            } else {
                node.material?.dispose();
            }
        });
        this.cleanups.forEach(fn => {
            try { fn(); } catch (error) { /* noop */ }
        });
        this.cleanups = [];
        this.nodes = [];
        this.core = null;
    }
}
