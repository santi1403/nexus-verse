import { HackingNodes } from './hacking-nodes.js';
import { HackingMatrix } from './hacking-matrix.js';
import { HackingFirewall } from './hacking-firewall.js';
import { HackingTerminal } from './hacking-terminal.js';
import { HackingPlayer } from './hacking-player.js';
import { HoneypotFarms } from './honeypot-farms.js';
import { DecryptMinigame } from './decrypt-minigame.js';

export class HackingWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;

        this.nodes = null;
        this.matrix = null;
        this.firewall = null;
        this.terminal = null;
        this.player = null;
        this.probeTimer = 0;
        this.honeypots = null;
        this.decryptMinigame = null;
        this.minigameTimer = 0;
    }

    async init() {
        const response = await fetch('./worlds/world-10-hacking/hacking-data.json');
        if (!response.ok) throw new Error('No se pudo cargar hacking-data.json (HTTP ' + response.status + ')');
        this.config = await response.json();

        const [vertShader, fragShader] = await Promise.all([
            fetch('./worlds/world-10-hacking/hacking.vert').then(r => {
                if (!r.ok) throw new Error('hacking.vert HTTP ' + r.status);
                return r.text();
            }),
            fetch('./worlds/world-10-hacking/hacking.frag').then(r => {
                if (!r.ok) throw new Error('hacking.frag HTTP ' + r.status);
                return r.text();
            })
        ]);

        this.scene.background = new THREE.Color(0x04010a);
        this.scene.fog = new THREE.FogExp2(0x04010a, 0.0075);

        const ambient = new THREE.AmbientLight(0x441133, 0.8);
        this.scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0x00f3ff, 0.9);
        keyLight.position.set(30, 40, 20);
        this.scene.add(keyLight);

        const rimLight = new THREE.PointLight(0xff2244, 1.6, 120, 2);
        rimLight.position.set(-30, -18, -22);
        this.scene.add(rimLight);

        this.nodes = new HackingNodes(this.scene, this.config, vertShader, fragShader);
        this.nodes.init();

        this.matrix = new HackingMatrix(this.scene, this.nodes, this.config);
        this.matrix.init();

        this.firewall = new HackingFirewall(this.scene, this.config, vertShader, fragShader);
        this.firewall.init();

        this.player = new HackingPlayer(this.camera, this.renderer.domElement, this.config.camera);
        this.player.init();

        this.terminal = new HackingTerminal(this.config);
        this.terminal.init({
            onScan: () => this.scan(),
            onBreach: () => this.breach(),
            bootLines: this.config.terminal.bootLines
        });

        this.honeypots = new HoneypotFarms(this.scene, this.nodes);
        this.honeypots.init();

        this.decryptMinigame = new DecryptMinigame(this);
        this.decryptMinigame.init();
    }

    randomMessage(list) {
        if (!Array.isArray(list) || list.length === 0) return 'OPERACIÓN COMPLETADA';
        return list[Math.floor(Math.random() * list.length)];
    }

    scan() {
        const node = this.nodes?.scanRandom();
        if (!node) return;
        const message = this.randomMessage(this.config.terminal.scanMessages);
        this.terminal?.pushLog(message + ' :: ' + node.name + ' [' + node.type + ']', 'scan');
    }

    breach() {
        const breached = this.nodes?.breachRandom(3) || [];
        this.firewall?.triggerBreach();

        const message = this.randomMessage(this.config.terminal.breachMessages);
        const names = breached.map(node => node.id).join(' + ');
        this.terminal?.pushLog(message + ' :: ' + (names || 'NÚCLEO'), 'alert');
    }

    update(delta, elapsed) {
        if (this.nodes) this.nodes.update(delta, elapsed);
        if (this.matrix) this.matrix.update(delta, elapsed);
        if (this.firewall) this.firewall.update(delta, elapsed);
        if (this.player) this.player.update(delta);
        if (this.honeypots) this.honeypots.update(delta, elapsed);

        this.minigameTimer += delta;
        if (this.minigameTimer > 12) {
            this.minigameTimer = 0;
            if (this.decryptMinigame && this.terminal) {
                this.decryptMinigame.show();
                this.terminal?.pushLog('MINIJUEGO DE DESCIFRADO ACTIVADO', 'scan');
            }
        }

        this.probeTimer += delta;
        if (this.probeTimer >= (this.config.breachInterval || 7.5)) {
            this.probeTimer = 0;
            this.firewall?.triggerBreach();
            this.terminal?.pushLog('SONDEO DEFENSIVO DETECTADO :: FUEGO REACTIVADO', 'warn');
        }

        if (this.terminal && this.nodes) {
            const stats = this.nodes.getStats();
            this.terminal.update({
                totalNodes: stats.total,
                totalLinks: this.matrix ? this.matrix.getLinkCount() : 0,
                compromised: stats.compromised,
                integrity: stats.integrity
            }, delta);
        }
    }

    dispose() {
        if (this.terminal) this.terminal.dispose();
        if (this.player) this.player.dispose();
        if (this.firewall) this.firewall.dispose();
        if (this.matrix) this.matrix.dispose();
        if (this.nodes) this.nodes.dispose();
        if (this.honeypots) this.honeypots.dispose();
        if (this.decryptMinigame) this.decryptMinigame.dispose();
    }
}
