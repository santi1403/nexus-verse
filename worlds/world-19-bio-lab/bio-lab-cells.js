// Células en división (mitosis): dos lóbulos que se separan y se reagrupan
export class BioLabCells {
    constructor(scene, config, palette, vertShader, fragShader) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.group = new THREE.Group();
        this.disposables = [];
        this.cells = [];
        this.boost = 0;
    }

    init() {
        const cfg = this.config;
        const p = this.palette;
        const membraneGeo = new THREE.SphereGeometry(cfg.radius, 20, 14);
        const nucleusGeo = new THREE.SphereGeometry(cfg.radius * 0.36, 12, 10);
        const ringGeo = new THREE.TorusGeometry(cfg.radius * 1.1, 0.06, 6, 40);
        ringGeo.rotateX(Math.PI / 2);
        const nucleusMat = new THREE.MeshBasicMaterial({
            color: p.accent, transparent: true, opacity: 0.9,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        const ringMat = new THREE.MeshBasicMaterial({
            color: p.secondary, transparent: true, opacity: 0.4,
            blending: THREE.AdditiveBlending, depthWrite: false
        });
        this.disposables.push(membraneGeo, nucleusGeo, ringGeo, nucleusMat, ringMat);

        for (let i = 0; i < cfg.count; i++) {
            const cell = new THREE.Group();
            const membraneMat = new THREE.ShaderMaterial({
                uniforms: {
                    uTime: { value: 0 },
                    uPhase: { value: i * 0.7 },
                    uColorA: { value: new THREE.Color(p.primary) },
                    uColorB: { value: new THREE.Color(p.secondary) }
                },
                vertexShader: this.vertShader,
                fragmentShader: this.fragShader,
                transparent: true,
                depthWrite: false,
                side: THREE.DoubleSide
            });
            this.disposables.push(membraneMat);

            const lobeA = new THREE.Mesh(membraneGeo, membraneMat);
            const lobeB = new THREE.Mesh(membraneGeo, membraneMat);
            const nucleusA = new THREE.Mesh(nucleusGeo, nucleusMat);
            const nucleusB = new THREE.Mesh(nucleusGeo, nucleusMat);
            const ring = new THREE.Mesh(ringGeo, ringMat);
            cell.add(lobeA, lobeB, nucleusA, nucleusB, ring);

            const a = (i / cfg.count) * Math.PI * 2;
            cell.position.set(
                Math.cos(a) * cfg.orbit,
                Math.sin(a * 1.7) * 7,
                Math.sin(a) * cfg.orbit
            );
            cell.userData = { phase: (i / cfg.count), material: membraneMat, ring };
            this.cells.push(cell);
            this.group.add(cell);
        }

        this.scene.add(this.group);
    }

    // Space provoca un pulso temporal que acelera la división
    triggerDivision() {
        this.boost = 2.4;
    }

    update(delta, elapsed) {
        const cfg = this.config;
        this.boost = Math.max(0, this.boost - delta);
        const speed = cfg.divisionSpeed * (this.boost > 0 ? 3.2 : 1);

        for (let i = 0; i < this.cells.length; i++) {
            const cell = this.cells[i];
            const data = cell.userData;
            const t = (elapsed * speed + data.phase) % 1;
            const split = Math.max(0, Math.sin(t * Math.PI * 2)) * cfg.radius * 1.05;

            data.material.uniforms.uTime.value = elapsed;
            cell.children[0].position.x = -split;
            cell.children[1].position.x = split;
            cell.children[2].position.x = -split;
            cell.children[3].position.x = split;
            const scale = 1 - (split / cfg.radius) * 0.18;
            cell.children[0].scale.setScalar(scale);
            cell.children[1].scale.setScalar(scale);
            cell.children[2].scale.setScalar(1 + split * 0.08);
            cell.children[3].scale.setScalar(1 + split * 0.08);

            data.ring.scale.setScalar(1 + split * 0.32);
            data.ring.material.opacity = 0.12 + (split / cfg.radius) * 0.4;
            cell.rotation.y += delta * (0.07 + i * 0.006);
        }
    }

    dispose() {
        this.scene.remove(this.group);
        this.cells = [];
        this.disposables.forEach(d => d.dispose());
        this.disposables = [];
    }
}
