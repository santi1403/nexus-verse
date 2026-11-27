export class HackingTerminal {
    constructor(config) {
        this.config = config;
        this.hudElement = null;
        this.onScan = null;
        this.onBreach = null;
        this.accumulator = 0;
        this.maxLines = 7;
    }

    init({ onScan, onBreach, bootLines } = {}) {
        if (document.getElementById('hacking-hud-overlay')) return;
        this.onScan = onScan || null;
        this.onBreach = onBreach || null;

        const overlay = document.createElement('div');
        overlay.id = 'hacking-hud-overlay';
        overlay.innerHTML = `
            <div class="hacking-panel-hud">
                <h3>☠ NEXUS QUANTUM HACK // ROOT SHELL</h3>
                <div class="hacking-grid">
                    <div>NODOS: <span class="val-cyan" id="hk-nodes">0</span></div>
                    <div>ENLACES: <span class="val-green" id="hk-links">0</span></div>
                    <div>COMPROMETIDOS: <span class="val-red" id="hk-pwned">0</span></div>
                    <div>INTEGRIDAD: <span class="val-yellow" id="hk-integrity">100%</span></div>
                </div>
                <div class="hacking-bar"><div id="hk-integrity-bar" class="hacking-bar-fill"></div></div>
                <div class="hacking-log" id="hk-log" aria-live="polite"></div>
                <div class="hacking-buttons">
                    <button type="button" id="hk-scan">◈ ESCANEAR</button>
                    <button type="button" id="hk-breach">☠ INTRUSIÓN</button>
                </div>
                <div class="hacking-guide">
                    Arrastra para orbitar la red · Rueda para zoom · Los nodos rojos están comprometidos.
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'hacking-hud-style';
        style.innerHTML = `
            #hacking-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                font-family: 'Courier New', Courier, monospace;
            }
            .hacking-panel-hud {
                background: rgba(10, 2, 10, 0.88);
                border: 1px solid #ff2244;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 24px rgba(255, 34, 68, 0.28);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 355px;
            }
            .hacking-panel-hud h3 {
                color: #ff2244;
                font-size: 0.88rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(255, 34, 68, 0.35);
                padding-bottom: 5px;
                text-shadow: 0 0 10px rgba(255, 34, 68, 0.65);
            }
            .hacking-grid {
                font-size: 0.77rem;
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 4px 10px;
                margin-bottom: 8px;
            }
            .val-cyan { color: #22e0ff; font-weight: bold; }
            .val-green { color: #00ff66; font-weight: bold; }
            .val-red { color: #ff2244; font-weight: bold; }
            .val-yellow { color: #f3e600; font-weight: bold; }
            .hacking-bar {
                height: 6px;
                background: rgba(255, 255, 255, 0.07);
                border: 1px solid rgba(0, 243, 255, 0.25);
                border-radius: 3px;
                overflow: hidden;
                margin-bottom: 10px;
            }
            .hacking-bar-fill {
                height: 100%;
                width: 100%;
                background: linear-gradient(90deg, #00ff66, #f3e600, #ff2244);
                transition: width 0.25s linear;
            }
            .hacking-log {
                height: 116px;
                overflow: hidden;
                display: flex;
                flex-direction: column;
                justify-content: flex-end;
                gap: 2px;
                background: rgba(0, 255, 136, 0.05);
                border-left: 2px solid #00ff66;
                padding: 7px 8px;
                font-size: 0.67rem;
                line-height: 1.35;
                margin-bottom: 10px;
            }
            .hacking-line {
                color: #8fe9b8;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                animation: hacking-in 0.25s ease-out;
            }
            .hacking-line.alert { color: #ff667f; }
            .hacking-line.warn { color: #f3e600; }
            .hacking-line.scan { color: #22e0ff; }
            @keyframes hacking-in {
                from { opacity: 0; transform: translateX(-6px); }
                to { opacity: 1; transform: translateX(0); }
            }
            .hacking-buttons {
                display: flex;
                gap: 8px;
                margin-bottom: 9px;
            }
            .hacking-buttons button {
                flex: 1;
                background: rgba(255, 34, 68, 0.1);
                border: 1px solid #ff2244;
                color: #ff8fa1;
                padding: 7px 8px;
                font-family: inherit;
                font-size: 0.72rem;
                font-weight: bold;
                letter-spacing: 1px;
                border-radius: 4px;
                cursor: pointer;
                transition: all 0.2s;
            }
            .hacking-buttons button:hover {
                background: #ff2244;
                color: #16020a;
            }
            .hacking-guide {
                font-size: 0.68rem;
                line-height: 1.4;
                color: #b98fa2;
            }
        `;
        document.head.appendChild(style);

        document.getElementById('hk-scan').addEventListener('click', () => this.onScan?.());
        document.getElementById('hk-breach').addEventListener('click', () => this.onBreach?.());

        this.hudElement = overlay;

        (bootLines || this.config.terminal?.bootLines || []).forEach(line => {
            this.pushLog(line, 'scan');
        });
    }

    pushLog(message, level = 'info') {
        const log = document.getElementById('hk-log');
        if (!log) return;

        const now = new Date();
        const stamp = [now.getHours(), now.getMinutes(), now.getSeconds()]
            .map(value => String(value).padStart(2, '0'))
            .join(':');

        const line = document.createElement('div');
        line.className = 'hacking-line ' + level;
        line.textContent = '[' + stamp + '] ' + message;
        log.appendChild(line);

        while (log.children.length > this.maxLines) {
            log.removeChild(log.firstChild);
        }
    }

    update(state, delta) {
        this.accumulator += delta;
        if (this.accumulator < 0.2) return;
        this.accumulator = 0;

        const nodes = document.getElementById('hk-nodes');
        const links = document.getElementById('hk-links');
        const pwned = document.getElementById('hk-pwned');
        const integrity = document.getElementById('hk-integrity');
        const bar = document.getElementById('hk-integrity-bar');

        if (nodes) nodes.textContent = String(state.totalNodes);
        if (links) links.textContent = String(state.totalLinks);
        if (pwned) pwned.textContent = String(state.compromised);
        if (integrity) integrity.textContent = Math.round(state.integrity) + '%';
        if (bar) bar.style.width = Math.max(0, Math.min(100, state.integrity)) + '%';
    }

    dispose() {
        if (this.hudElement) {
            this.hudElement.remove();
            this.hudElement = null;
        }
    }
}
