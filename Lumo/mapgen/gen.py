# Gera os fundos em pixel art dos 10 mundos do mapa (180 x 675 cada, mostrado em 2x)
from PIL import Image, ImageDraw
import random, math
W, H = 180, 675
def hx(c): c=c.lstrip('#'); return tuple(int(c[i:i+2],16) for i in (0,2,4))
def mix(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
def dk(c,f=.75): return tuple(int(v*f) for v in c)
def lt(c,f=.35): return tuple(int(v+(255-v)*f) for v in c)

class S:
    def __init__(s,im): s.im=im; s.d=ImageDraw.Draw(im)
    def px(s,x,y,c):
        if 0<=x<W and 0<=y<H: s.im.putpixel((int(x),int(y)),c)
    def rect(s,x,y,w,h,c): s.d.rectangle([x,y,x+w-1,y+h-1],fill=c)
    def ell(s,x,y,rx,ry,c): s.d.ellipse([x-rx,y-ry,x+rx,y+ry],fill=c)
    def poly(s,p,c): s.d.polygon(p,fill=c)
    def shadow(s,x,y,rx,ry=None): s.ell(x,y,rx,ry or max(1,rx//3),(0,0,0,0) if False else s.sh)

# ---------------- props ----------------
def pine(s,x,y,sz,c=hx('2f8a4a'),snow=False):
    s.ell(x,y+1,sz//2+2,2,s.sh); s.rect(x-1,y-3,3,4,hx('6b4426'))
    for i,k in enumerate(range(3)):
        w=sz-i*sz//4; yy=y-3-i*(sz//3)
        s.poly([(x-w//2,yy),(x+w//2,yy),(x,yy-sz//2)],c)
        s.poly([(x,yy),(x+w//2,yy),(x,yy-sz//2)],dk(c,.8))
        if snow: s.poly([(x-w//5,yy-sz//4),(x+w//5,yy-sz//4),(x,yy-sz//2)],hx('f4fbff'))
def roundtree(s,x,y,sz,c,glow=None):
    s.ell(x,y+1,sz//2+1,2,s.sh); s.rect(x-1,y-sz//2,3,sz//2+1,hx('5a3a22'))
    s.ell(x,y-sz//2-sz//3,sz//2,sz//2-1,dk(c,.8)); s.ell(x-1,y-sz//2-sz//3-1,sz//2-1,sz//2-2,c)
    s.ell(x-sz//5,y-sz//2-sz//2,sz//5,sz//6,lt(c,.3))
    if glow:
        for i in range(4): s.px(x+random.randint(-sz//2+2,sz//2-2),y-sz//2-sz//3+random.randint(-sz//3,sz//3),glow)
def crystal(s,x,y,sz,c):
    s.ell(x,y+1,sz//2+2,2,s.sh)
    for dx,h,w in ((-sz//3,sz*2//3,sz//4),(sz//3,sz//2,sz//4),(0,sz,sz//3)):
        cx=x+dx; s.poly([(cx-w,y),(cx+w,y),(cx+w,y-h+w),(cx,y-h),(cx-w,y-h+w)],c)
        s.poly([(cx,y),(cx+w,y),(cx+w,y-h+w),(cx,y-h)],dk(c,.72))
        s.d.line([(cx-w+1,y-2),(cx-w+1,y-h+w)],fill=lt(c,.6))
def pond(s,x,y,rx,ry,c,edge):
    s.ell(x,y,rx+2,ry+2,edge); s.ell(x,y,rx,ry,c); s.ell(x-rx//3,y-ry//3,rx//3,max(1,ry//4),lt(c,.4))
def flowers(s,x,y,cols):
    for i in range(5):
        fx,fy=x+random.randint(-6,6),y+random.randint(-4,4); c=random.choice(cols)
        s.px(fx,fy,c); s.px(fx+1,fy,c); s.px(fx,fy+1,c); s.px(fx+1,fy+1,lt(c,.5))
def lamp(s,x,y,c):
    s.ell(x,y+1,3,1,s.sh); s.rect(x,y-14,2,14,hx('3a3f5a')); s.rect(x-2,y-18,6,4,hx('3a3f5a')); s.rect(x-1,y-17,4,2,c)
    s.ell(x+1,y-16,5,4,c+(0,)) if False else None
def mushroom(s,x,y,sz,c):
    s.ell(x,y+1,sz//2,2,s.sh); s.rect(x-1,y-sz//2,3,sz//2+1,hx('e8e0d0'))
    s.ell(x,y-sz//2,sz//2,sz//3,c); s.ell(x,y-sz//2+1,sz//2,sz//5,dk(c,.75)); s.px(x-sz//4,y-sz//2-1,lt(c,.7)); s.px(x+sz//5,y-sz//2-2,lt(c,.7))
def cactus(s,x,y,sz):
    g=hx('3e9a4a'); s.ell(x,y+1,4,1,s.sh); s.rect(x-2,y-sz,5,sz,g); s.rect(x+1,y-sz,2,sz,dk(g,.8))
    s.rect(x-6,y-sz*2//3,4,3,g); s.rect(x-6,y-sz*2//3-5,3,6,g); s.rect(x+3,y-sz//2,4,3,g); s.rect(x+5,y-sz//2-6,3,7,g)
def palm(s,x,y):
    s.ell(x,y+1,6,2,s.sh)
    for i in range(16): s.rect(x+int(math.sin(i/6)*3),y-i,3,1,hx('9a6a3a'))
    tx,ty=x+3,y-16; g=hx('3fae55')
    for a in (-2.6,-1.9,-1.2,-.5,.2):
        for r in range(9): s.rect(tx+int(math.cos(a)*r),ty+int(math.sin(a)*r)+r*r//14,2,2,g if r%3 else dk(g,.8))
def mirrorpillar(s,x,y):
    s.ell(x,y+1,5,2,s.sh); s.rect(x-4,y-20,9,20,hx('c9a46a')); s.rect(x-3,y-19,7,14,hx('bfe9ff')); s.rect(x-2,y-18,2,10,hx('ffffff')); s.rect(x-5,y-22,11,3,hx('a8844a'))
def rock(s,x,y,sz,c):
    s.ell(x,y+1,sz//2+1,2,s.sh); s.ell(x,y-sz//3,sz//2,sz//3+1,c); s.ell(x-1,y-sz//3-1,sz//3,sz//5,lt(c,.25))
def igloo(s,x,y):
    s.ell(x,y+1,11,3,s.sh); s.d.pieslice([x-10,y-18,x+10,y+2],180,360,fill=hx('eef7ff')); s.rect(x-10,y-8,21,1,hx('c4d8ea'))
    s.d.line([(x-6,y-15),(x-6,y-8)],fill=hx('c4d8ea')); s.d.line([(x+4,y-16),(x+4,y-8)],fill=hx('c4d8ea')); s.d.pieslice([x-3,y-8,x+3,y+4],180,360,fill=hx('3a5a7a'))
def volcano(s,x,y):
    s.poly([(x-16,y),(x+16,y),(x+5,y-20),(x-5,y-20)],hx('4a2e2a')); s.poly([(x,y),(x+16,y),(x+5,y-20),(x,y-20)],hx('3a2220'))
    s.rect(x-5,y-21,11,2,hx('ff7a1a')); s.poly([(x-2,y-20),(x+2,y-20),(x+1,y-10),(x-1,y-12)],hx('ff9a2a'))
def lavapool(s,x,y,rx,ry): pond(s,x,y,rx,ry,hx('ff6a1a'),hx('2a1a18')); s.ell(x+rx//3,y,rx//4,max(1,ry//3),hx('ffd23a'))
def cloud(s,x,y,sz):
    c=hx('ffffff'); sd=hx('dbe8f7'); s.ell(x,y+2,sz,sz//3,sd); s.ell(x-sz//2,y,sz//2,sz//3,c); s.ell(x+sz//3,y-1,sz//2,sz//2-1,c); s.ell(x-sz//6,y-sz//4,sz//3,sz//3,c)
def island(s,x,y):
    s.poly([(x-14,y),(x+14,y),(x+6,y+10),(x,y+14),(x-6,y+9)],hx('8a5a3a')); s.ell(x,y,15,4,hx('5ccf5a')); s.ell(x-4,y-1,6,2,lt(hx('5ccf5a'),.3))
    roundtree(s,x+5,y,10,hx('3fae55')); s.rect(x-9,y+3,2,10,hx('9ad8ff'))
def balloon(s,x,y):
    s.ell(x,y,7,8,hx('ff5a6a')); s.rect(x-1,y-8,3,16,hx('ffd84a')); s.d.line([(x-5,y+5),(x-2,y+12)],fill=hx('6a4a3a')); s.d.line([(x+5,y+5),(x+2,y+12)],fill=hx('6a4a3a')); s.rect(x-3,y+12,6,4,hx('9a6a3a'))
def building(s,x,y,w,h,c):
    s.rect(x-w//2,y-h,w,h,c); s.rect(x,y-h,w-w//2,h,dk(c,.8))
    for yy in range(y-h+3,y-3,5):
        for xx in range(x-w//2+2,x+w//2-2,4): s.rect(xx,yy,2,2,random.choice([hx('35e6ff'),hx('ff4fd8'),hx('ffd84a'),dk(c,.6),dk(c,.6)]))
def holo(s,x,y,c):
    s.ell(x,y,6,2,dk(c,.5)); s.d.ellipse([x-6,y-14,x+6,y-2],outline=c); s.d.line([(x,y-2),(x,y-16)],fill=lt(c,.4))
def coral(s,x,y,c):
    s.ell(x,y+1,6,2,s.sh)
    for a in (-1,0,1):
        for i in range(10): s.rect(x+a*4+int(math.sin(i/2+a)*1.5),y-i,2,1,c)
        s.ell(x+a*4,y-10,2,2,lt(c,.4))
def seaweed(s,x,y):
    for i in range(18): s.rect(x+int(math.sin(i/3)*2),y-i,2,1,hx('2fae7a') if i%4 else hx('1f8a5a'))
def shell(s,x,y): s.d.pieslice([x-4,y-4,x+4,y+4],180,360,fill=hx('ffb0c8')); s.d.line([(x,y),(x,y-4)],fill=hx('d97aa0'))
def willow(s,x,y):
    s.ell(x,y+1,9,2,s.sh); s.rect(x-1,y-14,3,14,hx('4a3a2a')); s.ell(x,y-16,11,7,hx('3a6a3a'))
    for i in range(-9,10,3): s.rect(x+i,y-14,1,8+abs(i)//2,hx('4f8a4a'))
def lily(s,x,y): s.ell(x,y,4,2,hx('3fae55')); s.px(x+1,y-1,hx('ffb0d0'))
def hut(s,x,y):
    for dx in (-6,5): s.rect(x+dx,y-6,1,6,hx('5a3a22'))
    s.rect(x-7,y-12,15,6,hx('9a6a3a')); s.poly([(x-9,y-12),(x+9,y-12),(x,y-20)],hx('c9a46a')); s.rect(x-1,y-11,3,4,hx('ffd84a'))
def planet(s,x,y,r,c):
    s.ell(x,y,r,r,c); s.ell(x-r//3,y-r//3,r//2,r//2,lt(c,.3)); s.d.arc([x-r-5,y-3,x+r+5,y+3],0,180,fill=lt(c,.5))
def asteroid(s,x,y,sz): rock(s,x,y,sz,hx('7a6a8a'))
def station(s,x,y):
    s.rect(x-14,y-2,28,4,hx('8a9ab8')); s.rect(x-3,y-6,7,12,hx('c8d4ea')); s.rect(x-16,y-6,4,12,hx('35a8ff')); s.rect(x+12,y-6,4,12,hx('35a8ff')); s.px(x,y-4,hx('ff5a6a'))
def sparkle(s,x,y,c):
    s.px(x,y,c); s.px(x-1,y,dk(c,.7)); s.px(x+1,y,dk(c,.7)); s.px(x,y-1,dk(c,.7)); s.px(x,y+1,dk(c,.7))

def blobs(s,cols,n,rmin,rmax):
    for _ in range(n): s.ell(random.randint(0,W),random.randint(0,H),random.randint(rmin,rmax),random.randint(rmin//2+1,rmax//2+1),random.choice(cols))

# ---------------- mundos ----------------
WORLDS=[
 ('2f9a52','58c06a', lambda s,x,y,k: [pine,pine,crystal,pondp,flw,lampp,crystal][k%7](s,x,y)),
]
def edge_pts(n,seed):
    random.seed(seed); pts=[]
    for i in range(n):
        side=i%2; x=random.randint(6,40) if side==0 else random.randint(W-40,W-6)
        y=int((i+random.random())*H/n); pts.append((x,y))
    pts.sort(key=lambda p:p[1]); return pts
def scene(idx):
    random.seed(1000+idx)
    B=[('4caf5a','5fc46a','3f9a4c'),('163a3e','1d4a4e','12302f'),('e9c27a','f2d38f','d8ab62'),('e8f3fb','ffffff','cfe2ef'),('3a2624','4a302c','2c1c1a'),('7cc6f2','9ad6ff','6ab4e2'),('1c1d3a','262850','15162c'),('15467a','1d5a92','0f3560'),('22412e','2c5238','18321f'),('120c2e','1c1440','0a0620')][idx]
    base,hi,lo=hx(B[0]),hx(B[1]),hx(B[2])
    im=Image.new('RGB',(W,H),base); s=S(im); s.sh=dk(base,.7)
    blobs(s,[hi,lo],26,8,22)
    if idx==6:  # piso em grade
        for y in range(0,H,12): s.d.line([(0,y),(W,y)],fill=hx('2a2c5e'))
        for x in range(0,W,12): s.d.line([(x,0),(x,H)],fill=hx('2a2c5e'))
    if idx in (5,9) or idx==7:
        for _ in range(70): s.px(random.randint(0,W-1),random.randint(0,H-1),lt(base,.6))
    if idx==9:
        for _ in range(4): s.ell(random.randint(0,W),random.randint(0,H),random.randint(20,40),random.randint(14,26),random.choice([hx('2a1650'),hx('3a1a5a'),hx('14205a')]))
        for _ in range(90): s.px(random.randint(0,W-1),random.randint(0,H-1),random.choice([hx('ffffff'),hx('bcd0ff'),hx('ffe9a8')]))
    # props nas bordas (ordem por y para sobrepor certo)
    items=[]
    for i in range(46):
        side=i%2; x=random.randint(4,44) if side==0 else random.randint(W-44,W-4); y=random.randint(18,H-6); items.append((y,x,random.random()))
    # alguns no meio (pequenos), longe do caminho central fica a cargo da sinuosidade
    items.sort()
    for y,x,r in items:
        if idx==0:
            if r<.4: pine(s,x,y,random.randint(14,20))
            elif r<.6: crystal(s,x,y,random.randint(10,15),hx('46e6ff'))
            elif r<.7: pond(s,x,y,9,5,hx('3aa8e6'),hx('2a7a4a'))
            elif r<.85: flowers(s,x,y,[hx('ff6a8a'),hx('ffe14a'),hx('ffffff')])
            else: lamp(s,x,y,hx('ffe14a'))
        elif idx==1:
            if r<.4: roundtree(s,x,y,random.randint(14,18),hx('1fae8a'),hx('c8ff4a'))
            elif r<.75: mushroom(s,x,y,random.randint(8,13),random.choice([hx('ff4fd8'),hx('a45aff')]))
            else: sparkle(s,x,y,hx('d8ff5a'))
        elif idx==2:
            if r<.35: cactus(s,x,y,random.randint(10,15))
            elif r<.55: mirrorpillar(s,x,y)
            elif r<.7: palm(s,x,y)
            else: rock(s,x,y,random.randint(6,10),hx('c08a4a'))
        elif idx==3:
            if r<.45: pine(s,x,y,random.randint(14,19),hx('2f7a5a'),snow=True)
            elif r<.7: crystal(s,x,y,random.randint(10,14),hx('9adfff'))
            elif r<.8: igloo(s,x,y)
            else: pond(s,x,y,10,5,hx('a8dcf5'),hx('ffffff'))
        elif idx==4:
            if r<.25: lavapool(s,x,y,9,5)
            elif r<.4: volcano(s,x,y)
            elif r<.7: crystal(s,x,y,random.randint(9,14),hx('ff7a2a'))
            else: rock(s,x,y,random.randint(7,11),hx('5a3a34'))
        elif idx==5:
            if r<.5: cloud(s,x,y,random.randint(10,16))
            elif r<.8: island(s,x,y)
            else: balloon(s,x,y-6)
        elif idx==6:
            if r<.55: building(s,x,y,random.randint(14,20),random.randint(22,40),random.choice([hx('2e3366'),hx('3a2e5a'),hx('24304e')]))
            elif r<.8: holo(s,x,y,random.choice([hx('35e6ff'),hx('ff4fd8')]))
            else: lamp(s,x,y,hx('35e6ff'))
        elif idx==7:
            if r<.4: coral(s,x,y,random.choice([hx('ff6aa8'),hx('ffa04a'),hx('c86aff')]))
            elif r<.75: seaweed(s,x,y)
            elif r<.88: shell(s,x,y)
            else:
                for k in range(3): s.d.ellipse([x+k*2-2,y-k*6-2,x+k*2+2,y-k*6+2],outline=hx('9ad8ff'))
        elif idx==8:
            if r<.35: willow(s,x,y)
            elif r<.6: pond(s,x,y,10,5,hx('1f4a3a'),hx('16301f')); lily(s,x-3,y); lily(s,x+4,y+1)
            elif r<.75: hut(s,x,y)
            else: sparkle(s,x,y,hx('e8ff6a'))
        else:
            if r<.35: planet(s,x,y,random.randint(5,9),random.choice([hx('ff8a5a'),hx('5ad8ff'),hx('c86aff'),hx('ffd84a')]))
            elif r<.65: asteroid(s,x,y,random.randint(6,10))
            elif r<.75: station(s,x,y)
            else: sparkle(s,x,y,hx('ffffff'))
    return im
if __name__=='__main__':
    for i in range(10): scene(i).save(f'w{i+1}.png')
