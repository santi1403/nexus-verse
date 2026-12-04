export class SynthwaveHUD {
    constructor() {
        this.hudElement = null;
    }

    init() {
        if (document.getElementById('synthwave-hud-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'synthwave-hud-overlay';
        overlay.innerHTML = `
            <div class="synth-panel-hud">
                <h3>🏎️ SYNTHWAVE // F-ZERO RACER</h3>
                <div class="synth-status-grid">
                    <div>VELOCIDAD: <span class="val-cyan" id="speed-val">850 KM/H</span></div>
                    <div>ESTADO: <span class="val-green">PROPULSIÓN ESTABLE</span></div>
                </div>
                <div class="synth-guide">
                    Usa <strong>[A, D]</strong> o <strong>[◄, ►]</strong> para maniobrar la nave a velocidad hipercrónica.
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.innerHTML = `
            #synthwave-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                pointer-events: none;
                font-family: 'Courier New', Courier, monospace;
            }
            .synth-panel-hud {
                background: rgba(10, 2, 20, 0.85);
                border: 1px solid #ff007f;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 20px rgba(255, 0, 127, 0.3);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 340px;
            }
            .synth-panel-hud h3 {
                color: #ff007f;
                font-size: 0.95rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(255,0,127,0.3);
                padding-bottom: 5px;
            }
            .synth-status-grid {
                font-size: 0.8rem;
                display: flex;
                flex-direction: column;
                gap: 5px;
                margin-bottom: 10px;
            }
            .val-green { color: #00ff66; font-weight: bold; }
            .val-cyan { color: #00f3ff; font-weight: bold; }
            .synth-guide {
                font-size: 0.75rem;
                background: rgba(255, 0, 127, 0.1);
                border-left: 2px solid #00f3ff;
                padding: 8px;
                color: #f0d0e0;
            }
        `;
        document.head.appendChild(style);
        this.hudElement = overlay;
    }

    updateSpeed(speed) {
        const speedEl = document.getElementById('speed-val');
        if (speedEl) {
            speedEl.textContent = `${Math.floor(speed * 30)} KM/H`;
        }
    }

    dispose() {
        if (this.hudElement) {
            this.hudElement.remove();
        }
    }
}