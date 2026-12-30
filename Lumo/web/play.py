"""Joga as primeiras fases sozinho no navegador e confere anúncios, dica, loja, ajustes e editor."""
import asyncio, sys
from playwright.async_api import async_playwright
from test import FAKE, serve
async def main():
    serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 400, 'height': 800}, has_touch=True); pg = await c.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        async def route(r):
            u = r.request.url
            if u.startswith('http://127.0.0.1'): await r.continue_()
            elif 'playgama-bridge.js' in u: await r.fulfill(body=FAKE, content_type='application/javascript')
            else: errs.append('externo ' + u); await r.abort()
        await pg.route('**/*', route)
        await pg.goto('http://127.0.0.1:8765/index.html'); await pg.wait_for_function('window.LUMO_READY'); await pg.wait_for_timeout(800)
        W = pg.wait_for_timeout
        fr = [f for f in pg.frames if f.url.endswith('game.html')][0]
        async def vis(s): return await fr.locator(s).is_visible()
        async def close_tut():
            for _ in range(4):
                if await vis('#tutOk'): await fr.click('#tutOk'); await W(250)
        await fr.click('#bPlay'); await W(900); await fr.click('#pLevel .card button.big >> nth=0'); await W(2500)
        won = 0
        for i in range(6):
            await close_tut()
            if i == 1:
                await fr.click('#bHint'); await W(900); await close_tut()
            moves = await fr.evaluate('''i=>{const L=LumoLevels.getLevel(i),r=document.getElementById('cv').getBoundingClientRect(),cs=Math.floor(Math.min((r.width-28)/L.w,(r.height-28)/L.h)),ox=r.left+Math.round((r.width-cs*L.w)/2),oy=r.top+Math.round((r.height-cs*L.h)/2);
              const at=(q,n)=>({x:ox+q.x*cs+cs/2,y:oy+q.y*cs+cs/2,n});const out=[];for(const s of L.sol)out.push(at(s,s.t));
              for(const rr of L.rot){const e=L.rotSol.find(q=>q.x===rr.x&&q.y===rr.y);if(e&&e.t!==rr.t)out.push(at(rr,1))}return out}''', i)
            for m in moves:
                for _ in range(m['n']):
                    await close_tut()
                    if await vis('#sWin'): break
                    k = await pg.evaluate('window.LUMO_ZOOM'); bx = await pg.locator('#g').bounding_box(); await pg.mouse.click(bx['x'] + m['x'] * k, bx['y'] + m['y'] * k); await W(220)
            await W(2600)
            if not await vis('#sWin'):
                await pg.screenshot(path='/tmp/lumoshots/stuck.png'); print('nao venceu a fase', i + 1); break
            won += 1
            if i == 0: await pg.screenshot(path='/tmp/lumoshots/win.png')
            await fr.click('#bNext'); await W(2500)
        print('fases vencidas:', won, 'log:', await pg.evaluate('__log'))
        await close_tut(); await fr.click('#bMenu'); await W(400); await fr.click('#bToTitle'); await W(500)
        if await vis('#qYes'): await fr.click('#qYes'); await W(700)
        for btn, shot, back in [('#bShop', 'shop', '#shopBack'), ('#bSettings', 'set', '#setback'), ('#bCreate', 'create', '#myback'), ('#bDaily', 'daily', None)]:
            await fr.click(btn); await W(1200); await close_tut(); await pg.screenshot(path=f'/tmp/lumoshots/{shot}.png')
            if back: await fr.click(back); await W(600)
        print('erros:', errs[:8])
        await b.close()
asyncio.run(main())
