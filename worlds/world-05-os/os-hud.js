export class OSHUD {
    constructor() {
        this.hudElement = null;
    }

    init() {
        if (document.getElementById('os-hud-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'os-hud-overlay';
        overlay.innerHTML = `
            <div class="os-panel-hud">
                <h3>💻 NEXUS-OS // QUANTUM DESKTOP</h3>
                <div class="os-status-grid">
                    <div>ESTADO: <span class="val-green">NÚCLEO ESTABLE</span></div>
                    <div>SESIÓN: <span class="val-cyan">ROOT_ADMIN</span></div>
                </div>
                <div class="os-guide">
                    Usa <strong>[W, A, S, D]</strong> para moverte por el escritorio y examinar los terminales holográficos.
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'os-hud-style';
        style.innerHTML = `
            #os-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                pointer-events: none;
                font-family: 'Courier New', Courier, monospace;
            }
            .os-panel-hud {
                background: rgba(4, 8, 24, 0.85);
                border: 1px solid #00f3ff;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 20px rgba(0, 243, 255, 0.25);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 340px;
            }
            .os-panel-hud h3 {
                color: #00f3ff;
                font-size: 0.95rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(0,243,255,0.3);
                padding-bottom: 5px;
            }
            .os-status-grid {
                font-size: 0.8rem;
                display: flex;
                flex-direction: column;
                gap: 5px;
                margin-bottom: 10px;
            }
            .val-green { color: #00ff66; font-weight: bold; }
            .val-cyan { color: #00f3ff; font-weight: bold; }
            .os-guide {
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