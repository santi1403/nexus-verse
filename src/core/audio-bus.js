/**
 * NEXUS-VERSE // Bus de audio global
 * Contexto WebAudio único, ganancia maestro, atenuación por mundo y helpers espaciales.
 * Se crea solo tras un gesto del usuario (política de autoplay de los navegadores).
 */
export class AudioBus {
    constructor() {
        this.ctx = null;
        this.master = null;
        this.music = null;
        this.sfx = null;
        this.volume = 0.7;
        this.muted = false;
        this.worldGain = null;
        this.unlocked = false;
        this.onUnlockCallbacks = [];
    }

    /** Crea el contexto si aún no existe. Seguro llamarlo en cada interacción. */
    ensureContext() {
        if (!this.ctx) {
            const Ctor = window.AudioContext || window.webkitAudioContext;
            if (!Ctor) return null;
            try {
                this.ctx = new Ctor();
                this.master = this.ctx.createGain();
                this.music = this.ctx.createGain();
                this.sfx = this.ctx.createGain();
                this.worldGain = this.ctx.createGain();

                this.master.gain.value = this.muted ? 0 : this.volume;
                this.music.gain.value = 1;
                this.sfx.gain.value = 1;
                this.worldGain.gain.value = 1;

                this.music.connect(this.master);
                this.sfx.connect(this.master);
                this.worldGain.connect(this.master);
                this.master.connect(this.ctx.destination);
                this.unlocked = true;
                this.onUnlockCallbacks.forEach(cb => cb(this.ctx));
                this.onUnlockCallbacks = [];
            } catch (error) {
                console.warn('[NEXUS] No se pudo crear el bus de audio:', error);
                return null;
            }
        }
        if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
        return this.ctx;
    }

    onUnlock(callback) {
        if (this.ctx) callback(this.ctx);
        else this.onUnlockCallbacks.push(callback);
    }

    installGestureUnlock() {
        if (this._gestureInstalled) return;
        this._gestureInstalled = true;
        const unlock = () => this.ensureContext();
        window.addEventListener('pointerdown', unlock, { once: true });
        window.addEventListener('keydown', unlock, { once: true });
    }

    setVolume(value) {
        this.volume = Math.max(0, Math.min(1, Number(value) || 0));
        if (this.master && this.ctx) {
            this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
        }
        return this.volume;
    }

    setMuted(muted) {
        this.muted = !!muted;
        this.setVolume(this.volume);
        return this.muted;
    }

    /** Crossfade suave al cambiar de universo. */
    crossfadeWorld(worldId) {
        if (!this.ctx || !this.worldGain) return;
        const now = this.ctx.currentTime;
        const g = this.worldGain.gain;
        g.cancelScheduledValues(now);
        g.setValueAtTime(Math.max(g.value, 0.001), now);
        g.linearRampToValueAtTime(0.25, now + 0.12);
        g.linearRampToValueAtTime(1, now + 0.6);
        this.currentWorld = worldId;
    }

    /** Tono sintético corto, opcionalmente posicionado en 3D. */
    playTone({ frequency = 440, type = 'sine', duration = 0.2, gain = 0.1, position = null, bus = 'sfx' } = {}) {
        const ctx = this.ensureContext();
        if (!ctx) return null;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        const target = bus === 'music' ? this.music : this.sfx;
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, ctx.currentTime);
        env.gain.setValueAtTime(0.0001, ctx.currentTime);
        env.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), ctx.currentTime + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
        osc.connect(env);

        if (position && ctx.listener && typeof ctx.createPanner === 'function') {
            const panner = ctx.createPanner();
            panner.panningModel = 'HRTF';
            panner.distanceModel = 'inverse';
            panner.refDistance = 2;
            panner.maxDistance = 120;
            panner.rolloffFactor = 1;
            if (panner.positionX) {
                panner.positionX.value = position.x || 0;
                panner.positionY.value = position.y || 0;
                panner.positionZ.value = position.z || 0;
            } else if (panner.setPosition) {
                panner.setPosition(position.x || 0, position.y || 0, position.z || 0);
            }
            env.connect(panner);
            panner.connect(target);
        } else {
            env.connect(target);
        }

        osc.start();
        osc.stop(ctx.currentTime + duration + 0.05);
        return osc;
    }

    /** Nota de desbloqueo de logro. */
    playAchievement() {
        [523.25, 659.25, 783.99].forEach((freq, i) => {
            setTimeout(() => this.playTone({ frequency: freq, type: 'triangle', duration: 0.25, gain: 0.09 }), i * 110);
        });
    }

    getState() {
        return {
            unlocked: this.unlocked,
            contextState: this.ctx ? this.ctx.state : 'not-created',
            volume: this.volume,
            muted: this.muted,
            currentWorld: this.currentWorld || null
        };
    }

    dispose() {
        if (this.ctx && this.ctx.state !== 'closed') this.ctx.close().catch(() => {});
        this.ctx = null;
    }
}
