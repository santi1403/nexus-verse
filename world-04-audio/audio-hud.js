export class AudioHUD {
    constructor(audioAnalyzer) {
        this.analyzer = audioAnalyzer;
        this.hudElement = null;
    }

    init() {
        if (document.getElementById('audio-hud-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'audio-hud-overlay';
        overlay.innerHTML = `
            <div class="audio-panel-hud">
                <h3>🔊 NEXUS // AUDIO SPECTRUM</h3>
                <div class="audio-status">ESTADO: <span id="audio-state-text" class="val-magenta">EN PAUSA (SILENCIO)</span></div>
                <button id="toggle-audio-btn" class="audio-btn">▶ ACTIVAR SINTETIZADOR</button>
                <div class="spectrum-bars">
                    <div class="spec-bar" id="bar-bass">BASS</div>
                    <div class="spec-bar" id="bar-mid">MID</div>
                    <div class="spec-bar" id="bar-treble">TREBLE</div>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'audio-hud-style';
        style.innerHTML = `
            #audio-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                font-family: 'Courier New', Courier, monospace;
            }
            .audio-panel-hud {
                background: rgba(4, 8, 24, 0.85);
                border: 1px solid #00f3ff;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 20px rgba(0, 243, 255, 0.25);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 320px;
            }
            .audio-panel-hud h3 {
                color: #00f3ff;
                font-size: 0.95rem;
                margin-bottom: 8px;
                border-bottom: 1px solid rgba(0,243,255,0.3);
                padding-bottom: 4px;
            }
            .audio-status {
                font-size: 0.75rem;
                margin-bottom: 12px;
            }
            .val-magenta { color: #ff0055; font-weight: bold; }
            .val-green { color: #00ff66; font-weight: bold; }
            .audio-btn {
                background: rgba(0, 243, 255, 0.15);
                border: 1px solid #00f3ff;
                color: #00f3ff;
                padding: 8px 12px;
                width: 100%;
                font-family: inherit;
                font-size: 0.8rem;
                font-weight: bold;
                cursor: pointer;
                border-radius: 4px;
                transition: all 0.2s;
                margin-bottom: 12px;
            }
            .audio-btn:hover {
                background: #00f3ff;
                color: #03030a;
            }
            .spectrum-bars {
                display: flex;
                justify-content: space-between;
                font-size: 0.7rem;
                text-align: center;
            }
            .spec-bar {
                background: rgba(255, 255, 255, 0.08);
                border: 1px solid rgba(0, 243, 255, 0.3);
                padding: 6px;
                width: 30%;
                border-radius: 3px;
            }
        `;
        document.head.appendChild(style);

        document.getElementById('toggle-audio-btn').addEventListener('click', () => {
            const stateText = document.getElementById('audio-state-text');
            const btn = document.getElementById('toggle-audio-btn');
            
            if (!this.analyzer.isPlaying) {
                this.analyzer.startSynthesizer();
                stateText.textContent = 'ACTIVO (SINTETIZADOR)';
                stateText.className = 'val-green';
                btn.textContent = '⏹ DETENER AUDIO';
            } else {
                this.analyzer.stop();
                stateText.textContent = 'EN PAUSA (SILENCIO)';
                stateText.className = 'val-magenta';
                btn.textContent = '▶ ACTIVAR SINTETIZADOR';
            }
        });

        this.hudElement = overlay;
    }

    dispose() {
        if (this.hudElement) {
            this.hudElement.remove();
        }
    }
}