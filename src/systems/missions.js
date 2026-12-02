/**
 * NEXUS-VERSE // Misiones por universo (basadas en ACCIONES reales)
 * Cada mundo tiene una misión concreta: activar N nodos interactivos.
 */
const MISSIONS = {
    1:  { title: 'PATRULLA NEÓN', objective: 'Activa 4 huellas neón [E]', target: 4, reward: 60 },
    2:  { title: 'GRAN VIAJE', objective: 'Captura 5 señales solares [E]', target: 5, reward: 70 },
    3:  { title: 'VISITA GUIADA', objective: 'Analiza 4 exhibitos GLSL [E]', target: 4, reward: 55 },
    4:  { title: 'SINCRONIZA EL RITMO', objective: 'Sincroniza 5 pulsos de audio [E]', target: 5, reward: 50 },
    5:  { title: 'ADMINISTRADOR', objective: 'Ejecuta 4 procesos del OS [E]', target: 4, reward: 50 },
    6:  { title: 'MAREAS DE PARTÍCULAS', objective: 'Recoge 5 muestras de fluido [E]', target: 5, reward: 60 },
    7:  { title: 'VUELTA DE CALIENTAMIENTO', objective: 'Activa 5 turbos synthwave [E]', target: 5, reward: 65 },
    8:  { title: 'GEOMETRÍA INFINITA', objective: 'Siembra 4 semillas fractales [E]', target: 4, reward: 55 },
    9:  { title: 'ENLACE ORBITAL', objective: 'Establece 5 enlaces satelitales [E]', target: 5, reward: 60 },
    10: { title: 'ROOT ACCESS', objective: 'Captura 5 paquetes cuánticos [E]', target: 5, reward: 75 },
    11: { title: 'CATEDRAL DEL VACÍO', objective: 'Recoge 4 ecos del vacío [E]', target: 4, reward: 80 },
    12: { title: 'MAESTRO DE LA FORJA', objective: 'Enciende 5 núcleos de forja [E]', target: 5, reward: 85 },
    13: { title: 'EXPLORADOR DEL ABISMO', objective: 'Recoge 5 bioluces abisales [E]', target: 5, reward: 85 },
    14: { title: 'TALLISTA DE CRISTAL', objective: 'Extrae 5 fragmentos de cristal [E]', target: 5, reward: 85 },
    15: { title: 'CAZADOR DE RAYOS', objective: 'Capta 5 cargas eléctricas [E]', target: 5, reward: 85 },
    16: { title: 'DIORAMISTA', objective: 'Recoge 4 piezas de juguete [E]', target: 4, reward: 80 },
    17: { title: 'CRONONAUTA', objective: 'Ancla 5 momentos temporales [E]', target: 5, reward: 90 },
    18: { title: 'PILOTO ZERO-G', objective: 'Atraviesa 5 anillos zero-g [E]', target: 5, reward: 90 },
    19: { title: 'BIOLOGO NEXUS', objective: 'Analiza 5 células vivas [E]', target: 5, reward: 90 },
    20: { title: 'NÓMADA DEL DESIERTO', objective: 'Captura 5 ecos del desierto [E]', target: 5, reward: 90 },
    21: { title: 'NÚCLEO MAESTRO', objective: 'Recoge 6 fragmentos NEXUS [E]', target: 6, reward: 120 },
    22: { title: 'GEÓLOGO DE MERCURIO', objective: 'Camina por la superficie y lee 4 datos [E]', target: 4, reward: 90 },
    23: { title: 'METEORÓLOGO DE VENUS', objective: 'Camina por la superficie y lee 4 datos [E]', target: 4, reward: 90 },
    24: { title: 'BIOLOGO DE LA TIERRA', objective: 'Camina por la superficie y lee 4 datos [E]', target: 4, reward: 90 },
    25: { title: 'COLONO DE MARTE', objective: 'Camina por la superficie y lee 4 datos [E]', target: 4, reward: 90 },
    26: { title: 'EXPLORADOR DE JÚPITER', objective: 'Camina por la superficie y lee 4 datos [E]', target: 4, reward: 100 },
    27: { title: 'ANILLOS DE SATURNO', objective: 'Camina por la superficie y lee 4 datos [E]', target: 4, reward: 100 },
    28: { title: 'CRONÓLOGO DE URANO', objective: 'Camina por la superficie y lee 4 datos [E]', target: 4, reward: 100 },
    29: { title: 'ULTIMA FRONTERA', objective: 'Camina por la superficie y lee 4 datos [E]', target: 4, reward: 120 },
    30: { title: 'IRA DE ZEUS', objective: 'Camina y lee 4 datos del Olimpo [E]', target: 4, reward: 120 },
    31: { title: 'CAMINO DE RA', objective: 'Camina y lee 4 datos de Egipto [E]', target: 4, reward: 120 },
    32: { title: 'TRUENO DE ASGARD', objective: 'Camina y lee 4 datos de Asgard [E]', target: 4, reward: 120 },
    33: { title: 'NUEVE NIVELES', objective: 'Camina y lee 4 datos del Mictlán [E]', target: 4, reward: 120 },
    34: { title: 'ESPÍRITU DEL FUJI', objective: 'Camina y lee 4 datos del Japón feudal [E]', target: 4, reward: 120 },
    35: { title: 'GLORIA DE ROMA', objective: 'Camina y lee 4 datos de Roma [E]', target: 4, reward: 120 },
    36: { title: 'SECRETOS DE ATLÁNTIDA', objective: 'Camina y lee 4 datos de Atlántida [E]', target: 4, reward: 120 },
    37: { title: 'GUARDIÁN DEL AMAZONAS', objective: 'Camina y lee 4 datos del Amazonas [E]', target: 4, reward: 120 },
    38: { title: 'RAYO DE INDRA', objective: 'Camina y lee 4 datos del Vimana [E]', target: 4, reward: 120 },
    39: { title: 'MARCHA DE LA MURALLA', objective: 'Camina y lee 4 datos de la Gran Muralla [E]', target: 4, reward: 120 },
    40: { title: 'HONOR DEL VALHALLA', objective: 'Camina y lee 4 datos del Valhalla [E]', target: 4, reward: 120 },
    41: { title: 'JUICIO DE ANUBIS', objective: 'Camina y lee 4 datos del Duat [E]', target: 4, reward: 120 },
    42: { title: 'SOL DE MACHU PICCHU', objective: 'Camina y lee 4 datos de Machu Picchu [E]', target: 4, reward: 120 },
    43: { title: 'AGUAS DE OSHUN', objective: 'Camina y lee 4 datos del río Oshun [E]', target: 4, reward: 120 },
    44: { title: 'CENIZA DE POMPEYA', objective: 'Camina y lee 4 datos de Pompeya [E]', target: 4, reward: 120 },
    45: { title: 'VIENTO DE KUKULKÁN', objective: 'Camina y lee 4 datos de Kukulkán [E]', target: 4, reward: 120 },
    46: { title: 'HIELO DE SEDNA', objective: 'Camina y lee 4 datos del Ártico [E]', target: 4, reward: 120 },
    47: { title: 'HÉROE DE TROYA', objective: 'Camina y lee 4 datos de Troya [E]', target: 4, reward: 120 },
    48: { title: 'LUZ DE JERUSALÉN', objective: 'Camina y lee 4 datos de Jerusalén [E]', target: 4, reward: 120 },
    49: { title: 'CREPÚSCULO FINAL', objective: 'Camina y lee 4 datos del Ragnarök [E]', target: 4, reward: 150 },
};

export class MissionSystem {
    constructor(profile) {
        this.profile = profile;
        this.currentId = null;
        this.progress = 0;
        this.completed = new Set();
        this.panel = null;
        this.onComplete = null;
        this.sideMission = null;
        this.sideProgress = 0;
        this.sideDone = new Set();
    }

    init() {
        if (document.getElementById('nexus-mission-panel')) return;
        const style = document.createElement('style');
        style.id = 'nexus-mission-style';
        style.textContent = `
            #nexus-mission-panel {
                position: fixed; right: 20px; bottom: 150px; z-index: 22; width: 260px;
                background: rgba(4,8,20,.85); border: 1px solid rgba(243,230,0,.45);
                border-left: 3px solid #f3e600; padding: 10px 12px; color: #fff8c7;
                font-family: 'Courier New', monospace; font-size: .7rem; pointer-events: none;
            }
            #nexus-mission-panel strong { color: #f3e600; font-size: .78rem; }
            #nexus-mission-panel .mission-bar { height: 6px; background: rgba(255,255,255,.12); margin-top: 7px; }
            #nexus-mission-panel .mission-bar i { display:block; height:100%; background:#f3e600; width:0%; transition:width .25s; }
            body.hide-hud #nexus-mission-panel { display:none; }
        `;
        document.head.appendChild(style);
        const panel = document.createElement('div');
        panel.id = 'nexus-mission-panel';
        panel.innerHTML = `
            <strong id="mission-title">MISIÓN</strong>
            <div id="mission-objective">Interactúa con los nodos</div>
            <div class="mission-bar"><i id="mission-fill"></i></div>
            <div id="mission-progress" style="margin-top:4px;color:#8fa6c4"></div>
        `;
        document.body.appendChild(panel);
        this.panel = panel;
    }

    setWorld(id) {
        this.currentId = Number(id);
        this.progress = 0;
        const pool = [
            { id:'nodmg', title:'INTACTO', objective:'Completa la misión sin morir', target:1, reward:60 },
            { id:'speed', title:'VELOCISTA', objective:'Completa la misión en < 120s', target:1, reward:50 },
            { id:'boss', title:'CAZABOSSES', objective:'Derrota al boss del mundo', target:1, reward:80 }
        ];
        this.sideMission = pool[Math.floor(Math.random()*pool.length)];
        this.sideProgress = 0;
        this.worldStart = Date.now();
        this._deathsAtStart = this.profile.state.stats?.deaths || 0;
        this.render();
    }

    /** Registra una acción real del jugador en el universo actual. */
    registerAction(worldId, amount = 1) {
        if (Number(worldId) !== this.currentId) return false;
        if (this.completed.has(this.currentId)) return false;
        const mission = MISSIONS[this.currentId];
        if (!mission) return false;
        this.progress = Math.min(mission.target, this.progress + amount);
        this.profile.recordEvent('mission-action', { id: this.currentId, progress: this.progress });
        if (this.progress >= mission.target) {
            this.completed.add(this.currentId);
            this.profile.addXp(mission.reward);
            this.profile.recordEvent('mission-complete', { id: this.currentId, reward: mission.reward });
            this.checkSideMission('mission');
            this.onComplete?.(mission);
        }
        this.render();
        return true;
    }

    checkSideMission(trigger) {
        if (!this.sideMission || this.sideDone.has(`${this.currentId}:${this.sideMission.id}`)) return;
        let ok = false;
        if (this.sideMission.id === 'boss' && trigger === 'boss') ok = true;
        if (this.sideMission.id === 'speed' && trigger === 'mission') ok = (Date.now() - (this.worldStart||Date.now())) < 120000;
        if (this.sideMission.id === 'nodmg' && trigger === 'mission') ok = (this.profile.state.stats.deaths||0) === (this._deathsAtStart||0);
        if (ok) {
            this.sideDone.add(`${this.currentId}:${this.sideMission.id}`);
            this.profile.addXp(this.sideMission.reward);
            this.profile.recordEvent('side-mission', { id:this.sideMission.id, world:this.currentId });
            this.onComplete?.({ title:`SIDE: ${this.sideMission.title}`, reward:this.sideMission.reward });
        }
    }

    /** Compatibilidad con el antiguo bucle por tiempo (ya no usado). */
    update(delta) {
        if (!this.currentId || this.completed.has(this.currentId)) return;
        const mission = MISSIONS[this.currentId];
        if (!mission) return;
        this.render();
    }

    render() {
        const mission = MISSIONS[this.currentId];
        if (!mission || !this.panel) return;
        const done = this.completed.has(this.currentId);
        const pct = done ? 100 : Math.min(100, Math.round((this.progress / mission.target) * 100));
        this.panel.querySelector('#mission-title').textContent = done ? '✔ ' + mission.title : '◆ ' + mission.title;
        let obj = mission.objective;
        if (this.sideMission) obj += ` · <span style="color:#00ffcc">Side: ${this.sideMission.title} - ${this.sideMission.objective}</span>`;
        this.panel.querySelector('#mission-objective').innerHTML = obj;
        this.panel.querySelector('#mission-fill').style.width = pct + '%';
        this.panel.querySelector('#mission-progress').textContent = `XP +${mission.reward} · ${this.progress}/${mission.target} (${pct}%)`;
    }

    getSummary() {
        return { completed: [...this.completed], total: Object.keys(MISSIONS).length, xp: this.profile.getSummary().xp };
    }

    dispose() {
        this.panel?.remove();
        document.getElementById('nexus-mission-style')?.remove();
    }
}
