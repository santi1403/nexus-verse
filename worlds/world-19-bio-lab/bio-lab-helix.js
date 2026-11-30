// Doble hélice de ADN: dos hebras tubulares y peldaños procedurales
export class BioLabHelix {
    constructor(scene, config, palette, vertShader, fragShader) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.group = new THREE.Group();
        this.disposables = [];
        this.materials = [];
    }

    // Genera los puntos de una hebra con desplazamiento de fase (0 o PI)
    strandPoints(phase) {
        const cfg = this.config;
        const points = [];
        const samples = 90;
        for (let i = 0; i <= samples; i++) {
            const t = i / samples;
            const a = t * cfg.turns * Math.PI * 2 + phase;
            points.push(new THREE.Vector3(
                Math.cos(a) * cfg.radius,
                (t - 0.5) * cfg.height,
                Math.sin(a) * cfg.radius
            ));
        }
        return points;
    }

    makeMaterial(colorA, colorB, phase) {
        const mat = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uPhase: { value: phase },
                uColorA: { value: new THREE.Color(colorA) },
                uColorB: { value: new THREE.Color(colorB) }
            },
            vertexShader: this.vertShader,
            fragmentShader: this.fragShader,
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        this.materials.push(mat);
        return mat;
    }

    init() {
        const cfg = this.config;
        const p = this.palette;

        const curveA = new THREE.CatmullRomCurve3(this.strandPoints(0));
        const curveB = new THREE.CatmullRomCurve3(this.strandPoints(Math.PI));
        const tubeGeo = new THREE.TubeGeometry(curveA, 128, cfg.tubeRadius, 8, false);
        const tubeGeoB = new THREE.TubeGeometry(curveB, 128, cfg.tubeRadius, 8, false);
        this.disposables.push(tubeGeo, tubeGeoB);

        this.group.add(new THREE.Mesh(tubeGeo, this.makeMaterial(p.primary, p.secondary, 0)));
        this.group.add(new THREE.Mesh(tubeGeoB, this.makeMaterial(p.secondary, p.primary, 1.6)));

        // Peldaños: pequeños cilindros orientados entre las dos hebras
        const rungGeo = new THREE.CylinderGeometry(0.11, 0.11, cfg.radius * 2, 6);
        const rungMat = new THREE.MeshBasicMaterial({
            color: p.accent,
            transparent: true,
            opacity: 0.75,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        this.disposables.push(rungGeo, rungMat);
        this.rungMaterial = rungMat;

        const up = new THREE.Vector3(0, 1, 0);
        for (let i = 0; i < cfg.rungs; i++) {
            const t = (i + 0.5) / cfg.rungs;
            const a = t * cfg.turns * Math.PI * 2;
            const start = new THREE.Vector3(Math.cos(a) * cfg.radius, (t - 0.5) * cfg.height, Math.sin(a) * cfg.radius);
            const end = new THREE.Vector3(-start.x, start.y, -start.z);
            const dir = new THREE.Vector3().subVectors(end, start).normalize();
            const rung = new THREE.Mesh(rungGeo, rungMat);
            rung.position.copy(start).add(end).multiplyScalar(0.5);
            rung.quaternion.setFromUnitVectors(up, dir);
            rung.userData.phase = i * 0.45;
            this.group.add(rung);
        }

        this.scene.add(this.group);
    }

    update(delta, elapsed) {
        this.materials.forEach(mat => { mat.uniforms.uTime.value = elapsed; });
        this.group.rotation.y += delta * 0.11;
        this.group.scale.y = 1 + Math.sin(elapsed * 0.9) * 0.025;
        if (this.rungMaterial) this.rungMaterial.opacity = 0.55 + Math.sin(elapsed * 2.2) * 0.2;
    }

    dispose() {
        this.scene.remove(this.group);
        this.materials = [];
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
    }
}
