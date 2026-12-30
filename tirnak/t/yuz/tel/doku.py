# raw skins for the offline renderer: o/tel/<skin>.rgb (1104x1392), isik.rgba
import base64,io,re,os;from PIL import Image
s=open('src/kdoku.js').read();os.makedirs('o/tel',exist_ok=True)
for k,b in re.findall(r"^(\w+):'data:image/webp;base64,([^']+)'",s,re.M): im=Image.open(io.BytesIO(base64.b64decode(b))).convert('RGB');open(f'o/tel/{k}.rgb','wb').write(im.tobytes())
b=re.search(r"KDOKU_ISIK = 'data:image/webp;base64,([^']+)'",s).group(1);im=Image.open(io.BytesIO(base64.b64decode(b))).convert('RGBA');print(im.size);open('o/tel/isik.rgba','wb').write(im.resize((1104,1392)).tobytes())
