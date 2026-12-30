# round 4: exact replacements in ui.js (each old text must be there once)
import sys,re
p='src/ui.js';s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('!!',c,a[:90]); sys.exit(1)
    s=s.replace(a,b)
# ---- bubbles: one at a time, long enough to read
a=s.index("  function de(s, ms = 2600, cls = '') {");b=s.index("  let SAY = [];")
s=s[:a]+r'''  /** one bubble at a time; it stays as long as the words need. A prize is not wiped away by the next small word */
  function de(s, ms = 2600, cls = '') {
    const K = $('.tost'); if (!K) return null; ms = max(ms, 900 + 52 * String(s).replace(/<[^>]*>/g, '').length); const es = [...K.children].find(e => e.soz_ === s && !e.classList.contains('git')); if (es) { sureVer(es, ms); return es; }
    const o = K.firstElementChild; if (o && o.od_ && !o.classList.contains('git') && Date.now() - o.z < 1500) { setTimeout(() => de(s, ms, cls), 1500 - (Date.now() - o.z)); return null; }
    const e = E(`<div class="${cls}">${cls === 'od' || /^</.test(s) ? s : kac(s)}</div>`); K.textContent = ''; e.soz_ = s; e.z = Date.now(); e.od_ = cls === 'od'; K.append(e); sureVer(e, ms); return e;
  }
  function sureVer(e, ms) { clearTimeout(e.zam); e.son = Date.now() + ms; e.zam = setTimeout(() => { e.classList.add('git'); setTimeout(() => e.remove(), 320); }, ms); }
  let IPU = null; const ipucu = (s, ms = 2400) => { if (!s) return; const e = IPU, y = de(s, ms); if (y) { IPU = y; if (e && e !== y) e.remove(); } };
  /** a word of the bench stays while the bench says it */
  const ipucuTut = s => { const e = IPU; if (e && e.soz_ === s && e.isConnected && !e.classList.contains('git') && e.son - Date.now() < 500) sureVer(e, 700); };
'''+s[b:]
d("for (const e of $$('.tost>div')) if (Date.now() - e.z > 900) e.style.display = 'none';","for (const e of $$('.tost>div')) if (o.ad === 'rapor' || Date.now() - e.z > 900) e.style.display = 'none';")
d("KOK.classList.toggle('salonda', ekran === 'salon');","KOK.classList.toggle('salonda', ekran === 'salon'); KOK.classList.toggle('iste', ekran === 'is');")
# ---- turned phone
d("if (eski !== y && ekran === 'is') { aletImza = ''; isTik(1); }","if (eski !== y && ekran === 'is') { yonKoy(); aletImza = ''; isTik(1); }")
d("  /** how much of the picture is covered: the camera centres the face in the rest */\n","""  /** the trays scroll across on an upright phone and down on a lying one: asked anew when the phone is turned */
  function yonKoy() { for (const [q, x] of [['.tep.al_>.kay', yon === 'dik'], ['.tep.sc_>.kay', yon !== 'genis']]) { const e = $(q); if (!e) continue; e.classList.toggle('x', x); e.classList.toggle('y', !x); e.scrollTop = e.scrollLeft = 0; } const a = $('.tep.al_'); if (a) a.style.maxHeight = ''; const d = $('.dilek'); if (d) { d.classList.remove('ac'); KOK.classList.remove('dilekAc'); } }
  /** a tray that has more to show fades out on that side and gets an arrow */
  function golge(e) { if (!e || !e.parentElement.classList.contains('tep')) return; const x = e.classList.contains('x'), a = x ? e.scrollLeft : e.scrollTop, n = x ? e.scrollWidth - e.clientWidth : e.scrollHeight - e.clientHeight, p = e.parentElement; p.classList.toggle('k0', a > 4); p.classList.toggle('k1', a < n - 4); }
  /** wide screens: only whole rows of tools */
  function satirla() { const p = $('.tep.al_'), g = $('.alg'), k = p && $('.kay', p), q = g && g.querySelector('.at'); if (!q || yon !== 'genis') return; const sk = $('.sagk'), sc = $('.tep.sc_'), em = parseFloat(getComputedStyle(document.documentElement).fontSize), H = sk.clientHeight - $('.bitti').offsetHeight - (sc.offsetHeight ? sc.offsetHeight + .6 * em : 0) - .6 * em, r = q.offsetHeight + .5 * em, pay = 1.8 * em; p.style.maxHeight = round(max(2, floor((H - pay + .5 * em) / r)) * r - .5 * em + pay) + 'px'; }
  /** how much of the picture is covered: the camera centres the face in the rest */
""")
d("if (ekran === 'is') { if (yon === 'dik') { aletEn();","if (ekran === 'is') { satirla(); $$('.tep>.kay').forEach(golge); if (yon === 'dik') { aletEn();")
# ---- pictures: same camera, eyes open, nothing of the work in it
a=s.index("  /** the person on the chair without bars, tool and guide");b=s.index("  /** soft hyphens for long Turkish words")
s=s[:a]+r'''  const BOSTA = () => ({ x: -9999, y: -9999, ray: new THREE.Ray(new THREE.Vector3(0, 9000, 0), new THREE.Vector3(0, 1, 0)), vur: null, dokunma: false, kamera: SAHNE.C, dx: 0, dy: 0, t: 0, dt: .016, hiz: 0 });
  let KAM_ = null; /* the camera of the picture “before”: the picture “after” is taken with the very same one */
  /** the person on the chair without bars, tool, ring, marks and guide, eyes open, in the first view of the bench. ayni: camera of an earlier picture. Must be followed by a normal frame */
  function cek(w = 640, h = 800, yuzu, ayni) {
    if (!SAHNE.M) return null; FOT = 1; const T = SAHNE.T, K = SAHNE.K, k0 = V.kes, s = { a: K.a, e: K.e, u: K.u, fov: K.fov, a2: K.a2, e2: K.e2, u2: K.u2, f2: K.f2, yak: K.yak, g: K.g }, v = [K.bak.clone(), K.b2.clone(), K.kay.clone()], M = SAHNE.M, can = M.kafa.canli, ry = M.g.rotation.y; let im, kg, tk, c = null, gw = 0; const id = SAHNE.IS && SAHNE.IS.id;
    try {
      den(() => { gw = M.kafa.ifade('kapaliL'); }); if (T) { im = T.imlec; kg = T.kilavuz; tk = T.tik; try { T.imlec = () => null; if (kg) T.kilavuz = false; } catch (e) { } if (T.gez) den(() => T.gez(BOSTA())); /* the pointer leaves the face: no ring */ if (tk) { den(() => tk.call(T, /^(kas|sakal)$/.test(id) ? .36 : .001)); /* the marks go with the guide */ try { T.tik = () => { }; } catch (e) { } } }
      V.kes = { ust: 0, alt: 0, sol: 0, sag: 0 }; M.kafa.canli = false; den(() => { M.kafa.kapat(0); M.kafa.bak(null); }); const g = yuzu ? { id: '_yz', ad: '', bak: [0, 7.2, 4], yon: [.14, .02, 1], uzak: 74, fov: 24, oran: .8 } : K.G[0], G0 = K.G; if (yuzu) K.G = [g]; if (g) SAHNE.gorus(g.id, true); K.G = G0;
      if (ayni) { K.bak.fromArray(ayni.b); K.b2.copy(K.bak); K.a = K.a2 = ayni.a; K.e = K.e2 = ayni.e; K.u = K.u2 = ayni.u; K.fov = K.f2 = ayni.f; } if (!yuzu) KAM_ = { b: K.bak.toArray(), a: K.a, e: K.e, u: K.u, f: K.fov };
      SAHNE.adim(.001); c = SAHNE.foto({ w, h });
    } catch (e) { console.error('FOTO', e); }
    finally { if (T) try { T.imlec = im; if (tk) T.tik = tk; if (kg) T.kilavuz = kg; } catch (e) { } M.kafa.canli = can; if (gozK || gw > .9 && !can) den(() => M.kafa.kapat(1)); M.g.rotation.y = ry; Object.assign(K, s); K.bak.copy(v[0]); K.b2.copy(v[1]); K.kay.copy(v[2]); V.kes = k0; FOT = 0; try { SAHNE.adim(.001); } catch (e) { } } return c;
  }
'''+s[b:]
d("let T = null, aletImza = '',","let CRK = false, onceK = null, onceS = null, scSek = {}, scAl = ''; /* the apprentice had a hand in it; camera and promise of the picture “before”; option in sight per tool */ let T = null, aletImza = '',")
d("if (a && a.once && a.once.i === a.i) { once = a.once.u; onceA = 1; } }","CRK = false; onceK = null; onceS = null; scAl = ''; if (a && a.once && a.once.i === a.i) { once = a.once.u; onceK = a.once.k || null; CRK = !!a.once.y; onceA = 1; } }")
a=s.index("  const onceCek = () => {");b=s.index("  // popover near a button")
s=s[:a]+r'''  const onceCek = () => { if (ekran !== 'is' || !SAHNE.M) return; if (!onceA) { onceA = 1; const c = cek(), z = onceZ, a = KIP === 'dukkan' ? ISLETME.A : null, i = a && a.i, k = onceK = KAM_; if (c) onceS = new Promise(ok => kodla(c, .84, u => { if (z === onceZ) { once = u; if (a && ISLETME.A === a && a.i === i) a.once = { i, u, k, y: CRK ? 1 : 0 }; /* a closed page must not lose it; the next work of the same person makes its own */ } ok(); })); return; } onceA = 2; const k = SAHNE.M.kimlik; if (!(D() && D().gecmis[k.id] && D().gecmis[k.id].yz) && !(var_('PORTRE') && PORTRE[k.id])) k.resim_ = yuzCek(); };
'''+s[b:]
d("await dur(24); /* what still falls comes to rest */ if (SAHNE.T !== T_ || ekran !== 'is') return; const c = cek(),","if (SAHNE.K.G[0]) SAHNE.gorus(SAHNE.K.G[0].id); /* a head bent back comes up again */ await dur(24); /* what still falls comes to rest */ if (SAHNE.T !== T_ || ekran !== 'is') return; if (!once && onceS) await Promise.race([onceS, new Promise(ok => setTimeout(ok, 2500))]); const c = cek(640, 800, 0, onceK),")
d("{ r = ISLETME.isBitti(puan); if (r) gecYz(k, yz); }","{ r = ISLETME.isBitti(puan, { yardim: CRK, satirlar: (puan.kalem || []).map(q => ({ ad: q.ad, puan: round(q.puan), not: q.soz || '' })), cay: !!ISLETME.A.m.cay }); if (r) gecYz(k, yz); }")
# ---- tray
d("if (yon === 'genis')","if (yon === 'genis')",s.count("if (yon === 'genis')"))
a=s.index("const h = b ? b.clientHeight : innerHeight - 1.4 * em; return 3");b=s.index("  /** all tools when they fit.")
s=s[:a]+"const h = b ? b.clientHeight : innerHeight - 1.4 * em; return 3 * max(2, floor((h * .56 - 5.7 * em) / ((innerHeight < 780 ? 4.45 : 5) * em))); }\n"+s[b:]
d("""  let sirali = [];""","""  let sirali = [];
  /** the tools of the step of NOW: the bench names them (T.oneri), or its list does as long as it marks only one or two */
  const simdiki = L => { if (KIP === 'serbest') return []; if (typeof T.oneri === 'function') return [].concat(den(() => T.oneri(), []) || []).filter(Boolean); const q = L.filter(a => a.oneri); return q.length <= 2 && q.length < L.length ? q.map(a => a.id) : []; };
  const GRUP = { al: 'Tüy al', duzelt: 'Düzelt', doldur: 'Doldur', renk: 'Renk', bitir: 'Bitir', sekil: 'Şekil', temizle: 'Temizle' }, grAd = g => GRUP[g] || (g ? g[0].toLocaleUpperCase('tr') + g.slice(1) : 'Diğer');""")
d("const S = sirala(L), im = L.some(a => a.oneri) && S.on.some(a => !a.oneri), g = $('.alg')","const S = sirala(L), im = simdiki(L), g = $('.alg')")
d("at(a, i + 1, im && a.oneri)","at(a, i + 1, im.includes(a.id))")
d("h += `<h4 class=\"grb\">${kac(gr)}</h4>`; } h += at(a); } } g.innerHTML = h;","h += `<h4 class=\"grb\">${kac(grAd(gr))}</h4>`; } h += at(a, 0, im.includes(a.id)); } } g.innerHTML = h;")
d("ky.scrollLeft = x - b * 1.5; } sirali = S.on;","ky.scrollLeft = x - b * 1.5; } if (o && yon !== 'dik') { satirla(); const y = o.offsetTop - g.offsetTop; if (y < ky.scrollTop - 4 || y + o.offsetHeight > ky.scrollTop + ky.clientHeight) ky.scrollTop = max(0, y - o.offsetHeight * .4); } golge(ky); sirali = S.on;")
d("im = T.alet + '#' + L.map(a => a.id + (a.oneri ? 1 : 0)).join() + digerAcik + yon;","im = T.alet + '#' + L.map(a => a.id + (a.oneri ? 1 : 0)).join() + digerAcik + yon + simdiki(L).join();")
d("""const g = a.oneri ? 'Bu iş için' : a.grup || 'Diğer'; if (g !== gr) { gr = g; h += `<h4 class="grb" style="color:var(--b2)">${kac(g)}</h4>`; } h += at(a); }""","""const g = a.oneri ? 'Bu iş için' : grAd(a.grup); if (g !== gr) { gr = g; h += `<h4 class="grb" style="color:var(--b2)">${kac(g)}</h4>`; } h += at(a, 0, im.includes(a.id)); }""")
d("if (yon === 'dik') { const L = aletler(); let h = '', gr = null;","if (yon === 'dik') { const L = aletler(), im = simdiki(L); let h = '', gr = null;")
# options
a=s.index("  function scCiz(L) {");b=s.index("  /** “where is it missing?”")
s=s[:a]+r'''  function scCiz(L) {
    const a = L.find(q => q.id === T.alet), S = a && a.secenek || [], e = $('.tep.sc_'), ky = $('.kay', e), yeni = scAl !== T.alet + yon, kay = [ky.scrollTop, ky.scrollLeft]; scAl = T.alet + yon; e.classList.toggle('bos', !S.length); e.style.display = S.length ? '' : 'none'; e.classList.remove('sekli');
    const bir = s => `<div class="sc" data-id="${kac(s.id)}"><label><span>${kac(s.ad)}</span>${s.tur !== 'liste' ? `<b>${kac(deger(s))}</b>` : ''}</label>${s.tur === 'sayi' ? kd('sc_' + s.id, { min: s.min, max: s.max, adim: s.adim || (s.max - s.min) / 100, birim: s.birim, deger: +s.deger }, v => { den(() => T.sec(s.id, v)); scImza = ''; const b = $('.sekt .on b'); if (b) b.textContent = deger(Object.assign({}, s, { deger: v })); }, s.ad) : `<div class="chl">${(s.liste || []).map(q => s.tur === 'renk' || q.renk ? `<button class="rk ${q.id === s.deger ? 'on' : ''}" style="--c:${kac(q.renk)}" data-b="secim:${kac(s.id)}|${kac(q.id)}" aria-label="${kac(q.ad)}" title="${kac(q.ad)}"></button>` : `<button class="ch ${/\)$/.test(q.ad) ? 'iki' : ''} ${q.id === s.deger ? 'on' : ''}" data-b="secim:${kac(s.id)}|${kac(q.id)}" title="${kac(q.ad)}">${cipAd(q.ad, s.ad)}</button>`).join('')}</div>`}</div>`, n = $('.scn'); n.innerHTML = S.map(bir).join('');
    /* phones: options that do not fit side by side get a line of tabs with their values, one row of choices below */
    let sek = false; if (yon !== 'genis' && S.length > 1 && ky.scrollWidth > ky.clientWidth + 4) { sek = true; const s = S.find(q => q.id === scSek[T.alet]) || S.find(q => q.tur === 'renk') || S[0]; e.classList.add('sekli'); e.querySelector('.sekt').innerHTML = S.map(q => `<button data-b="scSekme:${kac(q.id)}" class="${q === s ? 'on' : ''}" aria-pressed="${q === s}"><small>${kac(q.ad)}</small><b>${kac(deger(q) || 'Seç')}</b></button>`).join(''); n.innerHTML = bir(s); }
    ky.scrollTop = kay[0]; ky.scrollLeft = kay[1]; const o = $('.rk.on,.ch.on', n); if (o && (yeni || sek)) { const r = o.getBoundingClientRect(), z = ky.getBoundingClientRect(); if (ky.classList.contains('x')) { if (yeni || r.left < z.left || r.right > z.right) ky.scrollLeft += r.left + r.width / 2 - z.left - z.width / 2; } else if (r.bottom > z.bottom || r.top < z.top) ky.scrollTop += r.top - z.top - z.height / 2; } kes();
  }
'''+s[b:]
d("""<div class="tep sc_ bos"><div class="kay""","""<div class="tep sc_ bos"><div class="sekt"></div><div class="kay""")
d("""<div class="alg"></div></div></div>""","""<div class="alg"></div></div><button class="ok_" data-b="alKay" aria-label="Diğer aletlere in">${ik('asagi')}</button></div>""")
d("    secim(a) {","    scSekme(a) { scSek[T.alet] = a; scAl = ''; scImza = ''; isTik(1); }, alKay() { const e = $('.tep.al_>.kay'); e.scrollBy({ top: e.clientHeight * .8, behavior: 'smooth' }); }, secim(a) {") if "    secim(a) {" in s else d(" }, secim(a) {"," }, scSekme(a) { scSek[T.alet] = a; scAl = ''; scImza = ''; isTik(1); }, alKay() { const e = $('.tep.al_>.kay'); e.scrollBy({ top: e.clientHeight * .8, behavior: 'smooth' }); }, secim(a) {")
# ---- where is it missing: hand + words, from the first view when the place is not in sight
a=s.index("  function goster(sus) {");b=s.index("  function gosTik(dt) {")
s=s[:a]+r'''  const gorunur = p => { const k = V.kes || {}; return p[0] > (k.sol || 0) && p[0] < innerWidth - (k.sag || 0) && p[1] > (k.ust || 0) && p[1] < innerHeight - (k.alt || 0); };
  function goster(sus) { gosBit(); const a = adL.find(q => !q.bitti); if (!a) return; let p = sonraYer(); if (p && !gorunur(p) && SAHNE.K.G[0]) SAHNE.gorus(SAHNE.K.G[0].id); if (!sus) ipucu(a.ip || a.ad + ' kaldı.', 3000); if (!p) return; GS = { t: 3.6, e: E(`<div class="prm gst">${EL}</div>`) }; $('.ustu').append(GS.e); }
'''+s[b:]
# ---- eyes
d("function isTik(dt) {\n    if (!T || SAHNE.T !== T) return;","function isTik(dt) {\n    if (!T || SAHNE.T !== T) return; if (gozK && SAHNE.M.kafa.ifade('kapaliL') < .99) den(() => SAHNE.M.kafa.kapat(1)); /* lit button = closed eyes, whatever the tool in hand wants */")
d("${kb('gozler', 'goz', 'Gözleri kapat')}","${SAHNE.IS.id === 'tirnak' ? '' : kb('gozler', 'goz', 'Gözleri kapat')}")
d("${kb('gorusL', 'gorus', 'Görüşler')}","<button class=\"kb grl\" data-b=\"gorusL\" aria-label=\"Görüşler\" title=\"Görüşler\">${ik('bakis')}<span>Görüş</span></button>")
d("gorus: 'M4 8h3l1.5","bakis: 'M3 8V4h4M17 4h4v4M21 16v4h-4M7 20H3v-4M12 7c2.800 0 4 2 4 4.500S14.500 17 12 17s-4-3-4-5.500S9.200 7 12 7', asagi: 'M5 9l7 7 7-7', gorus: 'M4 8h3l1.5")
d("if (k === 'g') return yap(EY.gozler)","if (k === 'g' && SAHNE.IS.id !== 'tirnak') return yap(EY.gozler)")
# ---- messages of the bench
d("const m = T.mesaj; if (m && m !== sonMesaj) ipucu(m); sonMesaj = m || '';","const m = T.mesaj; if (m) { if (m !== sonMesaj) ipucu(m); else ipucuTut(m); } sonMesaj = m || '';")
# ---- step line
d("k.innerHTML = `<span>${su < 0","k.innerHTML = `${su < 0 ? '' : ik('el')}<span>${su < 0")
d("dilek() { if (yon !== 'genis') $('.dilek').classList.toggle('ac'); }","dilek() { if (yon === 'genis') return; const on = $('.dilek').classList.toggle('ac'); KOK.classList.toggle('dilekAc', on); KOK.style.setProperty('--tsa', (V.kes.alt || 0) + 'px'); if (IPU && on) { IPU.remove(); IPU = null; } }")
d("KOK.classList.remove('onzl');","KOK.classList.remove('onzl', 'dilekAc');",2) if s.count("KOK.classList.remove('onzl');")==2 else d("ON = null; KOK.classList.remove('onzl');","ON = null; KOK.classList.remove('onzl', 'dilekAc');")
open(p,'w',encoding='utf8').write(s)
