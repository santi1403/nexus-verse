/**
 * NEXUS-VERSE // Base de mundos "Viaje al planeta"
 * 1) Muestras el planeta desde el espacio.
 * 2) Clic / E sumerge la cámara en su interior.
 * 3) Dentro exploras nodos de información real y puedes volver con X.
 */
export class PlanetDiveWorld {
    constructor(scene, camera, renderer, folder, dataFile) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.folder = folder;
        this.dataFile = dataFile;
        this.config = null;
        this.state = 'outside'; // outside | diving-in | inside | diving-out
        this.transition = 0;
        this.outside = null;
        this.inside = null;
        this.planetMesh = null;
        this.infoNodes = [];
        this.activeFact = 0;
        this.theta = 0;
        this.pitch = 0.12;
        this.distance = 70;
        this.dragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.disposables = [];
        this.hud = null;
        this.fade = null;
        this.infoPanel = null;
        this.readFacts = new Set();
    }

    async init() {
        const base = './worlds/' + this.folder + '/';
        const response = await fetch(base + this.dataFile);
        if (!response.ok) throw new Error(this.dataFile + ': HTTP ' + response.status);
        this.config = await response.json();
        const match = this.folder.match(/\d+/);
        this.worldId = match ? Number(match[0]) : null;

        const [vert, frag] = await Promise.all([
            fetch(base + this.folder + '.vert').then(r => {
                if (!r.ok) throw new Error(this.folder + '.vert: HTTP ' + r.status);
                return r.text();
            }),
            fetch(base + this.folder + '.frag').then(r => {
                if (!r.ok) throw new Error(this.folder + '.frag: HTTP ' + r.status);
                return r.text();
            })
        ]);

        const p = this.config.palette;
        this.scene.background = new THREE.Color(p.background || '#02030a');
        this.scene.fog = null;

        this.buildOutside(vert, frag, p);
        this.buildInside(p);
        this.buildUI();
        this.bindInputs();

        this.camera.position.set(0, this.config.radius * 0.4, this.distance);
        this.camera.lookAt(0, 0, 0);
    }

    buildOutside(vert, frag, palette) {
        this.outside = new THREE.Group();
        this.scene.add(this.outside);

        const geo = new THREE.SphereGeometry(this.config.radius, 64, 64);
        const mat = new THREE.ShaderMaterial({
            uniforms: {
                uTime: { value: 0 },
                uColorA: { value: new THREE.Color(palette.surface) },
                uColorB: { value: new THREE.Color(palette.secondary) }
            },
            vertexShader: vert,
            fragmentShader: frag
        });
        this.planetMesh = new THREE.Mesh(geo, mat);
        this.planetMesh.name = 'planet-surface';
        this.outside.add(this.planetMesh);
        this.disposables.push(geo, mat);

        if (this.config.hasRings) {
            const ringGeo = new THREE.RingGeometry(this.config.radius * 1.4, this.config.radius * 2.3, 96);
            const ringMat = new THREE.MeshBasicMaterial({
                color: new THREE.Color(palette.secondary), side: THREE.DoubleSide,
                transparent: true, opacity: 0.65
            });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.rotation.x = Math.PI / 2.3;
            this.outside.add(ring);
            this.disposables.push(ringGeo, ringMat);
        }

        const starGeo = new THREE.BufferGeometry();
        const count = 2200;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const r = 500 + Math.random() * 600;
            const t = Math.random() * Math.PI * 2;
            const ph = Math.acos(Math.random() * 2 - 1);
            positions[i * 3] = r * Math.sin(ph) * Math.cos(t);
            positions[i * 3 + 1] = r * Math.cos(ph);
            positions[i * 3 + 2] = r * Math.sin(ph) * Math.sin(t);
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.4, transparent: true, opacity: 0.8 });
        const stars = new THREE.Points(starGeo, starMat);
        this.outside.add(stars);
        this.disposables.push(starGeo, starMat);

        this.outside.add(new THREE.AmbientLight(0x334466, 0.9));
        const sun = new THREE.DirectionalLight(0xffe6c0, 2.2);
        sun.position.set(80, 50, 60);
        this.outside.add(sun);
    }

    buildInside(palette) {
        this.inside = new THREE.Group();
        this.inside.visible = false;
        this.scene.add(this.inside);

        const r = this.config.radius * 0.92;
        const shellGeo = new THREE.SphereGeometry(r, 48, 32);
        const innerColor = new THREE.Color(palette.interior || palette.surface);
        const shellMat = new THREE.MeshBasicMaterial({
            color: innerColor, side: THREE.BackSide, transparent: true, opacity: 0.55
        });
        this.inside.add(new THREE.Mesh(shellGeo, shellMat));
        this.disposables.push(shellGeo, shellMat);

        this.inside.add(new THREE.AmbientLight(new THREE.Color(palette.secondary), 1.2));

        // Estructura interior según el estilo del planeta
        this.buildInteriorStructure(palette);

        // Partículas flotantes
        const pGeo = new THREE.BufferGeometry();
        const count = this.config.particles || 1600;
        const pos = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            const rr = Math.random() * r * 0.85;
            const t = Math.random() * Math.PI * 2;
            const ph = Math.acos(Math.random() * 2 - 1);
            pos[i * 3] = rr * Math.sin(ph) * Math.cos(t);
            pos[i * 3 + 1] = rr * Math.cos(ph);
            pos[i * 3 + 2] = rr * Math.sin(ph) * Math.sin(t);
        }
        pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        const pMat = new THREE.PointsMaterial({
            color: new THREE.Color(palette.secondary), size: 0.42, transparent: true,
            opacity: 0.85, blending: THREE.AdditiveBlending
        });
        this.insideParticles = new THREE.Points(pGeo, pMat);
        this.inside.add(this.insideParticles);
        this.disposables.push(pGeo, pMat);

        // Nodos de información: uno por dato del planeta
        const facts = this.config.facts || [];
        const nodeGeo = new THREE.OctahedronGeometry(1.15, 0);
        facts.forEach((fact, i) => {
            const nodeMat = new THREE.MeshStandardMaterial({
                color: new THREE.Color(palette.secondary), emissive: new THREE.Color(palette.secondary),
                emissiveIntensity: 1.3, metalness: 0.6, roughness: 0.25
            });
            const node = new THREE.Mesh(nodeGeo, nodeMat);
            const a = (i / Math.max(1, facts.length)) * Math.PI * 2;
            const rr = Math.min(r * 0.5, 16);
            node.position.set(Math.cos(a) * rr, Math.sin(a * 1.7) * 5, Math.sin(a) * rr);
            node.userData = { fact, index: i };
            this.inside.add(node);
            this.infoNodes.push(node);
            this.disposables.push(nodeMat);
        });
        this.disposables.push(nodeGeo);
    }

    buildInteriorStructure(palette) {
        const style = this.config.interiorStyle || 'core';
        const r = this.config.radius * 0.92;
        const color = new THREE.Color(palette.secondary);
        const count = this.config.structureCount || 18;

        for (let i = 0; i < count; i++) {
            let geo;
            if (style === 'caves') geo = new THREE.ConeGeometry(1.4 + Math.random() * 1.8, 6 + Math.random() * 9, 5);
            else if (style === 'rings') geo = new THREE.TorusGeometry(3 + Math.random() * 5, 0.2, 6, 32);
            else if (style === 'waves') geo = new THREE.SphereGeometry(1.2 + Math.random() * 2.4, 10, 8);
            else geo = new THREE.IcosahedronGeometry(1.4 + Math.random() * 2.2, 0);

            const mat = new THREE.MeshStandardMaterial({
                color: new THREE.Color(palette.surface), emissive: color,
                emissiveIntensity: 0.35 + Math.random() * 0.4, metalness: 0.3, roughness: 0.6,
                transparent: true, opacity: 0.8
            });
            const mesh = new THREE.Mesh(geo, mat);
            const a = Math.random() * Math.PI * 2;
            const rr = r * (0.3 + Math.random() * 0.5);
            mesh.position.set(Math.cos(a) * rr, (Math.random() - 0.5) * r * 0.7, Math.sin(a) * rr);
            mesh.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
            mesh.userData.spin = (Math.random() - 0.5) * 0.4;
            this.inside.add(mesh);
            this.disposables.push(geo, mat);
        }
    }

    buildUI() {
        const style = document.createElement('style');
        style.id = this.folder + '-hud-style';
        style.textContent = `
            #${this.folder}-hud { position:fixed; top:78px; left:25px; z-index:21; width:330px;
                font-family:'Courier New',monospace; color:#e7f4ff; pointer-events:none; }
            .planet-hud-box { background:rgba(3,8,22,.87); border:1px solid ${new THREE.Color(this.config.palette.secondary).getStyle()};
                border-left:3px solid ${new THREE.Color(this.config.palette.secondary).getStyle()}; padding:13px 16px; border-radius:5px; }
            .planet-hud-box h3 { color:${new THREE.Color(this.config.palette.secondary).getStyle()}; font-size:.95rem; margin-bottom:5px; }
            .planet-hud-box p { font-size:.72rem; line-height:1.5; color:#b9cde6; }
            .planet-hud-box b { color:#f3e600; }
            .planet-action { position:fixed; left:50%; bottom:24px; transform:translateX(-50%); z-index:31;
                background:rgba(3,8,22,.92); border:1px solid #f3e600; color:#fff5b0; padding:8px 14px;
                font-family:'Courier New',monospace; font-size:.75rem; cursor:pointer; display:none; }
            .planet-action.visible { display:block; }
            #planet-info-overlay { position:fixed; inset:0; z-index:58; display:none; align-items:center; justify-content:center;
                background:rgba(1,3,10,.78); }
            #planet-info-overlay.visible { display:flex; }
            .planet-info-card { width:min(560px,92vw); max-height:80vh; overflow:auto; background:rgba(4,10,26,.97);
                border:1px solid #00f3ff; padding:22px 26px; font-family:'Courier New',monospace; color:#dceeff; }
            .planet-info-card h2 { color:#00f3ff; font-size:1.1rem; margin-bottom:10px; }
            .planet-info-card h4 { color:#f3e600; margin:12px 0 4px; font-size:.8rem; }
            .planet-info-card p { font-size:.78rem; line-height:1.6; }
            .planet-info-card button { margin-top:16px; background:transparent; color:#00f3ff;
                border:1px solid #00f3ff; padding:6px 12px; font-family:inherit; cursor:pointer; }
            #planet-dive-fade { position:fixed; inset:0; z-index:55; background:#000; opacity:0; pointer-events:none; }
        `;
        document.head.appendChild(style);

        const hud = document.createElement('div');
        hud.id = this.folder + '-hud';
        hud.innerHTML = `
            <div class="planet-hud-box">
                <h3>${this.config.name}</h3>
                <p id="planet-hud-text">${this.config.outsideText || 'CLIC EN EL PLANETA O [E] PARA SUMERGIRTE'}</p>
            </div>`;
        document.body.appendChild(hud);
        this.hud = hud;

        const action = document.createElement('button');
        action.className = 'planet-action';
        action.id = this.folder + '-action';
        action.textContent = '[E] SUMERGIRSE EN EL PLANETA';
        document.body.appendChild(action);
        this.actionButton = action;
        action.addEventListener('click', () => this.startDive());

        const fade = document.createElement('div');
        fade.id = 'planet-dive-fade';
        document.body.appendChild(fade);
        this.fade = fade;

        const panel = document.createElement('div');
        panel.id = 'planet-info-overlay';
        panel.innerHTML = `
            <div class="planet-info-card">
                <h2 id="planet-info-title">DATOS</h2>
                <div id="planet-info-body"></div>
                <button id="planet-info-close">✕ CERRAR</button>
            </div>`;
        document.body.appendChild(panel);
        this.infoPanel = panel;
        panel.addEventListener('click', event => {
            if (event.target === panel || event.target.id === 'planet-info-close') this.closeInfo();
        });

        this.setHudText(this.config.outsideText || 'CLIC EN EL PLANETA O [E] PARA SUMERGIRTE');
    }

    setHudText(text) {
        const el = document.getElementById('planet-hud-text');
        if (el) el.innerHTML = text;
    }

    bindInputs() {
        const canvas = this.renderer.domElement;
        this.onDown = e => { this.dragging = true; this.lastX = e.clientX; this.lastY = e.clientY; this.downX = e.clientX; this.downY = e.clientY; };
        this.onUp = e => {
            this.dragging = false;
            if (Math.hypot(e.clientX - this.downX, e.clientY - this.downY) < 6) this.onClick(e);
        };
        this.onMove = e => {
            if (!this.dragging) return;
            this.theta -= (e.clientX - this.lastX) * 0.005;
            this.pitch = Math.max(-0.9, Math.min(0.9, this.pitch + (e.clientY - this.lastY) * 0.003));
            this.lastX = e.clientX;
            this.lastY = e.clientY;
        };
        this.onWheel = e => {
            if (this.state !== 'outside') return;
            this.distance = Math.max(this.config.radius * 1.35,
                Math.min(this.config.radius * 6, this.distance + e.deltaY * 0.06));
            e.preventDefault();
        };
        this.onKey = e => {
            if (e.code === 'KeyE' || e.code === 'Enter') {
                if (this.state === 'outside') this.startDive();
                else if (this.state === 'inside') this.showNextFact();
            }
            if (e.code === 'KeyX' && this.state === 'inside') this.startSurface();
        };
        canvas.addEventListener('pointerdown', this.onDown);
        window.addEventListener('pointerup', this.onUp);
        window.addEventListener('pointermove', this.onMove);
        canvas.addEventListener('wheel', this.onWheel, { passive: false });
        window.addEventListener('keydown', this.onKey);
    }

    onClick(event) {
        if (this.state !== 'outside' || !this.planetMesh) return;
        const rect = this.renderer.domElement.getBoundingClientRect();
        const ndc = new THREE.Vector2(
            ((event.clientX - rect.left) / rect.width) * 2 - 1,
            -((event.clientY - rect.top) / rect.height) * 2 + 1
        );
        const ray = new THREE.Raycaster();
        ray.setFromCamera(ndc, this.camera);
        if (ray.intersectObject(this.planetMesh, false).length) this.startDive();
    }

    startDive() {
        if (this.state !== 'outside') return;
        this.state = 'diving-in';
        this.transition = 0;
        this.setGlobalNodes(false);
        this.actionButton?.classList.remove('visible');
        this.setHudText('INICIANDO DESCARGA ATMOSFÉRICA...');
        const N = window.NEXUS;
        N?.audio?.playTone({ frequency: 110, type: 'sine', duration: 0.9, gain: 0.14 });
    }

    startSurface() {
        if (this.state !== 'inside') return;
        this.closeInfo();
        this.state = 'diving-out';
        this.transition = 0;
        this.setGlobalNodes(true);
        this.setHudText('REGRESANDO A ÓRBITA...');
        const N = window.NEXUS;
        N?.audio?.playTone({ frequency: 330, type: 'sine', duration: 0.5, gain: 0.12 });
    }

    setGlobalNodes(active) {
        const N = window.NEXUS;
        if (N?.portal) N.portal.setActive(active);
        if (N?.interactions?.group) N.interactions.group.visible = active;
        if (N?.interactions?.prompt && !active) N.interactions.prompt.classList.remove('visible');
    }

    swapToInside() {
        this.outside.visible = false;
        this.inside.visible = true;
        this.scene.background = new THREE.Color(this.config.palette.interior || this.config.palette.surface);
        this.camera.position.set(0, 2, Math.min(this.config.radius * 0.6, 22));
        this.camera.lookAt(0, 0, 0);
        this.state = 'inside';
        this.setHudText(`${this.config.insideText || 'EXPLORA EL INTERIOR'} · [E] LEER DATO · [X] VOLVER`);
        if (this.infoNodes.length) this.showFact(0);
    }

    swapToOutside() {
        this.inside.visible = false;
        this.outside.visible = true;
        this.scene.background = new THREE.Color(this.config.palette.background || '#02030a');
        this.camera.position.set(0, this.config.radius * 0.4, this.distance);
        this.camera.lookAt(0, 0, 0);
        this.state = 'outside';
        this.setHudText(this.config.outsideText || 'CLIC EN EL PLANETA O [E] PARA SUMERGIRTE');
    }

    showNextFact() {
        if (!this.infoNodes.length) return;
        this.activeFact = (this.activeFact + 1) % this.infoNodes.length;
        this.showFact(this.activeFact);
    }

    showFact(index) {
        const node = this.infoNodes[index];
        if (!node) return;
        const fact = node.userData.fact;
        const el = document.getElementById('planet-info-title');
        const body = document.getElementById('planet-info-body');
        if (el) el.textContent = fact.title || ('DATO ' + (index + 1));
        if (body) {
            body.innerHTML = `
                <p>${fact.text || ''}</p>
                ${fact.detail ? '<h4>DETALLE</h4><p>' + fact.detail + '</p>' : ''}
                ${fact.value ? '<h4>VALOR</h4><p><b>' + fact.value + '</b></p>' : ''}
                <h4>FUENTE</h4><p>${this.config.source || 'NASA Solar System Exploration'}</p>
            `;
        }
        this.infoPanel?.classList.add('visible');
        const N = window.NEXUS;
        N?.audio?.playTone({ frequency: 480 + index * 80, type: 'triangle', duration: 0.2, gain: 0.09 });
        if (!this.readFacts.has(index)) {
            this.readFacts.add(index);
            N?.profile?.recordEvent('planet-fact', { planet: this.folder, fact: index });
            N?.missions?.registerAction(this.worldId, 1);
        }
    }

    closeInfo() { this.infoPanel?.classList.remove('visible'); }

    update(delta, elapsed) {
        const fading = this.state === 'diving-in' || this.state === 'diving-out';
        if (fading) {
            this.transition += delta / 0.9;
            const t = Math.min(1, this.transition);
            if (this.fade) this.fade.style.opacity = String(Math.sin(t * Math.PI));
            if (t >= 1) {
                if (this.state === 'diving-in') this.swapToInside();
                else this.swapToOutside();
                if (this.fade) this.fade.style.opacity = '0';
            }
        }

        if (this.state === 'outside' || this.state === 'diving-in') {
            if (this.planetMesh) {
                this.planetMesh.rotation.y += delta * 0.05;
                this.planetMesh.material.uniforms.uTime.value = elapsed;
            }
            this.theta += delta * 0.035;
            this.distance = Math.max(this.config.radius * 1.35,
                Math.min(this.config.radius * 6, this.distance));
            this.camera.position.set(
                Math.sin(this.theta) * Math.cos(this.pitch) * this.distance,
                Math.sin(this.pitch) * this.distance + this.config.radius * 0.25,
                Math.cos(this.theta) * Math.cos(this.pitch) * this.distance
            );
            this.camera.lookAt(0, 0, 0);
            if (this.actionButton) this.actionButton.classList.add('visible');
        } else if (this.state === 'inside') {
            if (this.insideParticles) this.insideParticles.rotation.y += delta * 0.06;
            this.infoNodes.forEach((node, i) => {
                node.rotation.y += delta * (node.userData.spin || 0.5);
                node.material.emissiveIntensity = 1.0 + Math.sin(elapsed * 2 + i) * 0.4;
            });
            this.inside.children.forEach(child => {
                if (child.userData.spin) child.rotation.y += child.userData.spin * delta;
            });
            this.theta += delta * 0.08;
            const rr = Math.min(this.config.radius * 0.45, 13);
            this.camera.position.set(Math.sin(this.theta) * rr, Math.sin(this.theta * 0.6) * 4, Math.cos(this.theta) * rr);
            this.camera.lookAt(0, 0, 0);
        }
    }

    resize() {}

    dispose() {
        const canvas = this.renderer.domElement;
        canvas.removeEventListener('pointerdown', this.onDown);
        window.removeEventListener('pointerup', this.onUp);
        window.removeEventListener('pointermove', this.onMove);
        canvas.removeEventListener('wheel', this.onWheel);
        window.removeEventListener('keydown', this.onKey);
        this.setGlobalNodes(true);
        this.hud?.remove();
        this.actionButton?.remove();
        this.fade?.remove();
        this.infoPanel?.remove();
        document.getElementById(this.folder + '-hud-style')?.remove();
        document.getElementById('planet-info-overlay')?.remove();
        document.getElementById('planet-dive-fade')?.remove();
        this.disposables.forEach(d => { try { d.dispose(); } catch (e) { /* noop */ } });
        this.disposables = [];
        this.infoNodes = [];
    }
}
