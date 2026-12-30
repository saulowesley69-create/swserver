"""Tira fotos reais do jogo e monta as capas e capturas do envio (pasta envio/)."""
import asyncio, base64, json, os
from playwright.async_api import async_playwright
from test import FAKE, serve, HERE
A = os.path.join(HERE, '..', 'app', 'src', 'main', 'assets'); OUT = os.path.join(HERE, 'envio'); SHOT = '/tmp/lumoshots'
def b64(p): return 'data:%s;base64,%s' % ('font/woff2' if p.endswith('woff2') else 'image/png', base64.b64encode(open(p, 'rb').read()).decode())

async def play_shot(b, level, name, vp=(360, 640)):
    c = await b.new_context(viewport={'width': vp[0], 'height': vp[1]}, device_scale_factor=3, has_touch=True); pg = await c.new_page()
    save = {'stars': [3] * level, 'lang': 'en', 'tips': {k: 1 for k in ['t0','t1','t2','tF','tR','tO','tW','tS','tB','tT','tP','tI','tX','tD','tG']}, 'coins': 1240}
    fake = FAKE.replace('st={};', 'st={lumo_save:%s};' % json.dumps(json.dumps(save)))
    async def route(r):
        if r.request.url.startswith('http://127.0.0.1'): await r.continue_()
        else: await r.fulfill(body=fake, content_type='application/javascript')
    await pg.route('**/*', route)
    await pg.goto('http://127.0.0.1:8765/index.html'); await pg.wait_for_function('window.LUMO_READY'); await pg.wait_for_timeout(1000)
    fr = [f for f in pg.frames if f.url.endswith('game.html')][0]
    await fr.click('#bPlay'); await pg.wait_for_timeout(900)
    await pg.screenshot(path=f'{SHOT}/map.png')
    await fr.click('#pLevel .card button.big >> nth=0'); await pg.wait_for_timeout(2600)
    await fr.add_style_tag(content='#tutB,#tutHand,#toast,#achPop{display:none!important}')
    moves = await fr.evaluate('''i=>{const L=LumoLevels.getLevel(i),r=document.getElementById('cv').getBoundingClientRect(),cs=Math.floor(Math.min((r.width-28)/L.w,(r.height-28)/L.h)),ox=r.left+Math.round((r.width-cs*L.w)/2),oy=r.top+Math.round((r.height-cs*L.h)/2);
      const at=(q,n)=>({x:ox+q.x*cs+cs/2,y:oy+q.y*cs+cs/2,n});const out=[];for(const s of L.sol)out.push(at(s,s.t));
      for(const rr of L.rot){const e=L.rotSol.find(q=>q.x===rr.x&&q.y===rr.y);if(e&&e.t!==rr.t)out.push(at(rr,1))}return out}''', level)
    k = await pg.evaluate('window.LUMO_ZOOM'); bx = await pg.locator('#g').bounding_box()
    last = None
    total = sum(m['n'] for m in moves); done = 0
    for m in moves:
        for _ in range(m['n']):
            if done == total - 1: await pg.wait_for_timeout(500); await pg.screenshot(path=f'{SHOT}/{name}-quase.png')
            await pg.mouse.click(bx['x'] + m['x'] * k, bx['y'] + m['y'] * k); done += 1; await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(450); await pg.screenshot(path=f'{SHOT}/{name}.png')
    await c.close()

def art(w, h, layout):
    f = b64(os.path.join(A, 'fonts', 'jersey-10-latin-400-normal.woff2'))
    im = lambda n: b64(os.path.join(A, 'img', n + '.png'))
    # cena: emissor -> espelho -> cristal, feita com as peças do jogo
    scene = f'''<div class="sc"><div class="beam h"></div><div class="beam v"></div><img class="em" src="{im('emitter')}"><img class="mi" src="{im('mirror_a')}"><img class="cr" src="{im('crystal_on')}">
      <img class="st s1" src="{im('star_on')}"><img class="st s2" src="{im('star_on')}"><img class="st s3" src="{im('star_on')}"></div>'''
    css = f'''@font-face{{font-family:J;src:url({f})}}*{{box-sizing:border-box}}body{{margin:0;width:{w}px;height:{h}px;overflow:hidden;font-family:J;position:relative;background:radial-gradient(circle at 50% 35%,#333c8c,#0a0e24 72%)}}
    img{{image-rendering:pixelated;position:absolute}}.sc{{position:absolute;width:600px;height:600px;transform-origin:0 0}}
    .beam{{position:absolute;background:#3ee6ff;box-shadow:0 0 40px #3ee6ff}}.beam::after{{content:'';position:absolute;background:#eaffff}}
    .h{{left:100px;top:397px;width:310px;height:46px}}.h::after{{left:0;right:0;top:18px;height:10px}}.v{{left:387px;top:190px;width:46px;height:250px}}.v::after{{top:0;bottom:0;left:18px;width:10px}}
    .em{{left:30px;top:340px;width:160px}}.mi{{left:308px;top:318px;width:204px}}.cr{{left:295px;top:20px;width:230px;filter:drop-shadow(0 0 30px #3ee6ff)}}
    .st{{width:78px}}.s1{{left:150px;top:80px}}.s2{{left:505px;top:250px}}.s3{{left:170px;top:500px}}
    h1{{position:absolute;margin:0;font-weight:400;line-height:1;background:linear-gradient(90deg,#35e6ff,#ff5ad0);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 8px 0 #05070f);letter-spacing:6px}}'''
    return f'<style>{css}{layout}</style>{scene}<h1>LUMO</h1>'

async def main():
    serve(); os.makedirs(OUT, exist_ok=True); os.makedirs(SHOT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for lv, n in [(73, 'g1'), (103, 'g2'), (44, 'g3')]:
            await play_shot(b, lv, n)
        layouts = {'capa_800x800': (800, 800, '.sc{left:154px;top:30px;transform:scale(.82)}h1{font-size:270px;left:0;right:0;text-align:center;bottom:26px}'),
                   'capa_1080x1920': (1080, 1920, '.sc{left:60px;top:720px;transform:scale(1.6)}h1{font-size:420px;left:0;right:0;text-align:center;top:190px}'),
                   'capa_1920x1080': (1920, 1080, '.sc{left:1030px;top:120px;transform:scale(1.4)}h1{font-size:450px;left:110px;top:300px}')}
        for name, (w, h, css) in layouts.items():
            c = await b.new_context(viewport={'width': w, 'height': h}); pg = await c.new_page()
            await pg.set_content(art(w, h, css)); await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'{OUT}/{name}.png'); await c.close()
        await b.close()
asyncio.run(main())
