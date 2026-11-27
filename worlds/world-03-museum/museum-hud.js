export class MuseumHUD {
    constructor() {
        this.hudElement = null;
    }

    init() {
        if (document.getElementById('museum-hud-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'museum-hud-overlay';
        overlay.innerHTML = `
            <div class="museum-panel-hud">
                <h3>🖼️ NEXUS GALLERY // GLSL ART</h3>
                <div class="museum-info-grid">
                    <div>ESTADO: <span class="val-green">EXHIBICIÓN ACTIVA</span></div>
                    <div>CURADOR: <span class="val-cyan">IA ARCHITECT</span></div>
                </div>
                <div class="exhibit-guide" id="current-exhibit-info">
                    ACÉRCATE A UNA OBRA PARA LEER SU DESCRIPCIÓN
                </div>
                <div class="mood-bar" id="museum-mood-bar">
                    <button id="mood-calm">Calm</button>
                    <button id="mood-dramatic">Dramático</button>
                    <button id="mood-slow">Slow</button>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        this.moodCalm = document.getElementById('mood-calm');
        this.moodDramatic = document.getElementById('mood-dramatic');
        this.moodSlow = document.getElementById('mood-slow');
        const style = document.createElement('style');
        style.id = 'museum-hud-style';
        style.innerHTML = `
            #museum-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                pointer-events: none;
                font-family: 'Courier New', Courier, monospace;
            }
            .museum-panel-hud {
                background: rgba(4, 8, 24, 0.85);
                border: 1px solid #00f3ff;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 20px rgba(0, 243, 255, 0.25);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 340px;
            }
            .museum-panel-hud h3 {
                color: #00f3ff;
                font-size: 0.95rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(0,243,255,0.3);
                padding-bottom: 5px;
            }
            .museum-info-grid {
                font-size: 0.8rem;
                display: flex;
                flex-direction: column;
                gap: 5px;
                margin-bottom: 10px;
            }
            .val-green { color: #00ff66; font-weight: bold; }
            .val-cyan { color: #00f3ff; font-weight: bold; }
            .mood-bar {
                display: flex; gap: 8px; margin-top: 10px;
            }
            .mood-bar button {
                background: transparent;
                color: #9fb3c8;
                border: 1px solid rgba(0,243,255,0.25);
                border-radius: 4px;
                padding: 5px 12px;
                font-size: 0.7rem;
                cursor: pointer;
                transition: border-color 0.2s;
            }
            .mood-bar button:hover { border-color: #00f3ff; }
            .mood-bar button.active {
                border-color: #00f3ff;
                color: #fff;
                background: rgba(0,243,255,0.08);
            }
            .exhibit-guide {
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

    update(nearestExhibit) {
        const infoEl = document.getElementById('current-exhibit-info');
        if (infoEl && nearestExhibit) {
            infoEl.innerHTML = `
                <strong>${nearestExhibit.title}</strong><br>
                AUTOR: ${nearestExhibit.author}<br>
                <em>${nearestExhibit.description}</em><br>
                <span style="color: #00f3ff; font-size:0.7rem;">OBRA SELECCIONADA // ACÉRCATE MÁS</span>
            `;
        }
    }

    setMoodButtons(handler) {
        const updateActive = (idx) => {
            [this.moodCalm, this.moodDramatic, this.moodSlow].forEach((b, i) => {
                if (b) b.classList.toggle('active', i === idx);
            });
        };
        if (this.moodCalm) this.moodCalm.onclick = () => { handler(0); updateActive(0); };
        if (this.moodDramatic) this.moodDramatic.onclick = () => { handler(1); updateActive(1); };
        if (this.moodSlow) this.moodSlow.onclick = () => { handler(2); updateActive(2); };
    }

    dispose() {
        if (this.hudElement) {
            this.hudElement.remove();
        }
    }
}