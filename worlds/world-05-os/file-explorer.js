// Explorador de archivos (file_panel es la escritorio del OS)
export class FileExplorer {
    constructor(data) {
        this.data = data || [];
        this.panel = null;
        this.fileButtons = [];
        this.show = true;
    }

    init() {
        this.panel = document.createElement('div');
        this.panel.id = 'file-explorer';
        this.panel.className = 'os-panel';
        this.panel.innerHTML = `
            <div class="os-panel-header">
                <span>📂 EXPLORADOR DE ARCHIVOS</span>
                <button id="file-explorer-close">✕</button>
            </div>
            <div id="file-explorer-list"></div>
        `;
        this.panel.style.display = 'none';
        document.body.appendChild(this.panel);
        this.list = document.getElementById('file-explorer-list');

        const items = this.data.slice(0, 24).map(f => {
            const btn = document.createElement('button');
            btn.className = 'file-explorer-item';
            btn.innerHTML = `<span class="file-name">${f.name || 'archivo'}</span><span class="file-type">${f.type || ''}</span>`;
            btn.onclick = () => this.onSelect(f);
            this.fileButtons.push(btn);
            return btn;
        });
        this.list.append(...items);

        const closeBtn = document.getElementById('file-explorer-close');
        closeBtn.onclick = () => this.hide();

        if (document.getElementById('file-explorer-toggle')) {
            document.getElementById('file-explorer-toggle').onclick = () => this.toggle();
        }
    }

    toggle() { this.show ? this.hide() : this.show(); }

    show() {
        if (this.panel) this.panel.style.display = 'flex';
        this.show = true;
    }

    hide() {
        if (this.panel) this.panel.style.display = 'none';
        this.show = false;
    }

    onSelect(f) {
        this.selected = f;
        const btns = this.list.querySelectorAll('.file-explorer-item.selected');
        btns.forEach(b => b.classList.remove('selected'));
        this.selectedBtn = this.fileButtons[this.data.indexOf(f)];
        if (this.selectedBtn) this.selectedBtn.classList.add('selected');
    }

    dispose() {
        this.panel?.remove();
        this.panel = null;
        this.fileButtons = [];
        this.list = null;
        this.data = [];
    }
}
