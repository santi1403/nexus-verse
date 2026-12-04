/**
 * NEXUS-VERSE // Mundos planetarios caminables
 * 1) Muestras el planeta desde el espacio.
 * 2) Clic / E aterriza en la superficie con un astronauta jugable.
 * 3) WASD camina por todo el planeta, E lee datos reales, X vuelve a órbita.
 */
export class PlanetDiveWorld {
    constructor(scene, camera, renderer, folder, dataFile) {
        this.scene = scene;
        this.camera = camera;
        this.renderer = renderer;
        this.folder = folder;
        this.dataFile = dataFile;
        this.config = null;
        this.state = 'outside'; // outside | diving-in | surface | diving-out
        this.transition = 0;
        this.outside = null;
        this.surfaceGroup = null;
        this.planetMesh = null;
        this.infoNodes = [];
        this.activeFact = -1;
        this.theta = 0;
        this.pitch = 0.12;
        this.distance = 70;
        this.dragging = false;
        this.lastX = 0;
        this.lastY = 0;
        this.downX = 0;
        this.downY = 0;
        this.disposables = [];
        this.hud = null;
        this.fade = null;
        this.infoPanel = null;
        this.readFacts = new Set();
        this.keys = {};

        // Superficie / personaje
        this.player = null;
        this.playerParts = null;
        this.playerPos = new THREE.Vector3();
        this.playerQuat = new THREE.Quaternion();
        this.camYaw = 0;
        this.camPitch = 0.35;
        this.camDist = 7;
        this.baseFov = 68;
        this.walkTime = 0;
        this.jumpVel = 0;
        this.jumpOffset = 0;
        this.surfaceR = 12;
        this.playerShadow = null;

        // Boss / combate
        this.boss = null;
        this.bossParts = null;
        this.weakPoints = [];
        this.bossDefeated = false;
        this.beams = [];
        this.crosshair = null;
        this.locked = false;
        this.tangentForward = new THREE.Vector3(0, 0, -1);

        // Player combat/stats
        this.playerHP = 100;
        this.playerMaxHP = 100;
        this.playerShield = 0;
        this.playerShieldMax = 0;
        this.invuln = 0;
        this.shakeTime = 0;
        this.shakeStrength = 0;
        this.damageNumbers = [];
        this.hitMarker = 0;
        this.weaponMesh = null;
        this.muzzleFlash = 0;
        this.lastShot = 0;
        this.cinematic = null; // {type,time,duration,data}
        this.bossProjectiles = [];
        this.npcs = [];
        this.bossPhase = 1;
        this.bossAttackCd = 0;
        this.dashCd = 0;
        this.dashTime = 0;
        this.minimap = null;
        this.minimapCtx = null;
        this.minimapTimer = 0;
        this.gpMoveX = 0; this.gpMoveZ = 0;
        // extra pro systems
        this.stamina = 100; this.staminaMax = 100;
        this.abilityCd = 0; this.abilityMaxCd = 6;
        this.pickups = [];
        this.compassEl = null;
        this.pauseEl = null;
        this.tutorialEl = null;
        this.stepTimer = 0;
        this.tracerPool = [];
        this.lowHpWarn = 0;
        this.objectiveText = '';
        this.ads = false;
        this.score = 0;
        this._timers = new Set();
        this._tmpV1 = new THREE.Vector3();
        this._tmpV2 = new THREE.Vector3();
        this._tmpV3 = new THREE.Vector3();
        this.hitStop = 0;
        this.npcs = [];
        this.npcSpawnTimer = 0;
    }

    trackTimeout(fn, ms) {
        const id = setTimeout(() => { this._timers.delete(id); try { fn(); } catch(e) { console.error(e); } }, ms);
        this._timers.add(id);
        return id;
    }
    clearTrackedTimers() {
        this._timers?.forEach(id => clearTimeout(id));
        this._timers?.clear();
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
        this.buildSurface(p);
        this.buildUI();
        this.bindInputs();

        this.surfaceR = this.config.radius;
        this.distance = this.surfaceR * 3.2;
        this.applyOrbitCamera();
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
            fragmentShader: frag,
            toneMapped: false
        });
        this.planetMesh = new THREE.Mesh(geo, mat);
        this.planetMesh.name = 'planet-surface';
        this.outside.add(this.planetMesh);
        this.disposables.push(geo, mat);

        const atmoGeo = new THREE.SphereGeometry(this.config.radius * 1.03, 64, 64);
        const atmoMat = new THREE.ShaderMaterial({
            side: THREE.BackSide,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            toneMapped: false,
            uniforms: { uColor: { value: new THREE.Color(palette.secondary) } },
            vertexShader: 'varying vec3 vN; varying vec3 vW; void main(){ vN=normalize(normalMatrix*normal); vec4 wp=modelMatrix*vec4(position,1.0); vW=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }',
            fragmentShader: 'uniform vec3 uColor; varying vec3 vN; varying vec3 vW; void main(){ vec3 V=normalize(cameraPosition-vW); float f=pow(1.0-abs(dot(normalize(vN),V)),4.0); gl_FragColor=vec4(uColor, f*0.55); }'
        });
        const atmosphere = new THREE.Mesh(atmoGeo, atmoMat);
        this.outside.add(atmosphere);
        this.disposables.push(atmoGeo, atmoMat);

        if (this.config.hasRings) {
            const ringGeo = new THREE.RingGeometry(this.config.radius * 1.4, this.config.radius * 2.3, 128);
            const ringMat = new THREE.MeshBasicMaterial({
                color: new THREE.Color(palette.secondary), side: THREE.DoubleSide,
                transparent: true, opacity: 0.65
            });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.rotation.x = Math.PI / 2.3;
            this.outside.add(ring);
            this.disposables.push(ringGeo, ringMat);
        }

        const makeStars = (count, size, opacity, color) => {
            const g = new THREE.BufferGeometry();
            const pos = new Float32Array(count * 3);
            for (let i = 0; i < count; i++) {
                const r = 700 + Math.random() * 1400;
                const t = Math.random() * Math.PI * 2;
                const ph = Math.acos(Math.random() * 2 - 1);
                pos[i * 3] = r * Math.sin(ph) * Math.cos(t);
                pos[i * 3 + 1] = r * Math.cos(ph);
                pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(t);
            }
            g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
            const m = new THREE.PointsMaterial({ color, size, transparent: true, opacity, sizeAttenuation: true });
            const pts = new THREE.Points(g, m);
            this.outside.add(pts);
            this.disposables.push(g, m);
        };
        makeStars(3200, 1.4, 0.85, 0xffffff);
        makeStars(900, 2.2, 0.95, new THREE.Color(palette.secondary).lerp(new THREE.Color(0xffffff), 0.5));

        this.outside.add(new THREE.AmbientLight(0x445577, 0.95));
        const sun = new THREE.DirectionalLight(0xfff0d0, 2.4);
        sun.position.set(120, 80, 100);
        this.outside.add(sun);
    }

    buildSurface(palette) {
        this.surfaceGroup = new THREE.Group();
        this.surfaceGroup.visible = false;
        this.scene.add(this.surfaceGroup);

        this.buildPlayer(palette);
        this.buildSurfaceProps(palette);
        this.buildInfoBeacons(palette);
        this.buildBoss(palette);
        this.buildNPCs(palette);
    }

    buildPlayer(palette) {
        this.player = new THREE.Group();
        this.player.name = 'astronaut';

        const suit = new THREE.MeshStandardMaterial({ color: 0xf0f4ff, metalness: 0.25, roughness: 0.45 });
        const dark = new THREE.MeshStandardMaterial({ color: 0x1d2433, metalness: 0.4, roughness: 0.35 });
        const accent = new THREE.MeshStandardMaterial({
            color: new THREE.Color(palette.secondary), emissive: new THREE.Color(palette.secondary),
            emissiveIntensity: 0.45, metalness: 0.5, roughness: 0.25
        });
        const visorMat = new THREE.MeshStandardMaterial({
            color: 0x88ddff, emissive: new THREE.Color(palette.secondary),
            emissiveIntensity: 0.35, metalness: 0.8, roughness: 0.1, transparent: true, opacity: 0.85
        });

        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.95, 8), suit);
        body.position.y = 1.05;
        this.player.add(body);

        const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 16), suit);
        head.position.y = 1.72;
        this.player.add(head);

        const visor = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12, 0, Math.PI * 2, 0, Math.PI / 1.8), visorMat);
        visor.position.set(0, 1.74, 0.16);
        visor.rotation.x = Math.PI / 2;
        this.player.add(visor);

        const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.58, 0.28), dark);
        backpack.position.set(0, 1.08, -0.32);
        this.player.add(backpack);

        const chest = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.08), accent);
        chest.position.set(0, 1.15, 0.33);
        this.player.add(chest);

        const limbGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.62, 6);
        const legGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.68, 6);
        const makeLimb = (geo, x, y, z) => {
            const m = new THREE.Mesh(geo, suit);
            m.position.set(x, y, z);
            this.player.add(m);
            return m;
        };
        const armL = makeLimb(limbGeo, -0.5, 1.08, 0);
        const armR = makeLimb(limbGeo, 0.5, 1.08, 0);
        const legL = makeLimb(legGeo, -0.18, 0.42, 0);
        const legR = makeLimb(legGeo, 0.18, 0.42, 0);
        armL.rotation.z = 0.35;
        armR.rotation.z = -0.35;

        const bootGeo = new THREE.BoxGeometry(0.2, 0.12, 0.32);
        const bootL = new THREE.Mesh(bootGeo, dark);
        bootL.position.set(-0.18, 0.06, 0.04);
        this.player.add(bootL);
        const bootR = new THREE.Mesh(bootGeo, dark);
        bootR.position.set(0.18, 0.06, 0.04);
        this.player.add(bootR);

        const packLight = new THREE.PointLight(new THREE.Color(palette.secondary), 1.2, 8);
        packLight.position.set(0, 1.3, -0.6);
        this.player.add(packLight);

        this.playerParts = { armL, armR, legL, legR };
        this.player.scale.setScalar(Math.max(0.7, this.config.radius * 0.055));
        this.surfaceGroup.add(this.player);

        const shadowGeo = new THREE.CircleGeometry(0.7, 24);
        const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false });
        this.playerShadow = new THREE.Mesh(shadowGeo, shadowMat);
        this.playerShadow.visible = false;
        this.surfaceGroup.add(this.playerShadow);

        this.disposables.push(
            body.geometry, head.geometry, visor.geometry, backpack.geometry, chest.geometry,
            limbGeo, legGeo, bootGeo, shadowGeo,
            suit, dark, accent, visorMat, shadowMat
        );
    }

    buildWeapon() {
        if (this.weaponMesh) return;
        const g = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.18,0.16,0.7), new THREE.MeshStandardMaterial({ color:0x222833, metalness:0.8, roughness:0.25 }));
        body.position.set(0,-0.02,-0.2);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.045,0.5,10), new THREE.MeshStandardMaterial({ color:0x88ffee, emissive:0x44ffcc, emissiveIntensity:0.6, metalness:0.9, roughness:0.15 }));
        barrel.rotation.x = Math.PI/2; barrel.position.set(0,0.02,-0.65);
        const grip = new THREE.Mesh(new THREE.BoxGeometry(0.12,0.22,0.12), new THREE.MeshStandardMaterial({ color:0x11151d, metalness:0.4, roughness:0.6 }));
        grip.position.set(0,-0.16,0.02); grip.rotation.x = 0.3;
        const muzzle = new THREE.PointLight(0x88ffee, 0, 4);
        muzzle.position.set(0,0.02,-0.95);
        g.add(body, barrel, grip, muzzle);
        g.position.set(0.28,-0.28,-0.7);
        this.camera.add(g);
        if (!this.scene.children.includes(this.camera)) this.scene.add(this.camera);
        this.weaponMesh = g;
        this.weaponMuzzle = muzzle;
        this.disposables.push(body.geometry, barrel.geometry, grip.geometry, body.material, barrel.material, grip.material);
    }

    buildSurfaceProps(palette) {
        const style = this.config.interiorStyle || 'core';
        const count = Math.max(28, this.config.structureCount || 24);
        const surfaceColor = new THREE.Color(palette.surface);
        const accent = new THREE.Color(palette.secondary);

        for (let i = 0; i < count; i++) {
            let geo;
            if (style === 'caves') geo = new THREE.DodecahedronGeometry(0.5 + Math.random() * 1.2, 0);
            else if (style === 'rings') geo = new THREE.TorusGeometry(0.7 + Math.random() * 1.4, 0.12, 8, 24);
            else if (style === 'waves') geo = new THREE.ConeGeometry(0.4 + Math.random() * 0.9, 0.6 + Math.random() * 1.8, 6);
            else if (style === 'bands') geo = new THREE.SphereGeometry(0.45 + Math.random() * 1.1, 10, 8);
            else if (style === 'ice') geo = new THREE.OctahedronGeometry(0.5 + Math.random() * 1.3, 0);
            else if (style === 'storm') geo = new THREE.ConeGeometry(0.3 + Math.random() * 0.8, 1.4 + Math.random() * 2.2, 5);
            else geo = new THREE.IcosahedronGeometry(0.45 + Math.random() * 1.2, 0);

            const mat = new THREE.MeshStandardMaterial({
                color: surfaceColor.clone().lerp(accent, Math.random() * 0.35),
                emissive: accent,
                emissiveIntensity: 0.08 + Math.random() * 0.18,
                metalness: style === 'ice' ? 0.5 : 0.2,
                roughness: style === 'ice' ? 0.2 : 0.75
            });
            const mesh = new THREE.Mesh(geo, mat);
            const n = this.randomSurfaceNormal();
            const h = 0.1 + Math.random() * 0.7;
            mesh.position.copy(n).multiplyScalar(this.config.radius + h);
            mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
            mesh.rotateY(Math.random() * Math.PI * 2);
            if (style === 'rings') mesh.rotateX(Math.PI / 2);
            mesh.scale.y *= 0.7 + Math.random() * 1.4;
            this.surfaceGroup.add(mesh);
            this.disposables.push(geo, mat);
        }
    }

    buildInfoBeacons(palette) {
        const facts = this.config.facts || [];
        const accent = new THREE.Color(palette.secondary);
        facts.forEach((fact, i) => {
            const group = new THREE.Group();
            const n = this.fibonacciSurfaceNormal(i, facts.length);
            const baseR = this.config.radius;
            group.position.copy(n).multiplyScalar(baseR);
            group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);

            const pole = new THREE.Mesh(
                new THREE.CylinderGeometry(0.07, 0.09, 2.4, 8),
                new THREE.MeshStandardMaterial({ color: 0xdde6f5, metalness: 0.7, roughness: 0.25 })
            );
            pole.position.y = 1.2;
            group.add(pole);

            const beacon = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.42, 0),
                new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 1.4, metalness: 0.5, roughness: 0.2 })
            );
            beacon.position.y = 2.7;
            group.add(beacon);

            const ring = new THREE.Mesh(
                new THREE.RingGeometry(0.55, 0.75, 32),
                new THREE.MeshBasicMaterial({ color: accent, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
            );
            ring.position.y = 0.05;
            ring.rotation.x = -Math.PI / 2;
            group.add(ring);

            const light = new THREE.PointLight(accent, 1.5, 10);
            light.position.y = 2.8;
            group.add(light);

            group.userData = { fact, index: i, beacon, ring, baseY: 2.7 };
            this.surfaceGroup.add(group);
            this.infoNodes.push(group);

            this.disposables.push(pole.geometry, pole.material, beacon.geometry, beacon.material, ring.geometry, ring.material);
        });
    }

    randomSurfaceNormal() {
        const u = Math.random();
        const v = Math.random();
        const theta = 2 * Math.PI * u;
        const phi = Math.acos(2 * v - 1);
        return new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta),
            Math.cos(phi),
            Math.sin(phi) * Math.sin(theta)
        );
    }

    fibonacciSurfaceNormal(i, total) {
        const t = total <= 1 ? 0.5 : i / (total - 1);
        const phi = Math.acos(1 - 2 * (i + 0.5) / Math.max(total, 1));
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const n = new THREE.Vector3(
            Math.sin(phi) * Math.cos(theta),
            Math.cos(phi),
            Math.sin(phi) * Math.sin(theta)
        );
        // keep beacons away from exact poles for better orientation
        if (Math.abs(n.y) > 0.95) n.set(Math.cos(theta * 0.7), 0.6 * Math.sign(n.y || 1), Math.sin(theta * 0.7)).normalize();
        return n;
    }

    buildUI() {
        const accent = new THREE.Color(this.config.palette.secondary).getStyle();
        const style = document.createElement('style');
        style.id = this.folder + '-hud-style';
        style.textContent = `
            #${this.folder}-hud { position:fixed; top:78px; left:25px; z-index:21; width:350px;
                font-family:'Courier New',monospace; color:#e7f4ff; pointer-events:none; }
            .planet-hud-box { background:rgba(3,8,22,.88); border:1px solid ${accent};
                border-left:3px solid ${accent}; padding:13px 16px; border-radius:5px; }
            .planet-hud-box h3 { color:${accent}; font-size:.95rem; margin-bottom:5px; }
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
            #planet-crosshair { position:fixed; left:50%; top:50%; width:38px; height:38px; margin:-19px 0 0 -19px; z-index:40; pointer-events:none; display:none; transition:transform .08s ease, filter .08s ease; }
            #planet-crosshair.visible { display:block; }
            #planet-crosshair.shoot { transform:scale(1.45); filter:drop-shadow(0 0 8px #fff); }
            #planet-crosshair.move { transform:scale(1.18); }
            #planet-crosshair.ads { transform:scale(0.7); filter:drop-shadow(0 0 6px #00ffcc); }
            #planet-crosshair::before, #planet-crosshair::after { content:''; position:absolute; background:#7fffe0; box-shadow:0 0 10px #00ffcc, 0 0 20px rgba(0,255,204,.35); border-radius:2px; }
            #planet-crosshair::before { left:17px; top:0; width:4px; height:38px; }
            #planet-crosshair::after { top:17px; left:0; width:38px; height:4px; }
            #planet-crosshair .dot { position:absolute; left:16px; top:16px; width:6px; height:6px; border-radius:50%; background:#fff; box-shadow:0 0 8px #fff; }
            #planet-crosshair .ring { position:absolute; inset:5px; border:1px solid rgba(0,255,204,.35); border-radius:50%; }
            #planet-pause { position:fixed; left:50%; top:50%; transform:translate(-50%,-50%); z-index:45; background:rgba(4,8,20,.86); border:1px solid #00f3ff; padding:18px 22px; color:#fff; font-family:'Orbitron',monospace; min-width:min(430px,86vw); display:none; text-align:center; backdrop-filter:blur(6px); pointer-events:none; }
            #planet-pause.visible { display:block; }
            #planet-pause h3 { color:#00f3ff; margin:0 0 10px; letter-spacing:2px; }
            #planet-pause p { color:#cfe8ff; font-size:.74rem; line-height:1.7; margin:6px 0; }
            #planet-pause kbd { color:#00ffcc; }
            #planet-compass { position:fixed; top:14px; left:50%; transform:translateX(-50%); z-index:36; color:#00ffcc; font-family:'Orbitron',monospace; font-size:.72rem; background:rgba(0,0,0,.35); border:1px solid rgba(0,255,204,.35); padding:6px 12px; display:none; white-space:nowrap; }
            #planet-compass.visible { display:block; }
            #planet-tutorial { position:fixed; left:50%; bottom:112px; transform:translateX(-50%); z-index:36; color:#fff; font-family:'Share Tech Mono',monospace; font-size:.76rem; background:rgba(0,0,0,.58); border:1px solid rgba(255,211,77,.5); padding:8px 12px; display:none; max-width:min(720px,92vw); text-align:center; }
            #planet-tutorial.visible { display:block; }
            #boss-hud { position:fixed; top:78px; right:25px; z-index:22; width:280px; font-family:'Courier New',monospace; color:#ffe9e9; pointer-events:none; display:none; }
            #boss-hud.visible { display:block; }
            #boss-hud .box { background:rgba(30,4,8,.85); border:1px solid #ff5566; border-left:3px solid #ff5566; padding:12px 14px; border-radius:5px; }
            #boss-hud h4 { color:#ff7788; font-size:.85rem; margin-bottom:4px; }
            #boss-hud p { font-size:.7rem; color:#ffd0d5; line-height:1.4; }
            #boss-hud .wp { margin-top:8px; font-size:.72rem; color:#fff; }
            #boss-hud .hpbar { margin-top:8px; height:8px; background:rgba(255,255,255,.12); border-radius:4px; overflow:hidden; }
            #boss-hud .hpbar i { display:block; height:100%; width:100%; background:linear-gradient(90deg,#ff2244,#ff8844); transition:width .15s; }
            #player-hud { position:fixed; bottom:68px; left:24px; z-index:22; width:260px; font-family:'Courier New',monospace; color:#fff; pointer-events:none; display:none; }
            #player-hud.visible { display:block; }
            #player-hud .box { background:rgba(3,8,22,.85); border:1px solid rgba(0,243,255,.45); padding:10px 12px; border-radius:5px; }
            #player-hud .bar { height:8px; background:rgba(255,255,255,.12); border-radius:4px; overflow:hidden; margin-top:6px; }
            #player-hud .bar i { display:block; height:100%; width:100%; background:linear-gradient(90deg,#00ff88,#00c8ff); transition:width .15s; }
            #player-hud .bar.shield i { background:linear-gradient(90deg,#66ccff,#2288ff); }
            #player-hud .txt { font-size:.72rem; margin-top:4px; color:#bfefff; }
            #nexus-hitmarker { position:fixed; left:50%; top:50%; width:24px; height:24px; margin:-12px 0 0 -12px; z-index:45; pointer-events:none; opacity:0; transition:opacity .08s; }
            #nexus-hitmarker::before,#nexus-hitmarker::after{content:'';position:absolute;background:#fff;box-shadow:0 0 8px #fff;}
            #nexus-hitmarker::before{left:11px;top:2px;width:2px;height:20px;transform:rotate(45deg)}
            #nexus-hitmarker::after{left:11px;top:2px;width:2px;height:20px;transform:rotate(-45deg)}
            .nexus-dmg-num { position:fixed; left:0; top:0; z-index:60; font-family:'Courier New',monospace; font-weight:bold; font-size:18px; text-shadow:0 0 8px rgba(0,0,0,.8); pointer-events:none; will-change:transform,opacity; }
            #nexus-minimap { position:fixed; bottom:24px; right:24px; width:160px; height:160px; z-index:22; border:1px solid rgba(0,243,255,.5); background:rgba(3,8,22,.7); border-radius:6px; display:none; }
            #nexus-minimap.visible { display:block; }
            #nexus-cine { position:fixed; inset:0; z-index:70; pointer-events:none; display:none; }
            #nexus-cine.visible { display:block; }
            #nexus-cine .bar { position:absolute; left:0; width:100%; height:11vh; background:linear-gradient(180deg,#000,rgba(0,0,0,.85)); }
            #nexus-cine .bar.top { top:0; border-bottom:1px solid rgba(255,200,80,.35); } #nexus-cine .bar.bot { bottom:0; border-top:1px solid rgba(255,200,80,.35); }
            #nexus-cine .caption { position:absolute; bottom:13vh; left:50%; transform:translateX(-50%); color:#fff; font-family:'Orbitron',monospace; font-size:1.25rem; text-align:center; text-shadow:0 0 18px #ff8844,0 0 40px #000; letter-spacing:3px; }
        `;
        document.head.appendChild(style);

        const hud = document.createElement('div');
        hud.id = this.folder + '-hud';
        hud.innerHTML = `
            <div class="planet-hud-box">
                <h3>${this.config.name}</h3>
                <p id="planet-hud-text"></p>
            </div>`;
        document.body.appendChild(hud);
        this.hud = hud;

        const action = document.createElement('button');
        action.className = 'planet-action';
        action.id = this.folder + '-action';
        action.textContent = this.config.actionLabel || '[E] ATERRIZAR';
        document.body.appendChild(action);
        this.actionButton = action;
        this._onActionClick = () => this.startDive(); action.addEventListener('click', this._onActionClick);

        const fade = document.createElement('div');
        fade.id = 'planet-dive-fade';
        document.body.appendChild(fade);
        this.fade = fade;
        const flash = document.createElement('div');
        flash.id = 'planet-flash';
        flash.style.cssText = 'position:fixed;inset:0;z-index:56;background:radial-gradient(circle,rgba(255,240,200,.95),rgba(255,120,40,.25) 40%,rgba(0,0,0,0) 75%);opacity:0;pointer-events:none;transition:opacity .12s ease;';
        document.body.appendChild(flash);
        this.flashEl = flash;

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
        this._onInfoPanelClick = (event) => {
            if (event.target === panel || event.target.id === 'planet-info-close') {
                this.closeInfo();
                if (this.state === 'surface') try{const _pl=this.renderer.domElement.requestPointerLock?.(); if(_pl&&_pl.catch) _pl.catch(()=>{});}catch(e){}
            }
        };
        panel.addEventListener('click', this._onInfoPanelClick);

        const crosshair = document.createElement('div');
        crosshair.id = 'planet-crosshair';
        crosshair.innerHTML = '<div class="ring"></div><div class="dot"></div>';
        document.body.appendChild(crosshair);
        this.crosshair = crosshair;

        const pause = document.createElement('div');
        pause.id = 'planet-pause';
        pause.innerHTML = `<h3>PAUSA</h3><p><kbd>Click</kbd> continuar · <kbd>O</kbd> ajustes · <kbd>X</kbd> volver a órbita</p><p style="color:#ffd36b">Click der. = apuntar (ADS) · Q = habilidad NOVA</p>`;
        document.body.appendChild(pause);
        this.pauseEl = pause;

        const compass = document.createElement('div');
        compass.id = 'planet-compass';
        compass.textContent = 'OBJETIVO: ◉';
        document.body.appendChild(compass);
        this.compassEl = compass;

        const tut = document.createElement('div');
        tut.id = 'planet-tutorial';
        tut.textContent = 'WASD mover · Mouse mirar · Click disparar · Click der. apuntar · Q habilidad · SHIFT dash · E dato · ESC mouse';
        document.body.appendChild(tut);
        this.tutorialEl = tut;

        const bossHud = document.createElement('div');
        bossHud.id = 'boss-hud';
        bossHud.innerHTML = '<div class="box"><h4 id="boss-hud-name">BOSS</h4><p id="boss-hud-lore"></p><div class="hpbar"><i id="boss-hp-fill"></i></div><div class="wp" id="boss-hud-wp"></div></div>';
        document.body.appendChild(bossHud);
        this.bossHud = bossHud;

        const playerHud = document.createElement('div');
        playerHud.id = 'player-hud';
        playerHud.innerHTML = '<div class="box"><div style="font-size:.72rem;color:#00f3ff">ASTRONAUTA FPS</div><div class="bar"><i id="player-hp-fill"></i></div><div class="bar shield"><i id="player-sh-fill" style="width:0%"></i></div><div class="bar" style="margin-top:6px"><i id="player-st-fill" style="width:100%;background:linear-gradient(90deg,#ffd36b,#ffee88)"></i></div><div class="txt" id="player-hp-text">HP 100/100</div><div class="txt" id="player-obj-text" style="color:#9ad7ff">Objetivo: ...</div></div>';
        document.body.appendChild(playerHud);
        this.playerHud = playerHud;

        const hit = document.createElement('div'); hit.id = 'nexus-hitmarker'; document.body.appendChild(hit);
        this.hitMarkerEl = hit;
        const mm = document.createElement('canvas'); mm.id = 'nexus-minimap'; mm.width = 160; mm.height = 160; document.body.appendChild(mm);
        this.minimap = mm; this.minimapCtx = mm.getContext('2d');
        const cine = document.createElement('div'); cine.id = 'nexus-cine'; cine.innerHTML = '<div class="bar top"></div><div class="bar bot"></div><div class="caption" id="nexus-cine-cap"></div>';
        document.body.appendChild(cine); this.cineEl = cine;

        this.setHudText(this.config.outsideText || 'CLIC O [E] PARA ENTRAR');
    }

    setHudText(text) {
        const el = document.getElementById('planet-hud-text');
        if (el) el.innerHTML = text;
    }

    bindInputs() {
        const canvas = this.renderer.domElement;
        this.dragPointerId = null;
        this.locked = false;

        this.onLockChange = () => {
            this.locked = document.pointerLockElement === canvas;
            if (this.locked) {
                this.dragging = false;
                if (this.state === 'surface') {
                    this.crosshair?.classList.add('visible');
                    this.pauseEl?.classList.remove('visible');
                    this.compassEl?.classList.add('visible');
                    this.tutorialEl?.classList.remove('visible');
                }
            } else {
                if (this.state === 'surface') {
                    this.crosshair?.classList.remove('visible');
                    if (!this.infoPanel?.classList.contains('visible')) this.pauseEl?.classList.add('visible');
                    this.compassEl?.classList.remove('visible');
                }
            }
        };

        this.onDown = e => {
            if (e.button === 2) { if (this.state==='surface' && this.locked) { this.ads = true; this.crosshair?.classList.add('ads'); } return; }
            if (e.button !== 0) return;
            if (this.state === 'surface' && !this.locked && !this.infoPanel?.classList.contains('visible')) {
                canvas.requestPointerLock?.();
            }
            if (this.locked) return;
            this.dragging = true;
            this.dragPointerId = e.pointerId;
            this.lastX = e.clientX;
            this.lastY = e.clientY;
            this.downX = e.clientX;
            this.downY = e.clientY;
            canvas.setPointerCapture?.(e.pointerId);
        };
        this.onUp = e => {
            if (e.button === 2) { this.ads = false; this.crosshair?.classList.remove('ads'); return; }
            if (this.locked) {
                if (e.button === 0) this.onClick(e);
                return;
            }
            if (this.dragPointerId !== null && e.pointerId !== this.dragPointerId) return;
            const wasDragging = this.dragging;
            this.dragging = false;
            this.dragPointerId = null;
            if (wasDragging && Math.hypot(e.clientX - this.downX, e.clientY - this.downY) < 6) this.onClick(e);
        };
        this.onMove = e => {
            if (this.state === 'surface') {
                if (!this.locked || this.infoPanel?.classList.contains('visible')) return;
                const sens = (window.NEXUS?.engine?.mouseSensitivity || 1);
                const dx = Math.max(-40, Math.min(40, (e.movementX || 0))) * sens;
                const dy = Math.max(-40, Math.min(40, (e.movementY || 0))) * sens;
                if (dx || dy) {
                    this.camYaw -= dx * 0.0022;
                    this.camPitch = Math.max(-1.1, Math.min(1.2, this.camPitch - dy * 0.0020));
                }
                return;
            }
            if (!this.dragging) return;
            if (this.dragPointerId !== null && e.pointerId !== this.dragPointerId) return;
            const rawDx = e.clientX - this.lastX;
            const rawDy = e.clientY - this.lastY;
            const dx = Math.max(-35, Math.min(35, rawDx));
            const dy = Math.max(-35, Math.min(35, rawDy));
            this.theta -= dx * 0.0024;
            this.pitch = Math.max(-0.9, Math.min(0.9, this.pitch + dy * 0.0022));
            this.lastX = e.clientX;
            this.lastY = e.clientY;
        };
        this.onPointerCancel = () => { this.dragging = false; this.dragPointerId = null; };
        this.onBlur = () => { this.dragging = false; this.dragPointerId = null; this.keys = {}; this.ads = false; this.crosshair?.classList.remove('ads'); };
        this.onContext = e => e.preventDefault();
        this.onWheel = e => {
            if (this.state === 'outside') {
                this.distance = Math.max(this.config.radius * 1.35,
                    Math.min(this.config.radius * 6, this.distance + e.deltaY * 0.06));
            } else if (this.state === 'surface') {
                this.baseFov = Math.max(55, Math.min(85, this.baseFov + e.deltaY * 0.01));
            }
            e.preventDefault();
        };
        this.onKeyDown = e => {
            this.keys[e.code] = true;
            if (e.code === 'Escape') {
                if (this.locked) { document.exitPointerLock?.(); return; }
                if (this.infoPanel?.classList.contains('visible')) { this.closeInfo(); try{const _pl=this.renderer.domElement.requestPointerLock?.(); if(_pl&&_pl.catch) _pl.catch(()=>{});}catch(e){} return; }
            }
            if (e.code === 'KeyE' || e.code === 'Enter') {
                if (this.state === 'outside') this.startDive();
                else if (this.state === 'surface') this.interactNearestBeacon();
            }
            if (e.code === 'KeyX' && this.state === 'surface') { document.exitPointerLock?.(); this.startOrbit(); }
            if (e.code === 'Space' && this.state === 'surface' && this.jumpOffset <= 0.01) {
                this.jumpVel = 5.5;
            }
            if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && this.state === 'surface') {
                const st = this.getPlayerStats?.();
                if (st?.dash && this.dashCd <= 0 && this.dashTime <= 0 && this.stamina >= 20) { this.dashTime = 0.22; this.dashCd = 1.2; this.stamina = Math.max(0, this.stamina-20); this.addShake(0.1,0.1); }
            }
            if (e.code === 'KeyQ' && this.state === 'surface') this.useAbility();
        };
        this.onKeyUp = e => { this.keys[e.code] = false; };

        document.addEventListener('pointerlockchange', this.onLockChange);
        canvas.addEventListener('pointerdown', this.onDown);
        window.addEventListener('pointerup', this.onUp);
        window.addEventListener('pointermove', this.onMove);
        window.addEventListener('pointercancel', this.onPointerCancel);
        window.addEventListener('blur', this.onBlur);
        canvas.addEventListener('wheel', this.onWheel, { passive: false });
        canvas.addEventListener('contextmenu', this.onContext);
        window.addEventListener('keydown', this.onKeyDown);
        window.addEventListener('keyup', this.onKeyUp);
    }

    onClick(event) {
        if (this.state === 'surface') {
            if (this.infoPanel?.classList.contains('visible')) return;
            this.shoot();
            return;
        }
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
        try{const _pl=this.renderer.domElement.requestPointerLock?.(); if(_pl&&_pl.catch) _pl.catch(()=>{});}catch(e){}
        this.state = 'diving-in';
        this.transition = 0;
        this.setGlobalNodes(false);
        this.actionButton?.classList.remove('visible');
        this.setHudText('ATERRIZANDO EN LA SUPERFICIE...');
        const N = window.NEXUS;
        N?.audio?.playTone({ frequency: 110, type: 'sine', duration: 0.9, gain: 0.14 });
    }

    startOrbit() {
        if (this.state !== 'surface') return;
        document.exitPointerLock?.();
        this.closeInfo();
        this.state = 'diving-out';
        this.transition = 0;
        this.setGlobalNodes(true);
        this.setHudText(this.config.returnText || 'REGRESANDO...');
        const N = window.NEXUS;
        N?.audio?.playTone({ frequency: 330, type: 'sine', duration: 0.5, gain: 0.12 });
    }

    // Alias compatibilidad
    startSurface() { this.startOrbit(); }

    setGlobalNodes(active) {
        const N = window.NEXUS;
        if (N?.portal) N.portal.setActive(active);
        if (N?.interactions?.group) N.interactions.group.visible = active;
        if (N?.interactions?.prompt && !active) N.interactions.prompt.classList.remove('visible');
    }

    swapToSurface() {
        this.surfaceGroup.visible = true;
        this.outside.visible = true; // mantener planeta y estrellas como entorno
        this.scene.background = new THREE.Color(this.config.palette.background || '#02030a');
        this.scene.fog = new THREE.FogExp2(new THREE.Color(this.config.palette.background || '#02030a').getHex(), 0.009);
        if (!this.surfaceLight) {
            this.surfaceLight = new THREE.DirectionalLight(0xffffff, 1.15);
            this.surfaceLight.position.set(30, 60, 20);
            this.surfaceGroup.add(this.surfaceLight);
            this.surfaceFill = new THREE.HemisphereLight(0x88aaff, 0x223311, 0.55);
            this.surfaceGroup.add(this.surfaceFill);
        }

        const spawnNormal = this.infoNodes.length
            ? this.infoNodes[0].position.clone().normalize()
            : new THREE.Vector3(0, 1, 0);
        this.placePlayerOnSurface(spawnNormal);
        if (this.playerShadow) this.playerShadow.visible = false;
        if (this.player) this.player.visible = false;

        this.state = 'surface';
        this.closeInfo();
        this.baseFov = 68; this.camera.fov = 68; this.camera.updateProjectionMatrix();
        document.body.classList.add('nexus-immersive');
        try{const _pl=this.renderer.domElement.requestPointerLock?.(); if(_pl&&_pl.catch) _pl.catch(()=>{});}catch(e){}
        this.crosshair?.classList.toggle('visible', !!this.locked);
        this.pauseEl?.classList.toggle('visible', !this.locked);
        this.compassEl?.classList.toggle('visible', !!this.locked);
        if (this.tutorialEl) { this.tutorialEl.classList.add('visible'); this.trackTimeout(()=>this.tutorialEl?.classList.remove('visible'), 5000); }
        this.playerHud?.classList.add('visible');
        this.minimap?.classList.add('visible');
        if (this.hud) this.hud.style.display = 'none';
        this.actionButton?.classList.remove('visible');
        this.applyPlayerStats();
        this.buildWeapon();
        if (this.weaponMesh) this.weaponMesh.visible = true;
        this.startCinematic('intro');
        this.updateBossHud();
        this.setHudText(`${this.config.surfaceText || 'CAMINA POR LA SUPERFICIE'} · <b>WASD</b> mover · <b>Mouse</b> mirar · <b>Click</b> disparar · <b>Q</b> habilidad · <b>E</b> dato · <b>X</b> órbita · <b>ESC</b> mouse`);
    }

    // Alias compatibilidad
    swapToInside() { this.swapToSurface(); }

    placePlayerOnSurface(normal) {
        this.surfaceR = this.config.radius;
        this.playerPos.copy(normal).multiplyScalar(this.surfaceR);
        this.jumpVel = 0;
        this.jumpOffset = 0;

        const up = normal.clone().normalize();
        let forward = new THREE.Vector3(0, 0, 1).sub(up.clone().multiplyScalar(up.z));
        if (forward.lengthSq() < 0.001) forward.set(1, 0, 0).sub(up.clone().multiplyScalar(up.x));
        forward.normalize();
        const right = new THREE.Vector3().crossVectors(forward, up).normalize();
        const m = new THREE.Matrix4().makeBasis(right, up, forward.clone().negate());
        this.playerQuat.setFromRotationMatrix(m);
        this.player.quaternion.copy(this.playerQuat);
        this.player.position.copy(this.playerPos.clone().normalize().multiplyScalar(this.surfaceR + 0.05));
        this.tangentForward.copy(forward);
        this.camYaw = 0;
        this.camPitch = 0.35;
        this.camDist = Math.max(5, this.config.radius * 0.35);
    }

    applyOrbitCamera() {
        this.distance = Math.max(this.config.radius * 1.35, Math.min(this.config.radius * 6, this.distance));
        this.camera.up.set(0, 1, 0);
        this.camera.position.set(
            Math.sin(this.theta) * Math.cos(this.pitch) * this.distance,
            Math.sin(this.pitch) * this.distance + this.config.radius * 0.25,
            Math.cos(this.theta) * Math.cos(this.pitch) * this.distance
        );
        this.camera.lookAt(0, 0, 0);
    }

    swapToOutside() {
        this.surfaceGroup.visible = false;
        this.outside.visible = true;
        if (this.playerShadow) this.playerShadow.visible = false;
        this.crosshair?.classList.remove('visible');
        this.bossHud?.classList.remove('visible');
        this.playerHud?.classList.remove('visible');
        this.minimap?.classList.remove('visible');
        this.pauseEl?.classList.remove('visible');
        this.compassEl?.classList.remove('visible');
        this.tutorialEl?.classList.remove('visible');
        if (this.weaponMesh) this.weaponMesh.visible = false;
        this.scene.background = new THREE.Color(this.config.palette.background || '#02030a');
        this.scene.fog = null;
        this.distance = Math.max(this.config.radius * 2.8, this.distance);
        this.camera.fov = 65; this.camera.updateProjectionMatrix();
        this.applyOrbitCamera();
        this.state = 'outside';
        document.body.classList.remove('nexus-immersive');
        if (this.hud) this.hud.style.display = '';
        this.setHudText(this.config.outsideText || 'CLIC O [E] PARA ENTRAR');
    }

    interactNearestBeacon() {
        const near = this.getNearestBeacon(3.5);
        if (near) this.showFact(near.userData.index);
    }

    getNearestBeacon(maxDist) {
        let best = null;
        let bestDist = maxDist;
        const p = this.player.position;
        this.infoNodes.forEach(node => {
            const d = p.distanceTo(node.position);
            if (d < bestDist) { bestDist = d; best = node; }
        });
        return best;
    }

    showNextFact() {
        if (!this.infoNodes.length) return;
        this.activeFact = (this.activeFact + 1) % this.infoNodes.length;
        this.showFact(this.activeFact);
    }

    showFact(index) {
        const node = this.infoNodes[index];
        if (!node) return;
        this.activeFact = index;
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
        document.exitPointerLock?.();
        this.infoPanel?.classList.add('visible');
        const N = window.NEXUS;
        N?.audio?.playTone({ frequency: 480 + index * 80, type: 'triangle', duration: 0.2, gain: 0.09 });
        if (!this.readFacts.has(index)) {
            this.readFacts.add(index);
            N?.profile?.recordEvent('planet-fact', { planet: this.folder, fact: index });
            N?.missions?.registerAction(this.worldId, 1);
        }
        this.healPlayer(20);
    }

    closeInfo() { this.infoPanel?.classList.remove('visible'); }

    // ─── PLAYER / COMBAT HELPERS ────────────────────────────────────
    getPlayerStats() {
        const N = window.NEXUS;
        return N?.profile?.getPlayerStats?.() || { maxHp:100, damage:1, fireRate:1, speedMult:1, dash:false, shieldMax:0, shieldRegen:0, critChance:0, weaponId:'blaster-mk1', skinId:'suit-basic' };
    }
    applyPlayerStats() {
        const s = this.getPlayerStats();
        this.playerMaxHP = s.maxHp;
        this.playerHP = Math.min(this.playerHP || s.maxHp, s.maxHp);
        this.playerShieldMax = s.shieldMax;
        this.playerShield = Math.min(this.playerShield || 0, s.shieldMax);
        this.playerSpeedMult = s.speedMult;
        this.playerDamage = s.damage;
        this.playerCrit = s.critChance;
        this.playerDash = s.dash;
        this.playerShieldRegen = s.shieldRegen;
        this.updatePlayerHud();
    }
    addShake(str=0.4, time=0.25) { this.shakeStrength = Math.max(this.shakeStrength, str); this.shakeTime = Math.max(this.shakeTime, time); }
    spawnDamageNumber(pos, text, color='#ffdd66') {
        if (this.damageNumbers.length > 12) { const old = this.damageNumbers.shift(); old?.el?.remove(); }
        const el = document.createElement('div');
        el.className = 'nexus-dmg-num';
        el.textContent = text;
        el.style.color = color;
        document.body.appendChild(el);
        this.damageNumbers.push({ el, pos: pos.clone(), life: 0.9 });
    }
    updateDamageNumbers(delta) {
        for (let i=this.damageNumbers.length-1;i>=0;i--) {
            const d = this.damageNumbers[i]; d.life -= delta;
            const p = d.pos.clone(); p.y += (0.9-d.life)*1.8;
            p.project(this.camera);
            const x = (p.x*0.5+0.5)*window.innerWidth;
            const y = (-p.y*0.5+0.5)*window.innerHeight;
            d.el.style.transform = `translate(${x}px,${y}px)`;
            d.el.style.opacity = String(Math.max(0, d.life/0.9));
            if (d.life<=0 || p.z>1) { d.el.remove(); this.damageNumbers.splice(i,1); }
        }
    }
    showHitMarker() { this.hitMarker = 0.15; const el=document.getElementById('nexus-hitmarker'); if(el){ el.style.opacity='1'; } }
    updateHitMarker(delta) { if(this.hitMarker>0){ this.hitMarker-=delta; if(this.hitMarker<=0){ const el=document.getElementById('nexus-hitmarker'); if(el) el.style.opacity='0'; } } }
    damagePlayer(amount, sourcePos=null) {
        if (this.invuln > 0 || this.state !== 'surface' || this.cinematic) return;
        let dmg = amount;
        if (this.playerShield > 0) { const s = Math.min(this.playerShield, dmg); this.playerShield -= s; dmg -= s; }
        this.playerHP = Math.max(0, this.playerHP - dmg);
        this.invuln = 0.6;
        this.addShake(0.35, 0.25);
        const N = window.NEXUS; N?.audio?.playTone({ frequency: 110, type:'sawtooth', duration:0.18, gain:0.09 });
        N?.postProcessing?.setDamage?.(0.85);
        this.updatePlayerHud();
        if (this.playerHP <= 0) this.onPlayerDeath();
    }
    onPlayerDeath() {
        const N = window.NEXUS;
        N?.profile && (N.profile.state.stats.deaths = (N.profile.state.stats.deaths||0)+1);
        N?.profile?.save?.();
        this.addShake(0.7,0.5);
        const hardcore = N?.engine?.gameMode === 'hardcore';
        this.setHudText(hardcore ? '<b>HARDCORE: HAS CAÍDO.</b> Volviendo a órbita...' : '<b>HAS CAÍDO.</b> Reapareciendo...');
        this.trackTimeout(() => {
            if (hardcore) { this.startOrbit(); return; }
            if (this.state !== 'surface') return;
            const spawnNormal = this.infoNodes.length ? this.infoNodes[0].position.clone().normalize() : new THREE.Vector3(0,1,0);
            this.placePlayerOnSurface(spawnNormal);
            this.playerHP = this.playerMaxHP;
            this.playerShield = this.playerShieldMax;
            this.invuln = 1.5;
            this.updatePlayerHud();
        }, 1200);
    }
    healPlayer(amount) {
        this.playerHP = Math.min(this.playerMaxHP, this.playerHP + amount);
        this.playerShield = Math.min(this.playerShieldMax, this.playerShield + amount*0.5);
        this.updatePlayerHud();
    }
    updatePlayerHud() {
        const hp = document.getElementById('player-hp-fill');
        const sh = document.getElementById('player-sh-fill');
        const st = document.getElementById('player-st-fill');
        const txt = document.getElementById('player-hp-text');
        const obj = document.getElementById('player-obj-text');
        if (hp) hp.style.width = `${(this.playerHP/Math.max(1,this.playerMaxHP))*100}%`;
        if (sh) sh.style.width = `${this.playerShieldMax>0 ? (this.playerShield/this.playerShieldMax)*100 : 0}%`;
        if (st) st.style.width = `${(this.stamina/Math.max(1,this.staminaMax))*100}%`;
        if (txt) txt.textContent = `HP ${Math.ceil(this.playerHP)}/${this.playerMaxHP}${this.playerShieldMax>0?` · SH ${Math.ceil(this.playerShield)}`:''} · STA ${Math.ceil(this.stamina)}`;
        if (obj) obj.textContent = this.objectiveText || (this.bossDefeated ? 'Objetivo: explora y lee balizas' : 'Objetivo: derrota al boss');
    }

    startCinematic(type) {
        if (this.cinematic) return;
        const cap = document.getElementById('nexus-cine-cap');
        if (cap) {
            if (type === 'intro') cap.innerHTML = `<div style="font-size:.8rem;color:#00f3ff;margin-bottom:8px">MISIÓN</div><div>${this.config.name || 'MISIÓN'}</div>`;
            else cap.innerHTML = `<div style="font-size:2rem;color:#ffd36b;margin-bottom:10px;text-shadow:0 0 30px #ff6600">VICTORIA</div><div>💥 ${this.config.boss?.name || 'BOSS'} DERROTADO 💥</div><div style="font-size:.75rem;color:#9ad7ff;margin-top:8px">Siguiente nivel cargando...</div>`;
        }
        this.cineEl?.classList.add('visible');
        this.cinematic = { type, time: 0, duration: type === 'intro' ? 2.2 : 3.8 };
    }
    updateCinematic(delta) {
        if (!this.cinematic) return false;
        const c = this.cinematic; c.time += delta;
        const t = Math.min(1, c.time / c.duration);
        if (c.type === 'intro') {
            const up = this.playerPos.clone().normalize();
            const base = this.getTangentBasis(up);
            const yawQ = new THREE.Quaternion().setFromAxisAngle(up, this.camYaw);
            const forward = base.forward.clone().applyQuaternion(yawQ).normalize();
            const camForward = forward.clone().multiplyScalar(Math.cos(this.camPitch)).add(up.clone().multiplyScalar(Math.sin(this.camPitch))).normalize();
            const from = up.clone().multiplyScalar(this.surfaceR + 24).add(forward.clone().multiplyScalar(-10)).add(base.right.clone().multiplyScalar(8));
            const to = this.player.position.clone().add(up.clone().multiplyScalar(1.65));
            const k = t*t*(3-2*t);
            this.camera.position.lerpVectors(from, to, k);
            this.camera.up.copy(up);
            const look = to.clone().add(camForward.clone().multiplyScalar(10)).add(up.clone().multiplyScalar(2.5*(1-k)));
            this.camera.lookAt(look);
            this.camera.fov = 78 - k*10; this.camera.updateProjectionMatrix();
        } else if (c.type === 'outro') {
            const target = this.boss ? this.boss.position.clone() : this.player.position.clone();
            const up = target.clone().normalize();
            const ang = t * Math.PI * 1.8;
            const r = 20 - t*5;
            const camPos = target.clone().add(new THREE.Vector3(Math.cos(ang)*r, 8 + Math.sin(t*Math.PI)*8, Math.sin(ang)*r));
            this.camera.position.lerp(camPos, 0.1);
            this.camera.up.lerp(up, 0.08);
            this.camera.lookAt(target.clone().add(new THREE.Vector3(0,4,0)));
            this.camera.fov = 58 + Math.sin(t*Math.PI)*14; this.camera.updateProjectionMatrix();
            if (this.flashEl) this.flashEl.style.opacity = t < 0.06 ? String(1-t*12) : '0';
        }
        if (c.time >= c.duration) {
            const type = c.type;
            this.cinematic = null; this.cineEl?.classList.remove('visible');
            if (this.flashEl) this.flashEl.style.opacity = '0';
            this.camera.fov = this.baseFov || 68; this.camera.updateProjectionMatrix();
            if (type === 'outro' && this.bossDefeated) this.advanceToNextWorld();
        }
        return true;
    }

    // ─── BOSS / COMBATE ─────────────────────────────────────────────
    buildBoss(palette) {
        const cfg = this.config.boss;
        if (!cfg) return;
        this.bossDefeated = false;
        this.weakPoints = [];
        this.beams = [];

        const group = new THREE.Group();
        group.name = 'boss-' + cfg.creature;
        const accent = new THREE.Color(cfg.color || palette.secondary);
        const dark = new THREE.Color(palette.surface).multiplyScalar(0.35);
        const matBody = new THREE.MeshStandardMaterial({ color: dark, emissive: accent, emissiveIntensity: 0.25, metalness: 0.55, roughness: 0.35 });
        const matGlow = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 1.2, metalness: 0.3, roughness: 0.2 });

        const add = (geo, mat, x, y, z, sx=1, sy=1, sz=1, rx=0, ry=0, rz=0) => {
            const m = new THREE.Mesh(geo, mat);
            m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.rotation.set(rx,ry,rz);
            group.add(m); this.disposables.push(geo, mat); return m;
        };

        const type = cfg.creature;
        const matDark = new THREE.MeshStandardMaterial({ color: dark.clone().multiplyScalar(0.9), emissive: accent, emissiveIntensity: 0.18, metalness: 0.7, roughness: 0.28 });
        const matEye = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: accent, emissiveIntensity: 2.8, metalness: 0.1, roughness: 0.1 });
        const matTooth = new THREE.MeshStandardMaterial({ color: 0xf2efe8, emissive: accent, emissiveIntensity: 0.08, metalness: 0.1, roughness: 0.4 });
        const addEye = (x,y,z,s=0.28) => { add(new THREE.SphereGeometry(s,12,12), matEye, x,y,z); add(new THREE.SphereGeometry(s*0.45,10,10), new THREE.MeshBasicMaterial({color:0x111111}), x,y,z+s*0.7); };
        const addSpikes = (count, radius, y, len=1.2, tilt=0.4) => { for(let i=0;i<count;i++){ const a=(i/count)*Math.PI*2; add(new THREE.ConeGeometry(0.22,len,6), matGlow, Math.cos(a)*radius,y,Math.sin(a)*radius,1,1,1,tilt,0,a); } };

        if (type === 'talos') {
            add(new THREE.CylinderGeometry(2.6,3.2,7.5,14), matBody, 0,5.8,0);
            add(new THREE.SphereGeometry(2.0,20,20), matDark, 0,10.8,0);
            add(new THREE.BoxGeometry(4.8,1.6,3.2), matDark, 0,8.8,0);
            add(new THREE.CylinderGeometry(0.9,1.2,5.2,12), matBody, -3.5,6.8,0,1,1,1,0,0,0.25);
            add(new THREE.CylinderGeometry(0.9,1.2,5.2,12), matBody, 3.5,6.8,0,1,1,1,0,0,-0.25);
            add(new THREE.SphereGeometry(1.1,14,14), matDark, -3.8,3.8,0.5); add(new THREE.SphereGeometry(1.1,14,14), matDark, 3.8,3.8,0.5);
            add(new THREE.CylinderGeometry(1.2,1.5,5.2,12), matBody, -1.3,2.1,0); add(new THREE.CylinderGeometry(1.2,1.5,5.2,12), matBody, 1.3,2.1,0);
            add(new THREE.BoxGeometry(2.4,0.5,2.4), matDark, -1.3,-0.4,0.4); add(new THREE.BoxGeometry(2.4,0.5,2.4), matDark, 1.3,-0.4,0.4);
            add(new THREE.BoxGeometry(2.6,0.5,1.2), matGlow, 0,10.9,1.7);
            addEye(-0.7,11.2,1.8,0.22); addEye(0.7,11.2,1.8,0.22);
            addSpikes(10,2.8,8.8,1.0,0.2);
        } else if (type === 'kraken') {
            add(new THREE.SphereGeometry(3.6,24,20), matBody, 0,7.2,0,1,0.85,1);
            add(new THREE.SphereGeometry(2.8,20,16), matDark, 0,7.8,0.4,1,0.7,1);
            for (let i=0;i<8;i++){
                const a=(i/8)*Math.PI*2; const r=2.4;
                for(let s=0;s<4;s++){ const seg=add(new THREE.SphereGeometry(0.55-s*0.08,10,10), matBody, Math.cos(a)*(r+s*0.7), 5.2-s*1.5, Math.sin(a)*(r+s*0.7)); seg.scale.y=1.4; }
                const tip=add(new THREE.ConeGeometry(0.28,1.6,8), matGlow, Math.cos(a)*(r+3.2), -1.2, Math.sin(a)*(r+3.2),1,1,1,Math.PI,0,0);
            }
            addEye(-1.2,8.6,2.6,0.45); addEye(1.2,8.6,2.6,0.45);
            for(let i=0;i<6;i++) add(new THREE.ConeGeometry(0.12,0.8,5), matTooth, -0.8+i*0.32,6.2,3.1,1,1,1,Math.PI,0,0);
        } else if (type === 'megalodon') {
            add(new THREE.SphereGeometry(3.0,28,20), matBody, 0,6.2,0,1.9,0.85,1.1);
            add(new THREE.SphereGeometry(2.6,24,16), matDark, 0,5.7,0.2,1.7,0.65,1.0);
            add(new THREE.ConeGeometry(2.4,5.8,12), matBody, 0,6.1,5.8,1,1,1,Math.PI/2,0,0);
            add(new THREE.ConeGeometry(1.8,4.5,12), matBody, 0,6.1,-5.8,1,1,1,-Math.PI/2,0,0);
            add(new THREE.BoxGeometry(0.35,3.2,2.4), matGlow, 0,8.8, -0.5,1,1,1,-0.15,0,0);
            add(new THREE.BoxGeometry(4.2,0.35,2.2), matBody, -3.6,6,-0.4,1,1,1,0,0,0.35);
            add(new THREE.BoxGeometry(4.2,0.35,2.2), matBody, 3.6,6,-0.4,1,1,1,0,0,-0.35);
            add(new THREE.BoxGeometry(3.2,0.3,1.8), matBody, 0,5.2,-7.8,1,1,1,0.3,0,0);
            addEye(-1.4,7.1,3.2,0.3); addEye(1.4,7.1,3.2,0.3);
            for(let i=0;i<8;i++) add(new THREE.ConeGeometry(0.12,0.7,5), matTooth, -1.1+i*0.32,5.4,4.9,1,1,1,Math.PI,0,0);
            add(new THREE.TorusGeometry(1.6,0.12,8,24), matGlow, 0,5.5,4.2,Math.PI/2,0,0);
        } else if (type === 'cerberus') {
            add(new THREE.SphereGeometry(3.1,24,20), matBody, 0,4.8,0,1.5,0.9,1.3);
            add(new THREE.SphereGeometry(2.4,20,16), matDark, 0,3.8,0.4,1.4,0.7,1.2);
            for (let i=-1;i<=1;i++) {
                const nx=i*1.9;
                add(new THREE.CylinderGeometry(0.7,1.0,3.0,12), matBody, nx,6.8,1.8,1,1,1,0.35,0,0);
                add(new THREE.SphereGeometry(1.25,16,16), matBody, nx*1.15,8.9,3.0);
                add(new THREE.ConeGeometry(0.45,1.2,8), matBody, nx*1.15,8.5,4.0,1,1,1,Math.PI/2,0,0);
                addEye(nx*1.15-0.35,9.2,3.9,0.18); addEye(nx*1.15+0.35,9.2,3.9,0.18);
                for(let t=0;t<4;t++) add(new THREE.ConeGeometry(0.08,0.45,4), matTooth, nx*1.15-0.3+t*0.2,8.35,4.5,1,1,1,Math.PI,0,0);
                add(new THREE.ConeGeometry(0.25,0.9,6), matGlow, nx*1.15,10.1,2.8,1,1,1,-0.3,0,0);
            }
            add(new THREE.CylinderGeometry(0.55,0.85,3.8,12), matBody, -1.9,2.0,-1.3); add(new THREE.CylinderGeometry(0.55,0.85,3.8,12), matBody, 1.9,2.0,-1.3);
            add(new THREE.CylinderGeometry(0.55,0.85,3.8,12), matBody, -1.9,2.0,1.3); add(new THREE.CylinderGeometry(0.55,0.85,3.8,12), matBody, 1.9,2.0,1.3);
            add(new THREE.CylinderGeometry(0.25,0.15,4.5,8), matBody, 0,4.2,-3.2,1,1,1,0.8,0,0);
        } else if (type === 'typhon') {
            add(new THREE.CylinderGeometry(2.8,3.6,8.5,14), matBody, 0,6.2,0);
            add(new THREE.TorusGeometry(3.2,0.5,10,24), matDark, 0,4.8,0,Math.PI/2,0,0);
            for (let i=0;i<5;i++){ const a=(i/5)*Math.PI*2; const r=1.6; add(new THREE.CylinderGeometry(0.45,0.35,3.2,10), matBody, Math.cos(a)*r,11.0,Math.sin(a)*r,1,1,1,0.25*Math.sin(a),0,0.25*Math.cos(a)); add(new THREE.SphereGeometry(1.0,14,14), matBody, Math.cos(a)*r*1.1,12.8,Math.sin(a)*r*1.1); addEye(Math.cos(a)*r*1.1-0.2,13.1,Math.sin(a)*r*1.1+0.8,0.16); addEye(Math.cos(a)*r*1.1+0.2,13.1,Math.sin(a)*r*1.1+0.8,0.16); }
            for (let i=0;i<6;i++){ const a=(i/6)*Math.PI*2; const arm=add(new THREE.CylinderGeometry(0.35,0.18,6.5,8), matBody, Math.cos(a)*2.8,6.2,Math.sin(a)*2.8); arm.rotation.z=Math.cos(a)*0.85; arm.rotation.x=Math.sin(a)*0.85; add(new THREE.SphereGeometry(0.45,10,10), matGlow, Math.cos(a)*5.2,4.2,Math.sin(a)*5.2); }
            add(new THREE.TorusGeometry(5.2,0.22,10,40), matGlow, 0,8.5,0,Math.PI/2,0,0);
        } else if (type === 'cronos') {
            add(new THREE.CylinderGeometry(2.8,3.4,9,14), matBody, 0,6.2,0);
            add(new THREE.BoxGeometry(6.5,2.2,4.2), matDark, 0,9.2,0);
            add(new THREE.SphereGeometry(2.1,20,20), matBody, 0,11.8,0);
            add(new THREE.CylinderGeometry(1.0,1.3,5.5,12), matBody, -3.8,7.2,0,1,1,1,0,0,0.22); add(new THREE.CylinderGeometry(1.0,1.3,5.5,12), matBody, 3.8,7.2,0,1,1,1,0,0,-0.22);
            add(new THREE.BoxGeometry(1.8,1.8,1.8), matDark, -4.2,4.1,0.5); add(new THREE.BoxGeometry(1.8,1.8,1.8), matDark, 4.2,4.1,0.5);
            add(new THREE.CylinderGeometry(1.3,1.6,5.5,12), matBody, -1.4,2.2,0); add(new THREE.CylinderGeometry(1.3,1.6,5.5,12), matBody, 1.4,2.2,0);
            addEye(-0.65,12.1,1.8,0.22); addEye(0.65,12.1,1.8,0.22);
            add(new THREE.BoxGeometry(3.2,0.35,0.6), matGlow, 0,11.6,1.9);
            add(new THREE.TorusGeometry(6.2,0.32,12,48), matGlow, 0,5.2,0,Math.PI/2,0,0);
            add(new THREE.TorusGeometry(7.8,0.24,12,48), matGlow, 0,3.8,0,Math.PI/2.15,0,0);
            add(new THREE.ConeGeometry(0.9,3.0,8), matGlow, 0,14.5,0);
        } else if (type === 'ymir') {
            add(new THREE.CylinderGeometry(3.4,4.0,9.5,14), matBody, 0,6.8,0);
            add(new THREE.SphereGeometry(2.5,20,20), matDark, 0,13.0,0);
            add(new THREE.BoxGeometry(5.5,2.0,3.8), matDark, 0,10.5,0);
            add(new THREE.CylinderGeometry(1.2,1.6,5.8,12), matBody, -4.2,7.8,0,1,1,1,0,0,0.15);
            add(new THREE.CylinderGeometry(1.2,1.6,5.8,12), matBody, 4.2,7.8,0,1,1,1,0,0,-0.15);
            add(new THREE.CylinderGeometry(1.5,2.0,5.5,12), matBody, -1.6,2.4,0); add(new THREE.CylinderGeometry(1.5,2.0,5.5,12), matBody, 1.6,2.4,0);
            add(new THREE.BoxGeometry(2.8,0.9,2.8), matDark, -1.6,-0.3,0.3); add(new THREE.BoxGeometry(2.8,0.9,2.8), matDark, 1.6,-0.3,0.3);
            addEye(-0.8,13.3,2.1,0.28); addEye(0.8,13.3,2.1,0.28);
            add(new THREE.ConeGeometry(0.8,2.8,6), matGlow, -1.3,15.0,0.8,1,1,1,0.25,0,0.25);
            add(new THREE.ConeGeometry(0.8,2.8,6), matGlow, 1.3,15.0,0.8,1,1,1,0.25,0,-0.25);
            add(new THREE.BoxGeometry(2.8,0.8,1.4), matGlow, 0,12.4,2.2);
            addSpikes(8,3.2,9.5,1.4,0.15);
        } else { // leviathan
            for (let i=0;i<9;i++) {
                const s = 2.8 - i*0.22;
                const seg = add(new THREE.SphereGeometry(s,18,14), matBody, 0, 4.2 + i*1.25, -i*2.0, 1.45,0.82,1.25);
                if (i % 2 === 0) add(new THREE.ConeGeometry(0.35,1.2,6), matGlow, 0, 4.2+i*1.25+s*0.9, -i*2.0,1,1,1,-0.2,0,0);
            }
            add(new THREE.SphereGeometry(3.0,22,18), matBody, 0,5.8,3.8,1.55,0.82,1.35);
            add(new THREE.SphereGeometry(2.4,18,14), matDark, 0,5.2,4.2,1.4,0.7,1.2);
            addEye(-1.2,7.1,5.4,0.32); addEye(1.2,7.1,5.4,0.32);
            for(let i=0;i<8;i++) add(new THREE.ConeGeometry(0.12,0.75,5), matTooth, -1.0+i*0.28,5.2,5.6,1,1,1,Math.PI,0,0);
            add(new THREE.BoxGeometry(7.5,0.25,2.6), matGlow, 0,6.8,-2.2,1,1,1,0.2,0,0);
            add(new THREE.BoxGeometry(5.2,0.25,2.0), matGlow, 0,7.8,-6.5,1,1,1,0.15,0,0);
        }

        // weak points (siempre 3)
        const wpPositions = this.getWeakPointPositions(type).slice(0, 3);
        while (wpPositions.length < 3) wpPositions.push({x:0,y:6+wpPositions.length*2,z:2});
        wpPositions.forEach((p, i) => {
            const wp = new THREE.Mesh(
                new THREE.SphereGeometry(1.05, 16, 16),
                new THREE.MeshStandardMaterial({ color: 0xff2244, emissive: 0xff3355, emissiveIntensity: 2.8, metalness: 0.2, roughness: 0.12 })
            );
            wp.position.set(p.x, p.y, p.z);
            wp.userData = { isWeakPoint: true, alive: true, index: i, hp: 1 };
            group.add(wp);
            const ring = new THREE.Mesh(new THREE.RingGeometry(1.2, 1.55, 24), new THREE.MeshBasicMaterial({ color: 0xff6677, transparent:true, opacity:0.8, side:THREE.DoubleSide, blending:THREE.AdditiveBlending, depthWrite:false }));
            ring.position.copy(wp.position);
            ring.userData.isWpRing = true;
            wp.userData.ring = ring;
            group.add(ring);
            this.weakPoints.push(wp);
            this.disposables.push(wp.geometry, wp.material, ring.geometry, ring.material);
        });

        const bossLight = new THREE.PointLight(accent, 2.2, 40);
        bossLight.position.set(0, 7, 0);
        group.add(bossLight);

        const auraGeo = new THREE.SphereGeometry(5.5, 24, 24);
        const auraMat = new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false });
        const aura = new THREE.Mesh(auraGeo, auraMat);
        aura.position.set(0, 6, 0);
        group.add(aura);
        this.disposables.push(auraGeo, auraMat);

        const scale = this.config.boss.scale || 3.5;
        group.scale.setScalar(scale);

        // place boss on opposite side of planet from spawn
        const normal = new THREE.Vector3(0.6, 0.5, 0.62).normalize();
        group.position.copy(normal).multiplyScalar(this.config.radius);
        group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
        group.visible = true;
        this.boss = group;
        this.bossParts = { type, accent };
        this.surfaceGroup.add(group);
    }

    getWeakPointPositions(type) {
        const map = {
            talos: [ {x:0,y:10.5,z:1.8}, {x:-3.2,y:6.5,z:1}, {x:1.2,y:2,z:1.2} ],
            kraken: [ {x:0,y:9.5,z:0}, {x:-2.5,y:6.5,z:2}, {x:2.5,y:5.5,z:-1.5} ],
            megalodon: [ {x:0,y:8.8,z:2.5}, {x:-2.8,y:6,z:0}, {x:0,y:5,z:-4.5} ],
            cerberus: [ {x:-2.2,y:8.8,z:3.2}, {x:2.2,y:8.8,z:3.2}, {x:0,y:4.5,z:2.2} ],
            typhon: [ {x:0,y:12,z:0}, {x:-2.5,y:6,z:2.5}, {x:2.5,y:6,z:-2.5} ],
            cronos: [ {x:0,y:11.5,z:2}, {x:-3.4,y:7,z:1.2}, {x:0,y:5,z:5.5} ],
            ymir: [ {x:0,y:12.5,z:2.2}, {x:-3.8,y:7.5,z:1.5}, {x:1.5,y:2.5,z:1.5} ],
            leviathan: [ {x:0,y:7.8,z:4.8}, {x:0,y:9,z:-2}, {x:0,y:6.5,z:-10} ]
        };
        // Siempre 3 puntos débiles visibles (cabeza/pecho/núcleo)
        return map[type] || [ {x:0,y:11.5,z:2.2}, {x:-3.0,y:7.2,z:1.8}, {x:2.4,y:3.2,z:1.2} ];
    }

    getNPCConfig() {
        const t = (this.config?.boss?.creature || '').toLowerCase();
        const name = (this.config?.name || '').toLowerCase();
        if (t.includes('megalodon') || name.includes('tierra') || name.includes('ocean')) return { type:'shark', name:'Tiburón hostil', color:0x66d9ff, count:5, speed:4.5, hp:2, dmg:10, scale:0.9 };
        if (t.includes('kraken')) return { type:'tentacle', name:'Cría del Kraken', color:0x88ffcc, count:5, speed:3.5, hp:2, dmg:8, scale:1.0 };
        if (t.includes('cerberus')) return { type:'wolf', name:'Sabueso infernal', color:0xff8844, count:6, speed:5.2, hp:2, dmg:10, scale:0.9 };
        if (t.includes('typhon')) return { type:'spirit', name:'Espíritu de tormenta', color:0xffdd66, count:5, speed:4.8, hp:2, dmg:8, scale:1.0 };
        if (t.includes('talos')) return { type:'drone', name:'Drone de bronce', color:0xffaa55, count:5, speed:4.0, hp:3, dmg:8, scale:0.9 };
        if (t.includes('cronos')) return { type:'shade', name:'Sombra temporal', color:0xcc88ff, count:5, speed:4.2, hp:2, dmg:9, scale:1.0 };
        if (t.includes('ymir')) return { type:'wolf', name:'Lobo de hielo', color:0xbbeeff, count:6, speed:5.0, hp:2, dmg:9, scale:0.9 };
        if (t.includes('leviathan')) return { type:'serpent', name:'Serpiente abisal', color:0x66ffcc, count:5, speed:4.6, hp:2, dmg:9, scale:0.95 };
        if (t.includes('zeus') || name.includes('olymp')) return { type:'spirit', name:'Esbirro del rayo', color:0xffee88, count:6, speed:5.2, hp:2, dmg:9, scale:0.9 };
        if (t.includes('ra') || name.includes('egypt')) return { type:'scarab', name:'Escarabajo solar', color:0xffcc44, count:6, speed:4.4, hp:2, dmg:8, scale:0.8 };
        if (t.includes('thor') || name.includes('asgard')) return { type:'wolf', name:'Draugr lobo', color:0x99ccff, count:6, speed:5.0, hp:2, dmg:9, scale:0.9 };
        if (t.includes('anubis') || name.includes('duat')) return { type:'shade', name:'Guerrero de Duat', color:0xffcc88, count:6, speed:4.6, hp:2, dmg:10, scale:0.9 };
        if (t.includes('amaterasu') || name.includes('fuji')) return { type:'spirit', name:'Yokai de fuego', color:0xff7744, count:6, speed:5.0, hp:2, dmg:9, scale:0.9 };
        if (t.includes('mars') || name.includes('rome')) return { type:'drone', name:'Legionario espectral', color:0xff6655, count:6, speed:4.8, hp:2, dmg:9, scale:0.9 };
        if (t.includes('poseidon') || name.includes('atlantis')) return { type:'shark', name:'Tiburón de Atlantis', color:0x55ddff, count:6, speed:5.0, hp:2, dmg:9, scale:0.9 };
        if (t.includes('quetzal') || name.includes('kukulkan')) return { type:'serpent', name:'Serpiente emplumada', color:0x88ff88, count:6, speed:5.0, hp:2, dmg:9, scale:0.9 };
        if (t.includes('hades') || name.includes('mictlan')) return { type:'shade', name:'Alma errante', color:0xff88aa, count:6, speed:4.5, hp:2, dmg:9, scale:0.9 };
        if (t.includes('fenrir') || name.includes('ragnarok')) return { type:'wolf', name:'Lobo de Ragnarok', color:0xff6666, count:7, speed:5.6, hp:2, dmg:10, scale:0.95 };
        return { type:'shade', name:'Minion hostil', color:0xff6666, count:5, speed:4.2, hp:2, dmg:8, scale:0.9 };
    }

    makeNPCMesh(cfg) {
        const g = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({ color: cfg.color, emissive: cfg.color, emissiveIntensity: 0.45, roughness:0.45, metalness:0.25 });
        const dark = new THREE.MeshStandardMaterial({ color: 0x222233, emissive: cfg.color, emissiveIntensity: 0.15, roughness:0.8 });
        const add = (geo,m,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{ const mesh=new THREE.Mesh(geo,m); mesh.position.set(x,y,z); mesh.scale.set(sx,sy,sz); mesh.rotation.set(rx,ry,rz); g.add(mesh); this.disposables.push(geo,m); return mesh; };
        if (cfg.type==='shark') {
            add(new THREE.SphereGeometry(0.7,10,8), mat, 0,0.5,0,1.8,0.8,1.0);
            add(new THREE.ConeGeometry(0.45,1.0,8), mat, 0,0.5,1.1,1,1,1,Math.PI/2,0,0);
            add(new THREE.ConeGeometry(0.25,0.8,6), mat, 0,1.0,-0.2,1,1,1,-0.3,0,0);
            add(new THREE.BoxGeometry(1.4,0.08,0.5), mat, 0,0.45,-0.2);
            add(new THREE.SphereGeometry(0.08,6,6), new THREE.MeshBasicMaterial({color:0xffffff}), 0.25,0.7,0.9);
            add(new THREE.SphereGeometry(0.08,6,6), new THREE.MeshBasicMaterial({color:0xffffff}), -0.25,0.7,0.9);
        } else if (cfg.type==='wolf') {
            add(new THREE.SphereGeometry(0.6,10,8), mat, 0,0.7,0,1.4,0.9,1.1);
            add(new THREE.SphereGeometry(0.35,10,8), mat, 0,1.0,0.7,1,0.9,1.2);
            add(new THREE.ConeGeometry(0.12,0.35,6), mat, 0.18,1.35,0.55); add(new THREE.ConeGeometry(0.12,0.35,6), mat, -0.18,1.35,0.55);
            add(new THREE.BoxGeometry(0.18,0.5,0.18), dark, 0.35,0.25,0.35); add(new THREE.BoxGeometry(0.18,0.5,0.18), dark, -0.35,0.25,0.35);
            add(new THREE.BoxGeometry(0.18,0.5,0.18), dark, 0.35,0.25,-0.35); add(new THREE.BoxGeometry(0.18,0.5,0.18), dark, -0.35,0.25,-0.35);
        } else if (cfg.type==='drone') {
            add(new THREE.SphereGeometry(0.55,10,10), mat, 0,0.9,0);
            add(new THREE.TorusGeometry(0.8,0.08,8,18), dark, 0,0.9,0,Math.PI/2,0,0);
            add(new THREE.CylinderGeometry(0.08,0.08,1.2,8), dark, 0,0.2,0);
            add(new THREE.SphereGeometry(0.12,8,8), new THREE.MeshBasicMaterial({color:0xff4444}), 0,0.9,0.55);
        } else if (cfg.type==='serpent') {
            for(let i=0;i<5;i++) add(new THREE.SphereGeometry(0.32-i*0.03,8,8), mat, 0,0.5+i*0.08,-i*0.35,1.2,0.8,1.2);
            add(new THREE.SphereGeometry(0.28,8,8), new THREE.MeshBasicMaterial({color:0xffffff}), 0.12,0.7,0.2);
            add(new THREE.SphereGeometry(0.28,8,8), new THREE.MeshBasicMaterial({color:0xffffff}), -0.12,0.7,0.2);
        } else if (cfg.type==='scarab') {
            add(new THREE.SphereGeometry(0.55,10,8), mat, 0,0.45,0,1.1,0.7,1.3);
            add(new THREE.SphereGeometry(0.28,8,8), dark, 0,0.55,0.7,1,0.8,1);
            for(let i=0;i<3;i++){ add(new THREE.BoxGeometry(0.7,0.05,0.08), dark, 0.55,0.25,0.3-i*0.3,1,1,1,0,0,-0.4); add(new THREE.BoxGeometry(0.7,0.05,0.08), dark, -0.55,0.25,0.3-i*0.3,1,1,1,0,0,0.4); }
        } else {
            add(new THREE.SphereGeometry(0.55,10,10), mat, 0,0.9,0,1,1.2,1);
            add(new THREE.ConeGeometry(0.55,1.2,10), mat, 0,0.1,0,1,1,1,Math.PI,0,0);
            add(new THREE.SphereGeometry(0.1,8,8), new THREE.MeshBasicMaterial({color:0xffffff}), 0.18,1.0,0.45);
            add(new THREE.SphereGeometry(0.1,8,8), new THREE.MeshBasicMaterial({color:0xffffff}), -0.18,1.0,0.45);
        }
        g.scale.setScalar(cfg.scale || 1);
        g.userData = { isNPC:true, hp:cfg.hp, maxHp:cfg.hp, speed:cfg.speed, dmg:cfg.dmg, name:cfg.name, alive:true, attackCd:0, bob:Math.random()*Math.PI*2 };
        return g;
    }

    buildNPCs(palette) {
        this.npcs.forEach(n=>{ try{ this.surfaceGroup.remove(n.mesh); }catch(e){} });
        this.npcs = [];
        const cfg = this.getNPCConfig();
        for (let i=0;i<cfg.count;i++) {
            const mesh = this.makeNPCMesh(cfg);
            const a = (i/cfg.count) * Math.PI * 2;
            const r = this.config.radius + 1.2;
            const dir = new THREE.Vector3(Math.cos(a)*0.8, 0.4 + (i%3)*0.2, Math.sin(a)*0.8).normalize();
            mesh.position.copy(dir.multiplyScalar(r));
            mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), mesh.position.clone().normalize());
            this.surfaceGroup.add(mesh);
            this.npcs.push({ mesh, cfg, spawnDir: mesh.position.clone().normalize(), deadTimer:0 });
        }
    }

    updateNPCs(delta, elapsed) {
        if (this.state !== 'surface' || !this.npcs?.length) return;
        const playerPos = this.player?.position;
        if (!playerPos) return;
        for (const npc of this.npcs) {
            const m = npc.mesh;
            if (!m.userData.alive) {
                npc.deadTimer -= delta;
                if (npc.deadTimer <= 0) {
                    m.userData.alive = true; m.userData.hp = m.userData.maxHp; m.visible = true;
                    const dir = npc.spawnDir.clone().applyAxisAngle(new THREE.Vector3(0,1,0), Math.random()*Math.PI*2).normalize();
                    m.position.copy(dir.multiplyScalar(this.config.radius + 1.2));
                }
                continue;
            }
            const up = m.position.clone().normalize();
            const toPlayer = playerPos.clone().sub(m.position);
            const dist = toPlayer.length();
            const tangentToPlayer = toPlayer.sub(up.clone().multiplyScalar(toPlayer.dot(up)));
            if (tangentToPlayer.lengthSq() > 0.0001 && dist < 28) {
                tangentToPlayer.normalize();
                const speed = npc.cfg.speed * (dist > 10 ? 1 : 1.15);
                m.position.addScaledVector(tangentToPlayer, speed * delta);
            } else {
                const tangent = new THREE.Vector3(-up.z, 0, up.x);
                if (tangent.lengthSq() < 0.001) tangent.set(1,0,0);
                tangent.normalize();
                m.position.addScaledVector(tangent, npc.cfg.speed * 0.25 * delta * (Math.sin(elapsed + m.userData.bob) > 0 ? 1 : -1));
            }
            m.position.normalize().multiplyScalar(this.config.radius + 0.9 + Math.sin(elapsed*3 + m.userData.bob)*0.15);
            const normal = m.position.clone().normalize();
            const lookTarget = playerPos.clone();
            const lookDir = lookTarget.sub(m.position); lookDir.sub(normal.clone().multiplyScalar(lookDir.dot(normal)));
            if (lookDir.lengthSq() > 0.001) {
                lookDir.normalize();
                const right = new THREE.Vector3().crossVectors(lookDir, normal).normalize();
                const mat = new THREE.Matrix4().makeBasis(right, normal, lookDir.clone().negate());
                m.quaternion.slerp(new THREE.Quaternion().setFromRotationMatrix(mat), 0.08);
            } else {
                m.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), normal), 0.05);
            }
            m.userData.attackCd = Math.max(0, (m.userData.attackCd||0) - delta);
            const d2 = m.position.distanceTo(playerPos);
            if (d2 < 2.2 && m.userData.attackCd <= 0) {
                this.damagePlayer(npc.cfg.dmg);
                m.userData.attackCd = 1.2;
                m.position.addScaledVector(playerPos.clone().sub(m.position).normalize(), -0.8).normalize().multiplyScalar(this.config.radius + 0.9);
                window.NEXUS?.audio?.playTone({ frequency: 120, type:'sawtooth', duration:0.08, gain:0.05 });
            }
        }
    }

    damageNPC(npcObj, amount=1) {
        const m = npcObj.mesh;
        if (!m.userData.alive) return false;
        m.userData.hp -= amount;
        this.spawnDamageNumber(m.position.clone().add(new THREE.Vector3(0,1.2,0)), `${amount}`, '#ffcc66');
        if (m.userData.hp <= 0) {
            m.userData.alive = false; m.visible = false; npcObj.deadTimer = 6 + Math.random()*4;
            this.score = (this.score||0) + 15;
            window.NEXUS?.profile?.addXp(5);
            window.NEXUS?.audio?.playTone({ frequency: 260, type:'square', duration:0.08, gain:0.04 });
            return true;
        }
        return false;
    }

    useAbility() {
        if (this.state !== 'surface' || this.cinematic || this.abilityCd > 0) return;
        this.abilityCd = this.abilityMaxCd;
        this.addShake(0.25, 0.2);
        const N = window.NEXUS;
        N?.audio?.playTone({ frequency: 90, type: 'sawtooth', duration: 0.25, gain: 0.08 });
        N?.audio?.playTone({ frequency: 420, type: 'triangle', duration: 0.2, gain: 0.05 });
        // onda que daña weakpoints cercanos y limpia proyectiles
        const origin = this.player.position.clone();
        this.spawnDamageNumber(origin.clone().add(new THREE.Vector3(0,2,0)), 'NOVA!', '#7fffe0');
        this.weakPoints.forEach(wp => {
            if (!wp.userData.alive) return;
            const d = wp.getWorldPosition(new THREE.Vector3()).distanceTo(origin);
            if (d < 35) this.hitWeakPoint(wp, 1, false);
        });
        (this.npcs||[]).forEach(npc => {
            if (!npc.mesh?.userData?.alive) return;
            if (npc.mesh.position.distanceTo(origin) < 18) this.damageNPC(npc, 2);
        });
        for (let i=this.bossProjectiles.length-1;i>=0;i--) {
            const p=this.bossProjectiles[i];
            if (p.mesh.position.distanceTo(origin) < 18) { this.scene.remove(p.mesh); this.bossProjectiles.splice(i,1); }
        }
    }

    shoot() {
        if (this.state !== 'surface' || this.cinematic) return;
        const now = performance.now() / 1000;
        const stats = this.getPlayerStats?.() || { damage:1, fireRate:1, critChance:0 };
        const cooldown = 0.22 * (stats.fireRate || 1);
        if (now - this.lastShot < cooldown) return;
        this.lastShot = now;
        this.muzzleFlash = 0.06;
        this.addShake(0.08, 0.08);
        this.crosshair?.classList.add('shoot');
        this.trackTimeout(()=>this.crosshair?.classList.remove('shoot'), 70);
        const N = window.NEXUS;
        N?.audio?.playTone({ frequency: 180, type: 'sawtooth', duration: 0.06, gain: 0.06 });
        N?.audio?.playTone({ frequency: 920, type: 'square', duration: 0.03, gain: 0.025 });

        const origin = this.camera.position.clone();
        const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion).normalize();
        this.createBeam(origin, dir);

        const ray = new THREE.Raycaster(origin, dir, 0, 220);
        if (!this.bossDefeated) {
            const hits = ray.intersectObjects(this.weakPoints.filter(w => w.userData.alive), false);
            if (hits.length) {
                const crit = Math.random() < (stats.critChance || 0);
                this.hitWeakPoint(hits[0].object, (stats.damage || 1) * (crit ? 2 : 1), crit);
                return;
            }
        }
        // NPCs
        const npcMeshes = [];
        for (const npc of (this.npcs||[])) { if (npc.mesh?.userData?.alive) npcMeshes.push(npc.mesh); }
        if (npcMeshes.length) {
            const hitsNpc = ray.intersectObjects(npcMeshes, true);
            if (hitsNpc.length) {
                let obj = hitsNpc[0].object;
                while (obj && !obj.userData?.isNPC && obj.parent) obj = obj.parent;
                const npc = (this.npcs||[]).find(n => n.mesh === obj);
                if (npc) this.damageNPC(npc, (stats.damage || 1));
            }
        }
    }

    createBeam(origin, dir) {
        if (this.beams.length > 80) return;
        const len = 70;
        const end = origin.clone().add(dir.clone().multiplyScalar(len));
        const mid = origin.clone().add(end).multiplyScalar(0.5);
        const geo = new THREE.CylinderGeometry(0.04, 0.04, len, 5, 1, true);
        const mat = new THREE.MeshBasicMaterial({ color: 0x88ffee, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
        const beam = new THREE.Mesh(geo, mat);
        beam.position.copy(mid);
        beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
        beam.userData.life = 0.08;
        this.scene.add(beam);
        this.beams.push(beam);
        this.disposables.push(geo, mat);
    }

    hitWeakPoint(wp, damage=1, crit=false) {
        if (!wp.userData.alive) return;
        wp.userData.hp = (wp.userData.hp ?? 1) - damage;
        this.showHitMarker();
        this.addShake(crit ? 0.22 : 0.12, 0.12);
        const worldPos = wp.getWorldPosition(new THREE.Vector3());
        this.spawnDamageNumber(worldPos, crit ? `CRIT ${damage}` : `${damage}`, crit ? '#ffee55' : '#ff8866');
        const N = window.NEXUS;
        N?.audio?.playTone({ frequency: crit?160:120, type: 'square', duration: 0.15, gain: 0.09 });
        N?.audio?.playTone({ frequency: crit?760:520, type: 'triangle', duration: 0.12, gain: 0.06 });
        if (N?.profile) { N.profile.state.stats.damageDealt = (N.profile.state.stats.damageDealt||0) + damage; }
        this.score = (this.score||0) + (crit ? 25 : 10);

        const pc = this.beams.length > 70 ? 4 : 8;
        for (let i=0;i<pc;i++){
            const p = new THREE.Mesh(new THREE.SphereGeometry(crit?0.28:0.2,5,5), new THREE.MeshBasicMaterial({ color: crit?0xffee66:0xff6644, transparent:true, opacity:1 }));
            p.position.copy(worldPos);
            p.userData.vel = new THREE.Vector3((Math.random()-0.5)*8, Math.random()*7, (Math.random()-0.5)*8);
            p.userData.life = 0.55;
            this.scene.add(p);
            this.beams.push(p);
            this.disposables.push(p.geometry, p.material);
        }

        if (wp.userData.hp > 0) { this.updateBossHud(); return; }
        wp.userData.alive = false;
        wp.material.emissive.setHex(0x222222);
        wp.material.color.setHex(0x333333);
        wp.material.emissiveIntensity = 0.1;
        wp.scale.setScalar(0.45);
        if (wp.userData.ring) wp.userData.ring.visible = false;
        this.spawnPickup(worldPos, Math.random() < 0.5 ? 'heal' : 'shield');
        this.updateBossHud();
        const alive = this.weakPoints.filter(w => w.userData.alive).length;
        N?.missions?.registerAction(this.worldId, 1);
        if (alive === 0) this.defeatBoss();
    }

    defeatBoss() {
        this.bossDefeated = true;
        this.score = (this.score||0) + 500;
        const N = window.NEXUS;
        N?.audio?.playTone({ frequency: 80, type: 'sawtooth', duration: 0.5, gain: 0.12 });
        N?.audio?.playTone({ frequency: 220, type: 'sine', duration: 0.5, gain: 0.12 });
        N?.audio?.playTone({ frequency: 440, type: 'sine', duration: 0.6, gain: 0.1 });
        N?.audio?.playTone({ frequency: 660, type: 'triangle', duration: 0.8, gain: 0.08 });
        // Explosión épica CINEMÁTICA
        const origin = this.boss?.position?.clone() || this.player?.position?.clone() || new THREE.Vector3();
        if (this.flashEl) { this.flashEl.style.opacity = '1'; this.trackTimeout(()=>{ if(this.flashEl) this.flashEl.style.opacity='0'; }, 180); }
        // núcleo de explosión
        const coreGeo = new THREE.SphereGeometry(1.2, 16, 16);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0xfff2cc, transparent:true, opacity:1, blending:THREE.AdditiveBlending });
        const core = new THREE.Mesh(coreGeo, coreMat); core.position.copy(origin).add(new THREE.Vector3(0,5,0)); core.userData.life=0.7; core.userData.grow=18;
        this.scene.add(core); this.beams.push(core); this.disposables.push(coreGeo,coreMat);
        // onda expansiva
        const ringGeo = new THREE.RingGeometry(1,1.6,48);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xffcc66, transparent:true, opacity:0.95, side:THREE.DoubleSide, blending:THREE.AdditiveBlending, depthWrite:false });
        const ring = new THREE.Mesh(ringGeo, ringMat); ring.position.copy(origin).add(new THREE.Vector3(0,5,0)); ring.lookAt(this.camera.position); ring.userData.life=0.9; ring.userData.grow=28;
        this.scene.add(ring); this.beams.push(ring); this.disposables.push(ringGeo,ringMat);
        // chispas
        for (let i=0;i<26;i++) {
            const m = new THREE.Mesh(new THREE.SphereGeometry(0.18+Math.random()*0.45,5,5), new THREE.MeshBasicMaterial({ color: i%3===0?0xffffff:(i%2?0xffaa33:0xff4422), transparent:true, opacity:1, blending:THREE.AdditiveBlending }));
            m.position.copy(origin).add(new THREE.Vector3((Math.random()-0.5)*5, 2+Math.random()*6, (Math.random()-0.5)*5));
            m.userData.vel = new THREE.Vector3((Math.random()-0.5)*20, 4+Math.random()*16, (Math.random()-0.5)*20);
            m.userData.life = 1.2 + Math.random()*0.7;
            this.scene.add(m); this.beams.push(m); this.disposables.push(m.geometry,m.material);
        }
        // escombros
        for (let i=0;i<10;i++) {
            const d = new THREE.Mesh(new THREE.BoxGeometry(0.4+Math.random()*0.8,0.4+Math.random()*0.8,0.4+Math.random()*0.8), new THREE.MeshStandardMaterial({ color: 0x555566, emissive:0xff6622, emissiveIntensity:0.6, roughness:0.9 }));
            d.position.copy(origin).add(new THREE.Vector3((Math.random()-0.5)*4, 1+Math.random()*5, (Math.random()-0.5)*4));
            d.userData.vel = new THREE.Vector3((Math.random()-0.5)*10, 3+Math.random()*10, (Math.random()-0.5)*10);
            d.userData.life = 2.2; d.userData.spin = new THREE.Vector3(Math.random()*4,Math.random()*4,Math.random()*4);
            this.scene.add(d); this.beams.push(d); this.disposables.push(d.geometry,d.material);
        }
        this.addShake(1.2, 1.0);
        this.hitStop = 0.12;
        N?.postProcessing?.setDamage?.(0.25);
        N?.profile?.recordEvent('boss-defeated', { planet: this.folder });
        N?.missions?.checkSideMission?.('boss');
        if (N?.profile) {
            N.profile.state.stats.bossesDefeated = (N.profile.state.stats.bossesDefeated||0) + 1;
            N.profile.state.stats.kills = (N.profile.state.stats.kills||0) + 1;
            N.profile.addXp(150);
            // simple loot
            const loot = ['blaster-mk2','plasma-cannon','suit-ares','suit-void'];
            const drop = loot[Math.floor(Math.random()*loot.length)];
            if (!N.profile.state.inventory.includes(drop)) {
                N.profile.addItem(drop);
                const item = N.profile.items?.find(i=>i.id===drop);
                this.spawnDamageNumber(this.player?.position?.clone()||new THREE.Vector3(), 'LOOT!', '#00ffcc');
                N.engine?.showAchievement?.({ icon:'🎁', name:`RECOMPENSA: ${item?.name||drop}` });
            }
            N.profile.save();
        }
        this.addShake(0.5,0.4);
        const base = this.player?.position?.clone() || new THREE.Vector3();
        this.spawnPickup(base.clone().add(new THREE.Vector3(2,0,0)),'heal');
        this.spawnPickup(base.clone().add(new THREE.Vector3(-2,0,1)),'shield');
        this.spawnPickup(base.clone().add(new THREE.Vector3(0,0,-2)),'xp');
        this.startCinematic('outro');
        this.setHudText(`<b>¡BOSS DERROTADO!</b> ${this.config.boss?.name || ''} ha caído. +150 XP · <b>X</b> volver`);
        this.updateBossHud();
        if (this.boss) this.boss.userData.defeatTime = 0;
    }

    advanceToNextWorld() {
        const N = window.NEXUS;
        const cur = this.worldId || N?.engine?.activeEntry?.id || 1;
        const next = cur >= 49 ? 21 : cur + 1;
        this.setHudText(`<b>¡VICTORIA!</b> Pasando al siguiente mundo...`);
        if (this._advanceTimer) clearTimeout(this._advanceTimer);
        this._advanceTimer = setTimeout(() => {
            try {
                if (N?.engine?.activeWorld !== this) return; // mundo ya cambió
                N?.loadWorld?.(next);
            } catch(e) { console.error(e); }
        }, 900);
    }

    updateBossHud() {
        const name = document.getElementById('boss-hud-name');
        const lore = document.getElementById('boss-hud-lore');
        const wp = document.getElementById('boss-hud-wp');
        const hud = document.getElementById('boss-hud');
        const fill = document.getElementById('boss-hp-fill');
        if (!this.config.boss) { hud?.classList.remove('visible'); return; }
        if (this.state === 'surface') hud?.classList.add('visible'); else hud?.classList.remove('visible');
        const alive = this.weakPoints.filter(w => w.userData.alive).length;
        const phase = alive === 3 ? 'FASE 1' : alive === 2 ? 'FASE 2' : alive === 1 ? 'FASE 3 - ENFURECIDO' : 'DERROTADO';
        if (name) name.textContent = this.bossDefeated ? '☠ ' + this.config.boss.name : '⚔ ' + this.config.boss.name + ' · ' + phase;
        if (lore) lore.textContent = this.config.boss.lore || '';
        if (fill) fill.style.width = `${(alive/3)*100}%`;
        if (wp) wp.innerHTML = `Puntos debiles: <b style="color:#ff5566">${alive}/3</b> · <b style="color:#00ffcc">CLICK</b> dispara · <b style="color:#ffd36b">Q</b> NOVA`;
    }

    updateBoss(delta, elapsed) {
        if (!this.boss) return;
        if (this.bossDefeated) {
            this.boss.userData.defeatTime = (this.boss.userData.defeatTime || 0) + delta;
            const t = this.boss.userData.defeatTime;
            // Derrumbe épico: cae, se inclina y se hunde
            const dirUp = this.boss.position.clone().normalize();
            this.boss.position.addScaledVector(dirUp, -delta * (2.5 + t*1.5));
            this.boss.rotation.z += delta * (0.6 + t*0.4);
            this.boss.rotation.x += delta * 0.25;
            const s = Math.max(0.2, 1 - t*0.18);
            this.boss.scale.setScalar((this.config.boss.scale || 3.5) * s);
            if (Math.random() < 0.25) {
                const p = new THREE.Mesh(new THREE.SphereGeometry(0.25+Math.random()*0.35,6,6), new THREE.MeshBasicMaterial({ color: Math.random()<0.5?0xff6622:0xffcc44, transparent:true, opacity:0.9, blending:THREE.AdditiveBlending }));
                p.position.copy(this.boss.position).add(new THREE.Vector3((Math.random()-0.5)*8, Math.random()*8, (Math.random()-0.5)*8));
                p.userData.vel = new THREE.Vector3((Math.random()-0.5)*6, Math.random()*6, (Math.random()-0.5)*6);
                p.userData.life = 0.8;
                this.scene.add(p); this.beams.push(p); this.disposables.push(p.geometry,p.material);
            }
            if (t > 3.2) this.boss.visible = false;
            return;
        }
        this.boss.rotation.y += delta * 0.15;
        this.boss.position.copy(this.boss.position).normalize().multiplyScalar(this.config.radius + Math.sin(elapsed * 1.5) * 0.15);
        this.weakPoints.forEach((wp, i) => {
            if (!wp.userData.alive) return;
            wp.material.emissiveIntensity = 2.2 + Math.sin(elapsed * 4 + i) * 0.9;
            wp.scale.setScalar(1.0 + Math.sin(elapsed * 3 + i) * 0.14);
            const ring = wp.userData.ring;
            if (ring) { ring.visible = true; ring.lookAt(this.camera.position); ring.scale.setScalar(1 + Math.sin(elapsed*3+i)*0.08); ring.material.opacity = 0.55 + Math.sin(elapsed*4+i)*0.2; }
        });

        // Boss AI phases + attacks
        const alive = this.weakPoints.filter(w => w.userData.alive).length;
        this.bossPhase = alive === 3 ? 1 : alive === 2 ? 2 : 1;
        this.bossAttackCd -= delta;
        if (this.bossAttackCd <= 0 && this.state === 'surface' && !this.cinematic) {
            this.spawnBossAttack(alive);
            this.bossAttackCd = alive === 1 ? 1.2 : alive === 2 ? 1.8 : 2.4;
        }
    }

    spawnBossAttack(alive) {
        if (!this.boss || !this.player) return;
        const origin = this.boss.position.clone().add(new THREE.Vector3(0, 6 * (this.boss.scale?.x||3.5), 0));
        const target = this.player.position.clone().add(new THREE.Vector3(0,1,0));
        const dir = target.sub(origin).normalize();
        const count = alive === 1 ? 3 : alive === 2 ? 2 : 1;
        for (let i=0;i<count;i++) {
            const spread = (i-(count-1)/2)*0.15;
            const d = dir.clone().applyAxisAngle(new THREE.Vector3(0,1,0), spread).normalize();
            const geo = new THREE.SphereGeometry(0.45, 10, 10);
            const mat = new THREE.MeshBasicMaterial({ color: this.bossParts?.accent || 0xff4422, transparent:true, opacity:0.95 });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.copy(origin);
            this.scene.add(mesh);
            this.bossProjectiles.push({ mesh, vel: d.multiplyScalar(14 + (3-alive)*2), life: 4 });
            this.disposables.push(geo, mat);
        }
        const N = window.NEXUS;
        N?.audio?.playTone({ frequency: 90, type:'sawtooth', duration:0.2, gain:0.06 });
    }

    updateBossProjectiles(delta) {
        for (let i=this.bossProjectiles.length-1; i>=0; i--) {
            const p = this.bossProjectiles[i];
            p.life -= delta;
            p.mesh.position.addScaledVector(p.vel, delta);
            if (this.player && p.mesh.position.distanceTo(this.player.position.clone().add(new THREE.Vector3(0,1,0))) < 2.2) {
                this.damagePlayer(12 + (3-this.bossPhase)*4, p.mesh.position);
                p.life = 0;
            }
            if (p.life <= 0) { try{this.scene.remove(p.mesh);}catch(e){} this.bossProjectiles.splice(i,1); }
        }
    }

    updateGamepad(delta) {
        if (!window.NEXUS?.engine?.gamepadEnabled) return;
        const pads = navigator.getGamepads?.() || [];
        const gp = pads[0] || pads[1] || pads[2] || pads[3];
        if (!gp) { this.gpMoveX=0; this.gpMoveZ=0; return; }
        const ax = (i) => Math.abs(gp.axes[i]||0) > 0.18 ? gp.axes[i] : 0;
        this.gpMoveX = ax(0); this.gpMoveZ = -ax(1);
        const lookX = ax(2), lookY = ax(3);
        if (this.state === 'surface' && !this.cinematic) {
            this.camYaw -= lookX * delta * 2.2;
            this.camPitch = Math.max(-1.1, Math.min(1.2, this.camPitch - lookY * delta * 2.0));
            if (gp.buttons[0]?.pressed && this.jumpOffset <= 0.01) this.jumpVel = 5.5;
            if (gp.buttons[2]?.pressed || gp.buttons[7]?.pressed) this.shoot();
            if (gp.buttons[1]?.pressed) this.interactNearestBeacon();
            if (gp.buttons[3]?.pressed) this.startOrbit();
            if (gp.buttons[4]?.pressed || gp.buttons[5]?.pressed) this.useAbility();
        }
    }

    updateCompass() {
        if (!this.compassEl || this.state !== 'surface') return;
        this._compassTimer = (this._compassTimer || 0) - (1/60);
        if (this._compassTimer > 0) return;
        this._compassTimer = 0.1;
        let target = null; let label = '';
        if (!this.bossDefeated && this.boss) { target = this.boss.position.clone(); label = 'BOSS'; }
        else {
            const b = this.getNearestBeacon(9999);
            if (b && !this.readFacts.has(b.userData.index)) { target = b.position.clone(); label = 'BALIZA'; }
            else if (b) { target = b.position.clone(); label = 'BALIZA'; }
        }
        if (!target) { this.compassEl.textContent = 'OBJETIVO: explorar'; return; }
        const up = this.playerPos.clone().normalize();
        const base = this.getTangentBasis(up);
        const yawQ = new THREE.Quaternion().setFromAxisAngle(up, this.camYaw);
        const forward = base.forward.clone().applyQuaternion(yawQ).normalize();
        const to = target.sub(this.player.position);
        const dist = to.length(); to.normalize();
        const right = new THREE.Vector3().crossVectors(forward, up).normalize();
        const ang = Math.atan2(to.dot(right), to.dot(forward));
        const dirs = ['↑','↗','→','↘','↓','↙','←','↖'];
        const idx = Math.round(((ang/(Math.PI*2))+1)%1 * 8) % 8;
        const ab = this.abilityCd > 0 ? ` · Q:${this.abilityCd.toFixed(1)}s` : ' · Q:LISTA';
        this.compassEl.textContent = `${label} ${dirs[idx]} ${dist.toFixed(0)}m${ab} · SCORE ${this.score||0}`;
        this.objectiveText = this.bossDefeated ? `Objetivo: lee balizas · SCORE ${this.score||0}` : `Objetivo: elimina al boss (${dist.toFixed(0)}m) · SCORE ${this.score||0}`;
    }

    spawnPickup(pos, type='heal') {
        const color = type==='heal' ? 0x44ff88 : type==='shield' ? 0x66ccff : 0xffd36b;
        const geo = new THREE.OctahedronGeometry(0.45, 0);
        const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.2, roughness:0.2, metalness:0.4 });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.copy(pos).add(new THREE.Vector3(0,1.2,0));
        this.surfaceGroup.add(mesh);
        this.pickups.push({ mesh, type, life: 18, baseY: mesh.position.clone() });
        this.disposables.push(geo, mat);
    }

    updatePickups(delta) {
        if (this.state !== 'surface') return;
        for (let i=this.pickups.length-1;i>=0;i--) {
            const p=this.pickups[i];
            p.life -= delta;
            p.mesh.rotation.y += delta*2;
            p.mesh.position.y = p.baseY.y + Math.sin(performance.now()/300 + i)*0.2;
            if (this.player && p.mesh.position.distanceTo(this.player.position) < 2.2) {
                if (p.type==='heal') this.healPlayer(25);
                if (p.type==='shield') { this.playerShield = Math.min(this.playerShieldMax || 50, this.playerShield + 25); this.updatePlayerHud(); }
                if (p.type==='xp') { window.NEXUS?.profile?.addXp(15); this.spawnDamageNumber(p.mesh.position.clone(), '+XP', '#ffd36b'); }
                window.NEXUS?.audio?.playTone({ frequency: 880, type:'sine', duration:0.08, gain:0.04 });
                this.scene.remove(p.mesh); this.surfaceGroup.remove(p.mesh);
                this.pickups.splice(i,1); continue;
            }
            if (p.life <= 0) { this.surfaceGroup.remove(p.mesh); this.scene.remove(p.mesh); this.pickups.splice(i,1); }
        }
    }

    updateMinimap() {
        this.minimapTimer -= 1/60; if (this.minimapTimer > 0) return; this.minimapTimer = 0.1;
        const ctx = this.minimapCtx; if (!ctx || !this.minimap || this.state !== 'surface') return;
        const w=160,h=160; ctx.clearRect(0,0,w,h);
        ctx.fillStyle='rgba(0,10,20,0.55)'; ctx.fillRect(0,0,w,h);
        ctx.strokeStyle='rgba(0,243,255,0.35)'; ctx.strokeRect(0,0,w,h);
        const cx=w/2, cy=h/2, scale=3.2;
        // player
        ctx.fillStyle='#00ffcc'; ctx.beginPath(); ctx.arc(cx,cy,3,0,Math.PI*2); ctx.fill();
        // boss
        if (this.boss && !this.bossDefeated) {
            const rel = this.boss.position.clone().sub(this.player.position);
            ctx.fillStyle='#ff3344'; ctx.fillRect(cx+rel.x*scale-3, cy-rel.z*scale-3,6,6);
        }
        // beacons
        ctx.fillStyle='#ffd966';
        this.infoNodes.forEach(n => { const rel=n.position.clone().sub(this.player.position); ctx.fillRect(cx+rel.x*scale-1.5, cy-rel.z*scale-1.5,3,3); });
    }

    updateBeams(delta) {
        for (let i = this.beams.length - 1; i >= 0; i--) {
            const b = this.beams[i];
            b.userData.life -= delta;
            if (b.userData.grow) { b.scale.addScalar(delta * b.userData.grow); b.userData.grow *= 0.92; }
            if (b.userData.spin) { b.rotation.x += b.userData.spin.x*delta; b.rotation.y += b.userData.spin.y*delta; b.rotation.z += b.userData.spin.z*delta; }
            if (b.userData.vel) {
                b.position.addScaledVector(b.userData.vel, delta);
                b.userData.vel.y -= delta * 2.5;
                b.userData.vel.multiplyScalar(0.97);
                if (b.material) b.material.opacity = Math.max(0, Math.min(1, b.userData.life / 0.8));
            } else if (b.material) {
                const base = b.scale.x > 2 ? 0.7 : 0.12;
                b.material.opacity = Math.max(0, Math.min(1, b.userData.life / base));
            }
            if (b.userData.life <= 0) {
                this.scene.remove(b);
                this.beams.splice(i, 1);
            }
        }
    }

    update(delta, elapsed) {
        if (this.hitStop > 0) { this.hitStop -= delta; this.updateBeams(delta*0.25); return; }
        this.updateBeams(delta);
        const _N = window.NEXUS; const _dv = _N?.postProcessing?.compositeMaterial?.uniforms?.uDamage?.value||0; if (_dv>0) _N.postProcessing.setDamage(_dv - delta*2.2);
        if (this.state==='surface' && this.playerHP > 0 && this.playerHP < this.playerMaxHP*0.35) { this.lowHpWarn -= delta; if (this.lowHpWarn<=0){ this.lowHpWarn=1.2; window.NEXUS?.audio?.playTone({frequency:70,type:'sine',duration:0.08,gain:0.03}); window.NEXUS?.postProcessing?.setDamage(Math.max(_dv,0.18)); } }
        const fading = this.state === 'diving-in' || this.state === 'diving-out';
        if (fading) {
            this.transition += delta / 0.9;
            const t = Math.min(1, this.transition);
            if (this.fade) this.fade.style.opacity = String(Math.sin(t * Math.PI));
            if (t >= 1) {
                if (this.state === 'diving-in') this.swapToSurface();
                else this.swapToOutside();
                if (this.fade) this.fade.style.opacity = '0';
            }
        }

        if (this.planetMesh) {
            // Sin rotación automática: la vista se mantiene estática salvo input del usuario.
            this.planetMesh.material.uniforms.uTime.value = elapsed;
        }

        if (this.state === 'outside' || this.state === 'diving-in') {
            this.distance = Math.max(this.config.radius * 1.35,
                Math.min(this.config.radius * 6, this.distance));
            if (this.dragging) this.applyOrbitCamera();
            if (this.actionButton) this.actionButton.classList.add('visible');
        } else if (this.state === 'surface') {
            this.updateGamepad(delta);
            if (this.invuln > 0) this.invuln = Math.max(0, this.invuln - delta);
            if (this.playerShieldMax > 0 && this.playerShield < this.playerShieldMax) this.playerShield = Math.min(this.playerShieldMax, this.playerShield + (this.playerShieldRegen||0) * delta);
            if (!this.updateCinematic(delta)) {
                this.updatePlayer(delta, elapsed);
                this.updateSurfaceCamera();
            }
            this.updateBeacons(delta, elapsed);
            this.updateBoss(delta, elapsed);
            this.updateNPCs(delta, elapsed);
            this.updateBossProjectiles(delta);
            this.updateDamageNumbers(delta);
            this.updateHitMarker(delta);
            this.updateBossHud();
            this.updatePlayerHud();
            this.updateMinimap();
            this.updateCompass();
            this.updatePickups(delta);
            if (this.shakeTime > 0) {
                this.shakeTime -= delta;
                const s = this.shakeStrength * (this.shakeTime / 0.25);
                this.camera.position.x += (Math.random()-0.5)*s;
                this.camera.position.y += (Math.random()-0.5)*s;
            }
            if (this.muzzleFlash > 0) { this.muzzleFlash -= delta; if (this.weaponMuzzle) this.weaponMuzzle.intensity = 3; }
            else if (this.weaponMuzzle) this.weaponMuzzle.intensity = 0;
        } else if (this.state === 'diving-out') {
            // mantener cámara suave mirando al planeta durante salida
            this.camera.lookAt(0, 0, 0);
        }
    }

    updatePlayer(delta) {
        if (!this.player) return;
        const up = this.playerPos.clone().normalize();

        const base = this.getTangentBasis(up);
        const yawQ = new THREE.Quaternion().setFromAxisAngle(up, this.camYaw);
        const forward = base.forward.clone().applyQuaternion(yawQ).normalize();
        const right = new THREE.Vector3().crossVectors(forward, up).normalize();

        const moveZ = (this.keys['KeyW'] || this.keys['ArrowUp'] ? 1 : 0) - (this.keys['KeyS'] || this.keys['ArrowDown'] ? 1 : 0) + (this.gpMoveZ || 0);
        const moveX = (this.keys['KeyD'] || this.keys['ArrowRight'] ? 1 : 0) - (this.keys['KeyA'] || this.keys['ArrowLeft'] ? 1 : 0) + (this.gpMoveX || 0);
        const moving = Math.abs(moveX) > 0.01 || Math.abs(moveZ) > 0.01;
        this.isMoving = moving;
        if (this.dashCd > 0) this.dashCd = Math.max(0, this.dashCd - delta);
        if (this.dashTime > 0) this.dashTime = Math.max(0, this.dashTime - delta);
        if (this.abilityCd > 0) this.abilityCd = Math.max(0, this.abilityCd - delta);
        if (this.dashTime <= 0) this.stamina = Math.min(this.staminaMax, this.stamina + delta * 18);
        this.crosshair?.classList.toggle('move', moving && !!this.locked);

        const moveDir = new THREE.Vector3();
        if (moving) {
            moveDir.addScaledVector(forward, moveZ).addScaledVector(right, moveX);
            if (moveDir.lengthSq() > 0.0001) moveDir.normalize();
            const stats = this.getPlayerStats?.() || { speedMult:1, dash:false };
            let speed = 5.2 * Math.max(0.7, this.config.radius / 15) * (stats.speedMult || 1);
            if (this.dashTime > 0) speed *= 2.2;
            this.playerPos.addScaledVector(moveDir, speed * delta);
            this.playerPos.normalize().multiplyScalar(this.surfaceR);
            this.stepTimer -= delta;
            if (this.stepTimer <= 0) {
                this.stepTimer = this.dashTime > 0 ? 0.22 : 0.34;
                window.NEXUS?.audio?.playTone({ frequency: 85 + Math.random()*50, type:'square', duration:0.03, gain:0.012 });
            }
        }

        // salto simple en la normal
        this.jumpVel -= 14 * delta;
        this.jumpOffset = Math.max(0, this.jumpOffset + this.jumpVel * delta);
        if (this.jumpOffset === 0) this.jumpVel = 0;

        // orientar personaje
        const newUp = this.playerPos.clone().normalize();
        let faceDir = moving ? moveDir.clone() : new THREE.Vector3(0, 0, -1).applyQuaternion(this.playerQuat);
        faceDir.sub(newUp.clone().multiplyScalar(faceDir.dot(newUp)));
        if (faceDir.lengthSq() < 0.0001) faceDir = forward.clone();
        faceDir.sub(newUp.clone().multiplyScalar(faceDir.dot(newUp)));
        if (faceDir.lengthSq() < 0.0001) faceDir.set(0, 0, 1).sub(newUp.clone().multiplyScalar(newUp.z));
        faceDir.normalize();
        const faceRight = new THREE.Vector3().crossVectors(faceDir, newUp).normalize();
        const basis = new THREE.Matrix4().makeBasis(faceRight, newUp, faceDir.clone().negate());
        this.playerQuat.slerp(new THREE.Quaternion().setFromRotationMatrix(basis), moving ? 0.22 : 0.12);
        this.player.quaternion.copy(this.playerQuat);
        this.player.position.copy(newUp).multiplyScalar(this.surfaceR + this.jumpOffset + 0.05);

        if (this.playerShadow) {
            this.playerShadow.visible = this.state === 'surface';
            this.playerShadow.position.copy(newUp).multiplyScalar(this.surfaceR + 0.06);
            this.playerShadow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), newUp);
            const s = 0.8 + Math.max(0, 0.25 - this.jumpOffset * 0.08);
            this.playerShadow.scale.setScalar(s);
            this.playerShadow.material.opacity = 0.22 + Math.max(0, 0.12 - this.jumpOffset * 0.04);
        }

        // animación mejorada
        const run = this.dashTime > 0;
        if (moving) this.walkTime += delta * (run ? 13 : 8);
        const swing = moving ? Math.sin(this.walkTime) * (run ? 0.85 : 0.55) : 0;
        const shootPose = (performance.now()/1000 - (this.lastShot||0)) < 0.15;
        const hurt = this.invuln > 0.3;
        if (this.playerParts) {
            this.playerParts.legL.rotation.x = swing;
            this.playerParts.legR.rotation.x = -swing;
            this.playerParts.armL.rotation.x = shootPose ? -1.2 : -swing * 0.8;
            this.playerParts.armR.rotation.x = shootPose ? -1.2 : swing * 0.8;
        }
        // Primera persona: ocultar cuerpo propio para evitar clipping
        if (this.player) this.player.visible = false;
    }

    updateBeacons(delta, elapsed) {
        const near = this.getNearestBeacon(3.5);
        this.infoNodes.forEach((node, i) => {
            const beacon = node.userData.beacon;
            const ring = node.userData.ring;
            beacon.position.y = node.userData.baseY + Math.sin(elapsed * 2.2 + i) * 0.12;
            beacon.rotation.y += delta * 1.2;
            ring.rotation.z += delta * 0.8;
            const isNear = near === node;
            beacon.material.emissiveIntensity = isNear ? 2.4 : 1.2;
            ring.material.opacity = isNear ? 1 : 0.55;
            ring.scale.setScalar(isNear ? 1.25 : 1);
        });

        if (near) {
            this.setHudText(`${near.userData.fact.title} · <b>[E]</b> leer dato · <b>WASD</b> caminar · <b>X</b> órbita`);
        } else {
            this.setHudText(`${this.config.surfaceText || 'CAMINA POR LA SUPERFICIE'} · <b>WASD</b> caminar · <b>Mouse</b> mirar · <b>E</b> leer dato · <b>X</b> volver`);
        }
    }

    getTangentBasis(up) {
        let forward = this.tangentForward.clone().sub(up.clone().multiplyScalar(this.tangentForward.dot(up)));
        if (forward.lengthSq() < 0.0001) {
            const ref = Math.abs(up.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
            forward = ref.clone().sub(up.clone().multiplyScalar(ref.dot(up)));
        }
        if (forward.lengthSq() < 0.0001) forward.set(0, 0, 1);
        forward.normalize();
        const right = new THREE.Vector3().crossVectors(forward, up).normalize();
        forward.crossVectors(up, right).normalize();
        this.tangentForward.copy(forward);
        return { forward, right };
    }

    updateSurfaceCamera() {
        const up = this.playerPos.clone().normalize();
        const base = this.getTangentBasis(up);
        const yawQ = new THREE.Quaternion().setFromAxisAngle(up, this.camYaw);
        const forward = base.forward.clone().applyQuaternion(yawQ).normalize();
        const camForward = forward.clone().multiplyScalar(Math.cos(this.camPitch)).add(up.clone().multiplyScalar(Math.sin(this.camPitch))).normalize();

        // Primera persona estilo COD: cámara a la altura de los ojos
        const eye = this.player.position.clone().add(up.clone().multiplyScalar(1.65));
        if (this.isMoving && this.jumpOffset < 0.1) {
            eye.add(up.clone().multiplyScalar(Math.sin(this.walkTime*1.2)*0.05));
            const right = new THREE.Vector3().crossVectors(camForward, up).normalize();
            eye.add(right.multiplyScalar(Math.cos(this.walkTime*0.6)*0.03));
        }
        this.camera.position.lerp(eye, 0.35);
        this.camera.up.lerp(up, 0.25);
        this.camera.up.normalize();
        this.camera.lookAt(this.camera.position.clone().add(camForward));
        const targetFov = this.ads ? Math.max(45, this.baseFov - 18) : (this.dashTime > 0 ? Math.min(85, this.baseFov + 10) : this.baseFov);
        if (Math.abs(this.camera.fov - targetFov) > 0.2) { this.camera.fov += (targetFov - this.camera.fov) * 0.12; this.camera.updateProjectionMatrix(); }
    }

    resize() {}

    dispose() {
        if (this._advanceTimer) { clearTimeout(this._advanceTimer); this._advanceTimer = null; }
        this.clearTrackedTimers();
        const canvas = this.renderer.domElement;
        document.removeEventListener('pointerlockchange', this.onLockChange);
        try { const _pl = document.exitPointerLock?.(); _pl?.catch?.(()=>{}); } catch(e){}
        this.actionButton?.removeEventListener?.('click', this._onActionClick);
        this.infoPanel?.removeEventListener?.('click', this._onInfoPanelClick);
        canvas.removeEventListener('pointerdown', this.onDown);
        window.removeEventListener('pointerup', this.onUp);
        window.removeEventListener('pointermove', this.onMove);
        window.removeEventListener('pointercancel', this.onPointerCancel);
        window.removeEventListener('blur', this.onBlur);
        canvas.removeEventListener('wheel', this.onWheel);
        canvas.removeEventListener('contextmenu', this.onContext);
        window.removeEventListener('keydown', this.onKeyDown);
        window.removeEventListener('keyup', this.onKeyUp);
        this.setGlobalNodes(true);
        this.camera.up.set(0, 1, 0);
        this.camera.fov = 65; this.camera.updateProjectionMatrix();
        document.body.classList.remove('nexus-immersive');
        this.crosshair?.remove();
        this.bossHud?.remove();
        this.playerHud?.remove();
        this.hitMarkerEl?.remove();
        this.minimap?.remove();
        this.cineEl?.remove();
        this.hud?.remove();
        this.actionButton?.remove();
        this.fade?.remove();
        this.flashEl?.remove();
        this.infoPanel?.remove();
        this.pauseEl?.remove();
        this.compassEl?.remove();
        this.tutorialEl?.remove();
        document.getElementById(this.folder + '-hud-style')?.remove();
        document.getElementById('planet-info-overlay')?.remove();
        document.getElementById('planet-dive-fade')?.remove();
        document.getElementById('planet-crosshair')?.remove();
        document.getElementById('boss-hud')?.remove();
        document.getElementById('player-hud')?.remove();
        document.getElementById('nexus-hitmarker')?.remove();
        document.getElementById('nexus-minimap')?.remove();
        document.getElementById('nexus-cine')?.remove();
        document.getElementById('planet-pause')?.remove();
        document.getElementById('planet-compass')?.remove();
        document.getElementById('planet-tutorial')?.remove();
        this.damageNumbers.forEach(d=>d.el?.remove());
        this.damageNumbers = [];
        this.beams.forEach(b => { try { this.scene.remove(b); } catch(e){} });
        this.beams = [];
        this.bossProjectiles.forEach(p => { try { this.scene.remove(p.mesh); } catch(e){} });
        this.bossProjectiles = [];
        this.npcs = [];
        this.pickups.forEach(p => { try { this.scene.remove(p.mesh); } catch(e){} });
        this.pickups = [];
        this.disposables.forEach(d => { try { d.dispose(); } catch (e) { /* noop */ } });
        this.disposables = [];
        this.infoNodes = [];
        this.keys = {};
    }
}
