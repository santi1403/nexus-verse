/**
 * NEXUS-VERSE // Perfil del explorador
 * Guarda visitas, estadísticas y logros en localStorage con degradación segura.
 */
const STORAGE_KEY = 'nexus-verse.profile.v1';

export const SKILLS = [
    { id: 'hp-up', name: 'Blindaje', desc: '+25 HP máximo', cost: 150, max: 3 },
    { id: 'dmg-up', name: 'Munición Pesada', desc: '+1 daño por disparo', cost: 180, max: 3 },
    { id: 'speed', name: 'Propulsores', desc: '+15% velocidad', cost: 120, max: 2 },
    { id: 'dash', name: 'Dash', desc: 'Dash con Shift', cost: 200, max: 1 },
    { id: 'shield', name: 'Escudo', desc: 'Regenera escudo lento', cost: 220, max: 2 },
    { id: 'crit', name: 'Crítico', desc: '+10% prob. crítico', cost: 160, max: 3 }
];

export const ITEMS = [
    { id: 'blaster-mk1', type: 'weapon', name: 'Blaster MK1', desc: 'Arma estándar', dmg: 1, rate: 1 },
    { id: 'blaster-mk2', type: 'weapon', name: 'Blaster MK2', desc: 'Más daño', dmg: 2, rate: 0.9 },
    { id: 'plasma-cannon', type: 'weapon', name: 'Cañón Plasma', desc: 'Golpe pesado', dmg: 3, rate: 0.7 },
    { id: 'suit-basic', type: 'skin', name: 'Traje Básico', desc: 'Traje inicial', hp: 0 },
    { id: 'suit-ares', type: 'skin', name: 'Traje Ares', desc: '+20 HP', hp: 20 },
    { id: 'suit-void', type: 'skin', name: 'Traje Vacío', desc: '+40 HP', hp: 40 }
];

const ACHIEVEMENTS = [
    { id: 'first-contact', name: 'PRIMER CONTACTO', description: 'Entrar a cualquier universo', icon: '🚀' },
    { id: 'half-way', name: 'CRUCE DE DIMENSIONES', description: 'Visitar 5 universos', icon: '🌀' },
    { id: 'all-worlds', name: 'NEXUS COMPLETO', description: 'Visitar los 10 universos', icon: '🏆' },
    { id: 'solar-tour', name: 'VIAJERO SOLAR', description: 'Explorar el Sistema Solar Gravitacional', icon: '☀️' },
    { id: 'cyber-explorer', name: 'EXPLORADOR NEÓN', description: 'Explorar el mundo cyberpunk', icon: '🌆' },
    { id: 'gallery-goer', name: 'CURADOR', description: 'Explorar el Museo GLSL', icon: '🖼️' },
    { id: 'dj-nexus', name: 'DJ NEXUS', description: 'Explorar el visualizador de audio', icon: '🎧' },
    { id: 'sysadmin', name: 'SYSADMIN', description: 'Explorar NEXUS-OS', icon: '💻' },
    { id: 'fluid-physicist', name: 'FÍSICO DE FLUIDOS', description: 'Explorar el arenero', icon: '💧' },
    { id: 'racer', name: 'PILOTO SYNTHWAVE', description: 'Explorar las carreras', icon: '🏎️' },
    { id: 'fractal-hunter', name: 'CAZADOR DE FRACTALES', description: 'Explorar el laboratorio fractal', icon: '❃' },
    { id: 'satellite-watcher', name: 'VIGÍA ORBITAL', description: 'Explorar la red satelital', icon: '🛰️' },
    { id: 'hacker', name: 'ROOT ACCESS', description: 'Explorar el hackeo cuántico', icon: '🕶️' },
    { id: 'marathon', name: 'MARATÓN NEXUS', description: 'Pasar 10 minutos explorando', icon: '⏱️' },
    { id: 'void-explorer', name: 'EXPLORADOR DEL VACÍO', description: 'Explorar la Catedral del Vacío', icon: '🕳️' },
    { id: 'forge-master', name: 'MAESTRO DE LA FORJA', description: 'Explorar la Forja de Neutrones', icon: '⚙️' },
    { id: 'abyss-diver', name: 'BUZO DEL ABISMO', description: 'Explorar el Abismo Bioluminiscente', icon: '🌊' },
    { id: 'crystal-carver', name: 'TALLISTA', description: 'Explorar las Cuevas de Cristal', icon: '💎' },
    { id: 'storm-chaser', name: 'CAZADOR DE TORMENTAS', description: 'Explorar el Frente de Tormenta', icon: '⛈️' },
    { id: 'toybox', name: 'DIORAMISTA', description: 'Explorar el Diorama de Juguetes', icon: '🧸' },
    { id: 'chrononaut', name: 'CRONONAUTA', description: 'Explorar el Laboratorio Temporal', icon: '⏳' },
    { id: 'zero-g', name: 'PILOTO ZERO-G', description: 'Explorar la Carrera Gravedad Cero', icon: '🚀' },
    { id: 'biologist', name: 'BIOLOGO', description: 'Explorar el Laboratorio Biológico', icon: '🧬' },
    { id: 'nomad', name: 'NÓMADA', description: 'Explorar el Eco del Desierto', icon: '🏜️' },
    { id: 'nexus-core', name: 'NÚCLEO MAESTRO', description: 'Llegar al Núcleo NEXUS', icon: '🌟' },
    { id: 'all-21', name: 'NEXUS ABSOLUTO', description: 'Visitar los 21 universos', icon: '👑' },
    { id: 'mercury-core', name: 'NÚCLEO DE MERCURIO', description: 'Descender al núcleo de Mercurio', icon: '☿' },
    { id: 'venus-clouds', name: 'ENTRE NUBES DE VENUS', description: 'Descender en Venus', icon: '♀' },
    { id: 'earth-biosphere', name: 'GUARDIÁN DE LA TIERRA', description: 'Descender en la Tierra', icon: '🌍' },
    { id: 'mars-colony', name: 'COLONO DE MARTE', description: 'Descender en Marte', icon: '♂' },
    { id: 'jupiter-storm', name: 'TORMENTA DE JÚPITER', description: 'Descender en Júpiter', icon: '♃' },
    { id: 'saturn-rings', name: 'VIAJERO DE ANILLOS', description: 'Descender en Saturno', icon: '♄' },
    { id: 'uranus-ice', name: 'GIGANTE INCLINADO', description: 'Descender en Urano', icon: '♅' },
    { id: 'neptune-winds', name: 'ULTIMA FRONTERA', description: 'Descender en Neptuno', icon: '♆' },
    { id: 'all-29', name: 'SISTEMA SOLAR COMPLETO', description: 'Visitar los 29 universos', icon: '🏅' },
    { id: 'zeus-olympus', name: 'RAYO DE ZEUS', description: 'Explorar el Olimpo de Zeus', icon: '⚡' },
    { id: 'ra-sun', name: 'SOL DE RA', description: 'Explorar el Egipto de Ra', icon: '☀️' },
    { id: 'thor-asgard', name: 'TRUENO DE THOR', description: 'Explorar Asgard', icon: '🔨' },
    { id: 'mictlan-underworld', name: 'CAMINANTE DEL MICTLÁN', description: 'Explorar el Mictlán azteca', icon: '💀' },
    { id: 'fuji-spirit', name: 'ESPÍRITU DEL FUJI', description: 'Explorar el Japón feudal', icon: '🌸' },
    { id: 'rome-mars-god', name: 'LEGIÓN DE MARTE', description: 'Explorar la Roma imperial', icon: '🛡️' },
    { id: 'atlantis-lost', name: 'ATLANTE', description: 'Explorar Atlántida', icon: '🔱' },
    { id: 'amazon-guardian', name: 'GUARDIÁN AMAZÓNICO', description: 'Explorar el Amazonas', icon: '🌿' },
    { id: 'indra-sky', name: 'CIELO DE INDRA', description: 'Explorar el Vimana de Indra', icon: '🪔' },
    { id: 'great-wall-dragon', name: 'DRAGÓN DE PIEDRA', description: 'Explorar la Gran Muralla', icon: '🐉' },
    { id: 'valhalla-honor', name: 'EINHERJAR', description: 'Explorar el Valhalla', icon: '⚔️' },
    { id: 'anubis-judge', name: 'JUICIO DE ANUBIS', description: 'Explorar el Duat', icon: '⚖️' },
    { id: 'machu-picchu-sun', name: 'HIJO DEL SOL', description: 'Explorar Machu Picchu', icon: '⛰️' },
    { id: 'oshun-gold', name: 'ORO DE OSHUN', description: 'Explorar el río de Oshun', icon: '✨' },
    { id: 'pompeii-ash', name: 'CENIZA DE POMPEYA', description: 'Explorar Pompeya', icon: '🌋' },
    { id: 'kukulkan-wind', name: 'SERPIENTE EMPLUMADA', description: 'Explorar Kukulkán', icon: '🪶' },
    { id: 'sedna-ice', name: 'REINA DEL HIELO', description: 'Explorar el Ártico de Sedna', icon: '❄️' },
    { id: 'troy-hero', name: 'HÉROE DE TROYA', description: 'Explorar Troya', icon: '🏛️' },
    { id: 'jerusalem-light', name: 'CIUDAD DE LUZ', description: 'Explorar Jerusalén antigua', icon: '🕯️' },
    { id: 'ragnarok-fire', name: 'CREPÚSCULO', description: 'Explorar el Ragnarök', icon: '🔥' },
    { id: 'all-49', name: 'MULTIVERSO NEXUS', description: 'Visitar los 49 universos', icon: '🌌' },
];

const WORLD_ACHIEVEMENTS = {
    1: 'cyber-explorer', 2: 'solar-tour', 3: 'gallery-goer', 4: 'dj-nexus', 5: 'sysadmin',
    6: 'fluid-physicist', 7: 'racer', 8: 'fractal-hunter', 9: 'satellite-watcher', 10: 'hacker',
    11: 'void-explorer', 12: 'forge-master', 13: 'abyss-diver', 14: 'crystal-carver',
    15: 'storm-chaser', 16: 'toybox', 17: 'chrononaut', 18: 'zero-g',
    19: 'biologist', 20: 'nomad', 21: 'nexus-core',
    22: 'mercury-core', 23: 'venus-clouds', 24: 'earth-biosphere', 25: 'mars-colony',
    26: 'jupiter-storm', 27: 'saturn-rings', 28: 'uranus-ice', 29: 'neptune-winds',
    30: 'zeus-olympus', 31: 'ra-sun', 32: 'thor-asgard', 33: 'mictlan-underworld', 34: 'fuji-spirit',
    35: 'rome-mars-god', 36: 'atlantis-lost', 37: 'amazon-guardian', 38: 'indra-sky', 39: 'great-wall-dragon',
    40: 'valhalla-honor', 41: 'anubis-judge', 42: 'machu-picchu-sun', 43: 'oshun-gold', 44: 'pompeii-ash',
    45: 'kukulkan-wind', 46: 'sedna-ice', 47: 'troy-hero', 48: 'jerusalem-light', 49: 'ragnarok-fire'
};

export class NEXUSProfile {
    constructor(storage = null) {
        this.storage = storage;
        if (this.storage === null) {
            try { this.storage = window.localStorage; } catch (error) { this.storage = null; }
        }
        this.state = this.load();
        this.sessionStart = Date.now();
        this.listeners = new Set();
    }

    load() {
        const base = {
            version: 2,
            visited: [],
            visitCounts: {},
            unlocked: [],
            playtimeMs: 0,
            xp: 0,
            records: {},
            events: [],
            firstSeen: Date.now(),
            lastSeen: Date.now(),
            skills: {},
            inventory: ['blaster-mk1', 'suit-basic'],
            equipped: { weapon: 'blaster-mk1', skin: 'suit-basic' },
            stats: { kills: 0, deaths: 0, damageDealt: 0, bossesDefeated: 0 }
        };
        try {
            const raw = this.storage && this.storage.getItem(STORAGE_KEY);
            if (!raw) return base;
            const parsed = JSON.parse(raw);
            return {
                ...base,
                ...parsed,
                visited: Array.isArray(parsed.visited) ? parsed.visited : [],
                unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : [],
                visitCounts: parsed.visitCounts && typeof parsed.visitCounts === 'object' ? parsed.visitCounts : {},
                xp: Number(parsed.xp) || 0,
                records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
                events: Array.isArray(parsed.events) ? parsed.events.slice(-100) : [],
                skills: parsed.skills && typeof parsed.skills === 'object' ? parsed.skills : {},
                inventory: Array.isArray(parsed.inventory) ? parsed.inventory : [...base.inventory],
                equipped: parsed.equipped && typeof parsed.equipped === 'object' ? { ...base.equipped, ...parsed.equipped } : { ...base.equipped },
                stats: parsed.stats && typeof parsed.stats === 'object' ? { ...base.stats, ...parsed.stats } : { ...base.stats }
            };
        } catch (error) {
            return base;
        }
    }

    save() {
        try {
            this.state.lastSeen = Date.now();
            if (this.storage) this.storage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        } catch (error) { /* almacenamiento no disponible */ }
    }

    onUnlock(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    unlock(id) {
        if (!id || this.state.unlocked.includes(id)) return false;
        const achievement = ACHIEVEMENTS.find(a => a.id === id);
        if (!achievement) return false;
        this.state.unlocked.push(id);
        this.state.events.push({ type: 'achievement', id, at: Date.now() });
        this.save();
        this.listeners.forEach(listener => {
            try { listener(achievement); } catch (error) { console.warn('[NEXUS] Profile listener:', error); }
        });
        return true;
    }

    recordVisit(worldId, worldName) {
        const id = Number(worldId);
        if (!this.state.visited.includes(id)) this.state.visited.push(id);
        this.state.visitCounts[id] = (this.state.visitCounts[id] || 0) + 1;
        this.state.events.push({ type: 'visit', id, name: worldName, at: Date.now() });
        this.state.events = this.state.events.slice(-100);

        this.unlock('first-contact');
        if (WORLD_ACHIEVEMENTS[id]) this.unlock(WORLD_ACHIEVEMENTS[id]);
        if (this.state.visited.length >= 5) this.unlock('half-way');
        if (this.state.visited.length >= 10) this.unlock('all-worlds');
        if (this.state.visited.length >= 21) this.unlock('all-21');
        if (this.state.visited.length >= 29) this.unlock('all-29');
        if (this.state.visited.length >= 49) this.unlock('all-49');
        this.save();
    }

    addXp(amount) {
        this.state.xp = (this.state.xp || 0) + Math.max(0, Math.round(amount));
        this.save();
        return this.state.xp;
    }

    recordEvent(type, data = {}) {
        this.state.events.push({ type, ...data, at: Date.now() });
        this.state.events = this.state.events.slice(-100);
        this.save();
    }

    setRecord(worldId, seconds) {
        const id = String(worldId);
        const current = this.state.records[id];
        if (!current || seconds > current.bestSeconds) {
            this.state.records[id] = {
                bestSeconds: Math.round(seconds * 10) / 10,
                visits: (current?.visits || 0) + 1,
                at: Date.now()
            };
            this.save();
            return true;
        }
        current.visits = (current.visits || 0) + 1;
        this.save();
        return false;
    }

    tick(seconds) {
        this.state.playtimeMs += Math.round(seconds * 1000);
        if (this.state.playtimeMs >= 600000) this.unlock('marathon');
        // Guardar cada 15 s para no escribir en cada frame
        if (!this._lastSave || Date.now() - this._lastSave > 15000) {
            this._lastSave = Date.now();
            this.save();
        }
    }

    getSummary() {
        return {
            visited: [...this.state.visited],
            visitCount: this.state.visited.length,
            unlocked: [...this.state.unlocked],
            achievementCount: this.state.unlocked.length,
            totalAchievements: ACHIEVEMENTS.length,
            playtimeSeconds: Math.round(this.state.playtimeMs / 1000),
            xp: this.state.xp || 0,
            level: Math.floor((this.state.xp || 0) / 200) + 1,
            records: { ...this.state.records },
            skills: { ...(this.state.skills || {}) },
            inventory: [...(this.state.inventory || [])],
            equipped: { ...(this.state.equipped || {}) },
            stats: { ...(this.state.stats || {}) }
        };
    }

    getSkillLevel(id) { return Number(this.state.skills?.[id] || 0); }
    canUnlockSkill(id) {
        const skill = SKILLS.find(s => s.id === id);
        if (!skill) return false;
        const lvl = this.getSkillLevel(id);
        return lvl < skill.max && (this.state.xp || 0) >= skill.cost;
    }
    unlockSkill(id) {
        const skill = SKILLS.find(s => s.id === id);
        if (!skill) return false;
        const lvl = this.getSkillLevel(id);
        if (lvl >= skill.max || (this.state.xp || 0) < skill.cost) return false;
        this.state.xp -= skill.cost;
        this.state.skills[id] = lvl + 1;
        this.recordEvent('skill-unlock', { id, level: lvl + 1 });
        this.save();
        return true;
    }
    addItem(id) {
        if (!ITEMS.find(i => i.id === id)) return false;
        if (!this.state.inventory.includes(id)) this.state.inventory.push(id);
        this.save();
        return true;
    }
    equipItem(id) {
        const item = ITEMS.find(i => i.id === id);
        if (!item || !this.state.inventory.includes(id)) return false;
        this.state.equipped[item.type] = id;
        this.save();
        return true;
    }
    getEquipped(type) { return this.state.equipped?.[type] || null; }
    getPlayerStats() {
        const hpSkill = this.getSkillLevel('hp-up');
        const dmgSkill = this.getSkillLevel('dmg-up');
        const speedSkill = this.getSkillLevel('speed');
        const shieldSkill = this.getSkillLevel('shield');
        const critSkill = this.getSkillLevel('crit');
        const weapon = ITEMS.find(i => i.id === this.state.equipped?.weapon) || ITEMS[0];
        const skin = ITEMS.find(i => i.id === this.state.equipped?.skin) || ITEMS[3];
        return {
            maxHp: 100 + hpSkill * 25 + (skin.hp || 0),
            damage: (weapon.dmg || 1) + dmgSkill,
            fireRate: weapon.rate || 1,
            speedMult: 1 + speedSkill * 0.15,
            dash: this.getSkillLevel('dash') > 0,
            shieldMax: shieldSkill * 20,
            shieldRegen: shieldSkill * 2.5,
            critChance: critSkill * 0.1,
            weaponId: weapon.id,
            skinId: skin.id
        };
    }

    export() {
        return JSON.stringify({ ...this.state }, null, 2);
    }

    importData(jsonText) {
        try {
            const parsed = JSON.parse(jsonText);
            if (!parsed || typeof parsed !== 'object') return false;
            // merge over defaults
            const defaults = {
                version: 2, visited: [], visitCounts: {}, unlocked: [], playtimeMs: 0, xp: 0,
                records: {}, events: [], firstSeen: Date.now(), lastSeen: Date.now(),
                skills: {}, inventory: ['blaster-mk1','suit-basic'], equipped: { weapon:'blaster-mk1', skin:'suit-basic' },
                stats: { kills:0, deaths:0, damageDealt:0, bossesDefeated:0 }
            };
            this.state = {
                ...defaults,
                ...parsed,
                visited: Array.isArray(parsed.visited) ? parsed.visited : defaults.visited,
                unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : defaults.unlocked,
                visitCounts: parsed.visitCounts && typeof parsed.visitCounts === 'object' ? parsed.visitCounts : defaults.visitCounts,
                xp: Number(parsed.xp) || 0,
                records: parsed.records && typeof parsed.records === 'object' ? parsed.records : defaults.records,
                events: Array.isArray(parsed.events) ? parsed.events.slice(-100) : [],
                skills: parsed.skills && typeof parsed.skills === 'object' ? parsed.skills : defaults.skills,
                inventory: Array.isArray(parsed.inventory) ? parsed.inventory : defaults.inventory,
                equipped: parsed.equipped && typeof parsed.equipped === 'object' ? { ...defaults.equipped, ...parsed.equipped } : defaults.equipped,
                stats: parsed.stats && typeof parsed.stats === 'object' ? { ...defaults.stats, ...parsed.stats } : defaults.stats
            };
            this.save();
            return true;
        } catch(e) { return false; }
    }

    reset() {
        try { this.storage && this.storage.removeItem(STORAGE_KEY); } catch (error) { /* noop */ }
        this.state = this.load();
    }

    get achievements() { return ACHIEVEMENTS; }
    get skills() { return SKILLS; }
    get items() { return ITEMS; }
}
