// İlay Airlines — integrator: boot, main loop, cameras, time acceleration, adaptive quality, view switching, picking.
'use strict';
const V = { renderer: null, scene: null, inScene: null, cam: null, org: { x: 0, y: 0, z: 0 }, view: 'takip', dt: 0, t: 0, sunDir: new THREE.Vector3(0, 1, 0), sunCol: new THREE.Color(1, 1, 1), sunLight: null, hemi: null, q: 1, px: 1, shake: 0, w: 1, h: 1 };
const TIME = { k: 1, want: 1, paused: false };

const MAIN = (() => {
  const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), qS = new THREE.Quaternion(), qC = new THREE.Quaternion(), tmp = v3(), tmp2 = v3(), eul = new THREE.Euler(0, 0, 0, 'YXZ');
  const has = n => typeof n !== 'undefined';
  let plane = null, cockpit = null, cabin = null, inRoot = null, mode = 'menu', last = 0, acc = 0, loadedFor = '', booted = false, frame = 0, noGL = false;
  // free-look angles per view, chase distance, smoothed values
  const look = { yaw: 0, pitch: 0, zoom: 1, idle: 9 }, cam = { yaw: 0, pit: 0, pos: v3(), init: false, fly: null, sh: v3(), shR: v3(), menuA: 0, ex: 0, exi: false };
  const perf = { ms: 16, n: 0, t: 0, scale: 1, min: .55, cool: 0 };
  const VIEWS = ['kokpit', 'takip', 'kanat', 'kabin', 'yolcu', 'kule', 'gecis', 'yorunge'], CAB = { kanat: 1, kabin: 1, yolcu: 1 };

  // ------------------------------------------------------------ boot
  async function boot() {
    const c = document.getElementById('c');
    try { V.renderer = new THREE.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance', stencil: false }); } catch (e) { noGL = true; }
    if (noGL || !V.renderer) { try { UI.init({}); } catch (e) { } if (UI.fatal) UI.fatal('Bu cihazda 3B görüntü açılamadı. Tarayıcını güncelleyip ya da başka bir tarayıcıyla yeniden dene.'); return; }
    const r = V.renderer; r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    V.scene = new THREE.Scene(); V.inScene = new THREE.Scene(); V.cam = new THREE.PerspectiveCamera(60, 1, 1, 260000); V.cam.rotation.order = 'YXZ';
    inRoot = new THREE.Group(); V.inScene.add(inRoot);
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); TIME.paused = true; if (UI.fatal) UI.fatal('Ekran kartı bağlantısı koptu. Sayfayı yenile; kaydın duruyor.'); });
    UI.init({}); resize(); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 300)); pointer(c);
    const gest = () => { SND.init(); }; for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, gest, { passive: true });
    document.addEventListener('visibilitychange', () => { last = 0; if (document.hidden && mode === 'fly' && !TIME.paused) pause(true); });
    if (UI.loading) UI.loading(.1, 'Türkiye haritası yükleniyor');
    try { await ASSETS.boot(); } catch (e) { if (UI.fatal) UI.fatal('Harita dosyaları yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.'); return; }
    if (UI.loading) UI.loading(.45, 'Gökyüzü ve arazi hazırlanıyor');
    await WORLD.init(V); WORLD.lights(V.inScene); restore();
    await menuScene(); booted = true;
    if (UI.loading) UI.loading(1, ''); requestAnimationFrame(loop);
  }
  function restore() {
    let d = null; try { d = (window.claude && window.claude.hot && window.claude.hot.data && window.claude.hot.data.save) || JSON.parse(localStorage.getItem('ilay-airlines-v1') || 'null'); } catch (e) { }
    try { if (d) OPS.load(d); } catch (e) { console.error('kayıt', e); }
  }
  function save() { let d; try { d = OPS.save(); localStorage.setItem('ilay-airlines-v1', JSON.stringify(d)); } catch (e) { } return d; }

  // ------------------------------------------------------------ scenes
  const tick0 = () => new Promise(r => setTimeout(r, 0));
  /** aircraft on the apron at dusk behind the title */
  async function menuScene() {
    mode = 'menu'; TIME.k = TIME.want = 1; TIME.paused = false;
    const t = (typeof CAREER !== 'undefined' && CAREER.sonTip) || 'b738', a = APTS.LTFM; S = newState(t);
    WX.set('parcali', { tod: 19.6, doy: 190, wind: 4, wdir: 330 });
    const st = a.stands.find(s => s.size === 'E') || a.stands[0]; parkAt(a, st); await loadApt('LTFM');          // stand first, so the airport leaves it free
    parkAt(a, st); S.lt.beacon = 1; S.lt.cabin = 1; S.lt.logo = 1; setView('menu'); buildPlane(); cam.menuA = 0; loadedFor = 'menu';
  }
  function parkAt(a, st) {
    const h = st.hdg * D2R, x = a.x + st.dx - Math.sin(h) * -S.ac.zN * 1, z = a.z + st.dz + Math.cos(h) * -S.ac.zN * 1;
    FDM.place({ x, z, onGround: true, hdg: st.hdg, ias: 0, flap: 0, gear: 1 }); S.ctl.park = 1; for (const e of S.eng) { e.on = 0; e.n1 = 0; e.n2 = 0; } S.ctl.thr = S.ctl.thr.map(() => 0);
  }
  async function loadApt(icao) { try { await ASSETS.apt(icao); } catch (e) { } await Promise.all([Promise.resolve(WORLD.load && WORLD.load(icao)).catch(e => console.error(e)), Promise.resolve(AIRPORT.load(icao)).catch(e => console.error(e))]); }
  const drop = g => { if (!g) return; if (g.parent) g.parent.remove(g); if (g.userData.dispose) g.userData.dispose(); else g.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(k => { if (k.map) k.map.dispose(); k.dispose(); }); }); };
  function buildPlane() { drop(plane); plane = PLANES.make(S.type, { lod: V.q > 0 ? 0 : 1, reg: (typeof FLT !== 'undefined' && FLT && FLT.reg) || 'TC-ILA', livery: 'ilay' }); V.scene.add(plane); }
  function buildInterior() {
    const v = V.view;
    if (v === 'kokpit') { if (!cockpit || cockpit.userData.type !== S.type) { drop(cockpit); cockpit = COCKPIT.make(S.type); cockpit.userData.type = S.type; inRoot.add(cockpit); } }
    else if (CAB[v]) { if (!cabin || cabin.userData.type !== S.type || cabin.userData.flt !== FLT) { drop(cabin); cabin = CABIN.make(S.type); cabin.userData.type = S.type; cabin.userData.flt = FLT; inRoot.add(cabin); } }
    if (cockpit) cockpit.visible = v === 'kokpit'; if (cabin) cabin.visible = !!CAB[v];
  }

  // ------------------------------------------------------------ flight start
  /** cfg: {flight} for a career flight, otherwise the options of OPS.quick */
  async function start(cfg) {
    if (UI.loading) UI.loading(.15, 'Uçak hazırlanıyor'); mode = 'load'; await tick0();
    try {
      if (cfg && cfg.flight) OPS.start(cfg.flight); else OPS.quick(cfg || {});
      PILOT.on = false;      // every flight starts in the player's hands
      const near = [FLT.from, FLT.to].filter((v, i, l) => v && l.indexOf(v) === i), first = GEO.near(S.x, S.z).icao;
      if (UI.loading) UI.loading(.35, 'Havalimanı kuruluyor'); await loadApt(near.includes(first) ? first : near[0]);
      if (FDM.derive) FDM.derive();
      if (UI.loading) UI.loading(.7, 'Uçak hazırlanıyor'); await tick0(); drop(cockpit); drop(cabin); cockpit = cabin = null; buildPlane(); await tick0();
      cam.init = false; look.yaw = look.pitch = 0; look.zoom = 1; mode = 'fly'; TIME.k = TIME.want = 1; TIME.paused = false; acc = 0; last = 0;
      setView((cfg && cfg.view) || 'kokpit'); loadedFor = FLT.from + FLT.to;
      if (UI.loading) UI.loading(1, '');
    } catch (e) { console.error(e); if (UI.loading) UI.loading(1, ''); if (UI.note) UI.note('Uçuş açılamadı, menüye dönüldü.', 'kotu'); await menu(); }
  }
  async function menu() { save(); if (UI.loading) UI.loading(.3, 'Aprona dönülüyor'); await tick0(); drop(cockpit); drop(cabin); cockpit = cabin = null; if (AIRPORT.guide) AIRPORT.guide(null); if (AIRPORT.gates) AIRPORT.gates(null); await menuScene(); if (UI.loading) UI.loading(1, ''); }
  function pause(b) { TIME.paused = b === undefined ? !TIME.paused : !!b; last = 0; if (UI.paused) UI.paused(TIME.paused); if (TIME.paused) save(); }
  function timeK(k) { TIME.want = k; }
  function setView(v) { V.view = v; cam.init = cam.exi = false; look.yaw = look.pitch = 0; look.zoom = 1; cam.fly = null; buildInterior(); BUS.emit('view', v); }
  function quality(q) { if (q === 'oto' || q === undefined) { perf.auto = true; return; } perf.auto = false; applyQ(q | 0); }
  function applyQ(q) { if (V.q === q) return; if (cockpit && (q === 0) !== (V.q === 0)) { drop(cockpit); cockpit = null; } V.q = q; for (const m of [WORLD, AIRPORT]) if (m.setQuality) m.setQuality(q); V.renderer.shadowMap.enabled = q > 0; resize(); }
  function resize() { const c = V.renderer.domElement, w = Math.max(1, innerWidth), h = Math.max(1, innerHeight), pr = Math.min(devicePixelRatio || 1, V.q === 2 ? 2 : V.q === 1 ? 1.6 : 1.1) * perf.scale; V.w = w; V.h = h; V.px = pr; V.renderer.setPixelRatio(pr); V.renderer.setSize(w, h, false); c.style.width = w + 'px'; c.style.height = h + 'px'; V.cam.aspect = w / h; }

  // ------------------------------------------------------------ simulation
  const H = 1 / 60;
  function kMax() { if (S.gnd || S.ra < 1500) return S.gnd && S.gs < 40 ? 4 : 2; if (S.ra < 5000) return 4; if (S.ra < 10000) return 8; return 32; }
  function simulate(dt) {
    TIME.k = Math.min(TIME.want, kMax()); if (S.crash) TIME.k = 1;
    acc = Math.min(acc + dt * TIME.k, .1 * TIME.k); let n = 0; const t0 = performance.now();
    while (acc >= H) {
      WX.tick(H, S.x, S.y, S.z);
      if (!S.crash) { PILOT.step(H); AP.step(H); } FDM.step(H); acc -= H; n++;
      if (!sim.on && (n & 7) === 0 && performance.now() - t0 > 22) { acc = 0; break; }          // slow device: run slower rather than freeze
    }
    OPS.tick(n * H); ATC.tick(n * H);
  }
  /** advance the simulation without drawing (tests, fast skips) */
  function sim(sec, k = 1) { const o = TIME.want; TIME.want = k; sim.on = 1; for (let t = 0; t < sec; t += .05) { acc = 0; if (S.crash && t > 1) break; simulate(.05); frame++; preload(); } TIME.want = o; sim.on = 0; }
  function preload() {
    // bring in the destination when close, drop the origin when far
    if (mode !== 'fly' || (frame % 90)) return;
    const d = APTS[FLT.to], o = APTS[FLT.from];
    if (d && Math.hypot(d.x - S.x, d.z - S.z) < 90000 && preload.done !== FLT) { preload.done = FLT; loadApt(FLT.to); }
    if (o && d && o !== d && Math.hypot(o.x - S.x, o.z - S.z) > 90000 && preload.off !== FLT) { preload.off = FLT; if (AIRPORT.unload) AIRPORT.unload(FLT.from); }
  }

  // ------------------------------------------------------------ cameras. Result: V.org (world camera position), V.cam.quaternion
  const eyeOf = (o, k, d) => (o && o.userData[k]) || d;
  function camera(dt) {
    const c = V.cam, v = V.view, L = S.ac.len; qS.set(S.q.x, S.q.y, S.q.z, S.q.w); let fov = 58, near = 1.5; look.idle += dt;
    // shake: air (turbulence, stall, speedbrake, ground roll) + touchdown impulse
    const rough = clamp((WX.k || 0) * .55 * (S.gnd ? .1 : 1) + (S.stall > .5 ? .5 : 0) + (S.gnd ? Math.min(.25, S.gs / 600) : 0) + (S.spoil > .3 && !S.gnd ? .12 : 0) + V.shake, 0, 1.6); V.shake *= Math.exp(-dt * 3.2);
    const n = f => Math.sin(V.t * f) * .6 + Math.sin(V.t * f * 1.73 + 2) * .4, a = (UI.opt && UI.opt.sarsinti === 0) ? 0 : rough;
    cam.sh.set(n(31) * .012 * a, n(37) * .02 * a + (S.nz - 1) * -.012, n(29) * .008 * a); cam.shR.set(n(27) * .0035 * a, n(23) * .0025 * a, n(33) * .004 * a);
    if (v === 'menu') {
      cam.menuA += dt * .035; const wide = V.w > V.h, A = Math.PI * (wide ? .22 : 1.2) + Math.sin(cam.menuA) * (wide ? .5 : .14), f = S.hdg * D2R, D = L * (wide ? 1.05 : 1.75);          // upright phones: from behind the tail, the terminal and the next stands are close
      V.org.x = S.x + Math.sin(f + A) * D; V.org.z = S.z - Math.cos(f + A) * D; V.org.y = GEO.h(V.org.x, V.org.z) + 2.6 + Math.sin(cam.menuA * .7) * .6 + (wide ? 1 : 5);
      tmp.set(S.x - V.org.x, S.y + 1.5 - V.org.y, S.z - V.org.z); c.position.set(0, 0, 0); c.up.set(0, 1, 0); c.lookAt(tmp); if (wide) c.rotateY(.17); else c.rotateX(-.27); fov = wide ? 42 : 58; near = 2;
    } else if (v === 'kokpit' || CAB[v]) {
      const e = v === 'kokpit' ? eyeOf(cockpit, 'eye', tmp2.set(-.5, 1, -L * .42)) : v === 'kanat' ? eyeOf(cabin, 'eyeWindow', tmp2.set(S.ac.fw / 2 - .5, .6, -2)) : v === 'yolcu' ? eyeOf(cabin, 'eyeFront', tmp2.set(0, .9, -8)) : eyeOf(cabin, 'eyeAisle', tmp2.set(0, .9, 4));
      if (look.idle > 6 && v === 'kokpit') { look.yaw *= Math.exp(-dt * 1.5); look.pitch *= Math.exp(-dt * 1.5); }
      tmp.copy(e).add(cam.sh).applyQuaternion(qS); V.org.x = S.x + tmp.x; V.org.y = S.y + tmp.y; V.org.z = S.z + tmp.z;
      const base = v === 'kanat' ? ((cabin && cabin.userData.eyeWindowYaw !== undefined) ? cabin.userData.eyeWindowYaw : (e.x < 0 ? 1.25 : -1.25)) : v === 'yolcu' ? Math.PI + (V.w < V.h ? .3 : 0) : (v === 'kabin' && cabin && cabin.userData.eyeAisleYaw) || 0;
      eul.set(look.pitch + cam.shR.x + (v === 'kokpit' ? -.09 : (cabin && cabin.userData[v === 'kanat' ? 'eyeWindowPitch' : v === 'yolcu' ? 'eyeFrontPitch' : 'eyeAislePitch']) || -.05), base + look.yaw + cam.shR.y, cam.shR.z); qC.setFromEuler(eul); c.quaternion.copy(qS).multiply(qC); fov = v === 'kokpit' ? (V.w > V.h ? 62 : 74) : v === 'kanat' ? (V.w > V.h ? 60 : 74) : 66; near = v === 'kokpit' ? 1.2 : .8;
    } else if (v === 'takip' || v === 'yorunge') {
      const D = L * (V.w > V.h ? 1.35 : 2.1) * look.zoom, k = 1 - Math.exp(-dt * 2.6);
      if (!cam.init) { cam.yaw = S.hdg; cam.pit = S.pit; cam.init = true; if (v === 'yorunge' && !look.yaw) { look.yaw = -2.5; look.pitch = -.05; } }
      cam.yaw = wrap360(cam.yaw + wrap180((S.gs > 30 && !S.gnd ? S.trk : S.hdg) - cam.yaw) * k); cam.pit = lerp(cam.pit, S.pit * .6, k);
      if (v === 'takip' && look.idle > 5) { look.yaw *= Math.exp(-dt * .8); look.pitch *= Math.exp(-dt * .8); }
      const y = (v === 'takip' ? cam.yaw : 0) * D2R + look.yaw, p0 = clamp((v === 'takip' ? cam.pit * D2R * .5 : 0) + look.pitch - .16, -1.45, .6);
      // on the apron: look over a building that stands between camera and aircraft
      const put = (p, D) => { V.org.x = S.x - Math.sin(y) * Math.cos(p) * D; V.org.z = S.z + Math.cos(y) * Math.cos(p) * D; V.org.y = S.y - Math.sin(p) * D + S.ac.hgt * .22; }, fr = () => S.gnd && S.gs < 45 && AIRPORT.free ? AIRPORT.free(S.x, S.y + 2, S.z, V.org.x, V.org.y, V.org.z) : 1; let ex = 0; put(p0, D); while (ex < .9 && p0 - ex > -1.3 && fr() < 1) put(p0 - (ex += .1), D);
      cam.ex = look.idle > 0 && cam.exi ? lerp(cam.ex, ex, 1 - Math.exp(-dt * 5)) : ex; cam.exi = true; if (cam.ex > .003) { put(p0 - cam.ex, D); const q = fr(); if (q < 1) put(p0 - cam.ex, D * Math.max(.45, q * .96)); } const gh = GEO.h(V.org.x, V.org.z) + 1.7; if (V.org.y < gh) V.org.y = gh;
      tmp.set(S.x - V.org.x, S.y + S.ac.hgt * .16 - V.org.y, S.z - V.org.z); c.position.set(0, 0, 0); c.up.set(0, 1, 0); c.lookAt(tmp); c.rotateX(cam.shR.x * 1.5); c.rotateZ(cam.shR.z * 1.5); fov = 48; near = clamp(Math.min(D * .12, (V.org.y - gh + 1.7) * .9), 1, 12);          // close to the ground the near plane must not cut a hole into it
    } else {
      if (v === 'kule') {
        const ap = GEO.near(S.x, S.z), tw = (ap.bld || []).find(b => b.k === 'kule') || { dx: 300, dz: 300, h: 60 }; V.org.x = ap.x + tw.dx; V.org.z = ap.z + tw.dz; V.org.y = GEO.h(V.org.x, V.org.z) + tw.h + 3;
        if (Math.hypot(S.x - V.org.x, S.z - V.org.z) > Math.min(26000, WX.vis * 1.1 + 300)) { setView('gecis'); return camera(0); }
      } else if (!cam.fly || Math.hypot(S.x - cam.fly.x, S.y - cam.fly.y, S.z - cam.fly.z) > cam.fly.r) {
        const f = S.trk * D2R, sp = Math.max(25, S.gs * KT), d = clamp(sp * 5, 160, 1100), sd = (frame & 1 ? 1 : -1) * clamp(d * .16, 35, 130); cam.fly = { x: S.x + Math.sin(f) * d + Math.cos(f) * sd, z: S.z - Math.cos(f) * d + Math.sin(f) * sd, r: d * 1.35 + 60 }; cam.fly.y = Math.max(GEO.h(cam.fly.x, cam.fly.z) + 2, S.y + S.vy * 5 - clamp(d * .05, 4, 40));
      }
      if (v === 'gecis') { V.org.x = cam.fly.x; V.org.y = cam.fly.y; V.org.z = cam.fly.z; }
      tmp.set(S.x - V.org.x, S.y - V.org.y, S.z - V.org.z); const d = tmp.length(); c.position.set(0, 0, 0); c.up.set(0, 1, 0); c.lookAt(tmp); fov = clamp(2 * Math.atan(L * 1.1 / Math.max(d, L)) * R2D, 2.2, 55) * look.zoom; near = clamp(Math.min(d * .1, (V.org.y - GEO.h(V.org.x, V.org.z)) * .8), 1, 20);
    }
    if (V.w < V.h && v !== 'kule' && v !== 'gecis') fov = Math.min(82, fov * 1.12); c.fov = lerp(c.fov, fov / (v === 'kokpit' || CAB[v] ? look.zoom : 1), cam.fovInit ? .2 : 1); cam.fovInit = true; c.near = near; c.far = 260000; frameView(c); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
  }

  /** the portrait control deck hides the lower part of the canvas: centre the picture in the free part */
  function frameView(c) { let r = null; try { r = mode === 'fly' && UI.viewRect && UI.viewRect(); } catch (e) { } const off = r && r.h < V.h - 4 ? (V.h - r.h) / 2 : 0; cam.off = off; if (off > 1) c.setViewOffset(V.w, V.h, 0, off, V.w, V.h); else if (c.view && c.view.enabled) c.clearViewOffset(); }

  // ------------------------------------------------------------ pointer: look around, pinch/wheel zoom, cockpit clicks
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(x, y, dir) { if (V.view !== 'kokpit' || !cockpit || !cockpit.userData.pick) return null; ndc.set(x / V.w * 2 - 1, 1 - y / V.h * 2); const n = V.cam.near; V.cam.near = .03; V.cam.updateProjectionMatrix(); ray.setFromCamera(ndc, V.cam); ray.near = 0; ray.far = 6; V.cam.near = n; V.cam.updateProjectionMatrix(); const p = cockpit.userData.pick(ray); if (p && dir !== 0) p.act(dir || 1); return p; }
  function lookBy(dx, dy) { const k = .0042 * (V.cam.fov / 60); const s = V.view === 'takip' || V.view === 'yorunge' ? 1 : -1; look.yaw += (s > 0 ? dx : dx) * k * (s > 0 ? 1.4 : 1); look.pitch = clamp(look.pitch + dy * k * (s > 0 ? -1.2 : 1), -1.4, 1.2); look.idle = 0; }
  function zoomBy(f) { look.zoom = clamp(look.zoom * f, V.view === 'takip' || V.view === 'yorunge' ? .45 : .7, V.view === 'takip' || V.view === 'yorunge' ? 5 : 2.6); look.idle = 0; }
  function pointer(c) {
    const P = new Map(); let pd = 0, moved = 0, t0 = 0;
    c.addEventListener('pointerdown', e => { if (UI.grab && UI.grab(e)) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; t0 = performance.now(); try { c.setPointerCapture(e.pointerId); } catch (x) { } });
    c.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (P.size === 1) lookBy(dx, dy); else { const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pd) zoomBy(V.view === 'takip' || V.view === 'yorunge' ? pd / d : d / pd); pd = d; } });
    const up = e => { if (P.delete(e.pointerId) && moved < 8 && performance.now() - t0 < 500 && e.type === 'pointerup') { const p = pick(e.clientX, e.clientY, e.button === 2 || e.shiftKey ? -1 : 1); if (p && UI.picked) UI.picked(p); } pd = 0; };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('wheel', e => { e.preventDefault(); const p = V.view === 'kokpit' && pick(e.clientX, e.clientY, 0); if (p && p.wheel) p.act(e.deltaY < 0 ? 1 : -1); else zoomBy(Math.exp((V.view === 'takip' || V.view === 'yorunge' ? 1 : -1) * e.deltaY * .001)); }, { passive: false });
  }

  // ------------------------------------------------------------ frame
  function loop(now) {
    requestAnimationFrame(loop); if (loop.off) { last = 0; return; } if (!last) last = now; const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, .1); frame++; V.dt = dt; V.t += dt;
    try { step(dt); } catch (e) { if (!loop.err || now - loop.err > 3000) { loop.err = now; console.error(e); } }
    adapt(raw);
  }
  function step(dt) {
    if (mode === 'load') return;
    if (mode === 'fly' && !TIME.paused) { UI.input(dt); simulate(dt); preload(); }
    else if (mode === 'menu') WX.tick(dt, S.x, S.y, S.z);
    render(dt); UI.tick(dt); SND.tick(dt);
  }
  function render(dt) {
    const v = V.view, r = V.renderer, inside = v === 'kokpit' || !!CAB[v]; if (inside) buildInterior(); camera(dt);
    if (mode === 'fly' && FLT) { const help = OPS.helped ? OPS.helped() : true; try { AIRPORT.guide(help ? OPS.guide() : null); AIRPORT.gates(help ? OPS.gates() : null); } catch (e) { if (!render.e) { render.e = 1; console.error(e); } } }
    WORLD.update(dt); AIRPORT.update(dt);
    if (plane) { plane.visible = v !== 'kokpit'; plane.position.set(S.x - V.org.x, S.y - V.org.y, S.z - V.org.z); plane.quaternion.set(S.q.x, S.q.y, S.q.z, S.q.w); plane.userData.update(S, TIME.paused && mode === 'fly' ? 0 : dt, { inside: !!CAB[v], view: v, night: WX.night }); }
    r.clear(); r.render(V.scene, V.cam);
    if (inside) { inRoot.position.set(S.x - V.org.x, S.y - V.org.y, S.z - V.org.z); inRoot.quaternion.set(S.q.x, S.q.y, S.q.z, S.q.w); const o = v === 'kokpit' ? cockpit : cabin; if (o) o.userData.update(S, dt); const c = V.cam, n = c.near, f = c.far; c.near = .03; c.far = 80; c.updateProjectionMatrix(); r.clearDepth(); r.render(V.inScene, c); c.near = n; c.far = f; c.updateProjectionMatrix(); }
  }
  /** keep the frame rate up: first lower the resolution, then the quality level (only when quality is automatic) */
  function adapt(raw) {
    if (raw > .5 || TIME.paused || mode === 'load') return; perf.t += raw; perf.n++; if (perf.t < 2.5) return; const fps = perf.n / perf.t; perf.t = perf.n = 0; V.fps = fps; if (perf.auto === false) return; if (perf.cool-- > 0) return;
    if (fps < 27 && perf.scale > perf.min) { perf.scale = Math.max(perf.min, perf.scale - .15); perf.cool = 1; resize(); } else if (fps < 24 && V.q > 0) { applyQ(V.q - 1); perf.cool = 3; } else if (fps > 56 && perf.scale < 1) { perf.scale = Math.min(1, perf.scale + .08); perf.cool = 3; resize(); }
  }
  BUS.on('placed', () => { if (mode === 'fly' || mode === 'load') { const n = GEO.near(S.x, S.z).icao; preload.off = null; cam.init = false; loadApt(n); } });
  BUS.on('td', d => { V.shake = clamp(Math.abs(d.vs || 0) / 500, .15, 1.6); try { if (UI.opt && UI.opt.titresim !== 0 && navigator.vibrate) navigator.vibrate(clamp(Math.abs(d.vs || 0) / 4, 20, 220)); } catch (e) { } });
  BUS.on('crash', () => { V.shake = 1.6; TIME.want = 1; }); BUS.on('ended', () => save()); BUS.on('lightning', () => { });
  addEventListener('pagehide', () => { if (booted) save(); });
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ save: (() => { try { return OPS.save(); } catch (e) { return null; } })() }));
  return { boot, start, menu, pause, timeK, view: setView, quality, pick, lookBy, zoomBy, VIEWS, save, step, sim, auto(b) { loop.off = !b; }, resize, get mode() { return mode; }, get plane() { return plane; }, get cockpit() { return cockpit; }, get cabin() { return cabin; }, perf, look };
})();
