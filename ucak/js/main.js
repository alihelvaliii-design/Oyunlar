// İlay Airlines — integrator: boot, main loop, cameras, time acceleration, adaptive quality, view switching, picking.
'use strict';
const V = { renderer: null, scene: null, inScene: null, cam: null, org: { x: 0, y: 0, z: 0 }, view: 'takip', dt: 0, t: 0, sunDir: new THREE.Vector3(0, 1, 0), sunCol: new THREE.Color(1, 1, 1), sunLight: null, hemi: null, q: 1, px: 1, shake: 0, w: 1, h: 1 };
const TIME = { k: 1, want: 1, paused: false };

const MAIN = (() => {
  const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), qS = new THREE.Quaternion(), qC = new THREE.Quaternion(), tmp = v3(), tmp2 = v3(), eul = new THREE.Euler(0, 0, 0, 'YXZ');
  const has = n => typeof n !== 'undefined';
  let plane = null, cockpit = null, cabin = null, inRoot = null, mode = 'menu', last = 0, acc = 0, booted = false, frame = 0, noGL = false, frozen = false, run = 0, settle = 0;
  // free-look angles per view, chase distance, smoothed values
  const look = { yaw: 0, pitch: 0, zoom: 1, idle: 9 }, cam = { yaw: 0, pit: 0, rol: 0, pull: 0, init: false, fly: null, sh: v3(), shR: v3(), menuA: 0, ex: 0, exi: false, tx: 0, ty: 0, tz: 0 };
  const perf = { n: 0, t: 0, scale: 1, min: .5, cool: 0, hold: 0, good: 0, az: 0 };
  const VIEWS = ['kokpit', 'takip', 'yorunge', 'kanat', 'kabin', 'yolcu', 'kule', 'gecis', 'kuyruk', 'teker', 'trafik', 'drone'], CAB = { kanat: 1, kabin: 1, yolcu: 1 };
  /** is there a cabin to walk through? (not in the display jet, not in a light aircraft) */
  const cabinOf = t => { const a = AC[t]; return !!a && a.sinif !== 'gosteri' && (a.aisles > 0 || !!(CABIN.LAY && CABIN.LAY[t])); };
  /** the views that make sense for the present aircraft */
  const views = () => VIEWS.filter(v => !CAB[v] || cabinOf(S.type));
  /** size that decides how far cameras stand: 9 m for a Cessna, 80 m for an A380 */
  const size = a => Math.max(a.len, a.span * .8);

  // ------------------------------------------------------------ boot
  async function boot() {
    const c = document.getElementById('c');
    try { V.renderer = new THREE.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance', stencil: false }); } catch (e) { noGL = true; }
    if (noGL || !V.renderer) { try { UI.init({}); } catch (e) { } if (UI.fatal) UI.fatal('Bu cihazda 3B görüntü açılamadı. Tarayıcını güncelleyip ya da başka bir tarayıcıyla yeniden dene.'); return; }
    const r = V.renderer; r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    if (r.debug) r.debug.checkShaderErrors = /^(localhost|127\.)/.test(location.hostname);          // asking for the log of every shader makes the start wait for the graphics card
    V.scene = new THREE.Scene(); V.inScene = new THREE.Scene(); V.cam = new THREE.PerspectiveCamera(60, 1, 1, 260000); V.cam.rotation.order = 'YXZ';
    inRoot = new THREE.Group(); V.inScene.add(inRoot);
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); TIME.paused = true; if (booted) save(); if (UI.fatal) UI.fatal('Telefon ya da tarayıcı oyunun görüntüsünü kapattı. Kaydın duruyor; oyunu yeniden aç.'); });
    UI.init({}); resize(); addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 300)); pointer(c);
    const gest = () => { SND.init(); }; for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, gest, { passive: true });
    document.addEventListener('visibilitychange', () => { last = 0; if (!document.hidden || mode !== 'fly') return; if (REPLAY.on) REPLAY.play(false); else if (!TIME.paused && !frozen) pause(true); });
    UI.loading(.06, 'Türkiye haritası açılıyor');
    // the letters on the aircraft are painted once: give their font a moment, but never wait for a slow font server
    const yazi = (async () => { for (let i = 0; i < 12; i++) { try { const l = await Promise.race([Promise.all(['650 16px Saira', '16px B612', 'bold 16px B612'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2000))]); if (!l || l[0].length) return; } catch (e) { return; } await new Promise(r => setTimeout(r, 200)); } })();
    try { const q = localStorage.getItem('ilay-q'); if (q !== null && perf.auto !== false) V.q = clamp(+q || 0, 0, 1); else if (perf.auto !== false && (navigator.hardwareConcurrency || 8) <= 4 && matchMedia('(pointer:coarse)').matches) V.q = 0; } catch (e) { }
    try { await ASSETS.boot(); } catch (e) { UI.fatal('Harita dosyaları yüklenemedi. İnternet bağlantını kontrol edip yeniden dene.'); return; }
    UI.loading(.3, 'Gökyüzü ve arazi hazırlanıyor'); await tick0();
    try { await WORLD.init(V); } catch (e) { console.error('dünya', e); UI.fatal('Harita dosyaları yüklenemedi. İnternet bağlantını kontrol edip yeniden dene.'); return; } WORLD.lights(V.inScene); V.renderer.shadowMap.enabled = V.q > 0; if (AIRPORT.setQuality) AIRPORT.setQuality(V.q); try { TRAFIK.init(V); } catch (e) { console.error('trafik', e); } sky(); restore();
    UI.loading(.55, 'İstanbul Havalimanı kuruluyor'); await yazi; await tick0(); await menuScene(); UI.loading(.92, 'Işıklar yanıyor'); await tick0(); warm(); booted = true;
    UI.loading(1, ''); requestAnimationFrame(loop);
  }
  function restore() {
    let d = null; try { d = (window.claude && window.claude.hot && window.claude.hot.data && window.claude.hot.data.save) || JSON.parse(localStorage.getItem('ilay-airlines-v1') || 'null'); } catch (e) { }
    try { if (d) OPS.load(d); } catch (e) { console.error('kayıt', e); }
  }
  function save() { let d; try { d = OPS.save(); localStorage.setItem('ilay-airlines-v1', JSON.stringify(d)); } catch (e) { } return d; }

  // ------------------------------------------------------------ scenes
  const tick0 = () => new Promise(r => setTimeout(r, 0));
  /** golden evening on the apron behind the title: service vehicles around the player's aircraft, arrivals and departures on the runway behind it */
  async function menuScene() {
    mode = 'menu'; TIME.k = TIME.want = 1; TIME.paused = false; if (REPLAY.on) REPLAY.stop();
    const t = (typeof CAREER !== 'undefined' && CAREER.sonTip) || 'b738', a = APTS.LTFM; S = newState(AC[t] ? t : 'b738');
    WX.set('acik', { tod: 19.95, doy: 190, wind: 7, wdir: 345, vis: 32000, cl: [{ base: 2100, top: 2700, cov: .22, k: 'cu' }, { base: 7000, top: 7400, cov: .35, k: 'ci' }] });
    const st = a.stands.find(s => s.id === 'A02') || a.stands.find(s => s.size === 'E') || a.stands[0]; parkAt(a, st); await loadApt('LTFM');          // stand first, so the airport leaves it free
    parkAt(a, st); S.lt.beacon = 1; S.lt.cabin = 1; S.lt.logo = 1; setView('menu'); await buildPlane(); cam.menuA = 0; stage.start(a, st);
  }
  function parkAt(a, st) {
    const h = st.hdg * D2R, x = a.x + st.dx - Math.sin(h) * -S.ac.zN * 1, z = a.z + st.dz + Math.cos(h) * -S.ac.zN * 1;
    FDM.place({ x, z, onGround: true, hdg: st.hdg, ias: 0, flap: 0, gear: 1 }); S.ctl.park = 1; for (const e of S.eng) { e.on = 0; e.n1 = 0; e.n2 = 0; } S.ctl.thr = S.ctl.thr.map(() => 0);
  }
  async function loadApt(icao) { try { await ASSETS.apt(icao); } catch (e) { } await Promise.all([Promise.resolve(WORLD.load && WORLD.load(icao)).catch(e => console.error(e)), Promise.resolve(AIRPORT.load(icao)).catch(e => console.error(e))]); }
  const drop = g => { if (!g) return; if (g.parent) g.parent.remove(g); if (g.userData.dispose) g.userData.dispose(); else g.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(k => { if (k.map) k.map.dispose(); k.dispose(); }); }); };
  async function buildPlane() { drop(plane); plane = null; plane = PLANES.make(S.type, { lod: V.q > 0 ? 0 : 1, reg: (typeof FLT !== 'undefined' && FLT && FLT.reg) || 'TC-ILA', livery: 'ilay' }); V.scene.add(plane); }

  /** runway life for the title picture: airliners of other companies land and depart in turn on the runway behind the stand */
  const stage = (() => {
    let on = false, R = null, A = null, act = null, k = 0, gap = 0; const TY = ['a20n', 'b77w', 'b738', 'a359', 'at76', 'b748'], live = [];
    const liv = i => { const l = Object.keys(PLANES.LIV || PLANES.liveries || {}).filter(q => /^x/.test(q)); return l.length ? l[i % l.length] : 'x1'; };
    const other = () => { const l = (TRAFIK.list || []); for (const t of l) if (t.ph !== 'park' && t.ph !== 'taksi' && Math.abs(t.y - A.el) < 500 && at(t.x, t.z)) return true; return false; };
    const at = (x, z) => { const ux = (R.x2 - R.x) / R.len, uz = (R.z2 - R.z) / R.len, dx = x - R.x, dz = z - R.z; return Math.abs(dz * ux - dx * uz) < 150 && dx * ux + dz * uz > -5000 && dx * ux + dz * uz < R.len + 500; };
    function next() {
      const dep = k % 2 === 1; let type = TY[(k >> 1) % TY.length], g = null; if (!AC[type]) type = 'a20n'; try { g = PLANES.make(type, { lod: 2, livery: liv(k), reg: 'TC-XGA' }); } catch (e) { try { g = PLANES.make(type = 'a20n', { lod: 2, livery: 'x1', reg: 'TC-XGA' }); } catch (x) { return; } } k++; if (!g) return;
      const st = newState(type); st.gnd = dep; Object.assign(st.lt, { nav: 1, strobe: 1, beacon: 1, land: 1, logo: 1 }); act = { g, st, dep, s: dep ? 70 : k === 1 ? -1500 : -2900, v: dep ? 0 : 69, h: 0, pit: 0, vy: 0, t: 0 }; V.scene.add(g); live.push(g);
    }
    return {
      start(a, st) { this.stop(); A = a; R = null; let b = 1e9; for (const r of a.rwys) { const w = Math.cos((WX.wdir - r.hdg) * D2R), ux = (r.x2 - r.x) / r.len, uz = (r.z2 - r.z) / r.len, dx = a.x + st.dx - r.x, dz = a.z + st.dz - r.z, l = Math.abs(dz * ux - dx * uz); if (w > 0 && l < b - 5) { b = l; R = r; } } on = !!R; k = 0; gap = 0; },
      stop() { on = false; act = null; for (const g of live) drop(g); live.length = 0; },
      update(dt) {
        if (!on) return; if (!act) { if ((gap -= dt) < 0) { if (other()) gap = 6; else next(); } return; }
        const q = act, a = q.st, ux = (R.x2 - R.x) / R.len, uz = (R.z2 - R.z) / R.len, big = a.ac.len > 50; q.t += dt; let n1 = 40;
        if (q.dep) { if (q.t > 3) q.v = Math.min(86, q.v + (big ? 1.9 : 2.3) * dt); n1 = q.t > 1.5 ? 92 : 45; if (q.v > 72) q.pit = approach(q.pit, 12, 3 * dt); if (q.v > 75) { q.vy = Math.min(10, q.vy + 2.2 * dt); q.h += q.vy * dt; } a.gnd = q.h < .1; if (q.h > 30) a.gearPos = approach(a.gearPos, 0, dt / 9); a.flapPos = .3; a.slatPos = 1; if (q.h > 900 || q.s > R.len + 5000) return done(14); }
        else { const h = Math.max(0, (330 - q.s) * .0524); if (q.s < 420 || q.h > .03) { q.h = h > 12 ? h : Math.max(0, 12 * Math.exp((q.s - 101) / -95) - .3); q.pit = 2.6 + 2.8 * (1 - clamp(h / 13, 0, 1)); a.flapPos = a.slatPos = 1; a.gnd = false; } else { a.gnd = true; q.h = 0; q.pit = approach(q.pit, 0, 2.2 * dt); q.v = Math.max(9, q.v - 2.3 * dt); a.spoil = approach(a.spoil, 1, dt * 2); for (const e of a.eng) e.rev = q.v > 34 ? 1 : 0; n1 = q.v > 34 ? 70 : 25; } if (q.s > R.len * .62) return done(4); }
        q.s += q.v * dt; const x = R.x + ux * q.s, z = R.z + uz * q.s; for (const e of a.eng) { e.n1 = approach(e.n1, n1, 25 * dt); e.on = 1; if (a.ac.prop) e.prop = 100; } a.x = x; a.z = z; a.y = GEO.plane(A, x, z) + a.ac.yG + q.h; a.gs = q.v / KT; a.ias = a.gs; a.ra = q.h / FT; a.pit = q.pit; a.hdg = R.hdg; eul.set(q.pit * D2R, -R.hdg * D2R, 0); qC.setFromEuler(eul); a.q.x = qC.x; a.q.y = qC.y; a.q.z = qC.z; a.q.w = qC.w;
        q.g.position.set(x - V.org.x, a.y - V.org.y, z - V.org.z); q.g.quaternion.copy(qC); q.g.userData.update(a, dt, { view: 'menu', night: WX.night });
      }
    };
    function done(w) { const g = act.g; live.splice(live.indexOf(g), 1); drop(g); act = null; gap = w; }
  })();
  function needCockpit() { if (cockpit && cockpit.userData.type === S.type) return; drop(cockpit); cockpit = null; cockpit = COCKPIT.make(S.type); cockpit.userData.type = S.type; inRoot.add(cockpit); }
  function needCabin() { if (cabin && cabin.userData.type === S.type && cabin.userData.flt === FLT) return; drop(cabin); cabin = null; cabin = CABIN.make(S.type); cabin.userData.type = S.type; cabin.userData.flt = FLT; inRoot.add(cabin); }
  /** draws everything once into a corner of a few pixels, so that shaders are compiled and textures uploaded behind the loading screen */
  function warm() {
    const r = V.renderer, c = V.cam, off = [], all = g => g.traverse(o => { if (o.frustumCulled && (o.isMesh || o.isPoints || o.isLine)) { o.frustumCulled = false; off.push(o); } });
    try { V.dt = 0; camera(0); WORLD.update(0); if (FLT && !FLT.terk) { AIRPORT.guide(OPS.guide()); AIRPORT.gates(OPS.gates()); } AIRPORT.update(0); TRAFIK.update(0); if (plane) { plane.visible = true; plane.position.set(S.x - V.org.x, S.y - V.org.y, S.z - V.org.z); plane.quaternion.copy(qS); plane.userData.update(S, 0, { view: 'takip', night: WX.night }); all(plane); }
      r.setViewport(0, 0, 4, 4); r.clear(); r.compile(V.scene, c); r.render(V.scene, c); const n = c.near; c.near = .03; c.updateProjectionMatrix();
      for (const o of [cockpit, cabin]) if (o) { const u = o.visible; if (cockpit) cockpit.visible = o === cockpit; if (cabin) cabin.visible = o === cabin; inRoot.position.set(S.x - V.org.x, S.y - V.org.y, S.z - V.org.z); inRoot.quaternion.copy(qS); all(o); o.userData.update(S, 0); r.compile(V.inScene, c); r.clearDepth(); r.render(V.inScene, c); o.visible = u; } c.near = n;
    } catch (e) { console.error('hazırlık', e); } for (const o of off) o.frustumCulled = true; r.setViewport(0, 0, V.w, V.h); cam.init = cam.fovInit = false;
  }
  function buildInterior() {
    const v = V.view;
    if (v === 'kokpit') needCockpit(); else if (CAB[v]) needCabin();
    if (cockpit) cockpit.visible = v === 'kokpit'; if (cabin) cabin.visible = !!CAB[v];
  }

  // ------------------------------------------------------------ flight start
  /** cfg: {flight} for a career flight, otherwise the options of OPS.quick */
  async function start(cfg) {
    const me = ++run; cfg = cfg || {}; if (REPLAY.on) replayEnd(true); frozen = false; mode = 'load'; if (perf.auto !== false && V.q === 0 && perf.good > 25) applyQ(1); perf.good = 0; UI.loading(.1, 'Uçuş planı hazırlanıyor'); await tick0();
    try {
      stage.stop(); drop(cockpit); drop(cabin); cockpit = cabin = null; if (TRAFIK.reset) TRAFIK.reset(); if (cfg.flight) OPS.start(cfg.flight, { assist: cfg.assist }); else OPS.quick(cfg);
      PILOT.on = false;      // every flight starts in the player's hands
      const near = [FLT.from, FLT.to].filter((v, i, l) => v && l.indexOf(v) === i), first = GEO.near(S.x, S.z).icao, here = near.includes(first) ? first : near[0];
      UI.loading(.25, `${APTS[here] ? APTS[here].sehir : 'Havalimanı'} kuruluyor`); await tick0(); await Promise.race([loadApt(here), new Promise(r => setTimeout(r, 30000))]); if (me !== run) return;          // a stalled download must not hold the flight: the finer picture of the ground comes in later
      if (FDM.derive) FDM.derive(); UI.loading(.6, S.ac.ad + ' hazırlanıyor'); await tick0(); await buildPlane(); await tick0(); if (me !== run) return;
      UI.loading(.72, 'Kokpit ışıkları yanıyor'); await tick0(); try { if (COCKPIT.prep) await COCKPIT.prep(S.type, tick0); if (me !== run) return; needCockpit(); } catch (e) { console.error('kokpit', e); drop(cockpit); cockpit = null; } if (me !== run) return;
      if (cabinOf(S.type)) { UI.loading(.82, 'Yolcular yerleşiyor'); await tick0(); try { if (CABIN.prep) await CABIN.prep(S.type, tick0); if (me !== run) return; needCabin(); } catch (e) { console.error('kabin', e); drop(cabin); cabin = null; } if (me !== run) return; }          // built now, so that no view change stops the picture later
      cam.init = false; look.yaw = look.pitch = 0; look.zoom = 1; TIME.k = TIME.want = 1; TIME.paused = false; acc = 0; preload.done = preload.off = null;
      setView(cfg.view || (cockpit ? 'kokpit' : 'takip')); UI.loading(.93, 'Son kontroller'); await tick0(); warm(); mode = 'fly'; last = 0; settle = 2; UI.loading(1, '');
    } catch (e) { console.error(e); mode = 'fly'; UI.loading(1, ''); if (UI.note) UI.note('Uçuş açılamadı, menüye dönüldü.', 'kotu'); await menu(); }
  }
  /** (terk: from here on S is the parked aircraft of the title picture, a later save must not take it for the flight) */
  async function menu() { const me = ++run; if (REPLAY.on) replayEnd(true); frozen = false; save(); if (FLT) FLT.terk = true; mode = 'load'; UI.loading(.2, 'Aprona dönülüyor'); await tick0(); drop(cockpit); drop(cabin); cockpit = cabin = null; if (AIRPORT.guide) AIRPORT.guide(null); if (AIRPORT.gates) AIRPORT.gates(null); if (TRAFIK.reset) TRAFIK.reset(); await menuScene(); if (me !== run) return; warm(); last = 0; UI.loading(1, ''); }

  // ------------------------------------------------------------ replay and photo
  let before = null;
  /** k: 'inis' | 'kalkis' | 'son'. The airport of the film is loaded first when the flight has left it behind. */
  async function replay(k) {
    const v = REPLAY.var && REPLAY.var(k); if (!v || mode !== 'fly') return false; const me = run, far = v.icao && GEO.near(S.x, S.z).icao !== v.icao, b = { view: V.view, paused: TIME.paused, icao: far ? GEO.near(S.x, S.z).icao : null };
    if (far) { UI.loading(.3, 'Kayıt hazırlanıyor'); await tick0(); await loadApt(v.icao); if (me !== run) return false; UI.loading(.99, ''); }
    if (!REPLAY.start(k)) return false; before = b; look.yaw = look.pitch = 0; look.zoom = 1; TIME.k = 1; TIME.paused = false; V.view = 'tekrar'; drone.init = false; cam.fovInit = false; last = 0; if (AIRPORT.guide) AIRPORT.guide(null); if (AIRPORT.gates) AIRPORT.gates(null); BUS.emit('view', 'tekrar'); return true;
  }
  function replayEnd(quiet) { if (!before) { REPLAY.stop(); return; } const b = before; before = null; frozen = false; REPLAY.stop(); TIME.paused = b.paused; last = 0; if (b.icao && !quiet) loadApt(b.icao); setView(b.view === 'tekrar' ? 'takip' : b.view); }
  /** free camera while time stands still */
  function photo(on) { if (!!on === frozen) return; frozen = !!on; if (AIRPORT.guide) AIRPORT.guide(null); if (AIRPORT.gates) AIRPORT.gates(null); if (on) { photo.v = V.view; photo.c = REPLAY.on ? REPLAY.cam : null; drone.from(); if (REPLAY.on) { photo.d = REPLAY.dur; REPLAY.play(false); REPLAY.cam = 'serbest'; } else V.view = 'drone'; } else if (REPLAY.on) { REPLAY.cam = photo.c || 'oto'; if (!photo.d) REPLAY.play(true); } else setView(photo.v); }
  /** the picture on the screen as a PNG blob, without any buttons */
  function shoot() {
    const r = V.renderer, k = clamp(2560 / Math.max(V.w, V.h), V.px, V.q === 0 ? 1.5 : 3); return new Promise((ok, no) => { try { r.setPixelRatio(k); r.setSize(V.w, V.h, false); render(0); r.domElement.toBlob(b => b ? ok(b) : no(new Error('resim')), 'image/png'); } catch (e) { no(e); } resize(); try { render(0); } catch (e) { } });
  }
  function pause(b) { TIME.paused = b === undefined ? !TIME.paused : !!b; last = 0; if (UI.paused) UI.paused(TIME.paused); if (TIME.paused) save(); }
  function timeK(k) { TIME.want = k; }
  function setView(v) {
    if (CAB[v] && !cabinOf(S.type)) v = 'takip'; if (v === 'drone') drone.from(); if (v === 'trafik' && !watched()) { if (UI.note) UI.note('Şu an yakında izlenecek uçak yok', 'uyari'); return false; }
    const old = V.view; V.view = v; try { buildInterior(); } catch (e) { console.error('görünüm', e); V.view = v = CAB[old] || old === 'kokpit' && v === 'kokpit' ? 'takip' : old; }
    cam.init = cam.exi = false; cam.fovInit = false; look.yaw = look.pitch = 0; look.zoom = 1; cam.fly = null; BUS.emit('view', v); return true;
  }
  /** the flattering side of another aircraft: from the front quarter if the sun lights it, otherwise the quarter that has the sun. Result: yaw against its heading */
  function bestSide(h) { let b = -9, y = 0; for (const [a, p] of [[.72, .3], [-.72, .3], [1.2, .26], [-1.2, .26], [2.35, 0], [-2.35, 0]]) { const B = h * D2R + a, s = V.sunDir.x * Math.sin(B) - V.sunDir.z * Math.cos(B) + p; if (s > b) { b = s; y = a + Math.PI; } } return wrap180(y * R2D) * D2R; }
  /** the aircraft of the traffic camera, chosen when there is none yet */
  // where traffic is DRAWN: far aircraft are stepped rarely and moved on in between (same formula as TRAFIK.update)
  const dp = { x: 0, y: 0, z: 0, hdg: 0 };
  function drawn(t) { if (TRAFIK.poz) { const p = TRAFIK.poz(t); if (p) return p; } const e = t.gnd ? 0 : (t.ac || 0) * (t.v || 0), a = (t.trk === undefined ? t.hdg : t.trk) * D2R; dp.x = t.x + Math.sin(a) * e; dp.z = t.z - Math.cos(a) * e; dp.y = t.y; dp.hdg = t.hdg; return dp; }
  function watched() { const L = TRAFIK.list || []; let t = L.find(q => q.id === TRAFIK.watch); if (t) return t; let N = null; try { N = TRAFIK.near(60000, 40000); } catch (e) { } const c = (N && N.length ? N : L).map(q => q.t || q).filter(q => q && isFinite(q.x)); const w = q => !['park', 'itme'].includes(q.ph), clr = q => !(WX.cl || []).some(l => l.cov > .25 && q.y > l.base - 150 && q.y < l.top + 100); t = c.find(q => w(q) && !q.gnd && clr(q)) || c.find(w) || c[0] || null;          // rather one that is not inside a cloud
    if (t) TRAFIK.watch = t.id; return t; }
  function quality(q) { if (q === 'oto' || q === undefined) { perf.auto = true; return; } perf.auto = false; perf.az = 0; if (perf.scale < 1) { perf.scale = 1; resize(); } applyQ(q | 0, true); sky(); }
  function applyQ(q, own) { if (V.q === q) return; if (own && cockpit && mode === 'fly' && (q === 0) !== (V.q === 0) && has('COCKPIT2') && (COCKPIT2.types || []).includes(cockpit.userData.type)) { drop(cockpit); cockpit = null; } V.q = q; for (const m of [WORLD, AIRPORT]) if (m.setQuality) m.setQuality(q); V.renderer.shadowMap.enabled = q > 0; sky(); resize(); }
  /** density of the traffic: what the player chose, thinner on weak devices */
  function sky() { const w = UI.opt && UI.opt.trafik !== undefined ? UI.opt.trafik : 2; TRAFIK.yogun = perf.az ? 0 : V.q === 0 ? Math.min(w, 1) : w; if (TRAFIK.setQuality) TRAFIK.setQuality(V.q); }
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
    SYS.tick(n * H); TRAFIK.tick(n * H); OPS.tick(n * H); ATC.tick(n * H); REPLAY.rec(n * H);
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

  // ------------------------------------------------------------ free camera. It keeps its distance to the aircraft (or stands still in the world when bagli is off)
  const drone = {
    x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, pit: 0, bagli: true, ox: 0, oy: 0, oz: 0, wish: { x: 0, y: 0, z: 0, yaw: 0, pit: 0, k: 1 }, init: false,
    /** starts from the picture of the present outside camera, otherwise beside the aircraft */
    from() {
      const v = V.view, z = size(S.ac); this.vx = this.vy = this.vz = 0; this.init = true; this.x = V.org.x - S.x; this.y = V.org.y - S.y; this.z = V.org.z - S.z; eul.setFromQuaternion(V.cam.quaternion, 'YXZ'); this.yaw = eul.y; this.pit = eul.x; const d = Math.hypot(this.x, this.y, this.z);
      if (v === 'kokpit' || CAB[v] || v === 'menu' || v === 'trafik' || d < z * .7 || d > z * 14) { const f = S.hdg * D2R, a = -Math.sin(f), b = Math.cos(f); this.x = a * z * 1.05 + b * z * .75; this.z = b * z * 1.05 - a * z * .75; this.y = z * .22; this.face(); } this.ox = S.x; this.oy = S.y; this.oz = S.z; this.wall(0, 0, 0, true);
    },
    face() { this.yaw = Math.atan2(this.x, this.z); this.pit = Math.atan2(-this.y, Math.hypot(this.x, this.z)); },
    /** never below the ground, never through a building, never lost */
    wall(px, py, pz, start) {
      const X = S.x + this.x, Z = S.z + this.z; if (!start && AIRPORT.free && S.y + this.y < GEO.h(X, Z) + 150 && AIRPORT.free(S.x + px, S.y + py, S.z + pz, X, S.y + this.y, Z) < 1) { this.x = px; this.z = pz; this.vx = this.vz = 0; }
      const g = GEO.h(S.x + this.x, S.z + this.z) + 1.3 - S.y; if (this.y < g) { this.y = g; if (this.vy < 0) this.vy = 0; } const d = Math.hypot(this.x, this.y, this.z), m = Math.max(3500, size(S.ac) * 70); if (d > m) { const k = m / d; this.x *= k; this.y *= k; this.z *= k; }
    },
    step(dt) {
      const w = this.wish, z = size(S.ac), px = this.x, py = this.y, pz = this.z, d = Math.hypot(px, py, pz), s = clamp((d - z * .4) * .8, z * .3, 420) * w.k, k = 1 - Math.exp(-dt * 5), c = Math.cos(this.yaw), q = Math.sin(this.yaw); if (!this.bagli) { this.x += this.ox - S.x; this.y += this.oy - S.y; this.z += this.oz - S.z; } this.ox = S.x; this.oy = S.y; this.oz = S.z;
      this.vx += ((w.x * c - w.z * q) * s - this.vx) * k; this.vz += ((-w.x * q - w.z * c) * s - this.vz) * k; this.vy += (w.y * s * .7 - this.vy) * k; this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt; this.yaw -= w.yaw * dt * 1.2; this.pit = clamp(this.pit + w.pit * dt, -1.5, 1.5); if (w.x || w.y || w.z || !this.bagli || S.ra < 400) this.wall(px, py, pz);
    },
    view(c) { V.org.x = S.x + this.x; V.org.y = S.y + this.y; V.org.z = S.z + this.z; eul.set(this.pit, this.yaw, 0); c.quaternion.setFromEuler(eul); c.position.set(0, 0, 0); }
  };
  const freeCam = () => mode === 'fly' && (V.view === 'drone' || REPLAY.on && REPLAY.cam === 'serbest');

  // ------------------------------------------------------------ cameras. Result: V.org (world camera position), V.cam.quaternion
  const eyeOf = (o, k, d) => (o && o.userData[k]) || d, qF = new THREE.Quaternion(), up = v3(), tw = { id: null, x: 0, y: 0, z: 0, h: 0 };
  /** the same picture on an upright phone: a wider angle, so that the wings stay inside */
  const tall = (f, m = 1.7, k = .72) => V.w < V.h ? 2 * Math.atan(Math.tan(f * D2R / 2) * clamp(V.h / V.w * k, 1, m)) * R2D : f;
  /** fixed to the airframe: camera and target in body metres */
  function body(c, x, y, z, tx, ty, tz) {
    tmp.set(x, y, z).add(cam.sh).applyQuaternion(qS); V.org.x = S.x + tmp.x; V.org.y = S.y + tmp.y; V.org.z = S.z + tmp.z; const g = GEO.h(V.org.x, V.org.z) + .5, l = Math.max(0, g - V.org.y); V.org.y += l; tmp2.set(tx, ty, tz).applyQuaternion(qS); tmp.set(S.x + tmp2.x - V.org.x, S.y + tmp2.y + l - V.org.y, S.z + tmp2.z - V.org.z);
    c.position.set(0, 0, 0); c.up.set(0, 1, 0).applyQuaternion(qS); c.lookAt(tmp); c.up.set(0, 1, 0); c.rotateY(look.yaw); c.rotateX(look.pitch + cam.shR.x); c.rotateZ(cam.shR.z);
  }
  /** 1 = nothing between the point and the aircraft */
  function sight(x, y, z) { let f = AIRPORT.free ? AIRPORT.free(S.x, S.y + 2, S.z, x, y, z) : 1; for (let i = 1; i < 6; i++) { const u = i / 6; if (lerp(S.y, y, u) < GEO.h(lerp(S.x, x, u), lerp(S.z, z, u)) - .5) return Math.min(f, u); } return f; }
  /** a place beside the coming path: ahead by a few seconds, on the freer side, a little below the aircraft */
  function flyby(Z) {
    const v = S.gs * KT, d = v < 6 ? Z * 3 : clamp(v * 4.6, Z * 4, 1000), t = d / Math.max(v, 12), w = S.gnd ? 0 : clamp(G0 * Math.tan(clamp(S.rol, -60, 60) * D2R) / Math.max(40, v), -.12, .12), f = S.trk * D2R + (v < 6 ? .5 : w * t * .5), lat = clamp(Z * .55 + d * .09, Z * .95, 125), o = cam.fly = cam.fly || {}; let b = -1;
    for (let i = 0; i < 2; i++) { const s = (frame + i) & 1 ? 1 : -1, x = S.x + Math.sin(f) * d + Math.cos(f) * lat * s, z = S.z - Math.cos(f) * d + Math.sin(f) * lat * s, y = Math.max(GEO.h(x, z) + 1.8, S.y + S.vy * t - clamp(d * .05, Z * .12, 38)), q = S.ra < 3000 ? sight(x, y, z) : 1; if (q > b + .05) { b = q; o.x = x; o.y = y; o.z = z; } }
    o.r = Math.hypot(d, lat) * 1.25 + 40;
  }
  function camera(dt) {
    const c = V.cam, v = V.view, L = S.ac.len, Z = size(S.ac), wide = V.w > V.h; qS.set(S.q.x, S.q.y, S.q.z, S.q.w); let fov = 58, near = 1.5; look.idle += dt;
    // shake: air (turbulence, stall, speedbrake, ground roll) + touchdown impulse
    const rough = clamp((WX.k || 0) * .55 * (S.gnd ? .1 : 1) + (S.stall > .5 ? .5 : 0) + (S.gnd ? Math.min(.25, S.gs / 600) : 0) + (S.spoil > .3 && !S.gnd ? .12 : 0) + V.shake, 0, 1.6); V.shake *= Math.exp(-dt * 3.2);
    const n = f => Math.sin(V.t * f) * .6 + Math.sin(V.t * f * 1.73 + 2) * .4, a = (UI.opt && UI.opt.sarsinti === 0) || frozen ? 0 : rough;
    cam.sh.set(n(31) * .012 * a, n(37) * .02 * a + (S.nz - 1) * -.012, n(29) * .008 * a); cam.shR.set(n(27) * .0035 * a, n(23) * .0025 * a, n(33) * .004 * a);
    if (freeCam()) { drone.view(c); fov = 52 / look.zoom; near = .6; }
    else if (v === 'tekrar') { // film of the recorder
      const o = REPLAY.shot(dt); V.org.x = o.x; V.org.y = o.y; V.org.z = o.z; tmp.set(o.tx - o.x, o.ty - o.y, o.tz - o.z); c.position.set(0, 0, 0); c.up.set(o.ux, o.uy, o.uz); c.lookAt(tmp); c.up.set(0, 1, 0); fov = Math.min(86, tall(o.fov, 2.1, .95)); near = o.near; cam.fovInit = false;
    } else if (v === 'menu') {
      cam.menuA += dt * .035; const A = Math.PI * (wide ? .22 : 1.2) + Math.sin(cam.menuA) * (wide ? .5 : .14), f = S.hdg * D2R, D = L * (wide ? 1.05 : 1.75);          // upright phones: from behind the tail, the terminal and the next stands are close
      V.org.x = S.x + Math.sin(f + A) * D; V.org.z = S.z - Math.cos(f + A) * D; V.org.y = GEO.h(V.org.x, V.org.z) + 2.6 + Math.sin(cam.menuA * .7) * .6 + (wide ? 1 : 5);
      tmp.set(S.x - V.org.x, S.y + 1.5 - V.org.y, S.z - V.org.z); c.position.set(0, 0, 0); c.up.set(0, 1, 0); c.lookAt(tmp); if (wide) c.rotateY(.17); else c.rotateX(-.27); fov = wide ? 42 : 58; near = 2;
    } else if (v === 'kokpit' || CAB[v]) {
      const e = v === 'kokpit' ? eyeOf(cockpit, 'eye', tmp2.set(-.5, 1, -L * .42)) : v === 'kanat' ? eyeOf(cabin, 'eyeWindow', tmp2.set(S.ac.fw / 2 - .5, .6, -2)) : v === 'yolcu' ? eyeOf(cabin, 'eyeFront', tmp2.set(0, .9, -8)) : eyeOf(cabin, 'eyeAisle', tmp2.set(0, .9, 4));
      if (look.idle > 6 && v === 'kokpit') { look.yaw *= Math.exp(-dt * 1.5); look.pitch *= Math.exp(-dt * 1.5); }
      tmp.copy(e).add(cam.sh).applyQuaternion(qS); V.org.x = S.x + tmp.x; V.org.y = S.y + tmp.y; V.org.z = S.z + tmp.z;
      const base = v === 'kanat' ? ((cabin && cabin.userData.eyeWindowYaw !== undefined) ? cabin.userData.eyeWindowYaw : (e.x < 0 ? 1.25 : -1.25)) : v === 'yolcu' ? Math.PI + (V.w < V.h ? .3 : 0) : (v === 'kabin' && cabin && cabin.userData.eyeAisleYaw) || 0;
      eul.set(look.pitch + cam.shR.x + (v === 'kokpit' ? eyeOf(cockpit, 'eyePitch', -.09) : (cabin && cabin.userData[v === 'kanat' ? 'eyeWindowPitch' : v === 'yolcu' ? 'eyeFrontPitch' : 'eyeAislePitch']) || -.05), base + look.yaw + cam.shR.y, cam.shR.z); qC.setFromEuler(eul); c.quaternion.copy(qS).multiply(qC); fov = v === 'kokpit' ? (V.w > V.h ? 62 : 74) : v === 'kanat' ? (V.w > V.h ? 60 : 74) : 66; near = v === 'kokpit' ? Math.min(1.2, L * .06) : .8;
    } else if (v === 'takip' && S.ac.sinif === 'gosteri') { // display jet: the camera flies behind it through loops and rolls
      if (!cam.init) { qF.copy(qS); cam.pull = 0; cam.v = S.gs; cam.init = true; } qF.slerp(qS, 1 - Math.exp(-dt * 5)); if (look.idle > 5) { look.yaw *= Math.exp(-dt * .8); look.pitch *= Math.exp(-dt * .8); } if (dt > 0) { cam.pull += (clamp((S.gs - cam.v) * KT / dt * .010, -.08, .16) - cam.pull) * (1 - Math.exp(-dt * 1.6)); cam.v = S.gs; }
      const D = Z * (wide ? 1.45 : 2.1) * look.zoom * (1 + cam.pull); eul.set(look.pitch - .13, -look.yaw, 0); qC.setFromEuler(eul).premultiply(qF); tmp.set(0, Z * .05, D).applyQuaternion(qC); up.set(0, 1, 0).applyQuaternion(qF);
      V.org.x = S.x + tmp.x; V.org.y = S.y + tmp.y; V.org.z = S.z + tmp.z; const gh = GEO.h(V.org.x, V.org.z) + 1.2; if (V.org.y < gh) V.org.y = gh; tmp.set(S.x - V.org.x + up.x * Z * .1, S.y - V.org.y + up.y * Z * .1, S.z - V.org.z + up.z * Z * .1); c.position.set(0, 0, 0); c.up.copy(up); c.lookAt(tmp); c.up.set(0, 1, 0); c.rotateX(cam.shR.x * 1.5); c.rotateZ(cam.shR.z * 1.5); fov = 50; near = clamp(Math.min(D * .12, (V.org.y - gh + 1.2) * .9), .5, 12);
    } else if (v === 'takip' || v === 'yorunge') {
      if (!cam.init) { cam.yaw = S.hdg; cam.pit = S.pit; cam.rol = cam.pull = 0; cam.v = S.gs; cam.vy = S.vy; cam.init = true; if (v === 'yorunge' && !look.yaw) { look.yaw = -2.5; look.pitch = -.05; } }
      // the camera has weight: it turns in a moment later, falls back when the aircraft accelerates, sinks a little when it climbs, and leans gently into the bank
      const e = r => 1 - Math.exp(-dt * r); cam.yaw = wrap360(cam.yaw + wrap180((S.gs > 30 && !S.gnd ? S.trk : S.hdg) - cam.yaw) * e(2.1)); cam.pit = lerp(cam.pit, S.pit * .6, e(2.2)); cam.rol = lerp(cam.rol, S.gnd ? 0 : S.rol, e(1.7)); if (dt > 0) { cam.pull += (clamp((S.gs - cam.v) * KT / dt * .02, -.06, .10) - cam.pull) * e(.9); cam.v = S.gs; } cam.vy = lerp(cam.vy, S.vy, e(1.3));
      if (v === 'takip' && look.idle > 5) { look.yaw *= Math.exp(-dt * .8); look.pitch *= Math.exp(-dt * .8); }
      const D = Z * (wide ? 1.35 : 2.05) * look.zoom * (v === 'takip' ? 1 + cam.pull : 1), y = (v === 'takip' ? cam.yaw : 0) * D2R + look.yaw, p0 = clamp((v === 'takip' ? cam.pit * D2R * .5 : 0) + look.pitch - .16, -1.45, .6), sag = v === 'takip' ? clamp((cam.vy - S.vy) * .35, -Z * .08, Z * .08) : 0;
      // near the ground: look over a building that stands between camera and aircraft
      const put = (p, D) => { V.org.x = S.x - Math.sin(y) * Math.cos(p) * D; V.org.z = S.z + Math.cos(y) * Math.cos(p) * D; V.org.y = S.y - Math.sin(p) * D + S.ac.hgt * .22 + sag; }, fr = () => S.ra < 260 && AIRPORT.free ? AIRPORT.free(S.x, S.y + 2, S.z, V.org.x, V.org.y, V.org.z) : 1; let ex = 0; put(p0, D); while (ex < .9 && p0 - ex > -1.3 && fr() < 1) put(p0 - (ex += .1), D);
      cam.ex = look.idle > 0 && cam.exi ? lerp(cam.ex, ex, 1 - Math.exp(-dt * 5)) : ex; cam.exi = true; if (cam.ex > .003) { put(p0 - cam.ex, D); const q = fr(); if (q < 1) put(p0 - cam.ex, D * Math.max(.45, q * .96)); } const cl = Math.min(1.7, Z * .14), gh = GEO.h(V.org.x, V.org.z) + cl; if (V.org.y < gh) V.org.y = gh;
      tmp.set(S.x - V.org.x, S.y + S.ac.hgt * .16 - V.org.y, S.z - V.org.z); c.position.set(0, 0, 0); c.up.set(0, 1, 0); c.lookAt(tmp); c.rotateX(cam.shR.x * 1.5); c.rotateZ(cam.shR.z * 1.5 - (v === 'takip' ? clamp(cam.rol, -45, 45) * D2R * .10 : 0)); fov = 48; near = clamp(Math.min(D * .12, (V.org.y - gh + cl) * .9), .4, 12);          // close to the ground the near plane must not cut a hole into it
    } else if (v === 'kuyruk') { const A = S.ac; body(c, 0, A.hgt - A.yG + Z * .03, L * .47, 0, A.fh * .2, -L * .42); fov = tall(56, 1.3); near = .5; }
    else if (v === 'teker') { const A = S.ac, k = clamp(L / 38, .32, 1.45), x = A.trk * .5 + 3.8 * k; body(c, x, -A.yG + 1.9 * k, A.zM + 6.5 * k, A.trk * .2, -A.yG + 1.3 * k, A.zM - 1.5 * k); fov = tall(60, 1.3); near = .4; }
    else if (v === 'trafik') {
      const t = watched(); if (!t) { setView('takip'); return camera(0); } const A = AC[t.type], K = !A && has('CRAFTS') && CRAFTS.KINDS && CRAFTS.KINDS[t.type] || {}, l = A ? size(A) : Math.max(K.len || 14, (K.span || 14) * .8, t.type === 'balon' ? 38 : 0), P = drawn(t), up = t.type === 'balon' ? 12.5 : 0;   /* a balloon is measured from its basket */ tw.id = t.id;
      if (!cam.init) { cam.yaw = P.hdg; cam.init = true; if (!look.yaw) { look.yaw = bestSide(P.hdg); look.pitch = -.03; } } cam.yaw = wrap360(cam.yaw + wrap180(P.hdg - cam.yaw) * (1 - Math.exp(-dt * 1.5))); const D = l * (wide ? 1.3 : 2.7) * look.zoom, y = cam.yaw * D2R + look.yaw, p = clamp(look.pitch - .1, -1.4, .7);
      V.org.x = P.x - Math.sin(y) * Math.cos(p) * D; V.org.z = P.z + Math.cos(y) * Math.cos(p) * D; V.org.y = P.y + up - Math.sin(p) * D + l * .04; const g = GEO.h(V.org.x, V.org.z) + 1.6; if (V.org.y < g) V.org.y = g; tmp.set(P.x - V.org.x, P.y + up - V.org.y, P.z - V.org.z); c.position.set(0, 0, 0); c.up.set(0, 1, 0); c.lookAt(tmp); c.rotateX(up ? 0 : wide ? .06 : .085); fov = 46; near = clamp(Math.min(D * .12, V.org.y - g + 1.4), .4, 12);
    } else {
      if (v === 'kule') {
        const ap = GEO.near(S.x, S.z), tw = (ap.bld || []).find(b => b.k === 'kule') || { dx: 300, dz: 300, h: 60 }; V.org.x = ap.x + tw.dx; V.org.z = ap.z + tw.dz; V.org.y = GEO.h(V.org.x, V.org.z) + tw.h + 3;
        if (Math.hypot(S.x - V.org.x, S.z - V.org.z) > Math.min(26000, WX.vis * 1.1 + 300)) { if (UI.note) UI.note('Kuleden artık görünmüyorsun', 'bilgi'); setView('gecis'); return camera(0); }
      } else { const f = cam.fly; if (!f || Math.hypot(S.x - f.x, S.y - f.y, S.z - f.z) > f.r) { flyby(Z); cam.fovInit = false; } V.org.x = cam.fly.x; V.org.y = cam.fly.y; V.org.z = cam.fly.z; }
      tmp.set(S.x - V.org.x, S.y + S.ac.hgt * .1 - V.org.y, S.z - V.org.z); const d = tmp.length(); c.position.set(0, 0, 0); c.up.set(0, 1, 0); c.lookAt(tmp); fov = tall(clamp(2 * Math.atan(Z * (v === 'kule' ? 1.1 : .85) / Math.max(d, Z * .7)) * R2D, 2.2, 58)) / look.zoom; near = clamp(Math.min(d * .1, (V.org.y - GEO.h(V.org.x, V.org.z)) * .8), .5, 20);
    }
    const own = v === 'kule' || v === 'gecis' || v === 'tekrar' || v === 'kuyruk' || v === 'teker' || freeCam(); if (V.w < V.h && !own) fov = Math.min(82, fov * 1.12); c.fov = lerp(c.fov, clamp(fov / (v === 'kokpit' || CAB[v] ? look.zoom : 1), 1.6, 100), cam.fovInit ? .2 : 1); cam.fovInit = true; c.near = near; c.far = 260000; frameView(c); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
  }

  /** the portrait control deck hides the lower part of the canvas: centre the picture in the free part */
  // (low landscape phones: the displays rise above the button row)
  function frameView(c) { let r = null; const ck = V.view === 'kokpit' && mode === 'fly' && !frozen && !REPLAY.on && UI.touch && V.w > V.h && V.h <= 560 && !(cockpit && cockpit.userData.look && cockpit.userData.look()); cam.lift = lerp(cam.lift || 0, ck ? Math.min(48, V.h * .12) * (S.ac.sinif === 'gosteri' ? .4 : 1) : 0, cam.fovInit ? 1 - Math.exp(-V.dt * 6) : 1); try { r = mode === 'fly' && !frozen && !REPLAY.on && UI.viewRect && UI.viewRect(); } catch (e) { } const off = r && r.h < V.h - 4 ? (V.h - r.h) / 2 : cam.lift > .5 ? cam.lift : 0; cam.off = off; if (off > 1) c.setViewOffset(V.w, V.h, 0, off, V.w, V.h); else if (c.view && c.view.enabled) c.clearViewOffset(); }

  // ------------------------------------------------------------ pointer: look around, pinch/wheel zoom, cockpit clicks
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(x, y, dir) { if (V.view !== 'kokpit' || !cockpit || !cockpit.userData.pick) return null; ndc.set(x / V.w * 2 - 1, 1 - y / V.h * 2); const n = V.cam.near; V.cam.near = .03; V.cam.updateProjectionMatrix(); ray.setFromCamera(ndc, V.cam); ray.near = 0; ray.far = 6; V.cam.near = n; V.cam.updateProjectionMatrix(); const p = cockpit.userData.pick(ray); if (p && dir !== 0) p.act(dir || 1); return p; }
  const orbit = () => V.view === 'takip' || V.view === 'yorunge' || V.view === 'trafik';
  function lookBy(dx, dy) { const k = .0042 * (V.cam.fov / 60); if (freeCam()) { drone.yaw += dx * k; drone.pit = clamp(drone.pit + dy * k, -1.5, 1.5); return; } const s = orbit() ? 1 : -1; look.yaw += (s > 0 ? dx : dx) * k * (s > 0 ? 1.4 : 1); look.pitch = clamp(look.pitch + dy * k * (s > 0 ? -1.2 : 1), -1.4, 1.2); look.idle = 0; }
  function zoomBy(f) { const o = orbit(); look.zoom = clamp(look.zoom * f, o ? .45 : .7, o ? 5 : freeCam() ? 6 : 2.6); look.idle = 0; }
  function pointer(c) {
    const P = new Map(); let pd = 0, moved = 0, t0 = 0;
    c.addEventListener('pointerdown', e => { if (UI.grab && UI.grab(e)) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; t0 = performance.now(); try { c.setPointerCapture(e.pointerId); } catch (x) { } });
    c.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (P.size === 1) lookBy(dx, dy); else { const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pd) zoomBy(orbit() ? pd / d : d / pd); pd = d; } });
    const up = e => { if (P.delete(e.pointerId) && moved < 8 && performance.now() - t0 < 500 && e.type === 'pointerup') { const p = pick(e.clientX, e.clientY, e.button === 2 || e.shiftKey ? -1 : 1); if (p && UI.picked) UI.picked(p); } pd = 0; };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('wheel', e => { e.preventDefault(); const p = V.view === 'kokpit' && pick(e.clientX, e.clientY, 0); if (p && p.wheel) p.act(e.deltaY < 0 ? 1 : -1); else zoomBy(Math.exp((orbit() ? 1 : -1) * e.deltaY * .001)); }, { passive: false });
  }

  // ------------------------------------------------------------ frame
  function loop(now) {
    requestAnimationFrame(loop); if (loop.off) { last = 0; return; } if (!last) last = now; const raw = (now - last) / 1000; last = now; const dt = Math.min(raw, .1); frame++; V.dt = dt; V.t += dt;
    try { step(dt); } catch (e) { if (!loop.err || now - loop.err > 3000) { loop.err = now; console.error(e); } }
    adapt(raw);
  }
  function step(dt) {
    if (mode === 'load') return;
    if (mode === 'fly') {
      if (REPLAY.on) REPLAY.frame(dt); else if (!TIME.paused && !frozen) { UI.input(dt); simulate(dt); preload(); }
      if (freeCam() && (REPLAY.on || !TIME.paused)) { if (UI.free) UI.free(drone.wish, dt); drone.step(dt); }
    } else if (mode === 'menu') { WX.tick(dt, S.x, S.y, S.z); TRAFIK.tick(dt); stage.update(dt); }
    render(dt); UI.tick(dt); SND.tick(dt);
  }
  function render(dt) {
    const v = V.view, r = V.renderer, inside = v === 'kokpit' || !!CAB[v]; if (inside) buildInterior(); camera(dt);
    const film = REPLAY.on, wt = frozen ? 0 : film ? REPLAY.fark : dt; if (mode === 'fly' && FLT && !film && !frozen) { const help = OPS.helped ? OPS.helped() : true; try { AIRPORT.guide(help ? OPS.guide() : null); AIRPORT.gates(help ? OPS.gates() : null); } catch (e) { if (!render.e) { render.e = 1; console.error(e); } } }
    WORLD.update(frozen ? 0 : dt); AIRPORT.update(wt); TRAFIK.update(wt);
    if (plane) { plane.visible = v !== 'kokpit'; plane.position.set(S.x - V.org.x, S.y - V.org.y, S.z - V.org.z); plane.quaternion.set(S.q.x, S.q.y, S.q.z, S.q.w); plane.userData.update(S, TIME.paused && mode === 'fly' ? 0 : wt, { inside: !!CAB[v], view: v, night: WX.night }); }
    r.clear(); r.render(V.scene, V.cam);
    if (inside) { inRoot.position.set(S.x - V.org.x, S.y - V.org.y, S.z - V.org.z); inRoot.quaternion.set(S.q.x, S.q.y, S.q.z, S.q.w); const o = v === 'kokpit' ? cockpit : cabin; if (o) o.userData.update(S, dt); const c = V.cam, n = c.near, f = c.far; c.near = .03; c.far = 80; c.updateProjectionMatrix(); r.clearDepth(); r.render(V.inScene, c); c.near = n; c.far = f; c.updateProjectionMatrix(); }
  }
  /** keep the frame rate up (only when quality is automatic): fewer pixels, then a lower quality level with fewer aircraft and no shadows, then still fewer pixels.
      Looks every 1.2 s, reacts strongly when it is very slow, and waits before it tries more again. */
  function adapt(raw) {
    if (raw > 1.5 || TIME.paused || mode === 'load' || document.hidden) return; if (settle > 0) { settle -= raw; return; } perf.t += raw; perf.n++; if (perf.t < 1.2) return; const fps = perf.n / perf.t; perf.t = perf.n = 0; V.fps = fps; if (perf.auto === false) return; if (perf.cool-- > 0) return; const px = k => { perf.scale = clamp(k, perf.min, 1); resize(); };
    if (fps < 27) {
      perf.good = 0; perf.hold = V.t + 25; perf.cool = 1; if (perf.scale > .72) px(perf.scale - (fps < 17 ? .3 : .15)); else if (V.q > 0) { applyQ(V.q - 1); perf.cool = 2; try { localStorage.setItem('ilay-q', V.q); } catch (e) { } } else if (perf.scale > perf.min) px(perf.scale - .12); else if (!perf.az) { perf.az = 1; sky(); }
    } else if (fps > 54) { perf.good += 1.2; if (perf.scale < 1 && V.t > perf.hold) { px(perf.scale + .1); perf.cool = 2; } else if (V.q === 0 && perf.good > 25) try { localStorage.setItem('ilay-q', 1); } catch (e) { } }
  }
  BUS.on('placed', () => { if (REPLAY.on) return; if (mode === 'fly' || mode === 'load') { const n = GEO.near(S.x, S.z).icao; preload.off = null; cam.init = false; loadApt(n); } });
  BUS.on('td', d => { V.shake = clamp(Math.abs(d.vs || 0) / 500, .15, 1.6); try { if (UI.opt && UI.opt.titresim !== 0 && navigator.vibrate) navigator.vibrate(clamp(Math.abs(d.vs || 0) / 4, 20, 220)); } catch (e) { } });
  BUS.on('crash', () => { V.shake = 1.6; TIME.want = 1; }); BUS.on('ended', () => save()); BUS.on('lightning', () => { });
  addEventListener('pagehide', () => { if (booted) save(); });
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ save: (() => { try { return OPS.save(); } catch (e) { return null; } })() }));
  return { boot, start, menu, pause, replay, replayEnd, photo, shoot, drone, views, cabinOf, watched, sky, timeK, view: setView, quality, pick, lookBy, zoomBy, VIEWS, save, step, sim, auto(b) { loop.off = !b; }, resize, get mode() { return mode; }, get frozen() { return frozen; }, get replaying() { return REPLAY.on; }, get plane() { return plane; }, get cockpit() { return cockpit; }, get cabin() { return cabin; }, perf, look };
})();
