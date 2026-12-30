# neck of the face model against the skin of the body, linear ratios per skin
import sys,glob
from PIL import Image
T=sys.argv[1].split(',')
lin=lambda v:(v/255/12.92 if v<10 else ((v/255+.055)/1.055)**2.4)
for t,f in zip(T,sorted(glob.glob('o/yk_*.png'))):
    im=Image.open(f).convert('RGB')
    def o(x0,y0,x1,y1):
        p=[im.getpixel((x,y)) for x in range(x0,x1) for y in range(y0,y1)]; return [sum(lin(q[c]) for q in p)/len(p) for c in range(3)]
    a=o(215,254,245,262); b=o(215,284,245,292)
    print(t,[round(255*v) for v in a],[round(255*v) for v in b],'carpan',[round(a[c]/b[c],3) for c in range(3)])
