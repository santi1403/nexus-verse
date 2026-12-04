export class FluidHUD {
    constructor() {
        this.hudElement = null;
    }

    init() {
        if (document.getElementById('fluid-hud-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'fluid-hud-overlay';
        overlay.innerHTML = `
            <div class="fluid-panel-hud">
                <h3>💧 NEXUS // FLUID DYNAMICS</h3>
                <div class="fluid-status-grid">
                    <div>PARTÍCULAS: <span class="val-cyan">1,500</span></div>
                    <div>ESTADO: <span class="val-green">FLUJO ACTIVO</span></div>
                </div>
                <div class="fluid-guide">
                    Simulación física en tiempo real mediante cálculos de vectores en GLSL.
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.innerHTML = `
            #fluid-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                pointer-events: none;
                font-family: 'Courier New', Courier, monospace;
            }
            .fluid-panel-hud {
                background: rgba(4, 8, 24, 0.85);
                border: 1px solid #00f3ff;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 20px rgba(0, 243, 255, 0.25);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 340px;
            }
            .fluid-panel-hud h3 {
                color: #00f3ff;
                font-size: 0.95rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(0,243,255,0.3);
                padding-bottom: 5px;
            }
            .fluid-status-grid {
                font-size: 0.8rem;
                display: flex;
                flex-direction: column;
                gap: 5px;
                margin-bottom: 10px;
            }
            .val-green { color: #00ff66; font-weight: bold; }
            .val-cyan { color: #00f3ff; font-weight: bold; }
            .fluid-guide {
                font-size: 0.75rem;
                background: rgba(0, 243, 255, 0.08);
                border-left: 2px solid #f3e600;
                padding: 8px;
                color: #d0e0f0;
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