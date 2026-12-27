# Musicas originais do Lumo (sintetizadas aqui, sem samples). O fim emenda no comeco: tudo que passa do final volta pro inicio.
import numpy as np, sys, wave
from scipy.signal import fftconvolve, butter, sosfilt
SR=44100
f=lambda m:440*2**((m-69)/12)
class T:
    def __init__(s,bpm,bars):
        s.b=60/bpm; s.n=int(round(bars*4*s.b*SR)); s.dry=np.zeros((s.n,2)); s.wet=np.zeros((s.n,2))
    def add(s,x,beat,vol,pan=0,rev=.4):
        i=int(round(beat*s.b*SR))%s.n; l=np.cos((pan+1)*np.pi/4)*vol; r=np.sin((pan+1)*np.pi/4)*vol
        idx=(i+np.arange(len(x)))%s.n
        for ch,g in((0,l),(1,r)):
            np.add.at(s.dry[:,ch],idx,x*g); np.add.at(s.wet[:,ch],idx,x*g*rev)
rng=np.random.default_rng(7)
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def piano(m,dur=3.2,vel=1.):
    n=int(dur*SR); t=np.arange(n)/SR; F=f(m); x=np.zeros(n); B=.0004
    for h in range(1,9):
        fh=F*h*np.sqrt(1+B*h*h)
        if fh>9000: break
        a=[1,.5,.24,.13,.07,.04,.02,.012][h-1]*(.55+.45*vel)**(h-1)
        d=(1.5*(261/F)**.45)/(1+.35*(h-1))
        for dt in(-.35,.4): x+=.5*a*np.sin(2*np.pi*(fh+dt*h*.5)*t+rng.random()*.4)*np.exp(-t/d)
    k=int(.03*SR); th=np.zeros(n); th[:k]=rng.standard_normal(k)*np.exp(-np.arange(k)/(.006*SR)); th=sosfilt(butter(2,900,fs=SR,output='sos'),th)
    x=(x+th*.35)*np.minimum(1,t/.007); x[-2000:]*=np.linspace(1,0,2000); return x*vel
def bell(m,dur=3.,vel=1.):
    n=int(dur*SR); t=np.arange(n)/SR; F=f(m); x=np.zeros(n)
    for r,a,d in((1,1,1.3),(2.003,.3,.8),(2.76,.22,.5),(5.4,.09,.2),(8.9,.03,.08)):
        if F*r<15000: x+=a*np.sin(2*np.pi*F*r*t)*np.exp(-t/d)
    x*=np.minimum(1,t/.002); x[-2000:]*=np.linspace(1,0,2000); return x*vel
def pluck(m,dur=1.1,vel=1.):
    n=int(dur*SR); t=np.arange(n)/SR; F=f(m); x=np.zeros(n)
    for h in range(1,12):
        if F*h>8000: break
        x+=np.sin(2*np.pi*F*h*t)/h*np.exp(-t*(3.2+h*2.6))
    x*=np.minimum(1,t/.004); x[-1500:]*=np.linspace(1,0,1500); return x*vel
def pad(m,dur,cut=900):
    n=int(dur*SR); t=np.arange(n)/SR; F=f(m); x=np.zeros(n)
    for dt in(-.0035,-.001,.0015,.004):
        ph=rng.random(12)*6.28
        for h in range(1,12):
            g=1/h/(1+(F*h/cut)**2)
            if g<.002: break
            x+=g*np.sin(2*np.pi*F*(1+dt)*h*t+ph[h])
    a=min(2.2,dur*.35); return x*.25*np.minimum(1,t/a)*np.minimum(1,(dur-t)/a)*(1+.08*np.sin(2*np.pi*.17*t))
def sub(m,dur):
    n=int(dur*SR); t=np.arange(n)/SR; F=f(m); return (np.sin(2*np.pi*F*t)+.25*np.sin(4*np.pi*F*t))*np.minimum(1,t/.06)*np.exp(-t/2.4)*np.minimum(1,(dur-t)/.2)
def shaker(vel):
    n=int(.09*SR); x=rng.standard_normal(n)*np.minimum(1,np.arange(n)/(.012*SR))*np.exp(-np.arange(n)/(.02*SR)); return sosfilt(butter(2,[5000,11000],'band',fs=SR,output='sos'),x)*vel
def finish(s,name,rv):
    L=int(3.6*SR); out=np.zeros_like(s.dry)
    for ch in(0,1):
        t=np.arange(L)/SR; ir=rng.standard_normal(L)*np.exp(-t/.85)*np.minimum(1,t/.02); ir=sosfilt(butter(1,[180,4200],'band',fs=SR,output='sos'),ir); ir/=np.sqrt((ir**2).sum())
        y=np.fft.irfft(np.fft.rfft(s.wet[:,ch])*np.fft.rfft(np.pad(ir,(0,s.n-L))),s.n)   # reverb circular = emenda perfeita
        out[:,ch]=s.dry[:,ch]+rv*y
    out-=out.mean(0); X=np.fft.rfft(out,axis=0); fr=np.fft.rfftfreq(s.n,1/SR)[:,None]; X*=1/(1+(35/np.maximum(fr,1))**4); X*=1/np.sqrt(1+(fr/9500)**4); out=np.fft.irfft(X,s.n,axis=0)
    out=np.tanh(out/np.abs(out).max()*1.25); out*=.80/np.abs(out).max()
    w=wave.open(name,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes()); w.close(); print(name,round(s.n/SR,2),'s rms',round(float(np.sqrt((out**2).mean())),3))
# ---- menu: 70 bpm, re maior lidio, noite estrelada ----
def menu():
    s=T(70,24); ch=[(38,[57,62,66,69,73]),(43,[59,62,66,69,74]),(47,[57,62,66,69,74]),(45,[57,61,64,69,71]),(43,[59,62,66,71,74]),(42,[57,61,64,69,73]),(40,[55,59,62,66,71]),(45,[57,62,64,69,71])]
    mel={0:[(0,78),(1.5,81),(3,76)],1:[(0,74),(2,78)],2:[(0,81),(1.5,83),(3,78)],3:[(0,76)],4:[(0,83),(1.5,81),(3,78)],5:[(0,76),(2,73)],6:[(0,78),(1,79),(2.5,74)],7:[(0,76),(2,71)]}
    for b in range(24):
        r,c=ch[b%8]; B=b*4; sec=b//8
        for m in c[:4]: s.add(pad(m,4.9*s.b,1300+250*sec),B-.3,.085,(m%5-2)*.2,.6)
        s.add(sub(r,3.6*s.b),B,.13,0,.1)
        pat=[0,2,1,3,2,4,3,1] if sec!=1 else [0,3,2,4,1,3,4,2]
        for k,i in enumerate(pat):
            if sec==0 and k%2 and b<4: continue
            s.add(piano(c[i],3,.42+.16*(k%4==0)+.08*rng.random()),B+k*.5+rng.normal(0,.008),.30,-.25+.1*(i%3),.5)
        if sec!=0 or b>=4:
            for q,m in mel[b%8]: s.add(bell(m+(12 if sec==1 and q else 0),3.4,.5+.2*rng.random()),B+q+rng.normal(0,.008),.30,.3-.15*(m%3),.9)
        if b%2: 
            for k in range(3): s.add(bell(c[(k*2)%5]+24,2,.35),B+2.5+k*.25,.10,.6-.5*k,1.2)
    finish(s,'menu.wav',1.15)
# ---- fases: 84 bpm, si menor/re, arpejo que anda sem cansar ----
def fases():
    s=T(84,32); ch=[(47,[59,62,66,69,73]),(43,[59,62,66,67,74]),(38,[57,62,64,66,69]),(45,[57,61,64,66,71]),(40,[55,59,62,66,71]),(43,[55,59,62,69,74]),(42,[57,61,64,69,71]),(45,[57,61,62,64,69])]
    mel=[[(0,78),(1.5,76),(2,74)],[(.5,71),(2,74)],[(0,76),(1.5,78),(3,81)],[(0,76)],[(0,79),(1.5,78),(2.5,74)],[(1,71),(2,74),(3,76)],[(0,73),(2,76)],[(0,74),(2,69)]]
    for b in range(32):
        r,c=ch[b%8]; B=b*4; sec=b//8
        for m in c[:4]: s.add(pad(m-(12 if m>66 else 0),4.8*s.b,1200),B-.25,.075,(m%5-2)*.22,.6)
        s.add(sub(r,1.9*s.b),B,.12,0,.05); s.add(sub(r,1.6*s.b),B+2.5,.08,0,.05)
        ar=[0,2,3,1,4,2,3,2] if sec%2==0 else [0,3,1,4,2,4,3,1]
        for k in range(8):
            s.add(pluck(c[ar[k]]+(12 if (k+b)%8==5 else 0),1.1,.6+.3*(k%4==0)),B+k*.5,.25,.45*np.sin(k*.8+b),.55)
        for k in range(8): s.add(shaker(.5 if k%2 else .25),B+k*.5+(.02 if k%2 else 0),.09*(1 if sec else .6),.25,.2)
        if sec in(1,3):
            for q,m in mel[b%8]: s.add(bell(m+(12 if sec==3 and q>1.4 else 0),2.8,.5+.15*rng.random()),B+q,.27,.25,.9)
        if sec in(0,2):
            for q,m in ((0,c[0]),(0,c[2]),(1.5,c[3]),(3,c[4])): s.add(piano(m+(12 if sec==2 and q else 0),2.8,.42+.1*rng.random()),B+q+rng.normal(0,.006),.26,-.3,.5)
        if sec==3 and b%2==0: s.add(piano(c[4],3,.4),B+1,.22,-.35,.6)
    finish(s,'fases.wav',.9)
menu(); fases()
