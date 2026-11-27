export class FluidHUD {
    constructor() {
        this.hudElement = null;
        this.metrics = {
            particles: document.getElementById('fluid-particles') ,
            speed: document.getElementById('fluid-speed'),
            gravity: document.getElementById('fluid-gravity'),
            viscosity: document.getElementById('fluid-viscosity')
        };
    }

    init() {
        if (document.getElementById('fluid-hud-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'fluid-hud-overlay';
        overlay.innerHTML = `
            <div class="fluid-panel-hud">
                <h3>💧 NEXUS FLUID LAB // SPH-LITE</h3>
                <div class="fluid-grid">
                    <div>PARTÍCULAS: <span class="val-cyan" id="fluid-particles">0</span></div>
                    <div>VEL. MEDIA: <span class="val-green" id="fluid-speed">0.0 m/s</span></div>
                    <div>GRAVEDAD: <span class="val-yellow" id="fluid-gravity">-14.0 m/s²</span></div>
                    <div>VISCOSIDAD: <span class="val-magenta" id="fluid-viscosity">0.986</span></div>
                </div>
                <div class="fluid-guide">
                    Arrastra con el ratón para orbitar el arenero y usa la rueda para acercarte.
                    El anillo superior recicla las gotas para mantener el flujo activo.
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'fluid-hud-style';
        style.innerHTML = `
            #fluid-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                pointer-events: none;
                font-family: 'Courier New', Courier, monospace;
            }
            .fluid-panel-hud {
                background: rgba(4, 8, 24, 0.84);
                border: 1px solid #22e0ff;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 20px rgba(34, 224, 255, 0.25);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 330px;
            }
            .fluid-panel-hud h3 {
                color: #22e0ff;
                font-size: 0.95rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(34,224,255,0.3);
                padding-bottom: 5px;
            }
            .fluid-grid {
                font-size: 0.78rem;
                display: flex;
                flex-direction: column;
                gap: 5px;
                margin-bottom: 10px;
            }
            .val-cyan { color: #22e0ff; font-weight: bold; }
            .val-green { color: #00ff66; font-weight: bold; }
            .val-yellow { color: #f3e600; font-weight: bold; }
            .val-magenta { color: #ff2d95; font-weight: bold; }
            .fluid-guide {
                font-size: 0.72rem;
                line-height: 1.45;
                background: rgba(34, 224, 255, 0.08);
                border-left: 2px solid #ff2d95;
                padding: 8px;
                color: #d0e0f0;
            }
        `;
        document.head.appendChild(style);
        this.hudElement = overlay;
    }

    update(stats) {
        const particles = document.getElementById('fluid-particles');
        const speed = document.getElementById('fluid-speed');
        const gravity = document.getElementById('fluid-gravity');
        const viscosity = document.getElementById('fluid-viscosity');

        if (particles) particles.textContent = String(stats.count);
        if (speed) speed.textContent = stats.averageSpeed.toFixed(1) + ' m/s';
        if (gravity) gravity.textContent = stats.gravity.toFixed(1) + ' m/s²';
        if (viscosity) viscosity.textContent = stats.viscosity.toFixed(3);
    }

    dispose() {
        if (this.hudElement) {
            this.hudElement.remove();
            this.hudElement = null;
        }
    }
}
