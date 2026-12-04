export class SatelliteHUD {
    constructor() {
        this.hudElement = null;
    }

    init() {
        if (document.getElementById('satellite-hud-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'satellite-hud-overlay';
        overlay.innerHTML = `
            <div class="sat-panel-hud">
                <h3>🛰️ NEXUS // GLOBAL SATELLITE TRACKER</h3>
                <div class="sat-status-grid">
                    <div>ÓRBITAS ACTIVAS: <span class="val-cyan">60 SATÉLITES LEO</span></div>
                    <div>ESTADO: <span class="val-green">ENLACE CUÁNTICO SEGURO</span></div>
                </div>
                <div class="sat-guide">
                    Visualización en tiempo real de constelaciones orbitales y telemetría global.
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.innerHTML = `
            #satellite-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                pointer-events: none;
                font-family: 'Courier New', Courier, monospace;
            }
            .sat-panel-hud {
                background: rgba(2, 12, 27, 0.85);
                border: 1px solid #00f3ff;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 20px rgba(0, 243, 255, 0.3);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 340px;
            }
            .sat-panel-hud h3 {
                color: #00f3ff;
                font-size: 0.95rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(0,243,255,0.3);
                padding-bottom: 5px;
            }
            .sat-status-grid {
                font-size: 0.8rem;
                display: flex;
                flex-direction: column;
                gap: 5px;
                margin-bottom: 10px;
            }
            .val-green { color: #00ff66; font-weight: bold; }
            .val-cyan { color: #00f3ff; font-weight: bold; }
            .sat-guide {
                font-size: 0.75rem;
                background: rgba(0, 243, 255, 0.1);
                border-left: 2px solid #ff00ff;
                padding: 8px;
                color: #d0f0f0;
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