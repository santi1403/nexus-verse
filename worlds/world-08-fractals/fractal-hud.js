export class FractalHUD {
    constructor(types) {
        this.types = types;
        this.hudElement = null;
        this.onSelect = null;
    }

    init(onSelect) {
        if (document.getElementById('fractal-hud-overlay')) return;
        this.onSelect = onSelect || null;

        const overlay = document.createElement('div');
        overlay.id = 'fractal-hud-overlay';
        overlay.innerHTML = `
            <div class="fractal-panel-hud">
                <h3>🧬 NEXUS FRACTAL LAB // IFS CLOUD</h3>
                <div class="fractal-current">
                    <span id="fractal-label">SIERPINSKI 3D</span>
                    <small id="fractal-detail">Chaos game sobre tetraedro</small>
                </div>
                <div class="fractal-grid">
                    <div>PUNTOS: <span class="val-cyan" id="fractal-points">0</span></div>
                    <div>MODO: <span class="val-yellow" id="fractal-mode">0/3</span></div>
                    <div>RENDER: <span class="val-green">GPU POINTS</span></div>
                </div>
                <div class="fractal-buttons">
                    ${this.types.map((type, index) => `
                        <button type="button" class="fractal-btn" data-index="${index}">
                            ${index + 1}. ${type.label}
                        </button>
                    `).join('')}
                </div>
                <div class="fractal-guide">
                    Arrastra para orbitar · Rueda para zoom · Teclas 1/2/3 para cambiar de fractal.
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'fractal-hud-style';
        style.innerHTML = `
            #fractal-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                font-family: 'Courier New', Courier, monospace;
            }
            .fractal-panel-hud {
                background: rgba(12, 3, 26, 0.86);
                border: 1px solid #bd00ff;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 22px rgba(189, 0, 255, 0.3);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 330px;
            }
            .fractal-panel-hud h3 {
                color: #bd00ff;
                font-size: 0.9rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(189, 0, 255, 0.35);
                padding-bottom: 5px;
            }
            .fractal-current {
                display: flex;
                flex-direction: column;
                gap: 2px;
                margin-bottom: 10px;
            }
            #fractal-label {
                color: #00f3ff;
                font-size: 1rem;
                font-weight: bold;
                text-shadow: 0 0 10px rgba(0, 243, 255, 0.6);
            }
            #fractal-detail {
                color: #a78bff;
                font-size: 0.7rem;
            }
            .fractal-grid {
                font-size: 0.76rem;
                display: flex;
                flex-direction: column;
                gap: 4px;
                margin-bottom: 10px;
            }
            .val-cyan { color: #00f3ff; font-weight: bold; }
            .val-yellow { color: #f3e600; font-weight: bold; }
            .val-green { color: #00ff66; font-weight: bold; }
            .fractal-buttons {
                display: flex;
                flex-direction: column;
                gap: 5px;
                margin-bottom: 10px;
            }
            .fractal-btn {
                background: rgba(189, 0, 255, 0.1);
                border: 1px solid rgba(189, 0, 255, 0.55);
                color: #d9a8ff;
                padding: 6px 8px;
                font-family: inherit;
                font-size: 0.7rem;
                font-weight: bold;
                text-align: left;
                border-radius: 4px;
                cursor: pointer;
                transition: all 0.2s;
            }
            .fractal-btn:hover {
                background: rgba(189, 0, 255, 0.35);
                color: #fff;
            }
            .fractal-btn.active {
                background: #bd00ff;
                color: #12021f;
                box-shadow: 0 0 14px rgba(189, 0, 255, 0.6);
            }
            .fractal-guide {
                font-size: 0.7rem;
                line-height: 1.45;
                background: rgba(0, 243, 255, 0.07);
                border-left: 2px solid #00f3ff;
                padding: 8px;
                color: #d0e0f0;
            }
        `;
        document.head.appendChild(style);

        overlay.querySelectorAll('.fractal-btn').forEach(button => {
            button.addEventListener('click', () => {
                const index = Number(button.dataset.index);
                this.onSelect?.(index);
            });
        });

        this.hudElement = overlay;
    }

    update(info) {
        const label = document.getElementById('fractal-label');
        const detail = document.getElementById('fractal-detail');
        const points = document.getElementById('fractal-points');
        const mode = document.getElementById('fractal-mode');

        if (label) label.textContent = info.label;
        if (detail) detail.textContent = info.detail;
        if (points) points.textContent = info.pointCount.toLocaleString('es-ES');
        if (mode) mode.textContent = (info.index + 1) + '/' + this.types.length;

        this.hudElement?.querySelectorAll('.fractal-btn').forEach((button, index) => {
            button.classList.toggle('active', index === info.index);
        });
    }

    dispose() {
        if (this.hudElement) {
            this.hudElement.remove();
            this.hudElement = null;
        }
    }
}
