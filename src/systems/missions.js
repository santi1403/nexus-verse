/**
 * NEXUS-VERSE // Misiones por universo
 * Objetivos ligeros (tiempo de exploración + acciones) con recompensa de XP.
 */
const MISSIONS = {
    1: { title: 'PATRULLA NEÓN', objective: 'Explora el mundo cyberpunk', target: 25, reward: 60 },
    2: { title: 'GRAN VIAJE', objective: 'Recorre el sistema solar', target: 30, reward: 70 },
    3: { title: 'VISITA GUIADA', objective: 'Recorre la galería GLSL', target: 22, reward: 55 },
    4: { title: 'SINCRONIZA EL RITMO', objective: 'Explora el visualizador', target: 20, reward: 50 },
    5: { title: 'ADMINISTRADOR', objective: 'Explora NEXUS-OS', target: 20, reward: 50 },
    6: { title: 'MAREAS DE PARTÍCULAS', objective: 'Observa la física de fluidos', target: 25, reward: 60 },
    7: { title: 'VUELTA DE CALIENTAMIENTO', objective: 'Conduce en la pista synthwave', target: 25, reward: 65 },
    8: { title: 'GEOMETRÍA INFINITA', objective: 'Explora los fractales', target: 22, reward: 55 },
    9: { title: 'ENLACE ORBITAL', objective: 'Monitoriza la red satelital', target: 25, reward: 60 },
    10: { title: 'ROOT ACCESS', objective: 'Penetra la red cuántica', target: 30, reward: 75 },
    11: { title: 'CATEDRAL DEL VACÍO', objective: 'Contempla la singularidad', target: 25, reward: 80 },
    12: { title: 'MAESTRO DE LA FORJA', objective: 'Inspecciona el reactor de neutrones', target: 25, reward: 85 },
    13: { title: 'EXPLORADOR DEL ABISMO', objective: 'Baja al abismo bioluminiscente', target: 25, reward: 85 },
    14: { title: 'TALLISTA DE CRISTAL', objective: 'Explora las cuevas de cristal', target: 25, reward: 85 },
    15: { title: 'CAZADOR DE RAYOS', objective: 'Observa la tormenta electromagnética', target: 25, reward: 85 },
    16: { title: 'DIORAMISTA', objective: 'Juega en el diorama de juguetes', target: 22, reward: 80 },
    17: { title: 'CRONONAUTA', objective: 'Estudia la línea temporal', target: 25, reward: 90 },
    18: { title: 'PILOTO ZERO-G', objective: 'Completa una carrera en gravedad cero', target: 25, reward: 90 },
    19: { title: 'BIOLOGO NEXUS', objective: 'Analiza el laboratorio biológico', target: 25, reward: 90 },
    20: { title: 'NÓMADA DEL DESIERTO', objective: 'Escucha el eco del desierto', target: 25, reward: 90 },
    21: { title: 'NÚCLEO MAESTRO', objective: 'Visita el Núcleo NEXUS y usa un portal', target: 30, reward: 120 }
};

export class MissionSystem {
    constructor(profile) {
        this.profile = profile;
        this.currentId = null;
        this.progress = 0;
        this.completed = new Set();
        this.panel = null;
        this.onComplete = null;
    }

    init() {
        if (document.getElementById('nexus-mission-panel')) return;
        const style = document.createElement('style');
        style.id = 'nexus-mission-style';
        style.textContent = `
            #nexus-mission-panel {
                position: fixed; right: 20px; bottom: 150px; z-index: 22; width: 250px;
                background: rgba(4,8,20,.85); border: 1px solid rgba(243,230,0,.45);
                border-left: 3px solid #f3e600; padding: 10px 12px; color: #fff8c7;
                font-family: 'Courier New', monospace; font-size: .7rem; pointer-events: none;
            }
            #nexus-mission-panel strong { color: #f3e600; font-size: .78rem; }
            #nexus-mission-panel .mission-bar { height: 5px; background: rgba(255,255,255,.12); margin-top: 7px; }
            #nexus-mission-panel .mission-bar i { display:block; height:100%; background:#f3e600; width:0%; transition:width .3s; }
            body.hide-hud #nexus-mission-panel { display:none; }
        `;
        document.head.appendChild(style);
        const panel = document.createElement('div');
        panel.id = 'nexus-mission-panel';
        panel.innerHTML = `
            <strong id="mission-title">MISIÓN</strong>
            <div id="mission-objective">Explora el universo</div>
            <div class="mission-bar"><i id="mission-fill"></i></div>
            <div id="mission-progress" style="margin-top:4px;color:#8fa6c4"></div>
        `;
        document.body.appendChild(panel);
        this.panel = panel;
    }

    setWorld(id) {
        this.currentId = Number(id);
        this.progress = 0;
        this.render();
    }

    update(delta) {
        if (!this.currentId || this.completed.has(this.currentId)) return;
        this.progress += delta;
        const mission = MISSIONS[this.currentId];
        if (!mission) return;
        if (this.progress >= mission.target) {
            this.completed.add(this.currentId);
            this.profile.addXp(mission.reward);
            this.profile.recordEvent('mission', { id: this.currentId, reward: mission.reward });
            this.onComplete?.(mission);
        }
        this.render();
    }

    render() {
        const mission = MISSIONS[this.currentId];
        if (!mission || !this.panel) return;
        const done = this.completed.has(this.currentId);
        const pct = done ? 100 : Math.min(100, Math.round((this.progress / mission.target) * 100));
        this.panel.querySelector('#mission-title').textContent = done ? '✔ ' + mission.title : '◆ ' + mission.title;
        this.panel.querySelector('#mission-objective').textContent = mission.objective;
        this.panel.querySelector('#mission-fill').style.width = pct + '%';
        this.panel.querySelector('#mission-progress').textContent = `XP +${mission.reward} · ${pct}%`;
    }

    getSummary() {
        return { completed: [...this.completed], total: Object.keys(MISSIONS).length, xp: this.profile.getSummary().xp };
    }

    dispose() {
        this.panel?.remove();
        document.getElementById('nexus-mission-style')?.remove();
    }
}
