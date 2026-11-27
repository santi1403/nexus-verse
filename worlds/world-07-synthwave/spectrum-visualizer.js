// Visualizador de espectro de audio 2D colgante sobre la pista
export class SpectrumVisualizer {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.bars = [];
        this.bands = 64;
    }

    init() {
        this.canvas = document.createElement('canvas');
        this.canvas.id = 'spectrum-visualizer';
        this.canvas.style.position = 'fixed';
        this.canvas.style.top = '80px';
        this.canvas.style.left = '50%';
        this.canvas.style.transform = 'translateX(-50%)';
        this.canvas.style.zIndex = '25';
        this.canvas.style.pointerEvents = 'none';
        document.body.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
        this.resize = () => {
            this.canvas.width = Math.min(this.canvas.parentElement.clientWidth, 1024);
            this.canvas.height = 120;
        };
        this.resize();
        window.addEventListener('resize', this.resize);
        this.resize();
    }

    resize() {}

    update(freqs) {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        if (w === 0 || h === 0) return;
        ctx.clearRect(0, 0, w, h);
        const bandW = w / this.bands;
        for (let i = 0; i < this.bands; i++) {
            const v = freqs ? freqs[i * 4] || 0 : 0;
            const barH = Math.min(v / 100, 1) * h;
            const x = i * bandW;
            const grad = ctx.createLinearGradient(x, 0, x, h);
            grad.addColorStop(0, '#ff2d95');
            grad.addColorStop(1, '#8a2be2');
            ctx.fillStyle = grad;
            ctx.fillRect(x, h - barH, bandW - 2, barH);
        }
    }

    dispose() {
        window.removeEventListener('resize', this.resize);
        this.canvas?.remove();
        this.canvas = null;
    }
}
