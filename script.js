
        const $ = i => document.getElementById(i), T = THREE, R = Math.random, cl = (v, a, b) => Math.max(a, Math.min(b, v));
        const CARS = [ // name, top km/h, accel, turn, brake, grip, length, width, height, colour
            ['M3 Competition', 290, 16, 2.1, 34, 7, 4.6, 1.9, 1, '#1e6bff'],
            ['M4 Competition', 295, 16.5, 2.2, 35, 7.5, 4.6, 1.9, .92, '#d6c21a'],
            ['M5 Competition', 305, 17.5, 1.85, 33, 6.5, 5, 1.95, 1, '#20252e'],
            ['M8 Competition', 310, 18, 1.9, 36, 7, 4.9, 2, .9, '#8a1220'],
            ['X6 M', 285, 15, 1.65, 30, 6, 4.95, 2.05, 1.28, '#e8e8ea']];
        let sel = 0, cfg, mode = 'menu', camMode = 0, wx = 0, night = 0, hp = 100, nitro = 100, dist = 0, camD = 1, muted = false, quality = 1;
        let store = {}; try { store = JSON.parse(localStorage.getItem('udsim')) || {} } catch (e) { }
        const load = () => cfg = Object.assign({ paint: CARS[sel][9], rim: '#c9ccd2', lamp: '#dfefff', finish: 'metal', wheel: '5', tint: '0.75', spoiler: 'none', kit: 'std', plate: 'WF 2026' }, store[sel]);
        const ren = new T.WebGLRenderer({ canvas: $('g'), antialias: true }); ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; let comp, bloom, fxaa;
        const sc = new T.Scene(), cam = new T.PerspectiveCamera(62, 1, .1, 900);
        function size() { ren.setPixelRatio(quality ? Math.min(devicePixelRatio, 1.75) : 1); ren.setSize(innerWidth, innerHeight, false); $('g').style.cssText = 'width:100%;height:100%'; cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); if (comp) { const p = ren.getPixelRatio(); comp.setPixelRatio(p); comp.setSize(innerWidth, innerHeight); fxaa.uniforms.resolution.value.set(1 / (innerWidth * p), 1 / (innerHeight * p)) } }
        addEventListener('resize', size); size();
        if (T.EffectComposer && T.UnrealBloomPass) {
            comp = new T.EffectComposer(ren, new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType })); comp.addPass(new T.RenderPass(sc, cam)); bloom = new T.UnrealBloomPass(new T.Vector2(innerWidth, innerHeight), .3, .45, .85); comp.addPass(bloom);
            comp.addPass(new T.ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: T.CopyShader.vertexShader, fragmentShader: 'uniform sampler2D tDiffuse;varying vec2 vUv;void main(){vec3 c=pow(max(texture2D(tDiffuse,vUv).rgb,0.),vec3(1./2.2));float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.12);c=(c-.5)*1.06+.5;vec2 d=vUv-.5;c*=1.-dot(d,d)*.45;gl_FragColor=vec4(c,1.);}' }));
            fxaa = new T.ShaderPass(T.FXAAShader); comp.addPass(fxaa); size()
        }
        const M = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .8 }, o));
        function mesh(g, m, x, y, z, p) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (p || sc).add(o); return o }
        const box = (w, h, d, m, x, y, z, p) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z, p);
        // reflections
        { const e = new T.Scene(); e.background = new T.Color('#5d6b80');[[0, 40, 0, 60, 1, 60], [30, 8, 0, 1, 6, 40], [-30, 8, 0, 1, 6, 40]].forEach(a => e.add(new T.Mesh(new T.BoxGeometry(a[3], a[4], a[5]), new T.MeshBasicMaterial({ color: '#fff' })).translateX(a[0]).translateY(a[1]))); sc.environment = new T.PMREMGenerator(ren).fromScene(e, .04).texture }
        const hemi = new T.HemisphereLight('#cfe4ff', '#3a3a35', .7), sun = new T.DirectionalLight('#fff2da', 1.6); sc.add(hemi, sun, sun.target);
        sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, far: 200 }); sun.shadow.bias = -.0003; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -35, right: 35, top: 35, bottom: -35 });
        sc.fog = new T.Fog('#9fbbe0', 80, 450);
        // city
        const roadM = M('#2a2c30'), lineM = M('#e8e8e0'), walkM = M('#77797c'), L = [-160, -80, 0, 80, 160], solids = [];
        box(440, .2, 440, M('#3f5a38'), 0, -.2, 0);
        function tex(n, draw) { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t }
        const grain = (base, v) => (x, n) => { const d = x.createImageData(n, n); for (let i = 0; i < d.data.length; i += 4) { const q = base + (R() - .5) * v; d.data[i] = d.data[i + 1] = d.data[i + 2] = q; d.data[i + 3] = 255 } x.putImageData(d, 0, 0) };
        const asphalt = tex(256, grain(105, 70)), puddle = tex(256, (x, n) => { grain(235, 40)(x, n); x.filter = 'blur(6px)'; x.fillStyle = '#181818'; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse(40 + R() * 176, 40 + R() * 176, 8 + R() * 22, 5 + R() * 12, R() * 3, 0, 7); x.fill() } });
        asphalt.repeat.set(3, 75); puddle.repeat.set(1, 18); roadM.color.set('#8a8d93'); roadM.map = asphalt; roadM.bumpMap = asphalt; roadM.bumpScale = .02;
        walkM.map = walkM.bumpMap = tex(128, (x, n) => { grain(190, 50)(x, n); x.strokeStyle = '#666'; for (let i = 0; i <= n; i += 32) { x.strokeRect(i, 0, 32, n); x.strokeRect(0, i, n, 32) } }); walkM.bumpScale = .04; lineM.transparent = true; lineM.opacity = .82;
        L.forEach(p => { box(16, .1, 400, roadM, p, -.04, 0); box(16, .1, 400, roadM, 0, -.045, p).rotation.y = Math.PI / 2 });
        const dg = new T.BoxGeometry(.2, .02, 3), dash = new T.InstancedMesh(dg, lineM, 1200), dm = new T.Object3D(); let n = 0;
        L.forEach(p => { for (let s = -195; s < 200; s += 8) { if (L.some(q => Math.abs(s - q) < 10)) continue; for (const a of [0, 1]) { dm.position.set(a ? s : p, .02, a ? p : s); dm.rotation.y = a * Math.PI / 2; dm.updateMatrix(); dash.setMatrixAt(n++, dm.matrix) } } }); dash.count = n; sc.add(dash);
        const winC = document.createElement('canvas'); winC.width = winC.height = 64; { const c = winC.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 64, 64); for (let x = 4; x < 64; x += 12)for (let y = 4; y < 64; y += 10)if (R() < .55) { c.fillStyle = R() < .7 ? '#ffd99a' : '#a8d0ff'; c.fillRect(x, y, 7, 5) } }
        const winT = new T.CanvasTexture(winC); winT.wrapS = winT.wrapT = T.RepeatWrapping; winT.repeat.set(2, 4);
        const bm = ['#5c6472', '#8a8175', '#39465a', '#6f7780', '#4b4e55'].map(c => M(c, { emissive: '#fff', emissiveMap: winT, emissiveIntensity: .04, roughness: .45, metalness: .3 }));
        const trunk = M('#5a4030'), leaf = M('#2f6b35');
        for (let i = 0; i < 4; i++)for (let j = 0; j < 4; j++) {
            const x = -120 + i * 80, z = -120 + j * 80; box(64, .16, 64, walkM, x, 0, z);
            if ((i + j) % 5 == 3) { for (let k = -20; k <= 20; k += 8)box(.15, .02, 12, lineM, x + k, .1, z) } else for (const a of [-15, 15]) for (const b of [-15, 15]) { const h = 14 + R() * (i % 3 == 1 ? 60 : 30), w = 18 + R() * 7; box(w, h, w, bm[(R() * 5) | 0], x + a, h / 2, z + b); solids.push([x + a, z + b, w / 2]) }
            for (let k = -24; k <= 24; k += 16)for (const s of [-30, 30]) { box(.35, 2.4, .35, trunk, x + k, 1.2, z + s); mesh(new T.IcosahedronGeometry(1.5, 0), leaf, x + k, 3.4, z + s) }
        }
        const lampM = M('#fff', { emissive: '#ffd9a0', emissiveIntensity: 0 }), sig = [M('#111'), M('#111')];
        L.forEach(x => L.forEach(z => { box(.25, 6, .25, walkM, x + 9, 3, z + 9); box(1, .3, 1, lampM, x + 9, 6.1, z + 9); box(.5, .5, .2, sig[0], x + 9, 4.4, z + 8.8); box(.2, .5, .5, sig[1], x + 8.8, 3.6, z + 9) }));
        // cars
        const tyre = M('#111', { roughness: .92 }), dark = M('#14161a', { roughness: .35, metalness: .5 }), chrome = M('#eef', { metalness: 1, roughness: .08 }), disc = M('#8d9096', { metalness: .9, roughness: .45 }), calM = M('#c4121a', { roughness: .3 });
        const shC = document.createElement('canvas'); shC.width = shC.height = 64; { const x = shC.getContext('2d'), g = x.createRadialGradient(32, 32, 8, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) }
        const shM = new T.MeshBasicMaterial({ map: new T.CanvasTexture(shC), transparent: true, depthWrite: false });
        function side(pts, w, mat, p) { const s = new T.Shape(); pts.forEach((q, i) => s[i ? 'lineTo' : 'moveTo'](q[0], q[1])); const g = new T.ExtrudeGeometry(s, { depth: w - .2, bevelSize: .08, bevelThickness: .1, bevelSegments: 2, steps: 4 }); g.rotateY(-Math.PI / 2); g.translate(w / 2 - .1, 0, 0); return mesh(g, mat, 0, 0, 0, p) }
        function makeCar(i, c) {
            const [, , , , , , l, w, h] = CARS[i], g = new T.Group(), u = g.userData, a = l / 2, suv = i == 4, base = suv ? .5 : .36, belt = base + .55 * (suv ? 1.2 : 1), roof = belt + .52 * h;
            const paint = new T.MeshPhysicalMaterial({ color: c.paint, metalness: c.finish == 'metal' ? .65 : .1, roughness: c.finish == 'metal' ? .28 : .85, clearcoat: c.finish == 'metal' ? 1 : 0 });
            u.body = side([[-a, base], [a, base], [a, belt - .2], [a - .3, belt - .08], [a * .35, belt], [-a + .1, belt + .04], [-a, belt - .2]], w, paint, g);
            u.cab = new T.Group(); g.add(u.cab); const back = suv || i == 1 || i == 3 ? -a * .85 : -a * .62;
            side([[back, belt], [a * .32, belt], [a * .02, roof], [-a * .38, roof]], w - .2, M('#0b1520', { transparent: true, opacity: +c.tint, roughness: .05, metalness: .8 }), u.cab);
            box(w - .3, .09, a * .45, paint, 0, roof + .06, -a * .18, u.cab);
            const lm = M('#fff', { emissive: c.lamp, emissiveIntensity: 1.4 }), tm = M('#800', { emissive: '#f00', emissiveIntensity: .7 }); u.tail = tm;
            for (const s of [-1, 1]) { box(.48, .11, .1, lm, s * w * .3, belt - .25, a + .09, g); box(.55, .1, .1, tm, s * w * .3, belt - .18, -a - .09, g); box(.22, .14, .2, paint, s * (w / 2 + .1), belt + .08, a * .28, g) }
            box(w * .34, .22, .08, dark, 0, base + .22, a + .09, g);
            if (c.kit == 'sport') { box(w + .08, .12, l * .55, dark, 0, base, 0, g); box(w, .1, .35, dark, 0, base - .02, a, g) }
            if (c.spoiler == 'lip') box(w * .85, .07, .25, paint, 0, belt + .12, -a + .12, g);
            if (c.spoiler == 'wing') { box(w, .07, .45, dark, 0, belt + .45, -a + .15, g); for (const s of [-1, 1]) box(.08, .45, .15, dark, s * w * .32, belt + .22, -a + .15, g) }
            const pc = document.createElement('canvas'); pc.width = 256; pc.height = 64; const x = pc.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#000'; x.font = 'bold 42px sans-serif'; x.textAlign = 'center'; x.fillText(c.plate, 128, 47);
            const pl = mesh(new T.PlaneGeometry(.8, .2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(pc) }), 0, base + .25, -a - .11, g); pl.rotation.y = Math.PI;
            const rm = M(c.rim, { metalness: .9, roughness: .25 }), r = suv ? .45 : .39; u.wheels = [];
            for (const z of [a * .65, -a * .65]) for (const s of [-1, 1]) {
                const p = new T.Group(), sp = new T.Group(); p.position.set(s * (w / 2 - .08), r, z); p.add(sp); g.add(p);
                mesh(new T.CylinderGeometry(r, r, .3, 24), tyre, 0, 0, 0, sp).rotation.z = Math.PI / 2;
                mesh(new T.CylinderGeometry(r * .68, r * .68, .32, 24), dark, 0, 0, 0, sp).rotation.z = Math.PI / 2;
                const k = +c.wheel; for (let q = 0; q < k; q++) { const t = q * Math.PI * 2 / k, b = box(.04, r * .66, k > 5 ? .04 : .09, rm, s * .17, Math.cos(t) * r * .32, Math.sin(t) * r * .32, sp); b.rotation.x = t }
                mesh(new T.CylinderGeometry(r * .48, r * .48, .03, 24), disc, s * .163, 0, 0, sp).rotation.z = Math.PI / 2; box(.04, r * .22, r * .45, calM, s * .175, r * .36, -r * .2, p); mesh(new T.CylinderGeometry(.06, .06, .06, 12), chrome, s * .19, 0, 0, sp).rotation.z = Math.PI / 2;
                u.wheels.push({ p, sp, front: z > 0, r })
            }
            const cs = new T.Mesh(new T.PlaneGeometry(w * 1.55, l * 1.3), shM); cs.rotation.x = -Math.PI / 2; cs.position.y = .07; g.add(cs);
            const lamp = (col, e) => M('#222', { emissive: col, emissiveIntensity: e }), ind = [lamp('#ff9800', 0), lamp('#ff9800', 0)], rev = lamp('#fff', 0); u.ind = ind; u.rev = rev;
            [1, -1].forEach((s, i) => { box(.5, .035, .06, lm, s * w * .3, belt - .16, a + .13, g); for (const z of [a + .1, -a - .1]) box(.14, .08, .08, ind[i], s * w * .45, belt - .27, z, g); box(.16, .08, .08, rev, s * w * .14, belt - .3, -a - .1, g); box(.03, .04, l * .58, chrome, s * (w / 2 + .02), belt - .06, -a * .05, g); box(.5, .55, .14, dark, s * w * .22, belt + .1, -a * .32, u.cab); mesh(new T.CylinderGeometry(.07, .07, .16, 14), chrome, s * w * .27, base + .05, -a - .08, g).rotation.x = Math.PI / 2 });
            return g
        }
        let car, orig, pos = new T.Vector3(4, 0, -40), vel = new T.Vector3(), head = 0, steer = 0;
        function build() { if (car) sc.remove(car); load(); car = makeCar(sel, cfg); sc.add(car); orig = car.userData.body.geometry.attributes.position.array.slice(); car.position.copy(pos); car.rotation.y = head }
        // cockpit
        const cock = new T.Group(), sw = new T.Group(); sc.add(cock);
        box(1.8, .22, .35, dark, 0, .98, .65, cock); box(.5, .14, .05, M('#000', { emissive: '#1e90ff', emissiveIntensity: .5 }), 0, 1.1, .5, cock);
        for (const s of [-1, 1]) { const p = box(.08, .9, .08, dark, s * .92, 1.4, .45, cock); p.rotation.x = -.6 }
        sw.position.set(.42, 1.03, .4); cock.add(sw); mesh(new T.TorusGeometry(.19, .028, 8, 32), tyre, 0, 0, 0, sw); box(.36, .05, .03, tyre, 0, 0, 0, sw);
        const dc = document.createElement('canvas'); dc.width = 256; dc.height = 96; const dx = dc.getContext('2d'), dt = new T.CanvasTexture(dc);
        mesh(new T.PlaneGeometry(.34, .13), new T.MeshBasicMaterial({ map: dt }), .42, 1.17, .55, cock).rotation.y = Math.PI;
        const hl = new T.SpotLight('#fff', 0, 70, .6, .6); sc.add(hl, hl.target);
        // traffic
        const traf = []; for (let i = 0; i < 18; i++) {
            const t = makeCar(i % 5, { paint: '#' + new T.Color().setHSL(R(), .5, .45).getHexString(), rim: '#999', lamp: '#fff', finish: 'metal', wheel: '5', tint: '0.75', spoiler: 'none', kit: 'std', plate: 'TRF ' + i }); sc.add(t);
            traf.push({ m: t, ax: i % 2, line: L[(R() * 5) | 0], d: R() < .5 ? 1 : -1, s: -190 + i * 21, v: 0, max: 9 + R() * 7 })
        }
        // rain, nitro flame
        const rg = new T.BufferGeometry(), ra = new Float32Array(3600); for (let i = 0; i < 3600; i++)ra[i] = (i % 3 == 1) ? R() * 25 : (R() - .5) * 60; rg.setAttribute('position', new T.BufferAttribute(ra, 3));
        const rain = new T.Points(rg, new T.PointsMaterial({ color: '#bcd', size: .09, transparent: true, opacity: .7 })); sc.add(rain);
        const flames = [-1, 1].map(() => new T.Mesh(new T.ConeGeometry(.13, 1, 10), new T.MeshBasicMaterial({ color: '#39a0ff', transparent: true, opacity: .8, blending: T.AdditiveBlending }))); flames.forEach(f => { sc.add(f) });
        const WX = ['Sunny', 'Cloudy', 'Heavy rain', 'Dense fog', 'Light rain', 'Morning mist'], wet = () => wx == 2 || wx == 4;
        const skyG = new T.SphereGeometry(600, 24, 12); skyG.setAttribute('color', new T.BufferAttribute(new Float32Array(skyG.attributes.position.count * 3), 3));
        const sky = new T.Mesh(skyG, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, toneMapped: false, depthWrite: false })), orb = new T.Mesh(new T.SphereGeometry(12, 16, 8), new T.MeshBasicMaterial({ color: '#fff6d8', fog: false, toneMapped: false })); sky.renderOrder = -1; sc.add(sky, orb);
        const beams = new T.Group(), beamG = new T.ConeGeometry(2.6, 14, 24, 1, true); beamG.rotateX(-Math.PI / 2); beamG.translate(0, 0, 7); const beamM = new T.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: .05, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
        for (const s of [-1, 1]) { const b = new T.Mesh(beamG, beamM); b.position.set(s * .6, .7, 2.4); b.rotation.x = .04; beams.add(b) } sc.add(beams);
        const fogT = { near: 80, far: 450 };
        function env() {
            const C = h => { const c = new T.Color(h); return quality && comp ? c.convertSRGBToLinear() : c };
            const col = C(night ? '#070b16' : ['#b9d3f2', '#8b95a3', '#59636f', '#b6bcc2', '#7e8894', '#e3d3c4'][wx]), top = C(night ? '#01030a' : ['#2f6fce', '#66717f', '#343c47', '#a4abb3', '#56616f', '#8fa9c9'][wx]);
            sc.fog.color.copy(col); fogT.near = [80, 70, 20, 4, 45, 10][wx]; fogT.far = [520, 400, 190, 75, 300, 150][wx];
            const p = skyG.attributes.position, c = skyG.attributes.color, q = new T.Color(); for (let i = 0; i < p.count; i++) { q.copy(col).lerp(top, Math.sqrt(cl(p.getY(i) / 450, 0, 1))); c.setXYZ(i, q.r, q.g, q.b) } c.needsUpdate = true;
            sun.color.set(wx == 5 ? '#ffc58a' : night ? '#9db8ff' : '#fff0d6'); sun.intensity = night ? .25 : [2, .8, .4, .45, .6, 1.2][wx]; hemi.intensity = night ? .25 : .65; orb.visible = night || wx == 0 || wx == 5; orb.material.color.set(night ? '#cdd8ff' : '#fff6d8');
            rain.visible = wet(); rg.setDrawRange(0, wx == 2 ? 1200 : 350); roadM.roughness = wet() ? .55 : .92; roadM.metalness = wet() ? .5 : 0; roadM.roughnessMap = wet() ? puddle : null; roadM.needsUpdate = true; beams.visible = night || wx > 1; beamM.opacity = wx == 3 || wx == 5 ? .09 : .035; if (bloom) bloom.strength = night ? .8 : .22;
            bm.forEach(m => m.emissiveIntensity = night ? .9 : .04); lampM.emissiveIntensity = night ? 2 : 0; hl.intensity = night || wx > 1 ? 2.2 : 0
        }
        const puffC = document.createElement('canvas'); puffC.width = puffC.height = 64; { const x = puffC.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) }
        const puffT = new T.CanvasTexture(puffC), puffs = []; for (let i = 0; i < 140; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false })); s.visible = false; sc.add(s); puffs.push({ s, life: 0, max: 1, v: new T.Vector3(), size: 1, op: 1 }) }
        let pi = 0; function emit(x, y, z, col, size, life, op, vy) { const q = puffs[pi++ % 140]; q.s.position.set(x, y, z); q.s.material.color.set(col); q.life = q.max = life; q.size = size; q.op = op; q.v.set((R() - .5) * 1.5 + .6, vy, (R() - .5) * 1.5); q.s.visible = true }
        const drops = document.createElement('canvas'); drops.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none'; document.body.insertBefore(drops, $('menu')); drops.width = 640; drops.height = 360; const dr = drops.getContext('2d');
        function effects(dt, fp) {
            sc.fog.near += (fogT.near - sc.fog.near) * Math.min(1, 2 * dt); sc.fog.far += (fogT.far - sc.fog.far) * Math.min(1, 2 * dt); sky.position.copy(cam.position); orb.position.set(cam.position.x + 220, cam.position.y + 260, cam.position.z + 150); beams.position.copy(pos); beams.rotation.y = head;
            if (mode != 'pause') {
                for (const q of puffs) { if (!q.s.visible) continue; q.life -= dt; if (q.life <= 0) { q.s.visible = false; continue } const k = q.life / q.max; q.s.position.addScaledVector(q.v, dt); q.s.scale.setScalar(q.size * (2 - k)); q.s.material.opacity = q.op * k }
                if (wet() && R() < (wx == 2 ? .8 : .3)) emit(pos.x + (R() - .5) * 16, .08, pos.z + (R() - .5) * 16, '#cfe0ff', .15, .2, .7, .5)
            }
            dr.globalCompositeOperation = 'destination-out'; dr.fillStyle = 'rgba(0,0,0,' + (wet() && fp ? .025 : .2) + ')'; dr.fillRect(0, 0, 640, 360); dr.globalCompositeOperation = 'source-over';
            if (wet() && fp && R() < (wx == 2 ? .8 : .25)) { const x = R() * 640, y = R() * 250, r = 1 + R() * 3; dr.fillStyle = 'rgba(190,215,240,.4)'; dr.beginPath(); dr.ellipse(x, y, r, r * 1.3, 0, 0, 7); dr.fill(); dr.fillStyle = 'rgba(255,255,255,.7)'; dr.fillRect(x - 1, y - r * .6, 1.5, 1.5) }
        }
        // audio
        let ac, eng, eg, skg, amb, master;
        function audio() {
            if (ac) { ac.resume(); return } ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.connect(ac.destination); master.gain.value = muted ? 0 : 1;
            eng = ac.createOscillator(); eng.type = 'sawtooth'; const f = ac.createBiquadFilter(); f.frequency.value = 500; eg = ac.createGain(); eg.gain.value = 0; eng.connect(f).connect(eg).connect(master); eng.start();
            const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++)d[i] = R() * 2 - 1;
            const noise = (type, fr) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; const q = ac.createBiquadFilter(); q.type = type; q.frequency.value = fr; const g = ac.createGain(); g.gain.value = 0; s.connect(q).connect(g).connect(master); s.start(); return g };
            skg = noise('bandpass', 1800); amb = noise('lowpass', 600)
        }
        function blip(f, t, v, type) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f, ac.currentTime); o.frequency.exponentialRampToValueAtTime(f / 4, ac.currentTime + t); g.gain.setValueAtTime(v, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + t); o.connect(g).connect(master); o.start(); o.stop(ac.currentTime + t) }
        // damage
        let cool = 0;
        function hit(sp, nx, nz) {
            if (sp < 4 || cool > 0) return; cool = .5; hp = Math.max(0, hp - sp * .8); blip(140, .35, Math.min(.5, sp / 40));
            const lx = -(nx * Math.cos(head) - nz * Math.sin(head)), lz = -(nx * Math.sin(head) + nz * Math.cos(head)), g = car.userData.body.geometry, p = g.attributes.position, hx = lx * CARS[sel][7] / 2, hz = lz * CARS[sel][6] / 2;
            const dents = {}; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x - hx, z - hz); if (d < 1.4) { const k = x.toFixed(2) + p.getY(i).toFixed(2) + z.toFixed(2), f = dents[k] || (dents[k] = (1.4 - d) * Math.min(sp, 30) / 100 * R()); p.setX(i, x - lx * f); p.setZ(i, z - lz * f) } }
            p.needsUpdate = true; g.computeVertexNormals(); car.userData.body.material.roughness = Math.min(.9, .28 + (100 - hp) / 130)
        }
        function repair() { hp = 100; build(); $('msg').textContent = 'Car repaired.' }
        // input
        const K = {}, MAP = { KeyW: 'u', ArrowUp: 'u', KeyS: 'd', ArrowDown: 'd', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', Space: 'h', ShiftLeft: 'n', ShiftRight: 'n' };
        const act = { cam() { camMode ^= 1 }, wx() { wx = (wx + 1) % 6; env() }, day() { night ^= 1; env() }, pause() { show('pause') }, reset() { pos.set(4, 0, -40); vel.set(0, 0, 0); head = 0 } };
        addEventListener('keydown', e => { if (e.target.tagName == 'INPUT') return; if (e.code == 'Escape') return mode == 'drive' ? show('pause') : mode == 'pause' && show('drive'); if (mode != 'drive') return; if (MAP[e.code]) { K[MAP[e.code]] = 1; e.preventDefault() } if (e.code == 'KeyC') act.cam(); if (e.code == 'KeyR') act.reset() });
        addEventListener('keyup', e => K[MAP[e.code]] = 0); addEventListener('blur', () => { for (const k in K) K[k] = 0 });
        document.querySelectorAll('[data-k]').forEach(b => { b.onpointerdown = e => { e.preventDefault(); b.setPointerCapture(e.pointerId); K[b.dataset.k] = 1 }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => K[b.dataset.k] = 0 });
        document.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { act[b.dataset.a](); b.blur() });
        function show(m) { mode = m; for (const k in K) K[k] = 0; $('menu').hidden = m != 'menu'; $('garage').hidden = m != 'garage'; $('pause').hidden = m != 'pause'; $('hud').style.display = m == 'drive' ? 'block' : 'none'; if (document.activeElement) document.activeElement.blur(); if (ac && m != 'drive') { eg.gain.value = skg.gain.value = amb.gain.value = 0 } }
        function pick(i) { sel = i; build();[...$('cars').children].forEach((b, j) => b.className = j == i ? 'on' : ''); const c = CARS[i]; $('stat').textContent = `Top speed ${c[1]} km/h, acceleration ${c[2]}, handling ${c[3]}, braking ${c[4]}`; fill() }
        const F = ['paint', 'rim', 'lamp', 'finish', 'wheel', 'tint', 'spoiler', 'kit', 'plate'];
        function fill() { F.forEach(f => $(f).value = cfg[f]) }
        F.forEach(f => $(f).oninput = () => { store[sel] = Object.assign({}, cfg, { [f]: $(f).value }); build() });
        CARS.forEach((c, i) => { const b = document.createElement('button'); b.textContent = c[0]; b.onclick = () => pick(i); $('cars').append(b) });
        $('play').onclick = () => { audio(); show('drive') }; $('gar').onclick = $('pg').onclick = () => { $('msg').textContent = ''; show('garage') };
        $('back').onclick = () => show('menu'); $('res').onclick = () => { audio(); show('drive') }; $('pm').onclick = () => show('menu'); $('fix').onclick = repair;
        $('save').onclick = () => { store[sel] = cfg; try { localStorage.setItem('udsim', JSON.stringify(store)); $('msg').textContent = 'Setup saved.' } catch (e) { $('msg').textContent = 'This browser blocked saving.' } };
        $('qual').onclick = () => { quality ^= 1; sun.castShadow = !!quality; size(); env(); $('qual').textContent = 'Quality: ' + (quality ? 'high' : 'low') };
        $('mute').onclick = () => { muted = !muted; if (master) master.gain.value = muted ? 0 : 1; $('mute').textContent = 'Sound: ' + (muted ? 'off' : 'on') };
        $('dist').onclick = () => { camD = (camD + 1) % 3; $('dist').textContent = 'Camera distance: ' + ['near', 'mid', 'far'][camD] };
        // loop
        let last = performance.now(), time = 0, gearWas = 1; const camP = new T.Vector3(0, 5, -50);
        function drive(dt) {
            const c = CARS[sel], fx = Math.sin(head), fz = Math.cos(head); let f = vel.x * fx + vel.z * fz, lx = vel.x - fx * f, lz = vel.z - fz * f;
            const boost = K.n && nitro > 0 && K.u, top = c[1] / 3.6 * (boost ? 1.18 : 1) * (.6 + hp / 250);
            nitro = cl(nitro + (boost ? -28 : 7) * dt, 0, 100);
            if (K.u) f += (f < 0 ? c[4] : c[2] * (boost ? 1.9 : 1) * Math.max(0, 1 - f / top)) * dt;
            if (K.d) f -= (f > .5 ? c[4] : f > -12 ? 8 : 0) * dt;
            f -= f * (K.u ? .02 : .25) * dt; if (K.h) f -= Math.sign(f) * Math.min(Math.abs(f), 12 * dt);
            const grip = Math.exp(-(K.h ? 1.2 : c[5] * (wet() ? .5 : 1)) * dt); lx *= grip; lz *= grip;
            steer += (((K.l ? 1 : 0) - (K.r ? 1 : 0)) - steer) * Math.min(1, 8 * dt);
            head += steer * c[3] * cl(f / 9, -1, 1) * (1 / (1 + Math.abs(f) / 45)) * (K.h ? 1.5 : 1) * dt;
            vel.set(fx * f + lx, 0, fz * f + lz); pos.addScaledVector(vel, dt); dist += vel.length() * dt;
            for (const [x, z, r] of solids) { const dx = pos.x - x, dz = pos.z - z, ox = r + 1.5 - Math.abs(dx), oz = r + 1.5 - Math.abs(dz); if (ox > 0 && oz > 0) { const a = ox < oz, s = Math.sign(a ? dx : dz) || 1; hit(Math.abs(a ? vel.x : vel.z), a ? s : 0, a ? 0 : s); if (a) { pos.x += s * ox; vel.x *= -.25 } else { pos.z += s * oz; vel.z *= -.25 } } }
            for (const a of ['x', 'z']) if (Math.abs(pos[a]) > 198) { hit(Math.abs(vel[a]), a == 'x' ? -Math.sign(pos.x) : 0, a == 'z' ? -Math.sign(pos.z) : 0); pos[a] = cl(pos[a], -198, 198); vel[a] *= -.3 }
            for (const t of traf) { const dx = pos.x - t.m.position.x, dz = pos.z - t.m.position.z, d = Math.hypot(dx, dz); if (d < 3.2 && d > 0) { const nx = dx / d, nz = dz / d; hit(vel.length() + t.v * .5, nx, nz); pos.x += nx * (3.2 - d); pos.z += nz * (3.2 - d); vel.multiplyScalar(.7); t.v = 0 } }
            const u = car.userData; car.position.copy(pos); car.rotation.set(0, head, 0);
            u.body.position.y = u.cab.position.y = Math.sin(time * 14) * Math.min(.012, Math.abs(f) / 3000); u.cab.rotation.z = u.body.rotation.z = steer * cl(f / 600, -.05, .05);
            u.wheels.forEach(w => { w.sp.rotation.x += f / w.r * dt; if (w.front) w.p.rotation.y = steer * .45 });
            u.tail.emissiveIntensity = K.d ? 2.5 : .7; u.rev.emissiveIntensity = f < -.5 ? 2 : 0; const blink = time % .8 < .4 ? 2.5 : 0; u.ind[0].emissiveIntensity = K.l ? blink : 0; u.ind[1].emissiveIntensity = K.r ? blink : 0;
            const sp = Math.abs(f), slip = Math.hypot(lx, lz) > 2.5 || (K.h && sp > 8) || (K.d && f > 25), rear = () => { const s = R() < .5 ? -.85 : .85; return [pos.x - fx * c[6] * .36 + fz * s, .25, pos.z - fz * c[6] * .36 - fx * s] };
            if (slip && !wet()) emit(...rear(), '#d8d8d8', .9, 1.2, .45, .8); if (wet() && sp > 8) { emit(...rear(), '#c4d4e4', .6, .5, .35, 1.8); emit(...rear(), '#c4d4e4', .6, .5, .35, 1.8) }
            if (!wet() && sp > 20 && R() < .4) emit(...rear(), '#a8987c', .5, .9, .22, .4); if (K.u && R() < .3) emit(pos.x - fx * (c[6] / 2 + .2), .45, pos.z - fz * (c[6] / 2 + .2), '#999', .25, .7, .25, .3);
            flames.forEach((m, i) => { m.visible = !!boost; m.position.set((i - .5) * .9, .45, -c[6] / 2 - .6); m.position.applyAxisAngle(car.up, head).add(pos); m.rotation.set(-Math.PI / 2, 0, 0); m.rotation.order = 'YXZ'; m.rotation.y = head; m.scale.y = .7 + R() });
            const kmh = Math.abs(f) * 3.6, g = f < -.5 ? 'R' : kmh < 1 ? 'N' : Math.min(8, 1 + (kmh / 42 | 0)), rpm = 800 + (typeof g == 'number' ? (kmh % 42) / 42 * 5500 + (g > 1 ? 1200 : 0) : kmh * 60);
            if (g !== gearWas) { if (g > 1) blip(220, .12, .12, 'triangle'); gearWas = g }
            if (boost && !u.boost) blip(900, .6, .2, 'sawtooth'); u.boost = boost;
            if (ac) { eng.frequency.value = 35 + rpm / 38 + (boost ? 40 : 0); eg.gain.value = hp > 0 ? .05 + (K.u ? .07 : 0) : 0; skg.gain.value = Math.hypot(lx, lz) > 3 || (K.d && f > 20) ? .12 : 0; amb.gain.value = .02 + (wet() ? .09 : 0) + kmh / 4000 }
            $('v').textContent = Math.round(kmh); $('gear').textContent = 'Gear ' + g; $('rpm').style.width = cl(rpm / 80, 0, 100) + '%'; $('nit').style.width = nitro + '%'; $('hp').style.width = hp + '%';
            $('inf').innerHTML = `${c[0]}<br>${camMode ? 'Cockpit' : 'Chase'} camera<br>${WX[wx]}, ${night ? 'night' : 'day'}<br>${(dist / 1000).toFixed(2)} km<br>Engine ${boost ? 'boosting' : 'running'}<br>${hp > 70 ? 'Good condition' : hp > 35 ? 'Damaged' : 'Heavily damaged'}`;
            dx.fillStyle = '#05080c'; dx.fillRect(0, 0, 256, 96); dx.fillStyle = '#fff'; dx.font = 'bold 56px sans-serif'; dx.fillText(Math.round(kmh), 20, 64); dx.font = '20px sans-serif'; dx.fillText('km/h  ' + g, 150, 62); dx.fillStyle = '#1e90ff'; dx.fillRect(10, 80, rpm / 8000 * 236, 8); dt.needsUpdate = true;
            cam.fov = 62 + kmh / 22 + (boost ? 9 : 0); cam.updateProjectionMatrix();
        }
        function moveTraffic(dt) {
            const ph = time % 18, green = [ph >= 9 && ph < 17, ph < 8];
            sig[0].emissive.set(green[0] ? '#0f4' : '#f21'); sig[1].emissive.set(green[1] ? '#0f4' : '#f21');
            for (const t of traf) {
                const x = t.ax ? t.s : t.line - 4 * t.d, z = t.ax ? t.line + 4 * t.d : t.s, fx = t.ax ? t.d : 0, fz = t.ax ? 0 : t.d; let stop = false;
                for (const q of L) { const gap = (q - t.s) * t.d - 11; if (gap > 0 && gap < 2 + t.v && !green[t.ax ? 1 : 0]) stop = true }
                for (const o of [...traf.map(o => o.m.position), pos]) { const rx = o.x - x, rz = o.z - z, a = rx * fx + rz * fz; if (a > 1 && a < 10 && Math.abs(rx * fz - rz * fx) < 2.2) stop = true }
                t.v = cl(t.v + (stop ? -22 : 5) * dt, 0, t.max); t.s += t.v * t.d * dt; if (Math.abs(t.s) > 196) t.s = -Math.sign(t.s) * 196;
                t.m.position.set(x, 0, z); t.m.rotation.y = Math.atan2(fx, fz); t.m.userData.wheels.forEach(w => w.sp.rotation.x += t.v / w.r * dt)
            }
        }
        function frame(now) {
            requestAnimationFrame(frame); const dt = Math.min(.033, (now - last) / 1000); last = now; cool -= dt;
            if (mode != 'pause') { time += dt; moveTraffic(dt) } if (mode == 'drive') drive(dt);
            const fp = camMode && mode == 'drive', fx = Math.sin(head), fz = Math.cos(head); car.userData.cab.visible = !fp; cock.visible = !!fp; cock.position.copy(pos); cock.rotation.y = head; sw.rotation.z = -steer * 1.8;
            $('crack').style.display = mode == 'drive' && hp < 55 ? 'block' : 'none';
            if (fp) { cam.position.set(.42, 1.42 + (CARS[sel][8] - 1) * .6, -.25).applyAxisAngle(car.up, head).add(pos); cam.lookAt(pos.x + fx * 20 + fz * .4, 1.05, pos.z + fz * 20 - fx * .4) }
            else if (mode == 'drive' || mode == 'pause') { const d = [6, 8.5, 12][camD]; camP.lerp(new T.Vector3(pos.x - fx * d, d * .38, pos.z - fz * d), 1 - Math.exp(-6 * dt)); cam.position.copy(camP); const s = vel.length() / 1500 * (K.n ? 2.5 : 1); cam.position.x += (R() - .5) * s; cam.position.y += (R() - .5) * s; cam.lookAt(pos.x, 1, pos.z) }
            else { const a = time * .25, d = innerWidth < 700 ? 11 : 8; cam.fov = 50; cam.updateProjectionMatrix(); cam.position.set(pos.x + Math.sin(a) * d, 2.6, pos.z + Math.cos(a) * d); cam.lookAt(pos.x + (innerWidth < 700 ? 0 : -Math.cos(a) * 2), innerWidth < 700 ? -1.5 : .7, pos.z + (innerWidth < 700 ? 0 : Math.sin(a) * 2)) }
            hl.position.set(pos.x + fx * 2, 1, pos.z + fz * 2); hl.target.position.set(pos.x + fx * 18, 0, pos.z + fz * 18);
            sun.position.set(pos.x + 30, 60, pos.z + 20); sun.target.position.copy(pos);
            if (rain.visible) { rain.position.set(pos.x, 0, pos.z); for (let i = 1; i < 3600; i += 3) { ra[i] -= 28 * dt; if (ra[i] < 0) ra[i] += 25 } rg.attributes.position.needsUpdate = true }
            effects(dt, fp); if (comp && quality) comp.render(); else ren.render(sc, cam)
        }
        pick(0); env(); requestAnimationFrame(frame);
