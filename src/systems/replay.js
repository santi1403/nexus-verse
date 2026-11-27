/**
 * NEXUS-VERSE // Grabador y reproductor de cámara (F7)
 * Guarda transformaciones en un buffer circular de 60 s y las reproduce sin
 * actualizar la física del universo.
 */
export class ReplaySystem {
    constructor(engine) {
        this.engine = engine;
        this.frames = [];
        this.maxFrames = 3600;
        this.recording = true;
        this.playing = false;
        this.cursor = 0;
        this.savedCamera = null;
        this.savedWorldUpdate = null;
    }

    init() {
        this.onKeyDown = event => {
            if (event.code === 'F7' && !event.repeat) {
                event.preventDefault();
                this.toggle();
            }
        };
        window.addEventListener('keydown', this.onKeyDown);
    }

    record(camera) {
        if (!this.recording || this.playing) return;
        this.frames.push({
            t: Date.now(),
            p: camera.position.toArray(),
            q: camera.quaternion.toArray(),
            world: this.engine.activeEntry ? this.engine.activeEntry.id : null
        });
        if (this.frames.length > this.maxFrames) this.frames.shift();
    }

    toggle() {
        if (this.playing) this.stop();
        else this.play();
        return this.playing;
    }

    play() {
        if (this.frames.length < 30) return false;
        this.playing = true;
        this.cursor = 0;
        this.savedCamera = {
            position: this.engine.camera.position.clone(),
            quaternion: this.engine.camera.quaternion.clone()
        };
        document.body.classList.add('replay-mode');
        const banner = document.createElement('div');
        banner.id = 'replay-banner';
        banner.textContent = '▶ REPRODUCIENDO · ' + this.frames.length + ' fotogramas · F7 para salir';
        document.body.appendChild(banner);
        return true;
    }

    stop() {
        this.playing = false;
        document.body.classList.remove('replay-mode');
        document.getElementById('replay-banner')?.remove();
        if (this.savedCamera) {
            this.engine.camera.position.copy(this.savedCamera.position);
            this.engine.camera.quaternion.copy(this.savedCamera.quaternion);
        }
    }

    /** Devuelve true si consumió el frame (el engine debe saltar world.update). */
    update() {
        if (!this.playing) return false;
        if (this.cursor >= this.frames.length) { this.stop(); return false; }
        const frame = this.frames[this.cursor++];
        this.engine.camera.position.fromArray(frame.p);
        this.engine.camera.quaternion.fromArray(frame.q);
        return true;
    }

    clear() { this.frames = []; }

    getInfo() {
        return { recording: this.recording, playing: this.playing, frames: this.frames.length, seconds: Math.round(this.frames.length / 60) };
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        this.stop();
    }
}
