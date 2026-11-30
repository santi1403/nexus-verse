// Arena que fluye con el viento y espejismo cintilante en el horizonte
export class DesertSand {
    constructor(scene, config, palette, vertShader, fragShader, mirageDistance) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.mirageDistance = mirageDistance;
        this.points = null;
    }

    init() {
        const cfg = this.config;
        const count = cfg.count;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const palette = [
            new THREE.Color(this.palette.primary),
            new THREE.Color(this.palette.accent),
            new THREE.Color(this.palette.secondary)
        ];
        this.speeds = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() * 2 - 1) * cfg.area;
            positions[i * 3 + 1] = 0.2 + Math.random() * 2.4;
            positions[i * 3 + 2] = (Math.random() * 2 - 1) * cfg.area;
            this.speeds[i] = 0.5 + Math.random() * 1.5;
            const c = palette[i % palette.length];
            colors[i * 3] = c.r;
            colors[i * 3 + 1] = c.g;
            colors[i * 3 + 2] = c.b;
        }

        this.geometry = new THREE.BufferGeometry();
        this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        this.material = new THREE.PointsMaterial({
            size: cfg.size,
            vertexColors: true,
            transparent: true,
            opacity: 0.72,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            sizeAttenuation: true
        });
        this.points = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.points);

        // Plano vertical con el shader en modo espejismo (uMode = 1)
        const mirageGeo = new THREE.PlaneGeometry(190, 30, 36, 8);
        const mirageMat = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uPulse: { value: 0 },
                uMode: { value: 1 },
                uColorA: { value: new THREE.Color(this.palette.secondary) },
                uColorB: { value: new THREE.Color(this.palette.accent) }
            },
            vertexShader: this.vertShader,
            fragmentShader: this.fragShader,
            transparent: true,
            depthWrite: false,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });
        this.mirageGeometry = mirageGeo;
        this.mirageMaterial = mirageMat;
        this.mirage = new THREE.Mesh(mirageGeo, mirageMat);
        this.mirage.position.set(0, 9, -this.mirageDistance);
        this.scene.add(this.mirage);
    }

    update(delta, elapsed, windAngle, pulse) {
        const cfg = this.config;
        const positions = this.geometry.attributes.position.array;
        const vx = Math.cos(windAngle) * cfg.windSpeed;
        const vz = Math.sin(windAngle) * cfg.windSpeed;
        const span = cfg.area * 2;

        for (let i = 0; i < cfg.count; i++) {
            const idx = i * 3;
            positions[idx] += vx * this.speeds[i] * delta;
            positions[idx + 2] += vz * this.speeds[i] * delta;
            positions[idx + 1] += Math.sin(elapsed * 2 + i) * delta * 0.12;
            if (positions[idx] > cfg.area) positions[idx] -= span;
            if (positions[idx] < -cfg.area) positions[idx] += span;
            if (positions[idx + 2] > cfg.area) positions[idx + 2] -= span;
            if (positions[idx + 2] < -cfg.area) positions[idx + 2] += span;
        }
        this.geometry.attributes.position.needsUpdate = true;
        this.material.opacity = 0.55 + Math.sin(elapsed * 0.7) * 0.15;

        if (this.mirageMaterial) {
            this.mirageMaterial.uniforms.uTime.value = elapsed;
            this.mirageMaterial.uniforms.uPulse.value = pulse;
        }
    }

    dispose() {
        this.scene.remove(this.points);
        this.scene.remove(this.mirage);
        this.geometry?.dispose();
        this.material?.dispose();
        this.mirageGeometry?.dispose();
        this.mirageMaterial?.dispose();
    }
}
