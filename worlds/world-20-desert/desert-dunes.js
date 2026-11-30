// Dunas procedurales: malla desplazada en JS y shader que anima la arena
export class DesertDunes {
    constructor(scene, config, palette, vertShader, fragShader) {
        this.scene = scene;
        this.config = config;
        this.palette = palette;
        this.vertShader = vertShader;
        this.fragShader = fragShader;
        this.mesh = null;
    }

    init() {
        const cfg = this.config;
        const geo = new THREE.PlaneGeometry(cfg.size, cfg.size, cfg.segments, cfg.segments);
        geo.rotateX(-Math.PI / 2);
        const positions = geo.attributes.position;
        const f = cfg.frequency;
        const a = cfg.amplitude;

        for (let i = 0; i < positions.count; i++) {
            const x = positions.getX(i);
            const z = positions.getZ(i);
            const y = Math.sin(x * f) * a
                + Math.cos(z * f * 1.3) * a * 0.65
                + Math.sin((x + z) * f * 0.55) * a * 0.4;
            positions.setY(i, y);
        }
        geo.computeVertexNormals();

        const mat = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uPulse: { value: 0 },
                uMode: { value: 0 },
                uColorA: { value: new THREE.Color(this.palette.primary) },
                uColorB: { value: new THREE.Color(this.palette.secondary) }
            },
            vertexShader: this.vertShader,
            fragmentShader: this.fragShader,
            side: THREE.DoubleSide,
            transparent: true
        });

        this.geometry = geo;
        this.material = mat;
        this.mesh = new THREE.Mesh(geo, mat);
        this.mesh.position.y = -3;
        this.scene.add(this.mesh);
    }

    update(delta, elapsed, pulse) {
        if (!this.material) return;
        this.material.uniforms.uTime.value = elapsed;
        this.material.uniforms.uPulse.value = pulse;
    }

    dispose() {
        this.scene.remove(this.mesh);
        this.geometry?.dispose();
        this.material?.dispose();
    }
}
