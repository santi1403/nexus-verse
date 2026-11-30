// Criaturas bioluminiscentes que nadan en órbitas ondulantes
export class AbyssCreatures {
    constructor(scene, config, palette) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.group = new THREE.Group();
        this.disposables = [];
        this.creatures = [];
    }

    init() {
        const c = this.config;
        const p = this.palette;

        // Cuerpo cónico alineado con el eje de nado, aleta caudal y ojos.
        const bodyGeo = new THREE.ConeGeometry(0.8, 3.0, 7);
        bodyGeo.rotateX(Math.PI / 2);
        const tailGeo = new THREE.ConeGeometry(0.9, 1.8, 3);
        const eyeGeo = new THREE.SphereGeometry(0.16, 8, 6);
        this.bodyMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(p.secondary), roughness: 0.5, metalness: 0.1,
            emissive: new THREE.Color(p.primary), emissiveIntensity: 0.45
        });
        const finMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color(p.primary), roughness: 0.6, side: THREE.DoubleSide,
            emissive: new THREE.Color(p.primary), emissiveIntensity: 0.4, transparent: true, opacity: 0.85
        });
        const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(p.accent) });
        this.disposables.push(bodyGeo, tailGeo, eyeGeo, this.bodyMat, finMat, eyeMat);

        for (let i = 0; i < c.count; i++) {
            const creature = new THREE.Group();
            const body = new THREE.Mesh(bodyGeo, this.bodyMat);
            const tail = new THREE.Mesh(tailGeo, finMat);
            tail.position.z = 2.0;
            tail.rotation.x = Math.PI / 2;
            const eyeLeft = new THREE.Mesh(eyeGeo, eyeMat);
            eyeLeft.position.set(-0.34, 0.28, -1.1);
            const eyeRight = new THREE.Mesh(eyeGeo, eyeMat);
            eyeRight.position.set(0.34, 0.28, -1.1);
            creature.add(body, tail, eyeLeft, eyeRight);
            creature.scale.setScalar(0.6 + Math.random() * 1.1);
            creature.userData = {
                radius: c.minRadius + Math.random() * (c.maxRadius - c.minRadius),
                angle: Math.random() * Math.PI * 2,
                speed: c.speed * (0.6 + Math.random() * 0.9),
                baseY: -3 + Math.random() * 24,
                phase: Math.random() * Math.PI * 2,
                tail
            };
            this.creatures.push(creature);
            this.group.add(creature);
        }
        this.scene.add(this.group);
    }

    update(delta, elapsed, pulse) {
        this.bodyMat.emissiveIntensity = 0.4 + pulse * 0.9;
        this.creatures.forEach(creature => {
            const d = creature.userData;
            d.angle += d.speed * delta;
            creature.position.set(
                Math.cos(d.angle) * d.radius,
                d.baseY + Math.sin(elapsed * 0.6 + d.phase) * 2.2,
                Math.sin(d.angle) * d.radius
            );
            creature.rotation.y = -d.angle + Math.PI / 2 + Math.sin(elapsed * 2 + d.phase) * 0.14;
            creature.rotation.z = Math.sin(elapsed * 1.5 + d.phase) * 0.12;
            d.tail.rotation.y = Math.sin(elapsed * 7 + d.phase) * 0.45;
        });
    }

    dispose() {
        this.scene.remove(this.group);
        this.disposables.forEach(item => item.dispose());
        this.disposables = [];
        this.creatures = [];
    }
}
