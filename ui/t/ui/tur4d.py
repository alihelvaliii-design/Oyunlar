import sys
p='src/ui.js';s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('!!',c,a[:110]); sys.exit(1)
    s=s.replace(a,b)
d("yz = yuzCek(); if (yz) gecYz(k, yz); ODU = [];","tut = /^(kas|makyaj|cilt)$/.test(id), yz = tut ? '' : yuzCek(); if (yz) gecYz(k, yz); ODU = []; /* with the front hair held back it would be a stranger's portrait: then it is made after the ceremony */")
d("if (r) gecYz(k, yz); }","if (r && yz) gecYz(k, yz); }")
d("once: once || sonra,","once: once || sonra, yzSon: tut,")
d("TO = null; const { puan: p, r, serb } = SN,","TO = null; if (SN.yzSon && M && !serbKisi(SN)) { if (M.kafa.duygu) den(() => M.kafa.duygu('normal')); den(() => { for (let i = 0; i < 12; i++) M.kafa.tik(.05); }); const yz = yuzCek(); if (yz) { gecYz(SN.k, yz); if (SN.kip === 'dukkan') den(() => ISLETME.kayit.yaz()); } if (M.kafa.duygu) den(() => M.kafa.duygu(TOm)); } const { puan: p, r, serb } = SN,")
d("  function sonucAc() {\n    if (!SN || !TO) return; const M = SAHNE.M;","  const serbKisi = sn => sn.serb && !/^oz/.test(sn.k.id);\n  function sonucAc() {\n    if (!SN || !TO) return; const M = SAHNE.M, TOm = TO.mutlu;")
d("${!serb && ozetSoz(Ks, p.puan) ? `<p class=\"dkk\">${ozetSoz(Ks, p.puan)}</p>` : ''}","")
d("<div class=\"kay y\">${Ks.length ? `<ul class=\"klm\">","${!serb && ozetSoz(Ks, p.puan) ? `<p class=\"dkk\">${ozetSoz(Ks, p.puan)}</p>` : ''}<div class=\"kay y\">${Ks.length ? `<ul class=\"klm\">")
# a new work starts with a calm face (the joy of the last one is over)
d("    const d = D(), id = SAHNE.IS.id; if (d && !d.ilk['ders_' + id]","    if (SAHNE.M.kafa.duygu) den(() => SAHNE.M.kafa.duygu('normal')); const d = D(), id = SAHNE.IS.id; if (d && !d.ilk['ders_' + id]")
open(p,'w',encoding='utf8').write(s)
