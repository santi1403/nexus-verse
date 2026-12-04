export class HackingNodes {
    constructor(scene) {
        this.scene = scene;
        this.nodesGroup = null;
        this.cleanups = [];
    }

    async init(vertShader, fragShader) {
        this.nodesGroup = new THREE.Group();
        const count = 12;

        const nodeGeo = new THREE.IcosahedronGeometry(1.2, 0);
        const nodeMat = new THREE.ShaderMaterial({
            vertexShader: vertShader,
            fragmentShader: fragShader,
            uniforms: {
                uTime: { value: 0 }
            },
            wireframe: true,
            transparent: true
        });

        for (let i = 0; i < count; i++) {
            const mesh = new THREE.Mesh(nodeGeo, nodeMat);
            const angle = (i / count) * Math.PI * 2;
            const radius = 8.0;

            mesh.position.set(
                Math.cos(angle) * radius,
                (Math.random() - 0.5) * 6,
                Math.sin(angle) * radius
            );

            this.nodesGroup.add(mesh);
        }

        this.scene.add(this.nodesGroup);

        this.cleanups.push(() => {
            this.scene.remove(this.nodesGroup);
            nodeGeo.dispose();
            nodeMat.dispose();
        });
    }

    update(delta, elapsed) {
        if (this.nodesGroup) {
            this.nodesGroup.rotation.y += delta * 0.1;
            this.nodesGroup.children.forEach((child, idx) => {
                child.rotation.x += delta * (idx % 2 === 0 ? 0.2 : -0.2);
            });
        }
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}