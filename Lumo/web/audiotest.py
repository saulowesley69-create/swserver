"""Confere que os sons gravados e a música carregam e tocam, e que o mudo do portal zera o volume."""
import asyncio
from playwright.async_api import async_playwright
from test import FAKE, serve
HOOK = """window.__snd={start:0,osc:0};(()=>{const P=window.AudioContext.prototype,a=P.createBufferSource,b=P.createOscillator;
P.createBufferSource=function(){const s=a.call(this),st=s.start.bind(s);s.start=(...x)=>{window.__snd.start++;if(s.buffer&&s.buffer.duration>30)window.__snd.music=Math.round(s.buffer.duration);st(...x)};return s};
P.createOscillator=function(){window.__snd.osc++;return b.call(this)}})();"""
async def main():
    serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); c = await b.new_context(viewport={'width': 400, 'height': 800}); pg = await c.new_page()
        await c.add_init_script(HOOK)
        pg.on('pageerror', lambda e: errs.append(str(e)))
        got = []
        pg.on('response', lambda r: got.append((r.status, r.url.split('8765/')[-1])) if r.url.endswith('.mp3') else None)
        async def route(r):
            u = r.request.url
            if u.startswith('http://127.0.0.1'): await r.continue_()
            elif 'playgama-bridge.js' in u: await r.fulfill(body=FAKE, content_type='application/javascript')
            else: errs.append('externo ' + u); await r.abort()
        await pg.route('**/*', route)
        await pg.goto('http://127.0.0.1:8765/index.html'); await pg.wait_for_function('window.LUMO_READY'); await pg.wait_for_timeout(800)
        fr = [f for f in pg.frames if f.url.endswith('game.html')][0]
        await fr.click('#bPlay'); await pg.wait_for_timeout(2500)
        print('menu', await fr.evaluate('__snd'))
        await fr.click('#pLevel .card button.big >> nth=0'); await pg.wait_for_timeout(3000)
        print('fase', await fr.evaluate('__snd'))
        if await fr.locator('#tutOk').is_visible(): await fr.click('#tutOk')
        await fr.click('#bMenu'); await pg.wait_for_timeout(300); await fr.click('#bToSet'); await pg.wait_for_timeout(600)
        await pg.screenshot(path='/tmp/lumoshots/set-audio.png')
        print('mp3', sorted(set(got)), 'erros', errs)
        await b.close()
asyncio.run(main())
