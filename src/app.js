import { WORLDS, getWorldEntry, NEXUS_VERSION } from './world-registry.js?v=56';
import { AssetManager } from './core/asset-manager.js?v=50';
import { NEXUSProfile, SKILLS, ITEMS } from './core/profile.js?v=50';
import { SettingsPanel } from './ui/settings.js?v=50';
import { Diagnostics } from './ui/diagnostics.js?v=50';
import { AudioBus } from './core/audio-bus.js?v=50';
import { TouchControls } from './ui/touch-controls.js?v=50';
import { PostProcessing } from './core/post-processing.js?v=50';
import { SoundscapeSystem } from './core/soundscape.js?v=50';
import { PortalSystem } from './systems/portal.js?v=50';
import { MissionSystem } from './systems/missions.js?v=50';
import { PhotoMode } from './systems/photo-mode.js?v=50';
import { ReplaySystem } from './systems/replay.js?v=50';
import { TutorialSystem } from './systems/tutorial.js?v=50';
import { InteractionSystem } from './systems/interaction-system.js?v=50';
import { CoopSystem } from './systems/coop.js?v=51';

const BOOT_MESSAGES = [
    'INICIALIZANDO NÚCLEO WEBGL...',
    'COMPILANDO SHADERS...',
    'SINCRONIZANDO UNIVERSOS...'
];

class NexusEngine {
    constructor() {
        this.container = document.getElementById('webgl-container');
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 4000);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.12;
        this.renderer.autoClear = true;
        this.renderer.info.autoReset = false;

        this.renderer.domElement.style.position = 'absolute';
        this.renderer.domElement.style.top = '0';
        this.renderer.domElement.style.left = '0';
        this.container.appendChild(this.renderer.domElement);

        this.clock = new THREE.Clock();
        this.activeWorld = null;
        this.activeEntry = null;
        this.registry = new Map(WORLDS.map(entry => [entry.id, { ...entry }]));
        this.worldsList = WORLDS.map(entry => ({ id: entry.id, name: entry.name }));
        this.worldCount = WORLDS.length;
        this.loadToken = 0;
        this.loading = false;
        this.ready = false;
        this.firstLoadDone = false;
        this.fps = 0;
        this.frameCount = 0;
        this.fpsTimer = 0;

        // Sistemas profesionales transversales
        this.version = NEXUS_VERSION;
        this.assetManager = new AssetManager({ timeoutMs: 20000 });
        this.profile = new NEXUSProfile();
        this.audioBus = new AudioBus();
        this.diagnostics = new Diagnostics(this);
        this.settings = new SettingsPanel(this);
        this.touchControls = new TouchControls();
        this.postProcessing = new PostProcessing(this.renderer, this.scene, this.camera);
        this.soundscape = new SoundscapeSystem(this);
        this.portal = new PortalSystem(this);
        this.missions = new MissionSystem(this.profile);
        this.photoMode = new PhotoMode(this);
        this.replay = new ReplaySystem(this);
        this.tutorial = new TutorialSystem(this);
        this.interactions = new InteractionSystem(this);
        this.coop = new CoopSystem(this);
        this.worldEnteredAt = 0;
        this.simAccumulator = 0;
        this.simTime = 0;
        this.fixedStep = 1 / 60;
        this.errorLog = [];
        this.mouseSensitivity = 1;
        this.gamepadEnabled = true;
        this.gameMode = 'story';

        this.cacheDom();
        this.bindEvents();
        this.exposeDebugApi();
        this.animate();

        this.start().catch(error => {
            console.error('[NEXUS] Error fatal en el arranque:', error);
            this.hideBoot();
            this.showError('No se pudo iniciar el motor 3D: ' + this.describeError(error));
        });
    }

    cacheDom() {
        this.dropdown = document.getElementById('world-dropdown');
        this.badge = document.getElementById('world-badge');
        this.coords = document.getElementById('player-coords');
        this.fpsEl = document.getElementById('fps-counter');
        this.hintsEl = document.getElementById('control-hints');
        this.bootOverlay = document.getElementById('boot-overlay');
        this.bootStatus = document.getElementById('boot-status');
        this.errorBanner = document.getElementById('error-banner');
        this.errorText = document.getElementById('error-text');
        this.proximityPrompt = document.getElementById('proximity-prompt');
        this.holoModal = document.getElementById('holo-modal');
    }

    async start() {
        if (typeof THREE === 'undefined') {
            throw new Error('La librería Three.js no está disponible (vendor/three.min.js).');
        }

        this.setBootMessage(BOOT_MESSAGES[0]);

        // Medición real de progreso de recursos (fetch) antes de cargar cualquier mundo
        this.assetManager.install();
        this.assetManager.onProgress(progress => {
            const pct = Math.round(progress.ratio * 100);
            this.setBootMessage(
                progress.pendingCount > 0 || progress.current
                    ? `CARGANDO RECURSOS... ${pct}% · ${progress.current}`
                    : `SINCRONIZANDO UNIVERSOS... ${pct}%`
            );
        });

        this.initSystems();

        await this.loadManifest();
        this.buildDropdown();
        this.setBootMessage(BOOT_MESSAGES[1]);
        await this.loadWorld(1);

        this.assetManager.precacheNeighbors(
            1,
            new Map(WORLDS.map(entry => [entry.id, entry.load]))
        );
    }

    initSystems() {
        this.postProcessing.init(window.innerWidth, window.innerHeight);
        this.postProcessing.setEnabled(true);

        this.diagnostics.init();
        this.audioBus.installGestureUnlock();
        this.soundscape.init();
        this.portal.init();
        this.missions.init();
        this.missions.onComplete = mission => {
            this.showAchievement({ icon: '⭐', name: 'MISIÓN COMPLETADA · ' + mission.title });
            this.settings.refreshProgress(this.profile.getSummary(), this.worldsList);
        };
        this.photoMode.init();
        this.replay.init();
        this.tutorial.init();
        this.interactions.init();
        this.interactions.onAction = (worldId, count) => this.missions.registerAction(worldId, count);
        this.coop.init();

        this.settings.init({
            getAchievements: () => this.profile.state.unlocked,
            getAllAchievements: () => this.profile.achievements,
            getProgress: () => this.profile.getSummary(),
            getWorlds: () => this.worldsList,
            getSkills: () => SKILLS,
            getItems: () => ITEMS,
            getInventory: () => this.profile.state.inventory || [],
            getEquipped: () => this.profile.state.equipped || {},
            getSkillLevel: (id) => this.profile.getSkillLevel(id),
            getCodex: () => {
                const ev = this.profile.state.events || [];
                const facts = ev.filter(e=>e.type==='planet-fact').slice(-20).map(e=>({icon:'📍', title:`Dato mundo ${e.planet}`, text:`Baliza #${(e.fact||0)+1} descubierta`}));
                const bosses = ev.filter(e=>e.type==='boss-defeated').slice(-10).map(e=>({icon:'💀', title:`Boss derrotado`, text:`${e.planet}`}));
                return [...bosses.reverse(), ...facts.reverse()];
            },
            onHighContrast: enabled => document.body.classList.toggle('high-contrast', enabled),
            onTextScale: scale => document.documentElement.style.setProperty('--nexus-text-scale', String(scale)),
            onQuality: quality => this.applyQuality(quality),
            onBloom: enabled => this.postProcessing.setEnabled(enabled),
            onReducedMotion: enabled => document.body.classList.toggle('reduced-motion', enabled),
            onVolume: volume => this.audioBus.setVolume(volume),
            onTouch: enabled => this.touchControls.setEnabled(enabled),
            onSensitivity: v => { this.mouseSensitivity = v; },
            onGamepad: v => { this.gamepadEnabled = v; },
            onMode: v => { this.gameMode = v; document.body.dataset.gameMode = v; },
            onPause: paused => { document.body.classList.toggle('nexus-paused', paused); },
            onDiagnostics: () => this.diagnostics.toggle(true),
            onExportProfile: () => this.downloadText('nexus-profile.json', this.profile.export(), 'application/json'),
            onImportProfile: (text) => {
                if (this.profile.importData(text)) {
                    this.settings.refreshAchievements(this.profile.state.unlocked);
                    this.settings.refreshSkills();
                    this.settings.refreshInventory();
                    this.settings.refreshProgress(this.profile.getSummary(), this.worldsList);
                    this.audioBus.playAchievement();
                } else {
                    this.audioBus.playTone({ frequency: 120, type: 'sawtooth', duration: 0.25, gain: 0.08 });
                }
            },
            onUnlockSkill: (id) => { if (this.profile.unlockSkill(id)) this.audioBus.playAchievement(); },
            onEquipItem: (id) => { this.profile.equipItem(id); this.audioBus.playTone({ frequency: 660, type: 'triangle', duration: 0.08, gain: 0.04 }); },
            onHub: () => { this.loadWorld(21); this.settings.hide(); },
            onBossRush: () => { this.gameMode='bossrush'; document.body.dataset.gameMode='bossrush'; const ids=[22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49]; const cur=this.activeEntry?.id; const next=ids.find(i=>i>cur)||ids[0]; this.loadWorld(next); this.settings.hide(); },
            onRandomWorld: () => { const id=1+Math.floor(Math.random()*49); this.loadWorld(id); this.settings.hide(); },
            onResetProfile: () => {
                this.profile.reset();
                this.settings.refreshAchievements([]);
                this.settings.refreshSkills();
                this.settings.refreshInventory();
                this.audioBus.playTone({ frequency: 220, type: 'sawtooth', duration: 0.3, gain: 0.08 });
            }
        });
        this.touchControls.init();
        this.audioBus.setVolume(this.settings.settings.volume);
        this.applyQuality(this.settings.settings.quality);

        this.profile.onUnlock(achievement => {
            this.settings.refreshAchievements(this.profile.state.unlocked);
            this.audioBus.playAchievement();
            this.showAchievement(achievement);
        });
    }

    applyQuality(quality) {
        const ratios = { low: 0.75, medium: 1, high: Math.min(window.devicePixelRatio || 1, 2), ultra: Math.min(window.devicePixelRatio || 1, 2) };
        const ratio = ratios[quality] || ratios.high;
        this.renderer.setPixelRatio(ratio);
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        const size = new THREE.Vector2();
        this.renderer.getDrawingBufferSize(size);
        this.postProcessing.setSize(size.x, size.y);

        // Ultra: sombras suaves en luces direccionales y exposición HDR mayor
        const ultra = quality === 'ultra';
        this.renderer.shadowMap.enabled = ultra;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMappingExposure = ultra ? 1.2 : 1.05;
        if (ultra) {
            this.scene.traverse(node => {
                if (node.isDirectionalLight) {
                    node.castShadow = true;
                    if (node.shadow && node.shadow.mapSize) node.shadow.mapSize.set(1024, 1024);
                }
            });
        }
        if (this.activeWorld && this.activeWorld.resize) {
            this.activeWorld.resize(window.innerWidth, window.innerHeight);
        }
    }

    showAchievement(achievement) {
        const toast = document.getElementById('achievement-toast');
        if (!toast) return;
        toast.innerHTML = `<span class="achievement-icon">${achievement.icon}</span><div><strong>LOGRO DESBLOQUEADO</strong><br>${achievement.name}</div>`;
        toast.classList.add('visible');
        clearTimeout(this.achievementTimer);
        this.achievementTimer = setTimeout(() => toast.classList.remove('visible'), 4200);
    }

    downloadText(filename, text, mime) {
        const blob = new Blob([text], { type: mime || 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    async loadManifest() {
        try {
            const response = await fetch('./manifest.json', { cache: 'no-store' });
            if (!response.ok) throw new Error('HTTP ' + response.status);
            const manifest = await response.json();
            if (!manifest || !Array.isArray(manifest.worlds)) return;

            manifest.worlds.forEach(item => {
                const entry = this.registry.get(Number(item.id));
                if (!entry) return;
                if (item.name) entry.name = item.name;
                entry.active = item.active !== false;
                if (item.badge) entry.badge = item.badge;
            });
        } catch (error) {
            console.warn('[NEXUS] manifest.json no disponible, usando registro interno.', error);
        }
    }

    buildDropdown() {
        this.dropdown.innerHTML = '';
        [...this.registry.values()]
            .sort((a, b) => a.id - b.id)
            .forEach(entry => {
                const option = document.createElement('option');
                option.value = String(entry.id);
                option.textContent = entry.active ? entry.name : entry.name + ' [NO DISPONIBLE]';
                option.disabled = entry.active === false;
                this.dropdown.appendChild(option);
            });
    }

    async loadWorld(id) {
        const entry = this.registry.get(Number(id));
        if (!entry) {
            this.showError('Universo desconocido: ' + id);
            return;
        }
        if (entry.active === false) {
            this.showError('El universo "' + entry.name + '" está desactivado en manifest.json');
            return;
        }

        const token = ++this.loadToken;
        this.setLoading(true, entry);

        if (this.activeEntry && this.worldEnteredAt) {
            const elapsedWorld = Math.max(0, performance.now() / 1000 - this.worldEnteredAt);
            this.profile.setRecord(this.activeEntry.id, elapsedWorld);
        }
        this.portal.setActive(false);
        this.disposeActiveWorld();
        this.resetScene();
        this.portal.reattach();
        this.hideTransientUI();

        let instance = null;
        const sceneSnapshot = new Set(this.scene.children);

        try {
            const WorldClass = await entry.load();
            if (token !== this.loadToken) return;
            if (typeof WorldClass !== 'function') {
                throw new Error('El módulo no exporta una clase de mundo válida.');
            }

            instance = new WorldClass(this.scene, this.camera, this.renderer);
            await instance.init();
            if (token !== this.loadToken) {
                instance.dispose?.();
                this.removeSceneChildrenSince(sceneSnapshot);
                return;
            }

            if (typeof instance.update !== 'function') {
                throw new Error('El mundo no implementa update(delta, elapsed).');
            }

            this.activeWorld = instance;
            this.activeEntry = entry;
            this.applyWorldUi(entry);
            this.setLoading(false);
            this.ready = true;
            this.firstLoadDone = true;
            this.hideBoot();
            this.hideError();

            // Sistemas transversales tras una carga correcta
            this.profile.recordVisit(entry.id, entry.name);
            this.profile.tick(0);
            this.audioBus.crossfadeWorld(entry.id);
            this.soundscape.setWorld(entry.id);
            this.touchControls.releaseAll();
            this.simAccumulator = 0;
            this.worldEnteredAt = performance.now() / 1000;

            // Portal al siguiente universo (cíclico)
            const nextId = entry.id >= this.worldCount ? 1 : entry.id + 1;
            const nextEntry = this.registry.get(nextId);
            this.portal.setTarget(nextId, nextEntry ? nextEntry.name : 'UNIVERSO ' + nextId);
            this.portal.setActive(true);

            // Look cinematográfico, misiones y tutorial
            this.postProcessing.applyGrade(entry.grade || {});
            this.missions.setWorld(entry.id);
            this.interactions.setWorld(entry.id);
            this.tutorial.start(entry.id, entry.name, entry.hints);
            this.settings.refreshProgress(this.profile.getSummary(), this.worldsList);
        } catch (error) {
            if (token !== this.loadToken) return;

            console.error('[NEXUS] Fallo al cargar "' + entry.name + '":', error);
            if (instance) {
                try { instance.dispose?.(); } catch (disposeError) { console.warn(disposeError); }
            }

            this.removeSceneChildrenSince(sceneSnapshot);

            this.activeWorld = null;
            this.activeEntry = null;
            this.resetScene();
            this.resetCamera();
            this.setLoading(false);
            this.firstLoadDone = true;
            this.hideBoot();
            this.setBadge('ERROR · ' + entry.name);
            this.showError('Universo "' + entry.name + '": ' + this.describeError(error));
            this.ready = false;
            if (this.dropdown) this.dropdown.value = String(entry.id);
        }
    }

    removeSceneChildrenSince(snapshot) {
        [...this.scene.children].forEach(child => {
            if (snapshot.has(child)) return;
            this.scene.remove(child);
            this.disposeObject3D(child);
        });
    }

    applyWorldUi(entry) {
        this.setBadge(entry.badge || entry.name);
        this.applyBadgeAccent(entry.accent);
        this.renderHints(entry.hints);

        if (this.dropdown.value !== String(entry.id)) {
            this.dropdown.value = String(entry.id);
        }
        if (this.coords) {
            this.coords.style.display = entry.id === 1 ? '' : 'none';
        }
        document.body.dataset.world = String(entry.id);
    }

    applyBadgeAccent(accent) {
        if (!this.badge) return;
        this.badge.style.color = accent || '';
        this.badge.style.borderColor = accent || '';
        this.badge.style.background = accent ? this.hexToRgba(accent, 0.14) : '';
        this.badge.style.boxShadow = accent ? '0 0 12px ' + this.hexToRgba(accent, 0.45) : '';
    }

    hexToRgba(hex, alpha) {
        if (typeof hex !== 'string') return 'rgba(255,0,85,' + alpha + ')';
        const clean = hex.replace('#', '');
        const value = clean.length === 3
            ? clean.split('').map(c => c + c).join('')
            : clean.padEnd(6, '0').slice(0, 6);
        const int = parseInt(value, 16);
        if (Number.isNaN(int)) return 'rgba(255,0,85,' + alpha + ')';
        return 'rgba(' + ((int >> 16) & 255) + ',' + ((int >> 8) & 255) + ',' + (int & 255) + ',' + alpha + ')';
    }

    renderHints(hints) {
        if (!this.hintsEl) return;
        if (!Array.isArray(hints) || hints.length === 0) {
            this.hintsEl.innerHTML = '<div class="key-hint"><span>[MOUSE]</span> Arrastrar / Zoom</div>';
            return;
        }
        this.hintsEl.innerHTML =
            '<div class="key-hint"><span>[E]</span> Interactuar con nodos</div>' +
            hints.map(([key, label]) =>
                '<div class="key-hint"><span>[' + key + ']</span> ' + label + '</div>'
            ).join('');
    }

    setBadge(text) {
        if (this.badge) this.badge.textContent = text;
    }

    setLoading(isLoading, entry) {
        this.loading = isLoading;
        document.body.classList.toggle('is-loading', isLoading);
        if (isLoading && entry) {
            this.setBadge('CARGANDO · ' + entry.badge);
        }
    }

    setBootMessage(text) {
        if (this.bootStatus) this.bootStatus.textContent = text;
    }

    hideBoot() {
        if (this.bootOverlay) this.bootOverlay.classList.add('hidden');
    }

    showError(message) {
        if (!this.errorBanner) {
            console.error('[NEXUS]', message);
            return;
        }
        if (this.errorText) this.errorText.textContent = message;
        this.errorBanner.classList.remove('hidden');
        clearTimeout(this.errorTimer);
        this.errorTimer = setTimeout(() => this.hideError(), 9000);
    }

    hideError() {
        if (this.errorBanner) this.errorBanner.classList.add('hidden');
    }

    /** Registro estructurado de errores globales (sin tumbar la aplicación). */
    reportGlobalError(source, error, file, line) {
        const entry = {
            at: new Date().toISOString(),
            source,
            message: this.describeError(error),
            file: file || null,
            line: line || null,
            world: this.activeEntry ? this.activeEntry.id : null,
            version: this.version
        };
        this.errorLog.push(entry);
        if (this.errorLog.length > 50) this.errorLog.shift();
        console.error('[NEXUS] Error global', JSON.stringify(entry));
    }

    describeError(error) {
        if (!error) return 'Error desconocido';
        if (typeof error === 'string') return error;
        return error.message || String(error);
    }

    hideTransientUI() {
        this.proximityPrompt?.classList.add('hidden');
        this.holoModal?.classList.add('hidden');
    }

    disposeActiveWorld() {
        if (!this.activeWorld) return;
        try {
            this.activeWorld.dispose?.();
        } catch (error) {
            console.warn('[NEXUS] Error al liberar el universo anterior:', error);
        }
        this.activeWorld = null;
        this.activeEntry = null;
    }

    resetScene() {
        this.removeWorldHudOverlays();

        if (this.scene.fog) this.scene.fog = null;
        this.scene.background = new THREE.Color(0x000000);
        this.scene.environment = null;

        const children = [...this.scene.children];
        children.forEach(child => {
            this.scene.remove(child);
            this.disposeObject3D(child);
        });
    }

    disposeObject3D(object) {
        if (!object) return;
        object.traverse(node => {
            if (node.geometry) {
                try { node.geometry.dispose(); } catch (error) { /* noop */ }
            }
            const materials = node.material
                ? (Array.isArray(node.material) ? node.material : [node.material])
                : [];
            materials.forEach(material => {
                if (!material) return;
                Object.keys(material).forEach(key => {
                    const value = material[key];
                    if (value && value.isTexture) {
                        try { value.dispose(); } catch (error) { /* noop */ }
                    }
                });
                try { material.dispose(); } catch (error) { /* noop */ }
            });
        });
    }

    removeWorldHudOverlays() {
        [
            'solar-hud-overlay',
            'museum-hud-overlay',
            'audio-hud-overlay',
            'os-hud-overlay',
            'fluid-hud-overlay',
            'synthwave-hud-overlay',
            'fractal-hud-overlay',
            'satellite-hud-overlay',
            'hacking-hud-overlay',
            'void-hud-overlay',
            'forge-hud-overlay',
            'abyss-hud-overlay',
            'crystal-hud-overlay',
            'storm-hud-overlay',
            'toybox-hud-overlay',
            'time-hud-overlay',
            'zerog-hud-overlay',
            'bio-hud-overlay',
            'desert-hud-overlay',
            'core21-hud-overlay',
            'planet-info-overlay',
            'planet-dive-fade',
            'planet-crosshair',
            'boss-hud',
            'world-22-mercury-hud',
            'world-23-venus-hud',
            'world-24-earth-hud',
            'world-25-mars-hud',
            'world-26-jupiter-hud',
            'world-27-saturn-hud',
            'world-28-uranus-hud',
            'world-29-neptune-hud'
        ].forEach(id => document.getElementById(id)?.remove());

        [
            'solar-hud-style',
            'museum-hud-style',
            'audio-hud-style',
            'os-hud-style',
            'fluid-hud-style',
            'synthwave-hud-style',
            'fractal-hud-style',
            'satellite-hud-style',
            'hacking-hud-style',
            'void-hud-style',
            'forge-hud-style',
            'abyss-hud-style',
            'crystal-hud-style',
            'storm-hud-style',
            'toybox-hud-style',
            'time-hud-style',
            'zerog-hud-style',
            'bio-hud-style',
            'desert-hud-style',
            'core21-hud-style',
            'world-22-mercury-hud-style',
            'world-23-venus-hud-style',
            'world-24-earth-hud-style',
            'world-25-mars-hud-style',
            'world-26-jupiter-hud-style',
            'world-27-saturn-hud-style',
            'world-28-uranus-hud-style',
            'world-29-neptune-hud-style'
        ].forEach(id => document.getElementById(id)?.remove());
    }

    resetCamera() {
        this.camera.fov = 65;
        this.camera.near = 0.1;
        this.camera.far = 4000;
        this.camera.position.set(0, 10, 30);
        this.camera.rotation.set(0, 0, 0);
        this.camera.lookAt(0, 0, 0);
        this.camera.updateProjectionMatrix();
    }

    bindEvents() {
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            const size = new THREE.Vector2();
            this.renderer.getDrawingBufferSize(size);
            this.postProcessing.setSize(size.x, size.y);
            if (this.activeWorld && this.activeWorld.resize) {
                this.activeWorld.resize(window.innerWidth, window.innerHeight);
            }
        });

        document.getElementById('settings-toggle')?.addEventListener('click', () => this.settings.toggle());

        // Error boundary global: captura fallos asíncronos no previstos por loadWorld()
        window.addEventListener('error', event => {
            this.reportGlobalError('window.error', event.error || event.message, event.filename, event.lineno);
        });
        window.addEventListener('unhandledrejection', event => {
            this.reportGlobalError('unhandledrejection', event.reason);
        });

        this.dropdown.addEventListener('change', event => {
            this.loadWorld(parseInt(event.target.value, 10));
        });

        document.getElementById('error-close')?.addEventListener('click', () => this.hideError());

        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) this.clock.getDelta();
        });
    }

    exposeDebugApi() {
        const engine = this;
        window.NEXUS = {
            engine,
            version: NEXUS_VERSION,
            worlds: WORLDS.map(world => ({ id: world.id, name: world.name })),
            loadWorld: id => engine.loadWorld(id),
            profile: engine.profile,
            diagnostics: engine.diagnostics,
            audio: engine.audioBus,
            soundscape: engine.soundscape,
            settings: engine.settings,
            portal: engine.portal,
            missions: engine.missions,
            replay: engine.replay,
            tutorial: engine.tutorial,
            interactions: engine.interactions,
            photo: engine.photoMode,
            postProcessing: engine.postProcessing,
            coop: engine.coop,
            usePortal: () => engine.portal.activate(),
            pause: value => engine.settings.togglePause(value),
            exportDiagnostics: () => engine.diagnostics.exportReport(),
            exportProfile: () => engine.profile.export(),
            getReport: () => ({
                status: engine.statusSnapshot(),
                assets: engine.assetManager.getProgress(),
                audio: engine.audioBus.getState(),
                profile: engine.profile.getSummary(),
                diagnostics: engine.diagnostics.last || null,
                errors: [...engine.errorLog]
            }),
            get status() { return engine.statusSnapshot(); }
        };
    }

    statusSnapshot() {
        return {
            ready: this.ready,
            loading: this.loading,
            activeId: this.activeEntry ? this.activeEntry.id : null,
            activeName: this.activeEntry ? this.activeEntry.name : null,
            fps: this.fps,
            objects: this.scene.children.length,
            paused: this.settings ? this.settings.paused : false,
            version: this.version
        };
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        if (document.hidden) { this.clock.getDelta(); this.simAccumulator = 0; return; }

        const frameDelta = Math.min(this.clock.getDelta(), 0.1);
        const paused = this.settings ? this.settings.paused : false;
        const reducedMotion = this.settings ? this.settings.settings.reducedMotion : false;

        // Replay: reproduce la cámara grabada y congela la física (#7)
        const replaying = this.replay.update();
        if (replaying) {
            this.renderer.info.reset();
            this.postProcessing.render(this.simTime);
            return;
        }
        if (!replaying) this.replay.record(this.camera);

        // Paso fijo de simulación: determinista e independiente del framerate (#8)
        if (!paused && this.activeWorld && !replaying && !(reducedMotion && this.frameCount % 2 === 1)) {
            this.simAccumulator += frameDelta;
            let steps = 0;
            while (this.simAccumulator >= this.fixedStep && steps < 5) {
                this.simTime += this.fixedStep;
                try {
                    this.activeWorld.update(this.fixedStep, this.simTime);
                    this.portal.update(this.fixedStep, this.simTime);
                    this.interactions.update(this.fixedStep, this.simTime);
                    this.coop.update(this.fixedStep);
                    this.missions.update(this.fixedStep);
                } catch (error) {
                    console.error('[NEXUS] Error en update(); el universo se detuvo:', error);
                    this.reportGlobalError('world.update', error);
                    this.showError('Fallo en tiempo de ejecución: ' + this.describeError(error));
                    this.disposeActiveWorld();
                    this.resetScene();
                    this.resetCamera();
                    this.setBadge('ERROR EN EJECUCIÓN');
                    this.ready = false;
                    break;
                }
                this.simAccumulator -= this.fixedStep;
                steps++;
            }
            if (steps === 5) this.simAccumulator = 0;
        }

        // Render con compositor (bloom / FXAA / vignette)
        this.renderer.info.reset();
        this.postProcessing.render(this.simTime);

        this.frameCount++;
        this.fpsTimer += frameDelta;
        if (!paused) {
            this.diagnostics.sample(frameDelta);
            this.profile.tick(frameDelta);
        }
        this.soundscape.update(frameDelta);
        if (this.fpsTimer >= 0.5) {
            this.fps = Math.round(this.frameCount / this.fpsTimer);
            this.frameCount = 0;
            this.fpsTimer = 0;
            if (this.fpsEl) this.fpsEl.textContent = 'FPS: ' + this.fps;
        }
    }
}

try {
    window.NEXUS_ENGINE = new NexusEngine();
} catch (error) {
    console.error('[NEXUS] No se pudo crear el motor WebGL:', error);
    const boot = document.getElementById('boot-overlay');
    const status = document.getElementById('boot-status');
    if (status) status.textContent = 'ERROR: ' + (error.message || error);
    if (boot) boot.classList.add('boot-error');
}
