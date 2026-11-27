// Módulo de atmósfera: sonido se reduce o intensifica como estado de ánimo, con zumbidor de candles.
export class LightingMoods {
    constructor(scene) {
        this.scene = scene;
        this.moods = ['calm', 'dramatic', 'slow'];
        this.current = 0;
        this.time = 0;
        this.params = {
            calm: { intensity: 0.9, speed: 0.03, flicker: 0.0 },
            dramatic: { intensity: 1.4, speed: 0.0, flicker: 0.15 },
            slow: { intensity: 0.7, speed: 0.02, flicker: 0.08 }
        };
        this.moodLights = new Map();
        this.target = null;
        this.moving = false;
    }

    init() {
        this.scene.children.filter(c => c.isLight).forEach(light => {
            if (this.target === null) this.target = light;
        });
        // Luz extra: standpoint flotante
        const drift = new THREE.PointLight(0x7d00ff, 1.0, 20);
        drift.position.set(30, 6, -10);
        this.scene.add(drift);
        this.driftLight = drift;
        this.setMood(0);
    }

    setMood(index) {
        this.current = ((index % 3) + 3) % 3;
        const p = this.params[this.moods[this.current]];
        if (this.target && p.intensity !== undefined) {
            this.moving = Math.abs(this.target.intensity - p.intensity) > 0.05;
        }
    }

    update(delta) {
        this.time += delta;
        const p = this.params[this.moods[this.current]];

        if (this.target && p.intensity !== undefined && this.moving) {
            const step = Math.min(delta * 0.7, Math.abs(p.intensity - this.target.intensity));
            this.target.intensity += Math.sign(p.intensity - this.target.intensity) * step;
            this.moving = Math.abs(p.intensity - this.target.intensity) > 0.02;
        }

        if (p.flicker > 0 && this.driftLight) {
            this.driftLight.intensity = 1.0 + Math.sin(this.time * 7) * 0.3 * p.flicker;
        }
    }

    dispose() {
        if (this.driftLight) this.scene.remove(this.driftLight);
    }
}
