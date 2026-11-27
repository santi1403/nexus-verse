/**
 * NEXUS-VERSE // Tutorial guiado por universo (solo la primera visita)
 */
export class TutorialSystem {
    constructor(engine) {
        this.engine = engine;
        this.panel = null;
        this.steps = [];
        this.index = 0;
        this.visible = false;
    }

    init() {
        if (document.getElementById('nexus-tutorial')) return;
        const style = document.createElement('style');
        style.id = 'nexus-tutorial-style';
        style.textContent = `
            #nexus-tutorial {
                position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%);
                z-index: 40; width: min(520px, 92vw); background: rgba(3,8,22,.94);
                border: 1px solid #00f3ff; border-radius: 6px; padding: 12px 16px;
                color: #d9ecff; font-family: 'Courier New', monospace; font-size: .75rem;
                box-shadow: 0 0 26px rgba(0,243,255,.2); display: none;
            }
            #nexus-tutorial.visible { display: block; }
            #nexus-tutorial b { color: #00f3ff; }
            #nexus-tutorial .tutorial-actions { display:flex; justify-content:space-between; align-items:center; margin-top:8px; }
            #nexus-tutorial button {
                background: transparent; color: #00f3ff; border: 1px solid rgba(0,243,255,.5);
                font-family: inherit; font-size: .68rem; padding: 4px 10px; cursor: pointer; border-radius: 3px;
            }
            body.hide-hud #nexus-tutorial { display:none; }
        `;
        document.head.appendChild(style);
        const panel = document.createElement('div');
        panel.id = 'nexus-tutorial';
        document.body.appendChild(panel);
        this.panel = panel;
    }

    start(worldId, name, hints) {
        const key = 'tutorial-' + worldId;
        if (this.engine.profile.state.tutorials && this.engine.profile.state.tutorials[key]) return;
        this.steps = (hints || []).map(([key, label]) => ({ key, label }));
        if (!this.steps.length) return;
        this.steps.push({ key: 'F', label: 'Usar el portal interuniversal' });
        this.steps.push({ key: 'F9 / F10', label: 'Captura de pantalla / ocultar HUD' });
        this.index = 0;
        this.worldId = worldId;
        this.name = name;
        this.visible = true;
        this.panel.classList.add('visible');
        this.render();
    }

    render() {
        if (!this.visible || !this.panel || !this.steps[this.index]) return;
        const step = this.steps[this.index];
        this.panel.innerHTML = `
            <div><b>TUTORIAL · ${this.name}</b></div>
            <div style="margin-top:6px">[${step.key}] — ${step.label}</div>
            <div class="tutorial-actions">
                <span>${this.index + 1} / ${this.steps.length}</span>
                <span>
                    <button id="tutorial-next">SIGUIENTE →</button>
                    <button id="tutorial-close">CERRAR</button>
                </span>
            </div>`;
        this.panel.querySelector('#tutorial-next').onclick = () => {
            this.index++;
            if (this.index >= this.steps.length) this.close();
            else this.render();
        };
        this.panel.querySelector('#tutorial-close').onclick = () => this.close();
    }

    close() {
        this.visible = false;
        this.panel?.classList.remove('visible');
        if (!this.engine.profile.state.tutorials) this.engine.profile.state.tutorials = {};
        this.engine.profile.state.tutorials['tutorial-' + this.worldId] = true;
        this.engine.profile.save();
    }

    dispose() {
        this.panel?.remove();
        document.getElementById('nexus-tutorial-style')?.remove();
    }
}
