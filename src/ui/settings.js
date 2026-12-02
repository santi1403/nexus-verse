/**
 * NEXUS-VERSE // Panel de ajustes, pausa global y perfil
 */
export class SettingsPanel {
    constructor(engine) {
        this.engine = engine;
        this.panel = null;
        this.open = false;
        this.paused = false;
        this.callbacks = {};
        this.settings = {
            quality: 'high',
            reducedMotion: false,
            bloom: true,
            volume: 0.7,
            touchControls: false,
            highContrast: false,
            textScale: 1,
            sensitivity: 1,
            gamepad: true,
            mode: 'story'
        };
    }

    init(callbacks = {}) {
        this.callbacks = callbacks;
        if (document.getElementById('nexus-settings-panel')) return;

        const style = document.createElement('style');
        style.id = 'nexus-settings-style';
        style.textContent = `
            #nexus-settings-panel {
                position: fixed; top: 0; right: 0; bottom: 0; width: min(420px, 94vw);
                z-index: 60; background: rgba(3,6,18,.96); border-left: 1px solid #00f3ff;
                box-shadow: -12px 0 40px rgba(0,0,0,.7); overflow-y: auto;
                transform: translateX(100%); transition: transform .25s ease;
                font-family: 'Courier New', Courier, monospace; color: #dce9ff; padding: 20px;
            }
            #nexus-settings-panel.visible { transform: translateX(0); }
            #nexus-settings-panel h2 { color:#00f3ff; font-size:1.05rem; margin-bottom:12px; letter-spacing:2px; }
            #nexus-settings-panel h3 { color:#ff2d95; font-size:.85rem; margin:18px 0 8px; letter-spacing:1px; }
            .settings-row { display:flex; align-items:center; justify-content:space-between; gap:12px; margin:10px 0; font-size:.8rem; }
            .settings-row select, .settings-row input[type=range] { accent-color:#00f3ff; }
            .settings-row select { background:#0a1226; color:#00f3ff; border:1px solid #00f3ff; padding:5px 8px; font-family:inherit; }
            .settings-buttons { display:flex; gap:8px; flex-wrap:wrap; margin-top:14px; }
            .settings-buttons button {
                background:rgba(0,243,255,.08); color:#00f3ff; border:1px solid rgba(0,243,255,.5);
                padding:7px 12px; font-family:inherit; font-size:.75rem; cursor:pointer; border-radius:4px;
            }
            .settings-buttons button:hover { background:rgba(0,243,255,.2); }
            .settings-buttons button.danger { color:#ff2d95; border-color:rgba(255,45,149,.6); }
            .achievement-list { display:flex; flex-direction:column; gap:6px; font-size:.72rem; }
            .achievement { display:flex; gap:8px; align-items:center; padding:6px 8px; border-left:2px solid #333; background:rgba(255,255,255,.03); }
            .achievement.unlocked { border-left-color:#00ff66; color:#00ff66; }
            .achievement .icon { font-size:1rem; }
            .achievement small { color:#8fa6c4; display:block; }
            #nexus-settings-close { float:right; background:none; color:#fff; border:none; cursor:pointer; font-size:1.1rem; }
            .settings-note { font-size:.7rem; color:#8fa6c4; line-height:1.5; margin-top:14px; }
        `;
        document.head.appendChild(style);

        const panel = document.createElement('aside');
        panel.id = 'nexus-settings-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', 'Ajustes de NEXUS-VERSE');
        panel.innerHTML = `
            <button id="nexus-settings-close" aria-label="Cerrar ajustes">✕</button>
            <h2>⚙️ NEXUS // AJUSTES</h2>
            <h3>RENDIMIENTO</h3>
            <div class="settings-row"><label for="setting-quality">Calidad gráfica</label>
                <select id="setting-quality">
                    <option value="low">Baja · 0.75x</option>
                    <option value="medium">Media · 1.0x</option>
                    <option value="high">Alta · 2.0x</option>
                    <option value="ultra">Ultra · sombras + FX</option>
                </select>
            </div>
            <div class="settings-row"><label for="setting-bloom">Bloom / resplandor</label>
                <input type="checkbox" id="setting-bloom" checked>
            </div>
            <div class="settings-row"><label for="setting-motion">Reducir movimiento</label>
                <input type="checkbox" id="setting-motion">
            </div>
            <h3>AUDIO</h3>
            <div class="settings-row"><label for="setting-volume">Volumen maestro</label>
                <input type="range" id="setting-volume" min="0" max="1" step="0.05" value="0.7">
            </div>
            <h3>ACCESIBILIDAD</h3>
            <div class="settings-row"><label for="setting-contrast">Alto contraste</label>
                <input type="checkbox" id="setting-contrast">
            </div>
            <div class="settings-row"><label for="setting-text-scale">Escala de texto</label>
                <input type="range" id="setting-text-scale" min="0.85" max="1.4" step="0.05" value="1">
            </div>
            <div class="settings-row"><label for="setting-sensitivity">Sensibilidad mouse</label>
                <input type="range" id="setting-sensitivity" min="0.5" max="2" step="0.05" value="1">
            </div>
            <div class="settings-row"><label for="setting-gamepad">Gamepad</label>
                <input type="checkbox" id="setting-gamepad">
            </div>
            <div class="settings-note">Teclado: Tab/Enter, F3 diag, F7 replay, F9 foto, F10 HUD, O ajustes. Gamepad: sticks/move/look, A saltar, X disparar.</div>
            <h3>JUEGO / HUB</h3>
            <div class="settings-row"><label for="setting-mode">Modo</label>
                <select id="setting-mode">
                    <option value="story">Historia</option>
                    <option value="bossrush">Boss Rush</option>
                    <option value="hardcore">Hardcore</option>
                    <option value="photo">Modo Foto</option>
                </select>
            </div>
            <div class="settings-row"><label for="setting-touch">Controles táctiles</label>
                <input type="checkbox" id="setting-touch">
            </div>
            <div class="settings-buttons">
                <button id="setting-hub">🌟 NEXUS HUB</button>
                <button id="setting-bossrush">⚔️ BOSS RUSH</button>
                <button id="setting-random">🎲 MUNDO RANDOM</button>
            </div>
            <div class="settings-buttons">
                <button id="setting-pause">⏸ PAUSAR</button>
                <button id="setting-diagnostics">📊 DIAGNÓSTICO</button>
                <button id="setting-export">💾 EXPORTAR</button>
                <button id="setting-import">📥 IMPORTAR</button>
                <button id="setting-reset" class="danger">↺ RESET PERFIL</button>
                <input type="file" id="setting-import-file" accept="application/json" style="display:none">
            </div>
            <h3>📈 PROGRESO Y RÉCORDS</h3>
            <div id="settings-progress" class="settings-note"></div>
            <h3>🧠 HABILIDADES (XP)</h3>
            <div id="settings-skills" class="achievement-list"></div>
            <h3>🎒 EQUIPO</h3>
            <div id="settings-inventory" class="achievement-list"></div>
            <h3>📚 CODEX / LORE</h3>
            <div class="achievement-list" id="settings-codex"></div>
            <h3>🏆 LOGROS</h3>
            <div class="achievement-list" id="settings-achievements"></div>
            <div class="settings-note">ESC cierra este panel. Si el ratón está capturado, ESC lo libera primero.</div>
        `;
        document.body.appendChild(panel);
        this.panel = panel;

        document.getElementById('nexus-settings-close').onclick = () => this.hide();
        panel.querySelector('#setting-quality').value = this.settings.quality;
        panel.querySelector('#setting-sensitivity').value = String(this.settings.sensitivity);
        panel.querySelector('#setting-gamepad').checked = !!this.settings.gamepad;
        panel.querySelector('#setting-mode').value = this.settings.mode || 'story';
        panel.querySelector('#setting-quality').onchange = event => {
            this.settings.quality = event.target.value;
            this.callbacks.onQuality?.(event.target.value);
        };
        panel.querySelector('#setting-bloom').onchange = event => {
            this.settings.bloom = event.target.checked;
            this.callbacks.onBloom?.(event.target.checked);
        };
        panel.querySelector('#setting-motion').onchange = event => {
            this.settings.reducedMotion = event.target.checked;
            this.callbacks.onReducedMotion?.(event.target.checked);
        };
        panel.querySelector('#setting-volume').oninput = event => {
            this.settings.volume = Number(event.target.value);
            this.callbacks.onVolume?.(this.settings.volume);
        };
        panel.querySelector('#setting-touch').onchange = event => {
            this.settings.touchControls = event.target.checked;
            this.callbacks.onTouch?.(event.target.checked);
        };
        panel.querySelector('#setting-contrast').onchange = event => {
            this.settings.highContrast = event.target.checked;
            this.callbacks.onHighContrast?.(event.target.checked);
        };
        panel.querySelector('#setting-text-scale').oninput = event => {
            this.settings.textScale = Number(event.target.value);
            document.documentElement.style.setProperty('--nexus-text-scale', String(this.settings.textScale));
            this.callbacks.onTextScale?.(this.settings.textScale);
        };
        panel.querySelector('#setting-sensitivity').oninput = event => {
            this.settings.sensitivity = Number(event.target.value);
            this.callbacks.onSensitivity?.(this.settings.sensitivity);
        };
        panel.querySelector('#setting-gamepad').onchange = event => {
            this.settings.gamepad = event.target.checked;
            this.callbacks.onGamepad?.(event.target.checked);
        };
        panel.querySelector('#setting-mode').onchange = event => {
            this.settings.mode = event.target.value;
            this.callbacks.onMode?.(event.target.value);
        };
        panel.querySelector('#setting-pause').onclick = () => this.togglePause();
        panel.querySelector('#setting-diagnostics').onclick = () => this.callbacks.onDiagnostics?.();
        panel.querySelector('#setting-export').onclick = () => this.callbacks.onExportProfile?.();
        panel.querySelector('#setting-import').onclick = () => panel.querySelector('#setting-import-file').click();
        panel.querySelector('#setting-import-file').onchange = async (e) => {
            const file = e.target.files?.[0]; if (!file) return;
            const text = await file.text();
            this.callbacks.onImportProfile?.(text);
            e.target.value = '';
        };
        panel.querySelector('#setting-reset').onclick = () => this.callbacks.onResetProfile?.();
        panel.querySelector('#setting-hub').onclick = () => this.callbacks.onHub?.();
        panel.querySelector('#setting-bossrush').onclick = () => this.callbacks.onBossRush?.();
        panel.querySelector('#setting-random').onclick = () => this.callbacks.onRandomWorld?.();

        this.onKeyDown = event => {
            if (event.code === 'Escape' || event.code === 'KeyO') {
                if (event.code === 'Escape' && document.pointerLockElement) return;
                if (this.open) this.hide();
                else if (event.code === 'KeyO') this.show();
            }
        };
        window.addEventListener('keydown', this.onKeyDown);
        this.refreshAchievements([]);
    }

    show() {
        if (!this.panel) return;
        this.open = true;
        this.panel.classList.add('visible');
        const achievements = this.callbacks.getAchievements?.() || [];
        this.refreshAchievements(achievements);
        this.refreshProgress(this.callbacks.getProgress?.(), this.callbacks.getWorlds?.());
        this.refreshSkills();
        this.refreshInventory();
        this.refreshCodex();
    }

    hide() {
        if (!this.panel) return;
        this.open = false;
        this.panel.classList.remove('visible');
    }

    toggle() { this.open ? this.hide() : this.show(); }

    togglePause(force) {
        this.paused = typeof force === 'boolean' ? force : !this.paused;
        const button = this.panel?.querySelector('#setting-pause');
        if (button) button.textContent = this.paused ? '▶ REANUDAR' : '⏸ PAUSAR';
        this.callbacks.onPause?.(this.paused);
        document.body.classList.toggle('nexus-paused', this.paused);
        return this.paused;
    }

    refreshProgress(summary, worlds) {
        const box = this.panel?.querySelector('#settings-progress');
        if (!box || !summary) return;
        const names = worlds || [];
        const records = Object.entries(summary.records || {});
        box.innerHTML = `
            NIVEL ${summary.level || 1} · XP ${summary.xp || 0}<br>
            TIEMPO: ${Math.round((summary.playtimeSeconds || 0) / 60)} min · LOGROS ${summary.achievementCount}/${summary.totalAchievements}<br>
            ${records.length
                ? records.slice(0, 12).map(([id, r]) => `M${id}: ${r.bestSeconds}s (${r.visits}v)`).join(' · ')
                : 'Aún no hay récords de estancia.'}
        `;
    }

    refreshAchievements(unlocked) {
        const box = this.panel?.querySelector('#settings-achievements');
        if (!box) return;
        const list = this.callbacks.getAllAchievements?.() || [];
        box.innerHTML = list.map(a => `
            <div class="achievement ${unlocked.includes(a.id) ? 'unlocked' : ''}">
                <span class="icon">${a.icon}</span>
                <span>${a.name}<small>${a.description}</small></span>
            </div>
        `).join('');
    }

    refreshSkills() {
        const box = this.panel?.querySelector('#settings-skills');
        if (!box) return;
        const skills = this.callbacks.getSkills?.() || [];
        const summary = this.callbacks.getProgress?.() || {};
        const xp = summary.xp || 0;
        box.innerHTML = skills.map(s => {
            const lvl = this.callbacks.getSkillLevel?.(s.id) || 0;
            const maxed = lvl >= s.max;
            const can = !maxed && xp >= s.cost;
            return `<div class="achievement ${lvl>0?'unlocked':''}" style="justify-content:space-between">
                <span><b>${s.name}</b> <small>${s.desc} · Nv ${lvl}/${s.max} · ${s.cost} XP</small></span>
                <button ${can?'':'disabled'} data-skill="${s.id}" style="background:#0a1226;color:#00f3ff;border:1px solid #00f3ff;padding:4px 8px;cursor:pointer;font-family:inherit;font-size:.7rem">${maxed?'MAX':'MEJORAR'}</button>
            </div>`;
        }).join('') || '<div class="settings-note">Sin habilidades.</div>';
        box.querySelectorAll('button[data-skill]').forEach(btn => btn.onclick = () => {
            this.callbacks.onUnlockSkill?.(btn.dataset.skill);
            this.refreshSkills(); this.refreshProgress(this.callbacks.getProgress?.(), this.callbacks.getWorlds?.());
        });
    }

    refreshInventory() {
        const box = this.panel?.querySelector('#settings-inventory');
        if (!box) return;
        const items = this.callbacks.getItems?.() || [];
        const inv = this.callbacks.getInventory?.() || [];
        const eq = this.callbacks.getEquipped?.() || {};
        box.innerHTML = items.filter(i => inv.includes(i.id)).map(i => {
            const equipped = eq[i.type] === i.id;
            return `<div class="achievement ${equipped?'unlocked':''}" style="justify-content:space-between">
                <span><b>${i.name}</b> <small>${i.desc}</small></span>
                <button data-equip="${i.id}" style="background:#0a1226;color:${equipped?'#00ff66':'#00f3ff'};border:1px solid ${equipped?'#00ff66':'#00f3ff'};padding:4px 8px;cursor:pointer;font-family:inherit;font-size:.7rem">${equipped?'EQUIPADO':'EQUIPAR'}</button>
            </div>`;
        }).join('') || '<div class="settings-note">Sin equipo.</div>';
        box.querySelectorAll('button[data-equip]').forEach(btn => btn.onclick = () => {
            this.callbacks.onEquipItem?.(btn.dataset.equip);
            this.refreshInventory();
        });
    }

    refreshCodex() {
        const box = this.panel?.querySelector('#settings-codex');
        if (!box) return;
        const codex = this.callbacks.getCodex?.() || [];
        box.innerHTML = codex.length ? codex.slice(0, 30).map(c => `
            <div class="achievement unlocked">
                <span class="icon">${c.icon||'📜'}</span>
                <span>${c.title}<small>${c.text}</small></span>
            </div>`).join('') : '<div class="settings-note">Explora mundos y lee balizas para llenar el codex.</div>';
    }

    dispose() {
        window.removeEventListener('keydown', this.onKeyDown);
        this.panel?.remove();
        document.getElementById('nexus-settings-style')?.remove();
    }
}
