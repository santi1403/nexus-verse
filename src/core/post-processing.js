/**
 * NEXUS-VERSE // Compositor de post-procesado sin dependencias externas.
 * Renderiza la escena a un framebuffer, extrae zonas brillantes, aplica blur
 * gaussiano separable y compone bloom + vignette + antialiasing suave.
 */
export class PostProcessing {
    constructor(renderer, scene, camera) {
        this.renderer = renderer;
        this.scene = scene;
        this.camera = camera;
        this.enabled = false;
        this.bloomStrength = 0.82;
        this.width = 1;
        this.height = 1;
        this.depth = false;
    }

    init(width, height) {
        if (this.sceneTarget) return;
        this.width = Math.max(1, Math.floor(width));
        this.height = Math.max(1, Math.floor(height));

        const options = {
            minFilter: THREE.LinearFilter,
            magFilter: THREE.LinearFilter,
            format: THREE.RGBAFormat,
            stencilBuffer: false
        };

        this.sceneTarget = new THREE.WebGLRenderTarget(this.width, this.height, { ...options, depthBuffer: true });
        this.brightTarget = new THREE.WebGLRenderTarget(Math.ceil(this.width / 2), Math.ceil(this.height / 2), { ...options, depthBuffer: false });
        this.blurTargetA = new THREE.WebGLRenderTarget(Math.ceil(this.width / 2), Math.ceil(this.height / 2), { ...options, depthBuffer: false });
        this.blurTargetB = new THREE.WebGLRenderTarget(Math.ceil(this.width / 2), Math.ceil(this.height / 2), { ...options, depthBuffer: false });

        this.quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        this.quadScene = new THREE.Scene();
        this.quadGeometry = new THREE.PlaneGeometry(2, 2);
        this.quad = new THREE.Mesh(this.quadGeometry, null);
        this.quadScene.add(this.quad);

        const vertexShader = `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = vec4(position, 1.0);
            }
        `;

        this.thresholdMaterial = new THREE.ShaderMaterial({
            uniforms: {
                tDiffuse: { value: null },
                uThreshold: { value: 0.72 }
            },
            vertexShader,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform float uThreshold;
                varying vec2 vUv;
                void main() {
                    vec3 c = texture2D(tDiffuse, vUv).rgb;
                    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
                    float k = smoothstep(uThreshold, uThreshold + 0.25, l);
                    gl_FragColor = vec4(c * k, 1.0);
                }
            `,
            depthTest: false,
            depthWrite: false,
            toneMapped: false
        });

        this.blurMaterial = new THREE.ShaderMaterial({
            uniforms: {
                tDiffuse: { value: null },
                uDirection: { value: new THREE.Vector2(1, 0) },
                uTexel: { value: new THREE.Vector2(1 / width, 1 / height) }
            },
            vertexShader,
            fragmentShader: `
                uniform sampler2D tDiffuse;
                uniform vec2 uDirection;
                uniform vec2 uTexel;
                varying vec2 vUv;
                void main() {
                    vec2 step = uDirection * uTexel;
                    vec4 sum = texture2D(tDiffuse, vUv) * 0.227027;
                    sum += texture2D(tDiffuse, vUv + step * 1.384615) * 0.316216;
                    sum += texture2D(tDiffuse, vUv - step * 1.384615) * 0.316216;
                    sum += texture2D(tDiffuse, vUv + step * 3.230769) * 0.070270;
                    sum += texture2D(tDiffuse, vUv - step * 3.230769) * 0.070270;
                    gl_FragColor = sum;
                }
            `,
            depthTest: false,
            depthWrite: false,
            toneMapped: false
        });

        this.compositeMaterial = new THREE.ShaderMaterial({
            uniforms: {
                tScene: { value: null },
                tBloom: { value: null },
                uBloom: { value: this.bloomStrength },
                uTime: { value: 0 },
                uResolution: { value: new THREE.Vector2(Math.floor(width), Math.floor(height)) },
                uTint: { value: new THREE.Vector3(1, 1, 1) },
                uSaturation: { value: 1.0 },
                uContrast: { value: 1.0 },
                uChromatic: { value: 0.7 },
                uGrain: { value: 0.012 },
                uVignette: { value: 0.85 },
                uDamage: { value: 0.0 }
            },
            vertexShader,
            fragmentShader: `
                uniform sampler2D tScene;
                uniform sampler2D tBloom;
                uniform float uBloom;
                uniform float uTime;
                uniform vec2 uResolution;
                uniform vec3 uTint;
                uniform float uSaturation;
                uniform float uContrast;
                uniform float uChromatic;
                uniform float uGrain;
                uniform float uVignette;
                uniform float uDamage;
                varying vec2 vUv;

                vec3 aces(vec3 x) {
                    float a=2.51; float b=0.03; float c=2.43; float d=0.59; float e=0.14;
                    return clamp((x*(a*x+b))/(x*(c*x+d)+e), 0.0, 1.0);
                }

                void main() {
                    vec2 fromCenter = vUv - 0.5;
                    float dist = length(fromCenter);
                    vec2 offset = fromCenter * (0.0012 + dist * 0.0018) * uChromatic;
                    vec3 base;
                    base.r = texture2D(tScene, vUv + offset).r;
                    base.g = texture2D(tScene, vUv).g;
                    base.b = texture2D(tScene, vUv - offset).b;
                    vec3 bloom = texture2D(tBloom, vUv).rgb;
                    vec3 color = base + bloom * uBloom;

                    color *= uTint;
                    float lum = dot(color, vec3(0.2126, 0.7152, 0.0722));
                    color = mix(vec3(lum), color, uSaturation);
                    color = (color - 0.5) * uContrast + 0.5;
                    color = mix(color, aces(color * 1.04), 0.35);

                    vec2 px = 1.0 / uResolution;
                    vec3 n = texture2D(tScene, vUv + vec2(0.0, px.y)).rgb;
                    vec3 s = texture2D(tScene, vUv - vec2(0.0, px.y)).rgb;
                    vec3 e = texture2D(tScene, vUv + vec2(px.x, 0.0)).rgb;
                    vec3 w = texture2D(tScene, vUv - vec2(px.x, 0.0)).rgb;
                    vec3 avg = (n + s + e + w) * 0.25;
                    float edge = clamp(length(base - avg) * 2.2, 0.0, 1.0);
                    color = mix(color, avg, 0.08 + edge * 0.08);

                    float vig = 1.0 - smoothstep(0.18, 0.98, dist);
                    color *= mix(uVignette - uDamage * 0.25, 1.0, vig);
                    color = mix(color, vec3(1.0, 0.15, 0.1), uDamage * 0.18 * smoothstep(0.2, 1.0, dist));

                    float d = fract(sin(dot(vUv * uResolution + uTime, vec2(12.9898, 78.233))) * 43758.5453);
                    float d2 = fract(sin(dot(vUv.yx * uResolution - uTime * 0.7, vec2(41.13, 289.97))) * 93758.5453);
                    color += ((d + d2) * 0.5 - 0.5) * uGrain;
                    color = pow(max(color, 0.0), vec3(0.985));

                    gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
                }
            `,
            depthTest: false,
            depthWrite: false
        });
    }

    setEnabled(enabled) { this.enabled = !!enabled; }

    setDamage(v) { if (this.compositeMaterial) this.compositeMaterial.uniforms.uDamage.value = Math.max(0, Math.min(1, v)); }

    /** Aplica el look cinematográfico de cada universo. */
    applyGrade(grade = {}) {
        if (!this.compositeMaterial) return;
        const uniforms = this.compositeMaterial.uniforms;
        const tint = new THREE.Color(grade.tint || '#ffffff').lerp(new THREE.Color(0xffffff), 0.55);
        uniforms.uTint.value.set(tint.r, tint.g, tint.b);
        uniforms.uSaturation.value = grade.saturation ?? 1.05;
        uniforms.uContrast.value = grade.contrast ?? 1.06;
        uniforms.uChromatic.value = grade.chromatic ?? (grade.tint ? 1.1 : 0.55);
        uniforms.uGrain.value = grade.grain ?? 0.012;
        uniforms.uVignette.value = grade.vignette ?? 0.84;
        this.currentGrade = grade;
    }

    setSize(width, height) {
        this.width = Math.max(1, Math.floor(width));
        this.height = Math.max(1, Math.floor(height));
        this.sceneTarget?.setSize(this.width, this.height);
        const bw = Math.ceil(this.width / 2);
        const bh = Math.ceil(this.height / 2);
        this.brightTarget?.setSize(bw, bh);
        this.blurTargetA?.setSize(bw, bh);
        this.blurTargetB?.setSize(bw, bh);
        this.compositeMaterial?.uniforms.uResolution.value.set(this.width, this.height);
        if (this.blurMaterial) this.blurMaterial.uniforms.uTexel.value.set(1 / bw, 1 / bh);
    }

    pass(material, target) {
        this.quad.material = material;
        this.renderer.setRenderTarget(target);
        this.renderer.clear();
        this.renderer.render(this.quadScene, this.quadCamera);
    }

    render(elapsed = 0) {
        if (!this.enabled || !this.sceneTarget) {
            this.renderer.setRenderTarget(null);
            this.renderer.render(this.scene, this.camera);
            return;
        }

        this.renderer.setRenderTarget(this.sceneTarget);
        this.renderer.clear();
        this.renderer.render(this.scene, this.camera);

        this.thresholdMaterial.uniforms.tDiffuse.value = this.sceneTarget.texture;
        this.pass(this.thresholdMaterial, this.brightTarget);

        this.blurMaterial.uniforms.tDiffuse.value = this.brightTarget.texture;
        this.blurMaterial.uniforms.uDirection.value.set(1, 0);
        this.pass(this.blurMaterial, this.blurTargetA);

        this.blurMaterial.uniforms.tDiffuse.value = this.blurTargetA.texture;
        this.blurMaterial.uniforms.uDirection.value.set(0, 1);
        this.pass(this.blurMaterial, this.blurTargetB);

        this.compositeMaterial.uniforms.tScene.value = this.sceneTarget.texture;
        this.compositeMaterial.uniforms.tBloom.value = this.blurTargetB.texture;
        this.compositeMaterial.uniforms.uBloom.value = this.bloomStrength;
        this.compositeMaterial.uniforms.uTime.value = elapsed;
        this.pass(this.compositeMaterial, null);
        this.renderer.setRenderTarget(null);
    }

    dispose() {
        [this.sceneTarget, this.brightTarget, this.blurTargetA, this.blurTargetB].forEach(t => t?.dispose());
        [this.thresholdMaterial, this.blurMaterial, this.compositeMaterial].forEach(m => m?.dispose());
        this.quadGeometry?.dispose();
    }
}
