export class HackingTerminal {
    constructor() {
        this.terminalElement = null;
        this.logs = [
            "INITIALIZING QUANTUM KERNEL...",
            "BYPASSING ZKP FIREWALL...",
            "DECRYPTING NEURAL MATRIX 256-BIT...",
            "ACCESS GRANTED: WELCOME TO NEXUS ROOT"
        ];
    }

    init() {
        if (document.getElementById('hacking-terminal-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'hacking-terminal-overlay';
        overlay.innerHTML = `
            <div class="hack-panel-hud">
                <h3>💻 NEXUS // QUANTUM HACKING INTERFACE</h3>
                <div class="terminal-box" id="terminal-output">
                    > INITIALIZING QUANTUM KERNEL...<br>
                    > ESTABLECIENDO TÚNEL ENCRIPTADO...<br>
                    > ESTADO: <span class="val-green">NODOS CUÁNTICOS SINCRONIZADOS</span>
                </div>
                <div class="hack-guide">
                    Sistema de seguridad activo. Inyección cuántica en proceso.
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.innerHTML = `
            #hacking-terminal-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                pointer-events: none;
                font-family: 'Courier New', Courier, monospace;
            }
            .hack-panel-hud {
                background: rgba(2, 20, 10, 0.88);
                border: 1px solid #00ff66;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 20px rgba(0, 255, 102, 0.3);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 360px;
            }
            .hack-panel-hud h3 {
                color: #00ff66;
                font-size: 0.95rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(0,255,102,0.3);
                padding-bottom: 5px;
            }
            .terminal-box {
                font-size: 0.75rem;
                background: rgba(0, 0, 0, 0.6);
                border: 1px dashed rgba(0, 255, 102, 0.4);
                padding: 8px;
                color: #00ff66;
                height: 70px;
                overflow: hidden;
                margin-bottom: 10px;
                line-height: 1.2;
            }
            .val-green { color: #00ff66; font-weight: bold; }
            .hack-guide {
                font-size: 0.75rem;
                background: rgba(0, 255, 102, 0.1);
                border-left: 2px solid #00ff66;
                padding: 8px;
                color: #d0f0d0;
            }
        `;
        document.head.appendChild(style);
        this.terminalElement = overlay;
    }

    dispose() {
        if (this.terminalElement) {
            this.terminalElement.remove();
        }
    }
}