// Cinta de tiempo: curva cerrada con nodos y pulsos que recorren la línea
export class TimeLabRibbon {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.group = new THREE.Group();
        this.nodes = [];
        this.pulses = [];
        this.disposables = [];
    }

    init() {
        const c = this.config;
        const points = [];
        for (let i = 0; i < 64; i++) {
            const t = (i / 64) * Math.PI * 2;
            points.push(new THREE.Vector3(
                Math.cos(t) * c.radius,
                Math.sin(t * 2) * 6,
                Math.sin(t) * c.radius
            ));
        }
        this.curve = new THREE.CatmullRomCurve3(points, true);

        const tubeGeo = new THREE.TubeGeometry(this.curve, 240, c.thickness, 6, true);
        const tubeMat = new THREE.MeshBasicMaterial({
            color: this.palette.primary,
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.group.add(new THREE.Mesh(tubeGeo, tubeMat));

        const nodeGeo = new THREE.IcosahedronGeometry(c.nodeSize, 0);
        const nodeMat = new THREE.MeshStandardMaterial({
            color: this.palette.accent,
            emissive: this.palette.primary,
            emissiveIntensity: 0.8,
            flatShading: true
        });
        for (let i = 0; i < c.nodes; i++) {
            const t = i / c.nodes;
            const node = new THREE.Mesh(nodeGeo, nodeMat);
            node.position.copy(this.curve.getPointAt(t));
            node.userData = { phase: i * 0.7, baseScale: 1 };
            this.nodes.push(node);
            this.group.add(node);
        }

        const pulseGeo = new THREE.SphereGeometry(0.7, 8, 8);
        const pulseMat = new THREE.MeshBasicMaterial({ color: this.palette.secondary });
        for (let i = 0; i < 3; i++) {
            const pulse = new THREE.Mesh(pulseGeo, pulseMat);
            pulse.userData = { t: i / 3, speed: 0.09 + i * 0.02 };
            this.pulses.push(pulse);
            this.group.add(pulse);
        }

        this.disposables.push(tubeGeo, tubeMat, nodeGeo, nodeMat, pulseGeo, pulseMat);
        this.scene.add(this.group);
    }

    update(delta, elapsed, direction) {
        const dir = direction || 1;
        this.nodes.forEach(node => {
            node.rotation.x += delta * 0.6;
            node.rotation.y += delta * 0.4;
            const s = 1 + Math.sin(elapsed * 2 + node.userData.phase) * 0.15;
            node.scale.setScalar(s);
        });
        this.pulses.forEach(pulse => {
            const dt = delta * pulse.userData.speed * this.config.pulseSpeed * dir;
            pulse.userData.t = ((pulse.userData.t + dt) % 1 + 1) % 1;
            pulse.position.copy(this.curve.getPointAt(pulse.userData.t));
        });
    }

    dispose() {
        this.scene.remove(this.group);
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
        this.nodes = [];
        this.pulses = [];
    }
}
