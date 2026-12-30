import re,sys
for f in sys.argv[1:]:
    s=open('src/'+f+'.js',encoding='utf8').read(); seen=[]
    for m in re.finditer(r"'((?:[^'\\\n]|\\.){12,})'|\"((?:[^\"\\\n]|\\.){12,})\"|`((?:[^`\\]|\\.){12,})`",s):
        t=next(x for x in m.groups() if x)
        if re.search(r'[a-zçğıöşü]{3,} [a-zçğıöşüA-ZÇĞİÖŞÜ]',t) and re.search(r'[ıışğüöçİŞĞÜÖÇ]|[.?!]$',t) and not re.search(r'gl_|vec[234]|float |<div|=>|\bpath d',t) and len(t)<500 and t not in seen: seen.append(t)
    print('=====',f,len(seen)); print('\n'.join(seen))
