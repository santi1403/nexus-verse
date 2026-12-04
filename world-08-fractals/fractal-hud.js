export class FractalHUD {
    constructor() {
        this.hudElement = null;
    }

    init() {
        if (document.getElementById('fractal-hud-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'fractal-hud-overlay';
        overlay.innerHTML = `
            <div class="fractal-panel-hud">
                <h3>🌀 NEXUS // 3D FRACTAL EXPLORER</h3>
                <div class="fractal-status-grid">
                    <div>ALGORITMO: <span class="val-cyan">RAYMARCHING GPU</span></div>
                    <div>ESTADO: <span class="val-green">MATEMÁTICA PURA</span></div>
                </div>
                <div class="fractal-guide">
                    Usa la <strong>[Rueda del ratón]</strong> para ajustar la profundidad de escala del fractal en tiempo real.
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.innerHTML = `
            #fractal-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                pointer-events: none;
                font-family: 'Courier New', Courier, monospace;
            }
            .fractal-panel-hud {
                background: rgba(10, 2, 20, 0.85);
                border: 1px solid #ff00ff;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 20px rgba(255, 0, 255, 0.3);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 340px;
            }
            .fractal-panel-hud h3 {
                color: #ff00ff;
                font-size: 0.95rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(255,0,255,0.3);
                padding-bottom: 5px;
            }
            .fractal-status-grid {
                font-size: 0.8rem;
                display: flex;
                flex-direction: column;
                gap: 5px;
                margin-bottom: 10px;
            }
            .val-green { color: #00ff66; font-weight: bold; }
            .val-cyan { color: #00f3ff; font-weight: bold; }
            .fractal-guide {
                font-size: 0.75rem;
                background: rgba(255, 0, 255, 0.1);
                border-left: 2px solid #00f3ff;
                padding: 8px;
                color: #f0d0f0;
            }
        `;
        document.head.appendChild(style);
        this.hudElement = overlay;
    }

    dispose() {
        if (this.hudElement) {
            this.hudElement.remove();
        }
    }
}