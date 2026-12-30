import sys
p='src/ui.js';s=open(p,encoding='utf8').read()
def d(a,b,n=1):
    global s
    c=s.count(a)
    if c!=n: print('!!',c,a[:110]); sys.exit(1)
    s=s.replace(a,b)
d("sıradaki adımınkinde kırmızı nokta var. Şimdilik cımbızla başla.'","sıradaki adımınkinde kırmızı nokta var. Şu an elinde bu var: ' + ((aletler().find(a => a.id === T.alet) || {}).ad || 'alet') + '.'")
d("if (ekran === 'is') dersBasla(); else {","if (ekran === 'is' && SAHNE.IS.id === 'kas') dersBasla(); else {")
d("KOK.addEventListener('wheel', e => {","KOK.addEventListener('scroll', e => golge(e.target), true); KOK.addEventListener('wheel', e => {")
open(p,'w',encoding='utf8').write(s)
p='t/ui/stil.css';s=open(p,encoding='utf8').read()
s=s.rstrip('\n')+'''
/* ---- round 4: trays that say that they go on, tabs of options, one bubble, weakest row ---- */
.tep>.kay{--g0:0px;--g1:0px}.tep.k0>.kay{--g0:1.5rem}.tep.k1>.kay{--g1:1.5rem}.tep>.kay.x{-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 var(--g0),#000 calc(100% - var(--g1)),transparent);mask-image:linear-gradient(90deg,transparent 0,#000 var(--g0),#000 calc(100% - var(--g1)),transparent)}.tep>.kay.y{-webkit-mask-image:linear-gradient(transparent 0,#000 var(--g0),#000 calc(100% - var(--g1)),transparent);mask-image:linear-gradient(transparent 0,#000 var(--g0),#000 calc(100% - var(--g1)),transparent)}
.dik .tep.al_.k1>.kay.x{--g1:0px}#ui.dik .tep.al_:not(.k1) .at.dgr{box-shadow:inset 0 0 0 1.5px #e3bf7899}
#ui .ok_{position:absolute;left:50%;bottom:-.35rem;width:2.75rem;height:1.55rem;margin-left:-1.375rem;border-radius:1rem;background:var(--b1);color:#241703;display:none;place-items:center;z-index:2;box-shadow:0 .15rem .4rem #0008}#ui .ok_::after{content:'';position:absolute;inset:-.6rem -.5rem}#ui .ok_ svg{width:1.15rem;height:1.15rem}:is(.genis,.yatik) .tep.al_.k1 .ok_{display:grid}.genis .tep.al_{flex:0 1 auto}
#ui .at span.an{-webkit-line-clamp:3}#ui .at.uz .iks{width:2.05rem;height:2.05rem}
#ui.genis .hz .grl{display:flex;width:auto;gap:.4rem;padding:0 .7rem;align-items:center;font-weight:600;font-size:.92rem}#ui:not(.genis) .grl span{display:none}
.sekt{display:none}.tep.sekli .sekt{display:flex;gap:.3rem;padding:.45rem .7rem 0;position:relative}#ui .sekt button{flex:1 1 0;min-width:0;min-height:max(2.6rem,40px);padding:.15rem .5rem;border-radius:.55rem;display:grid;align-content:center;line-height:1.12;color:#f1e2c6;box-shadow:inset 0 0 0 1px #e3bf7855}#ui .sekt small{font-size:max(11px,.72rem);opacity:.85}#ui .sekt b{font-size:.86rem;color:var(--b1)}#ui .sekt :is(b,small){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ui .sekt button.on{background:#fff6e61f;box-shadow:inset 0 0 0 1.5px #e3bf78}.tep.sekli .sc>label{display:none!important}
#ui:not(.genis) .scn .sc>label{justify-content:flex-start;position:sticky;left:0;width:max-content}#ui:not(.genis) .scn .kd{margin-top:-.1rem}
#ui .sc>label b{color:#ffe2a0;font-size:1.02em}
.adk svg{width:1.25rem;height:1.25rem;color:#e3bf78}.adk{min-height:40px}.adk span{flex:1}
.dilekAc .tost{top:auto!important;bottom:calc(var(--tsa,30%) + .6rem)}
.yatik.iste .tost{left:calc(var(--t) + 1.2rem + var(--sl));right:auto;top:calc(var(--t) + 1.9rem + var(--su));width:15rem;padding:0;justify-items:start}.yatik.iste .tost div{max-width:100%;font-size:.88rem;padding:.4rem .75rem;text-align:left}.sol.yatik.iste .tost{left:calc(11.6rem + var(--sl))}.dik.iste .tost{top:calc(var(--t) + 5.6rem + var(--su))}
.klm li.zy{background:#c9706b1c;margin:0 -.45rem;padding-left:.45rem!important;padding-right:.45rem!important;border-radius:.5rem;border-top-color:transparent}.klm li.zy+li{border-top-color:transparent}.klm li i{font:600 max(11px,.74rem)/1 system-ui,sans-serif;color:var(--r2);margin-left:.5rem;white-space:nowrap}
.hdf small em,.hdl small em{display:block;font-style:normal;text-align:right;color:var(--b2);font-weight:600}
.mk .isl{flex-wrap:wrap}.bkl p{line-height:1.5;display:flex;flex-wrap:wrap;gap:.35rem}.cky{display:flex;gap:.5rem;align-items:center;font-size:.9rem;color:var(--m2)}.gn_{padding:.3rem .9rem .2rem;font-weight:600;font-size:.9rem;max-width:15rem}
.rap{grid-template-rows:auto auto}.say[data-s=rapor] .ic{padding-bottom:.5rem}.dik .odl{flex-wrap:wrap;overflow:visible}.dik .ub .saat{min-width:0}.dik .ub .saat small{overflow:hidden;text-overflow:ellipsis}
@media (min-width:900px) and (max-height:820px){.genis .klm{margin:.35rem 0}.genis .klm li{grid-template-columns:auto 1fr auto;gap:0 .6rem;padding:.27rem 0;align-items:baseline;font-size:.92rem}.genis .klm li small{grid-column:2;grid-row:1;text-align:right;font-size:.84rem}.genis .klm li b{grid-column:3;grid-row:1}.genis .klm li .trk{grid-row:2;margin:0;height:.36rem}#ui.genis .alg .at{min-height:3.95rem;padding:.25rem .2rem}#ui.genis .alg .at .iks{width:2rem;height:2rem}}
@media (hover:hover){#ui.genis .tep .rk{width:2.35rem;height:2.35rem}.genis .tep .chl{gap:.3rem}#ui.genis .tep .ch{min-height:2.4rem}}
'''
open(p,'w',encoding='utf8').write(s)
