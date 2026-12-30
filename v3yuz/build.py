# Builds İlay Kuaför. No argument: dev.html (loads src/*.js). "hep": site/, pub/, offline.html. "site": also into the site repository and /home/user/ilay-kuafor.html
import hashlib,json,os,re,shutil,sys
B=os.path.dirname(os.path.abspath(__file__))+'/';SITE='site' in sys.argv[1:];HEP=SITE or 'hep' in sys.argv[1:];OFF='/home/user/ilay-kuafor.html' if SITE else B+'offline.html'
MODS=[m for m in 'core kafa_veri kdoku kafa isik kisiler alet snd sac kas makyaj tuy tirnak_veri tirnak beden_veri beden salon sahne isletme halk portre ui'.split() if os.path.exists(B+'src/'+m+'.js')]
rd=lambda p:open(p,encoding='utf8').read()
def wr(p,s):
    os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf8').write(s)
shell=rd(B+'src/shell.html');START='<script>SAHNE.kur();</script>\n'
DESC='Gerçekçi 3D kuaför salonu: kaş alma, saç kesimi, boya, fön, sakal, makyaj, tırnak ve cilt bakımı; kendi salonunu kur ve büyüt'
HEAD='<!doctype html><html lang="tr"><head><meta charset="utf-8">\n<title>İlay Kuaför</title>\n%s<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n<meta name="description" content="'+DESC+'">\n<meta name="theme-color" content="#1f3b39">\n'
def page(extra,scripts,once=''):
    i=shell.index('</style>')+8;return HEAD%once+extra+shell[:i]+'</head><body>\n'+shell[i:]+scripts+'</body></html>\n'
wr(B+'dev.html',page('','<script src="three.min.js"></script>\n'+''.join(f'<script src="src/{m}.js"></script>\n' for m in MODS)+START))
if not HEP: print('dev.html',len(MODS),'modules');sys.exit()
def kisa(s): # published files: no comment lines, no indentation
    s='\n'.join(l.strip() for l in s.split('\n') if l.strip() and not l.strip().startswith('//'));return re.sub(r'(?ms)^/\*(?:(?!\*/).)*\*/[ \t]*$\n?','',s)
three=rd(B+'three.min.js');src={m:kisa(rd(B+f'src/{m}.js')) for m in MODS}
for m,s in src.items(): assert '</script' not in s.lower(),m
fp=lambda s:hashlib.sha1(s.encode()).hexdigest()[:8];JV={'three.min.js':fp(three),**{f'js/{m}.js':fp(src[m]) for m in MODS}}
tags=''.join(f'<script src="{p}?v={h}"></script>\n' for p,h in JV.items())+START
APP='<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="İlay Kuaför">\n<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" type="image/png" href="icon-192.png">\n'
SW="<script>if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});</script>\n"
S=B+'site/';P=B+'pub/'
for d in(S,P): shutil.rmtree(d,ignore_errors=True)
idx=page(APP,tags+SW);wr(S+'index.html',idx)
for r in(S,P):
    wr(r+'three.min.js',three)
    for m in MODS: wr(r+f'js/{m}.js',src[m])
for n in(180,192,512): shutil.copy(B+f'icons/icon-{n}.png',S)
wr(S+'manifest.webmanifest',json.dumps(dict(name='İlay Kuaför',short_name='İlay Kuaför',description=DESC,lang='tr',start_url='./',scope='./',display='standalone',background_color='#1f3b39',theme_color='#1f3b39',icons=[dict(src=f'icon-{n}.png',sizes=f'{n}x{n}',type='image/png',purpose='any') for n in(192,512)]),ensure_ascii=False))
L=['./']+[f'{p}?v={h}' for p,h in JV.items()]+['manifest.webmanifest','icon-192.png'];VER='kuafor-'+fp(idx+''.join(JV.values()))
wr(S+'sw.js',"const V='%s',L=%s;\nself.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(L)).then(()=>skipWaiting())));\nself.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('kuafor-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));\nself.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;const n=e.request.mode==='navigate';e.respondWith(n?fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put('./',c))}return r}).catch(()=>caches.match('./')):caches.match(e.request).then(r=>r||fetch(e.request)))});\n"%(VER,json.dumps(L)))
wr(P+'index.html',page('',tags,'<meta name="claude:search" content="Üç boyutlu kuaför salonu simülasyon oyunu. Oyuncu gerçekçi yüzlerde kaş alır, saçı tel tel keser, boyar, fön çeker, sakal tıraşı, makyaj, tırnak, cilt bakımı ve topuz yapar. Eski usul yeşil karolu mahalle salonunu randevu, eleman, alışveriş ve şubelerle büyütür. Berber ve güzellik salonu oyunu, hairdresser and beauty salon simulator.">\n'))
wr(OFF,page('','<script>'+three+'</script>\n'+''.join('<script>'+src[m]+'</script>\n' for m in MODS)+START))
print(VER,'offline MB',round(os.path.getsize(OFF)/1e6,1),{m:len(src[m])//1024 for m in MODS})
if SITE:
    R='/home/user/oyunlar/kuafor';shutil.rmtree(R,ignore_errors=True);shutil.copytree(S,R);print('copied to',R)
