export class FluidParticles {
    constructor(scene, config) {
        this.scene = scene;
        this.config = config;
        this.count = config.particleCount;
        this.points = null;
        this.material = null;
        this.geometry = null;
        this.pixelRatio = 1;

        this.positions = new Float32Array(this.count * 3);
        this.velocities = new Float32Array(this.count * 3);
        this.colorData = new Float32Array(this.count * 3);
        this.sizes = new Float32Array(this.count);
        this.pressure = new Float32Array(this.count * 3);
        this.next = new Int32Array(this.count);
        this.heads = null;
        this.grid = null;

        this.bounds = {
            minX: -16, maxX: 16,
            minZ: -16, maxZ: 16,
            floorY: 1.7, ceilingY: 25
        };

        this.emitter = { x: 0, y: 18, z: 0, radius: 3.2 };
        this.emitterAccumulator = 0;
        this.recycleCursor = 0;
        this.averageSpeed = 0;

        this.colorA = new THREE.Color(config.colors[0] || '#22e0ff');
        this.colorB = new THREE.Color(config.colors[2] || '#ff0055');
        this.tempColor = new THREE.Color();
    }

    setBounds(bounds) {
        this.bounds = bounds;
        this.buildGrid();
    }

    setEmitter(emitter) {
        this.emitter = emitter;
    }

    buildGrid() {
        const radius = this.config.smoothingRadius;
        this.grid = {
            radius,
            radiusSq: radius * radius,
            nx: Math.max(2, Math.ceil((this.bounds.maxX - this.bounds.minX) / radius) + 1),
            ny: Math.max(2, Math.ceil((this.bounds.ceilingY - this.bounds.floorY) / radius) + 1),
            nz: Math.max(2, Math.ceil((this.bounds.maxZ - this.bounds.minZ) / radius) + 1)
        };
        this.grid.cellCount = this.grid.nx * this.grid.ny * this.grid.nz;
        this.heads = new Int32Array(this.grid.cellCount);
        this.heads.fill(-1);
    }

    async init(vertShader, fragShader, pixelRatio = 1) {
        this.pixelRatio = pixelRatio;
        this.buildGrid();

        for (let i = 0; i < this.count; i++) {
            this.spawnInitial(i);
            this.sizes[i] = 1.15 + Math.random() * 1.15;
        }

        this.geometry = new THREE.BufferGeometry();
        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        this.geometry.setAttribute('aColor', new THREE.BufferAttribute(this.colorData, 3));
        this.geometry.setAttribute('aSize', new THREE.BufferAttribute(this.sizes, 1));

        this.material = new THREE.ShaderMaterial({
            vertexShader: vertShader,
            fragmentShader: fragShader,
            uniforms: {
                uTime: { value: 0 },
                uPixelRatio: { value: this.pixelRatio },
                uAudioPulse: { value: 0 }
            },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });

        this.points = new THREE.Points(this.geometry, this.material);
        this.points.frustumCulled = false;
        this.scene.add(this.points);

        this.refreshColors();
    }

    spawnInitial(index) {
        const i3 = index * 3;
        const radius = this.config.spawnRadius * Math.sqrt(Math.random());
        const angle = Math.random() * Math.PI * 2;

        this.positions[i3] = Math.cos(angle) * radius;
        this.positions[i3 + 1] = this.config.spawnHeight * (0.35 + Math.random() * 0.65);
        this.positions[i3 + 2] = Math.sin(angle) * radius;

        this.velocities[i3] = (Math.random() - 0.5) * 3;
        this.velocities[i3 + 1] = (Math.random() - 0.5) * 2;
        this.velocities[i3 + 2] = (Math.random() - 0.5) * 3;
    }

    recycleParticle(index) {
        const i3 = index * 3;
        const angle = Math.random() * Math.PI * 2;
        const radius = this.emitter.radius * Math.sqrt(Math.random());

        this.positions[i3] = this.emitter.x + Math.cos(angle) * radius;
        this.positions[i3 + 1] = this.emitter.y + Math.random() * 1.5;
        this.positions[i3 + 2] = this.emitter.z + Math.sin(angle) * radius;

        this.velocities[i3] = (Math.random() - 0.5) * 7;
        this.velocities[i3 + 1] = -2 - Math.random() * 3;
        this.velocities[i3 + 2] = (Math.random() - 0.5) * 7;
    }

    update(delta, elapsed) {
        if (!this.points) return;

        const dt = Math.min(delta, 0.05);
        const frameScale = Math.min(dt * 60, 2.0);
        const gravity = this.config.gravity;
        const damping = Math.pow(this.config.viscosity, frameScale);
        const maxSpeed = this.config.maxSpeed;
        const bounds = this.bounds;

        // 1. Integración y colisión con las paredes del arenero
        for (let i = 0; i < this.count; i++) {
            const i3 = i * 3;
            const v3x = i3;
            const v3y = i3 + 1;
            const v3z = i3 + 2;

            this.velocities[v3y] += gravity * dt;

            this.velocities[v3x] *= damping;
            this.velocities[v3y] *= damping;
            this.velocities[v3z] *= damping;

            let vx = this.velocities[v3x];
            let vy = this.velocities[v3y];
            let vz = this.velocities[v3z];
            const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);

            if (speed > maxSpeed) {
                const factor = maxSpeed / speed;
                vx *= factor; vy *= factor; vz *= factor;
                this.velocities[v3x] = vx;
                this.velocities[v3y] = vy;
                this.velocities[v3z] = vz;
            }

            this.positions[i3] += vx * dt;
            this.positions[i3 + 1] += vy * dt;
            this.positions[i3 + 2] += vz * dt;

            this.resolveWalls(i);
        }

        // 2. Presión de corto alcance con hash espacial (SPH-lite)
        this.rebuildHash();
        this.pressure.fill(0);
        this.applyPressure(frameScale);

        const maxPressure = 0.4 * frameScale;

        for (let i = 0; i < this.count; i++) {
            const i3 = i * 3;
            this.positions[i3] += THREE.MathUtils.clamp(this.pressure[i3], -maxPressure, maxPressure);
            this.positions[i3 + 1] += THREE.MathUtils.clamp(this.pressure[i3 + 1], -maxPressure, maxPressure);
            this.positions[i3 + 2] += THREE.MathUtils.clamp(this.pressure[i3 + 2], -maxPressure, maxPressure);
            this.resolveWalls(i);
        }

        // 3. Reciclaje continuo desde el anillo emisor para mantener el flujo
        this.emitterAccumulator += dt * this.config.emitterRate;
        let emitted = 0;
        while (this.emitterAccumulator >= 1 && emitted < 8) {
            this.recycleParticle(this.recycleCursor);
            this.recycleCursor = (this.recycleCursor + 1) % this.count;
            this.emitterAccumulator -= 1;
            emitted++;
        }

        this.geometry.attributes.position.needsUpdate = true;
        this.refreshColors();

        this.material.uniforms.uTime.value = elapsed;
        this.material.uniforms.uAudioPulse.value = Math.sin(elapsed * 1.7) * 0.5 + 0.5 * 0.3;
    }

    resolveWalls(index) {
        const i3 = index * 3;
        const bounds = this.bounds;
        const bounce = this.config.restitution;

        if (this.positions[i3] < bounds.minX) {
            this.positions[i3] = bounds.minX;
            this.velocities[i3] = Math.abs(this.velocities[i3]) * bounce;
        } else if (this.positions[i3] > bounds.maxX) {
            this.positions[i3] = bounds.maxX;
            this.velocities[i3] = -Math.abs(this.velocities[i3]) * bounce;
        }

        if (this.positions[i3 + 2] < bounds.minZ) {
            this.positions[i3 + 2] = bounds.minZ;
            this.velocities[i3 + 2] = Math.abs(this.velocities[i3 + 2]) * bounce;
        } else if (this.positions[i3 + 2] > bounds.maxZ) {
            this.positions[i3 + 2] = bounds.maxZ;
            this.velocities[i3 + 2] = -Math.abs(this.velocities[i3 + 2]) * bounce;
        }

        if (this.positions[i3 + 1] < bounds.floorY) {
            this.positions[i3 + 1] = bounds.floorY;
            this.velocities[i3 + 1] = Math.abs(this.velocities[i3 + 1]) * bounce;
            this.velocities[i3] *= 0.9;
            this.velocities[i3 + 2] *= 0.9;
        } else if (this.positions[i3 + 1] > bounds.ceilingY) {
            this.positions[i3 + 1] = bounds.ceilingY;
            this.velocities[i3 + 1] = -Math.abs(this.velocities[i3 + 1]) * bounce;
        }
    }

    cellIndex(x, y, z) {
        const grid = this.grid;
        let ix = Math.floor((x - this.bounds.minX) / grid.radius);
        let iy = Math.floor((y - this.bounds.floorY) / grid.radius);
        let iz = Math.floor((z - this.bounds.minZ) / grid.radius);

        if (ix < 0) ix = 0; else if (ix >= grid.nx) ix = grid.nx - 1;
        if (iy < 0) iy = 0; else if (iy >= grid.ny) iy = grid.ny - 1;
        if (iz < 0) iz = 0; else if (iz >= grid.nz) iz = grid.nz - 1;

        return ix + grid.nx * (iy + grid.ny * iz);
    }

    cellCoords(index) {
        const grid = this.grid;
        const iz = Math.floor(index / (grid.nx * grid.ny));
        const remainder = index - iz * grid.nx * grid.ny;
        const iy = Math.floor(remainder / grid.nx);
        const ix = remainder - iy * grid.nx;
        return { ix, iy, iz };
    }

    rebuildHash() {
        if (!this.heads) return;
        this.heads.fill(-1);

        for (let i = 0; i < this.count; i++) {
            const i3 = i * 3;
            const cell = this.cellIndex(this.positions[i3], this.positions[i3 + 1], this.positions[i3 + 2]);
            this.next[i] = this.heads[cell];
            this.heads[cell] = i;
        }
    }

    applyPressure(frameScale) {
        const grid = this.grid;
        const radius = grid.radius;
        const radiusSq = grid.radiusSq;
        const strength = this.config.repulsion * 0.55;
        const maxPush = 0.34 * frameScale;

        for (let i = 0; i < this.count; i++) {
            const i3 = i * 3;
            const px = this.positions[i3];
            const py = this.positions[i3 + 1];
            const pz = this.positions[i3 + 2];
            const baseCell = this.cellIndex(px, py, pz);
            const { ix, iy, iz } = this.cellCoords(baseCell);

            let pushX = 0, pushY = 0, pushZ = 0;

            for (let oz = -1; oz <= 1; oz++) {
                const z = iz + oz;
                if (z < 0 || z >= grid.nz) continue;
                for (let oy = -1; oy <= 1; oy++) {
                    const y = iy + oy;
                    if (y < 0 || y >= grid.ny) continue;
                    for (let ox = -1; ox <= 1; ox++) {
                        const x = ix + ox;
                        if (x < 0 || x >= grid.nx) continue;

                        const cell = x + grid.nx * (y + grid.ny * z);
                        let j = this.heads[cell];
                        while (j !== -1) {
                            if (j > i) {
                                const j3 = j * 3;
                                const dx = this.positions[j3] - px;
                                const dy = this.positions[j3 + 1] - py;
                                const dz = this.positions[j3 + 2] - pz;
                                const distSq = dx * dx + dy * dy + dz * dz;

                                if (distSq > 1e-6 && distSq < radiusSq) {
                                    const dist = Math.sqrt(distSq);
                                    const overlap = (radius - dist) / radius;
                                    const force = overlap * strength * frameScale;
                                    const nx = dx / dist;
                                    const ny = dy / dist;
                                    const nz = dz / dist;

                                    pushX -= nx * force;
                                    pushY -= ny * force;
                                    pushZ -= nz * force;

                                    this.pressure[j3] += nx * force;
                                    this.pressure[j3 + 1] += ny * force;
                                    this.pressure[j3 + 2] += nz * force;
                                }
                            }
                            j = this.next[j];
                        }
                    }
                }
            }

            pushX = THREE.MathUtils.clamp(pushX, -maxPush, maxPush);
            pushY = THREE.MathUtils.clamp(pushY, -maxPush, maxPush);
            pushZ = THREE.MathUtils.clamp(pushZ, -maxPush, maxPush);

            this.pressure[i3] += pushX;
            this.pressure[i3 + 1] += pushY;
            this.pressure[i3 + 2] += pushZ;
        }
    }

    refreshColors() {
        let totalSpeed = 0;
        const colorA = this.colorA;
        const colorB = this.colorB;
        const temp = this.tempColor;

        for (let i = 0; i < this.count; i++) {
            const i3 = i * 3;
            const speed = Math.sqrt(
                this.velocities[i3] * this.velocities[i3] +
                this.velocities[i3 + 1] * this.velocities[i3 + 1] +
                this.velocities[i3 + 2] * this.velocities[i3 + 2]
            );
            totalSpeed += speed;

            const intensity = Math.min(1, speed / 26);
            const depthShade = 0.55 + 0.45 * Math.min(1, this.positions[i3 + 1] / 22);
            temp.copy(colorA).lerp(colorB, intensity * 0.85);

            this.colorData[i3] = temp.r * depthShade;
            this.colorData[i3 + 1] = temp.g * depthShade;
            this.colorData[i3 + 2] = temp.b * depthShade;
        }

        this.averageSpeed = this.count > 0 ? totalSpeed / this.count : 0;

        if (this.geometry && this.geometry.attributes.aColor) {
            this.geometry.attributes.aColor.needsUpdate = true;
        }
    }

    getStats() {
        return {
            count: this.count,
            averageSpeed: this.averageSpeed,
            viscosity: this.config.viscosity,
            gravity: this.config.gravity
        };
    }

    resize(pixelRatio) {
        this.pixelRatio = pixelRatio;
        if (this.material && this.material.uniforms.uPixelRatio) {
            this.material.uniforms.uPixelRatio.value = pixelRatio;
        }
    }

    dispose() {
        if (this.points) {
            this.scene.remove(this.points);
            this.points.geometry.dispose();
            this.points.material.dispose();
            this.points = null;
        }
    }
}
