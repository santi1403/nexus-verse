// Corona solar: anillos de rayos difractados alrededor del Sol.
export class SunCorona {
    constructor(scene, sunGroup) {
        this.scene = scene;
        this.sunGroup = sunGroup;
        this.layers = [];
    }

    init() {
        const sun = this.sunGroup.children.find(c => c.name === 'sun-mesh') || this.sunGroup.children[0];
        let radius = 6.0;
        if (sun && sun.geometry) {
            radius = sun.geometry.boundingSphere ? sun.geometry.boundingSphere.radius : (sun.scale.x || 1) * 10;
        }

        for (const layer of [
            { z: 0.15, fade: 0.55 },
            { z: 0.25, fade: 0.35 },
            { z: 0.4, fade: 0.22 }
        ]) {
            const geo = new THREE.RingGeometry(radius * 1.2, radius * 1.22, 40);
            geo.rotateX(Math.PI / 2);
            const mat = new THREE.ShaderMaterial({
                uniforms: {
                    uTime: { value: 0 },
                    uFade: { value: layer.fade }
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
                    uniform float uFade;
                    varying vec2 vUv;
                    void main() {
                        float edge = smoothstep(0.02, 0.0, vUv.x);
                        float phase = sin((vUv.x - 0.5) * 20.0 + uTime * 1.5);
                        gl_FragColor = vec4(vec3(1.0, 0.75, 0.35) + phase * 0.3, edge * uFade);
                    }
                `,
                transparent: true,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                side: THREE.BackSide
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.z = layer.z;
            this.scene.add(mesh);
            this.layers.push({ mesh, mat });
        }
    }

    update(elapsed) {
        this.layers.forEach(layer => {
            layer.mat.uniforms.uTime.value = elapsed;
            layer.mesh.rotation.z += 0.012 * Math.sin(elapsed * 0.3 + this.layers.indexOf(layer));
        });
    }

    dispose() {
        this.layers.forEach(l => this.scene.remove(l.mesh));
        this.layers = [];
    }
}
