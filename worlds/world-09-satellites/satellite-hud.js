export class SatelliteHUD {
    constructor() {
        this.hudElement = null;
        this.accumulator = 0;
    }

    init() {
        if (document.getElementById('satellite-hud-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'satellite-hud-overlay';
        overlay.innerHTML = `
            <div class="satellite-panel-hud">
                <h3>🛰️ NEXUS SAT-NET // TRÁFICO GLOBAL</h3>
                <div class="satellite-grid">
                    <div>SATÉLITES: <span class="val-cyan" id="sat-count">0</span></div>
                    <div>ENLACES: <span class="val-green" id="sat-links">0</span></div>
                    <div>ESTACIONES: <span class="val-yellow" id="sat-stations">0</span></div>
                </div>
                <div class="satellite-target" id="sat-target">
                    CALCULANDO TELEMETRÍA...
                </div>
                <div class="satellite-guide">
                    Arrastra para orbitar el globo · Rueda para zoom.
                    Las líneas cian son enlaces láser activos entre nodos.
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const style = document.createElement('style');
        style.id = 'satellite-hud-style';
        style.innerHTML = `
            #satellite-hud-overlay {
                position: fixed;
                top: 75px; left: 25px;
                z-index: 20;
                pointer-events: none;
                font-family: 'Courier New', Courier, monospace;
            }
            .satellite-panel-hud {
                background: rgba(3, 9, 24, 0.86);
                border: 1px solid #2b7bff;
                padding: 15px 20px;
                border-radius: 6px;
                box-shadow: 0 0 22px rgba(43, 123, 255, 0.3);
                backdrop-filter: blur(5px);
                color: #fff;
                width: 340px;
            }
            .satellite-panel-hud h3 {
                color: #5aa2ff;
                font-size: 0.9rem;
                margin-bottom: 10px;
                border-bottom: 1px solid rgba(43, 123, 255, 0.35);
                padding-bottom: 5px;
            }
            .satellite-grid {
                font-size: 0.78rem;
                display: flex;
                flex-direction: column;
                gap: 5px;
                margin-bottom: 10px;
            }
            .val-cyan { color: #22e0ff; font-weight: bold; }
            .val-green { color: #00ff66; font-weight: bold; }
            .val-yellow { color: #f3e600; font-weight: bold; }
            .satellite-target {
                font-size: 0.74rem;
                line-height: 1.5;
                background: rgba(43, 123, 255, 0.1);
                border-left: 2px solid #ff2244;
                padding: 8px 10px;
                color: #d8e8ff;
                margin-bottom: 10px;
                min-height: 3.2em;
            }
            .satellite-target strong {
                color: #22e0ff;
            }
            .satellite-guide {
                font-size: 0.7rem;
                line-height: 1.45;
                color: #94b8e8;
            }
        `;
        document.head.appendChild(style);
        this.hudElement = overlay;
    }

    update(state, delta) {
        this.accumulator += delta;
        if (this.accumulator < 0.15) return;
        this.accumulator = 0;

        const count = document.getElementById('sat-count');
        const links = document.getElementById('sat-links');
        const stations = document.getElementById('sat-stations');
        const target = document.getElementById('sat-target');

        if (count) count.textContent = String(state.satelliteCount);
        if (links) links.textContent = String(state.activeLinks);
        if (stations) stations.textContent = String(state.stationCount);

        if (target) {
            if (state.satellite) {
                const satellite = state.satellite;
                target.innerHTML = `
                    <strong>${satellite.id} · ${satellite.type}</strong><br>
                    ALTITUD: ${state.altitudeKm.toLocaleString('es-ES')} km<br>
                    ÓRBITA: ${satellite.orbitRadius.toFixed(2)} R⊕<br>
                    VELOCIDAD ORBITAL: ${(satellite.speed * 19.4).toFixed(2)} km/s
                `;
            } else {
                target.textContent = 'SIN OBJETIVO EN RANGO';
            }
        }
    }

    dispose() {
        if (this.hudElement) {
            this.hudElement.remove();
            this.hudElement = null;
        }
    }
}
