export class SynthwaveEffects {
    constructor(scene, palette, track) {
        this.scene = scene;
        this.palette = palette;
        this.track = track;
        this.cleanups = [];
        this.sun = null;
        this.stars = null;
        this.streaks = null;
        this.streakSpeeds = null;
        this.grid = null;
    }

    init() {
        const skyColor = new THREE.Color(this.palette.sky);

        // Campo de estrellas
        const starCount = 1600;
        const starGeometry = new THREE.BufferGeometry();
        const starPositions = new Float32Array(starCount * 3);
        const starColors = new Float32Array(starCount * 3);
        const starColor = new THREE.Color();

        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;
            const radius = 620 + Math.random() * 780;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);

            starPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            starPositions[i3 + 1] = Math.abs(radius * Math.cos(phi)) * 0.75 + 10;
            starPositions[i3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

            starColor.set(Math.random() > 0.7 ? this.palette.rail : '#ffffff');
            starColor.multiplyScalar(0.6 + Math.random() * 0.4);
            starColors[i3] = starColor.r;
            starColors[i3 + 1] = starColor.g;
            starColors[i3 + 2] = starColor.b;
        }

        starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

        const starMaterial = new THREE.PointsMaterial({
            size: 2.0,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });

        this.stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(this.stars);

        this.cleanups.push(() => {
            this.scene.remove(this.stars);
            starGeometry.dispose();
            starMaterial.dispose();
        });

        // Sol retro con franjas horizontales animadas
        const sunGeometry = new THREE.CircleGeometry(72, 48);
        const sunMaterial = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uColorTop: { value: new THREE.Color('#ffe066') },
                uColorBottom: { value: new THREE.Color(this.palette.sun) }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float uTime;
                uniform vec3 uColorTop;
                uniform vec3 uColorBottom;
                varying vec2 vUv;
                void main() {
                    vec2 p = vUv * 2.0 - 1.0;
                    float radius = length(p);
                    if (radius > 1.0) discard;

                    vec3 color = mix(uColorBottom, uColorTop, vUv.y);
                    float stripes = step(0.52, fract((vUv.y - uTime * 0.025) * 14.0));
                    float lowerHalf = smoothstep(0.56, 0.45, vUv.y);
                    color = mix(color, vec3(0.06, 0.0, 0.14), stripes * lowerHalf);
                    color += vec3(1.0, 0.25, 0.7) * pow(1.0 - radius, 2.2) * 0.55;

                    float alpha = smoothstep(1.0, 0.9, radius);
                    gl_FragColor = vec4(color, alpha);
                }
            `,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });

        this.sun = new THREE.Mesh(sunGeometry, sunMaterial);
        this.sun.position.set(0, 78, -520);
        this.scene.add(this.sun);

        this.cleanups.push(() => {
            this.scene.remove(this.sun);
            sunGeometry.dispose();
            sunMaterial.dispose();
        });

        // Suelo de rejilla infinita
        this.grid = new THREE.GridHelper(2600, 130, new THREE.Color(this.palette.grid), new THREE.Color(this.palette.sun));
        this.grid.position.y = -2.6;
        this.grid.material.opacity = 0.32;
        this.grid.material.transparent = true;
        this.scene.add(this.grid);

        this.cleanups.push(() => {
            this.scene.remove(this.grid);
            this.grid.geometry.dispose();
            this.grid.material.dispose();
        });

        this.buildMountains();
        this.buildStreaks();

        // Niebla de color base
        this.scene.fog = new THREE.FogExp2(skyColor, 0.0015);
        this.scene.background = skyColor;
    }

    buildMountains() {
        const coneGeo = new THREE.ConeGeometry(1, 1, 4, 1);
        const mountainMaterials = [
            new THREE.MeshBasicMaterial({ color: new THREE.Color(this.palette.rail), wireframe: true, transparent: true, opacity: 0.35 }),
            new THREE.MeshBasicMaterial({ color: new THREE.Color(this.palette.grid), wireframe: true, transparent: true, opacity: 0.28 })
        ];

        this.cleanups.push(() => {
            coneGeo.dispose();
            mountainMaterials.forEach(material => material.dispose());
        });

        for (let i = 0; i < 30; i++) {
            const t = 0.02 + Math.random() * 0.96;
            const frame = this.track.getFrame(t);
            const direction = Math.random() > 0.5 ? 1 : -1;
            const distance = 30 + Math.random() * 85;
            const height = 9 + Math.random() * 34;
            const radius = 8 + Math.random() * 20;

            const mountain = new THREE.Mesh(coneGeo, mountainMaterials[i % 2]);
            mountain.position.copy(frame.position)
                .addScaledVector(frame.side, distance * direction)
                .add(new THREE.Vector3(0, height / 2 - 2.2, 0));
            mountain.scale.set(radius, height, radius);
            mountain.rotation.y = Math.random() * Math.PI;

            this.scene.add(mountain);
            this.cleanups.push(() => this.scene.remove(mountain));
        }
    }

    buildStreaks() {
        const count = 260;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        this.streakSpeeds = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            const i3 = i * 3;
            positions[i3] = (Math.random() - 0.5) * 140;
            positions[i3 + 1] = Math.random() * 60 - 6;
            positions[i3 + 2] = -Math.random() * 240;
            this.streakSpeeds[i] = 0.5 + Math.random() * 1.5;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const material = new THREE.PointsMaterial({
            color: new THREE.Color(this.palette.grid),
            size: 0.55,
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.streaks = new THREE.Points(geometry, material);
        this.scene.add(this.streaks);

        this.cleanups.push(() => {
            this.scene.remove(this.streaks);
            geometry.dispose();
            material.dispose();
        });
    }

    update(delta, elapsed, camera, shipState) {
        if (this.sun) {
            this.sun.position.x = camera.position.x;
            this.sun.position.z = camera.position.z - 520;
            this.sun.position.y = camera.position.y + 52;
            this.sun.material.uniforms.uTime.value = elapsed;
        }

        if (this.stars) {
            this.stars.position.x = camera.position.x * 0.85;
            this.stars.position.z = camera.position.z * 0.85;
        }

        if (this.streaks) {
            const positions = this.streaks.geometry.attributes.position.array;
            const travel = (18 + shipState.speed * 1.4) * delta;

            for (let i = 0; i < this.streakSpeeds.length; i++) {
                const i3 = i * 3;
                positions[i3 + 2] += travel * this.streakSpeeds[i];

                if (positions[i3 + 2] > 20) {
                    positions[i3] = (Math.random() - 0.5) * 140;
                    positions[i3 + 1] = Math.random() * 60 - 6;
                    positions[i3 + 2] = -240 - Math.random() * 40;
                }
            }

            this.streaks.geometry.attributes.position.needsUpdate = true;
            this.streaks.position.x = camera.position.x;
            this.streaks.position.z = camera.position.z;
            this.streaks.position.y = camera.position.y;
        }
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}
