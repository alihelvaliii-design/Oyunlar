# decodes skins for t/gulus/cek.js: raw RGB half size → o/tx_<id>.raw
import re,base64,io,sys;from PIL import Image
s=open('src/kdoku.js',encoding='utf8').read()
for m in re.finditer(r"(\w+):'data:image/webp;base64,([^']+)'",s):
    i=Image.open(io.BytesIO(base64.b64decode(m[2]))).convert('RGB').resize((1328,1136));open('o/tx_'+m[1]+'.raw','wb').write(i.tobytes())
