/**
 * NEXUS-VERSE // Banda sonora procedural por universo
 * 21 paisajes sonoros únicos generados con WebAudio (sin archivos de audio).
 * Todo se enruta al bus maestro, respeta el volumen y se funde al cambiar de mundo.
 */

const SOUNDS = {
    1:  { name: 'NEÓN LLUVIOSO', drift: [55, 110], wave: 'sawtooth', noise: 0.18, band: 900, lfo: 0.7, notes: [220, 277, 330, 440], tempo: 0.9 },
    2:  { name: 'VACÍO SOLAR', drift: [42, 84], wave: 'sine', noise: 0.05, band: 2200, lfo: 0.25, notes: [110, 165, 220], tempo: 1.8 },
    3:  { name: 'GALERÍA GLSL', drift: [98, 196], wave: 'triangle', noise: 0.03, band: 3200, lfo: 0.4, notes: [523, 659, 784, 1046], tempo: 1.4 },
    4:  { name: 'PULSO DE AUDIO', drift: [65, 130], wave: 'sawtooth', noise: 0.08, band: 600, lfo: 2.2, notes: [110, 146, 196, 261], tempo: 0.35 },
    5:  { name: 'OS HUM', drift: [120, 240], wave: 'square', noise: 0.02, band: 4200, lfo: 1.1, notes: [440, 554, 659], tempo: 0.7 },
    6:  { name: 'FLUIDO', drift: [48, 96], wave: 'sine', noise: 0.3, band: 420, lfo: 0.55, notes: [196, 261, 329], tempo: 1.1 },
    7:  { name: 'SYNTHWAVE', drift: [55, 110], wave: 'sawtooth', noise: 0.06, band: 1400, lfo: 3.2, notes: [220, 261, 329, 392], tempo: 0.28 },
    8:  { name: 'FRACTAL', drift: [73, 146], wave: 'triangle', noise: 0.04, band: 2600, lfo: 0.35, notes: [392, 523, 659, 880], tempo: 1.6 },
    9:  { name: 'RADIO SATELITAL', drift: [66, 132], wave: 'sine', noise: 0.22, band: 1800, lfo: 0.9, notes: [330, 440, 550], tempo: 0.8 },
    10: { name: 'HACKEO', drift: [50, 100], wave: 'square', noise: 0.12, band: 1100, lfo: 2.6, notes: [146, 196, 233, 311], tempo: 0.4 },
    11: { name: 'VACÍO PROFUNDO', drift: [36, 72], wave: 'sine', noise: 0.06, band: 300, lfo: 0.18, notes: [98, 147, 196], tempo: 2.4 },
    12: { name: 'FORJA', drift: [44, 88], wave: 'sawtooth', noise: 0.26, band: 520, lfo: 1.4, notes: [98, 130, 164], tempo: 0.6 },
    13: { name: 'ABISMO', drift: [40, 80], wave: 'sine', noise: 0.28, band: 360, lfo: 0.45, notes: [110, 164, 220], tempo: 1.5 },
    14: { name: 'CRISTAL', drift: [110, 220], wave: 'triangle', noise: 0.05, band: 3800, lfo: 0.6, notes: [659, 784, 988, 1318], tempo: 1.1 },
    15: { name: 'TORMENTA', drift: [38, 76], wave: 'sawtooth', noise: 0.42, band: 700, lfo: 1.8, notes: [87, 116, 155], tempo: 0.5 },
    16: { name: 'DIORAMA', drift: [131, 262], wave: 'triangle', noise: 0.03, band: 4800, lfo: 1.2, notes: [523, 587, 659, 784], tempo: 0.65 },
    17: { name: 'TIEMPO', drift: [60, 120], wave: 'square', noise: 0.06, band: 1600, lfo: 2.0, notes: [261, 349, 440], tempo: 0.5 },
    18: { name: 'ZERO-G', drift: [58, 116], wave: 'sawtooth', noise: 0.14, band: 1000, lfo: 0.8, notes: [174, 233, 293, 349], tempo: 0.45 },
    19: { name: 'BIOLOGÍA', drift: [52, 104], wave: 'sine', noise: 0.1, band: 800, lfo: 1.0, notes: [196, 246, 294, 392], tempo: 0.9 },
    20: { name: 'DESIERTO', drift: [46, 92], wave: 'triangle', noise: 0.35, band: 480, lfo: 0.3, notes: [110, 147, 220], tempo: 2.0 },
    21: { name: 'NÚCLEO NEXUS', drift: [64, 128], wave: 'sine', noise: 0.04, band: 2800, lfo: 0.5, notes: [261, 329, 392, 523, 659], tempo: 1.0 }
};

export class SoundscapeSystem {
    constructor(engine) {
        this.engine = engine;
        this.bus = engine.audioBus;
        this.worldId = null;
        this.config = null;
        this.nodes = [];
        this.sources = [];
        this.noiseNode = null;
        this.noteTimer = 0;
        this.noteIndex = 0;
        this.pendingWorld = null;
        this.volume = 0.16;
        this.muted = false;
    }

    init() {
        this.bus.onUnlock(() => {
            if (this.pendingWorld) {
                const id = this.pendingWorld;
                this.pendingWorld = null;
                this.setWorld(id);
            }
        });
    }

    setWorld(worldId) {
        const id = Number(worldId);
        if (!SOUNDS[id]) return;
        if (!this.bus.ctx) { this.pendingWorld = id; return; }
        this.fadeOut();
        this.worldId = id;
        this.config = SOUNDS[id];
        this.noteIndex = 0;
        this.noteTimer = 0;
        this.build();
    }

    build() {
        const ctx = this.bus.ctx;
        if (!ctx || !this.config) return;
        const c = this.config;

        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, ctx.currentTime);
        master.gain.exponentialRampToValueAtTime(this.muted ? 0.0001 : this.volume, ctx.currentTime + 1.2);
        if (this.bus.music) master.connect(this.bus.music);
        this.master = master;
        this.nodes.push(master);

        // Dos osciladores desafinados = base armónica
        c.drift.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = c.wave;
            osc.frequency.value = freq;
            osc.detune.value = i === 0 ? -7 : 7;
            gain.gain.value = i === 0 ? 0.55 : 0.3;
            osc.connect(gain);
            gain.connect(master);
            osc.start();
            this.sources.push(osc);
            this.nodes.push(gain);
        });

        // Ruido filtrado (viento, lluvia, estática, agua...)
        const noiseBuffer = this.createNoiseBuffer(ctx, 2);
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = c.band;
        filter.Q.value = 0.7;
        const noiseGain = ctx.createGain();
        noiseGain.gain.value = c.noise;
        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(master);
        noise.start();
        this.noiseNode = noise;
        this.filter = filter;
        this.noiseGain = noiseGain;
        this.sources.push(noise);
        this.nodes.push(filter, noiseGain);

        // LFO que da movimiento al conjunto
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.value = c.lfo;
        lfoGain.gain.value = this.volume * 0.35;
        lfo.connect(lfoGain);
        lfoGain.connect(master.gain);
        lfo.start();
        this.sources.push(lfo);
        this.nodes.push(lfoGain);
    }

    createNoiseBuffer(ctx, seconds) {
        const length = Math.floor(ctx.sampleRate * seconds);
        const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let last = 0;
        for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1;
            last = (last + 0.02 * white) / 1.02; // ruido rosa aproximado
            data[i] = last * 3.2;
        }
        return buffer;
    }

    fadeOut() {
        const ctx = this.bus.ctx;
        if (!ctx || !this.master) return;
        const t = ctx.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setValueAtTime(Math.max(0.0001, this.master.gain.value), t);
        this.master.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        const old = [...this.sources];
        const oldNodes = [...this.nodes];
        setTimeout(() => {
            old.forEach(source => { try { source.stop(); } catch (e) { /* ya detenido */ } });
            oldNodes.forEach(node => { try { node.disconnect(); } catch (e) { /* noop */ } });
        }, 420);
        this.sources = [];
        this.nodes = [];
        this.master = null;
        this.noiseNode = null;
    }

    update(delta) {
        if (!this.master || !this.config || !this.bus.ctx) return;
        const ctx = this.bus.ctx;
        const c = this.config;
        this.noteTimer += delta;

        // Modulación lenta del filtro
        if (this.filter) {
            const target = c.band * (0.85 + Math.sin(ctx.currentTime * c.lfo * 0.3) * 0.25);
            this.filter.frequency.setTargetAtTime(target, ctx.currentTime, 0.4);
        }

        // Melodía/acentos propios de cada universo
        if (this.noteTimer >= c.tempo && !this.engine.settings?.paused) {
            this.noteTimer = 0;
            const freq = c.notes[this.noteIndex % c.notes.length];
            this.noteIndex++;
            this.bus.playTone({
                frequency: freq,
                type: c.wave === 'sawtooth' ? 'triangle' : c.wave,
                duration: Math.min(0.9, c.tempo * 1.4),
                gain: 0.035,
                bus: 'music'
            });
        }
    }

    /** Sonido de interacción particular del universo. */
    playAction(step = 1) {
        if (!this.config) return;
        const notes = this.config.notes;
        const freq = notes[step % notes.length];
        this.bus.playTone({ frequency: freq, type: this.config.wave, duration: 0.26, gain: 0.1, bus: 'sfx' });
    }

    setMuted(muted) {
        this.muted = !!muted;
        if (this.master && this.bus.ctx) {
            const target = this.muted ? 0.0001 : this.volume;
            this.master.gain.setTargetAtTime(target, this.bus.ctx.currentTime, 0.2);
        }
        return this.muted;
    }

    getInfo() {
        return {
            worldId: this.worldId,
            name: this.config ? this.config.name : null,
            activeSources: this.sources.length,
            muted: this.muted,
            volume: this.volume,
            contextState: this.bus.ctx ? this.bus.ctx.state : 'not-created'
        };
    }

    dispose() {
        this.fadeOut();
        this.pendingWorld = null;
    }
}
