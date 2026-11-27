export class SynthwaveTrack {
    constructor(scene, trackConfig, palette) {
        this.scene = scene;
        this.config = trackConfig;
        this.palette = palette;
        this.curve = null;
        this.roadMesh = null;
        this.roadMaterial = null;
        this.railMaterials = [];
        this.cleanups = [];
        this.length = 0;
    }

    init(vertShader, fragShader) {
        const points = this.config.controlPoints.map(point => new THREE.Vector3(point[0], point[1], point[2]));
        this.curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);
        this.length = this.curve.getLength();

        this.buildRoad(vertShader, fragShader);
        this.buildRails();
        this.buildPylons();
        this.buildGates();
    }

    buildRoad(vertShader, fragShader) {
        const segments = this.config.segments;
        const halfWidth = this.config.roadWidth / 2;
        const positions = [];
        const uvs = [];
        const indices = [];
        const up = new THREE.Vector3(0, 1, 0);
        const side = new THREE.Vector3();

        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            const point = this.curve.getPointAt(t);
            const tangent = this.curve.getTangentAt(t).normalize();
            side.crossVectors(tangent, up).normalize();

            const left = point.clone().addScaledVector(side, halfWidth);
            const right = point.clone().addScaledVector(side, -halfWidth);

            positions.push(left.x, left.y, left.z);
            positions.push(right.x, right.y, right.z);
            uvs.push(0, t, 1, t);
        }

        for (let i = 0; i < segments; i++) {
            const a = i * 2;
            const b = a + 1;
            const c = a + 2;
            const d = a + 3;
            indices.push(a, b, c, b, d, c);
        }

        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geometry.setIndex(indices);
        geometry.computeVertexNormals();

        this.roadMaterial = new THREE.ShaderMaterial({
            vertexShader: vertShader,
            fragmentShader: fragShader,
            uniforms: {
                uTime: { value: 0 },
                uDistance: { value: 0 },
                uSpeed: { value: 0 },
                uColorA: { value: new THREE.Color(this.palette.grid) },
                uColorB: { value: new THREE.Color(this.palette.rail) }
            },
            side: THREE.DoubleSide
        });

        this.roadMesh = new THREE.Mesh(geometry, this.roadMaterial);
        this.roadMesh.frustumCulled = false;
        this.scene.add(this.roadMesh);

        this.cleanups.push(() => {
            this.scene.remove(this.roadMesh);
            geometry.dispose();
            this.roadMaterial.dispose();
        });
    }

    buildRails() {
        const halfWidth = this.config.roadWidth / 2 + 0.2;
        const up = new THREE.Vector3(0, 1, 0);
        const side = new THREE.Vector3();
        const steps = 240;

        const leftPoints = [];
        const rightPoints = [];

        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const point = this.curve.getPointAt(t);
            const tangent = this.curve.getTangentAt(t).normalize();
            side.crossVectors(tangent, up).normalize();

            leftPoints.push(point.clone().addScaledVector(side, halfWidth).add(new THREE.Vector3(0, 0.32, 0)));
            rightPoints.push(point.clone().addScaledVector(side, -halfWidth).add(new THREE.Vector3(0, 0.32, 0)));
        }

        [leftPoints, rightPoints].forEach((points, index) => {
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({
                color: index === 0 ? new THREE.Color(this.palette.rail) : new THREE.Color(this.palette.grid),
                transparent: true,
                opacity: 0.9
            });
            const line = new THREE.Line(geometry, material);
            this.scene.add(line);
            this.railMaterials.push(material);

            this.cleanups.push(() => {
                this.scene.remove(line);
                geometry.dispose();
                material.dispose();
            });
        });
    }

    buildPylons() {
        const halfWidth = this.config.roadWidth / 2 + 1.5;
        const up = new THREE.Vector3(0, 1, 0);
        const side = new THREE.Vector3();
        const geometry = new THREE.BoxGeometry(0.14, 4.2, 0.14);
        const materialA = new THREE.MeshBasicMaterial({ color: new THREE.Color(this.palette.grid) });
        const materialB = new THREE.MeshBasicMaterial({ color: new THREE.Color(this.palette.rail) });

        this.cleanups.push(() => {
            geometry.dispose();
            materialA.dispose();
            materialB.dispose();
        });

        for (let i = 8; i < this.config.segments; i += 22) {
            const t = i / this.config.segments;
            const point = this.curve.getPointAt(t);
            const tangent = this.curve.getTangentAt(t).normalize();
            side.crossVectors(tangent, up).normalize();

            [-1, 1].forEach(direction => {
                const pylon = new THREE.Mesh(geometry, direction > 0 ? materialA : materialB);
                pylon.position.copy(point)
                    .addScaledVector(side, halfWidth * direction)
                    .add(new THREE.Vector3(0, 2.1, 0));
                this.scene.add(pylon);
                this.cleanups.push(() => this.scene.remove(pylon));
            });
        }
    }

    buildGates() {
        const gateConfigs = [0.02, 0.5, 0.98];
        const material = new THREE.MeshBasicMaterial({
            color: new THREE.Color(this.palette.rail),
            transparent: true,
            opacity: 0.85
        });
        const geometry = new THREE.BoxGeometry(this.config.roadWidth + 3.4, 0.34, 0.34);
        this.cleanups.push(() => {
            geometry.dispose();
            material.dispose();
        });

        gateConfigs.forEach(t => {
            const point = this.curve.getPointAt(t);
            const tangent = this.curve.getTangentAt(t);
            const gate = new THREE.Mesh(geometry, material);
            gate.position.copy(point).add(new THREE.Vector3(0, 3.4, 0));
            gate.lookAt(point.clone().add(tangent));
            this.scene.add(gate);
            this.cleanups.push(() => this.scene.remove(gate));
        });
    }

    getFrame(t) {
        const clamped = Math.max(0, Math.min(1, t));
        const position = this.curve.getPointAt(clamped);
        const tangent = this.curve.getTangentAt(clamped).normalize();
        const side = new THREE.Vector3().crossVectors(tangent, new THREE.Vector3(0, 1, 0)).normalize();
        return { position, tangent, side };
    }

    getPointAt(t, lateral = 0, height = 0) {
        const frame = this.getFrame(t);
        return frame.position
            .addScaledVector(frame.side, lateral)
            .add(new THREE.Vector3(0, height, 0));
    }

    update(delta, elapsed, progress, speed) {
        if (!this.roadMaterial) return;
        this.roadMaterial.uniforms.uTime.value = elapsed;
        this.roadMaterial.uniforms.uDistance.value = progress;
        this.roadMaterial.uniforms.uSpeed.value = speed;

        this.railMaterials.forEach((material, index) => {
            material.opacity = 0.65 + Math.sin(elapsed * 4 + index * Math.PI) * 0.25;
        });
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
        this.railMaterials = [];
        this.roadMesh = null;
        this.roadMaterial = null;
    }
}
