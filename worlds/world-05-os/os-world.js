import { OSArchitecture } from './os-architecture.js';
import { OSWindows } from './os-windows.js';
import { OSHUD } from './os-hud.js';
import { OSPlayer } from './os-player.js';
import { OSEffects } from './os-effects.js';
import { FileExplorer } from './file-explorer.js';
import { NotificationsCenter } from './notifications-center.js';

export class OSWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.architecture = null;
        this.windowsManager = null;
        this.hud = null;
        this.player = null;
        this.effects = null;
        this.windowsData = [];
        this.fileExplorer = null;
        this.notifications = null;
    }

    async init() {
        const res = await fetch('./worlds/world-05-os/os-data.json');
        const osConfig = await res.json();
        this.windowsData = osConfig.windows;

        const [vertShader, fragShader] = await Promise.all([
            fetch('./worlds/world-05-os/os.vert').then(r => r.text()),
            fetch('./worlds/world-05-os/os.frag').then(r => r.text())
        ]);

        this.scene.background = new THREE.Color(0x010206);
        this.scene.fog = new THREE.FogExp2(0x010206, 0.02);

        const ambient = new THREE.AmbientLight(0x112244, 0.8);
        this.scene.add(ambient);

        const light = new THREE.PointLight(0x00f3ff, 2.5, 40);
        light.position.set(0, 10, -5);
        this.scene.add(light);

        this.architecture = new OSArchitecture(this.scene);
        this.architecture.init();

        this.windowsManager = new OSWindows(this.scene);
        await this.windowsManager.init(this.windowsData, vertShader, fragShader);

        this.player = new OSPlayer(this.scene, this.camera, this.renderer);
        this.player.init();

        this.hud = new OSHUD();
        this.hud.init();

        this.effects = new OSEffects(this.scene);
        this.effects.init();

        this.fileExplorer = new FileExplorer(this.windowsData);
        this.fileExplorer.init();

        this.notifications = new NotificationsCenter();
        this.notifications.init();
    }

    update(delta, elapsed) {
        if (this.player) {
            this.player.update(delta);
        }

        if (this.windowsManager) {
            this.windowsManager.update(elapsed);
        }

        if (this.effects) {
            this.effects.update(delta);
        }

        if (this.notifications) {
            this.notifications.peek();
        }
    }

    dispose() {
        if (this.architecture) this.architecture.dispose();
        if (this.windowsManager) this.windowsManager.dispose();
        if (this.player) this.player.dispose();
        if (this.hud) this.hud.dispose();
        if (this.effects) this.effects.dispose();
        if (this.fileExplorer) this.fileExplorer.dispose();
        if (this.notifications) this.notifications.dispose();
    }
}