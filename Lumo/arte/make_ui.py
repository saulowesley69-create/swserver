# Gera os arquivos PNG da interface: botões (normal e apertado), painéis e ícones. Tudo pixel art.
from PIL import Image
def hx(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def mix(a,b,t): return tuple(round(a[i]*(1-t)+b[i]*t) for i in range(3))
O=hx('#070918'); S=4
def save(px,W,H,p):
    im=Image.new('RGBA',(W,H),(0,0,0,0))
    for (x,y),c in px.items(): im.putpixel((x,y),c if len(c)==4 else c+(255,))
    im.resize((W*S,H*S),0).save(p)
def botao(n,bg,lo,hi):
    bg,lo,hi=map(hx,(bg,lo,hi)); W,H=12,13
    for ap in (0,1):
        px={}; B=H-2 # linha do contorno de baixo (a última linha é a sombra)
        for x in range(W):
            for y in range(H):
                if y==H-1:
                    if 0<x<W-1 and not ap: px[x,y]=(0,0,0,110)
                    continue
                ex=x in(0,W-1); ey=y in(0,B)
                if ex and ey: continue
                if ex or ey: px[x,y]=O; continue
                if not ap:
                    c=bg
                    if y==2: c=mix(bg,hi,.35)
                    if y==B-2: c=mix(bg,lo,.35)
                    if y==1: c=hi
                    if y==B-1: c=lo
                    if x==1 and y<B-1: c=hi if y<3 else mix(bg,hi,.6)
                    if x==W-2 and y>1: c=lo if y>B-3 else mix(bg,lo,.6)
                    if (x,y)==(1,1): c=mix(hi,(255,255,255),.6)
                    if (x,y) in((W-2,1),(1,B-1)): c=bg
                else:
                    c=mix(bg,lo,.25)
                    if y==1: c=lo
                    if y==2: c=mix(bg,lo,.55)
                    if y==B-1: c=mix(bg,hi,.4)
                    if x==1: c=mix(bg,lo,.7)
                    if x==W-2: c=mix(bg,lo,.4)
                px[x,y]=c
        save(px,W,H,f'img/ui/btn_{n}{"_ap" if ap else ""}.png')
def painel(n,bg,borda,lo):
    bg,bd,lo=map(hx,(bg,borda,lo)); W=H=12; px={}
    for x in range(W):
        for y in range(H):
            d=min(x,y,W-1-x,H-1-y); cn=(x in(0,W-1)) and (y in(0,H-1))
            if cn: continue
            c=O if d==0 else bd if d==1 else bg
            if d==1 and y==1: c=mix(bd,(255,255,255),.22)
            if d==1 and y==H-2: c=lo
            if d==2 and y==2: c=mix(bg,O,.35)
            px[x,y]=c
    save(px,W,H,f'img/ui/painel_{n}.png')
BT={'escuro':('#262e66','#151a40','#4250a0'),'azul':('#35c8ff','#1a7fae','#a6f4ff'),'claro':('#a9b8e6','#66739f','#e6ecff'),'vinho':('#7a2a3c','#4a1624','#b04a62'),'petroleo':('#1f6f8f','#11455a','#4ec9ee'),
'vermelho':('#ff5a6a','#9e2a36','#ffb3ba'),'rubi':('#c8384a','#7a1e2a','#ff8a96'),'roxo':('#b06bff','#5e2f9e','#e2c6ff'),'cinza':('#4a4f72','#2a2d45','#8a90b8'),'amarelo':('#ffd84a','#a8841a','#fff3b0'),'verde':('#3ad86a','#1f8a40','#a8ffc0'),'laranja':('#ffb347','#b06a1a','#ffe0a8')}
for k,v in BT.items(): botao(k,*v)
painel('azul','#1a2050','#3a4590','#262f6a'); painel('ouro','#1a2050','#ffd84a','#a8841a'); painel('vinho','#2a1424','#8a3448','#5a2030'); painel('escuro','#111638','#2b346f','#1c2350')
IC={'menu':["...........","###########","###########","...........","###########","###########","...........","###########","###########"],
'desfazer':["....#.......","...##.......","..#########.",".###########","..##########","...##....###","....#....###",".........###","........####","...########.","...#######.."],
'reiniciar':["...#####..##",".#########.#".replace('.#########.#','.###########'),"###...######","##.....#####","##....######","##..........","##........##","###......###",".##########.","...######..."],
'dica':["...#####...","..#######..",".#########.",".####.####.",".###...###.",".####.####.","..###.###..","...##.##...","...#####...","...........","...#####...","....###...."],
'apagar':["##.......##","###.....###",".###...###.","..###.###..","...#####...","....###....","...#####...","..###.###..",".###...###.","###.....###","##.......##"],
'cadeado':["...#####...","..#######..","..##...##..","..##...##..",".#########.","###########","#####.#####","####...####","#####.#####","###########",".#########."],
'sortear':[".#########.","###########","##..###..##","##..###..##","###########","####...####","####...####","###########","##..###..##","##..###..##","###########",".#########."],
'lixo':["....###....","###########","###########","...........",".#########.",".#.##.##.#.".replace('.#.##.##.#.','.##.#.#.##.'),".##.#.#.##.",".##.#.#.##.",".##.#.#.##.",".#########.","..#######.."]}
NI2={'mover': ['.....#.....', '....###....', '...#####...', '.....#.....', '.#...#...#.', '###########', '.#...#...#.', '.....#.....', '...#####...', '....###....', '.....#.....'], 'ajustes': ['....###....', '.##.###.##.', '.#########.', '..###.###..', '###.....###', '###.....###', '###.....###', '..###.###..', '.#########.', '.##.###.##.', '....###....'], 'jogar': ['##.......', '####.....', '######...', '########.', '#########', '########.', '######...', '####.....', '##.......'], 'lupa': ['..####.....', '.######....', '###..###...', '##....##...', '##....##...', '###..###...', '.######....', '..#######..', '.....#####.', '......#####', '.......###.'], 'editar': ['........##.', '.......####', '......#####', '.....#####.', '....#####..', '...#####...', '..#####....', '.#####.....', '.####......', '####.......', '##.........'], 'enviar': ['....###....', '...#####...', '..#######..', '.#########.', '....###....', '....###....', '....###....', '....###....', '...........', '.#########.', '.#########.'], 'voltar': ['....##.....', '...###.....', '..#########', '.##########', '###########', '.##########', '..#########', '...###.....', '....##.....'], 'pontos': ['##..##..##', '##..##..##']}
IC.update(NI2)
NI={'musica': ['....#######', '....#######', '....##...##', '....##...##', '....##...##', '....##...##', '.#####.####', '######.####', '######.###.', '.####......'], 'som': ['....##...#.', '...###.#..#', '######..#.#', '######..#.#', '######..#.#', '######..#.#', '...###.#..#', '....##...#.'], 'mais': ['....###....', '....###....', '....###....', '....###....', '###########', '###########', '###########', '....###....', '....###....', '....###....', '....###....'], 'menos': ['###########', '###########', '###########']}
IC.update(NI)
def icone(n,B,esp=False):
    H=len(B)+2; W=max(map(len,B))+2; on={(x+1,y+1) for y,r in enumerate(B) for x,c in enumerate(r) if c=='#'}; im=Image.new('RGBA',(W,H),(0,0,0,0))
    for x,y in on:
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            if (x+dx,y+dy) not in on: im.putpixel((x+dx,y+dy),O+(255,))
    for x,y in on: im.putpixel((x,y),((255,255,255) if (x,y-1) not in on else (150,170,220) if (x,y+1) not in on else (222,232,255))+(255,))
    M=max(W,H); q=Image.new('RGBA',(M,M),(0,0,0,0)); q.paste(im,((M-W)//2,(M-H)//2)); q=q.resize((M*4,M*4),0)
    q.save(f'img/ui/ic_{n}.png'); 
    if esp: q.transpose(Image.FLIP_LEFT_RIGHT).save('img/ui/ic_refazer.png')
for k,v in IC.items(): icone(k,v,k=='desfazer')
im=Image.new('RGBA',(26,11),(0,0,0,0)); o=O+(255,); y1=hx('#ffd84a')+(255,); y2=hx('#c99a1c')+(255,); d=hx('#2a1a00')+(255,)
for x in range(26):
    for y in range(11):
        if (x in(0,25)) and (y in(0,10)): continue
        im.putpixel((x,y),o if x in(0,25) or y in(0,10) else y2 if y==9 else (255,243,176,255) if y==1 else y1)
L={'P':["####","#..#","####","#...","#..."],'R':["####","#..#","###.","#.#.","#..#"],'O':["####","#..#","#..#","#..#","####"]}
for i,ch in enumerate('PRO'):
    for y,r in enumerate(L[ch]):
        for x,c in enumerate(r):
            if c=='#': im.putpixel((4+i*6+x,3+y),d); 
im.resize((104,44),0).save('img/ui/selo_pro.png')

# bolinhas das fases no mapa: uma cor por mundo (normal e com 3 estrelas)
C=['#35c8ff', '#33eb61', '#eb33ad', '#ebbd33', '#eb6a33', '#9e33eb', '#33ebbd', '#336aeb', '#9eeb33', '#e8ecff']
def no(n,c,anel=None):
    c=hx(c); W,H=17,18; px={}; r=8.2
    for x in range(W):
        for y in range(H):
            d=((x-8)**2+(y-8)**2)**.5; ds=((x-8)**2+(y-9.4)**2)**.5
            if d<=r:
                if d>7.1: k=O
                elif anel and d>5.9: k=hx(anel) if y<11 else mix(hx(anel),O,.3)
                else:
                    k=c
                    if y<=4: k=mix(c,(255,255,255),.38)
                    elif y>=12: k=mix(c,O,.32)
                    elif y>=10: k=mix(c,O,.14)
                    if (x,y) in ((5,4),(6,4),(5,5)): k=(255,255,255)
                px[x,y]=k
            elif ds<=r: px[x,y]=O
    save(px,W,H,f'img/ui/fase_{n}.png')
for i,c in enumerate(C): no(i,c); no(f'{i}_3',c,'#ffd84a')
no('travada','#5a607a')

# trilha do mapa (peças carimbadas ao longo do caminho; 1 ponto = 3 px na tela) e placas dos mundos
def disco(n,d,f,h=None):
    h=h or d; im=Image.new('RGBA',(d,h),(0,0,0,0)); c=(d-1)/2
    for x in range(d):
        for y in range(h):
            c0=f(x,y,((x-c)**2+(y-c)**2)**.5)
            if c0: im.putpixel((x,y),c0+(255,))
    im.save(f'img/map/{n}.png')
disco('trilha_borda',13,lambda x,y,r:O if r<=6.3 else None)
disco('trilha_base',11,lambda x,y,r:hx('#2a3166') if r<=5.3 else None)
disco('trilha_base_on',11,lambda x,y,r:hx('#17506e') if r<=5.3 else None)
def pedra(n,a,b,c,d):
    B=[".hhhhh.","hhaaaab","haaaaab","aaaaaab","aaaaabb",".bbbbb.",".ddddd."]; m={'h':b,'a':a,'b':c,'d':d}
    im=Image.new('RGBA',(7,7),(0,0,0,0))
    for y,r in enumerate(B):
        for x,k in enumerate(r):
            if k!='.': im.putpixel((x,y),hx(m[k])+(255,))
    im.save(f'img/map/{n}.png')
pedra('trilha_pedra','#4a559c','#6c79c4','#38417e','#1c2150'); pedra('trilha_pedra_on','#46dcff','#d6fbff','#1fa3d4','#0e3a55')
for i,c in enumerate(C): c=hx(c); botao(f'x{i}','#%02x%02x%02x'%c,'#%02x%02x%02x'%mix(c,O,.42),'#%02x%02x%02x'%mix(c,(255,255,255),.5))
import os
for i in range(len(C)): os.replace(f'img/ui/btn_x{i}.png',f'img/ui/placa_{i}.png'); os.remove(f'img/ui/btn_x{i}_ap.png')
im=Image.new('RGBA',(11,11),(0,0,0,0))
for x in range(11):
    for y in range(11):
        if x in(0,10) and y in(0,10): continue
        k=O if x in(0,10) or y in(0,10) else hx('#a8ffc0') if y==1 else hx('#1f8a40') if y==9 else hx('#3ad86a')
        if (4<=x<=6 and 3<=y<=7 and x==5) or (y==5 and 3<=x<=7): k=hx('#06240f')
        im.putpixel((x,y),k+(255,))
im.resize((44,44),0).save('img/ui/mais.png')

def seg(n,bg,lo,hi):
    bg,lo,hi=map(hx,(bg,lo,hi)); W,H=6,12; px={}
    for x in range(W):
        for y in range(H):
            if x in(0,W-1) and y in(0,H-1): continue
            px[x,y]=O if x in(0,W-1) or y in(0,H-1) else hi if y==1 or (x==1 and y<5) else lo if y==H-2 or x==W-2 else bg
    save(px,W,H,f'img/ui/vol_{n}.png')
for k,v in {'azul': ('#35c8ff', '#1a7fae', '#a6f4ff'), 'ouro': ('#ffd84a', '#a8841a', '#fff3b0'), 'vazio': ('#1a2050', '#11163a', '#262f6a')}.items(): seg(k,*v)

def presente():
    W=H=24; px={}
    def ret(x0,y0,x1,y1,c,lo,hi):
        for x in range(x0,x1+1):
            for y in range(y0,y1+1):
                k=c
                if x==x1-1 or y==y1-1: k=lo
                if x==x0+1 or y==y0+1: k=hi
                if x in(x0,x1) or y in(y0,y1): k=O
                px[x,y]=k
    caixa=[hx(h) for h in ('#35c8ff','#1b7fb0','#7cf0ff')]; fita=[hx(h) for h in ('#ffd23d','#c98a12','#fff09a')]
    ret(3,11,20,22,*caixa); ret(1,7,22,11,*caixa)
    ret(10,11,13,22,*fita); ret(10,7,13,11,*fita)
    laco=['.OOO......OOO.','OhaaO....OaahO','OaOOaO..OaOOaO','OaOOaaOOaaOOaO','.OaaaaaaaaaaO.','..OOOaaaaOOO..']
    cor={'O':O,'a':fita[0],'h':fita[2]}
    for j,l in enumerate(laco):
        for i,ch in enumerate(l):
            if ch in cor: px[5+i,2+j]=cor[ch]
    save(px,W,H,'img/ui/presente.png')
presente()
