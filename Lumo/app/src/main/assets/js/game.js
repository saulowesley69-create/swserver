(function () {
  'use strict';
  const LV = window.LumoLevels, $ = id => document.getElementById(id);
  const PER_WORLD = 15, PAL = [['#35e6ff', '#7af0ff'], ['#ff4fd8', '#ff9bea'], ['#9dff5a', '#d2ffa8'], ['#ffc93c', '#ffe59a'], ['#ff6a5a', '#ffb0a6'], ['#c8a6ff', '#e6d8ff']];
  const TXT = {
    pt: { sub: 'Guie a luz. Acenda os cristais.', play: 'Jogar', cont: 'Continuar', levels: 'Fases', back: 'Voltar', level: 'Fase', world: 'Mundo', undo: 'Desfazer', reset: 'Reiniciar', hint: 'Dica', win: 'Fase completa!', next: 'Proxima', again: 'Jogar de novo', pause: 'Pausa', resume: 'Continuar', title: 'Menu inicial', sndOn: 'Som: ligado', sndOff: 'Som: desligado', mirrors: 'Espelhos', settings: 'Configuracoes', vibOn: 'Vibracao: ligada', vibOff: 'Vibracao: desligada', langBtn: 'Idioma: Portugues', priv: 'Opcoes de privacidade', wipe: 'Apagar progresso', wipeAsk: 'Toque de novo para confirmar', wiped: 'Progresso apagado.', ver: 'Lumo versao 1.0.0',
      tip1: 'Toque numa casa vazia para colocar um espelho. Leve a luz ate o cristal.', tipFixed: 'Espelhos cinza sao fixos. Use-os a seu favor.', tipRot: 'Espelhos dourados giram quando voce toca neles.', tipOrb: 'Evite os orbes vermelhos: a luz nao pode toca-los.',
      noMore: 'Acabaram os espelhos. Toque num espelho seu para tirar.', fixedMsg: 'Esse espelho e fixo.', watch: 'Assista o anuncio ate o fim para ganhar a dica.', hintRot: 'Dica: gire o espelho dourado marcado.', hintPlace: 'Dica: coloque um espelho na casa marcada.', hintNone: 'Voce ja esta no caminho certo!', stars: 'estrelas' },
    en: { sub: 'Guide the light. Wake the crystals.', play: 'Play', cont: 'Continue', levels: 'Levels', back: 'Back', level: 'Level', world: 'World', undo: 'Undo', reset: 'Restart', hint: 'Hint', win: 'Level complete!', next: 'Next', again: 'Play again', pause: 'Paused', resume: 'Resume', title: 'Main menu', sndOn: 'Sound: on', sndOff: 'Sound: off', mirrors: 'Mirrors', settings: 'Settings', vibOn: 'Vibration: on', vibOff: 'Vibration: off', langBtn: 'Language: English', priv: 'Privacy options', wipe: 'Erase progress', wipeAsk: 'Tap again to confirm', wiped: 'Progress erased.', ver: 'Lumo version 1.0.0',
      tip1: 'Tap an empty tile to place a mirror. Guide the light to the crystal.', tipFixed: 'Gray mirrors are fixed. Use them to your advantage.', tipRot: 'Golden mirrors turn when you tap them.', tipOrb: 'Avoid the red orbs: the light must not touch them.',
      noMore: 'Out of mirrors. Tap one of yours to remove it.', fixedMsg: 'That mirror is fixed.', watch: 'Watch the whole ad to get the hint.', hintRot: 'Hint: turn the marked golden mirror.', hintPlace: 'Hint: place a mirror on the marked tile.', hintNone: 'You are on the right track!', stars: 'stars' }
  };
  let save = { stars: [], sound: true, lang: null, wins: 0, lastAd: 0, tips: {} };
  try { const s = JSON.parse(localStorage.getItem('lumo_save') || 'null'); if (s) save = Object.assign(save, s); } catch (e) { }
  const persist = () => { try { localStorage.setItem('lumo_save', JSON.stringify(save)); } catch (e) { } };
  if (!save.lang) save.lang = (navigator.language || 'pt').toLowerCase().indexOf('pt') === 0 ? 'pt' : 'en';
  const T = k => (TXT[save.lang] || TXT.pt)[k];

  // ---------- som ----------
  let AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, d, type, vol, when, slide) { if (!save.sound) return; const a = ac(); if (!a) return; const t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.05); }
  const SC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
  const sfx = { place: () => tone(420, .09, 'triangle', .16, 0, 640), remove: () => tone(380, .09, 'triangle', .13, 0, 220), rot: () => tone(520, .08, 'square', .06, 0, 700), err: () => tone(130, .16, 'square', .09, 0, 90), crystal: n => tone(SC[Math.min(n, 6)], .5, 'sine', .2), win: () => [0, 2, 4, 5, 7].forEach((k, i) => tone(SC[Math.min(k, 6)] * (k > 6 ? 2 : 1), .5, 'sine', .18, i * .11)), click: () => tone(600, .05, 'sine', .08) };
  const buzz = ms => { try { if (save.vibr !== false && navigator.vibrate) navigator.vibrate(ms); } catch (e) { } };

  // ---------- estado ----------
  const cv = $('cv'), mctx = cv.getContext('2d'), off = document.createElement('canvas'), octx = off.getContext('2d'), PX = 32;
  let cur = 0, L = null, M = null, MASK = null, undo = [], hint = null, won = false, winAt = 0, litPrev = {}, sim = null, parts = [], shake = {}, timeT = 0, dpr = 1, W = 0, H = 0, lay = { cs: 40, ox: 0, oy: 0 }, screen = 'title', tipTxt = '', tipUntil = 0, hintUsedLevel = false, pendingHint = false;
  const world = i => Math.min(PAL.length - 1, Math.floor(i / PER_WORLD)), unlocked = () => { let n = 0; while (n < LV.TOTAL && (save.stars[n] || 0) > 0) n++; return Math.min(n, LV.TOTAL - 1); };
  const starsOf = i => save.stars[i] || 0;

  function show(id) { ['sTitle', 'lv', 'sWin', 'sPause', 'sSet'].forEach(s => $(s).classList.toggle('on', s === id)); }
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2600); }
  let wipeArmed = false, setFrom = 'title';
  function applyLang() {
    $('tSub').textContent = T('sub'); $('bPlay').textContent = starsOf(0) ? T('cont') : T('play'); $('bLevels').textContent = T('levels'); $('tLevels').textContent = T('levels'); $('lvback').textContent = T('back');
    $('tUndo').textContent = T('undo'); $('tReset').textContent = T('reset'); $('tHint').textContent = T('hint'); $('tWin').textContent = T('win'); $('bNext').textContent = T('next'); $('bAgain').textContent = T('again');
    $('tPause').textContent = T('pause'); $('bResume').textContent = T('resume'); $('bToLevels').textContent = T('levels'); $('bToTitle').textContent = T('title');
    $('bSound').textContent = save.sound ? T('sndOn') : T('sndOff'); $('bVibr').textContent = save.vibr !== false ? T('vibOn') : T('vibOff'); $('bLang').textContent = T('langBtn'); $('tSet').textContent = T('settings'); $('bSettings').textContent = T('settings'); $('bToSet').textContent = T('settings'); $('setback').textContent = T('back'); $('bPriv').textContent = T('priv'); $('bWipe').textContent = wipeArmed ? T('wipeAsk') : T('wipe'); $('tVer').textContent = T('ver'); document.documentElement.lang = save.lang === 'pt' ? 'pt-BR' : 'en'; updateHud();
  }

  // ---------- fases ----------
  function load(i) {
    cur = i; L = LV.getLevel(i); M = LV.initialM(L); MASK = LV.emptyM(L); for (const f of L.fixed) MASK[f.y][f.x] = 1; for (const r of L.rot) MASK[r.y][r.x] = 2;
    undo = []; hint = null; won = false; litPrev = {}; parts = []; hintUsedLevel = false; pendingHint = false; resolve(true); layout(); updateHud(); show(null); screen = 'game';
    const feats = [['tip1', i === 0], ['tipFixed', L.fixed.length > 0], ['tipRot', L.rot.length > 0], ['tipOrb', L.cells.join('').indexOf('o') >= 0]];
    for (const [k, c] of feats) if (c && !save.tips[k]) { save.tips[k] = 1; persist(); tipTxt = T(k); tipUntil = performance.now() + 7000; break; }
  }
  const placed = () => { let n = 0; for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (M[y][x] && !MASK[y][x]) n++; return n; };
  function updateHud() {
    if (!L) return; $('hLevel').textContent = T('level') + ' ' + (cur + 1); $('hSub').textContent = T('world') + ' ' + (world(cur) + 1); const p = placed(); const c = $('hMir'); c.textContent = T('mirrors') + ' ' + p + '/' + L.cap; c.classList.toggle('warn', p >= L.cap);
    $('bUndo').style.opacity = undo.length ? 1 : .4; $('hintAd').style.display = window.LumoAds ? '' : 'none';
  }
  function resolve(silent) {
    sim = LV.simulate(L, M);
    if (!silent) { let n = 0; for (const k in sim.lit) { n++; if (!litPrev[k]) { const [x, y] = k.split(',').map(Number); burst(x + .5, y + .5, 14); sfx.crystal(Object.keys(litPrev).length); buzz(12); } } }
    litPrev = Object.assign({}, sim.lit);
    if (sim.win && !won) { won = true; winAt = performance.now(); setTimeout(winScreen, 900); }
  }

  // ---------- jogo: toques ----------
  function cellAt(px, py) { const x = Math.floor((px - lay.ox) / lay.cs), y = Math.floor((py - lay.oy) / lay.cs); return x >= 0 && y >= 0 && x < L.w && y < L.h ? [x, y] : null; }
  function tap(e) {
    if (screen !== 'game' || !L || won) return; ac(); const r = cv.getBoundingClientRect(); const c = cellAt(e.clientX - r.left, e.clientY - r.top); if (!c) return; const [x, y] = c; tipUntil = 0;
    const ch = L.cells[y][x]; if (ch === '#' || ch === 'o' || (x === L.src.x && y === L.src.y)) { bump(x, y); sfx.err(); return; }
    const mk = MASK[y][x], prev = M[y][x];
    if (mk === 1) { bump(x, y); sfx.err(); toast(T('fixedMsg')); return; }
    if (mk === 2) { M[y][x] = 3 - prev; undo.push([x, y, prev]); sfx.rot(); }
    else { let nx = (prev + 1) % 3; if (prev === 0 && placed() >= L.cap) { bump(x, y); sfx.err(); toast(T('noMore')); return; } M[y][x] = nx; undo.push([x, y, prev]); (nx ? sfx.place : sfx.remove)(); }
    if (hint && hint.x === x && hint.y === y) hint = null;
    parts.push({ x: x + .5, y: y + .5, vx: 0, vy: 0, life: .35, ring: 1, c: PAL[world(cur)][1] }); resolve(false); updateHud();
  }
  function bump(x, y) { shake[x + ',' + y] = performance.now(); buzz(25); }
  function doUndo() { if (!undo.length || won) return; const [x, y, p] = undo.pop(); M[y][x] = p; sfx.click(); resolve(true); updateHud(); }
  function doReset() { if (won) return; M = LV.initialM(L); undo = []; hint = null; sfx.click(); resolve(true); updateHud(); }

  // ---------- dica (anuncio com recompensa) ----------
  function giveHint() {
    const sol = LV.solutionM(L); let best = null;
    for (const r of L.rotSol) if (M[r.y][r.x] !== r.t) { best = { x: r.x, y: r.y, t: r.t, rot: true }; break; }
    if (!best) for (const s of L.sol) if (M[s.y][s.x] !== s.t) { best = { x: s.x, y: s.y, t: s.t }; if (M[s.y][s.x] === 0) break; }
    if (!best) { toast(T('hintNone')); return; } hint = best; hintUsedLevel = true; toast(best.rot ? T('hintRot') : T('hintPlace')); sfx.click();
  }
  function askHint() {
    if (won || screen !== 'game') return; ac();
    const A = window.LumoAds; if (A && A.rewardReady && A.rewardReady()) { pendingHint = true; A.showReward(); } else giveHint();
  }
  window.RewardDone = ok => { if (!pendingHint) return; pendingHint = false; if (ok) giveHint(); else toast(T('watch')); };
  window.AdDone = () => { };

  // ---------- vitoria ----------
  function winScreen() {
    const p = placed(), st = p <= L.par ? 3 : p <= L.par + 1 ? 2 : 1, stars = hintUsedLevel ? Math.min(st, 2) : st; save.stars[cur] = Math.max(starsOf(cur), stars); save.wins++; persist(); sfx.win(); buzz(40);
    const box = $('wStars'); box.innerHTML = ''; for (let k = 0; k < 3; k++) { const s = document.createElement('img'); s.src = 'img/' + (k < stars ? 'star_on' : 'star_off') + '.png'; s.className = k < stars ? 'gold' : 'off'; box.appendChild(s); setTimeout(() => s.classList.add('on'), 250 + k * 280); if (k < stars) setTimeout(() => tone(SC[k * 2], .3, 'sine', .14), 250 + k * 280); }
    $('bNext').style.display = cur + 1 < LV.TOTAL ? '' : 'none'; show('sWin'); screen = 'win';
  }
  function maybeAd(done) {
    const A = window.LumoAds, now = Date.now(); if (!A || !A.isReady || save.wins < 3 || save.wins % 3 !== 0 || now - save.lastAd < 90000 || !A.isReady()) { done(); return; }
    save.lastAd = now; persist(); let fin = false; const go = () => { if (!fin) { fin = true; done(); } }; window.AdDone = go; setTimeout(go, 45000); A.show();
  }
  function next() { maybeAd(() => load(Math.min(cur + 1, LV.TOTAL - 1))); }

  // ---------- menus ----------
  function buildLevels() {
    const g = $('lvgrid'); g.innerHTML = ''; const un = unlocked();
    for (let i = 0; i < LV.TOTAL; i++) {
      if (i % PER_WORLD === 0) { const h = document.createElement('div'); h.className = 'wh'; h.textContent = T('world') + ' ' + (i / PER_WORLD + 1); g.appendChild(h); }
      const b = document.createElement('button'), st = starsOf(i); b.className = 'lb' + (i > un ? ' lock' : '') + (i === un ? ' cur' : ''); b.innerHTML = (i > un ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>' : (i + 1)) + '<small>' + (i > un ? '' : '\u2605'.repeat(st) + '\u2606'.repeat(3 - st)) + '</small>';
      if (i <= un) b.onclick = () => { sfx.click(); load(i); }; g.appendChild(b);
    }
    show('lv'); screen = 'levels'; const c = g.querySelector('.cur'); if (c) setTimeout(() => c.scrollIntoView({ block: 'center' }), 30);
  }
  function toTitle() { screen = 'title'; applyLang(); show('sTitle'); }
  window.lumoBack = function () { if (screen === 'game') { openPause(); return true; } if (screen === 'pause') { closePause(); return true; } if (screen === 'win') { buildLevels(); return true; } if (screen === 'levels') { toTitle(); return true; } if (screen === 'settings') { closeSet(); return true; } return false; };
  function openSet(from) { setFrom = from; wipeArmed = false; screen = 'settings'; const A = window.LumoAds; $('bPriv').style.display = (A && A.privacyRequired && A.privacyRequired()) ? '' : 'none'; applyLang(); show('sSet'); }
  function closeSet() { wipeArmed = false; if (setFrom === 'pause') openPause(); else toTitle(); }
  function openPause() { screen = 'pause'; show('sPause'); }
  function closePause() { screen = 'game'; show(null); }

  $('bPlay').onclick = () => { ac(); sfx.click(); load(unlocked()); };
  $('bLevels').onclick = () => { ac(); sfx.click(); buildLevels(); };
  $('lvback').onclick = () => { sfx.click(); toTitle(); };
  $('bSound').onclick = () => { save.sound = !save.sound; persist(); ac(); sfx.click(); applyLang(); };
  $('bSettings').onclick = () => { sfx.click(); openSet('title'); };
  $('bToSet').onclick = () => { sfx.click(); openSet('pause'); };
  $('setback').onclick = () => { sfx.click(); closeSet(); };
  $('bVibr').onclick = () => { save.vibr = save.vibr === false; persist(); sfx.click(); buzz(30); applyLang(); };
  $('bPriv').onclick = () => { try { window.LumoAds.privacyOptions(); } catch (e) { } };
  $('bWipe').onclick = () => { if (!wipeArmed) { wipeArmed = true; applyLang(); setTimeout(() => { wipeArmed = false; if (screen === 'settings') applyLang(); }, 4000); return; } save.stars = []; save.wins = 0; save.tips = {}; save.lastAd = 0; persist(); wipeArmed = false; sfx.click(); applyLang(); toast(T('wiped')); };
  $('bLang').onclick = () => { save.lang = save.lang === 'pt' ? 'en' : 'pt'; persist(); sfx.click(); applyLang(); };
  $('bMenu').onclick = () => { sfx.click(); openPause(); };
  $('bResume').onclick = () => { sfx.click(); closePause(); };
  $('bToLevels').onclick = () => { sfx.click(); buildLevels(); };
  $('bToTitle').onclick = () => { sfx.click(); toTitle(); };
  $('bUndo').onclick = doUndo; $('bReset').onclick = doReset; $('bHint').onclick = askHint;
  $('bNext').onclick = () => { sfx.click(); next(); };
  $('bAgain').onclick = () => { sfx.click(); load(cur); };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); tap(e); });

  // ---------- desenho ----------
  function layout() {
    const st = $('stage').getBoundingClientRect(); dpr = Math.min(3, window.devicePixelRatio || 1); W = st.width; H = st.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (!L) return; const pad = 14, cs = Math.floor(Math.min((W - pad * 2) / L.w, (H - pad * 2) / L.h)); lay = { cs, ox: Math.round((W - cs * L.w) / 2), oy: Math.round((H - cs * L.h) / 2) };
  }
  window.addEventListener('resize', () => setTimeout(layout, 50));
  function burst(x, y, n) { const c = PAL[world(cur)][1]; for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, v = .8 + Math.random() * 2.2; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .5 + Math.random() * .5, c }); } }
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

  // ---------- arte (feita no Gemini) ----------
  const IMG = {}, TINT = {}, HUE = [0, 125, -95, -145, -185, 75]; let artOk = false;
  (function () { const names = ['mirror_a', 'mirror_b', 'mirror_fixed', 'mirror_rot', 'crystal_off', 'crystal_on', 'emitter', 'orb', 'wall', 'tile', 'star_on', 'star_off']; let n = 0;
    names.forEach(k => { const im = new Image(); im.onload = () => { if (++n === names.length) { artOk = true; makeTints(); } }; im.src = 'img/' + k + '.png'; IMG[k] = im; }); })();
  function makeTints() { for (const k of ['crystal_on', 'emitter']) { TINT[k] = HUE.map(h => { const c = document.createElement('canvas'); c.width = IMG[k].width; c.height = IMG[k].height; const g = c.getContext('2d'); if (h) g.filter = 'hue-rotate(' + h + 'deg)'; g.drawImage(IMG[k], 0, 0); return c; }); } }
  
  function spr(c, img, cx, cy, k, ang, flip) { const sz = k || 1; c.save(); c.translate(cx, cy); if (ang) c.rotate(ang); if (flip) c.scale(-1, 1); c.drawImage(img, -sz / 2, -sz / 2, sz, sz); c.restore(); }
  const pxr = (c, x, y, w, h) => c.fillRect(x / PX, y / PX, w / PX, h / PX);
  function arrowPx(c, cx, cy, ang, col) { c.save(); c.translate(cx, cy); c.rotate(ang); for (const pass of [0, 1]) { c.fillStyle = pass ? col : '#0a1230'; for (let i = 0; i < 8; i++) { const hh = Math.floor((7 - i) / 2) + (pass ? 0 : 1); pxr(c, 9 + i - (pass ? 0 : 1), -hh, pass ? 1 : 3, 2 * hh + 1); } } c.restore(); }
  function mirrorSprite(c, t, kind, alpha) { const base = kind === 1 ? IMG.mirror_fixed : kind === 2 ? IMG.mirror_rot : (t === 1 ? IMG.mirror_a : IMG.mirror_b); const flip = kind ? t === 2 : false; c.save(); c.globalAlpha = alpha == null ? 1 : alpha; spr(c, base, .5, .5, 1, 0, flip); c.restore(); }
  function mirror(c, t, kind, alpha, pulse) {
    if (artOk) { mirrorSprite(c, t, kind, alpha); return; }
    const a = 0.2, b = 0.8; c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.lineCap = 'round';
    const col = kind === 1 ? '#8e9bbd' : kind === 2 ? '#ffd36a' : '#e6f6ff'; c.shadowColor = kind === 1 ? 'rgba(140,155,190,.5)' : kind === 2 ? 'rgba(255,200,90,.9)' : 'rgba(150,230,255,.95)'; c.shadowBlur = 10;
    c.strokeStyle = col; c.lineWidth = 0.11; c.beginPath(); if (t === 1) { c.moveTo(a, b); c.lineTo(b, a); } else { c.moveTo(a, a); c.lineTo(b, b); } c.stroke();
    c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.03; c.beginPath(); if (t === 1) { c.moveTo(a + .02, b - .02); c.lineTo(b - .02, a + .02); } else { c.moveTo(a + .02, a + .02); c.lineTo(b - .02, b - .02); } c.stroke();
    if (kind === 1) { c.fillStyle = '#c9d2ec'; for (const [px, py] of (t === 1 ? [[a, b], [b, a]] : [[a, a], [b, b]])) { c.beginPath(); c.arc(px, py, .055, 0, 6.283); c.fill(); } }
    if (kind === 2) { c.fillStyle = '#7a5410'; c.strokeStyle = '#ffe9a8'; c.lineWidth = .03; c.beginPath(); c.arc(.5, .5, .09, 0, 6.283); c.fill(); c.stroke(); }
    c.restore();
  }
  function draw(now) {
    timeT = now / 1000; mctx.setTransform(dpr, 0, 0, dpr, 0, 0); mctx.clearRect(0, 0, W, H);
    if (!L || (screen !== 'game' && screen !== 'win' && screen !== 'pause')) return;
    const pix = artOk, ctx = pix ? octx : mctx;
    if (pix) { const ow = L.w * PX, oh = L.h * PX; if (off.width !== ow || off.height !== oh) { off.width = ow; off.height = oh; } octx.imageSmoothingEnabled = false; octx.setTransform(PX, 0, 0, PX, 0, 0); octx.clearRect(0, 0, L.w, L.h); }
    const pal = PAL[world(cur)], cs = lay.cs; ctx.save(); if (!pix) { ctx.translate(lay.ox, lay.oy); ctx.scale(cs, cs); }
    // tabuleiro
    if (!pix) { ctx.fillStyle = 'rgba(255,255,255,.03)'; rr(ctx, -.08, -.08, L.w + .16, L.h + .16, .2); ctx.fill(); }
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { if (artOk) { ctx.globalAlpha = .6; spr(ctx, IMG.tile, x + .5, y + .5, 1); ctx.globalAlpha = 1; } else { ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = .02; rr(ctx, x + .04, y + .04, .92, .92, .14); ctx.fill(); ctx.stroke(); } }
    // paredes, orbes, cristais
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const ch = L.cells[y][x]; let sx = 0, sy = 0; const sh = shake[x + ',' + y]; if (sh) { const k = now - sh; if (k < 300) { sx = Math.sin(k / 18) * .06 * (1 - k / 300); } else delete shake[x + ',' + y]; }
      ctx.save(); ctx.translate(x + sx, y + sy);
      if (artOk && ch === '#') { spr(ctx, IMG.wall, .5, .5, 1); }
      else if (artOk && ch === 'o') { const hit = sim.hitOrb, p = .5 + .5 * Math.sin(timeT * 3 + x + y); if (hit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(.5, .5, .1, .5, .5, .9); g.addColorStop(0, 'rgba(255,60,80,.8)'); g.addColorStop(1, 'rgba(255,60,80,0)'); ctx.fillStyle = g; ctx.fillRect(-.5, -.5, 2, 2); ctx.restore(); } spr(ctx, IMG.orb, .5, .5, 1 + .04 * p + (hit ? .08 : 0)); }
      else if (artOk && ch === 'c') { const lit = !!sim.lit[x + ',' + y], p = .5 + .5 * Math.sin(timeT * 4 + x * 2); if (lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(.5, .5, .05, .5, .5, .75 + .1 * p); g.addColorStop(0, pal[0] + 'cc'); g.addColorStop(1, pal[0] + '00'); ctx.fillStyle = g; ctx.fillRect(-.4, -.4, 1.8, 1.8); ctx.restore(); spr(ctx, TINT.crystal_on[world(cur)], .5, .5, 1 + .05 * p); } else spr(ctx, IMG.crystal_off, .5, .5, 1); }
      else if (ch === '#') { const g = ctx.createLinearGradient(0, 0, 0, 1); g.addColorStop(0, '#3a4468'); g.addColorStop(1, '#1f2644'); ctx.fillStyle = g; rr(ctx, .06, .06, .88, .88, .14); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.1)'; rr(ctx, .12, .12, .76, .14, .07); ctx.fill(); }
      else if (ch === 'o') { const hit = sim.hitOrb, p = .5 + .5 * Math.sin(timeT * 3 + x + y); const g = ctx.createRadialGradient(.42, .4, .04, .5, .5, .36); g.addColorStop(0, hit ? '#ffd0d0' : '#ff7a86'); g.addColorStop(1, hit ? '#ff1f3a' : '#5a0f22'); ctx.shadowColor = 'rgba(255,60,80,' + (hit ? .95 : .4 + .3 * p) + ')'; ctx.shadowBlur = hit ? 22 : 10; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(.5, .5, .3, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = .03; ctx.beginPath(); ctx.moveTo(.36, .36); ctx.lineTo(.64, .64); ctx.moveTo(.64, .36); ctx.lineTo(.36, .64); ctx.stroke(); }
      else if (ch === 'c') { const lit = !!sim.lit[x + ',' + y], p = .5 + .5 * Math.sin(timeT * 4 + x * 2); ctx.beginPath(); ctx.moveTo(.5, .12); ctx.lineTo(.82, .5); ctx.lineTo(.5, .88); ctx.lineTo(.18, .5); ctx.closePath(); if (lit) { ctx.shadowColor = pal[0]; ctx.shadowBlur = 20 + 8 * p; const g = ctx.createLinearGradient(.2, .1, .8, .9); g.addColorStop(0, '#ffffff'); g.addColorStop(1, pal[0]); ctx.fillStyle = g; } else { ctx.fillStyle = '#2a3560'; } ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = .04; ctx.strokeStyle = lit ? '#fff' : '#58679c'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(.5, .12); ctx.lineTo(.5, .88); ctx.moveTo(.18, .5); ctx.lineTo(.82, .5); ctx.lineWidth = .02; ctx.strokeStyle = lit ? 'rgba(255,255,255,.7)' : 'rgba(120,140,200,.5)'; ctx.stroke(); }
      ctx.restore();
    }
    // espelhos
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const t = M[y][x]; if (!t) continue; let sx = 0; const sh = shake[x + ',' + y]; if (sh && now - sh < 300) sx = Math.sin((now - sh) / 18) * .06; ctx.save(); ctx.translate(x + sx, y); mirror(ctx, t, MASK[y][x], 1); ctx.restore(); }
    // raio
    const pts = sim.pts;
    if (pix && pts.length > 1) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const wv = won ? 1 + (Math.sin((now - winAt) / 120) > 0 ? 2 : 0) : 0;
      const seg = (a, b, w, col, al) => { const h = w / 2, x0 = Math.round(Math.min(a[0], b[0]) * PX - h), x1 = Math.round(Math.max(a[0], b[0]) * PX + h), y0 = Math.round(Math.min(a[1], b[1]) * PX - h), y1 = Math.round(Math.max(a[1], b[1]) * PX + h); ctx.globalAlpha = al; ctx.fillStyle = col; ctx.fillRect(x0 / PX, y0 / PX, (x1 - x0) / PX, (y1 - y0) / PX); };
      for (const [w, col, al] of [[12 + wv * 2, pal[0], .22], [8, pal[0], .45], [4, pal[1], .95], [2, '#ffffff', 1]]) for (let k = 1; k < pts.length; k++) seg(pts[k - 1], pts[k], w, col, al);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#fff';
      let tot = 0; const sl = []; for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); sl.push(l); tot += l; }
      for (let d = (timeT * 2.6) % .8; d < tot; d += .8) { let r = d, k = 0; while (k < sl.length && r > sl[k]) { r -= sl[k]; k++; } if (k >= sl.length) break; const f = r / (sl[k] || 1), qx = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, qy = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f; pxr(ctx, Math.round(qx * PX) - 1, Math.round(qy * PX) - 1, 2, 2); }
      ctx.restore();
    } else if (pts.length > 1) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]); };
      const k = won ? 1 + .25 * Math.sin((now - winAt) / 120) : 1; ctx.strokeStyle = pal[0]; ctx.globalAlpha = .22; ctx.lineWidth = .34 * k; path(); ctx.stroke(); ctx.globalAlpha = .5; ctx.lineWidth = .15; path(); ctx.stroke(); ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = .05; path(); ctx.stroke();
      // pontinhos correndo pelo raio
      let tot = 0; const seg = []; for (let k2 = 1; k2 < pts.length; k2++) { const l = Math.hypot(pts[k2][0] - pts[k2 - 1][0], pts[k2][1] - pts[k2 - 1][1]); seg.push(l); tot += l; }
      ctx.fillStyle = '#fff'; for (let d = (timeT * 2.6) % .8; d < tot; d += .8) { let r = d, k2 = 0; while (k2 < seg.length && r > seg[k2]) { r -= seg[k2]; k2++; } if (k2 >= seg.length) break; const f = r / (seg[k2] || 1), px = pts[k2][0] + (pts[k2 + 1][0] - pts[k2][0]) * f, py = pts[k2][1] + (pts[k2 + 1][1] - pts[k2][1]) * f; ctx.globalAlpha = .85; ctx.beginPath(); ctx.arc(px, py, .045, 0, 6.283); ctx.fill(); }
      ctx.restore();
    }
    // espelho de vidro: por cima do raio, um pouco transparente (o raio aparece por baixo)
    if (pix) for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const t = M[y][x]; if (!t) continue; ctx.save(); ctx.translate(x, y); mirror(ctx, t, MASK[y][x], .62); ctx.restore(); }
    // fonte de luz
    if (artOk) { const s0 = L.src; spr(ctx, TINT.emitter[world(cur)], s0.x + .5, s0.y + .5, 1, s0.d * Math.PI / 2); arrowPx(ctx, s0.x + .5, s0.y + .5, s0.d * Math.PI / 2, pal[1]); } else { const s = L.src, ang = s.d * Math.PI / 2; ctx.save(); ctx.translate(s.x + .5, s.y + .5); ctx.rotate(ang); ctx.shadowColor = pal[0]; ctx.shadowBlur = 16; const g = ctx.createRadialGradient(0, 0, .02, 0, 0, .36); g.addColorStop(0, '#fff'); g.addColorStop(1, pal[0]); ctx.fillStyle = g; rr(ctx, -.32, -.32, .64, .64, .16); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#0a0e1f'; ctx.beginPath(); ctx.moveTo(.05, -.17); ctx.lineTo(.27, 0); ctx.lineTo(.05, .17); ctx.closePath(); ctx.fill(); ctx.restore(); }
    // dica
    if (hint && !won) { const p = .5 + .5 * Math.sin(timeT * 5); ctx.save(); ctx.translate(hint.x, hint.y); ctx.strokeStyle = '#ffd36a'; ctx.lineWidth = .06; ctx.shadowColor = '#ffd36a'; ctx.shadowBlur = 14; ctx.globalAlpha = .5 + .5 * p; rr(ctx, .05, .05, .9, .9, .16); ctx.stroke(); ctx.shadowBlur = 0; mirror(ctx, hint.t, 0, .3 + .4 * p); ctx.restore(); }
    // particulas
    for (let k = parts.length - 1; k >= 0; k--) { const p = parts[k]; p.life -= 1 / 60; if (p.life <= 0) { parts.splice(k, 1); continue; } p.x += p.vx / 60; p.y += p.vy / 60; ctx.globalAlpha = Math.max(0, p.life * 1.6); if (p.ring) { ctx.strokeStyle = p.c; ctx.lineWidth = .05; ctx.beginPath(); ctx.arc(p.x, p.y, (.35 - p.life) * 1.6, 0, 6.283); ctx.stroke(); } else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, .05, 0, 6.283); ctx.fill(); } ctx.globalAlpha = 1; }
    ctx.restore();
    if (pix) { mctx.imageSmoothingEnabled = false; mctx.drawImage(off, 0, 0, off.width, off.height, lay.ox, lay.oy, L.w * cs, L.h * cs); }
    // dica de texto
    if (tipTxt && now < tipUntil) { const ctx = mctx; ctx.save(); ctx.font = '700 14px "Trebuchet MS",system-ui,sans-serif'; ctx.textAlign = 'center'; const words = tipTxt.split(' '), lines = []; let ln = ''; const mw = Math.min(W - 40, 330); for (const w of words) { const t = ln ? ln + ' ' + w : w; if (ctx.measureText(t).width > mw && ln) { lines.push(ln); ln = w; } else ln = t; } lines.push(ln); const bh = lines.length * 19 + 16, bw = mw + 22, by = Math.max(6, lay.oy - bh - 6); ctx.fillStyle = 'rgba(15,20,50,.92)'; ctx.strokeStyle = 'rgba(255,255,255,.2)'; rr(ctx, W / 2 - bw / 2, by, bw, bh, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#eaf2ff'; lines.forEach((l, k) => ctx.fillText(l, W / 2, by + 24 + k * 19)); ctx.restore(); }
  }
  function loop(now) { draw(now); requestAnimationFrame(loop); }
  window.__lumo = { get L() { return L; }, get M() { return M; }, load, tap, giveHint, solve: () => { const s = LV.solutionM(L); for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (!MASK[y][x]) M[y][x] = s[y][x]; else if (MASK[y][x] === 2) M[y][x] = s[y][x]; resolve(false); updateHud(); }, get sim() { return sim; } };
  applyLang(); requestAnimationFrame(loop); layout();
  new ResizeObserver(layout).observe($('stage'));
})();
