#!/usr/bin/env python3
"""Gera a versão web do Lumo (Playgama) a partir dos assets do app. Saída: web/out/ e web/out/lumo-web.zip"""
import json, os, re, shutil, sys, zipfile
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'app', 'src', 'main', 'assets')
OUT = os.path.join(HERE, 'out', 'game')

def sub(text, old, new, count=1):
    n = text.count(old)
    if n < 1 or (count and n != count):
        sys.exit('patch falhou (%d achados): %s' % (n, old[:90]))
    return text.replace(old, new)

shutil.rmtree(os.path.join(HERE, 'out'), ignore_errors=True)
shutil.copytree(SRC, OUT, ignore=shutil.ignore_patterns('remote.js', 'musica'))
shutil.copy(os.path.join(HERE, 'portal.js'), os.path.join(OUT, 'js', 'portal.js'))
shutil.copy(os.path.join(HERE, 'playgama-bridge-config.json'), OUT)

g = open(os.path.join(OUT, 'js', 'game.js'), encoding='utf-8').read()
g = sub(g, 'localStorage.', 'LStore.', 0)
g = sub(g, "if (!save.lang) save.lang = (navigator.language || 'pt').toLowerCase().indexOf('pt') === 0 ? 'pt' : 'en';",
           "if (!save.lang) save.lang = window.LUMO_LANG || 'en';")
# sem servidor próprio: o portal bloqueia pedidos externos
g = sub(g, "async function api(action, data) { ", "async function api(action, data) { return { err: 'off' }; ")
pool = json.load(open(os.path.join(HERE, 'daily.json'), encoding='utf-8'))
g = sub(g, "let DPOOL = null; try { DPOOL = JSON.parse(LStore.getItem('lumo_daily') || 'null'); } catch (e) { }",
           "let DPOOL = " + json.dumps(pool, separators=(',', ':')) + ";")
g = sub(g, "async function loadDaily() { ", "async function loadDaily() { return; ")
# quem decide a frequência dos anúncios é o portal
g = sub(g, "if (save.noAds || !A || !A.isReady || save.wins < 3 || save.wins % 3 !== 0 || now - save.lastAd < 90000 || !A.isReady())",
           "if (!A || !A.isReady || !A.isReady())")
# postar fase precisa de servidor
g = sub(g, "if (st === 'ready' || st === 'changed') bar.append", "if (false) bar.append")
g = sub(g, "$('bNext').style.display = st === 'ready' || st === 'changed' ? '' : 'none';", "$('bNext').style.display = 'none';")
# som: o portal não aceita som feito por código, então aqui usa gravações CC0 (web/audio)
player = """  const SMP = {}, SRAW = {};
  for (const n of ['click','place','remove','rot','err','crystal','win','star','lose','zap','whoosh','tick','tock']) SRAW[n] = fetch('audio/' + n + '.mp3').then(r => r.arrayBuffer()).catch(() => null);
  function smp(n, vol, rate, when) {
    if (!save.sound || MUS.hid) return; const a = ac(); if (!a) return;
    const go = () => { const s = a.createBufferSource(), g = a.createGain(); s.buffer = SMP[n]; s.playbackRate.value = rate || 1; g.gain.value = vol === undefined ? .5 : vol; s.connect(g); g.connect(SG); s.start(a.currentTime + (when || 0)); };
    if (SMP[n]) return go();
    SRAW[n].then(b => b && new Promise((ok, no) => a.decodeAudioData(b.slice(0), ok, no))).then(b => { if (b) { SMP[n] = b; go(); } }).catch(() => { });
  }
  function tone() { }
"""
a0 = g.index('  function tone('); a1 = g.index('  // relógio das fases com tempo')
g = g[:a0] + player + g[a1:]
a0 = g.index('  function clockTick('); a1 = g.index('  const SC = [')
g = g[:a0] + "  function clockTick(hi, sec) { smp(hi ? 'tick' : 'tock', sec <= 3 ? .9 : sec <= 10 ? .65 : .35); }\n" + g[a1:]
a0 = g.index('  // clique: "toc"'); a1 = g.index('  const buzz = ms')
g = g[:a0] + """  const sfx = { place: () => smp('place', .7), remove: () => smp('remove', .6), rot: () => smp('rot', .55), err: () => smp('err', .5),
    crystal: n => smp('crystal', .6, 1 + Math.min(n, 6) * .09), win: () => smp('win', .8), click: () => smp('click', .5, .97 + Math.random() * .06),
    star: k => smp('star', .7, [1, 1.19, 1.5][k] || 1), lose: () => smp('lose', .7), zap: () => smp('zap', .55), whoosh: () => smp('whoosh', .35) };
""" + g[a1:]
# música: ligada na web
g = sub(g, "const MUS_ON = false;", "const MUS_ON = true;")
g = sub(g, "fetch('musica/' + n + '.ogg')", "fetch('musica/' + n + '.mp3')")
# som desligado pelo portal: silencia sem pausar o jogo
g = sub(g, "const gainS = () => Math.pow(volS() / 8, 1.5), gainM = () => .55 * Math.pow(volM() / 6, 1.5);",
           "let PMUTE = false; window.lumoMute = m => { PMUTE = !!m; volApply(); };\n  const gainS = () => PMUTE ? 0 : Math.pow(volS() / 8, 1.5), gainM = () => PMUTE ? 0 : .55 * Math.pow(volM() / 6, 1.5);")
# barra de volume da música nas configurações
g = sub(g, "for (const [id, k, v, on] of [['vSnd', 'vs', volS(), 'azul']])", "for (const [id, k, v, on] of [['vSnd', 'vs', volS(), 'azul'], ['vMus', 'vm', volM(), 'azul']])")
g = sub(g, "for (const [id, k] of [['vSnd', 'vs']])", "for (const [id, k] of [['vSnd', 'vs'], ['vMus', 'vm']])")
if 'createOscillator' in g: sys.exit('sobrou som sintetizado')
# portal sem anúncio com recompensa: esconde os botões de anúncio
g = sub(g, "const b = $(id); clearInterval(b._t);", "const b = $(id); clearInterval(b._t); b.style.display = adReady() ? '' : 'none';")
# engrenagem nos botões de ajustes (dá pra achar sem saber o idioma)
for bid in ('bSettings', 'bToSet'):
    g = sub(g, "$('%s').textContent = T('settings');" % bid, "$('%s').innerHTML = '<img class=\\'ic\\' src=\\'img/ui/ic_ajustes.png\\' alt=\\'\\'> ' + T('settings');" % bid)
g += "\n"
open(os.path.join(OUT, 'js', 'game.js'), 'w', encoding='utf-8').write(g)

h = open(os.path.join(OUT, 'index.html'), encoding='utf-8').read()
h = sub(h, '<html lang="pt-BR">', '<html lang="en">')
a = h.index('<div class="vol" id="vSnd">'); b = h.index('\n', a) + 1
h = h[:b] + h[a:b].replace('id="vSnd"', 'id="vMus"') + h[b:]
# o tamanho é cuidado pela página de fora (shell.html)
a = h.index('<script>/* tamanho autom'); b = h.index('</script>', a) + len('</script>')
h = h[:a] + '<script>window.LUMO_ZOOM=(window.parent&&window.parent.LUMO_ZOOM)||1;</script>' + h[b:]
h = sub(h, '<title>Lumo - Puzzle de Luz</title>', '<title>Lumo - Light Puzzle</title>')
h = sub(h, '<script src="js/data.js"></script>\n<script src="js/remote.js"></script>\n<script src="js/levels.js"></script>\n<script src="js/capas.js"></script>\n<script src="js/game.js"></script>',
           '<script src="js/portal.js"></script>')
css = """<style id="web">
/* web: sem comunidade, perfil, capas nem compras em dinheiro */
#bComm,#bProf,#bDown,#bReport,#bSign,#bPriv,#bStore,#sht_co,#sht_ca,#achPG{display:none!important}
#bSettings,#bToSet{white-space:nowrap}
#bSettings img.ic,#bToSet img.ic{display:inline-block;width:18px;height:18px;vertical-align:-4px;margin:0 4px 0 0;position:static}
</style>
</head>"""
h = sub(h, '</head>', css)
open(os.path.join(OUT, 'game.html'), 'w', encoding='utf-8').write(h)
shutil.copy(os.path.join(HERE, 'shell.html'), os.path.join(OUT, 'index.html'))

for d, dest in (('sfx', 'audio'), ('musica', 'musica')):
    shutil.copytree(os.path.join(HERE, 'audio', d), os.path.join(OUT, dest))
shutil.copy(os.path.join(HERE, 'audio', 'LICENSES.txt'), os.path.join(OUT, 'audio'))
z = os.path.join(HERE, 'out', 'lumo-web.zip')
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as f:
    n = 0
    for root, _, files in os.walk(OUT):
        for x in sorted(files):
            p = os.path.join(root, x)
            f.write(p, os.path.relpath(p, OUT)); n += 1
print('ok', n, 'arquivos', round(os.path.getsize(z) / 1e6, 2), 'MB')
