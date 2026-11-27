export class SynthwaveHUD {
    constructor() {
        this.hudElement = null;
        this.onToggleAuto = null;
        this.onReset = null;
        this.updateAccumulator = 0;
    }

    init({ onToggleAuto, onReset } = {}) {
        if (document.getElementById('synthwave-hud-overlay')) return;
        this.onToggleAuto = onToggleAuto || null;
        this.onReset = onReset || null;

        const overlay = document.createElement('div');
        overlay.id = 'synthwave-hud-overlay';
        overlay.innerHTML = `
            <div class="synthwave-panel-hud">
                <h3>🏁 SYNTHWAVE GP // NEO-TOKYO OVERDRIVE</h3>
                <div class="synthwave-speedo">
                    <span id="sw-speed">0</span><small>KM/H</small>
                </div>
                <div class="synthwave-bar"><div id="sw-speed-bar" class="synthwave-bar-fill"></div></div>
                <div class="synthwave-grid">
                    <div>VUELTA: <span class="val-yellow" id="sw-lap">1</span></div>
                    <div>PISTA: <span class="val-cyan" id="sw-progress">0%</span></div>
                    <div>AUTOPILOTO: <span class="val-green" id="sw-auto">ON</span></div>
                </div>
                <div class="synthwave-buttons">
                    <button id="sw-toggle-auto" type="button">AUTOPILOTO</button>
                    <button id="sw-reset" type="button">REINICIAR</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'synthwave-hud-style';
        style.innerHTML = `
            #synthwave-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                font-family: 'Courier New', Courier, monospace;
            }
            .synthwave-panel-hud {
                background: rgba(20, 3, 36, 0.86);
                border: 1px solid #ff2d95;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 24px rgba(255, 45, 149, 0.28);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 330px;
            }
            .synthwave-panel-hud h3 {
                color: #ff2d95;
                font-size: 0.86rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(255, 45, 149, 0.35);
                padding-bottom: 5px;
            }
            .synthwave-speedo {
                display: flex;
                align-items: baseline;
                gap: 8px;
                color: #00f3ff;
                text-shadow: 0 0 12px rgba(0, 243, 255, 0.8);
                margin-bottom: 8px;
            }
            .synthwave-speedo span {
                font-size: 2.2rem;
                font-weight: bold;
                line-height: 1;
            }
            .synthwave-speedo small {
                font-size: 0.72rem;
                letter-spacing: 2px;
            }
            .synthwave-bar {
                height: 8px;
                background: rgba(255, 255, 255, 0.08);
                border: 1px solid rgba(255, 45, 149, 0.45);
                border-radius: 4px;
                overflow: hidden;
                margin-bottom: 12px;
            }
            .synthwave-bar-fill {
                height: 100%;
                width: 0%;
                background: linear-gradient(90deg, #00f3ff, #ff2d95, #ffe066);
                transition: width 0.12s linear;
            }
            .synthwave-grid {
                font-size: 0.78rem;
                display: flex;
                flex-direction: column;
                gap: 5px;
                margin-bottom: 12px;
            }
            .val-yellow { color: #f3e600; font-weight: bold; }
            .val-cyan { color: #00f3ff; font-weight: bold; }
            .val-green { color: #00ff66; font-weight: bold; }
            .synthwave-buttons {
                display: flex;
                gap: 8px;
            }
            .synthwave-buttons button {
                flex: 1;
                background: rgba(255, 45, 149, 0.12);
                border: 1px solid #ff2d95;
                color: #ff9ac9;
                padding: 7px 8px;
                font-family: inherit;
                font-size: 0.7rem;
                font-weight: bold;
                letter-spacing: 1px;
                border-radius: 4px;
                cursor: pointer;
                transition: all 0.2s;
            }
            .synthwave-buttons button:hover {
                background: #ff2d95;
                color: #180322;
            }
        `;
        document.head.appendChild(style);

        document.getElementById('sw-toggle-auto').addEventListener('click', () => {
            this.onToggleAuto?.();
        });
        document.getElementById('sw-reset').addEventListener('click', () => {
            this.onReset?.();
        });

        this.hudElement = overlay;
    }

    update(state, delta) {
        this.updateAccumulator += delta;
        if (this.updateAccumulator < 0.08) return;
        this.updateAccumulator = 0;

        const speedEl = document.getElementById('sw-speed');
        const barEl = document.getElementById('sw-speed-bar');
        const lapEl = document.getElementById('sw-lap');
        const progressEl = document.getElementById('sw-progress');
        const autoEl = document.getElementById('sw-auto');

        const displaySpeed = Math.round(state.speed * 7.4);
        if (speedEl) speedEl.textContent = String(displaySpeed);
        if (barEl) barEl.style.width = Math.round((state.speed / state.maxSpeed) * 100) + '%';
        if (lapEl) lapEl.textContent = String(state.lap);
        if (progressEl) progressEl.textContent = Math.round(state.progress * 100) + '%';
        if (autoEl) {
            autoEl.textContent = state.autoPilot ? 'ON' : 'OFF';
            autoEl.className = state.autoPilot ? 'val-green' : 'val-yellow';
        }
    }

    dispose() {
        if (this.hudElement) {
            this.hudElement.remove();
            this.hudElement = null;
        }
    }
}
