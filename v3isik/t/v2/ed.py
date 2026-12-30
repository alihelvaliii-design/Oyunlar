# before | after | difference of the strokes of etki.js, finger = magenta cross
import json,base64,io
from PIL import Image,ImageDraw,ImageChops
W=Image.new('RGB',(1260,1260))
for r,n in enumerate(['kalem','kopukFircasi','agda']):
    a,b=[Image.open(io.BytesIO(base64.b64decode(q))).convert('RGB') for q in json.load(open(f'o/ed_{n}.json'))]
    d=ImageChops.difference(a,b).point(lambda v:min(255,v*4))
    for c,im in enumerate([a,b,d]):
        im=im.resize((420,420));D=ImageDraw.Draw(im);D.line((200,210,220,210),fill=(255,0,255));D.line((210,200,210,220),fill=(255,0,255));W.paste(im,(c*420,r*420))
W.save('o/ged.jpg')
