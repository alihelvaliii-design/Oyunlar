# writes the face traits of the fixed people into kisiler.js: python3 -I t/yuz/yuzler.py
import re
Y='''burcu kafa_oval .3 yanakHac .45 gozBoy .15 gozDis .25 burunUc .4 burunBoy -.3 altDudak .2 agizEn .1 ceneBoy -.2 kasYer .2
nilgun kafa_kare .25 kafaYag .25 yanakHac .3 agizEn .3 burunKemer .35 burunBoy .15 gidi .2 gozAra .2
melis kafa_yuvar .45 yanakHac .5 burunUc .5 burunBoy -.35 gozBoy .12 gozAra .3 agizEn -.15 ustDudak .2 ceneBoy -.1 gamze .3
selin kafa_elmas .6 yanakKem .6 gozDis .6 cekik .15 burunBoy .2 burunKemer .15 agizEn .2 ustDudak .25 altDudak .35 kafaYag -.2
derya kafa_uzun .35 yanakKem .5 ceneEn .4 agizEn .45 burunBoy .1 gozAra .3 ustDudak -.15 kafaYag -.1
zeynep kafa_ters .5 gozBoy .25 gozH2 .3 gozDis -.35 altDudak .35 ustDudak .15 burunEn2 .25 yanakHac .45 agizEn -.2 ceneBoy -.2 kafaEn .1
elif kafa_oval .4 kafaEn -.25 burunBoy .35 burunKemer .45 ustDudak -.3 altDudak -.12 gozKat .4 gozAra .15 yanakHac .1
ayse kafa_yuvar .6 kilo .35 yanakHac .45 burunUcEn .4 burunBoy -.1 agizKose .2
hatice kafa_yuvar .35 kilo .2 burunUcEn .3 agizEn -.12 agizKose .3 gozH2 .1 ustDudak -.1
gulsen kilo .5 kafa_ucgen .18 kafa_yuvar .3 yanakHac .4 gamze .5 agizEn .4 burunBoy -.3 burunUc .3 gozBoy .1 agizKose .25
ceren kafa_uzun .3 burunKemer .75 burunBoy .35 burunDer .25 gozDis .4 gozAra -.2 ustDudak .35 altDudak .4 kafaEn -.2 ceneUcgen .3
seda kafa_kare .4 yanakKem .5 agizEn .5 ustDudak .45 altDudak .5 gozDis .5 burunUc .2 ceneEn .3 yanakHac .2
nehir kafaEn .25 kafa_yuvar .2 ceneCik .25 gozAra .45 gozBoy .15 burunBoy -.2 burunEn2 .3 agizEn -.3 ustDudak .3 altDudak .4 asya .25 yanakHac .3
pinar kafa_uzun .5 kafaEn -.25 yanakKem .65 burunBoy .45 gozH2 -.2 agizEn .15 ustDudak -.1 ceneCik .3
emine kafa_kare .5 kilo .35 burunBoy .4 burunUcEn .4 yanakHac .3 ceneEn .3
irem kafa_elmas .3 kafa_ters .3 gozBoy .3 gozDis .45 gozIc .25 ustDudak .4 altDudak .35 burunUc .35 burunBoy -.15 agizEn .1 yanakKem .4 ceneUcgen .3
fatma kilo .35 kafa_yuvar .4 kafaEn .15 yanakHac .4 gozAra .3 gozDis -.3 burunUcEn .35 burunBoy .15 altDudak .25 agizEn .15
amara afrika .75 kafa_oval .3 yanakKem .45 gozBoy .25 gozDis .3 yanakHac .3 ceneUcgen .25 ustDudak -.15 altDudak -.12 agizKose .15
lena kafa_uzun .4 zayif .2 kafaEn -.2 yanakKem .6 burunBoy .3 gozKat .45 ustDudak -.3 agizEn .25
suna kafa_elmas .4 zayif .2 yanakKem .5 agizEn .45 agizKose .35 gozBoy .25 burunKemer .3
mert kafa_uzun .35 ceneCik .3 burunBoy .2 gozBoy .15 yanakKem .3 kafaEn -.15 burunUc .15
kemal kilo .4 kafa_kare .4 kafa_yuvar .2 burunBoy .35 burunKemer .5 burunUcEn .5 agizKose .25
emre kasli .35 kafa_kare .35 ceneEn .5 yanakKem .4 burunEn1 .3 agizEn .3 ceneYarik .5 gozAra .15
hasan kafa_uzun .45 zayif .1 burunBoy .45 burunKemer .6 agizKose .3 kulakBoy .4 yanakKem .3
can kafa_oval .5 gozBoy .3 gozDis -.2 burunUc .2 ceneEn -.3 ceneBoy -.15 ustDudak .5 altDudak .35 yanakHac .3
baris kafa_elmas .5 burunEn2 -.3 gozH1 .15 agizEn .15 ceneUcgen .35 kafaEn -.1 alinBoy .15 ustDudak -.2 burunBoy .15
yusuf kafa_ters .5 zayif .25 gozBoy .2 kulakAcik .8 ceneEn -.25 ceneUcgen .3 burunBoy .25 burunKemer .3
orhan kafa_kare .5 kilo .2 ceneCik .3 ceneEn .3 ustDudak -.35 burunBoy .15 gozTorba .3
tolga kasli .3 kafa_ucgen .4 burunEn2 .5 burunUcEn .4 yanakKem .3 gozAra .3 kafaEn .15
ibrahim kilo .55 kafa_yuvar .75 yanakHac .6 agizKose .3 burunUcEn .5 burunBoy -.2 gozBoy .15
deniz kafa_elmas .7 yanakKem .5 burunH -.3 ustDudak .35 altDudak .3 gozDis .45 kafaEn -.2 erkek -.15
samuel afrika .75 kafa_kare .3 ceneEn .25 ustDudak -.1 altDudak -.12 yanakKem .3
ali kafa_uzun .3 zayif .15 agizKose .4 burunBoy .4 kafaEn -.2 gozAra .2 burunUcEn .3 kulakBoy .4
okan kafa_oval .3 kafa_uzun .25 burunBoy .35 ceneYarik .8 burunKemer .35 yanakHac .3 alinBoy .2'''
p='src/kisiler.js';s=open(p).read();n=0
for l in Y.split('\n'):
    w=l.split();o='{ '+', '.join(f'{a}: {b}' for a,b in zip(w[1::2],w[2::2]))+' }'
    s,c=re.subn(r"(ekle\('"+w[0]+r"',.*?'#[0-9a-f]{6}', )\{[^}]*\}",lambda m:m[1]+o,s,count=1);n+=c
open(p,'w').write(s);print(n)
