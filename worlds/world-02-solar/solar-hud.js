export class SolarHUD {
    constructor() {
        this.hudElement = null;
    }

    init() {
        if (document.getElementById('solar-hud-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'solar-hud-overlay';
        overlay.innerHTML = `
            <div class="solar-panel-hud">
                <h3>🪐 SISTEMA SOLAR // MODO ORBITAL</h3>
                <div class="telemetry-grid">
                    <div>ESTADO: <span class="val-green">ACTIVO</span></div>
                    <div>VELOCIDAD NAVE: <span id="hud-speed" class="val-cyan">0.0 km/s</span></div>
                    <div>ESCALA TEMPORAL: <span class="val-yellow">1.0x KEPLER</span></div>
                </div>
                <div class="target-info" id="target-telemetry">
                    SELECCIONA O ACÉRCATE A UN CUERPO CELESTE
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        // Estilos CSS inyectados para el HUD solar
        const style = document.createElement('style');
        style.id = 'solar-hud-style';
        style.innerHTML = `
            #solar-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                pointer-events: none;
                font-family: 'Courier New', Courier, monospace;
            }
            .solar-panel-hud {
                background: rgba(4, 8, 24, 0.82);
                border: 1px solid #00f3ff;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 20px rgba(0, 243, 255, 0.25);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 320px;
            }
            .solar-panel-hud h3 {
                color: #00f3ff;
                font-size: 0.95rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(0,243,255,0.3);
                padding-bottom: 5px;
            }
            .telemetry-grid {
                font-size: 0.8rem;
                display: flex;
                flex-direction: column;
                gap: 5px;
                margin-bottom: 10px;
            }
            .val-green { color: #00ff66; font-weight: bold; }
            .val-cyan { color: #00f3ff; font-weight: bold; }
            .val-yellow { color: #f3e600; font-weight: bold; }
            .target-info {
                font-size: 0.75rem;
                background: rgba(0, 243, 255, 0.08);
                border-left: 2px solid #ff0055;
                padding: 8px;
                color: #d0e0f0;
            }
        `;
        document.head.appendChild(style);
        this.hudElement = overlay;
    }

    update(speed, nearestBody) {
        const speedEl = document.getElementById('hud-speed');
        const targetEl = document.getElementById('target-telemetry');

        if (speedEl) speedEl.innerText = `${speed.toFixed(1)} km/s`;
        if (targetEl && nearestBody) {
            targetEl.innerHTML = `
                <strong>${nearestBody.name}</strong><br>
                TIPO: ${nearestBody.type}<br>
                MASA: ${nearestBody.telemetry.mass}<br>
                TEMP: ${nearestBody.telemetry.surfaceTemp}
            `;
        }
    }

    dispose() {
        if (this.hudElement) {
            this.hudElement.remove();
        }
    }
}