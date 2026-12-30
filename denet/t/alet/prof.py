# level over time and bands of a wav: python3 -I t/alet/prof.py a.wav step_s
import sys,wave,numpy as np
for f in sys.argv[2:]:
    w=wave.open(f);x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).mean(1)/32768;n=int(44100*float(sys.argv[1]));L=[]
    for i in range(0,len(x)-n+1,n):
        s=x[i:i+n];F=np.abs(np.fft.rfft(s*np.hanning(n)))**2;q=np.fft.rfftfreq(n,1/44100);b=[10*np.log10(F[(q>=a)&(q<c)].sum()/n/n*4+1e-12) for a,c in((20,150),(150,700),(700,2500),(2500,6000),(6000,20000))]
        L.append('%d(%s)'%(10*np.log10((s*s).mean()+1e-12),' '.join('%d'%v for v in b)))
    print(f.split('/')[-1],'|'.join(L))
