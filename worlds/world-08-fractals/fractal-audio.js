/**
 * Analizador armónico simulado.
 * Genera bandas bass/mid/treble coherentes sin abrir un AudioContext
 * (evita bloqueos de autoplay y mantiene el fractal siempre reactivo).
 */
export class FractalAudio {
    constructor() {
        this.bass = 0;
        this.mid = 0;
        this.treble = 0;
        this.enabled = true;
    }

    update(elapsed) {
        if (!this.enabled) {
            this.bass = 0.25;
            this.mid = 0.2;
            this.treble = 0.15;
            return this.getBands();
        }

        const beat = Math.pow(Math.max(0, Math.sin(elapsed * 1.1)), 4);
        this.bass = 0.22 + beat * 0.62;
        this.mid = 0.35 + Math.sin(elapsed * 0.73 + 1.2) * 0.22;
        this.treble = 0.28 + Math.sin(elapsed * 2.4 + 0.4) * 0.18 + Math.sin(elapsed * 5.7) * 0.06;

        this.bass = THREE.MathUtils.clamp(this.bass, 0, 1);
        this.mid = THREE.MathUtils.clamp(this.mid, 0, 1);
        this.treble = THREE.MathUtils.clamp(this.treble, 0, 1);
        return this.getBands();
    }

    getBands() {
        return { bass: this.bass, mid: this.mid, treble: this.treble };
    }

    dispose() {
        this.enabled = false;
    }
}
