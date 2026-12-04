/**
 * NEXUS-VERSE // Co-op ligero por BroadcastChannel (misma máquina/navegador)
 */
export class CoopSystem {
    constructor(engine) {
        this.engine = engine;
        this.bc = null;
        this.peers = new Map(); // id -> {worldId, pos, ts}
        this.id = Math.random().toString(36).slice(2);
        this.ghosts = new Map(); // id -> mesh
        this.enabled = true;
        this.timer = 0;
    }
    init() {
        try { this.bc = new BroadcastChannel('nexus-verse-coop'); } catch(e) { this.bc = null; return; }
        this.bc.onmessage = (ev) => this.onMsg(ev.data);
        window.addEventListener('beforeunload', () => this.send({ type:'leave' }));
    }
    onMsg(msg) {
        if (!msg || msg.id === this.id) return;
        if (msg.type === 'leave') { this.peers.delete(msg.id); this.removeGhost(msg.id); return; }
        if (msg.type === 'state') { msg.ts = Date.now(); this.peers.set(msg.id, msg); }
    }
    send(payload) { try { this.bc?.postMessage({ ...payload, id: this.id }); } catch(e){} }
    update(delta) {
        if (!this.enabled || !this.bc) return;
        this.timer -= delta;
        if (this.timer <= 0) {
            this.timer = 0.2;
            const w = this.engine.activeWorld;
            const p = w?.player?.position;
            this.send({ type:'state', worldId: this.engine.activeEntry?.id, pos: p ? {x:p.x,y:p.y,z:p.z} : null });
        }
        // cleanup stale
        const now = Date.now();
        for (const [id,peer] of this.peers) { if (now - peer.ts > 5000) { this.peers.delete(id); this.removeGhost(id); } }
        this.syncGhosts();
    }
    syncGhosts() {
        const curWorld = this.engine.activeEntry?.id;
        for (const [id, peer] of this.peers) {
            if (peer.worldId !== curWorld || !peer.pos) { this.removeGhost(id); continue; }
            let g = this.ghosts.get(id);
            if (!g) {
                const mat = new THREE.MeshStandardMaterial({ color:0x00ffcc, emissive:0x00ffcc, emissiveIntensity:0.5, transparent:true, opacity:0.45 });
                const geo = (typeof THREE.CapsuleGeometry === 'function') ? new THREE.CapsuleGeometry(0.35,0.8,4,8) : new THREE.CylinderGeometry(0.35,0.35,1.4,8);
                g = new THREE.Mesh(geo, mat);
                this.engine.scene.add(g);
                this.ghosts.set(id, g);
            }
            g.position.set(peer.pos.x, peer.pos.y+0.7, peer.pos.z);
        }
    }
    removeGhost(id) { const g=this.ghosts.get(id); if(g){ this.engine.scene.remove(g); g.geometry?.dispose(); g.material?.dispose(); this.ghosts.delete(id); } }
    dispose() { try{this.bc?.close();}catch(e){} this.ghosts.forEach((_,id)=>this.removeGhost(id)); }
}