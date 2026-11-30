// Geometría procedural del reactor: núcleo, anillos concéntricos y seis brazos
export class ForgeReactor {
    constructor(scene, config, palette, vertShader, fragShader) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.group = new THREE.Group();
        this.disposables = [];
        this.rings = [];
        this.arms = [];
        this.energy = 0.5;
    }

    init() {
        const r = this.config.reactor;
        const p = this.palette;

        // Núcleo de plasma con shader animado.
        const coreGeo = new THREE.IcosahedronGeometry(r.coreRadius, 4);
        this.coreMaterial = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uColorA: { value: new THREE.Color(p.primary) },
                uColorB: { value: new THREE.Color(p.secondary) },
                uColorC: { value: new THREE.Color(p.accent) }
            },
            vertexShader: this.vertShader,
            fragmentShader: this.fragShader
        });
        this.core = new THREE.Mesh(coreGeo, this.coreMaterial);
        this.group.add(this.core);
        this.disposables.push(coreGeo, this.coreMaterial);

        // Anillos concéntricos de metal emisivo girando en sentidos opuestos.
        for (let i = 0; i < r.ringCount; i++) {
            const radius = r.coreRadius * (1.55 + i * 0.42);
            const geo = new THREE.TorusGeometry(radius, r.ringTube * (1 - i * 0.07), 8, 96);
            const mat = new THREE.MeshStandardMaterial({
                color: new THREE.Color(i % 2 ? p.secondary : p.primary),
                emissive: new THREE.Color(i % 2 ? p.accent : p.primary),
                emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.25
            });
            const ring = new THREE.Mesh(geo, mat);
            ring.rotation.x = Math.PI / 2 + (i % 2 ? 0.26 : -0.22);
            ring.rotation.y = i * 0.45;
            ring.userData.speed = (i % 2 ? -1 : 1) * (0.16 + i * 0.045);
            this.rings.push(ring);
            this.group.add(ring);
            this.disposables.push(geo, mat);
        }

        // Seis brazos articulados, cada uno con su lámpara de trabajo.
        const armCfg = this.config.arms;
        const upperGeo = new THREE.BoxGeometry(0.9, armCfg.length, 0.9);
        const jointGeo = new THREE.SphereGeometry(1.05, 12, 10);
        const clawGeo = new THREE.ConeGeometry(0.85, 2.1, 5);
        const armMat = new THREE.MeshStandardMaterial({
            color: 0x65778c, metalness: 0.9, roughness: 0.3,
            emissive: new THREE.Color(p.primary), emissiveIntensity: 0.12
        });
        const jointMat = new THREE.MeshStandardMaterial({
            color: 0x1b2733, metalness: 0.8, roughness: 0.25,
            emissive: new THREE.Color(p.secondary), emissiveIntensity: 0.5
        });
        this.disposables.push(upperGeo, jointGeo, clawGeo, armMat, jointMat);

        for (let i = 0; i < armCfg.count; i++) {
            const angle = (i / armCfg.count) * Math.PI * 2;
            const pivot = new THREE.Group();
            pivot.position.set(Math.cos(angle) * armCfg.radius, 0, Math.sin(angle) * armCfg.radius);
            pivot.rotation.y = -angle;

            const upper = new THREE.Mesh(upperGeo, armMat);
            upper.position.y = armCfg.length * 0.55;
            const joint = new THREE.Mesh(jointGeo, jointMat);
            joint.position.y = armCfg.length * 1.05;
            const forearm = new THREE.Mesh(upperGeo, armMat);
            forearm.position.y = armCfg.length * 1.5;
            forearm.scale.set(0.7, 0.85, 0.7);
            const claw = new THREE.Mesh(clawGeo, jointMat);
            claw.position.y = armCfg.length * 1.95;
            claw.rotation.x = Math.PI;

            const lamp = new THREE.PointLight(p.secondary, 1.1, 34, 2);
            lamp.position.y = armCfg.length * 1.95;

            pivot.add(upper, joint, forearm, claw, lamp);
            pivot.userData = { phase: i * 1.05, lamp };
            this.arms.push(pivot);
            this.group.add(pivot);
        }

        this.scene.add(this.group);
    }

    update(delta, elapsed, speed) {
        const r = this.config.reactor;
        this.coreMaterial.uniforms.uTime.value = elapsed;
        this.core.rotation.y += delta * r.coreSpin * speed;
        this.core.rotation.x += delta * 0.06 * speed;
        this.core.scale.setScalar(1 + Math.sin(elapsed * 2.1) * 0.035 * speed);
        this.energy = Math.max(0, Math.min(1,
            0.55 + Math.sin(elapsed * 1.1) * 0.22 + (speed > 1 ? 0.23 : 0)));

        this.rings.forEach((ring, i) => {
            ring.rotation.z += ring.userData.speed * delta * speed;
            ring.material.emissiveIntensity = 0.45 + this.energy * 0.7 + Math.sin(elapsed * 2 + i) * 0.12;
        });
        this.arms.forEach((arm, i) => {
            arm.rotation.z = Math.sin(elapsed * 1.4 * speed + arm.userData.phase) * 0.26;
            arm.rotation.x = Math.cos(elapsed * 0.9 + arm.userData.phase) * 0.1;
            arm.userData.lamp.intensity = 0.7 + this.energy * 1.1 + Math.sin(elapsed * 4 + i) * 0.2;
        });
    }

    dispose() {
        this.scene.remove(this.group);
        this.disposables.forEach(item => item.dispose());
        this.disposables = [];
        this.rings = [];
        this.arms = [];
    }
}
