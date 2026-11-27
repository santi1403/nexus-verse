export class OrbitManager {
    constructor(scene, config, celestialData) {
        this.scene = scene;
        this.config = config;
        this.celestialData = celestialData;
        this.bodies = [];
        this.orbits = [];
        this.cleanups = [];
    }

    async init(sunVertexShader, sunFragmentShader, atmosVert, atmosFrag) {
        this.createStarfield();

        for (const data of this.celestialData) {
            const bodyObj = this.createCelestialBody(data, sunVertexShader, sunFragmentShader, atmosVert, atmosFrag);
            this.bodies.push(bodyObj);
        }
    }

    createStarfield() {
        const count = this.config.starfieldCount || 4500;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        for (let i = 0; i < count * 3; i += 3) {
            const radius = 400 + Math.random() * 500;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos((Math.random() * 2) - 1);

            positions[i]     = radius * Math.sin(phi) * Math.cos(theta);
            positions[i + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i + 2] = radius * Math.cos(phi);

            const shade = 0.6 + Math.random() * 0.4;
            colors[i]     = shade;
            colors[i + 1] = shade * 0.95;
            colors[i + 2] = shade * 1.1;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 1.8,
            vertexColors: true,
            transparent: true,
            opacity: 0.85
        });

        const starfield = new THREE.Points(geometry, material);
        this.scene.add(starfield);
        this.cleanups.push(() => {
            this.scene.remove(starfield);
            geometry.dispose();
            material.dispose();
        });
    }

    createCelestialBody(data, sunVert, sunFrag, atmosVert, atmosFrag) {
        const group = new THREE.Group();
        let mesh;

        if (data.id === 'sun') {
            const geometry = new THREE.SphereGeometry(data.radius, 64, 64);
            const material = new THREE.ShaderMaterial({
                vertexShader: sunVert,
                fragmentShader: sunFrag,
                uniforms: {
                    uTime: { value: 0 }
                }
            });
            mesh = new THREE.Mesh(geometry, material);
            mesh.name = 'sun-mesh';
            group.add(mesh);

            const sunLight = new THREE.PointLight(0xffeedd, 1.5, 900, 0.4);
            group.add(sunLight);

            const glowGeo = new THREE.SphereGeometry(data.radius * 1.15, 32, 32);
            const glowMat = new THREE.ShaderMaterial({
                vertexShader: atmosVert,
                fragmentShader: atmosFrag,
                uniforms: {
                    uAtmosphereColor: { value: new THREE.Color(data.atmosphereColor) }
                },
                blending: THREE.AdditiveBlending,
                side: THREE.BackSide,
                transparent: true
            });
            const glowMesh = new THREE.Mesh(glowGeo, glowMat);
            group.add(glowMesh);

            this.cleanups.push(() => {
                geometry.dispose();
                material.dispose();
                glowGeo.dispose();
                glowMat.dispose();
            });

        } else {
            const geometry = new THREE.SphereGeometry(data.radius, 32, 32);
            const material = new THREE.MeshStandardMaterial({
                color: new THREE.Color(data.color),
                roughness: 0.75,
                metalness: 0.2
            });
            mesh = new THREE.Mesh(geometry, material);
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            group.add(mesh);

            this.cleanups.push(() => {
                geometry.dispose();
                material.dispose();
            });

            if (data.atmosphereColor) {
                const atmosGeo = new THREE.SphereGeometry(data.radius * 1.08, 32, 32);
                const atmosMat = new THREE.ShaderMaterial({
                    vertexShader: atmosVert,
                    fragmentShader: atmosFrag,
                    uniforms: {
                        uAtmosphereColor: { value: new THREE.Color(data.atmosphereColor) }
                    },
                    blending: THREE.AdditiveBlending,
                    side: THREE.BackSide,
                    transparent: true
                });
                const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
                group.add(atmosMesh);

                this.cleanups.push(() => {
                    atmosGeo.dispose();
                    atmosMat.dispose();
                });
            }

            if (data.hasRings) {
                const ringGeo = new THREE.RingGeometry(data.ringInnerRadius, data.ringOuterRadius, 64);
                ringGeo.rotateX(Math.PI / 2);
                const ringMat = new THREE.MeshStandardMaterial({
                    color: new THREE.Color(data.color),
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.8
                });
                const ringMesh = new THREE.Mesh(ringGeo, ringMat);
                group.add(ringMesh);

                this.cleanups.push(() => {
                    ringGeo.dispose();
                    ringMat.dispose();
                });
            }

            this.createOrbitLine(data.distance);
        }

        this.scene.add(group);

        return {
            data: data,
            group: group,
            mesh: mesh,
            angle: Math.random() * Math.PI * 2,
            rotationAngle: 0
        };
    }

    createOrbitLine(distance) {
        if (distance <= 0) return;
        const segments = this.config.orbitSegments || 256;
        const geometry = new THREE.BufferGeometry();
        const points = [];

        for (let i = 0; i <= segments; i++) {
            const theta = (i / segments) * Math.PI * 2;
            points.push(new THREE.Vector3(Math.cos(theta) * distance, 0, Math.sin(theta) * distance));
        }

        geometry.setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: 0x00f3ff,
            transparent: true,
            opacity: 0.15
        });

        const orbitLine = new THREE.Line(geometry, material);
        this.scene.add(orbitLine);
        this.orbits.push(orbitLine);

        this.cleanups.push(() => {
            this.scene.remove(orbitLine);
            geometry.dispose();
            material.dispose();
        });
    }

    update(delta, timeScale, elapsed) {
        this.bodies.forEach(body => {
            if (body.data.distance > 0) {
                body.angle += body.data.orbitSpeed * 0.15 * timeScale * delta;
                const x = Math.cos(body.angle) * body.data.distance;
                const z = Math.sin(body.angle) * body.data.distance;
                body.group.position.set(x, 0, z);
            }

            if (body.data.rotationSpeed) {
                body.rotationAngle += body.data.rotationSpeed * timeScale * delta;
                body.mesh.rotation.y = body.rotationAngle;
            }

            if (body.data.id === 'sun' && body.mesh.material.uniforms) {
                body.mesh.material.uniforms.uTime.value = elapsed;
            }
        });
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.bodies.forEach(b => this.scene.remove(b.group));
        this.bodies = [];
        this.orbits = [];
        this.cleanups = [];
    }
}