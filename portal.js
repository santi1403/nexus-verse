/**
 * NEXUS-VERSE // Portal interuniversal
 * Anillo flotante anclado frente a la cámara. Se activa con F o con el botón HUD
 * y lleva al siguiente universo de forma cíclica (1→2→...→11→1).
 */
export class PortalSystem {
    constructor(engine) {
        this.engine = engine;
        this.scene = engine.scene;
        this.camera = engine.camera;
        this.group = null;
        this.targetId = null;
        this.active = false;
        this.pulse = 0;
        this.anchor = new THREE.Vector3();
        this.forward = new THREE.Vector3();
        this.right = new THREE.Vector3();
        this.up = new THREE.Vector3(0, 1, 0);
    }

    init() {
        if (this.group) return;
        this.group = new THREE.Group();
        this.group.name = 'interdimensional-portal';
        this.group.renderOrder = 900;

        const ringGeo = new THREE.TorusGeometry(3.2, 0.28, 12, 64);
        const ringMat = new THREE.ShaderMaterial({
            uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(0x00f3ff) } },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float uTime;
                uniform vec3 uColor;
                varying vec2 vUv;
                void main() {
                    float wave = 0.65 + 0.35 * sin(vUv.x * 40.0 - uTime * 6.0);
                    vec3 c = mix(uColor, vec3(1.0, 0.1, 0.55), wave);
                    gl_FragColor = vec4(c * (1.2 + wave), 1.0);
                }
            `,
            depthTest: false,
            depthWrite: false,
            transparent: true
        });
        this.ring = new THREE.Mesh(ringGeo, ringMat);
        this.group.add(this.ring);

        const discGeo = new THREE.CircleGeometry(3.0, 64);
        const discMat = new THREE.ShaderMaterial({
            uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(0x1b0066) } },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float uTime;
                uniform vec3 uColor;
                varying vec2 vUv;
                void main() {
                    vec2 p = vUv - 0.5;
                    float r = length(p);
                    float angle = atan(p.y, p.x);
                    float spiral = sin(angle * 6.0 - r * 28.0 + uTime * 4.0);
                    float alpha = (1.0 - smoothstep(0.2, 0.5, r)) * (0.35 + 0.3 * spiral);
                    vec3 c = mix(uColor, vec3(0.0, 0.95, 1.0), 0.5 + 0.5 * spiral);
                    gl_FragColor = vec4(c, max(0.0, alpha));
                }
            `,
            depthTest: false,
            depthWrite: false,
            transparent: true,
            side: THREE.DoubleSide,
            blending: THREE.AdditiveBlending
        });
        this.disc = new THREE.Mesh(discGeo, discMat);
        this.disc.position.z = -0.02;
        this.group.add(this.disc);

        const count = 90;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const a = (i / count) * Math.PI * 2;
            positions[i * 3] = Math.cos(a) * 3.7;
            positions[i * 3 + 1] = Math.sin(a) * 3.7;
            positions[i * 3 + 2] = 0;
        }
        const sparkGeo = new THREE.BufferGeometry();
        sparkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const sparkMat = new THREE.PointsMaterial({
            color: 0xff2d95, size: 0.16, transparent: true, opacity: 0.85, depthTest: false
        });
        this.sparks = new THREE.Points(sparkGeo, sparkMat);
        this.group.add(this.sparks);

        this.light = new THREE.PointLight(0x00f3ff, 1.4, 22);
        this.group.add(this.light);

        this.scene.add(this.group);

        const prompt = document.createElement('button');
        prompt.id = 'portal-prompt';
        prompt.innerHTML = '<span class="portal-key">[F]</span> PORTAL → <span id="portal-target-name">...</span>';
        document.body.appendChild(prompt);
        this.prompt = prompt;
        prompt.addEventListener('click', () => this.activate());

        this.onKeyDown = event => {
            if (event.code === 'KeyF' && !event.repeat && this.active) {
                event.preventDefault();
                this.activate();
            }
        };
        window.addEventListener('keydown', this.onKeyDown);
    }

    setTarget(id, name) {
        this.targetId = id;
        this.targetName = name;
        const el = document.getElementById('portal-target-name');
        if (el) el.textContent = name || ('UNIVERSO ' + id);
    }

    activate() {
        if (!this.active || !this.targetId || this.engine.loading) return;
        const target = this.targetId;
        this.engine.audioBus.playTone({ frequency: 880, type: 'sine', duration: 0.6, gain: 0.12 });
        this.engine.loadWorld(target);
    }

    update(delta, elapsed) {
        if (!this.group || !this.active) return;
        this.pulse += delta;
        this.camera.getWorldDirection(this.forward);
        this.right.crossVectors(this.forward, this.up).normalize();
        this.anchor.copy(this.camera.position)
            .addScaledVector(this.forward, 15)
            .addScaledVector(this.right, 4.2)
            .addScaledVector(this.up, -1.6);
        this.group.position.copy(this.anchor);
        this.group.lookAt(this.camera.position);
        this.group.rotation.z += Math.sin(this.pulse * 0.5) * 0.008;

        const scale = 0.72 + Math.sin(this.pulse * 2.2) * 0.03;
        this.group.scale.setScalar(scale);
        this.ring.material.uniforms.uTime.value = elapsed;
        this.disc.material.uniforms.uTime.value = elapsed;
        this.sparks.rotation.z += delta * 0.9;
        this.light.intensity = 1.2 + Math.sin(elapsed * 3) * 0.4;
    }

    reattach() {
        if (this.group && !this.scene.children.includes(this.group)) this.scene.add(this.group);
    }

    setActive(active) {
        this.active = !!active;
        if (this.group) this.group.visible = this.active;
        if (this.prompt) this.prompt.classList.toggle('visible', this.active);
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        if (this.group) {
            this.scene.remove(this.group);
            this.group.traverse(node => {
                if (node.geometry) node.geometry.dispose();
                if (node.material) node.material.dispose();
            });
        }
        this.prompt?.remove();
        this.group = null;
    }
}
