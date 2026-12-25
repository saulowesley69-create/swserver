# Marcos grandes (landmarks) de cada mundo, desenhados em pixel art e colados no fundo
from gen import *
def temple(s,x,y):  # templo de cristal
    s.ell(x,y+2,30,6,s.sh); s.rect(x-26,y-10,52,10,hx('b8c4d8')); s.rect(x-26,y-10,52,2,hx('e4ecf8'))
    for cx in (-20,-8,4,16): s.rect(x+cx,y-34,5,24,hx('dfe8f5')); s.rect(x+cx+3,y-34,2,24,hx('aebbd0'))
    s.poly([(x-30,y-34),(x+30,y-34),(x,y-50)],hx('7ab8e8')); s.poly([(x,y-34),(x+30,y-34),(x,y-50)],hx('5a98cc'))
    crystal(s,x,y-48,16,hx('46e6ff'))
def mushhouse(s,x,y):
    s.ell(x,y+2,24,5,s.sh); s.rect(x-12,y-22,24,22,hx('efe6d2')); s.rect(x+4,y-22,8,22,hx('d6ccb4')); s.rect(x-4,y-12,8,12,hx('8a5a3a')); s.rect(x-10,y-19,5,5,hx('ffe14a'))
    s.ell(x,y-24,26,14,hx('c83ad6')); s.ell(x,y-22,26,8,hx('a02ab0'))
    for dx,dy in ((-14,-30),(2,-34),(14,-26),(-4,-26)): s.ell(x+dx,y+dy,3,2,hx('ffd0ff'))
def pyramid(s,x,y):
    s.ell(x,y+2,34,6,s.sh); s.poly([(x-34,y),(x+34,y),(x,y-44)],hx('e2b46a')); s.poly([(x,y),(x+34,y),(x,y-44)],hx('c08f4a'))
    for k in range(1,6): yy=y-k*7; w=34-k*34*7//44; s.d.line([(x-w,yy),(x+w,yy)],fill=hx('b07e3e'))
    s.rect(x-4,y-50,9,8,hx('bfe9ff')); s.rect(x-3,y-49,3,6,hx('ffffff'))
def icecastle(s,x,y):
    s.ell(x,y+2,32,6,s.sh); c=hx('cdeaff'); d=hx('9fd0f2')
    s.rect(x-22,y-26,44,26,c); s.rect(x+4,y-26,18,26,d)
    for tx in (-26,18): s.rect(x+tx,y-40,9,40,c); s.poly([(x+tx-2,y-40),(x+tx+11,y-40),(x+tx+4,y-54)],hx('7ab8e8'))
    s.rect(x-6,y-40,13,14,c); s.poly([(x-8,y-40),(x+9,y-40),(x,y-58)],hx('7ab8e8')); s.rect(x-4,y-14,9,14,hx('5a8ab8'))
    for tx in (-22,-14,-6,2,10,18): s.rect(x+tx,y-29,4,3,c)
def bigvolcano(s,x,y):
    s.poly([(x-38,y),(x+38,y),(x+10,y-46),(x-10,y-46)],hx('4a2e2a')); s.poly([(x,y),(x+38,y),(x+10,y-46),(x,y-46)],hx('3a2220'))
    s.rect(x-10,y-48,21,3,hx('ff7a1a'))
    for dx,l in ((-4,24),(3,32),(8,18)): s.poly([(x+dx-2,y-46),(x+dx+2,y-46),(x+dx+1,y-46+l),(x+dx-1,y-46+l-3)],hx('ff9a2a'))
    for k in range(4): s.ell(x-4+k*3,y-54-k*6,4+k,3+k,hx('6a5a5a'))
def skycastle(s,x,y):
    cloud(s,x,y+4,30); c=hx('fff4e0')
    s.rect(x-18,y-24,36,24,c); s.rect(x+2,y-24,16,24,hx('ead8b8'))
    for tx in (-22,14): s.rect(x+tx,y-36,9,36,c); s.poly([(x+tx-2,y-36),(x+tx+11,y-36),(x+tx+4,y-48)],hx('ff6a8a'))
    s.poly([(x-10,y-24),(x+10,y-24),(x,y-42)],hx('ff6a8a')); s.rect(x-4,y-12,9,12,hx('8a5a3a')); s.rect(x,y-50,1,8,hx('6a4a3a')); s.rect(x+1,y-50,6,4,hx('ffd84a'))
def tower(s,x,y):
    s.ell(x,y+2,22,5,s.sh); s.rect(x-10,y-70,20,70,hx('2e3366')); s.rect(x,y-70,10,70,hx('242856'))
    for yy in range(y-66,y-4,6):
        for xx in (x-7,x-2,x+3): s.rect(xx,yy,3,3,random.choice([hx('35e6ff'),hx('ff4fd8'),hx('ffd84a'),hx('1a1c40')]))
    s.rect(x-1,y-86,3,16,hx('8a9ab8')); s.ell(x,y-86,3,3,hx('ff4fd8')); s.d.ellipse([x-16,y-80,x+16,y-74],outline=hx('35e6ff'))
def ship(s,x,y):
    s.ell(x,y+2,34,6,s.sh); s.poly([(x-34,y-14),(x+30,y-14),(x+22,y),(x-26,y)],hx('6a4426')); s.poly([(x-34,y-14),(x+30,y-14),(x+28,y-10),(x-32,y-10)],hx('8a5a3a'))
    s.rect(x-2,y-46,4,32,hx('5a3a22')); s.poly([(x+2,y-44),(x+20,y-30),(x+2,y-22)],hx('d8d0b8'));
    for k in range(3): s.d.ellipse([x-20+k*3,y-26-k*8,x-16+k*3,y-22-k*8],outline=hx('9ad8ff'))
    s.rect(x-20,y-10,8,4,hx('ffd84a'))
def treehouse(s,x,y):
    s.ell(x,y+2,26,5,s.sh); s.rect(x-4,y-40,9,40,hx('5a3a22')); s.ell(x,y-50,28,18,hx('3a6a3a')); s.ell(x-4,y-54,20,12,hx('4f8a4a'))
    s.rect(x-14,y-34,28,14,hx('9a6a3a')); s.poly([(x-17,y-34),(x+17,y-34),(x,y-46)],hx('c9a46a')); s.rect(x-3,y-30,6,6,hx('ffd84a'))
    for k in range(5): s.rect(x+6,y-20+k*4,6,1,hx('c9a46a'))
def rocket(s,x,y):
    s.ell(x,y+2,18,4,s.sh); s.rect(x-7,y-50,14,40,hx('eef2fa')); s.rect(x+1,y-50,6,40,hx('c8d0e2')); s.poly([(x-7,y-50),(x+7,y-50),(x,y-64)],hx('ff5a6a'))
    s.poly([(x-7,y-20),(x-16,y-6),(x-7,y-12)],hx('ff5a6a')); s.poly([(x+7,y-20),(x+16,y-6),(x+7,y-12)],hx('d8404e')); s.ell(x,y-38,4,4,hx('35a8ff')); s.ell(x-1,y-39,2,2,hx('bfe9ff'))
    s.poly([(x-5,y-10),(x+5,y-10),(x,y+4)],hx('ffb03a'))
LM=[temple,mushhouse,pyramid,icecastle,bigvolcano,skycastle,tower,ship,treehouse,rocket]
def clear(s,x,y,w,h,base):  # limpa props embaixo do marco
    pass
import gen
for i in range(10):
    random.seed(5000+i); im=gen.scene(i); s=S(im); s.sh=dk(im.getpixel((90,5)),.7)
    # dois marcos por mundo: um na esquerda e um na direita, alturas diferentes
    LM[i](s,44,230); LM[i](s,W-46,560) if False else None
    # segundo marco: decoração menor do mesmo mundo
    LM[i](s,W-44,520)
    im.save(f'w{i+1}.png')
print('ok')
