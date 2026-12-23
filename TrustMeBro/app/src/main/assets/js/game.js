// Trust Me Bro - tela, controles, sons, menus, anuncios
(function () {
  'use strict';
  const E = window.TMB, LEVELS = window.TMB_LEVELS, TS = E.TS, VW = E.VW, VH = E.VH;
  const $ = id => document.getElementById(id);

  // ---------- textos ----------
  const TXT = {
    pt: {
      sub: 'Um jogo totalmente honesto.', play: 'Jogar', cont: 'Continuar', levels: 'Fases', settings: 'Configurações', back: 'Voltar', pause: 'Pausa', resume: 'Continuar', restart: 'Reiniciar', skip: 'Pular fase', menu: 'Menu',
      win: 'Fase concluída!', next: 'Próxima', deathsIn: n => n === 0 ? 'Sem morrer! O Bro tá desconfiado.' : (n === 1 ? 'Você morreu 1 vez.' : 'Você morreu ' + n + ' vezes.'),
      level: 'FASE', deaths: 'MORTES', soundOn: 'Som: ligado', soundOff: 'Som: desligado', vibOn: 'Vibração: ligada', vibOff: 'Vibração: desligada', lang: 'Idioma: Português', priv: 'Opções de privacidade',
      end: 'Você zerou!', endTxt: n => 'Total de mortes: ' + n + '. Obrigado por confiar no Bro. Mais fases em breve!', rot: 'Vire o celular de lado', noAd: 'Anúncio indisponível agora. Tenta de novo daqui a pouco.', adSkip: 'O Bro deixou você passar.',
      locked: 'Trancada. Eu avisei.',
      taunts: ['Eu avisei... ou não.', 'Confia no Bro.', 'Essa foi culpa sua.', 'Quase! Mentira, nem perto.', 'Tenta de novo, campeão.', 'Ui. Essa doeu em mim.', 'Você confiou em mim? Que fofo.', 'Juro que não sabia dessa.', 'Calma, respira.', 'Foi sem querer. Juro.'],
      winQuotes: ['Viu? Eu falei que era fácil.', 'Nunca duvidei de você. Mentira.', 'Boa! A próxima é mais fácil. Confia.', 'Você tá ficando esperto demais.', 'Parabéns! Isso foi totalmente justo.']
    },
    en: {
      sub: 'A totally honest game.', play: 'Play', cont: 'Continue', levels: 'Levels', settings: 'Settings', back: 'Back', pause: 'Paused', resume: 'Resume', restart: 'Restart', skip: 'Skip level', menu: 'Menu',
      win: 'Level complete!', next: 'Next', deathsIn: n => n === 0 ? 'No deaths! Bro is suspicious.' : (n === 1 ? 'You died 1 time.' : 'You died ' + n + ' times.'),
      level: 'LEVEL', deaths: 'DEATHS', soundOn: 'Sound: on', soundOff: 'Sound: off', vibOn: 'Vibration: on', vibOff: 'Vibration: off', lang: 'Language: English', priv: 'Privacy options',
      end: 'You beat it!', endTxt: n => 'Total deaths: ' + n + '. Thanks for trusting Bro. More levels soon!', rot: 'Turn your phone sideways', noAd: 'Ad not available right now. Try again soon.', adSkip: 'Bro let you pass.',
      locked: 'Locked. Told you.',
      taunts: ['Told you... or did I?', 'Trust the Bro.', 'That one was on you.', 'So close! Kidding, not even.', 'Try again, champ.', 'Ouch. That hurt me too.', 'You trusted me? Cute.', 'I swear I did not know that one.', 'Relax, breathe.', 'It was an accident. Promise.'],
      winQuotes: ['See? I said it was easy.', 'Never doubted you. Kidding.', 'Nice! The next one is easier. Trust me.', 'You are getting too smart.', 'Congrats! That was totally fair.']
    }
  };
  let save = { done: [], best: {}, deaths: 0, sound: true, vib: true, lang: null, cur: 0 };
  try { const s = JSON.parse(localStorage.getItem('tmb_save') || 'null'); if (s) save = Object.assign(save, s); } catch (e) { }
  if (!save.lang) save.lang = (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
  const T = k => TXT[save.lang][k];
  function persist() { try { localStorage.setItem('tmb_save', JSON.stringify(save)); } catch (e) { } }
  const unlocked = () => Math.min(LEVELS.length - 1, save.done.length ? Math.max(...save.done) + 1 : 0);

  // ---------- canvas ----------
  const cv = $('cv'), ctx = cv.getContext('2d');
  const vc = document.createElement('canvas'); vc.width = VW; vc.height = VH; const g = vc.getContext('2d');
  let W = 0, H = 0, dpr = 1, sc = 1, ox = 0, oy = 0;
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    sc = Math.min(W / VW, H / (13 * TS)); ox = (W - VW * sc) / 2; oy = H - VH * sc; // mostra pelo menos as 13 linhas de baixo
    $('rot').classList.toggle('need', H > W);
  }
  addEventListener('resize', resize); resize();

  // ---------- pixel art ----------
  function sprite(rows, pal) {
    const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length; const x = c.getContext('2d');
    rows.forEach((r, y) => { for (let i = 0; i < r.length; i++) { const col = pal[r[i]]; if (col) { x.fillStyle = col; x.fillRect(i, y, 1, 1); } } });
    return c;
  }
  function flipH(img) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.translate(img.width, 0); x.scale(-1, 1); x.drawImage(img, 0, 0); return c; }
  const PAL = { '#': '#1a1033', o: '#ff8a3d', l: '#e0631f', W: '#ffffff', k: '#1a1033', r: '#e23b5a', R: '#a31d3c' };
  const body = [
    '...rrrrr....',
    '..rrrrrrr...',
    '..rrrrrrrRRR',
    '.##########.',
    '#oooooooooo#',
    '#ooooWkooWk#',
    '#ooooWkooWk#',
    '#oooooooooo#',
    '#oooooookko#',
    '#llllllllll#',
    '.##########.'];
  const legsA = ['..#k#..#k#..', '..###..###..'], legsB = ['...#k##k#...', '...###.##...'], legsJ = ['.#k#....#k#.', '.###....###.'];
  const SPR = {};
  for (const [n, legs] of [['stand', legsA], ['run', legsB], ['jump', legsJ]]) { SPR[n] = sprite(body.concat(legs), PAL); SPR[n + 'L'] = flipH(SPR[n]); }

  // ---------- audio ----------
  let AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); }
  function tone(f, d, type, vol, slide) {
    if (!save.sound || !AC) return; const t = AC.currentTime, o = AC.createOscillator(), v = AC.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    v.gain.setValueAtTime(vol || .08, t); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v); v.connect(AC.destination); o.start(t); o.stop(t + d + .02);
  }
  function noise(d, vol) {
    if (!save.sound || !AC) return; const n = AC.sampleRate * d, b = AC.createBuffer(1, n, AC.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = AC.createBufferSource(), v = AC.createGain(); s.buffer = b; v.gain.value = vol || .15; s.connect(v); v.connect(AC.destination); s.start();
  }
  const sfx = {
    jump: () => tone(380, .12, 'square', .05, 720), land: () => tone(120, .05, 'triangle', .05),
    death: () => { noise(.3, .2); tone(300, .35, 'sawtooth', .07, 60); }, win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .14, 'square', .06), i * 90)); },
    trap: () => tone(880, .08, 'square', .05, 440), thud: () => { noise(.12, .18); tone(80, .15, 'sine', .12, 40); }, blip: () => tone(600 + Math.random() * 300, .03, 'square', .02),
    click: () => tone(660, .05, 'square', .04), shoot: () => tone(1200, .07, 'square', .04, 300), unlock: () => { tone(700, .08, 'square', .05); setTimeout(() => tone(1050, .12, 'square', .05), 80); }
  };
  function buzz(ms) { if (save.vib && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { } }

  // ---------- estado ----------
  let screen = 'title', lvl = 0, world = null, levelDeaths = 0, shownMsgs = new Set(), shownTraps = new Set(), parts = [], shake = 0, bubble = null, winsSinceAd = 0, lastAd = 0, deadHandled = false, wonHandled = false, timeT = 0, animT = 0;
  function show(id) { for (const s of ['sTitle', 'sLevels', 'sPause', 'sWin', 'sEnd', 'sSet']) $(s).classList.toggle('on', s === id); const A = window.GameAds; try { if (A && A.banner) A.banner(id !== null && id !== 'sPause'); } catch (e) { } }
  function startLevel(i, keepDeaths) {
    lvl = i; save.cur = i; persist();
    if (!keepDeaths) { levelDeaths = 0; shownMsgs = new Set(); shownTraps = new Set(); bubble = null; }
    world = E.create(LEVELS[i]); world.pauseBtn.y = Math.round(viewTop() + 5); world.counterPos.y = viewTop() + 12;
    for (const m of world.msgs) if (shownMsgs.has(m.pt)) m.shown = true;
    deadHandled = false; wonHandled = false; parts = []; screen = 'play'; show(null); updSkip();
  }
  function say(pt, en, isTaunt) {
    const txt = save.lang === 'pt' ? pt : en; bubble = { txt, t: 0, dur: 2.6 + txt.length * .045, shown: 0, taunt: !!isTaunt };
  }
  function updSkip() { $('hudSkip').style.display = screen === 'play' && levelDeaths >= 5 ? 'block' : 'none'; $('hudSkip').textContent = T('skip') + '  AD'; }

  // ---------- controles ----------
  const keys = {}, touches = new Map();
  addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'Escape' || e.code === 'KeyP') { if (screen === 'play') openPause(); else if (screen === 'pause') resume(); } if (['Space', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'ArrowDown'].includes(e.code)) e.preventDefault(); ac(); });
  addEventListener('keyup', e => { keys[e.code] = false; });
  function btnRects() {
    const s = Math.min(H * .19, W * .1, 3 * TS * sc - 12), pad = Math.max(8, H * .025), y = H - s - pad;
    return { L: { x: pad, y, w: s, h: s }, R: { x: pad + s * 1.25, y, w: s, h: s }, J: { x: W - pad - s * 1.15, y: y - s * .1, w: s * 1.15, h: s * 1.15 } };
  }
  function viewTop() { return Math.max(0, -oy / sc); }
  function pauseRect() { const p = world ? world.pauseBtn : { x: VW - 26, y: viewTop() + 5, w: 20, h: 18 }; return { x: ox + p.x * sc - 8, y: oy + p.y * sc - 8, w: p.w * sc + 16, h: p.h * sc + 16 }; }
  function zoneOf(x, y) {
    if (screen !== 'play') return null;
    const pr = pauseRect(); if (world && world.pauseBtn.state === 'hud' && x >= pr.x && x <= pr.x + pr.w && y >= pr.y && y <= pr.y + pr.h) return 'P';
    if (x > W * .55) return 'J';
    const b = btnRects(); return x < b.R.x - (b.R.x - b.L.x - b.L.w) / 2 ? 'L' : 'R';
  }
  cv.addEventListener('touchstart', e => { ac(); e.preventDefault(); for (const t of e.changedTouches) { const z = zoneOf(t.clientX, t.clientY); if (z === 'P') { openPause(); continue; } touches.set(t.identifier, z); } }, { passive: false });
  cv.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (touches.has(t.identifier)) { const z = zoneOf(t.clientX, t.clientY); if (z && z !== 'P' && touches.get(t.identifier) !== 'J' && z !== 'J') touches.set(t.identifier, z); } }, { passive: false });
  const tend = e => { for (const t of e.changedTouches) touches.delete(t.identifier); };
  cv.addEventListener('touchend', tend); cv.addEventListener('touchcancel', tend);
  let mouseZone = null;
  cv.addEventListener('mousedown', e => { ac(); const z = zoneOf(e.clientX, e.clientY); if (z === 'P') openPause(); else mouseZone = z; });
  addEventListener('mouseup', () => mouseZone = null);
  function input() {
    const z = new Set(touches.values()); if (mouseZone) z.add(mouseZone);
    return { left: z.has('L') || keys.ArrowLeft || keys.KeyA, right: z.has('R') || keys.ArrowRight || keys.KeyD, jump: z.has('J') || keys.Space || keys.ArrowUp || keys.KeyW };
  }

  // ---------- loop ----------
  let last = performance.now(), acc = 0;
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; timeT += dt; animT += dt;
    if (screen === 'play' && world) {
      acc += dt; const inp = input();
      while (acc >= 1 / 120) { E.step(world, 1 / 120, inp); handleEvents(); acc -= 1 / 120; }
      if (world.dead && world.deadT > .75 && !deadHandled) { deadHandled = true; respawn(); }
      if (world.won && world.deadT > .55 && !wonHandled) { wonHandled = true; levelWon(); }
    } else acc = 0;
    for (const p of parts) { p.vy += 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
    parts = parts.filter(p => p.life > 0); shake = Math.max(0, shake - dt * 3);
    if (bubble) { bubble.t += dt; const n = Math.min(bubble.txt.length, Math.floor(bubble.t * 45)); if (n > bubble.shown) { if (n % 2 === 0) sfx.blip(); bubble.shown = n; } if (bubble.t > bubble.dur) bubble = null; }
    draw(); requestAnimationFrame(loop);
  }
  function handleEvents() {
    for (const ev of world.events) {
      if (ev.type === 'jump') sfx.jump();
      else if (ev.type === 'land') sfx.land();
      else if (ev.type === 'trap') { sfx.trap(); }
      else if (ev.type === 'thud') { sfx.thud(); shake = Math.max(shake, .5); buzz(25); }
      else if (ev.type === 'shoot') sfx.shoot();
      else if (ev.type === 'unlock') sfx.unlock();
      else if (ev.type === 'locked') say(TXT.pt.locked, TXT.en.locked);
      else if (ev.type === 'say') { const key = ev.pt; if (shownTraps.has(key)) continue; shownTraps.add(key); shownMsgs.add(key); say(ev.pt, ev.en); }
      else if (ev.type === 'death') {
        sfx.death(); buzz(70); shake = 1;
        for (let i = 0; i < 22; i++) { const a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 160; parts.push({ x: ev.x, y: ev.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, life: .7 + Math.random() * .5, c: ['#ff8a3d', '#e23b5a', '#1a1033', '#ffffff'][i % 4], s: 2 + (i % 2) }); }
      }
      else if (ev.type === 'win') { sfx.win(); buzz(30); }
    }
  }
  function respawn() {
    levelDeaths++; save.deaths++; persist();
    const tl = TXT[save.lang].taunts, i = Math.floor(Math.random() * tl.length);
    startLevel(lvl, true); say(TXT.pt.taunts[i], TXT.en.taunts[i], true); updSkip();
  }
  function levelWon() {
    if (save.done.indexOf(lvl) < 0) save.done.push(lvl);
    save.best[lvl] = Math.min(save.best[lvl] === undefined ? 1e9 : save.best[lvl], levelDeaths); persist();
    screen = 'win'; const q = TXT[save.lang].winQuotes;
    $('tWinDeaths').textContent = T('deathsIn')(levelDeaths); $('tWinQuote').textContent = '"' + q[Math.floor(Math.random() * q.length)] + '"';
    show('sWin'); updSkip(); winsSinceAd++;
  }
  function goNext() {
    const nx = lvl + 1;
    const go = () => { if (nx >= LEVELS.length) { screen = 'end'; $('tEndTxt').textContent = T('endTxt')(save.deaths); show('sEnd'); } else startLevel(nx); };
    const A = window.GameAds, now = Date.now();
    if (A && nx >= 3 && winsSinceAd >= 2 && now - lastAd > 70000) { try { if (A.isReady()) { winsSinceAd = 0; lastAd = now; window.AdDone = () => { window.AdDone = null; go(); }; A.show(); return; } } catch (e) { } }
    go();
  }
  function openPause() { if (screen !== 'play') return; sfx.click(); screen = 'pause'; show('sPause'); updSkip(); }
  function resume() { screen = 'play'; show(null); updSkip(); last = performance.now(); }
  function toast(t) { const el = $('toast'); el.textContent = t; el.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => el.style.display = 'none', 2600); }
  function skipLevel() {
    const A = window.GameAds;
    const ok = () => { if (save.done.indexOf(lvl) < 0) save.done.push(lvl); persist(); toast(T('adSkip')); lvl = lvl; goNextDirect(); };
    if (A && A.rewardReady && A.rewardReady()) { window.RewardDone = r => { window.RewardDone = null; if (r) ok(); else if (screen !== 'play') resume(); }; try { A.showReward(); } catch (e) { } }
    else if (!A) ok(); else toast(T('noAd'));
  }
  function goNextDirect() { const nx = lvl + 1; if (nx >= LEVELS.length) { screen = 'end'; $('tEndTxt').textContent = T('endTxt')(save.deaths); show('sEnd'); } else startLevel(nx); }

  // ---------- desenho ----------
  const C = { sky1: '#2a1f5c', sky2: '#120f24', dirt: '#8a4f3a', dirt2: '#6b3a2b', grass: '#57d26c', grass2: '#a5f09b', stone: '#8a86b4', stone2: '#5f5a8f', spike: '#eef0ff', spike2: '#9da2c8' };
  function tile(x, y, kind, top) {
    if (kind === 'I') { g.fillStyle = '#ffd23f'; g.fillRect(x, y, 16, 16); g.fillStyle = '#c2410c'; g.fillRect(x, y + 14, 16, 2); g.fillRect(x + 14, y, 2, 16); g.fillStyle = '#fff3b0'; g.fillRect(x, y, 16, 2); g.fillRect(x, y, 2, 16); g.fillStyle = '#1a1033'; g.fillRect(x + 7, y + 4, 2, 6); g.fillRect(x + 7, y + 11, 2, 2); return; }
    if (kind === 'stone') { g.fillStyle = C.stone; g.fillRect(x, y, 16, 16); g.fillStyle = C.stone2; g.fillRect(x, y + 14, 16, 2); g.fillRect(x + 14, y, 2, 16); g.fillStyle = '#b8b4e0'; g.fillRect(x, y, 16, 2); g.fillRect(x, y, 2, 16); return; }
    g.fillStyle = C.dirt; g.fillRect(x, y, 16, 16);
    g.fillStyle = C.dirt2; const o = ((x / 16) + (y / 16)) % 2 ? 0 : 8; g.fillRect(x, y + 7, 16, 1); g.fillRect(x + o, y, 1, 7); g.fillRect(x + ((o + 8) % 16), y + 8, 1, 8);
    if (top) { g.fillStyle = C.grass; g.fillRect(x, y, 16, 5); g.fillStyle = C.grass2; g.fillRect(x, y, 16, 1); g.fillStyle = '#2f9e48'; g.fillRect(x, y + 5, 16, 1); g.fillRect(x + 3, y + 5, 2, 2); g.fillRect(x + 11, y + 5, 2, 2); }
  }
  function xBtn(x, y) { g.fillStyle = '#1a1033'; g.fillRect(x + 2, y + 3, 12, 13); g.fillStyle = '#e23b5a'; g.fillRect(x + 3, y + 4, 10, 11); g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { g.fillRect(x + 5 + i, y + 6 + i, 1, 1); g.fillRect(x + 10 - i, y + 6 + i, 1, 1); } }
  function spikeDraw(x, y, dir, a) {
    g.save(); g.globalAlpha = a === undefined ? 1 : a; g.fillStyle = C.spike2;
    for (let i = 0; i < 2; i++) {
      const bx = x + i * 8;
      for (let r = 0; r < 8; r++) { const w = Math.max(1, Math.round((r + 1) / 2)) * 2; const yy = dir === 'up' ? y + 8 + r : y + 7 - r; g.fillStyle = r < 2 ? C.spike : (r < 6 ? '#d6d9f2' : C.spike2); g.fillRect(bx + 4 - w / 2, yy, w, 1); }
    }
    g.restore();
  }
  function door(d, fake) {
    const x = Math.round(d.x), y = Math.round(d.y);
    g.fillStyle = '#1a1033'; g.fillRect(x - 1, y - 1, 16, 33);
    g.fillStyle = '#b5652e'; g.fillRect(x + 1, y + 1, 12, 31); g.fillStyle = '#8a4a1f'; g.fillRect(x + 3, y + 4, 8, 10); g.fillRect(x + 3, y + 17, 8, 12);
    g.fillStyle = '#ffd23f'; g.fillRect(x + 10, y + 16, 2, 2);
    if (world && world.lockDoor && !fake) { g.fillStyle = '#9aa0b8'; g.fillRect(x + 4, y + 13, 6, 6); g.fillStyle = '#1a1033'; g.fillRect(x + 6, y + 15, 2, 2); }
    if (fake && d.bit) { g.fillStyle = '#1a1033'; g.fillRect(x + 1, y + 10, 12, 12); g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { g.fillRect(x + 2 + i * 3, y + 10, 2, 3); g.fillRect(x + 2 + i * 3, y + 19, 2, 3); } g.fillStyle = '#e23b5a'; g.fillRect(x + 4, y + 7, 2, 2); g.fillRect(x + 8, y + 7, 2, 2); }
  }
  function bro(s) {
    const x = s.x, y = s.y - 6, talk = bubble && !bubble.taunt && bubble.shown < bubble.txt.length;
    g.fillStyle = '#6b3a2b'; g.fillRect(x + 7, y + 12, 2, 10);
    g.fillStyle = '#1a1033'; g.fillRect(x - 1, y - 1, 18, 14); g.fillStyle = '#f4d28a'; g.fillRect(x, y, 16, 12); g.fillStyle = '#d9a95a'; g.fillRect(x, y + 10, 16, 2);
    g.fillStyle = '#1a1033'; g.fillRect(x + 4, y + 3, 2, 3); g.fillRect(x + 10, y + 3, 2, 3);
    if (talk && Math.floor(animT * 10) % 2) { g.fillRect(x + 6, y + 7, 4, 3); } else { g.fillRect(x + 4, y + 7, 1, 1); g.fillRect(x + 5, y + 8, 6, 1); g.fillRect(x + 11, y + 7, 1, 1); }
    g.fillStyle = '#ff9eb0'; g.fillRect(x + 2, y + 6, 2, 1); g.fillRect(x + 12, y + 6, 2, 1);
  }
  function pauseIcon(x, y, w, h, c) { g.fillStyle = '#1a1033'; g.fillRect(x, y, w, h); g.fillStyle = c || '#3b3360'; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = '#fff'; g.fillRect(x + 6, y + 4, 3, h - 8); g.fillRect(x + w - 9, y + 4, 3, h - 8); }
  let bg = null;
  function makeBg() {
    bg = document.createElement('canvas'); bg.width = VW; bg.height = VH; const b = bg.getContext('2d');
    const gr = b.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, C.sky1); gr.addColorStop(1, C.sky2); b.fillStyle = gr; b.fillRect(0, 0, VW, VH);
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 60; i++) { b.fillStyle = rnd() > .8 ? '#ffd23f' : '#ffffff'; b.globalAlpha = .3 + rnd() * .6; b.fillRect(Math.floor(rnd() * VW), Math.floor(rnd() * VH * .7), 1, 1); }
    b.globalAlpha = 1; b.fillStyle = '#231a4d';
    for (let x = 0; x < VW; x += 2) { const h = 40 + Math.sin(x * .02) * 14 + Math.sin(x * .053) * 8; b.fillRect(x, VH - h - 40, 2, h + 40); }
    b.fillStyle = '#1c1540'; for (let x = 0; x < VW; x += 2) { const h = 22 + Math.sin(x * .031 + 2) * 10; b.fillRect(x, VH - h - 30, 2, h + 30); }
  }
  function drawWorld() {
    if (!bg) makeBg(); g.drawImage(bg, 0, 0);
    if (!world) return;
    const w = world;
    for (let y = 0; y < E.ROWS; y++) for (let x = 0; x < E.COLS; x++) { const k = w.look[y][x]; if (!k) continue; const top = y === 0 || !w.look[y - 1][x]; tile(x * TS, y * TS, k === 'I' ? 'I' : '#', top); }
    for (const b of w.bodies) if (!b.gone) {
      if (b.kind === 'panel') { const x = b.x, y = b.y; g.fillStyle = '#1a1033'; g.fillRect(x - 1, y - 1, b.w + 2, b.h + 2); g.fillStyle = '#ffffff'; g.fillRect(x, y, b.w, b.h); g.fillStyle = '#e23b5a'; g.fillRect(x + 4, y + 4, 22, 13); g.fillStyle = '#fff'; g.font = '700 10px Pop'; g.textBaseline = 'top'; g.fillText('AD', x + 8, y + 5); g.fillStyle = '#8a86b4'; for (let i = 0; i < 3; i++) g.fillRect(x + 32, y + 6 + i * 6, b.w - 40, 3); g.fillStyle = '#ffd23f'; g.fillRect(x + 4, y + b.h - 10, b.w - 8, 6); continue; }
        for (const t of b.tiles) tile(Math.round(b.x + t.dx), Math.round(b.y + t.dy), b.kind === 'crush' ? 'stone' : '#', b.kind !== 'crush' && !b.tiles.some(o => o.dx === t.dx && o.dy === t.dy - 16));
    }
    for (const d of w.debris) { g.save(); g.translate(d.x + 8, d.y + 8); g.rotate(d.rot); if (d.spike) { spikeDraw(-8, -8, 'down'); } else { g.fillStyle = C.dirt; g.fillRect(-8, -8, 16, 16); g.fillStyle = C.dirt2; g.fillRect(-8, -1, 16, 1); } g.restore(); }
    for (const h of w.hazards) if (h.visible && h.xbtn) xBtn(h.x, h.y); else if (h.visible) { const a = h.auto === 'pop' || h.dir ? Math.min(1, h.t * 12) : 1; const rise = (h.auto === 'pop' || !h.fake) && h.t < .08 && h.auto ? (1 - h.t / .08) * 8 : 0; spikeDraw(h.x, h.y + (h.dir === 'up' ? rise : -rise), h.dir, a); }
    for (const fd of w.fakeDoors) door(fd, true);
    if (w.door) door(w.door, false);
    if (w.sign) bro(w.sign);
    for (const p of w.projs) {
      if (p.kind === 'saw') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = '#9da2c8'; for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillRect(-1, -p.r - 2, 3, 4); } g.fillStyle = '#d6d9f2'; g.beginPath(); g.arc(0, 0, p.r, 0, 7); g.fill(); g.fillStyle = '#1a1033'; g.fillRect(-1, -1, 3, 3); g.restore(); }
      else if (p.kind === 'digit') { g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(p.rot) * .3); g.fillStyle = '#e23b5a'; g.font = '700 14px Pop'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.ch, 0, 1); g.restore(); }
    }
    const pl = w.player;
    if (!w.dead) {
      const air = !pl.ground, run = Math.abs(pl.vx) > 10 && pl.ground && Math.floor(animT * 10) % 2;
      const name = (air ? 'jump' : run ? 'run' : 'stand') + (pl.face < 0 ? 'L' : '');
      g.drawImage(SPR[name], Math.round(pl.x - 1), Math.round(pl.y - 1));
    }
    const pb = w.pauseBtn; if (pb.state !== 'hud' && pb.state !== 'gone') { const sx = pb.state === 'shake' ? Math.round(Math.sin(pb.t * 60) * 2) : 0; pauseIcon(Math.round(pb.x + sx), Math.round(pb.y), pb.w, pb.h, '#e23b5a'); }
    for (const p of parts) { g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
    // HUD no mundo
    if (pb.state === 'hud') pauseIcon(pb.x, pb.y, 20, 18);
  }
  function wrap(text, maxW, font) {
    ctx.font = font; const words = text.split(' '), lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line); return lines;
  }
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#0b0918'; ctx.fillRect(0, 0, W, H); if (oy > 0) { ctx.fillStyle = C.sky1; ctx.fillRect(0, 0, W, oy + 2); }
    drawWorld();
    const sx = shake > 0 ? (Math.random() - .5) * shake * 6 : 0, sy = shake > 0 ? (Math.random() - .5) * shake * 6 : 0;
    ctx.imageSmoothingEnabled = false; ctx.drawImage(vc, ox + sx, oy + sy, VW * sc, VH * sc);
    if (!world || screen === 'title' || screen === 'levels' || screen === 'set') return;
    // HUD texto
    const fs = Math.max(14, Math.min(24, Math.round(H * .05)));
    ctx.font = '700 ' + fs + 'px Pop'; ctx.textBaseline = 'top'; ctx.lineWidth = Math.max(3, fs * .22); ctx.strokeStyle = '#1a1033'; ctx.lineJoin = 'round';
    const hy = oy + (viewTop() + 6) * sc; const name = T('level') + ' ' + (lvl + 1); ctx.textAlign = 'left'; ctx.strokeText(name, ox + 8 * sc, hy); ctx.fillStyle = '#ffd23f'; ctx.fillText(name, ox + 8 * sc, hy);
    const dtx = T('deaths') + ' ' + save.deaths; ctx.textAlign = 'center'; ctx.strokeText(dtx, ox + VW / 2 * sc, hy); ctx.fillStyle = '#fff'; ctx.fillText(dtx, ox + VW / 2 * sc, hy);
    // balao do Bro
    if (bubble && screen === 'play') {
      const txt = bubble.txt.slice(0, Math.max(1, bubble.shown)), bfs = Math.max(13, Math.min(20, Math.round(H * .042))), font = '700 ' + bfs + 'px Pop', maxW = Math.min(W * .42, 360);
      const lines = wrap(bubble.txt, maxW, font), shownLines = wrap(txt, maxW, font), lh = bfs * 1.25, bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 24, bh = lines.length * lh + 16;
      let ax = W / 2, ay = oy + (viewTop() + 26) * sc;
      if (world.sign) { ax = ox + (world.sign.x + 8) * sc; ay = oy + (world.sign.y - 10) * sc; }
      let bx = Math.max(8, Math.min(W - bw - 8, ax - bw * .25)), by = ay - bh - 10; if (by < oy + (viewTop() + 22) * sc) by = oy + (viewTop() + 22) * sc;
      ctx.fillStyle = 'rgba(0,0,0,.35)'; rr(bx + 3, by + 4, bw, bh, 12); ctx.fill();
      ctx.fillStyle = '#fff8e6'; ctx.strokeStyle = '#1a1033'; ctx.lineWidth = 3; rr(bx, by, bw, bh, 12); ctx.fill(); ctx.stroke();
      if (world.sign && by + bh < ay) { ctx.beginPath(); ctx.moveTo(Math.min(Math.max(ax - 7, bx + 12), bx + bw - 24), by + bh - 1.5); ctx.lineTo(ax, ay); ctx.lineTo(Math.min(Math.max(ax + 7, bx + 24), bx + bw - 12), by + bh - 1.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(Math.min(Math.max(ax - 6, bx + 13), bx + bw - 23), by + bh - 4, 12, 3); }
      ctx.fillStyle = '#1a1033'; ctx.font = font; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      shownLines.forEach((l, i) => ctx.fillText(l, bx + 12, by + 8 + i * lh));
    }
    // botoes
    if (screen === 'play') {
      const b = btnRects(), z = new Set(touches.values()); if (mouseZone) z.add(mouseZone);
      const sw = world.swapped;
      drawBtn(b.L, sw ? 'R' : 'L', z.has('L') || keys.ArrowLeft); drawBtn(b.R, sw ? 'L' : 'R', z.has('R') || keys.ArrowRight); drawBtn(b.J, 'J', z.has('J') || keys.Space);
    }
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawBtn(r, kind, on) {
    ctx.save(); ctx.globalAlpha = on ? .55 : .3; ctx.fillStyle = '#ffffff'; rr(r.x, r.y, r.w, r.h, r.w * .28); ctx.fill(); ctx.globalAlpha = on ? .95 : .75; ctx.fillStyle = '#1a1033';
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, s = r.w * .22; ctx.beginPath();
    if (kind === 'L') { ctx.moveTo(cx - s, cy); ctx.lineTo(cx + s * .7, cy - s); ctx.lineTo(cx + s * .7, cy + s); }
    else if (kind === 'R') { ctx.moveTo(cx + s, cy); ctx.lineTo(cx - s * .7, cy - s); ctx.lineTo(cx - s * .7, cy + s); }
    else { ctx.moveTo(cx, cy - s * 1.1); ctx.lineTo(cx + s * 1.1, cy + s * .6); ctx.lineTo(cx - s * 1.1, cy + s * .6); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }

  // ---------- menus ----------
  function applyLang() {
    document.documentElement.lang = save.lang === 'pt' ? 'pt-BR' : 'en';
    $('tSub').textContent = T('sub'); $('bPlay').textContent = save.done.length ? T('cont') : T('play'); $('bLevels').textContent = T('levels'); $('bSet').textContent = T('settings');
    $('tLevels').textContent = T('levels'); $('bLvBack').textContent = T('back'); $('tPause').textContent = T('pause'); $('bResume').textContent = T('resume'); $('bRestart').textContent = T('restart'); $('bSkip').textContent = T('skip'); $('bMenu').textContent = T('menu');
    $('tWin').textContent = T('win'); $('bNext').textContent = T('next'); $('bWinMenu').textContent = T('menu'); $('tEnd').textContent = T('end'); $('bEndMenu').textContent = T('menu');
    $('tSet').textContent = T('settings'); $('bSound').textContent = save.sound ? T('soundOn') : T('soundOff'); $('bVib').textContent = save.vib ? T('vibOn') : T('vibOff'); $('bLang').textContent = T('lang'); $('bPriv').textContent = T('priv'); $('bSetBack').textContent = T('back'); $('tRot').textContent = T('rot');
    updSkip();
  }
  function toTitle() { screen = 'title'; world = null; applyLang(); show('sTitle'); }
  function buildLevels() {
    const gr = $('grid'); gr.innerHTML = ''; const u = unlocked();
    LEVELS.forEach((d, i) => { const b = document.createElement('button'); b.className = 'lv' + (i > u ? ' lock' : '') + (save.done.indexOf(i) >= 0 ? ' done' : ''); b.textContent = i + 1; b.onclick = () => { if (i > u) return; sfx.click(); startLevel(i); }; gr.appendChild(b); });
    screen = 'levels'; show('sLevels');
  }
  $('bPlay').onclick = () => { ac(); sfx.click(); startLevel(Math.min(unlocked(), save.done.length ? unlocked() : 0)); };
  $('bLevels').onclick = () => { ac(); sfx.click(); buildLevels(); };
  $('bLvBack').onclick = () => { sfx.click(); toTitle(); };
  $('bSet').onclick = () => { ac(); sfx.click(); screen = 'set'; const A = window.GameAds; $('bPriv').style.display = A && A.privacyRequired && A.privacyRequired() ? '' : 'none'; applyLang(); show('sSet'); };
  $('bSetBack').onclick = () => { sfx.click(); toTitle(); };
  $('bSound').onclick = () => { save.sound = !save.sound; persist(); sfx.click(); applyLang(); };
  $('bVib').onclick = () => { save.vib = !save.vib; persist(); buzz(30); sfx.click(); applyLang(); };
  $('bLang').onclick = () => { save.lang = save.lang === 'pt' ? 'en' : 'pt'; persist(); sfx.click(); applyLang(); };
  $('bPriv').onclick = () => { try { window.GameAds.privacyOptions(); } catch (e) { } };
  $('bResume').onclick = () => { sfx.click(); resume(); };
  $('bRestart').onclick = () => { sfx.click(); startLevel(lvl, true); };
  $('bSkip').onclick = () => { sfx.click(); skipLevel(); };
  $('hudSkip').onclick = () => { sfx.click(); openPause(); skipLevel(); };
  $('bMenu').onclick = () => { sfx.click(); toTitle(); };
  $('bNext').onclick = () => { sfx.click(); goNext(); };
  $('bWinMenu').onclick = () => { sfx.click(); toTitle(); };
  $('bEndMenu').onclick = () => { sfx.click(); toTitle(); };
  window.gameBack = () => {
    if (screen === 'play') { openPause(); return true; }
    if (screen === 'pause') { resume(); return true; }
    if (screen === 'levels' || screen === 'set' || screen === 'win' || screen === 'end') { toTitle(); return true; }
    return false;
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'play') openPause(); });
  window.__tmb = { get world() { return world; }, startLevel, get screen() { return screen; }, keys, get bubble() { return bubble; } };
  applyLang(); show('sTitle');
  document.fonts && document.fonts.load('700 16px Pop').then(() => { }, () => { });
  requestAnimationFrame(loop);
})();
