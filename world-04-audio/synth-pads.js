// Color OS / OSH Launcher es para lanzar una app rápidamente.
export class SynthPads {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
        this.pads = [];
    }

    init() {
        const keys = [
            { id: 'A4', freq: 440, color: 0x00f3ff, pos: new THREE.Vector3(-2, 0, -3) },
            { id: 'C5', freq: 523.25, color: 0xffaa00, pos: new THREE.Vector3(0, 0, -3) },
            { id: 'E5', freq: 659.25, color: 0xff0055, pos: new THREE.Vector3(2, 0, -3) }
        ];

        keys.forEach(key => {
            const geo = new THREE.BoxGeometry(2, 1, 0.6);
            const mat = new THREE.MeshStandardMaterial({
                color: key.color, emissive: key.color, emissiveIntensity: 0.4, metalness: 0.2, roughness: 0.3
            });
            const pad = new THREE.Mesh(geo, mat);
            pad.name = 'synth-pad-' + key.id;
            pad.userData.freq = key.freq;
            pad.userData.active = false;
            pad.position.copy(key.pos);
            pad.position.y += 6;
            this.scene.add(pad);
            this.pads.push(pad);
        });

        // Desactivar depués de 3 s
        setTimeout(() => {
            this.pads.forEach(p => {
                if (p.userData.active) p.userData.active = false;
            });
        }, 3000);
    }

    press(pad) {
        if (!pad) return;
        pad.userData.active = true;
        pad.userData.lastPress = performance.now();
    }

    update(delta) {
        this.pads.forEach(p => {
            const age = performance.now() - (p.userData.lastPress || 0);
            const pulse = p.userData.active ? Math.sin(age * 8) * 0.04 + 0.08 : 0;
            p.scale.y = 1 + pulse;
        });
    }

    dispose() {
        this.pads.forEach(p => this.scene.remove(p));
        this.pads = [];
    }
}
