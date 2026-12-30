"""Grava um vídeo vertical do jogo sendo jogado (para TikTok/Shorts/Reels), com legendas e a música do jogo."""
import asyncio, json, os, shutil, subprocess, sys, time
from playwright.async_api import async_playwright
from test import FAKE, serve, HERE
OUT = os.path.join(HERE, 'out'); TMP = '/tmp/lumovid'
FONT = os.path.join(HERE, '..', 'app', 'src', 'main', 'assets', 'fonts', 'jersey-10-latin-400-normal.woff2')
TXT = {'pt': ['Liga a luz no cristal...', 'Fica difícil rápido', 'Tu consegue essa?', 'LUMO: jogo de luz'],
       'en': ['Light up the crystal...', 'It gets hard fast', 'Can you solve this one?', 'LUMO: a light puzzle']}
SEG = [(0, 650), (44, 260), (103, 210)]

async def record(b, lang, probe=False):
    c = await b.new_context(viewport={'width': 1080, 'height': 1560}, has_touch=True, record_video_dir=TMP, record_video_size={'width': 1080, 'height': 1560})
    await c.add_init_script("Object.defineProperty(window,'devicePixelRatio',{get:()=>3})")
    pg = await c.new_page(); t0 = time.time()
    save = {'stars': [3] * 104, 'lang': lang, 'tips': {k: 1 for k in ['t0','t1','t2','tF','tR','tO','tW','tS','tB','tT','tP','tI','tX','tD','tG']}}
    fake = FAKE.replace('st={};', 'st={lumo_save:%s};' % json.dumps(json.dumps(save)))
    async def route(r):
        if r.request.url.startswith('http://127.0.0.1'): await r.continue_()
        else: await r.fulfill(body=fake, content_type='application/javascript')
    await pg.route('**/*', route)
    await pg.goto('http://127.0.0.1:8765/index.html'); await pg.wait_for_function('window.LUMO_READY'); await pg.wait_for_timeout(1500)
    fr = [f for f in pg.frames if f.url.endswith('game.html')][0]
    await fr.add_style_tag(content='#tutB,#tutHand,#toast,#achPop,#bHint .ad,#hintAd{display:none!important}')
    events, marks = [], []
    for n, (level, delay) in enumerate(SEG):
        await fr.evaluate('i=>__lumo.load(i)', level); await pg.wait_for_timeout(250)
        marks.append(time.time() - t0); await pg.wait_for_timeout(900)
        moves = await fr.evaluate('''i=>{const L=LumoLevels.getLevel(i),r=document.getElementById('cv').getBoundingClientRect(),cs=Math.floor(Math.min((r.width-28)/L.w,(r.height-28)/L.h)),ox=r.left+Math.round((r.width-cs*L.w)/2),oy=r.top+Math.round((r.height-cs*L.h)/2);
          const at=(q,n)=>({x:ox+q.x*cs+cs/2,y:oy+q.y*cs+cs/2,n});const out=[];for(const s of L.sol)out.push(at(s,s.t));
          for(const rr of L.rot){const e=L.rotSol.find(q=>q.x===rr.x&&q.y===rr.y);if(e&&e.t!==rr.t)out.push(at(rr,1))}return out}''', level)
        k = await pg.evaluate('window.LUMO_ZOOM'); bx = await pg.locator('#g').bounding_box()
        for m in moves:
            for _ in range(m['n']):
                await pg.mouse.click(bx['x'] + m['x'] * k, bx['y'] + m['y'] * k); events.append(('place', time.time() - t0)); await pg.wait_for_timeout(delay)
            if probe and level == 103: break
        events.append(('win', time.time() - t0)); await pg.wait_for_timeout(2300 if n == 0 else 2600)
        if probe: await pg.screenshot(path=f'{TMP}/probe{n}.png')
    end = time.time() - t0
    v = pg.video; await c.close(); return await v.path(), marks, events, end

async def captions(b, lang):
    c = await b.new_context(viewport={'width': 1080, 'height': 210}); pg = await c.new_page(); paths = []
    import base64
    f = base64.b64encode(open(FONT, 'rb').read()).decode()
    for i, t in enumerate(TXT[lang]):
        await pg.set_content(f"<style>@font-face{{font-family:J;src:url(data:font/woff2;base64,{f})}}body{{margin:0;height:210px;display:flex;align-items:center;justify-content:center;background:#0b1026;font:92px J;color:#ffe14d;text-shadow:5px 5px 0 #000,-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000;text-align:center}}</style><body>{t}</body>")
        await pg.evaluate('document.fonts.ready'); await pg.wait_for_timeout(150)
        p = f'{TMP}/cap-{lang}-{i}.png'; await pg.screenshot(path=p); paths.append(p)
    await c.close(); return paths

def render(lang, video, marks, events, end, caps):
    start = marks[0] - .2; dur = end - start
    cuts = [start, marks[1], marks[2], end - 2.0, end]
    args = ['ffmpeg', '-v', 'error', '-y', '-ss', f'{start:.3f}', '-i', video]
    for p in caps: args += ['-i', p]
    args += ['-i', os.path.join(HERE, 'audio', 'musica', 'menu.mp3')]
    sounds = [(n, t - start) for n, t in events if 0 <= t - start < dur]
    for n, _ in sounds: args += ['-i', os.path.join(HERE, 'audio', 'sfx', n + '.mp3')]
    fc = ['[0:v]fps=30,pad=1080:1920:0:250:color=0x0b1026[v0]']
    for i in range(4):
        a, z = cuts[i] - start, cuts[i + 1] - start
        fc.append(f"[v{i}][{i+1}:v]overlay=0:60:enable='between(t,{a:.3f},{z:.3f})'[v{i+1}]")
    mix = [f'[5:a]atrim=0:{dur:.3f},volume=0.8,afade=t=out:st={dur-1:.3f}:d=1[m]']
    for j, (n, t) in enumerate(sounds):
        ms = int(t * 1000); mix.append(f"[{6+j}:a]adelay={ms}|{ms},volume={0.9 if n == 'win' else 0.6}[s{j}]")
    mix.append('[m]' + ''.join(f'[s{j}]' for j in range(len(sounds))) + f'amix=inputs={len(sounds)+1}:normalize=0,alimiter=limit=0.95[a]')
    out = os.path.join(OUT, f'lumo_video_{lang}.mp4')
    args += ['-filter_complex', ';'.join(fc + mix), '-map', '[v4]', '-map', '[a]', '-t', f'{dur:.3f}', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out]
    subprocess.run(args, check=True); print(out, round(dur, 1), 's', len(sounds), 'sons')

async def main():
    serve(); os.makedirs(TMP, exist_ok=True)
    probe = 'probe' in sys.argv
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for lang in (['pt'] if probe else ['pt', 'en']):
            video, marks, events, end = await record(b, lang, probe)
            caps = await captions(b, lang)
            if not probe: render(lang, video, marks, events, end, caps)
        await b.close()
asyncio.run(main())
