// Analizador de sonido: reproduce un bucle de sintetizador de fondo y expone espectro para el visualizer
export class SynthwaveAnalyzer {
    constructor(audioBus = null) {
        this.audioBus = audioBus;
        this.ctx = null;
        this.analyser = null;
        this.playing = false;
        this.oscillators = [];
        this.timer = null;
    }

    init() {
        if (this.audioBus) this.ctx = this.audioBus.ensureContext();
        if (!this.ctx) {
            const Ctor = window.AudioContext || window.webkitAudioContext;
            if (!Ctor) return;
            this.ctx = new Ctor();
            this.ownsContext = true;
        }
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 128;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.3;
        this.analyser.connect(gain);
        if (this.audioBus && this.audioBus.music) gain.connect(this.audioBus.music);
        else gain.connect(this.ctx.destination);
        this.startLoop();
    }

    startLoop() {
        if (!this.ctx || this.playing) return;
        this.playing = true;
        // Síntesis simple en bucle sin WebAudio lazy timing, InProcess
        const timer = () => {
            if (!this.ctx || this.ctx.state === 'closed') {
                this.playing = false;
                return;
            }
            this.ctx.resume();
        };
        timer();
        this.timer = setInterval(timer, 100);
    }

    playNote() {
        const oscillator = this.ctx?.createOscillator();
        const gainNode = this.ctx?.createGain();
        oscillator.type = 'sawtooth';
        oscillator.frequency.value = 200 + Math.random() * 100;
        gainNode.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.4);
        oscillator.connect(gainNode);
        gainNode.connect(this.audioBus && this.audioBus.sfx ? this.audioBus.sfx : this.ctx.destination);
        oscillator.start();
        oscillator.stop(this.ctx.currentTime + 0.4);
    }

    getByteFrequencyData() {
        const data = new Uint8Array(64);
        if (this.analyser) this.analyser.getByteFrequencyData(data);
        return data;
    }

    dispose() {
        if (this.timer) clearInterval(this.timer);
        if (this.ctx && this.ownsContext && this.ctx.state !== 'closed') this.ctx.close().catch(() => {});
        this.ctx = null;
        this.analyser = null;
    }
}
