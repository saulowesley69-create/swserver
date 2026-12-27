// Capas de perfil. Toda a arte vem de arquivos PNG: img/capas (arte + _mapa), img/estampas, img/fundos, img/molduras.
// O mapa diz que parte recebe cada cor: vermelho = parte (60 principal, 120 olhos/luz, 180 detalhe), verde = tom, azul 255 = cor fixa.
(function () {
  'use strict';
  const CAPAS = [{"k":"eclipse","p":0,"c":["#ffb347","#aab0cd",null],"f":"#0b0c18","l":0,"s":1},{"k":"lua","p":0,"c":["#2b3866","#c3cef0",null],"f":"#10162e","l":0,"s":1},{"k":"gema","p":0,"c":["#1fb39a","#ffffff",null],"f":"#12302f","l":1,"s":0},{"k":"olho","p":0,"c":["#7d5cff","#07080f","#e8e4ff"],"f":"#1f1840","l":1,"s":0},{"k":"farol","p":0,"c":["#b8323a","#ffd35c","#c9d2e8"],"f":"#0f1a30","l":1,"s":1},{"k":"corvo","p":150,"c":["#4a5378","#ff4d5e","#aab3d0"],"f":"#3a1420","l":1,"s":0},{"k":"serpente","p":200,"c":["#3f8f4a","#ffd84a","#d8cf8e"],"f":"#1c3320","l":1,"s":0},{"k":"lobo","p":300,"c":["#8795b3","#6fe0ff",null],"f":"#1b2740","l":1,"s":0},{"k":"pantera","p":400,"c":["#4c4668","#ffcf3f","#d8687c"],"f":"#39305c","l":1,"s":0},{"k":"vigia","p":500,"c":["#2f6e62","#8dffd0",null],"f":"#12302e","l":1,"s":0},{"k":"cavaleiro","p":700,"c":["#7f8aa6","#ff7a2f","#b5863a"],"f":"#2a2230","l":1,"s":0},{"k":"samurai","p":900,"c":["#3d4661","#ffd98a","#b52c38"],"f":"#5a1a22","l":1,"s":0},{"k":"dragao","p":1200,"c":["#a02a35","#ffc94a","#d9c7a0"],"f":"#33141c","l":1,"s":0},{"k":"buraco","p":1600,"c":["#ff8a3c","#bec4e6",null],"f":"#090a16","l":0,"s":1},{"k":"rei","p":2500,"c":["#4b4f66","#d69cff","#d9a441"],"f":"#2d1b45","l":1,"s":0}];
  const N = 64, NE = 12, NF = 12, NM = 10, K = [7, 8, 15], W = [255, 255, 255];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t | 0);
  // 48 cores: 12 tons (claro, vivo, escuro) + 12 neutras
  const hsl = (h, s, l) => '#' + [0, 8, 4].map(n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }).join('');
  const PAL = []; for (const [s, l] of [[.85, .74], [.78, .54], [.7, .33]]) for (let i = 0; i < 12; i++) PAL.push(hsl(i * 30, s, l));
  PAL.push('#ffffff', '#d5dbea', '#a9b2c8', '#7d879f', '#565d75', '#363c52', '#20243a', '#0f1222', '#e8d5b0', '#b98f5c', '#7a5535', '#432c20');
  // ---- código curto de 11 letras: capa, cores, estampa, fundo, contorno, moldura ('-' = original) ----
  const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', KS = ['a', 'b', 'c', 'f', 'e', 'ec', 'fs', 'o', 'm', 'mc'], NUM = { e: NE, fs: NF, m: NM };
  const orig = i => { const C = CAPAS[i]; return { i, a: C.c[0], b: C.c[1], c: C.c[2], f: C.f, e: 0, ec: '#0f1222', fs: C.s ? 1 : 0, o: '', m: 0, mc: '#ffd84a' }; };
  const enc = s => { const O = orig(s.i); return A64[s.i] + KS.map(k => { if (s[k] === O[k] || (k === 'ec' && !s.e) || (k === 'mc' && !s.m)) return '-'; const n = NUM[k] ? s[k] : PAL.indexOf(s[k]); return n < 0 ? '-' : A64[n]; }).join(''); };
  const dec = t => { if (typeof t !== 'string' || t.length !== 11) return null; const i = A64.indexOf(t[0]); if (!CAPAS[i]) return null; const s = orig(i); for (let j = 0; j < KS.length; j++) { const k = KS[j], ch = t[j + 1]; if (ch === '-') continue; const n = A64.indexOf(ch); if (n < 0 || n >= (NUM[k] || PAL.length) || (k === 'c' && !s.c)) return null; s[k] = NUM[k] ? n : PAL[n]; } return s; };
  const plain = i => A64[i] + '----------', isPlain = t => t.slice(1) === '----------';
  // ---- leitura dos PNG ----
  const px = {}, tmp = document.createElement('canvas'); tmp.width = tmp.height = N; const tg = tmp.getContext('2d', { willReadFrequently: true });
  const load = p => px[p] || (px[p] = new Promise((ok, no) => { const im = new Image(); im.onload = () => { tg.clearRect(0, 0, N, N); tg.drawImage(im, 0, 0); ok(px[p].d = tg.getImageData(0, 0, N, N).data); }; im.onerror = () => { delete px[p]; no(new Error(p)); }; im.src = 'img/' + p + '.png'; }));
  const files = s => ['capas/' + CAPAS[s.i].k, 'capas/' + CAPAS[s.i].k + '_mapa', 'fundos/' + s.fs].concat(s.e ? ['estampas/' + s.e] : [], s.m ? ['molduras/' + s.m] : []);
  const ramp = h => { const b = rgb(h); return [mix(b, K, .82), mix(b, K, .6), mix(b, K, .38), b, mix(b, W, .22), mix(b, W, .5)]; };
  function paint(cv, s) {
    const C = CAPAS[s.i], get = p => px[p].d, art = get('capas/' + C.k), M = get('capas/' + C.k + '_mapa'), F = get('fundos/' + s.fs), E = s.e ? get('estampas/' + s.e) : 0, B = s.m ? get('molduras/' + s.m) : 0;
    const g = cv.getContext('2d'), im = g.createImageData(N, N), D = im.data, R = [ramp(s.a), ramp(s.b), s.c ? ramp(s.c) : 0], fr = ramp(s.f), bg = [mix(fr[3], K, .62), mix(fr[3], K, .25), fr[3], fr[4]], ec = rgb(s.ec), oc = s.o ? rgb(s.o) : K, mr = ramp(s.mc), w = s.o ? 2 : 1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const p = (y * N + x) * 4; let c;
      if (M[p + 3]) { if (M[p + 2] > 200) c = [art[p], art[p + 1], art[p + 2]]; else { const z = Math.round(M[p] / 60) - 1, l = Math.round(M[p + 1] / 50); c = R[z][l]; if (E && !z && l && E[p + 3]) c = mix(c, ec, .68); } }
      else { let n = 0; if (C.l || s.o) for (let j = -w; j <= w && !n; j++) for (let i = -w; i <= w; i++) if (Math.abs(i) + Math.abs(j) <= w && x + i >= 0 && x + i < N && y + j >= 0 && y + j < N && M[p + (j * N + i) * 4 + 3]) { n = 1; break; } c = n ? oc : bg[Math.round(F[p] / 85)]; }
      if (B && B[p + 3]) c = mr[Math.round(B[p] / 50)];
      D[p] = c[0]; D[p + 1] = c[1]; D[p + 2] = c[2]; D[p + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }
  // desenha a capa num <canvas> assim que os arquivos estiverem carregados (se mudar no meio, vale a última)
  function draw(cv, s) { const id = cv._cp = enc(s), fs = files(s); if (fs.every(f => px[f] && px[f].d)) { paint(cv, s); return; } Promise.all(fs.map(load)).then(() => { if (cv._cp === id) paint(cv, s); }).catch(() => { }); }
  const view = (t, cls) => { const cv = document.createElement('canvas'); cv.width = cv.height = N; cv.className = 'cp' + (cls ? ' ' + cls : ''); draw(cv, dec(t) || orig(0)); return cv; };
  const pick = a => a[Math.random() * a.length | 0];
  const novo = i => ({ i, a: pick(PAL), b: pick(PAL.slice(0, 24)), c: CAPAS[i].c[2] ? pick(PAL) : null, f: pick(PAL.slice(24)), e: Math.random() < .3 ? 0 : 1 + (Math.random() * (NE - 1) | 0), ec: pick(PAL), fs: Math.random() * NF | 0, o: Math.random() < .45 ? pick(PAL) : '', m: Math.random() * NM | 0, mc: pick(PAL) });
  // quem ainda não escolheu recebe uma das 5 grátis, sempre a mesma para o mesmo nome
  const free = t => { let h = 7; for (const c of String(t)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return plain(h % 5); };
  window.Capas = { CAPAS, PAL, NE, NF, NM, orig, enc, dec, plain, isPlain, draw, view, novo, free };
})();
