// Personalización de la nave: lista de mods, algunos reactivables
export class CarCustomization {
    constructor(scene, ship, config) {
        this.scene = scene;
        this.ship = ship;
        this.config = config;
        this.panel = null;
    }

    init() {
        this.panel = document.createElement('div');
        this.panel.id = 'car-customization';
        this.panel.className = 'os-panel';
        this.panel.innerHTML = `
            <div class="os-panel-header"><span>🚗 PERSONALIZA LA Nave</span><button id="car-customize-close">✕</button></div>
            <div class="car-customize-body">
                <div class="car-mods"></div>
            </div>
        `;
        document.body.appendChild(this.panel);
        this.panel.style.display = 'none';
        const mods = this.panel.querySelector('.car-mods');
        const modList = [
            { id: 'acceleration', label: 'Piloto Automático (aceleración +25%)', apply: () => this.applyMod('acceleration', 0.25) },
            { id: 'tuning', label: 'Suspensión Tuneada (-30% sizing)', apply: () => this.applyMod('tuning', -0.3) },
            { id: 'antenna', label: 'Antena Minidisco', apply: () => this.applyMod('antenna', 1) }
        ];
        this.modsApplied = new Map();
        modList.forEach(mod => {
            const row = document.createElement('button');
            row.className = 'car-mod-item';
            row.innerText = mod.label;
            row.onclick = () => {
                if (this.modsApplied.has(mod.id)) return;
                this.modsApplied.set(mod.id, true);
                mod.apply();
                this.updateProgress();
            };
            mods.appendChild(row);
        });
        document.getElementById('car-customize-close').onclick = () => this.hide();
        this.show();
    }

    applyMod(type, value) {
        // Traduce mods sencillos a actualizaciones de la nave
        if (type === 'acceleration' && this.ship) {
            this.ship.acceleration = (this.ship.acceleration || 1) * (1 + value);
        }
        if (type === 'tuning' && this.ship) {
            this.ship.mesh.scale.multiplyScalar(1 + value);
        }
    }

    updateProgress() {
        const rows = this.panel.querySelectorAll('.car-mod-item');
        rows.forEach(r => r.style.opacity = '0.9');
    }

    show() { this.panel.style.display = 'flex'; }
    hide() { this.panel.style.display = 'none'; }

    dispose() {
        this.panel?.remove();
        this.panel = null;
    }
}
