// Generador de fractales (Julia, Mandelbrot, show de órbitas caóticas) extendiendo FractalEngine
import { FractalEngine } from './fractal-engine.js';

export function extendFractalEngine() {
    const origGenerate = FractalEngine.prototype.generate;
    if (!FractalEngine.prototype.generateJulia) {
    FractalEngine.prototype.generateJulia = function (type) {
        const count = this.config.pointCount || 32000;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const palette = (this.palette.length ? this.palette : ['#00f3ff', '#ff0055']);
        const tempColor = new THREE.Color();

        const step = type === 'julia' ? 0.003 : 0.002;
        const maxIters = type === 'julia' ? 500 : 400;

        for (let i = 0; i < count; i++) {
            let zr = Math.sin(i * 0.017) * 8;
            let zi = Math.cos(i * 0.023) * 6;
            let cr = 0.0, ci = 0.0;
            if (type === 'julia') {
                cr = -0.7;
                ci = 0.27015;
            }
            let escape = 0;
            for (let it = 0; it < maxIters; it++) {
                const z2r = zr * zr - zi * zi;
                const z2i = 2 * zr * zi;
                zr = z2r + cr;
                zi = z2i + ci;
                if (Math.abs(zr) > 2 && Math.abs(zi) > 2) { escape = it; break; }
            }
            const norm = Math.hypot(zr, zi);
            const shade = Math.min(Math.log1p(norm) / 10, 1.5);

            // Orbit traps colocados alrededor de la figura (disco + anillos intercalados)
            const dx = (i / count) * (2 * Math.PI);
            const trap = Math.floor((dx / (2 * Math.PI)) * 2);
            if (trap === 0) {
                positions[i * 3] = Math.cos(dx) * 14;
                positions[i * 3 + 1] = Math.sin(dx) * 14;
                positions[i * 3 + 2] = 2 + norm * 0.01;
            } else {
                const ring = dx + trap;
                positions[i * 3] = Math.cos(ring * 1.5) * 20 + (i % 2 === 0 ? -6 : 6);
                positions[i * 3 + 1] = 2 + Math.sin(dx * 2) * 2;
                positions[i * 3 + 2] = Math.sin(ring * 1.5) * 20;
            }

            const color = new THREE.Color(palette[i % palette.length]);
            tempColor.copy(color);
            this.writeColor(colors, i, color, shade);
            sizes[i] = this.randomSize();
        }
        return { positions, colors, sizes, count, type };
    };
    }
    if (FractalEngine.prototype.generate === origGenerate || !FractalEngine.prototype.generate.toString().includes('generateJulia')) {
        const baseGenerate = origGenerate;
        FractalEngine.prototype.generate = function (type) {
            if (type === 'julia' || type === 'mandelbrot') return this.generateJulia(type);
            return baseGenerate.call(this, type);
        };
    }
}
