# writes traits of the fixed women into kisiler.js: python3 -I t/yuz/yuzler2.py
import re
Y='''burcu kafa_yuvar .3 yanakHac .3 burunBoy -.25 burunUc .3 burunUcEn .35 agizEn .1 altDudak .2 gozDis .3 gozBoy .1 gamze .35 kasYer .15
nilgun kafa_kare .3 ceneEn .3 kafaYag .15 burunKemer .6 burunDer .15 burunBoy .3 burunUc -.15 ustDudak -.5 altDudak -.25 gozKat .5 agizEn .3 gidi .3 gozAra .15 agizKose -.12
melis kafa_uzun .3 kafaEn -.15 burunUc .5 burunKemer -.4 gozAra .4 ceneEn .15 ceneCik .2 ustDudak .1 agizEn .1 gamze .3 gozH2 -.15
selin kafa_elmas .3 yanakKem .5 kafaYag -.25 gozDis .75 gozH2 -.25 cekik .12 burunKemer .4 burunBoy .3 ceneUcgen .25 altDudak .35 ustDudak .25 kasAci .3
derya kafaEn .25 yanakKem .6 ceneEn .5 ceneBoy .1 agizEn .7 ustDudak -.35 altDudak -.1 burunEn2 .4 gozAra .4 ceneKem .2 agizKose .1 ceneCik .3
zeynep kafa_ters .55 ceneUcgen .35 yanakHac .15 gozBoy .3 gozDis -.3 gozIc .15 gozH2 .1 altDudak .4 agizEn -.12 burunH -.2 burunBoy .15 burunKemer .15 kasAci -.15
elif kafaEn -.5 kafa_oval .15 burunBoy .45 burunKemer .65 burunDer .2 ustDudak -.55 altDudak -.35 gozKat .5 gozAra -.3 agizEn .1 ceneBoy .1 yanakHac .1
ayse kafa_yuvar .45 kilo .35 yanakHac .3 burunUcEn .5 burunEn3 .4 burunH .2 agizKose .1 ustDudak -.3 gidi .3 gozAra .15
hatice kafa_yuvar .3 kilo .2 burunUcEn .45 burunBoy .25 burunUc -.3 agizEn -.2 agizKose .15 ustDudak -.4 altDudak -.25 gozDis -.35
gulsen kilo .45 kafa_ucgen .15 kafa_yuvar .3 yanakHac .3 gamze .5 agizEn .55 burunBoy -.2 burunUc .3 burunEn3 .5 burunUcEn .4 gidi .35 gozDis .3
ceren kafa_oval .35 burunH .2 burunUcEn .3 burunBoy .15 gozH2 .25 gozDis -.15 ustDudak .5 altDudak .5 agizEn 0 yanakHac .2 kasAci -.3 ceneBoy .05
seda kafa_kare .3 ceneEn .3 yanakKem .4 agizEn .5 ustDudak .6 altDudak .55 gozDis .6 burunUc .3 burunEn1 -.3 burunEn3 .2 gozAra .1 kasAci .35
nehir kafa_yuvar .2 asya .3 kafaEn .1 yanakKem .3 gozAra .3 gozBoy -.05 burunKemer -.45 burunBoy -.1 burunEn2 .3 burunUcEn .3 ustDudak .25 altDudak .3 agizEn 0 ceneCik .15
pinar kafa_uzun .3 kafaEn -.4 zayif .15 yanakKem .55 burunBoy .35 burunDer .45 burunH -.15 gozH2 -.2 ustDudak -.4 altDudak -.15 ceneCik .35 ceneBoy .15 gozKat .35 agizEn .15 agizKose -.1
emine kafa_oval .2 kilo .35 burunBoy .2 burunUcEn .5 burunEn3 .3 burunKemer .35 burunDer .1 yanakHac .35 yanakKem .2 altDudak .15 ustDudak -.15 gozAra .05 gozH2 .15 kasAci .2 agizKose .08
irem kafa_ters .25 kafa_oval .15 gozBoy .25 gozDis .45 gozIc .1 burunH -.4 burunUc .15 burunEn1 -.2 ustDudak .4 altDudak .3 agizEn .15 yanakKem .3 ceneUcgen .2 kasYer .2
fatma kilo .35 kafa_yuvar .2 kafaEn .1 yanakHac .2 gozAra .35 gozDis -.55 gozBoy -.15 burunUcEn .5 burunEn3 .5 burunH .3 burunBoy .25 burunKemer .3 altDudak .2 agizEn .25 ceneEn .15 gidi .4 gozTorba .3 gulCizgi .4 agizKose -.08
amara afrika .75 kafa_oval .3 yanakKem .4 gozBoy .15 gozDis .3 yanakHac .2 ceneUcgen .25 ustDudak -.15 altDudak -.12 agizKose .1 ceneCik .3
lena kafa_uzun .35 zayif .2 kafaEn -.25 yanakKem .55 burunBoy .3 burunUc .3 burunKemer -.2 gozKat .45 ustDudak -.5 altDudak -.2 agizEn .3 gulCizgi .3 gozAra -.15 ceneCik .15
suna kafa_elmas .3 zayif .2 yanakKem .5 agizEn .5 agizKose .3 gozBoy .25 burunKemer .4 burunDer .2 gozDis .3 kasAci .4'''
p='src/kisiler.js';s=open(p).read()
for l in Y.split('\n'):
    a=l.split();o=', '.join(f'{a[i]}: {a[i+1]}' for i in range(1,len(a),2))
    s,n=re.subn(r"(  ekle\('%s', .*?'#[0-9a-f]{6}', )\{[^}]*\}"%a[0],lambda m:m[1]+'{ '+o+' }',s,1);assert n==1,a[0]
open(p,'w').write(s)
