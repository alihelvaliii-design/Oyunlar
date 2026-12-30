# writes src/shell.html from t/ui/stil.css (readable) and the two small fonts (Caladea, SIL OFL, subset). Call: python3 -I t/ui/kabuk.py
import base64,os,re
B=os.path.dirname(os.path.abspath(__file__))+'/';b=lambda n:base64.b64encode(open(B+n,'rb').read()).decode()
css=re.sub(r'(?ms)/\*.*?\*/\n?','',open(B+'stil.css',encoding='utf8').read())
font="@font-face{font-family:'Kart';font-weight:700;font-style:normal;src:url(data:font/woff2;base64,%s) format('woff2')}\n@font-face{font-family:'Kart';font-weight:700;font-style:italic;src:url(data:font/woff2;base64,%s) format('woff2')}\n"%(b('kart-b.woff2'),b('kart-bi.woff2'))
open(B+'../../src/shell.html','w',encoding='utf8').write('<style>'+font+css+'</style>\n<div id="yukle" role="status">Dükkân açılıyor<i></i></div>\n<canvas id="c"></canvas>\n<div id="ui"></div>\n')
