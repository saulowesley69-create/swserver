import asyncio
from playwright.async_api import async_playwright
from test import FAKE, serve
async def main():
    serve()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for n, w, h, t in [('land', 800, 380, True), ('square', 800, 800, False), ('small', 320, 560, True)]:
            c = await b.new_context(viewport={'width': w, 'height': h}, has_touch=t, is_mobile=t, screen={'width': w, 'height': h}); pg = await c.new_page()
            async def route(r):
                if r.request.url.startswith('http://127.0.0.1'): await r.continue_()
                else: await r.fulfill(body=FAKE, content_type='application/javascript')
            await pg.route('**/*', route)
            await pg.goto('http://127.0.0.1:8765/index.html'); await pg.wait_for_function('window.LUMO_READY'); await pg.wait_for_timeout(900)
            await pg.screenshot(path=f'/tmp/lumoshots/{n}-title.png')
            g = pg.frame_locator('#g'); await g.locator('#bPlay').click(); await pg.wait_for_timeout(900); await g.locator('#pLevel .card button.big').first.click(); await pg.wait_for_timeout(2400)
            await pg.screenshot(path=f'/tmp/lumoshots/{n}-level.png'); await c.close()
        await b.close()
asyncio.run(main())
