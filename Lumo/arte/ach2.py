# Conquistas novas (1.5.0): ícones 512 (Play Games) em ach/ e 64 (jogo) em img/conquistas/
import glob,os
from PIL import Image,ImageDraw,ImageFont
src=open('ach.py').read(); exec(src[:src.index("A=[(")]); F=ImageFont.truetype(glob.glob('/home/claude/swkit/Jersey10.ttf')[0],170)
O=(7,9,24,255)
def sp(p): return Image.open(p).convert('RGBA')
def art(rows,pal):
    im=Image.new('RGBA',(max(map(len,rows)),len(rows)),(0,0,0,0))
    for y,r in enumerate(rows):
        for x,c in enumerate(r):
            if c in pal: im.putpixel((x,y),tuple(int(pal[c][i:i+2],16) for i in(1,3,5))+(255,))
    return im
# semana: 7 cristais (um por dia) | mundo: pedacinho de fase com cristais e estrela
cr=sp('img/crystal_on.png'); cr=cr.crop(cr.getbbox()); cal=Image.new('RGBA',(cr.width*4+18,cr.height*2+6),(0,0,0,0))
import colorsys
def tinge(im,h,sat):
    q=im.copy(); p=q.load()
    for x in range(q.width):
        for y in range(q.height):
            r_,g_,b_,a_=p[x,y]
            if a_: _,s0,v0=colorsys.rgb_to_hsv(r_/255,g_/255,b_/255); p[x,y]=tuple(round(t*255) for t in colorsys.hsv_to_rgb(h,min(1,s0*sat),v0))+(a_,)
    return q
CO=[(.0,1.15),(.075,1.2),(.14,1.2),(.36,1.1),(.52,1),(.62,1.15),(.8,1)]
for i in range(7): cal.alpha_composite(tinge(cr,*CO[i]),((i%4)*(cr.width+6)+(0 if i<4 else (cr.width+6)//2),(i//4)*(cr.height+6)))
T_=sp('img/tile.png'); lado=T_.width; mundo=Image.new('RGBA',(lado*3,lado*2),(0,0,0,0))
for i,o in enumerate(['img/crystal_on.png','img/wall.png','img/star_on.png','img/wall.png','img/mirror_a.png','img/crystal_on.png']):
    xy=((i%3)*lado,(i//3)*lado); mundo.alpha_composite(T_,xy); mundo.alpha_composite(sp(o).resize((lado,lado),0),xy)
bus=art([".....kkkkkk.....","...kkaaaaaakk...","..kaawwwwwwaak..",".kaawwwwwwrwaak.",".kawwwwwwrrwwak.","kawwwwwwrrrwwwak","kawwwwwrrrwwwwak","kawwwwbkkrwwwwak","kawwwwbbkwwwwwak","kawwwbbbwwwwwwak","kawwwbbwwwwwwwak",".kawwbwwwwwwwak.",".kaawwwwwwwwaak.","..kaawwwwwwaak..","...kkaaaaaakk...",".....kkkkkk....."],{'k':'#070918','a':'#d9a441','w':'#eaf2ff','r':'#ff5a6a','b':'#3a6fe0'})
def grade(L,g=2):
    w=max(i.width for i in L); im=Image.new('RGBA',(w*2+g,w*2+g),(0,0,0,0))
    for i,q in enumerate(L): im.paste(q.resize((w,w),0),((i%2)*(w+g),(i//2)*(w+g)))
    return im
blocos=grade([sp('img/blocos/parede_%d.png'%i) for i in (8,6,4,11)])
capas=grade([sp('img/capas/%s.png'%k) for k in ('lobo','dragao','rei','samurai')],4)
N=[('decorador','g',blocos,None),('energia','b',sp('img/energy.png'),'20'),('fio','b',sp('img/mirror_rot.png'),'0'),('relampago','b',sp('img/clock.png'),None),
('luzes','p',sp('img/emitter.png'),'12'),('cofre','p',sp('img/coin.png'),'5000'),('sequencia','p',sp('img/star_on.png'),'10'),('semana','p',cal,'7'),('explorador','p',bus,'25'),
('mundo','y',mundo,'15'),('arquiteto','y',sp('img/wall.png'),'10'),('capas','r',capas,None)]
for k,t,s,txt in N:
    dark,lite=tiers[t]; im=Image.new('RGBA',(512,512),(10,14,31,255)); d=ImageDraw.Draw(im); lo=tuple(int(c*.6) for c in lite)
    d.rectangle((0,0,511,511),fill=dark); d.rectangle((24,24,487,487),fill=(14,20,44)); d.rectangle((24,24,487,36),fill=lite); d.rectangle((24,475,487,487),fill=lo); d.rectangle((24,24,36,487),fill=lite); d.rectangle((475,24,487,487),fill=lo)
    s=s.crop(s.getbbox()); alvo=400 if k=='semana' else 300 if k=='mundo' else 270 if txt else 340; k2=max(1,alvo//max(s.size)) if max(s.size)<=alvo else 0
    if k=='capas': k2=0; alvo=400
    q=s.resize((s.width*k2,s.height*k2),0) if k2 else s.resize((alvo,alvo),0); im.alpha_composite(q,((512-q.width)//2,(512-q.height)//2-(52 if txt else 0)))
    if txt:
        x=(512-d.textlength(txt,font=F))/2
        for dx in range(-8,9,4):
            for dy in range(-8,9,4): d.text((x+dx,330+dy),txt,font=F,fill=O[:3])
        d.text((x,330),txt,font=F,fill=lite)
    im.convert('RGB').save(f'ach/{k}.png')
q=Image.new('RGBA',(18,18),(0,0,0,0)); q.paste(bus,(1,1)); q.resize((72,72),0).save('img/ui/ic_comunidade.png')
os.makedirs('img/conquistas',exist_ok=True)
for p in glob.glob('ach/*.png'):
    n=os.path.basename(p)
    if n not in('ach.png','achsheet.png'): Image.open(p).convert('RGB').resize((96,96),Image.LANCZOS).save('img/conquistas/'+n)
S=Image.new('RGB',(6*210+10,2*210+10),(4,5,10))
for i,(k,*_) in enumerate(N): S.paste(Image.open(f'ach/{k}.png').resize((200,200),Image.LANCZOS),(10+(i%6)*210,10+(i//6)*210))
S.save('avat/conquistas_novas.png')
