"""Abre o jogo num navegador, com um portal de mentira, e tira fotos das telas."""
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
FAKE = """
window.__log=[];(function(){const h={},st={};const emit=(e,v)=>(h[e]||[]).forEach(f=>f(v));
window.bridge={initialize:()=>Promise.resolve(),setGameLoadingProgress:p=>{},EVENT_NAME:{INTERSTITIAL_STATE_CHANGED:'i',REWARDED_STATE_CHANGED:'r',AUDIO_STATE_CHANGED:'a',PAUSE_STATE_CHANGED:'p'},
storage:{get:k=>Promise.resolve(k.map(x=>st[x]??null)),set:(k,v)=>{k.forEach((x,i)=>st[x]=v[i]);__log.push('save '+k);return Promise.resolve()}},
platform:{language:'en',isAudioEnabled:true,on:(e,f)=>(h[e]=h[e]||[]).push(f),sendMessage:m=>__log.push(m)},
advertisement:{isInterstitialSupported:true,isRewardedSupported:true,on:(e,f)=>(h[e]=h[e]||[]).push(f),
showInterstitial:p=>{__log.push('inter');setTimeout(()=>{emit('i','opened');emit('i','closed')},200)},
showRewarded:p=>{__log.push('reward');setTimeout(()=>{emit('r','opened');emit('r','rewarded');emit('r','closed')},200)}}};})();
"""
def serve():
    H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.join(HERE, 'out', 'game'))
    H.log_message = lambda *a: None
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), H)
    threading.Thread(target=s.serve_forever, daemon=True).start()
async def main():
    serve(); shots = sys.argv[1] if len(sys.argv) > 1 else '/tmp/lumoshots'; os.makedirs(shots, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for name, vp, touch in [('phone', (400, 800), True), ('desk', (1280, 720), False)]:
            c = await b.new_context(viewport={'width': vp[0], 'height': vp[1]}, has_touch=touch, device_scale_factor=2 if touch else 1)
            pg = await c.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type in ('error', 'warning') else None)
            external = []
            async def route(r):
                u = r.request.url
                if u.startswith('http://127.0.0.1'): await r.continue_()
                elif 'playgama-bridge.js' in u: await r.fulfill(body=FAKE, content_type='application/javascript')
                else: external.append(u); await r.abort()
            await pg.route('**/*', route)
            await pg.goto('http://127.0.0.1:8765/index.html'); await pg.wait_for_function('window.LUMO_READY', timeout=15000)
            await pg.wait_for_timeout(900); await pg.screenshot(path=f'{shots}/{name}-1title.png')
            g = pg.frame_locator('#g'); await g.locator('#bPlay').click(); await pg.wait_for_timeout(1200); await pg.screenshot(path=f'{shots}/{name}-2map.png')
            await g.locator('#pLevel .card button.big').first.click(); await pg.wait_for_timeout(2500); await pg.screenshot(path=f'{shots}/{name}-3level.png')
            print(name, 'errors:', errs[:8], 'external:', external[:5], 'log:', await pg.evaluate('__log'))
            await c.close()
        await b.close()
if __name__ == "__main__": asyncio.run(main())
