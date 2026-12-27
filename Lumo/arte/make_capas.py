# Gera img/capas/*.png (arte) e *_mapa.png (diz ao jogo que parte recebe cada cor)
import json,re,sys
from PIL import Image
sys.path.insert(0,'avat'); import mk2
A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; J=[]
for c in json.load(open('avat/capas.json')):
    f=[x for x in mk2.L if x[0]==c['k']][0][2](); f.save(f"img/capas/{c['k']}.png")
    cells=[]
    for k,n in re.findall(r'([.A-Za-z])(\d*)',c['d']): cells+= [k]*(int(n) if n else 1)
    assert len(cells)==4096
    m=Image.new('RGBA',(64,64),(0,0,0,0))
    for i,k in enumerate(cells):
        if k=='.': continue
        q=A.index(k); xy=(i%64,i//64)
        if q<18: m.putpixel(xy,((q//6+1)*60,(q%6)*50,0,255))      # vermelho = parte (60/120/180), verde = tom (0 a 250)
        else: m.putpixel(xy,tuple(int(c['pal'][q-18][i:i+2],16)//4 for i in (1,3))+(255,255)) # azul 255 = cor fixa (usa a arte)
    m.save(f"img/capas/{c['k']}_mapa.png")
    J.append({x:c[x] for x in('k','p','c','f','l','s')}|({}))
print(json.dumps(J,separators=(',',':')))
