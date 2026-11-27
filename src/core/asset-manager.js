/**
 * NEXUS-VERSE // Gestor de recursos
 * Instrumenta fetch para informar del progreso real de descarga y aplica
 * timeouts de red. También precarga mundos vecinos en tiempo muerto.
 */
export class AssetManager {
    constructor(options = {}) {
        this.timeoutMs = options.timeoutMs || 20000;
        this.pending = new Map();       // id -> { url, started }
        this.completed = new Set();     // urls ya descargadas
        this.failed = new Set();
        this.listeners = new Set();
        this.installed = false;
        this.originalFetch = null;
        this.totalSeen = 0;
    }

    /** Instala el wrapper de fetch. Debe llamarse antes de cargar el primer mundo. */
    install() {
        if (this.installed) return;
        this.originalFetch = window.fetch.bind(window);
        const manager = this;
        window.fetch = function (input, init = {}) {
            const url = typeof input === 'string' ? input : (input && input.url) || String(input);
            const id = url + '#' + (manager.totalSeen++);
            manager.pending.set(id, { url, started: performance.now() });
            manager.emit();

            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), manager.timeoutMs);
            const externalSignal = init.signal || (input && input.signal);

            const abortFromOutside = () => controller.abort();
            if (externalSignal) {
                if (externalSignal.aborted) controller.abort();
                else externalSignal.addEventListener('abort', abortFromOutside, { once: true });
            }

            const finish = (ok) => {
                clearTimeout(timer);
                manager.pending.delete(id);
                if (ok) manager.completed.add(url);
                else manager.failed.add(url);
                if (externalSignal) externalSignal.removeEventListener('abort', abortFromOutside);
                manager.emit();
            };

            return manager.originalFetch(input, { ...init, signal: controller.signal })
                .then(response => { finish(response.ok); return response; })
                .catch(error => {
                    finish(false);
                    const name = controller.signal.aborted ? 'Timeout al descargar ' + url : 'Error de red al descargar ' + url;
                    throw new Error(name + (error && error.message ? ' :: ' + error.message : ''));
                });
        };
        this.installed = true;
    }

    uninstall() {
        if (!this.installed) return;
        window.fetch = this.originalFetch;
        this.installed = false;
    }

    onProgress(listener) {
        this.listeners.add(listener);
        listener(this.getProgress());
        return () => this.listeners.delete(listener);
    }

    getProgress() {
        const done = this.completed.size;
        const total = done + this.pending.size + this.failed.size;
        const current = this.pending.size ? [...this.pending.values()][this.pending.size - 1].url : '';
        return {
            done,
            total,
            failed: this.failed.size,
            pendingCount: this.pending.size,
            ratio: total === 0 ? 0 : done / total,
            current: current.split('/').pop() || current
        };
    }

    emit() {
        const progress = this.getProgress();
        this.listeners.forEach(listener => {
            try { listener(progress); } catch (error) { console.warn('[NEXUS] AssetManager listener:', error); }
        });
    }

    /** Precarga de forma diferida los módulos de los mundos vecinos. */
    precacheNeighbors(currentId, loaders, radius = 1) {
        const run = () => {
            loaders.forEach((load, id) => {
                if (Math.abs(id - currentId) > radius || id === currentId) return;
                Promise.resolve().then(load).catch(() => { /* precarga opcional */ });
            });
        };
        if ('requestIdleCallback' in window) {
            requestIdleCallback(run, { timeout: 3000 });
        } else {
            setTimeout(run, 1200);
        }
    }
}
