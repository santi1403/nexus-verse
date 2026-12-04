export class FluidParticles {
    constructor(scene) {
        this.scene = scene;
        this.particleSystem = null;
        this.geometry = null;
        this.material = null;
        this.positions = null;
        this.velocities = null;
        this.count = 1500;
        this.cleanups = [];
    }

    async init(vertShader, fragShader) {
        this.geometry = new THREE.BufferGeometry();
        this.positions = new Float32Array(this.count * 3);
        this.velocities = new Float32Array(this.count * 3);

        for (let i = 0; i < this.count * 3; i += 3) {
            this.positions[i]     = (Math.random() - 0.5) * 20;
            this.positions[i + 1] = Math.random() * 15;
            this.positions[i + 2] = (Math.random() - 0.5) * 20;

            this.velocities[i]     = (Math.random() - 0.5) * 0.1;
            this.velocities[i + 1] = -Math.random() * 0.2 - 0.05;
            this.velocities[i + 2] = (Math.random() - 0.5) * 0.1;
        }

        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        this.geometry.setAttribute('aVelocity', new THREE.BufferAttribute(this.velocities, 3));

        this.material = new THREE.ShaderMaterial({
            vertexShader: vertShader,
            fragmentShader: fragShader,
            uniforms: {
                uTime: { value: 0 },
                uMode: { value: 0 }
            },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });

        this.particleSystem = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.particleSystem);

        this.cleanups.push(() => {
            this.scene.remove(this.particleSystem);
            this.geometry.dispose();
            this.material.dispose();
        });
    }

    update(delta, elapsed) {
        if (!this.particleSystem) return;

        this.material.uniforms.uTime.value = elapsed;
        const posAttr = this.geometry.attributes.position;
        const velAttr = this.geometry.attributes.aVelocity;

        for (let i = 0; i < this.count; i++) {
            let y = posAttr.getY(i);
            y += velAttr.getY(i);

            // Si la partícula cae bajo el suelo, reiniciarla arriba
            if (y < -2) {
                y = 15;
                posAttr.setX(i, (Math.random() - 0.5) * 20);
                posAttr.setZ(i, (Math.random() - 0.5) * 20);
            }

            posAttr.setY(i, y);
        }
        posAttr.needsUpdate = true;
    }

    dispose() {
        this.cleanups.forEach(fn => fn());
        this.cleanups = [];
    }
}