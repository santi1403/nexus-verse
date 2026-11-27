// Minijuego de descifrado: selecciona el código de 4 dígitos en la terminal del HUD
export class DecryptMinigame {
    constructor(world) {
        this.world = world;
        this.panel = null;
        this.digits = [];
        this.buttons = [];
    }

    init() {
        this.panel = document.createElement('div');
        this.panel.id = 'decrypt-minigame';
        this.panel.className = 'os-panel';
        this.panel.innerHTML = `
            <div class="os-panel-header"><span>🔐 SIMULADOR DE DESCIFRADO</span><button id="decrypt-close">✕</button></div>
            <div id="decrypt-screen"></div>
            <div class="decrypt-grid"></div>
        `;
        document.body.appendChild(this.panel);
        this.panel.style.display = 'none';
        document.getElementById('decrypt-close').onclick = () => this.hide();
        this.screen = document.getElementById('decrypt-screen');
        this.grid = document.querySelector('#decrypt-minigame .decrypt-grid');
    }

    show() {
        this.panel.style.display = 'flex';
        this.attempts = 0;
        const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
        digits.forEach(d => {
            const b = document.createElement('button');
            b.textContent = d;
            b.onclick = () => this.choose(d);
            this.grid.appendChild(b);
            this.buttons.push(b);
        });
    }

    choose(digit) {
        this.digits.push(digit);
        this.screen.innerHTML = this.digits.map(d => `<span class="decrypt-digit">${d}</span>`).join('');
        if (this.digits.length === 4) {
            const code = this.digits.join('');
            const correct = code === '4231';
            this.screen.parentElement.querySelector('.decrypt-grid')?.remove();
            this.screen.innerHTML += correct
                ? '<div class="decrypt-result ok">✅ ACCESO CONCEDIDO</div>'
                : '<div class="decrypt-result bad">❌ ACCESO DENEGADO</div>';
            setTimeout(() => this.hide(), 1800);
            if (correct && this.world.terminal?.pushLog) {
                this.world.terminal.pushLog('DESCIFRADO EXITOSO :: CONTRASEÑA FUENTES_PRIN', 'scan');
            }
        }
    }

    hide() {
        this.panel.style.display = 'none';
        this.digits = [];
    }

    dispose() {
        this.panel?.remove();
        this.panel = null;
        this.buttons = [];
    }
}
