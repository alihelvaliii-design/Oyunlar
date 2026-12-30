# İlay Kuaför: contract for all teams

A realistic 3D hairdresser's game in Turkish, for phone and PC, one page, no server. The player asked for: "the logic of the eyebrow game I linked, but nicer and more developed: a complete hairdresser's salon".
That game: a photo-real face fills the screen; a customer says which brow they want; you take hairs out one by one (skin stretches, hair pops out) with tweezers, thread, wax, razor, scissors, comb, pencil, cotton, bleach, dye, lamination, mascara, gel; white dashed guide; turn the face, open the eyes, tea, cologne + mirror, undo, free mode, brows grow again, share, continue unfinished work, tool stands off from the finger on touch. (CHANGED in round V2: the player hated that. The tip works exactly where the finger touches, a lens shows what the finger hides. SAHNE.uc(o) is the only place for this rule.) 13 tools, 17 customers. Ours must do all of that BETTER, with our own art, names, words and code. Nothing may be copied.
On top: hair (wash, comb, cut, clippers, colour, highlights, blow-dry, curl, straighten, updo, plait), beard, make-up, skin care, nails, a living 3D salon with day, money, staff, upgrades.
Style: calm, warm, funny neighbourhood salon in Türkiye. Nobody is hurt, no body shaming, no nudity (people wear clothes or the cape at all times, also in data and test pictures), everybody is 18+.
(An earlier version of this game was lost with its machine. Commit often: a loop saves all branches every ten minutes.)

## Rules for the code
- three.js r128, classic scripts, ONE global per module, no libraries, no network. ES2020. Works from file://: pictures only as data addresses or drawn on a canvas.
- Player texts Turkish, correct İ ı ğ ş, "sen" form, short, no em dash. Comments short English. Function names Turkish without special letters.
- Money: "₺" after the number, tr-TR grouping. No model names, user data, company names or logos anywhere.
- Loops independent of the frame rate (dt up to .05). No allocation storms per frame. Dispose what you make. GLSL: do not use the names r0..r8, PI, X conflicts from three's chunks (r1 is a #define there!).
- Quality V.q 0 phone | 1 middle | 2 strong; changes only between customers. Budget at q2: whole bench picture ≤ 450k triangles, ≤ 90 calls; q0 ≤ 150k.
- localStorage only through ISLETME.kayit.
- Edit only your files. Needed changes elsewhere: into your report (`needs`) with file, place, exact text.
- Commit on your branch only: `git -c user.name=Claude -c user.email=noreply@anthropic.com commit`. Never push or merge.

## Files and owners
core.js, sahne.js, build.py (lead) · kafa_veri.js, kdoku.js (baked by t/pisir/kafa.py, ten.py), kafa.js, isik.js, kisiler.js (yuz) · sac.js (sac) · kas.js (kas) · makyaj.js (makyaj) · tirnak.js, tirnak_veri.js, t/pisir/el.py (tirnak) · salon.js, halk.js (salon) · beden.js, beden_veri.js, t/pisir/beden.py (beden) · alet.js, snd.js (alet) · shell.html, ui.js, isletme.js (ui; the rules are finished, change with care) . Order of loading: see build.py. t/pisir/mh.py reads the CC0 MakeHuman data (raw/deb): template, targets, fitted clothes; use it for bakes.

## core.js: rasgele(seed), clamp, lerp, sstep, yumus(k, dt), BUS.on/off/emit, V {w,h,q,t,dpr,kes}, ISLER (list of works). Read it.

## KAFA (exists; keep every name)
1 = 1 cm, y up, face to +z, origin = pivot in the neck. Eyes (±2.9, 7.45, 8.15) r 1.47 · brows y 9..9.6 z 10.7 · nose tip y 5 z 12.8 · mouth y 2.5..3 · chin y 0 · crown y 18.1 · shoulders y -10.
`KAFA.yap(kimlik)` → H { g, mesh, geo, ten, T (tables), P, N (Float32Array places/normals of the fine mesh now), kontrol, U: uniforms (uBoya paint on the map, premultiplied RGBA with display-space colour; uOzel map R gloss, G redness, B, A free; uTon, uPar, uIslak, uUtan, uTers), goz[2] {g, r}, surum (counts every change of the surface), kimlik, canli (false = held still, no blinking), egim {x,y,z} wished turn of the head, nefes,
 ifade(name, w) (read with one argument), kapat(w) both lids, uygula() (do changes now, otherwise with tik), isin(world ray) → { p, n (head space), h:[u,v], t, adr } | null, adr(u,v) → address {f, b} | null, yer(adr) → { p, n } now, sablon(adr) → [x,y,z] on the template, bak(world point | null), tik(dt), at() }.
 Expression names: kapaliL/R kisikL/R acikL/R kasAsaL/R kasYukL/R kasIcL/R kasDisL/R burunL/R gul gerik uzgun ac arala buz ileri yukari sik gulUst disUst (L = the person's left = +x).
**THE MAP** `KAFA.harita(x,y,z)` of the TEMPLATE place (KAFA.P0, H.sablon) → [u, v], the same for everybody; GLSL text in KAFA.GLSL_HARITA. u .5 = middle of the face, +x → larger u, 0/1 = back; v 0 neck, 1 crown. Face front ≈ 68 px/cm on a 2048 map (u: 1/TAU per radian round an axis at z 4 (y>3) … 0; v: (y+5)/24 for y>3). Eyes v .52, brows v .58–.61, hairline about v .74, lips about v .28–.33 (measure on H.sablon). Hairs, paint and beard all live on this map.
Shapes `kimlik.sekil {key: -1..1}`: KAFA.anahtarlar, KAFA.cift(key) true when negative values exist. 'erkek' 1 for men, 'yasli' (women) / 'yasliE' (men) age, 'kilo', 'zayif', 'kasli', 'afrika', 'asya', kafa_oval…, burunBoy … Skins KAFA.tenler: gk1..3 young women, ge1..3 young men, ok1,2 / oe1,2 middle, yk1,2 / ye1,2 old, ak1, aok, ae1 dark.
Team yuz adds: H.duygu('mutlu'|'sasir'|'uzgun'|'kizgin'|'normal'), H.konus(sec), lashes as hairs H.kirpik {renk, uzun, kivrim, dolgun, takma}, wet lid line, inside of the mouth right, `KAFA.uzak(kimlik)` → { g, at() } far head in 1 call. Never move H.g.position to reset it; parents place it.

## KISILER (yuz): `liste` ≥ 32 fixed people, `uret(seed, {cins, yas})` endless others, `bul(id)`. kimlik { id, ad, yas, cins 'k'|'e', is (job), huy, konusma, ten, ton?, goz '#hex', sekil{}, sac{stil,uzun,renk,dip,dalga,kivir,kalin,sik,ayrim,onu,topla,tohum}, kas{kalin,kemer,uzun,seyrek,daginik,bitisik,renk,beyaz,tohum}, sakal{uzun,tur?,renk,beyaz,seyrek,tohum}? (men), tirnak?{}, tohum }. SAHNE.ORNEK has three stand-ins until then.

## ISIK (yuz): kur(R,S), mod('yuz'|'sac'|'tirnak'|'salon', {saat, merkez}), ciz(R,S,C,dt) (may use a post chain), boyut(), parlak(k). It owns tone mapping and exposure. ShaderMaterials of all teams must include tonemapping_fragment and encodings_fragment (so they are right with and without post), and fade thin hairs by coverage.

## SAC (sac): real strands
`SAC.yap(H, sac, durum)` → S { g, tik(dt), at(), gizle(on), durum(), geriTopla(on), … }; `SAC.uzak(sac, H)` → { g, at() } ≤ 2.5k triangles, 1 call. geriTopla(true): fringe and front hair held back by a soft band/clips for brow, make-up, skin work; false gives it back exactly.
## KAS (kas): `KAS.yap(H, {tur:'kas'|'sakal', …kas data}, durum)` → { g?, tik, at, gizle, durum() }.
## MAKYAJ (makyaj): `MAKYAJ.yap(H, durum)` → mk { tik, at, durum(), kizar(u,v,r,k) redness that fades, kopuk(u,v,r,k) foam, sil(u,v,r,k), boya(layer, u, v, r, k, colour), kopukOku(u,v) } owns uBoya and uOzel. Others guard for its absence.
Near people hold: M.sac, M.kas, M.sakal, M.makyaj, M.beden, M.kafa, M.kimlik, M.g, M.durum().

## A BENCH (all works have this shape)
```
ISLER.ekle({ id:'kas'|'sakal'|'yikama'|'kesim'|'boya'|'fon'|'topuz'|'makyaj'|'cilt'|'tirnak', ad:'Kaş', acik:'one sentence', sahip,
  istek(r, kimlik, zor 0..1) → { baslik, soz (what the customer says, own voice), hedef:{own numbers, plain JSON}, ucret (₺ of the bench itself), sure (minutes), ipucu },
  uygun(kimlik) → bool,
  kur(M, istek, o) → T })          o = { serbest: free mode (no target, all tools), kolay 0..1 help, zor, tohum, alet: level of the bought set, yer }
```
T: `bas(o)` → true when the tool works here (otherwise the drag turns the view), `surukle(o)`, `birak(o)` (o.iptal), `gez(o)` mouse moves without button · `tik(dt)`, `at()` · `alet` get/set id · `aletler()` → [{ id, ad, ikon, grup, oneri?: true when the wish needs it, secenek:[{ id, ad, tur:'liste'|'sayi'|'renk', deger, liste:[{id, ad, renk}] | min,max,adim, birim }] }] · `sec(secenekId, value)` · `adimlar()` → [{ ad, oran 0..1, bitti }] in the right order, nothing looks done before it was done · `puan()` → { puan 0..100, yildiz 0..5 (halves), kalem:[{ad, puan, soz}], soz } fast (≤ 30 ms) · `kamera()` → views [{ id, ad, bak:[x,y,z] head space, yon:[x,y,z] seen from the person, uzak cm, fov, oran wished width/height }] · `imlec()` → { id: tool of ALET, p, yon, ust (world), durum } | null · `geri()/yinele()`, `geriVar/yineleVar` · `kilavuz` guide on/off · `durum()` JSON < 250 KB to continue later (o.durum in kur) · `kalici()` → what stays of this visit as changes of the identity {sac:{…}, kas:{…}} · `istek` · optional `yardim(ms)` the apprentice does the rest (score at most 80), optional `mesaj` last short hint text.
Pointer object o: { x, y (px), ray (world), vur: H.isin(ray), dokunma: touch, dx, dy, t (s since press), dt, hiz px/s, iptal, kamera }.
On touch the tool tip stands about 60 px above the finger (each bench does it with its own second ray: SAHNE.isin(o.x, o.y - 60); smaller near the top edge). Amber #e0a040 marks where work is missing. A normal job takes a careful player 1 to 3 minutes and reaches 90+; no dead ends.

## ALET (alet): `yap(id, {renk})` → { g, poz(d, dt), at }: working tip at the origin, the tool reaches back along -z… SAHNE turns it so that +z looks along imlec().yon; d = durum of the bench {ac 0..1 open, calis bool, guc, renk, yuru}. `ikon(id)` → SVG text (never a question mark: unknown ids fall back to a fitting neutral sign and are listed in ALET.eksik). ids: cimbiz ip agda bant jilet ustura makas inceltici tarak kastaragi makine cizgi sprey spreySac firca yuvarlakFirca fon masa duzlestirici koruyucu su dus sampuan krem havlu el boya boyaFircasi acici toner folyo klips bigudi pamuk kalem pomat lam jel ayna goz kopuk kopukFircasi bez yag kolonya kolonyaSise buhar peeling kil siyah kagit salatalik serin serum damlalik rulo nem fondoten sunger kapatici kontur allik aydinlatici far dagitma bantYuz eyeliner maskara takma dudakKalemi ruj fiks torpu itici parlat tozal protez baz oje fransiz miknatis cubuk ust lamba nokta ince motif tas simtoz kina yuzuk topla orgu sar percem pim sus sure tamamla.
## SND (alet): cal(ad, {k, p}), dongu(ad, on, {k, p}), radyo(on|i), konus(kimlik, ms) murmur, ses(v), muzik(v), ac(), sustur(). Always guard: `typeof SND !== 'undefined' && SND.cal('makas')`.

## BEDEN (beden): `yap(kimlik, {lod 0|1, kiyafet})` → { g (feet at 0, looks to +z), kafaYeri (Object3D in the neck: KAFA g goes here, scale 1), poz(name, o), yuru(points Vector3[], cm/s, {son}) → Promise(true), tik(dt), onluk(on, o) cape, bak, at }. Poses ayakta otur bekle telefon cay dergi koltuk calis{is:'kes'|'fon'|'boya'|'tara'} yatik selam sevin. `kisi(kimlik, o)` whole far person (body + KAFA.uzak + SAC.uzak), `KANEPE` 43 seat height of the sofa, `KOLTUK` 52, `hazir` Promise, `isit()` → Promise, `el` hand with a tool (optional). Neck and shoulders of KAFA are covered by collar/cape.
## SALON (salon): kur(S, D), guncelle(D), yer(name) → {p, yon} for koltuk0..5 yikama0..1 bekleme0..5 kapi kasa manikur0..1 disari; tik(dt, hour), mod('salon'|'yuz'|'vitrin'|'kapali'), vur(ray) → {tur:'koltuk'|'musteri'|'kasa'|'raf'|'cay'|'radyo'…, i}, kisi(no, g|null) registers a visible customer for vur, olcu {W, D, H}, sigar(buyukluk) = number of chairs that fit (2..6), odak(name|null) camera goes there, koltukDon(i, a); sets SAHNE.salonKamera(dt, C). Reads D.stil {duvar zemin koltuk ayna lamba bitki tabela 0..4, buyukluk 0..4}, D.koltuk 1..6. The player's chair is koltuk0.
## HALK (exists): people in the shop; follows ISLETME, holds no rules.
## ISLETME (exists): read the file; D (saved), sira (waiting), koltuklar, A (work now), tik, gunBasla, gunBitir, al(no), ver(no, staffId), cay, yolla, isBitti(puan), vazgec, raf(), satinal(id), cikar, davet(seed), kayit. Events BUS: gun, musteri, para, sev, raf.
## UI (ui): kur, menu, salon, tik(dt), de(text, ms), sor(title, text, [buttons]) → Promise(index), ekran ('menu'|'salon'|'is'|'sonuc'|…), foto; writes V.kes {ust, alt, sol, sag} px covered by bars. Look: cream #f6efe4, deep petrol #1f3b39, brass #c79a4b, rose #c9706b; serif headings; wish card left, tool tray right (bottom on upright phones), slim bottom bar.

## Testing
Server http://localhost:8127 runs. In your tree run `python3 -I build.py` (dev.html). Page: http://localhost:8127/w/<team>/dev.html ; `?is=kas&kim=3&tohum=2&q=0&serbest&zor=.5` opens a bench at once.
`URL='http://localhost:8127/w/kas/dev.html?is=kas' <root>/t/tar.sh timeout 300 node t/oyna.js 1280 720 pre_ t/kas/x.js` runs a scenario `module.exports = async ({pg, ev, fr, shot, yaz, bas, bek}) => {…}`: time stands still between `fr(n, dt)`; TOUCH=1 phone; pictures in o/. ONLY through tar.sh (three browser places for everybody, 4 cores). Software drawing: .3 to 1 s per picture; advance with `SAHNE.adim(dt)` without drawing where you can; few pictures, joined with `python3 -I t/grid.py out.jpg columns scale a.png b.png …`. Example: t/bas1.js, t/tez.js, t/halk1.js; t/bos_is.js is an empty bench.

## ROUND 2 (joined game: play, judge, fix, polish)
- State: all modules are joined on branch ana; your tree equals it (hair module still an early state; its team works on it and round 2 of hair follows).
- Order of work: play your part to the end with real pointer input through the real UI (mouse at 1280x720, TOUCH=1 at 390x844 and 844x390), list the worst faults, fix them, then raise the looks. A picture for a judgement: DSF=2 (t/oyna.js) shows what a PC player sees.
- EVERY person in the game must read at once as a grown adult (22 or older): adult proportions, no child-like round face with big eyes and tiny nose. Clothed, no body shaming.
- Careful hand work of a normal person reaches 90+; no dead end; a step never looks done at the start; when something lacks, show where.
- A customer who sits in the chair stays the same person in the shop, on the card (portrait), in the bench and in the album: same skin tone on face and hands, same hair and clothes.
- Files belong to the same teams as before; team salon also owns beden.js and beden_veri.js now. Changes wanted elsewhere go to `needs` (file, exact old text, exact new text).
- Licence: models from the MakeHuman project (assets released as CC0), font Caladea (SIL OFL). No other foreign material.

## Round V2: what the player said after playing (this is the order of work)
"There is no wax when I do brows. My finger does not match the tool. Faces look very artificial, improve them more. Improve the turning too. Do research. When I go over the whole brow it does not take it, it stays fixed; maybe I want to take ALL of it."
Measured by the lead at 390x844 with real touches: the whole right brow swept with thread: 598 of 700 hairs left; razor: 423 left (a hidden rule protects hairs inside the wished line). Wax was hidden behind the button "Diğer (11)".
Principles now: the player is free. Every tool does what it visibly does, everywhere. A wrong result costs points and gets a funny, kind reaction, never a refusal. "Undo" always exists.
SAHNE.uc(o) → { x, y, ray }: where the tip is for a pointer event. Never add an own offset.
Finger and tool: D.ayar.parmak 'uc' (default) | 'ust', D.ayar.buyutec (false = off). The loupe is drawn by SAHNE.ciz itself; tools without it: KABA in sahne.js. Tools that float over the hair (HAVA in sahne.js) are brought over the finger there, a bench gives their place along the normal as before.
Turning: SAHNE.bakis { a, simdi, sinir, tut, koy(a, soft), it(x, y) } = the angle round the head (0 = front; face jobs ±1.95 with a soft edge, hair jobs free). SAHNE.gorus(id, at_once, asked): in face jobs a view that a bench asks for by itself is ignored once the player has turned or zoomed; the third argument = the player asked. While a tool works the camera holds still. SAHNE.basDuz() puts the head straight for a picture and returns the way back. A new face job must be in YUZ (sahne.js); 'tuy' is there already.
CSS: edit t/ui/stil.css, then python3 -I t/ui/kabuk.py (writes src/shell.html) and build.py.
Speed of tests: one browser test about a minute; split long ones, run at most 2 at the same time per team, always through t/tar.sh (three places for all). Skip many frames with ev('for(let i=0;i<30;i++)SAHNE.adim(.033)') before one fr(1).
Old saves must still open (fields may be added, never renamed or removed).

### After the merge of round V2
- kas: Ağda tek alettir: sür, dokun (bant serilir), ov, çek. 'bant' yalnız eski kayıtlar için durur. sekil 'hic' = Hepsini al (yalnız serbest).
- tuy (src/tuy.js): job 'tuy' "Yüz ağdası"; depends on makyaj.js shader text `float mkO_=1.;if(uMTur<1.5)` and on kafa.js BOYUN_Z (CENE_Z in tuy.js).
- KAFA: `H.tepki(tur 'aci'|'gidik'|'soguk'|'ruzgar'|'hos', guc, yan)`, `H.ilgi(world point|null)`; sekil keys `dolgu` 0..2, `etli` 0..1.6, `gevse`, `uyumsuz`.

## Round V3 (repair after the merge of V2)
Lead's look at the merged game (pictures: o/V3_simdi.jpg q2, o/V3_simdi_q0.jpg phone quality, o/V3_tezgahlar.jpg all benches 390x844, o/V3_golge.png). The player's words still hold: "yüzler çok yapay". What makes them artificial NOW:
1. No neck: the chin sits in the collar of the cape. A real client shows a neck; the cape is closed at its base.
2. Women: egg-shaped head, broad empty cheeks, a straight funnel to a small chin, all features small and huddled in the middle. No jaw corner, no soft shadow under the jaw.
3. Empty stare, a sulky closed mouth. A client in a salon is relaxed and friendly.
4. Men: a hard dark red band where chin/neck meets the collar.
5. Phone quality (q0): brown dotted shadow patch beside the nose and on the chin.
6. Light still flat; the face hardly turns from light to shade.
7. Loose long hair: two thin curtains ending in straggly points, dark noise on the cape around it, stringy ends; tied hair has a saw-tooth hairline.
Rules: measured, compared before/after at the SAME view, judged honestly at 390x844 q0 first (that is what the player holds), then q2. Old saves must open. Everything stays free to the player (round V2 principles).
Files: yuz = shape part of src/kafa.js + src/kisiler.js; boyun = src/beden.js, cape/collar, neck part of kafa.js (BOYUN_*), CENE_Z in tuy.js; isik = src/isik.js + skin shader blocks of kafa.js; sac = src/sac.js; kas = src/kas.js, src/tuy.js; don = src/sahne.js, src/makyaj.js, src/tirnak.js; akis = src/ui.js, t/ui/*, src/isletme.js, src/salon.js, src/halk.js. A fault in somebody else's file goes to needs[] with the exact old and new text.

### Round V3, yuz (shape of the faces)
- Outline: HAT + hat() in kafa.js bring eight half widths (temple to chin, against the cheekbone) near an oval; own differences stay (±8 %). `oval`, `burun_` = women's modelling, men get 35 % / 40 %. sekil.oval 0 = off. gozDis lifts the OUTER corner of the eye (the bought keys were named the wrong way round), gozIc the inner one.
- Resting face: DIN in yap() (faint smile, cheeks, brows a little up). Without H.bak() both eyes meet about 62 cm in front.
- Tools without a browser: node t/v3/kil.js (clay pictures), t/v3/prof.js (outline), t/v3/aralik.js (closed lips), t/v2/olc.js (mm). Phone pictures: t/v3/tel.sh, sheet t/v3/cift.py.
