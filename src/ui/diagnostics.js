/**
 * NEXUS-VERSE // Diagnóstico en vivo: FPS, draw calls, triángulos, texturas,
 * historial de FPS con sparkline y exportación de informe.
 */
export class Diagnostics {
    constructor(engine) {
        this.engine = engine;
        this.panel = null;
        this.visible = false;
        this.history = [];
        this.maxSamples = 90;
        this.acc = 0;
    }

    init() {
        if (document.getElementById('nexus-diagnostics')) return;

        const style = document.createElement('style');
        style.id = 'nexus-diagnostics-style';
        style.textContent = `
            #nexus-diagnostics {
                position: fixed; top: 76px; right: 20px; z-index: 45;
                width: 280px; background: rgba(2,6,18,.92); border: 1px solid #00ff66;
                padding: 10px 12px; color: #00ff66; font-family: 'Courier New', monospace;
                font-size: .72rem; line-height: 1.5; pointer-events: none; display: none;
                box-shadow: 0 0 18px rgba(0,255,102,.15);
            }
            #nexus-diagnostics.visible { display: block; }
            #nexus-diagnostics strong { color: #00f3ff; }
            #nexus-diagnostics canvas { display:block; width:100%; height:48px; margin-top:8px; border-bottom:1px solid rgba(0,255,102,.35); }
        `;
        document.head.appendChild(style);

        const panel = document.createElement('div');
        panel.id = 'nexus-diagnostics';
        panel.innerHTML = `
            <div><strong>NEXUS DIAGNOSTICS</strong> [F3]</div>
            <div id="diag-body">Recolectando datos...</div>
            <canvas id="diag-chart" width="256" height="48"></canvas>
        `;
        document.body.appendChild(panel);
        this.panel = panel;
        this.body = panel.querySelector('#diag-body');
        this.canvas = panel.querySelector('#diag-chart');
        this.ctx = this.canvas.getContext('2d');

        this.onKeyDown = event => {
            if (event.code === 'F3') {
                event.preventDefault();
                this.toggle();
            }
        };
        window.addEventListener('keydown', this.onKeyDown);
    }

    toggle(force) {
        this.visible = typeof force === 'boolean' ? force : !this.visible;
        this.panel?.classList.toggle('visible', this.visible);
        return this.visible;
    }

    sample(delta) {
        this.acc += delta;
        if (this.acc < 0.5) return;
        this.acc = 0;

        const info = this.engine.renderer.info;
        const fps = this.engine.fps || 0;
        this.history.push(fps);
        if (this.history.length > this.maxSamples) this.history.shift();

        const snapshot = {
            timestamp: new Date().toISOString(),
            worldId: this.engine.activeEntry ? this.engine.activeEntry.id : null,
            world: this.engine.activeEntry ? this.engine.activeEntry.name : null,
            fps,
            calls: info.render.calls,
            triangles: info.render.triangles,
            points: info.render.points,
            lines: info.render.lines,
            geometries: info.memory.geometries,
            textures: info.memory.textures,
            programs: info.programs ? info.programs.length : 0,
            pixelRatio: this.engine.renderer.getPixelRatio(),
            objects: this.engine.scene.children.length
        };
        this.last = snapshot;

        if (this.visible) {
            this.body.innerHTML = `
                MUNDO: ${snapshot.worldId || '--'}<br>
                FPS: ${snapshot.fps} · LLAMADAS: ${snapshot.calls}<br>
                TRIÁNGULOS: ${snapshot.triangles.toLocaleString()}<br>
                PUNTOS: ${snapshot.points.toLocaleString()} · LÍNEAS: ${snapshot.lines}<br>
                GEOMETRÍAS: ${snapshot.geometries} · TEXTURAS: ${snapshot.textures}<br>
                SHADERS: ${snapshot.programs} · PIXEL RATIO: ${snapshot.pixelRatio}
            `;
            this.drawChart();
        }
    }

    drawChart() {
        if (!this.ctx || this.history.length === 0) return;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, w, h);
        const max = Math.max(60, ...this.history);
        ctx.strokeStyle = 'rgba(0,255,102,.25)';
        ctx.beginPath();
        ctx.moveTo(0, h - (30 / max) * h);
        ctx.lineTo(w, h - (30 / max) * h);
        ctx.stroke();
        ctx.strokeStyle = '#00ff66';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        this.history.forEach((v, i) => {
            const x = (i / Math.max(1, this.history.length - 1)) * w;
            const y = h - (v / max) * h;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
    }

    exportReport() {
        return JSON.stringify({
            capturedAt: new Date().toISOString(),
            latest: this.last || null,
            history: this.history,
            averageFps: this.history.length
                ? Math.round(this.history.reduce((a, b) => a + b, 0) / this.history.length)
                : null,
            worlds: this.engine.registry ? [...this.engine.registry.values()].map(w => ({ id: w.id, name: w.name })) : []
        }, null, 2);
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        this.panel?.remove();
        document.getElementById('nexus-diagnostics-style')?.remove();
    }
}
