/**
 * NEXUS-VERSE // Modo foto (F9 captura PNG, F10 oculta el HUD)
 */
export class PhotoMode {
    constructor(engine) {
        this.engine = engine;
        this.hudHidden = false;
    }

    init() {
        this.onKeyDown = event => {
            if (event.code === 'F9') {
                event.preventDefault();
                this.capture();
            }
            if (event.code === 'F10') {
                event.preventDefault();
                this.toggleHud();
            }
        };
        window.addEventListener('keydown', this.onKeyDown);
    }

    toggleHud() {
        this.hudHidden = !this.hudHidden;
        document.body.classList.toggle('hide-hud', this.hudHidden);
        const banner = document.createElement('div');
        banner.className = 'photo-toast';
        banner.textContent = this.hudHidden ? 'HUD OCULTO · F10 para mostrar' : 'HUD VISIBLE';
        document.body.appendChild(banner);
        setTimeout(() => banner.remove(), 1600);
        return this.hudHidden;
    }

    capture() {
        const renderer = this.engine.renderer;
        // Render fresco inmediatamente antes de leer el buffer
        this.engine.postProcessing.render(this.engine.simTime);
        const gl = renderer.domElement.getContext('webgl') || renderer.domElement.getContext('webgl2');
        if (!gl) return null;
        const w = gl.drawingBufferWidth;
        const h = gl.drawingBufferHeight;
        const pixels = new Uint8Array(w * h * 4);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

        const flipped = new Uint8ClampedArray(w * h * 4);
        for (let y = 0; y < h; y++) {
            const src = (h - 1 - y) * w * 4;
            flipped.set(pixels.subarray(src, src + w * 4), y * w * 4);
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').putImageData(new ImageData(flipped, w, h), 0, 0);
        const dataUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.href = dataUrl;
        const world = this.engine.activeEntry ? this.engine.activeEntry.id : 0;
        a.download = `nexus-verse-world-${String(world).padStart(2, '0')}-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();

        const toast = document.createElement('div');
        toast.className = 'photo-toast';
        toast.textContent = '📸 CAPTURA GUARDADA · ' + a.download;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2200);
        this.engine.audioBus.playTone({ frequency: 1200, type: 'triangle', duration: 0.12, gain: 0.1 });
        return dataUrl;
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        document.body.classList.remove('hide-hud');
    }
}
