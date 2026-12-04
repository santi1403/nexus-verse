import { HackingNodes } from './hacking-nodes.js';
import { HackingTerminal } from './hacking-terminal.js';
import { HackingPlayer } from './hacking-player.js';
import { HackingFirewall } from './hacking-firewall.js';
import { HackingMatrix } from './hacking-matrix.js';

export class HackingWorld {
    constructor(scene, camera, renderer) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.nodes = null;
        this.terminal = null;
        this.player = null;
        this.firewall = null;
        this.matrix = null;
    }

    async init() {
        const [vertShader, fragShader] = await Promise.all([
            fetch('./world-10-hacking/hacking.vert').then(r => r.text()),
            fetch('./world-10-hacking/hacking.frag').then(r => r.text())
        ]);

        this.scene.background = new THREE.Color(0x010a05);
        this.scene.fog = new THREE.FogExp2(0x010a05, 0.015);

        const ambient = new THREE.AmbientLight(0x00ff66, 0.6);
        this.scene.add(ambient);

        this.nodes = new HackingNodes(this.scene);
        await this.nodes.init(vertShader, fragShader);

        this.firewall = new HackingFirewall(this.scene);
        this.firewall.init();

        this.matrix = new HackingMatrix(this.scene);
        this.matrix.init();

        this.player = new HackingPlayer(this.scene, this.camera);
        this.player.init();

        this.terminal = new HackingTerminal();
        this.terminal.init();
    }

    update(delta, elapsed) {
        if (this.nodes) this.nodes.update(delta, elapsed);
        if (this.firewall) this.firewall.update(delta);
        if (this.matrix) this.matrix.update(delta);
        if (this.player) this.player.update(delta);
    }

    dispose() {
        if (this.nodes) this.nodes.dispose();
        if (this.firewall) this.firewall.dispose();
        if (this.matrix) this.matrix.dispose();
        if (this.player) this.player.dispose();
        if (this.terminal) this.terminal.dispose();
    }
}