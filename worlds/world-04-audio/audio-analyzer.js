export class AudioAnalyzer {
    constructor(audioBus = null) {
        this.audioBus = audioBus;
        this.audioCtx = null;
        this.analyser = null;
        this.dataArray = null;
        this.isPlaying = false;
        this.oscillator = null;
        this.gainNode = null;
        this.ownsContext = false;
    }

    init(fftSize = 512) {
        if (this.audioBus) {
            this.audioCtx = this.audioBus.ensureContext();
        }
        if (!this.audioCtx) {
            const Ctor = window.AudioContext || window.webkitAudioContext;
            if (!Ctor) return;
            this.audioCtx = new Ctor();
            this.ownsContext = true;
        }
        this.analyser = this.audioCtx.createAnalyser();
        this.analyser.fftSize = fftSize;
        this.analyser.smoothingTimeConstant = 0.8;

        const bufferLength = this.analyser.frequencyBinCount;
        this.dataArray = new Uint8Array(bufferLength);
    }

    startSynthesizer() {
        // El AudioContext se crea solo tras un gesto del usuario (evita el bloqueo de autoplay).
        if (!this.audioCtx) this.init();
        if (this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }

        if (this.isPlaying) return;

        // Generador sintetizador base rítmico para probar el visualizador sin archivos externos
        this.oscillator = this.audioCtx.createOscillator();
        this.gainNode = this.audioCtx.createGain();

        this.oscillator.type = 'sawtooth';
        this.oscillator.frequency.setValueAtTime(110, this.audioCtx.currentTime); // Nota A2

        this.gainNode.gain.setValueAtTime(0.15, this.audioCtx.currentTime);

        this.oscillator.connect(this.gainNode);
        this.gainNode.connect(this.analyser);
        if (this.audioBus && this.audioBus.music) this.analyser.connect(this.audioBus.music);
        else this.analyser.connect(this.audioCtx.destination);

        this.oscillator.start();
        this.isPlaying = true;
    }

    stop() {
        if (this.oscillator && this.isPlaying) {
            this.oscillator.stop();
            this.oscillator.disconnect();
            this.isPlaying = false;
        }
    }

    getFrequencies() {
        if (!this.analyser || !this.isPlaying) {
            // Retornar datos falsos dinámicos si no está sonando para mantener animación
            if (!this.fallbackArray) this.fallbackArray = new Uint8Array(256);
            for(let i=0; i<this.fallbackArray.length; i++) {
                this.fallbackArray[i] = Math.sin(Date.now() * 0.005 + i * 0.1) * 50 + 50;
            }
            return this.fallbackArray;
        }
        this.analyser.getByteFrequencyData(this.dataArray);
        return this.dataArray;
    }

    dispose() {
        this.stop();
        if (this.audioCtx && this.ownsContext && this.audioCtx.state !== 'closed') {
            this.audioCtx.close().catch(() => {});
        }
        this.audioCtx = null;
    }
}