/**
 * NEXUS-VERSE // Controles táctiles
 * Joystick virtual que emite eventos W/A/S/D y botones de acción. Compatible con
 * los mundos que leen window keydown/keyup (no requiere cambios en cada mundo).
 */
const KEY_BY_DIRECTION = {
    up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD',
    action: 'KeyE', upAlt: 'Space', downAlt: 'ShiftLeft'
};

export class TouchControls {
    constructor() {
        this.root = null;
        this.enabled = false;
        this.activeKeys = new Set();
        this.pointerId = null;
    }

    init(force = false) {
        if (document.getElementById('nexus-touch-controls')) return;
        const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        this.enabled = force || coarse;
        if (!this.enabled) return;

        const style = document.createElement('style');
        style.id = 'nexus-touch-style';
        style.textContent = `
            #nexus-touch-controls { position:fixed; inset:0; z-index:35; pointer-events:none; display:none; }
            #nexus-touch-controls.enabled { display:block; }
            #touch-stick {
                position:absolute; left:24px; bottom:120px; width:130px; height:130px; border-radius:50%;
                border:2px solid rgba(0,243,255,.55); background:rgba(3,8,22,.55); pointer-events:auto;
                box-shadow:inset 0 0 22px rgba(0,243,255,.15); touch-action:none;
            }
            #touch-knob {
                position:absolute; left:50%; top:50%; width:52px; height:52px; margin:-26px 0 0 -26px;
                border-radius:50%; background:rgba(0,243,255,.35); border:2px solid #00f3ff;
                box-shadow:0 0 16px rgba(0,243,255,.6);
            }
            .touch-btn {
                position:absolute; width:62px; height:62px; border-radius:50%; pointer-events:auto;
                background:rgba(255,0,85,.18); border:2px solid rgba(255,0,85,.75); color:#fff;
                font-family:'Courier New',monospace; font-size:.68rem; touch-action:none;
            }
            #touch-action { right:26px; bottom:130px; }
            #touch-up { right:100px; bottom:195px; border-color:rgba(0,243,255,.75); background:rgba(0,243,255,.16); }
            #touch-down { right:26px; bottom:60px; border-color:rgba(0,243,255,.75); background:rgba(0,243,255,.16); }
        `;
        document.head.appendChild(style);

        const root = document.createElement('div');
        root.id = 'nexus-touch-controls';
        root.innerHTML = `
            <div id="touch-stick" aria-label="Joystick"><div id="touch-knob"></div></div>
            <button class="touch-btn" id="touch-action">E</button>
            <button class="touch-btn" id="touch-up">↑</button>
            <button class="touch-btn" id="touch-down">↓</button>
        `;
        document.body.appendChild(root);
        this.root = root;
        if (this.enabled) root.classList.add('enabled');

        this.stick = root.querySelector('#touch-stick');
        this.knob = root.querySelector('#touch-knob');

        this.stick.addEventListener('pointerdown', event => this.onStickStart(event));
        this.stick.addEventListener('pointermove', event => this.onStickMove(event));
        this.stick.addEventListener('pointerup', event => this.onStickEnd(event));
        this.stick.addEventListener('pointercancel', event => this.onStickEnd(event));

        this.bindButton('#touch-action', KEY_BY_DIRECTION.action);
        this.bindButton('#touch-up', KEY_BY_DIRECTION.upAlt);
        this.bindButton('#touch-down', KEY_BY_DIRECTION.downAlt);
    }

    bindButton(selector, code) {
        const btn = this.root.querySelector(selector);
        if (!btn) return;
        btn.addEventListener('pointerdown', event => {
            event.preventDefault();
            this.press(code);
        });
        btn.addEventListener('pointerup', () => this.release(code));
        btn.addEventListener('pointercancel', () => this.release(code));
        btn.addEventListener('pointerleave', () => this.release(code));
    }

    press(code) {
        if (this.activeKeys.has(code)) return;
        this.activeKeys.add(code);
        window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }));
    }

    release(code) {
        if (!this.activeKeys.has(code)) return;
        this.activeKeys.delete(code);
        window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true }));
    }

    releaseAll() {
        [...this.activeKeys].forEach(code => this.release(code));
    }

    onStickStart(event) {
        this.pointerId = event.pointerId;
        this.stick.setPointerCapture(event.pointerId);
        this.onStickMove(event);
    }

    onStickMove(event) {
        if (event.pointerId !== this.pointerId || this.pointerId === null) return;
        const rect = this.stick.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        const radius = rect.width / 2 - 26;
        const distance = Math.min(Math.hypot(dx, dy), radius);
        const angle = Math.atan2(dy, dx);
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;
        this.knob.style.transform = `translate(${x}px, ${y}px)`;

        const dead = 12;
        const set = (key, active) => active ? this.press(KEY_BY_DIRECTION[key]) : this.release(KEY_BY_DIRECTION[key]);
        set('right', x > dead);
        set('left', x < -dead);
        set('down', y > dead);
        set('up', y < -dead);
    }

    onStickEnd(event) {
        if (event.pointerId !== this.pointerId) return;
        this.pointerId = null;
        this.knob.style.transform = 'translate(0,0)';
        ['up', 'down', 'left', 'right'].forEach(key => this.release(KEY_BY_DIRECTION[key]));
    }

    setEnabled(enabled) {
        this.enabled = !!enabled;
        if (!this.root) {
            if (enabled) this.init(true);
            return;
        }
        this.root.classList.toggle('enabled', this.enabled);
        if (!this.enabled) this.releaseAll();
    }

    dispose() {
        this.releaseAll();
        this.root?.remove();
        document.getElementById('nexus-touch-style')?.remove();
    }
}
