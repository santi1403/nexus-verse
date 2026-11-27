// Puddles de color en la parte superior del fluido de la arenero
export class ColorPuddles {
    constructor(scene, camera, container, config) {
        this.scene = scene;
        this.camera = camera;
        this.container = container;
        this.puddles = [];
        this.puddleCount = 2;
    }

    init() {
        this.geo = new THREE.SphereGeometry(3.5, 16, 8);
        this.shaderTime = 0;
        const materials = [
            new THREE.MeshStandardMaterial({ color: 0x4f2dbb, transparent: true, opacity: 0.42, roughness: 0.05 }),
            new THREE.MeshStandardMaterial({ color: 0xe6634e, transparent: true, opacity: 0.42, roughness: 0.05 })
        ];

        for (let i = 0; i < this.puddleCount; i++) {
            const puddle = new THREE.Mesh(this.geo, materials[i % materials.length]);
            puddle.position.set(Math.sin(i * 2.1) * 9, 5.9, Math.cos(i * 1.7) * -7);
            puddle.userData.phase = Math.random() * 6.28;
            puddle.userData.slow = 0.7 + Math.random();
            this.scene.add(puddle);
            this.puddles.push(puddle);
        }

        // Fade suave por encima del fluido
        this.caption = document.createElement('div');
        this.caption.id = 'fluids-puddle-caption';
        this.caption.innerHTML = '💦 Colchones coloridos flotantes';
        this.caption.className = 'fluids-caption';
        document.body.appendChild(this.caption);
    }

    update(delta) {
        this.shaderTime += delta;
        this.puddles.forEach(p => {
            p.position.y = 5.9 + Math.sin(this.shaderTime * p.userData.slow + p.userData.phase) * 0.08;
            p.material.opacity = 0.42 + Math.sin(this.shaderTime * 0.4 + p.userData.phase) * 0.08;
        });
    }

    dispose() {
        this.puddles.forEach(p => this.scene.remove(p));
        this.puddles = [];
        this.caption?.remove();
    }
}
