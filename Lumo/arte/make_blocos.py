# Cores dos blocos do editor: img/blocos/piso_N.png e parede_N.png (0 = original)
import colorsys; from PIL import Image
C=[None,(.6,.72,1.05),(.52,.75,1.15),(.45,.65,1.05),(.36,.62,1),(.25,.65,1.05),(.14,.72,1.3),(.075,.75,1.2),(0,.66,1.1),(.95,.55,1.25),(.86,.62,1.05),(.75,.6,1.1),(.07,.5,.8),(.6,.05,1),(.6,.06,1.7),(.65,.35,.5)]
for n,o in (('piso','tile'),('parede','wall')):
    im=Image.open(f'img/{o}.png').convert('RGBA')
    for i,c in enumerate(C):
        q=im.copy()
        if c:
            h,s,v=c; p=q.load()
            for x in range(q.width):
                for y in range(q.height):
                    r,g,b,a=p[x,y]
                    if a: p[x,y]=tuple(round(t*255) for t in colorsys.hsv_to_rgb(h,s,min(1,max(r,g,b)/255*v)))+(a,)
        q.save(f'img/blocos/{n}_{i}.png')
S=Image.new('RGB',(16*70,150),(10,14,31))
for i in range(16):
    for j,n in enumerate(('piso','parede')): t=Image.open(f'img/blocos/{n}_{i}.png').convert('RGBA').resize((64,64),0); S.paste(t,(i*70+3,j*70+5),t)
S.save('avat/pv.png')
