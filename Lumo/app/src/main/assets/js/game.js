(function () {
  'use strict';
  const LV = window.LumoLevels, $ = id => document.getElementById(id);
  const PER_WORLD = 15, PAL = [['#35e6ff', '#7af0ff'], ['#ff4fd8', '#ff9bea'], ['#9dff5a', '#d2ffa8'], ['#ffc93c', '#ffe59a'], ['#ff6a5a', '#ffb0a6'], ['#c8a6ff', '#e6d8ff']];
  const TXT = {
    pt: { sub: 'Guie a luz. Acenda os cristais.', play: 'Jogar', cont: 'Continuar', levels: 'Fases', back: 'Voltar', level: 'Fase', world: 'Mundo', undo: 'Desfazer', reset: 'Reiniciar', hint: 'Dica', win: 'Fase completa!', next: 'Próxima', again: 'Jogar de novo', pause: 'Pausa', resume: 'Continuar', title: 'Menu inicial', sndOn: 'Som: ligado', sndOff: 'Som: desligado', mirrors: 'Espelhos', create: 'Criar fases', mine: 'Minhas fases', newLevel: 'Nova fase', importCode: 'Importar código', paste: 'Colar', doImport: 'Importar', cancel: 'Cancelar', share: 'Enviar', play: 'Jogar', edTitle: 'Nome da fase', wLbl: 'Largura', hLbl: 'Altura', clear: 'Limpar', test: 'Testar', testing: 'Teste', editor: 'Editor', saveShare: 'Salvar fase', validated: 'Fase validada!', backTo: 'Voltar', noHintTest: 'Sem dica no modo teste.', emptyList: 'Nenhuma fase ainda. Crie a sua ou importe um código!', codeTitle: 'Código da fase', impTitle: 'Importar fase', saved: 'Fase salva!', imported: 'Fase importada!', dup: 'Você já tem essa fase.', limit: 'Limite de 60 fases.', needCrystal: 'Coloque pelo menos um cristal.', alreadySolved: 'A fase já nasce resolvida. Mude algo.', borderOnly: 'A fonte de luz fica na borda do tabuleiro.', copied: 'Código copiado!', shareMsg: 'Joguei essa fase no Lumo! Em Criar fases > Importar código, cole:', delAsk: 'Apagar?', mineHdr: 'Fase criada', errFormat: 'Código inválido.', errSize: 'Tamanho de fase inválido.', errUnsolvable: 'Essa fase não tem solução.', errSolved: 'Essa fase já nasce resolvida.', errOther: 'Fase inválida.', noName: 'Fase sem nome', byYou: 'Sua fase', needGoal: 'Coloque o receptor: a luz precisa terminar nele.', tGoalC: 'Este é o receptor. A luz precisa acender os cristais e terminar aqui para fechar o circuito.', goalMiss: 'Quase! Agora leve a luz até o receptor para fechar o circuito.', portalPair: 'Cada portal precisa de um par: coloque 2 da mesma cor.', tPortC: 'Portal: a luz entra num e sai no outro da mesma cor, na mesma direção.', tSwC: 'Interruptor: quando a luz passa nele, as barreiras verdes fecham e as roxas abrem.', tXC: 'Cristal duplo: precisa de luz chegando por dois lados diferentes.', tDupC: 'Agora você também tem espelhos duplos! Toque mais vezes numa casa até aparecer o espelho rosa: ele divide a luz.', tTurnC: 'Girador: vira a luz 90° sempre para a direita (sentido horário), venha de onde vier.', tOneC: 'Passagem de mão única: a luz só passa no sentido das setas.', tSplitC: 'Espelho duplo: divide a luz em duas. Uma parte segue reto e a outra vira.', tBtnC: 'Botão: quando a luz acerta ele, a porta abre.', tDoorC: 'Porta: fica fechada até a luz acertar o botão.', tEmit: 'A luz sai daqui, na direção da setinha.', tCrys: 'Seu objetivo: a luz precisa passar por todos os cristais.', tChip: 'Aqui mostra quantos espelhos você já usou e quantos pode usar.', tPlace: 'Toque nesta casa para colocar um espelho.', tFlip: 'Toque de novo para virar o espelho para o outro lado.', tRemove: 'Toque num espelho seu para tirar ele.', tUndo: 'Errou? Desfazer volta a última jogada.', tReset: 'Reiniciar começa a fase do zero.', tHintB: 'Travou? A dica mostra onde vai um espelho.', tStars: 'Use poucos espelhos e nenhuma dica para ganhar 3 estrelas!', tFixedC: 'Espelho cinza é fixo: não sai do lugar. Use ele a seu favor.', tRotC: 'Espelho dourado gira! Toque nele para virar.', tOrbC: 'Orbe vermelho é armadilha: se a luz encostar, ela apaga e a fase não completa.', ok: 'Entendi', replayTut: 'Rever tutorial', tutOn: 'Tutorial ativado de novo!', settings: 'Configurações', vibOn: 'Vibração: ligada', vibOff: 'Vibração: desligada', langBtn: 'Idioma: Português', priv: 'Opções de privacidade', wipe: 'Apagar progresso', wipeAsk: 'Toque de novo para confirmar', wiped: 'Progresso apagado.', ver: 'Lumo versão 1.2.0',
      tip1: 'Toque numa casa vazia para colocar um espelho. Leve a luz até o cristal.', tipFixed: 'Espelhos cinza são fixos. Use-os a seu favor.', tipRot: 'Espelhos dourados giram quando você toca neles.', tipOrb: 'Orbe vermelho é armadilha! Se a luz encostar nele, ela apaga e a fase não completa. Desvie a luz dele.', orbHit: 'A luz bateu no orbe vermelho e apagou! Desvie dela.',
      doubles: 'Duplos', noMore: 'Acabaram os espelhos. Toque num espelho seu para tirar.', fixedMsg: 'Esse espelho é fixo.', watch: 'Assista o anúncio até o fim para ganhar a dica.', hintRot: 'Dica: gire o espelho dourado marcado.', hintPlace: 'Dica: coloque um espelho na casa marcada.', hintNone: 'Você já está no caminho certo!', stars: 'estrelas' },
    en: { sub: 'Guide the light. Wake the crystals.', play: 'Play', cont: 'Continue', levels: 'Levels', back: 'Back', level: 'Level', world: 'World', undo: 'Undo', reset: 'Restart', hint: 'Hint', win: 'Level complete!', next: 'Next', again: 'Play again', pause: 'Paused', resume: 'Resume', title: 'Main menu', sndOn: 'Sound: on', sndOff: 'Sound: off', mirrors: 'Mirrors', create: 'Create levels', mine: 'My levels', newLevel: 'New level', importCode: 'Import code', paste: 'Paste', doImport: 'Import', cancel: 'Cancel', share: 'Send', play: 'Play', edTitle: 'Level name', wLbl: 'Width', hLbl: 'Height', clear: 'Clear', test: 'Test', testing: 'Test', editor: 'Editor', saveShare: 'Save level', validated: 'Level validated!', backTo: 'Back', noHintTest: 'No hints in test mode.', emptyList: 'No levels yet. Create yours or import a code!', codeTitle: 'Level code', impTitle: 'Import level', saved: 'Level saved!', imported: 'Level imported!', dup: 'You already have this level.', limit: 'Limit of 60 levels.', needCrystal: 'Place at least one crystal.', alreadySolved: 'The level starts solved. Change something.', borderOnly: 'The light source goes on the board edge.', copied: 'Code copied!', shareMsg: 'I played this Lumo level! Go to Create levels > Import code and paste:', delAsk: 'Delete?', mineHdr: 'Custom level', errFormat: 'Invalid code.', errSize: 'Invalid level size.', errUnsolvable: 'This level has no solution.', errSolved: 'This level starts solved.', errOther: 'Invalid level.', noName: 'Unnamed level', byYou: 'Your level', needGoal: 'Place the receiver: the light must end there.', tGoalC: 'This is the receiver. The light must light the crystals and end here to close the circuit.', goalMiss: 'Almost! Now bring the light to the receiver to close the circuit.', portalPair: 'Each portal needs a pair: place 2 of the same color.', tPortC: 'Portal: light enters one and comes out of the other with the same color, same direction.', tSwC: 'Switch: when light passes it, green barriers close and purple ones open.', tXC: 'Double crystal: needs light coming from two different sides.', tDupC: 'You also have double mirrors now! Tap a tile more times until the pink mirror shows: it splits the light.', tTurnC: 'Turner: always turns the light 90° to the right (clockwise), from any side.', tOneC: 'One-way passage: light only goes through in the arrow direction.', tSplitC: 'Double mirror: splits the light in two. One part goes straight and the other turns.', tBtnC: 'Button: when the light hits it, the door opens.', tDoorC: 'Door: stays closed until the light hits the button.', tEmit: 'The light comes out here, in the arrow direction.', tCrys: 'Your goal: the light must pass through every crystal.', tChip: 'This shows how many mirrors you used and how many you can use.', tPlace: 'Tap this tile to place a mirror.', tFlip: 'Tap again to turn the mirror the other way.', tRemove: 'Tap one of your mirrors to remove it.', tUndo: 'Made a mistake? Undo takes back your last move.', tReset: 'Restart starts the level over.', tHintB: 'Stuck? The hint shows where a mirror goes.', tStars: 'Use few mirrors and no hints to earn 3 stars!', tFixedC: 'Gray mirrors are fixed: they never move. Use them to your advantage.', tRotC: 'Golden mirrors turn! Tap one to flip it.', tOrbC: 'Red orbs are traps: if the light touches one, it goes out and the level fails.', ok: 'Got it', replayTut: 'Replay tutorial', tutOn: 'Tutorial turned back on!', settings: 'Settings', vibOn: 'Vibration: on', vibOff: 'Vibration: off', langBtn: 'Language: English', priv: 'Privacy options', wipe: 'Erase progress', wipeAsk: 'Tap again to confirm', wiped: 'Progress erased.', ver: 'Lumo version 1.2.0',
      tip1: 'Tap an empty tile to place a mirror. Guide the light to the crystal.', tipFixed: 'Gray mirrors are fixed. Use them to your advantage.', tipRot: 'Golden mirrors turn when you tap them.', tipOrb: 'Red orbs are traps! If the light touches one, it goes out and the level fails. Steer the light away.', orbHit: 'The light hit a red orb and went out! Steer around it.',
      doubles: 'Doubles', noMore: 'Out of mirrors. Tap one of yours to remove it.', fixedMsg: 'That mirror is fixed.', watch: 'Watch the whole ad to get the hint.', hintRot: 'Hint: turn the marked golden mirror.', hintPlace: 'Hint: place a mirror on the marked tile.', hintNone: 'You are on the right track!', stars: 'stars' }
  };
  let save = { stars: [], sound: true, lang: null, wins: 0, lastAd: 0, tips: {}, custom: [] };
  try { const s = JSON.parse(localStorage.getItem('lumo_save') || 'null'); if (s) save = Object.assign(save, s); } catch (e) { }
  const persist = () => { try { localStorage.setItem('lumo_save', JSON.stringify(save)); } catch (e) { } };
  if (!save.lang) save.lang = (navigator.language || 'pt').toLowerCase().indexOf('pt') === 0 ? 'pt' : 'en';
  const T = k => (TXT[save.lang] || TXT.pt)[k];
  // ---------- cores da luz (loja com moedas) ----------
  // a cor NÃO muda mais por mundo: o jogador escolhe a luz que comprou com moedas
  const hex = (h, sat, l) => { h = ((h % 360) + 360) % 360; sat /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = sat * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); };
  const SKINS = [
    { id: 'ciano', price: 0, idx: 0 }, { id: 'rosa', price: 100, idx: 1 }, { id: 'verde', price: 100, idx: 2 },
    { id: 'ouro', price: 200, idx: 3 }, { id: 'brasa', price: 200, idx: 4 }, { id: 'lilas', price: 200, idx: 5 },
    { id: 'pulsar', price: 500, anim: 1 }, { id: 'fogo', price: 600, anim: 1 }, { id: 'eletrica', price: 700, anim: 1 },
    { id: 'arcoiris', price: 800, anim: 1 }, { id: 'galaxia', price: 900, anim: 1 }, { id: 'custom', price: 1000, custom: 1 }];
  save.coins = save.coins || 0; save.skins = save.skins || ['ciano']; save.skin = save.skin || 'ciano'; save.cHue = save.cHue == null ? 190 : save.cHue; save.cAnim = save.cAnim || 0;
  const hueOfIdx = [190, 315, 95, 45, 5, 265];
  const nearIdx = h => { let b = 0, bd = 999; hueOfIdx.forEach((x, i) => { const d = Math.min(Math.abs(x - h), 360 - Math.abs(x - h)); if (d < bd) { bd = d; b = i; } }); return b; };
  function skinPalOf(id, t) {
    const sk = SKINS.find(x => x.id === id) || SKINS[0];
    if (sk.idx != null) return PAL[sk.idx];
    if (sk.custom) { const h = save.cHue + (save.cAnim === 1 ? 25 * Math.sin(t * 2) : save.cAnim === 2 ? (t * 60) % 360 : 0), l = save.cAnim === 3 ? 55 + 15 * Math.sin(t * 5) : 60; return [hex(h, 100, l), hex(h, 100, 82)]; }
    if (id === 'pulsar') { const k = .5 + .5 * Math.sin(t * 3); return [hex(190 + k * 125, 100, 60), hex(190 + k * 125, 100, 82)]; }
    if (id === 'fogo') { const f = Math.random() * 8; return [hex(18 + 20 * Math.sin(t * 9) + f, 100, 55), hex(45, 100, 72)]; }
    if (id === 'eletrica') { const fl = Math.sin(t * 23) > .7; return fl ? ['#ffffff', '#cfefff'] : [hex(205, 100, 60), hex(200, 100, 85)]; }
    if (id === 'arcoiris') { const h = (t * 90) % 360; return [hex(h, 100, 60), hex(h + 40, 100, 80)]; }
    if (id === 'galaxia') { const k = .5 + .5 * Math.sin(t * 1.3); return [hex(265 + 60 * k, 90, 62), hex(300 - 80 * k, 100, 85)]; }
    return PAL[0];
  }
  function skinIdxOf(id, t) {
    const sk = SKINS.find(x => x.id === id) || SKINS[0];
    if (sk.idx != null) return sk.idx; if (sk.custom) return nearIdx(save.cAnim === 2 ? (save.cHue + t * 60) % 360 : save.cHue);
    if (id === 'pulsar') return Math.sin(t * 3) > 0 ? 1 : 0; if (id === 'fogo') return 4; if (id === 'eletrica') return Math.sin(t * 23) > .7 ? 0 : 0;
    if (id === 'arcoiris') return nearIdx((t * 90) % 360); if (id === 'galaxia') return 5; return 0;
  }
  const skinPal = () => skinPalOf(save.skin, performance.now() / 1000);
  const skinIdx = () => skinIdxOf(save.skin, performance.now() / 1000);


  // ---------- som ----------
  let AC = null;
  let SG = null, MG = null;
  // volumes de 0 a 10: save.vs (efeitos) e save.vm (música). 8 = volume original dos efeitos.
  const volS = () => save.vs === undefined ? (save.sound === false ? 0 : 8) : save.vs, volM = () => save.vm === undefined ? (save.music === false ? 0 : 6) : save.vm;
  const gainS = () => Math.pow(volS() / 8, 1.5), gainM = () => .55 * Math.pow(volM() / 6, 1.5);
  function volApply() { if (!AC) return; SG.gain.setTargetAtTime(gainS(), AC.currentTime, .02); MG.gain.setTargetAtTime(gainM(), AC.currentTime, .05); }
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); const lim = AC.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 4; lim.ratio.value = 14; lim.attack.value = .002; lim.release.value = .12; lim.connect(AC.destination); SG = AC.createGain(); MG = AC.createGain(); SG.gain.value = gainS(); MG.gain.value = gainM(); SG.connect(lim); MG.connect(lim); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, d, type, vol, when, slide) { if (!save.sound) return; const a = ac(); if (!a) return; const t = a.currentTime + (when || 0), o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(SG); o.start(t); o.stop(t + d + 0.05); }
  // relógio das fases com tempo: tique e taque alternados; mais forte nos últimos 10 s
  let CLKN = null;
  function clockTick(hi, sec) {
    if (!save.sound) return; const a = ac(); if (!a) return; const t = a.currentTime + .005, vol = sec <= 3 ? .5 : sec <= 10 ? .36 : .2;
    if (!CLKN) { CLKN = a.createBuffer(1, Math.floor(a.sampleRate * .05), a.sampleRate); const d = CLKN.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (a.sampleRate * .006)); }
    const out = a.createGain(); out.gain.value = vol; out.connect(SG);
    for (const [f, q, g] of hi ? [[2600, 9, 1.6], [5200, 7, .7]] : [[1850, 9, 1.8], [3900, 7, .6]]) { const n = a.createBufferSource(), bp = a.createBiquadFilter(), gn = a.createGain(); n.buffer = CLKN; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; gn.gain.value = g; n.connect(bp); bp.connect(gn); gn.connect(out); n.start(t); }
    const o = a.createOscillator(), og = a.createGain(); o.type = 'triangle'; o.frequency.value = hi ? 1300 : 920; og.gain.setValueAtTime(.35, t); og.gain.exponentialRampToValueAtTime(.0001, t + .035); o.connect(og); og.connect(out); o.start(t); o.stop(t + .04);
  }
  const SC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];

  // ---------- música de fundo (faixas próprias, em arquivo, que repetem sem emenda) ----------
  const MUS_ON = false; // músicas guardadas em arte/ e musgen/: ligar aqui, copiar musica/ pros assets e voltar a linha #vMus nas configurações
  const MUS = { buf: {}, load: {}, cur: null, name: '', hid: false };
  const musName = () => ['game', 'pause', 'win'].includes(screen) ? 'fases' : 'menu';
  function musLoad(n) { if (MUS.load[n]) return; MUS.load[n] = 1; fetch('musica/' + n + '.ogg').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))).then(b => { MUS.buf[n] = b; }).catch(() => { setTimeout(() => { MUS.load[n] = 0; }, 15000); }); }
  function musStop(t) { const c = MUS.cur; MUS.cur = null; MUS.name = ''; if (!c) return; const n = AC.currentTime; c.g.gain.cancelScheduledValues(n); c.g.gain.setTargetAtTime(0, n, t / 4); try { c.s.stop(n + t * 1.5); } catch (e) { } }
  function musTick() {
    if (!MUS_ON) return; if (!AC || AC.state !== 'running') return; if (MUS.hid || volM() <= 0) { if (MUS.cur) musStop(.4); return; }
    const n = musName(); if (MUS.name === n) return; if (!MUS.buf[n]) { musLoad(n); return; }
    if (MUS.cur) musStop(1.4); const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime; s.buffer = MUS.buf[n]; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.6); s.connect(g); g.connect(MG); s.start(t); MUS.cur = { s, g }; MUS.name = n;
  }
  // app fora da tela, anúncio ou compra: silêncio total
  window.lumoHide = h => { if (h) { try { hidePause(); } catch (e) { } } MUS.hid = !!h; if (!AC) return; if (h) AC.suspend(); else AC.resume(); };
  document.addEventListener('visibilitychange', () => window.lumoHide(document.hidden));
  addEventListener('pointerdown', () => { if (!MUS.hid) ac(); });
  if (window.LumoShop || window.LumoNative) setTimeout(() => { if (!document.hidden) ac(); }, 700); // no app a música começa sem precisar tocar
  setInterval(() => { try { musTick(); } catch (e) { } }, 200);
  // clique: "toc" macio de madeira, com o tom variando um tiquinho pra não cansar
  function clickSnd() {
    if (!save.sound) return; const a = ac(); if (!a) return; const t = a.currentTime + .003, k = .97 + Math.random() * .06;
    for (const [f0, f1, d, v, ty] of [[560, 330, .075, .26, 'sine'], [1120, 760, .03, .07, 'sine']]) { const o = a.createOscillator(), g = a.createGain(); o.type = ty; o.frequency.setValueAtTime(f0 * k, t); o.frequency.exponentialRampToValueAtTime(f1 * k, t + d * .6); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(SG); o.start(t); o.stop(t + d + .02); }
  }
  function bell(f, d, vol, when) { tone(f, d, 'sine', vol, when); tone(f * 2.01, d * .6, 'sine', vol * .35, when); tone(f * 3.02, d * .3, 'sine', vol * .12, when); }
  const sfx = { place: () => { tone(420, .09, 'triangle', .14, 0, 640); tone(1260, .04, 'sine', .05, .01); }, remove: () => tone(380, .09, 'triangle', .12, 0, 220), rot: () => { tone(520, .07, 'square', .05, 0, 760); tone(1040, .04, 'sine', .04, .03); }, err: () => tone(130, .16, 'square', .08, 0, 90),
    crystal: n => bell(SC[Math.min(n, 6)], .6, .16), win: () => [0, 2, 4, 5].forEach((k, i) => bell(SC[k] * (i === 3 ? 2 : 1), .7, .14, i * .12)),
    click: clickSnd, star: k => { bell([784, 988, 1319][k], .8, .16); tone([1568, 1976, 2637][k], .12, 'sine', .05, .06); },
    lose: () => { tone(440, .35, 'triangle', .12, 0, 260); tone(330, .45, 'triangle', .1, .22, 165); tone(220, .7, 'sine', .1, .5, 110); }, zap: () => { tone(1400, .28, 'square', .05, 0, 70); tone(90, .3, 'sine', .14, .05, 40); }, whoosh: () => tone(200, .25, 'sine', .06, 0, 900) };
  const buzz = ms => { try { if (save.vibr !== false && navigator.vibrate) navigator.vibrate(ms); } catch (e) { } };

  // ---------- estado ----------
  const cv = $('cv'), mctx = cv.getContext('2d'), off = document.createElement('canvas'), octx = off.getContext('2d'), PX = 32;
  let pendingR = '', quitArm = 0, cur = 0, L = null, M = null, MASK = null, undo = [], hint = null, won = false, winAt = 0, litPrev = {}, sim = null, parts = [], shake = {}, timeT = 0, dpr = 1, W = 0, H = 0, lay = { cs: 40, ox: 0, oy: 0 }, screen = 'title', tipTxt = '', tipUntil = 0, hintUsedLevel = false, pendingHint = false;
  const world = i => Math.floor(i / PER_WORLD), pw = i => skinIdx(), unlocked = () => { let n = 0; while (n < LV.TOTAL && (save.stars[n] || 0) > 0) n++; return Math.min(n, LV.TOTAL - 1); };
  const starsOf = i => save.stars[i] || 0;

  function show(id) { setTimeout(() => { try { tutShow(); } catch (e) { } }, 0); ['sTitle', 'lv', 'sWin', 'sPause', 'sSet', 'sMy', 'sEd', 'sComm', 'sAch', 'sProf', 'sShop', 'sCap'].forEach(s => $(s).classList.toggle('on', s === id)); }
  function toast(msg) { const t = $('toast'); t.classList.toggle('up', screen === 'editor'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2600); }
  let hintsN = 0, goalWarned = false, orbPrev = false, wipeArmed = false, setFrom = 'title', mode = 'main', ED = null, tested = null;
  function applyLang() {
    $('tSub').textContent = T('sub'); $('bShopT').textContent = T('store'); livesUi(); $('bPlay').textContent = starsOf(0) ? T('cont') : T('play'); $('bLevels').textContent = T('levels'); $('bCreate').textContent = T('create'); $('bComm').innerHTML = '<img class="ic" src="img/ui/ic_comunidade.png" alt="">' + T('comm'); try { $('bProf').textContent = T('prof'); $('bShopT').textContent = T('store'); updCoins(); } catch (e) { } $('tMy').textContent = T('mine'); $('bNew').textContent = T('newLevel'); $('bImport').textContent = T('importCode'); $('bDown').textContent = T('dlB'); $('myback').textContent = T('back'); $('edName').placeholder = T('edTitle'); $('bCodePaste').textContent = T('paste'); $('bCodeCancel').textContent = T('cancel'); $('bWinBack').textContent = T('backTo'); $('tLevels').textContent = T('levels'); $('lvback').textContent = T('back');
    $('tUndo').textContent = T('undo'); $('tReset').textContent = T('reset'); $('tHint').textContent = T('hint'); $('tWin').textContent = T('win'); $('bNext').textContent = T('next'); $('bAgain').textContent = T('again');
    $('tPause').textContent = T('pause'); $('bResume').textContent = T('resume'); $('bToLevels').textContent = T('levels'); $('bToTitle').textContent = T('title');
    volUi(); $('bVibr').textContent = save.vibr !== false ? T('vibOn') : T('vibOff'); $('bLang').textContent = T('langBtn'); $('tSet').textContent = T('settings'); $('bSettings').textContent = T('settings'); $('bToSet').textContent = T('settings'); $('setback').textContent = T('back'); $('bPriv').textContent = T('priv'); $('bWipe').textContent = wipeArmed ? T('wipeAsk') : T('wipe'); $('tVer').textContent = T('ver'); $('bTut').textContent = T('replayTut'); document.documentElement.lang = save.lang === 'pt' ? 'pt-BR' : 'en'; updateHud();
  }

  // ---------- fases ----------
  function load(i) { mode = 'main'; startLevel(LV.getLevel(i), i); }
  function startLevel(Lv, i) {
    runClear();
    goalWarned = false;
    { const w = mode === 'main' ? world(i) : 0, ap = $('app'); if (ap) ap.style.background = mode !== 'main' && Lv.ck ? (BLKBG[Lv.ck] < 0 ? 'radial-gradient(120% 80% at 50% 0%,#3a3c55 0%,#14141f 62%)' : 'radial-gradient(120% 80% at 50% 0%,hsl(' + BLKBG[Lv.ck] + ',45%,20%) 0%,hsl(' + BLKBG[Lv.ck] + ',45%,6%) 62%)') : w ? (w === 9 ? 'radial-gradient(120% 80% at 50% 0%,#3a3c55 0%,#14141f 62%)' : 'radial-gradient(120% 80% at 50% 0%,hsl(' + WH[w] + ',45%,20%) 0%,hsl(' + WH[w] + ',45%,6%) 62%)') : ''; }
    cur = i; L = Lv; M = LV.initialM(L); MASK = LV.emptyM(L); for (const f of L.fixed) MASK[f.y][f.x] = 1; for (const r of L.rot) MASK[r.y][r.x] = 2;
    MV.lim = mode === 'main' ? movesFor(Lv, i) : Lv.lm || 0; MV.used = 0; MV.extra = 0; TM.lim = mode === 'main' ? timeFor(Lv, i) : Lv.lt || 0; TM.left = TM.lim * 1000; TM.el = 0; TM.sec = -1; TM.last = performance.now(); quitArm = 0;
    undo = []; hint = null; won = false; litPrev = {}; parts = []; hintsN = mode === 'main' && save.hp && save.hp[i] || 0; hintUsedLevel = hintsN > 0; pendingHint = false; BA = { beams: [], at: 0 }; FX = []; resolve(true); beamPlan(true); layout(); updateHud(); show(null); screen = 'game';
    tutPlan(i);
  }
  // ---------- tutorial com maozinha ----------
  let tut = null, tutTxtNow = '';
  function tutPlan(i) {
    tut = null; if (mode !== 'main') { tutShow(); return; }
    const st = [], mark = [];
    const add = (key, list) => { if (save.tips[key]) return; mark.push(key); st.push(...list); };
    if (i === 0) {
      let c = null; for (let y = 0; y < L.h && !c; y++) for (let x = 0; x < L.w; x++) if (L.cells[y][x] === 'c') { c = { x, y }; break; }
      add('t0', [{ cell: L.src, text: 'tEmit', ok: 1 }, { cell: c, text: 'tCrys', ok: 1 }, ...(() => { for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.cells[y][x] === 'G') return [{ cell: { x, y }, text: 'tGoalC', ok: 1 }]; return []; })(), { el: 'hMir', text: 'tChip', ok: 1 }].concat(L.sol.map(s0 => ({ cell: s0, text: () => (M[s0.y][s0.x] && M[s0.y][s0.x] !== s0.t) ? 'tFlip' : 'tPlace', done: () => M[s0.y][s0.x] === s0.t }))));
    }
    if (i === 1) add('t1', [{ el: 'bUndo', text: 'tUndo', ok: 1 }, { el: 'bReset', text: 'tReset', ok: 1 }]);
    if (i === 2) add('t2', [{ el: 'bHint', text: 'tHintB', ok: 1 }, { el: 'hMir', text: 'tStars', ok: 1 }]);
    if (L.fixed.length) add('tF', [{ cell: L.fixed[0], text: 'tFixedC', ok: 1 }]);
    if (L.rot.length) { const r = L.rotSol[0]; add('tR', [{ cell: r, text: 'tRotC', done: () => M[r.y][r.x] === r.t }]); }
    let orb = null; for (let y = 0; y < L.h && !orb; y++) for (let x = 0; x < L.w; x++) if (L.cells[y][x] === 'o') { orb = { x, y }; break; }
    if (orb) add('tO', [{ cell: orb, text: 'tOrbC', ok: 1 }]);
    const find = chs => { for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (chs.indexOf(L.cells[y][x]) >= 0) return { x, y }; return null; };
    const tr = find('R'), ow = find('><v^'), sp = find('SZ'), bt = find('b'), dr = find('D');
    const gl = i === 0 ? null : find('G'); if (gl) add('tG', [{ cell: gl, text: 'tGoalC', ok: 1 }]);
    const po = find('PQ'), swc = find('T'), xc = find('X');
    if (po) add('tP', [{ cell: po, text: 'tPortC', ok: 1 }]);
    if (swc) add('tI', [{ cell: swc, text: 'tSwC', ok: 1 }]);
    if (xc) add('tX', [{ cell: xc, text: 'tXC', ok: 1 }]);
    if (L.capS) add('tD', [{ el: 'hMir', text: 'tDupC', ok: 1 }]);
    if (tr) add('tT', [{ cell: tr, text: 'tTurnC', ok: 1 }]);
    if (ow) add('tW', [{ cell: ow, text: 'tOneC', ok: 1 }]);
    if (sp) add('tS', [{ cell: sp, text: 'tSplitC', ok: 1 }]);
    if (bt && dr) add('tB', [{ cell: bt, text: 'tBtnC', ok: 1 }, { cell: dr, text: 'tDoorC', ok: 1 }]);
    if (st.length) { tut = { st, i: 0, mark }; }
    tutShow();
  }
  function tutFinish() { if (!tut) return; for (const k of tut.mark) save.tips[k] = 1; persist(); tut = null; tutShow(); }
  function tutCheck() { if (!tut) return; while (tut && tut.st[tut.i] && tut.st[tut.i].done && tut.st[tut.i].done()) { tut.i++; if (tut.i >= tut.st.length) tutFinish(); } tutShow(); }
  function tutPoint(step) {
    if (step.el) { const r = $(step.el).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; }
    const r = cv.getBoundingClientRect(); return { x: r.left + lay.ox + (step.cell.x + .5) * lay.cs, y: r.top + lay.oy + (step.cell.y + .5) * lay.cs, h: lay.cs };
  }
  function tutShow() {
    const hand = $('tutHand'), bub = $('tutB');
    if (!tut || screen !== 'game' || won) { hand.style.display = 'none'; bub.style.display = 'none'; return; }
    const step = tut.st[tut.i], k = typeof step.text === 'function' ? step.text() : step.text, txt = T(k);
    if (txt !== tutTxtNow) { tutTxtNow = txt; $('tutT').textContent = txt; }
    $('tutOk').style.display = step.ok ? '' : 'none'; $('tutOk').textContent = T('ok');
    const p = tutPoint(step), down = p.y > innerHeight - 140, hw = 56;
    hand.style.display = 'block'; hand.classList.toggle('dn', down);
    hand.style.left = (p.x - hw * 5.5 / 14) + 'px';
    if (down) { hand.style.top = (p.y - p.h * .35 - hw * 15 / 14) + 'px'; } else hand.style.top = (p.y + p.h * .15) + 'px';
    bub.style.display = 'block'; const bw = Math.min(300, innerWidth - 24); bub.style.width = bw + 'px'; bub.style.left = Math.max(12, Math.min(innerWidth - bw - 12, p.x - bw / 2)) + 'px';
    const bh = bub.offsetHeight;
    if (down) bub.style.top = Math.max(8, p.y - p.h * .35 - hw * 15 / 14 - bh - 10) + 'px';
    else { let t = p.y + p.h * .15 + hw * 15 / 14 + 8; if (t + bh > innerHeight - 120) t = Math.max(8, p.y - p.h / 2 - bh - 12); bub.style.top = t + 'px'; }
  }
  $('tutOk').onclick = e => { e.stopPropagation(); sfx.click(); if (!tut) return; tut.i++; if (tut.i >= tut.st.length) tutFinish(); else tutCheck(); };
  const placed = (sp) => { let n = 0; for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (M[y][x] && !MASK[y][x] && ((M[y][x] >= 3) === !!sp)) n++; return n; };
  // estrelas que a pessoa ganha se zerar agora: espelhos usados + dicas pedidas (mesma conta da tela de vitória)
  function starsNow() { const p = placed(), st = p <= L.par ? 3 : p <= L.par + 1 ? 2 : 1, hinted = hintUsedLevel || (mode === 'main' && save.hl && save.hl[cur]), cap = hintsN > 1 ? 1 : hinted ? 2 : 3, m = mode === 'main' && MV.lim ? starMoves(L, cur) : null, mv = !m || MV.used <= m[0] ? 3 : MV.used <= m[1] ? 2 : 1; return Math.min(st, cap, mv); }
  let hsLast = 0, hsFase = '';
  function hudStars() {
    const e = $('hStars'), on = mode !== 'test' && L && L.par > 0; e.style.display = on ? '' : 'none'; if (!on) return; const n = starsNow(), k = mode + cur, same = hsFase === k;
    e.querySelectorAll('span').forEach((s, i) => { s.classList.toggle('off', i >= n); s.classList.remove('lose', 'gain'); if (same && n !== hsLast && i >= Math.min(n, hsLast) && i < Math.max(n, hsLast)) { void s.offsetWidth; s.classList.add(n < hsLast ? 'lose' : 'gain'); } }); hsLast = n; hsFase = k;
  }
  function updateHud() {
    if (!L) return; const p = placed(), c = $('hMir'); if (mode === 'main') { $('hLevel').textContent = T('level') + ' ' + (cur + 1); $('hSub').textContent = MV.lim ? movesLeft() + ' ' + T('moves') : T('world') + ' ' + (world(cur) + 1); $('hSub').classList.toggle('low', MV.lim > 0 && movesLeft() <= 3); } else if (mode === 'test') { $('hLevel').textContent = T('testing'); $('hSub').textContent = T('editor'); } else if (mode === 'daily') { $('hLevel').textContent = T('daily'); $('hSub').textContent = today().split('-').reverse().join('/'); } else if (mode === 'online' && ONL) { $('hLevel').textContent = (ONL.meta.name || T('noName')); $('hSub').textContent = T('by') + ' ' + ONL.meta.author; } else { $('hLevel').textContent = (save.custom[cur] && save.custom[cur].n) || T('noName'); $('hSub').textContent = T('byYou'); } const ps = placed(1), cs2 = L.capS || 0; c.textContent = T('mirrors') + ' ' + p + (mode === 'test' ? '' : '/' + L.cap) + (cs2 || ps ? '  ' + T('doubles') + ' ' + ps + (mode === 'test' ? '' : '/' + cs2) : ''); c.classList.toggle('warn', mode !== 'test' && p >= L.cap && ps >= cs2);
    hudStars(); limHud(); $('bUndo').style.opacity = undo.length ? 1 : .4; $('hintAd').style.display = window.LumoAds ? '' : 'none';
  }
  // ---------- o raio anda (não aparece de uma vez) ----------
  const BV = 15; let BA = { beams: [], at: 0 }, CR = {}, FX = [];
  function plen(pts) { const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.abs(pts[k][0] - pts[k - 1][0]) + Math.abs(pts[k][1] - pts[k - 1][1])); return cum; }
  function prefixLen(a, b) { if (!b || a[0][0] !== b[0][0] || a[0][1] !== b[0][1]) return 0; let acc = 0, k = 1; while (k < a.length && k < b.length && a[k][0] === b[k][0] && a[k][1] === b[k][1]) { acc += Math.abs(a[k][0] - a[k - 1][0]) + Math.abs(a[k][1] - a[k - 1][1]); k++; }
    if (k < a.length && k < b.length) { const da = [Math.sign(a[k][0] - a[k - 1][0]), Math.sign(a[k][1] - a[k - 1][1])], db = [Math.sign(b[k][0] - b[k - 1][0]), Math.sign(b[k][1] - b[k - 1][1])]; if (da[0] === db[0] && da[1] === db[1]) acc += Math.min(Math.abs(a[k][0] - a[k - 1][0]) + Math.abs(a[k][1] - a[k - 1][1]), Math.abs(b[k][0] - b[k - 1][0]) + Math.abs(b[k][1] - b[k - 1][1])); } return acc; }
  function distOn(e, p) { const P = e.pts; for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k]; const onX = Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(p[0] - a[0]) < 1e-6 && p[1] >= Math.min(a[1], b[1]) - 1e-6 && p[1] <= Math.max(a[1], b[1]) + 1e-6, onY = Math.abs(a[1] - b[1]) < 1e-6 && Math.abs(p[1] - a[1]) < 1e-6 && p[0] >= Math.min(a[0], b[0]) - 1e-6 && p[0] <= Math.max(a[0], b[0]) + 1e-6; if (onX || onY) return e.cum[k - 1] + Math.abs(p[0] - a[0]) + Math.abs(p[1] - a[1]); } return -1; }
  function shownLen(e, A) { return Math.min(e.tot, e.base + Math.max(0, A - e.delay)); }
  // calcula por onde e quando cada raio cresce (usado nas fases e no editor)
  function growPlan(beams, prev, A0) {
    const out = []; (beams || []).forEach((pts, i) => { const cum = plen(pts), e = { pts, cum, tot: cum[cum.length - 1], base: 0, delay: 0 };
      const pv = prev.find(q => q.pts[0][0] === pts[0][0] && q.pts[0][1] === pts[0][1] && pts.length > 1 && q.pts.length > 1 && Math.sign(q.pts[1][0] - q.pts[0][0]) === Math.sign(pts[1][0] - pts[0][0]) && Math.sign(q.pts[1][1] - q.pts[0][1]) === Math.sign(pts[1][1] - pts[0][1]));
      if (pv) e.base = Math.min(prefixLen(pts, pv.pts), shownLen(pv, A0));
      if (i > 0) { for (let j = 0; j < i; j++) { const d = distOn(out[j], pts[0]); if (d >= 0) { e.delay = out[j].delay + Math.max(0, d - out[j].base); break; } } }
      out.push(e); });
    return out;
  }
  function beamPlan(fresh) {
    const now = performance.now(), out = growPlan(sim.beams, fresh ? [] : BA.beams, (now - BA.at) * BV / 1000);
    BA = { beams: out, at: now }; CR = {};
    for (const k in sim.lit) { const [x, y] = k.split(',').map(Number), c = [x + .5, y + .5]; let best = Infinity; for (const e of out) { const d = distOn(e, c); if (d >= 0) best = Math.min(best, d <= e.base ? 0 : e.delay + d - e.base); } CR[k] = now + (best === Infinity ? 0 : best) * 1000 / BV; }
    let mx = 0; for (const e of out) mx = Math.max(mx, e.delay + e.tot - e.base); return mx * 1000 / BV;
  }
  function clipPts(e, A) { const Ls = shownLen(e, A), P = e.pts, r = [P[0]]; if (Ls <= 0) return r; for (let k = 1; k < P.length; k++) { if (e.cum[k] <= Ls) { r.push(P[k]); continue; } const f = (Ls - e.cum[k - 1]) / ((e.cum[k] - e.cum[k - 1]) || 1); r.push([P[k - 1][0] + (P[k][0] - P[k - 1][0]) * f, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * f]); break; } return r; }
  function resolve(silent) {
    sim = LV.simulate(L, M); const growMs = beamPlan(false);
    if (!silent) { let n = Object.keys(litPrev).length; for (const k in sim.lit) { if (!litPrev[k]) { const [x, y] = k.split(',').map(Number), nn = n++; FX.push({ at: CR[k], f: () => { burst(x + .5, y + .5, 14); sfx.crystal(nn); buzz(12); } }); } } }
    if (!silent && sim.needG && !sim.goal && sim.total && sim.got === sim.total && !sim.hitOrb && !goalWarned) { goalWarned = true; toast(T('goalMiss')); }
    if (!silent && sim.hitOrb && !orbPrev) { toast(T('orbHit')); sfx.err(); buzz(60); }
    orbPrev = sim.hitOrb; litPrev = Object.assign({}, sim.lit);
    tutCheck && tut && setTimeout(tutCheck, 0);
    if (sim.win && !won) { if (tut) tutFinish(); won = true; winAt = performance.now() + growMs; setTimeout(winScreen, 900 + growMs); }
  }

  // ---------- jogo: toques ----------
  function cellAt(px, py) { const x = Math.floor((px - lay.ox) / lay.cs), y = Math.floor((py - lay.oy) / lay.cs); return x >= 0 && y >= 0 && x < L.w && y < L.h ? [x, y] : null; }
  function tap(e) {
    if (screen !== 'game' || !L || won || movesLeft() <= 0) return; ac(); const r = cv.getBoundingClientRect(); const c = cellAt(e.clientX - r.left, e.clientY - r.top); if (!c) return; const [x, y] = c; tipUntil = 0;
    const ch = L.cells[y][x]; if (ch !== ' ' || (x === L.src.x && y === L.src.y)) { bump(x, y); sfx.err(); return; }
    const mk = MASK[y][x], prev = M[y][x];
    if (mk === 1) { bump(x, y); sfx.err(); toast(T('fixedMsg')); return; }
    if (mk === 2) { M[y][x] = 3 - prev; undo.push([x, y, prev]); sfx.rot(); }
    else {
      const capS = mode === 'test' ? 99 : (L.capS || 0), canN = placed() < L.cap || (prev === 1 || prev === 2), canS = capS > 0 && (placed(1) < capS || prev >= 3);
      const order = [0, 1, 2, 3, 4]; let nx = 0;
      for (let k = 1; k <= 4; k++) { const v = order[(prev + k) % 5]; if (v === 0) { nx = 0; break; } if ((v <= 2 && canN) || (v >= 3 && canS)) { nx = v; break; } }
      if (prev === 0 && nx === 0) { bump(x, y); sfx.err(); toast(T('noMore')); return; } M[y][x] = nx; undo.push([x, y, prev]); (nx ? sfx.place : sfx.remove)(); }
    if (hint && M[hint.y][hint.x] === hint.t) hint = null;
    parts.push({ x: x + .5, y: y + .5, vx: 0, vy: 0, life: .35, ring: 1, c: skinPal()[1] }); MV.used++; resolve(false); updateHud(); runSave();
    if (MV.lim && !won && movesLeft() <= 0) setTimeout(outOfMoves, 650);
  }
  function bump(x, y) { shake[x + ',' + y] = performance.now(); buzz(25); }
  function doUndo() { if (!undo.length || won) return; const [x, y, p] = undo.pop(); M[y][x] = p; sfx.click(); resolve(true); updateHud(); runSave(); }
  function doReset() { if (won) return; if (mode === 'main' && begun()) { sfx.click(); askQuit(() => { if (lives() <= 0) { buildLevels(); showNoLives(); } else resetNow(); }, true); return; } sfx.click(); resetNow(); }
  function resetNow() { MV.used = 0; MV.extra = 0; TM.left = TM.lim * 1000; TM.el = 0; if (mode === 'main' && cur >= 30 && placed() >= 1) { if (save.rstL !== cur) { save.rstL = cur; save.rst = 0; } save.rst = (save.rst || 0) + 1; } M = LV.initialM(L); undo = []; hint = null; resolve(true); updateHud(); limHud(); }

  // ---------- vidas e jogadas (dá pra perder) ----------
  Object.assign(TXT.pt, { moves: 'jogadas', outMoves: 'Acabaram as jogadas!', outMovesS: 'Você gastou 1 energia.', plus5: '+5 jogadas (anúncio)', tryAgain: 'Tentar de novo', quit: 'Sair', noLives: 'Sem energia!', nextLife: 'Recarrega em {t}', lifeAd: '+1 energia (anúncio)', lifeLost: '-1 energia', goal: 'Acenda todos os cristais', movesLim: 'Jogadas: {n}', st3: '3 estrelas: até {n} jogadas, sem dica', movesFree: 'Jogadas livres', full: 'Cheio', quitWarn: 'Sair agora gasta 1 energia. Toque de novo para sair.' });
  Object.assign(TXT.en, { moves: 'moves', outMoves: 'Out of moves!', outMovesS: 'You used 1 energy.', plus5: '+5 moves (ad)', tryAgain: 'Try again', quit: 'Quit', noLives: 'Out of energy!', nextLife: 'Recharges in {t}', lifeAd: '+1 energy (ad)', lifeLost: '-1 energy', goal: 'Light up every crystal', movesLim: 'Moves: {n}', st3: '3 stars: up to {n} moves, no hints', movesFree: 'Free moves', full: 'Full', quitWarn: 'Leaving now costs 1 energy. Tap again to leave.' });
  const LIVES = 5, MAXE = 20, REGEN = 20 * 60e3; // recarrega até 5; comprando dá pra ter até 20
  save.lv = save.lv || { n: LIVES, t: Date.now() };
  // relógio confiável: hora do servidor (quando tem internet) + tempo desde que o celular ligou (não dá pra mexer)
  let TOFF = 0, lvSaved = 0; const upt = () => { try { return window.LumoNative && LumoNative.uptime ? +LumoNative.uptime() : null; } catch (e) { return null; } };
  const clockNow = () => Date.now() + TOFF;
  function lives() { const v = save.lv, now = clockNow(), up = upt(); let ch = false;
    if (v.w0 != null && v.u0 != null && up != null && up >= v.u0) { const real = up - v.u0, wall = now - v.w0; if (wall > real + 120000) { v.t += wall - real; ch = true; } }
    if (v.w0 != null && now < v.w0 - 60000) { v.t -= v.w0 - now; ch = true; }
    v.w0 = now; v.u0 = up;
    if (v.n >= LIVES) { v.n = Math.min(MAXE, v.n); v.t = now; } else { const k = Math.floor((now - v.t) / REGEN); if (k > 0) { v.n = Math.min(LIVES, v.n + k); v.t = v.n >= LIVES ? now : v.t + k * REGEN; ch = true; } }
    if (ch || Date.now() - lvSaved > 15000) { lvSaved = Date.now(); persist(); } return v.n; }
  function schedFull() { try { if (!window.LumoNative || !LumoNative.energyFull) return; const n = lives(); LumoNative.energyFull(n >= LIVES ? 0 : (LIVES - n - 1) * REGEN + Math.max(1000, REGEN - (clockNow() - save.lv.t))); } catch (e) { } }
  document.addEventListener('visibilitychange', () => { try { if (document.hidden) schedFull(); else if (window.LumoNative && LumoNative.energyFull) LumoNative.energyFull(0); } catch (e) { } });
  setTimeout(async () => { const t0 = Date.now(), r = await api('time', {}); if (r && r.now) { const d = r.now - (t0 + Date.now()) / 2; if (Math.abs(d) > 60000) { TOFF = d; lives(); livesUi(); } } }, 1500);
  function lifeWait() { const ms = Math.max(0, REGEN - (clockNow() - save.lv.t)), m = Math.floor(ms / 60e3), sx = Math.floor(ms / 1e3) % 60; return m + ':' + String(sx).padStart(2, '0'); }
  function loseLife() { lives(); if (save.lv.n === LIVES) save.lv.t = clockNow(); save.lv.n = Math.max(0, save.lv.n - 1); persist(); toast(T('lifeLost')); livesUi(); }
  function livesUi() { achNow(); const n = lives(), h = '<img src="img/energy.png" alt=""><b>' + Math.min(n, LIVES) + '</b>' + (n > LIVES ? '<sup class="ext">+' + (n - LIVES) + '</sup>' : '') + (n < LIVES ? '<small>' + lifeWait() + '</small>' : '') + '<i class="plus">+</i>'; document.querySelectorAll('.lives').forEach(e => e.innerHTML = h); }
  setInterval(() => { if (screen === 'levels' || screen === 'title' || screen === 'shop' || $('pNoLife').classList.contains('on')) { livesUi(); if ($('pNoLife').classList.contains('on')) { if (lives() > 0) closePop('pNoLife'); else $('nlT').textContent = T('nextLife').replace('{t}', lifeWait()); } } }, 1000);
  // fase em andamento: fica guardada no aparelho. Fechou o app no meio? Ao abrir, volta na mesma fase, pausada, com as mesmas jogadas e tempo.
  const runClear = () => { try { localStorage.removeItem('lumo_run'); } catch (e) { } };
  const inLevel = () => screen === 'game' || screen === 'pause' || ((screen === 'settings' || screen === 'ach' || screen === 'wipe') && setFrom === 'pause');
  function runSave() { if (mode !== 'main' || !L || won || !inLevel() || !begun()) return; try { localStorage.setItem('lumo_run', JSON.stringify({ v: 1, cur, sig: L.cells.map(r => Array.isArray(r) ? r.join('') : r).join('|'), M, undo, used: MV.used, extra: MV.extra, left: TM.left, el: TM.el, hint: hint && !hint.none ? hint : null })); } catch (e) { } }
  function runLoad() {
    let r = null; try { r = JSON.parse(localStorage.getItem('lumo_run') || 'null'); } catch (e) { } if (!r || r.v !== 1) return false;
    try {
      const Lv = LV.getLevel(r.cur); if (Lv.cells.map(x => Array.isArray(x) ? x.join('') : x).join('|') !== r.sig) { runClear(); return false; }
      load(r.cur); tut = null; tutShow(); M = r.M; undo = r.undo || []; hint = r.hint || null; MV.used = r.used; MV.extra = r.extra || 0; TM.left = r.left; TM.el = r.el; resolve(true); updateHud(); runSave(); openPause(); return true;
    } catch (e) { runClear(); toTitle(); return false; }
  }
  // saiu do app (ou tocou o telefone): pausa sozinho. Anúncio e janelas abertas não contam.
  function hidePause() { runSave(); if (screen === 'game' && L && !won && !pendingR && !document.querySelector('.pop.on')) openPause(); }
  setInterval(() => { if (screen === 'game') runSave(); }, 2000);

  // limite de jogadas: só nas fases principais a partir da 6ª
  const MV = { lim: 0, used: 0, extra: 0 };
  function optMoves(Lv) { let opt = Lv.rotSol.length; for (const c of Lv.sol) opt += c.t || 1; return opt; }
  // até quantas jogadas dá 3 e 2 estrelas; passou disso, 1 estrela
  function starMoves(Lv, i) { const o = optMoves(Lv), lim = movesFor(Lv, i), a = Math.min(lim - 2, Math.ceil(o * 1.35) + 3); return [a, Math.max(a + 1, Math.min(lim - 1, Math.ceil(o * 1.6) + 4))]; }
  function movesFor(Lv, i) { if (i < 5) return 0; const opt = optMoves(Lv); return Math.max(8, Math.ceil(opt * 1.8) + 5); }
  // tempo: só algumas fases (a partir do mundo 2, uma a cada 5). O relógio para na pausa, no tutorial e com o app fechado.
  Object.assign(TXT.pt, { outTime: 'Acabou o tempo!', outFree: 'Tente de novo!', plus30: '+30 segundos (anúncio)', timeLim: 'Tempo: {t}', edMv: 'Jogadas', edTm: 'Tempo (s)', edFree: 'livre', edMin: 'mín. {n}', edLow: 'O mínimo pra zerar é {n}.', edUsed: 'Você usou {a} jogadas em {b}s' });
  Object.assign(TXT.en, { outTime: "Time's up!", outFree: 'Try again!', plus30: '+30 seconds (ad)', timeLim: 'Time: {t}', edMv: 'Moves', edTm: 'Time (s)', edFree: 'none', edMin: 'min. {n}', edLow: 'The minimum to beat it is {n}.', edUsed: 'You used {a} moves in {b}s' });
  const TM = { lim: 0, left: 0, el: 0, last: 0, sec: -1, bt: -1 };
  const isTimed = i => i >= 15 && i % 5 === 4;
  function timeFor(Lv, i) { return isTimed(i) ? Math.max(60, Math.ceil((40 + LV.minMoves(Lv) * 6) / 5) * 5) : 0; }
  const fmtT = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const begun = () => (MV.lim > 0 && MV.used > 0) || (TM.lim > 0 && TM.el > 3000);
  function limHud() { const a = [], e = $('hSub'), sec = Math.max(0, Math.ceil(TM.left / 1000)); if (MV.lim) a.push(movesLeft() + ' ' + T('moves')); if (TM.lim) a.push(fmtT(sec)); if (a.length) e.textContent = a.join(' · '); e.classList.toggle('low', (MV.lim > 0 && movesLeft() <= 3) || (TM.lim > 0 && sec <= 10)); $('stage').classList.toggle('blind', TM.lim > 0 && screen === 'pause'); }
  function tick(now) {
    const dt = Math.min(1000, Math.max(0, now - TM.last)); TM.last = now;
    if (screen !== 'game' || !L || won || tut || document.hidden || $('pQuit').classList.contains('on') || $('pLoad').classList.contains('on')) return;
    TM.el += dt; if (!TM.lim) return; TM.left -= dt; const sec = Math.max(0, Math.ceil(TM.left / 1000));
    if (sec !== TM.sec) { TM.sec = sec; limHud(); }
    const bt = Math.ceil(TM.left / (sec <= 3 ? 250 : sec <= 10 ? 500 : 1000)); if (bt !== TM.bt) { TM.bt = bt; if (TM.left > 0) clockTick(bt % 2 === 0, sec); }
    if (TM.left <= 0) failOut('time');
  }
  const movesLeft = () => MV.lim ? MV.lim + MV.extra - MV.used : Infinity;
  function openPop(id) { $(id).classList.add('on'); }
  function closePop(id) { $(id).classList.remove('on'); }
  // botão de anúncio sempre aparece; se o anúncio ainda não carregou, mostra "carregando" e libera sozinho quando ficar pronto
  Object.assign(TXT.pt, { adLoading: 'Carregando anúncio...' }); Object.assign(TXT.en, { adLoading: 'Loading ad...' });
  const adReady = () => { try { const A = window.LumoAds; return !!(A && A.rewardReady && A.rewardReady()); } catch (e) { return false; } };
  function adBtn(id, key) { const b = $(id); clearInterval(b._t); const upd = () => { const ok = adReady(); b.disabled = !ok; b.innerHTML = (ok ? '<span class="adtag">AD</span> ' + T(key) : T('adLoading')); b.style.opacity = ok ? 1 : .6; if (ok) clearInterval(b._t); }; upd(); b._t = setInterval(() => { if (!b.closest('.pop.on')) { clearInterval(b._t); return; } upd(); }, 1000); }
  let failKind = 'moves';
  function outOfMoves() { if (!won && movesLeft() <= 0 && screen === 'game') failOut('moves'); }
  function failOut(kind) {
    runClear(); if (mode === 'main') save.s3 = [];
    const main = mode === 'main'; failKind = kind; if (main) loseLife(); screen = 'out'; $('omT').textContent = T(kind === 'time' ? 'outTime' : 'outMoves'); $('omS').textContent = T(main ? 'outMovesS' : 'outFree'); $('omIc').parentNode.style.display = main ? '' : 'none';
    // +jogadas/+tempo com anúncio só nas fases principais: na comunidade o limite do criador vale igual pra todo mundo
    if (main) { $('omAd').style.display = ''; adBtn('omAd', kind === 'time' ? 'plus30' : 'plus5'); } else { clearInterval($('omAd')._t); $('omAd').style.display = 'none'; }
    $('omRetry').textContent = T('tryAgain'); $('omQuit').textContent = T('quit'); sfx.lose(); buzz([60, 40, 90]); openPop('pOut'); const ic = $('omIc'); ic.classList.remove('drain'); if (main) { void ic.offsetWidth; ic.classList.add('drain'); setTimeout(sfx.zap, 520); }
  }
  $('omAd').onclick = () => { sfx.click(); const A = window.LumoAds; if (A && A.rewardReady && A.rewardReady()) { pendingR = failKind; A.showReward(); } };
  $('omRetry').onclick = () => { sfx.click(); closePop('pOut'); if (mode !== 'main') { startLevel(L, cur); return; } if (lives() <= 0) { buildLevels(); showNoLives(); return; } loadingTo(cur); };
  $('omQuit').onclick = () => { sfx.click(); closePop('pOut'); if (mode !== 'main') { winBack(); return; } buildLevels(); };
  function showNoLives() { $('nlH').textContent = T('noLives'); $('nlT').textContent = T('nextLife').replace('{t}', lifeWait()); const A = window.LumoAds; adBtn('nlAd', 'lifeAd'); $('nlOk').textContent = T('back'); openPop('pNoLife'); }
  $('nlAd').onclick = () => { sfx.click(); const A = window.LumoAds; if (A && A.rewardReady && A.rewardReady()) { pendingR = 'life'; A.showReward(); } };
  $('nlOk').onclick = () => { sfx.click(); closePop('pNoLife'); };
  // janela da fase (antes de jogar) + tela de carregamento
  function levelPop(i) {
    if (lives() <= 0) { showNoLives(); return; }
    const st = starsOf(i), Lv = LV.getLevel(i), lim = movesFor(Lv, i), w = world(i);
    $('lpT').textContent = T('level') + ' ' + (i + 1); $('lpW').textContent = T('world') + ' ' + (w + 1);
    $('lpS').innerHTML = [0, 1, 2].map(k => '<img src="img/star_' + (k < st ? 'on' : 'off') + '.png" alt="">').join('');
    $('lpG').textContent = T('goal'); { const tl = timeFor(Lv, i); $('lpM').innerHTML = (lim ? T('movesLim').replace('{n}', lim) + '<br><img class="clk" src="img/star_on.png" alt=""> ' + T('st3').replace('{n}', starMoves(Lv, i)[0]) : T('movesFree')) + (tl ? '<br><img class="clk" src="img/clock.png" alt=""> ' + T('timeLim').replace('{t}', fmtT(tl)) : ''); } $('lpP').textContent = T('play');
    $('pLevel').style.setProperty('--wc', WNODE[w]); $('lpP').onclick = () => { sfx.click(); closePop('pLevel'); loadingTo(i); }; openPop('pLevel');
  }
  $('lpX').onclick = () => { sfx.click(); closePop('pLevel'); };
  function loadingTo(i) {
    const w = world(i), ov = $('pLoad'); ov.style.setProperty('--wc', WNODE[w]); ov.style.background = w === 0 ? '#0d1130' : w === 9 ? '#202030' : 'hsl(' + WH[w] + ',45%,9%)';
    $('ldT').textContent = T('level') + ' ' + (i + 1); $('ldW').textContent = T('world') + ' ' + (w + 1); ov.classList.remove('out'); openPop('pLoad'); sfx.click();
    setTimeout(() => { load(i); $('stage').classList.remove('intro'); void $('stage').offsetWidth; $('stage').classList.add('intro'); ov.classList.add('out'); setTimeout(() => { closePop('pLoad'); ov.classList.remove('out'); }, 450); }, 1100);
  }
  // ---------- tela de carregamento de verdade (imagens, fonte, fases) ----------
  let bootN = 0; const bootT0 = Date.now(), BOOT_TOTAL = 16;
  function bootStep() { bootN++; const pct = Math.min(100, Math.round(bootN / BOOT_TOTAL * 100)), f = $('btFill'); if (f) { f.style.width = pct + '%'; $('btTxt').textContent = pct + '%'; } if (bootN >= BOOT_TOTAL) setTimeout(() => { const b = $('boot'); if (b && !b.classList.contains('out')) { b.classList.add('out'); setTimeout(() => b.remove(), 500); } }, Math.max(0, 1300 - (Date.now() - bootT0))); }
  try { document.fonts.ready.then(bootStep, bootStep); } catch (e) { bootStep(); }
  ['img/energy.png', 'img/coin.png'].forEach(src => { const im = new Image(); im.onload = im.onerror = bootStep; im.src = src; });
  setTimeout(bootStep, 200); // fases prontas (levels.js já carregou antes deste arquivo)
  setTimeout(() => { while (bootN < BOOT_TOTAL) bootStep(); }, 6000); // nunca trava na abertura
  // ---------- dica (anuncio com recompensa) ----------
  Object.assign(TXT.pt, { hintDel: 'Dica: tire o espelho marcado de vermelho.', hintTurn: 'Dica: vire o espelho marcado, igual ao desenho.' }); Object.assign(TXT.en, { hintDel: 'Hint: remove the mirror marked in red.', hintTurn: 'Hint: turn the marked mirror to match the drawing.' });
  const hintMsg = () => toast(T(hint.rot ? 'hintRot' : hint.fix ? hint.t ? 'hintTurn' : 'hintDel' : 'hintPlace')), HX = Object.assign(new Image(), { src: 'img/ui/ic_apagar.png' });
  function giveHint() {
    if (mode === 'test') { toast(T('noHintTest')); return; }
    if (L.noSol) { toast(T('noHintHard')); return; }
    const sol = LV.solutionM(L); let best = null;
    // 1º: espelho da pessoa no lugar errado (tirar) ou virado errado; 2º: dourado; 3º: o próximo a colocar
    for (let y = 0; y < L.h && !best; y++) for (let x = 0; x < L.w; x++) if (M[y][x] && !MASK[y][x] && M[y][x] !== sol[y][x]) { best = { x, y, t: sol[y][x], fix: true }; if (!sol[y][x]) break; }
    if (!best) for (const r of L.rotSol) if (M[r.y][r.x] !== r.t) { best = { x: r.x, y: r.y, t: r.t, rot: true }; break; }
    if (!best) for (const s of L.sol) if (M[s.y][s.x] !== s.t) { best = { x: s.x, y: s.y, t: s.t }; if (M[s.y][s.x] === 0) break; }
    if (!best) { toast(T('hintNone')); return; } hint = best; hintUsedLevel = true; hintsN++; if (mode === 'main') { save.hl = save.hl || {}; save.hl[cur] = 1; save.hp = save.hp || {}; save.hp[cur] = hintsN; persist(); } hudStars(); hintMsg(); sfx.click();
  }
  function askHint() {
    if (won || screen !== 'game') return; ac(); if (mode === 'test') { toast(T('noHintTest')); return; } if (mode === 'online' && (L.noSol || (ONL && ONL.meta.hardcore))) { toast(T('noHintHard')); sfx.err(); return; }
    if (hint && M[hint.y][hint.x] !== hint.t) { hintMsg(); sfx.click(); return; } // a última dica ainda não foi usada: mostra de novo, de graça
    const A = window.LumoAds; if (A && A.rewardReady && A.rewardReady()) { pendingHint = true; pendingR = 'hint'; A.showReward(); } else giveHint();
  }
  window.RewardDone = ok => { const r = pendingR; pendingR = ''; if (r === 'moves' || r === 'time') { if (ok) { if (r === 'time') TM.left = 30000; else MV.extra += 5; closePop('pOut'); save.lv.n = Math.min(MAXE, save.lv.n + 1); persist(); screen = 'game'; updateHud(); } else toast(T('watch')); return; } if (r === 'life') { if (ok) { lives(); save.lv.n = Math.min(LIVES, save.lv.n + 1); persist(); livesUi(); closePop('pNoLife'); } else toast(T('watch')); return; } if (!pendingHint) return; pendingHint = false; if (ok) giveHint(); else toast(T('watch')); };
  window.AdDone = () => { };

  // ---------- vitoria ----------
  // estrelas com dica: 1 dica = no máximo 2; 2 ou mais = 1
  function winScreen() {
    runClear();
    if (mode === 'test') { testWon(); return; }
    $('bWinBack').style.display = mode === 'main' ? 'none' : ''; $('tWin').textContent = T('win'); $('bNext').textContent = T('next'); $('bAgain').style.display = mode === 'daily' ? 'none' : '';
    const p = placed(), hinted = hintUsedLevel || (mode === 'main' && save.hl && save.hl[cur]), stars = starsNow(); if (mode === 'main' && save.hp) delete save.hp[cur]; let gain = 0; if (mode === 'daily') gain = dailyWin(stars); else if (mode === 'main') { const prev = starsOf(cur); gain = prev ? Math.max(0, (stars - prev) * 10 - hintsN * 4) : Math.max(2, stars * 10 + 5 - hintsN * 4); save.coins += gain; save.stars[cur] = Math.max(starsOf(cur), stars); save.wins++; if (!hinted) save.nh[cur] = 1; } else if (mode === 'online') { save.wins++; onlineWin(); } else if (save.custom[cur]) { const it = save.custom[cur]; it.stars = Math.max(it.stars || 0, stars); if (!it.ok && !hintsN) { it.ok = 1; it.t = Date.now(); toast(T('edNowPost')); } } persist(); sfx.win(); buzz(40);
    const box = $('wStars'); box.innerHTML = ''; for (let k = 0; k < 3; k++) { const s = document.createElement('img'); s.src = 'img/' + (k < stars ? 'star_on' : 'star_off') + '.png'; s.className = k < stars ? 'gold' : 'off'; box.appendChild(s); setTimeout(() => s.classList.add('on'), 300 + k * 380); if (k < stars) setTimeout(() => { sfx.star(k); buzz(18); const sp = document.createElement('i'); sp.className = 'spark'; s.parentNode && s.parentNode.insertBefore(sp, s.nextSibling); sp.style.left = (s.offsetLeft + s.offsetWidth / 2) + 'px'; sp.style.top = (s.offsetTop + s.offsetHeight / 2) + 'px'; setTimeout(() => sp.remove(), 700); }, 300 + k * 380); else setTimeout(() => tone(200, .12, 'triangle', .05), 300 + k * 380); }
    showGain(gain);
    $('bNext').style.display = (mode === 'main' && cur + 1 < LV.TOTAL) || (mode === 'online' && ONL && ONL.rand) ? '' : 'none'; if (mode === 'online' && ONL && ONL.rand) $('bNext').textContent = T('rndNext'); show('sWin'); screen = 'win'; if (mode === 'main' && save.rstL === cur && (save.rst || 0) >= 50) unlock('secreta'); if (mode === 'main') { save.rst = 0; save.rstL = -1; } persist(); achWin(stars); if (mode === 'main' || mode === 'daily') setTimeout(achCheck, 1200);
  }
  function maybeAd(done) {
    const A = window.LumoAds, now = Date.now(); if (save.noAds || !A || !A.isReady || save.wins < 3 || save.wins % 3 !== 0 || now - save.lastAd < 90000 || !A.isReady()) { done(); return; }
    save.lastAd = now; persist(); let fin = false; const go = () => { if (!fin) { fin = true; done(); } }; window.AdDone = go; setTimeout(go, 45000); A.show();
  }
  function next() { maybeAd(() => { const n = Math.min(cur + 1, LV.TOTAL - 1); if (lives() <= 0) { buildLevels(); showNoLives(); return; } loadingTo(n); }); }


  // ---------- minhas fases: cada fase é um item { id, n, code, dr, ok, pub, pubc, st, t } ----------
  // code = última versão que o criador PASSOU. dr = rascunho com mudanças que ele ainda não passou. Só dá pra postar sem rascunho e com ok.
  const MAXC = 60;
  Object.assign(TXT.pt, { edEdit: 'Editar', edPlay: 'Jogar', edTestB: 'Testar', edPost: 'Postar', edResend: 'Reenviar', edMore: 'Mais', edDraft: 'RASCUNHO', edReady: 'PRONTA', edLocked: 'FALTA PASSAR', edChanged: 'MUDOU', edOnline: 'NA COMUNIDADE',
    edDraftS: 'Passe da fase pra poder postar', edLockedS: 'Zere sem dica pra poder postar', edChangedS: 'Reenvie pra atualizar na comunidade', edPlaysS: '{n} jogadas', edEmpty: 'Você ainda não criou nenhuma fase.\nToque em "Nova fase" pra começar!', edShare: 'Compartilhar código', edDup: 'Fazer uma cópia', edDelL: 'Apagar deste aparelho', edDelC: 'Apagar da comunidade', edClose: 'Fechar', edOther: 'Só na comunidade', edCopy: 'cópia',
    edMove: 'Mover', edErase: 'Apagar', edUndo: 'Desfazer', edRedo: 'Refazer', edSet: 'Ajustes', edSetT: 'Ajustes da fase', edSizeW: 'Largura', edSizeH: 'Altura', edLimM: 'Jogadas', edLimT: 'Tempo (s)', edFreeS: 'livre', edClearAll: 'Limpar a fase toda', edColP: 'Cor do piso', edColW: 'Cor da parede', edOk: 'Pronto', edOkMsg: 'Tudo certo! Toque em Testar e passe da fase.', edPassed: 'Fase pronta! Mude algo ou volte pra postar.',
    edWin: 'Você passou!', edWinS: 'A fase foi salva. Usou {a} jogadas em {b}s.', edBackEd: 'Voltar ao editor', edNeedPass: 'Você precisa passar da fase antes de postar.', edNowPost: 'Agora você já pode postar essa fase!', edSaved: 'Rascunho salvo', edNeedB: 'Porta sem botão: ela nunca vai abrir.', edNeedT: 'Barreira sem chave: ela não vai mudar.', edGone: 'Essa fase não está mais na comunidade. Poste de novo.',
    ct_b: 'Básico', ct_m: 'Espelhos', ct_c: 'Caminho', ct_k: 'Mecânica', 'n_#': 'Parede', n_c: 'Cristal', n_o: 'Perigo', n_emit: 'Emissor', n_G: 'Receptor', n_f1: 'Fixo', n_r1: 'Giratório', n_S: 'Duplo', 'n_>': 'Mão única', n_R: 'Girador', n_P: 'Portal azul', n_Q: 'Portal laranja', n_b: 'Botão', n_D: 'Porta', n_T: 'Chave', n_E: 'Barreira verde', n_F: 'Barreira roxa', n_X: 'Cristal duplo',
    'h_#': 'Parede: segura a luz. Arraste o dedo pra desenhar várias.', h_c: 'Cristal: a luz precisa passar por todos eles.', h_o: 'Perigo: se a luz encostar, ela apaga.', h_emit: 'Emissor: de onde sai a luz. Fica na borda; toque de novo pra virar.', h_G: 'Receptor: a luz precisa terminar aqui.', h_f1: 'Espelho fixo: ninguém tira. Toque de novo pra virar.', h_r1: 'Espelho que o jogador pode girar. Toque de novo pra virar.', h_S: 'Espelho duplo: divide a luz em duas.', 'h_>': 'Mão única: a luz só passa nesse sentido. Toque de novo pra girar.', h_R: 'Girador: vira a luz pra direita.', h_P: 'Portal azul: coloque dois.', h_Q: 'Portal laranja: coloque dois.', h_b: 'Botão: a luz nele abre a porta.', h_D: 'Porta: abre com o botão.', h_T: 'Chave: a luz nela troca as barreiras verdes e roxas.', h_E: 'Barreira verde: fecha quando a luz passa na chave.', h_F: 'Barreira roxa: abre quando a luz passa na chave.', h_X: 'Cristal duplo: precisa de luz por dois lados.', h_move: 'Arraste uma peça pra outra casa.', h_erase: 'Toque ou arraste pra apagar peças.' });
  Object.assign(TXT.en, { edEdit: 'Edit', edPlay: 'Play', edTestB: 'Test', edPost: 'Post', edResend: 'Resend', edMore: 'More', edDraft: 'DRAFT', edReady: 'READY', edLocked: 'NOT BEATEN', edChanged: 'CHANGED', edOnline: 'IN COMMUNITY',
    edDraftS: 'Beat the level to post it', edLockedS: 'Beat it without hints to post it', edChangedS: 'Resend to update the community', edPlaysS: '{n} plays', edEmpty: 'You have not made any level yet.\nTap "New level" to start!', edShare: 'Share code', edDup: 'Make a copy', edDelL: 'Delete from this device', edDelC: 'Delete from community', edClose: 'Close', edOther: 'Community only', edCopy: 'copy',
    edMove: 'Move', edErase: 'Erase', edUndo: 'Undo', edRedo: 'Redo', edSet: 'Setup', edSetT: 'Level setup', edSizeW: 'Width', edSizeH: 'Height', edLimM: 'Moves', edLimT: 'Time (s)', edFreeS: 'free', edClearAll: 'Clear the whole level', edColP: 'Floor color', edColW: 'Wall color', edOk: 'Done', edOkMsg: 'All good! Tap Test and beat the level.', edPassed: 'Level ready! Change something or go back to post.',
    edWin: 'You beat it!', edWinS: 'Level saved. You used {a} moves in {b}s.', edBackEd: 'Back to editor', edNeedPass: 'You need to beat the level before posting.', edNowPost: 'You can post this level now!', edSaved: 'Draft saved', edNeedB: 'Door without a button: it will never open.', edNeedT: 'Barrier without a switch: it will not change.', edGone: 'This level is no longer in the community. Post it again.',
    ct_b: 'Basic', ct_m: 'Mirrors', ct_c: 'Path', ct_k: 'Machines', 'n_#': 'Wall', n_c: 'Crystal', n_o: 'Trap', n_emit: 'Emitter', n_G: 'Receiver', n_f1: 'Fixed', n_r1: 'Turning', n_S: 'Double', 'n_>': 'One-way', n_R: 'Turner', n_P: 'Blue portal', n_Q: 'Orange portal', n_b: 'Button', n_D: 'Door', n_T: 'Switch', n_E: 'Green gate', n_F: 'Purple gate', n_X: 'Dbl crystal',
    'h_#': 'Wall: stops the light. Drag your finger to draw many.', h_c: 'Crystal: the light must pass through all of them.', h_o: 'Trap: if the light touches it, it goes out.', h_emit: 'Emitter: where light starts. Goes on the border; tap again to turn.', h_G: 'Receiver: the light must end here.', h_f1: 'Fixed mirror: nobody can remove it. Tap again to flip.', h_r1: 'Mirror the player can turn. Tap again to flip.', h_S: 'Double mirror: splits the light in two.', 'h_>': 'One-way: light only passes this way. Tap again to turn.', h_R: 'Turner: turns the light to the right.', h_P: 'Blue portal: place two.', h_Q: 'Orange portal: place two.', h_b: 'Button: light on it opens the door.', h_D: 'Door: opened by the button.', h_T: 'Switch: swaps green and purple gates.', h_E: 'Green gate: closes when the switch is on.', h_F: 'Purple gate: opens when the switch is on.', h_X: 'Double crystal: needs light from two sides.', h_move: 'Drag a piece to another tile.', h_erase: 'Tap or drag to erase pieces.' });
  Object.assign(TXT.pt, { dlB: 'Baixar as postadas', dlOk: '{n} fases baixadas!', dlOne: '1 fase baixada!', dlAll: 'Todas as que você postou já estão aqui.', dlNone: 'Você ainda não postou nenhuma fase.' });
  Object.assign(TXT.en, { dlB: 'Get my posted', dlOk: '{n} levels downloaded!', dlOne: '1 level downloaded!', dlAll: 'All your posted levels are already here.', dlNone: 'You have not posted any level yet.' });
  const newId = () => 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  function itMig(it) { // fases de versões antigas ganham id fixo (o mesmo em qualquer aparelho) e a marca de "já passou"
    if (!it.id) { let h = 5381; for (const ch of String(it.code)) h = (h * 33 ^ ch.charCodeAt(0)) >>> 0; it.id = 'o' + h.toString(36) + String(it.code).length; it.t = it.t || 0; }
    if (it.pub && !it.pubc) it.pubc = it.code; if (it.ok === undefined) it.ok = it.pub || it.stars >= 3 ? 1 : 0; return it;
  }
  save.custom.forEach(itMig);
  const itBy = id => save.custom.find(c => c.id === id);
  const touch = it => { it.t = Date.now(); persist(); };
  function itState(it) { if (it.dr || !it.code) return 'draft'; if (!it.ok) return 'locked'; if (it.pub) return it.code !== it.pubc ? 'changed' : it.st || 'pending'; return 'ready'; }
  function recode(it, f) { const d = LV.decode(it.code); if (!d.L) return; if (f) f(d.L); it.code = LV.encode(d.L, it.n); }
  function errMsg(e) { return T(e === 'format' ? 'errFormat' : e === 'size' ? 'errSize' : e === 'unsolvable' ? 'errUnsolvable' : e === 'solved' ? 'errSolved' : 'errOther'); }
  const nel = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const icBtn = (cls, ic, txt, fn) => { const b = nel('button', cls), i = nel('img'); i.src = 'img/ui/ic_' + ic + '.png'; i.alt = ''; b.append(i); if (txt) b.append(nel('span', '', txt)); b.onclick = () => { sfx.click(); fn(b); }; return b; };
  function itThumb(it) { const c = nel('canvas', 'thumb'); c.width = c.height = 168; try { const Lt = it.dr ? edFromDr(it.dr) : LV.decode(it.code).L; if (Lt) drawThumb(c, Lt.g ? edL(Lt) : Lt); } catch (e) { } return c; }
  const TAGC = { draft: 'dr', locked: 'dr', changed: 'pending', ready: 'ready', ok: 'ok', pending: 'pending', rejected: 'rejected' }, TAGT = { draft: 'edDraft', locked: 'edLocked', changed: 'edChanged', ready: 'edReady', ok: 'edOnline', pending: 'stPend', rejected: 'stRej' };
  function openMy() {
    const box = $('myList'); box.innerHTML = ''; mode = 'main';
    if (!save.custom.length) { const e = nel('div', 'emp', T('edEmpty')); e.style.whiteSpace = 'pre-line'; box.appendChild(e); }
    save.custom.map((it, i) => [it, i]).sort((a, b) => (b[0].t || 0) - (a[0].t || 0) || b[1] - a[1]).forEach(([it]) => {
      const st = itState(it), row = nel('div', 'mi my'), nm = nel('div', 'nm'), top = nel('div', 'mytop'); nm.append(nel('span', '', it.n || T('noName')), nel('span', 'tag st ' + TAGC[st], T(TAGT[st])));
      nm.append(nel('small', '', st === 'draft' ? T('edDraftS') : st === 'locked' ? T('edLockedS') : st === 'changed' ? T('edChangedS') : it.pub && it.pl !== undefined ? T('edPlaysS').replace('{n}', it.pl) : '\u2605'.repeat(it.stars || 0) + '\u2606'.repeat(3 - (it.stars || 0))));
      const more = icBtn('g', 'pontos', '', () => itMenu(it)); more.setAttribute('aria-label', T('edMore')); top.append(itThumb(it), nm, more); const bar = nel('div', 'mybar');
      bar.append(icBtn('g', 'editar', T('edEdit'), () => edOpen(it.id)));
      if (st === 'draft') bar.append(icBtn('', 'jogar', T('edTestB'), () => { edOpen(it.id); edTest(); })); else bar.append(icBtn(st === 'locked' ? '' : 'g', 'jogar', T('edPlay'), () => { const d = LV.decode(it.code); if (!d.L) return; mode = 'custom'; startLevel(d.L, save.custom.indexOf(it)); }));
      if (st === 'ready' || st === 'changed') bar.append(icBtn('v', 'enviar', T(st === 'ready' ? 'edPost' : 'edResend'), () => openPub(it.id)));
      row.append(top, bar); box.appendChild(row);
    });
    screen = 'my'; show('sMy'); applyLangLite(); myPubLoad();
  }
  // janela de aviso antes de apagar qualquer coisa
  Object.assign(TXT.pt, { akClrT: 'Limpar a fase toda?', akClrS: 'Todas as peças vão sair do mapa. Dá pra recuperar no botão Desfazer.', akClrY: 'Limpar tudo', akLocT: 'Apagar esta fase?', akLocS: '"{n}" vai sumir deste aparelho. Não dá pra desfazer.', akLocC: '"{n}" vai sumir deste aparelho, mas continua na comunidade.', akComT: 'Tirar da comunidade?', akComS: '"{n}" sai do ar e perde o placar. Não dá pra desfazer.', akY: 'Apagar', akNo: 'Cancelar', edClr: 'Fase limpa! Se foi sem querer, toque em Desfazer.' });
  Object.assign(TXT.en, { akClrT: 'Clear the whole level?', akClrS: 'Every piece will be removed. You can get them back with Undo.', akClrY: 'Clear all', akLocT: 'Delete this level?', akLocS: '"{n}" will be removed from this device. This cannot be undone.', akLocC: '"{n}" will be removed from this device but stays in the community.', akComT: 'Remove from community?', akComS: '"{n}" goes offline and loses its score. This cannot be undone.', akY: 'Delete', akNo: 'Cancel', edClr: 'Level cleared! If it was a mistake, tap Undo.' });
  function askDel(t, s, y, fn) { $('akT').textContent = T(t); $('akS').textContent = s; $('akY').textContent = T(y); $('akN').textContent = T('akNo'); $('akY').disabled = false; $('akY').onclick = () => { sfx.click(); fn($('akY')); }; openPop('pAsk'); }
  $('akN').onclick = () => { sfx.click(); closePop('pAsk'); };
  // menu "mais" de uma fase
  function itMenu(it) {
    const box = $('miB'), add = (cls, txt, fn) => { const b = nel('button', 'big ' + cls, txt); b.onclick = () => { sfx.click(); fn(b); }; box.append(b); return b; }; box.replaceChildren(); $('miT').textContent = it.n || T('noName');
    if (it.code && !it.dr) add('alt', T('edShare'), () => { closePop('pMy'); shareCode(it.code); });
    if (!it.srv) add('alt', T('edDup'), () => { if (save.custom.length >= MAXC) { toast(T('limit')); return; } const c = JSON.parse(JSON.stringify(it)); for (const k of ['pub', 'pubc', 'st', 'pl', 'hc']) delete c[k]; c.id = newId(); c.n = ((it.n || T('noName')).slice(0, 13) + ' ' + T('edCopy')).slice(0, 20); c.stars = 0; if (c.code) recode(c); save.custom.push(c); touch(c); closePop('pMy'); openMy(); });
    if (it.pub) add('danger', T('edDelC'), () => askDel('akComT', T('akComS').replace('{n}', it.n || T('noName')), 'akY', async b => { b.disabled = true; const d = await api('delete', { id: it.pub }); b.disabled = false; if (d && (d.ok || d.err === 'notfound')) { const c = itBy(it.id); if (c) { for (const k of ['pub', 'pubc', 'st', 'pl', 'hc']) delete c[k]; touch(c); } closePop('pAsk'); closePop('pMy'); toast(T('deleted')); openMy(); } else toast(T('offline')); }));
    if (!it.srv) add('danger', T('edDelL'), () => askDel('akLocT', T(it.pub ? 'akLocC' : 'akLocS').replace('{n}', it.n || T('noName')), 'akY', () => { save.ckDel = (save.ckDel || []).concat([it.id, it.code]).filter(Boolean).slice(-160); save.custom = save.custom.filter(c => c.id !== it.id); persist(); closePop('pAsk'); closePop('pMy'); openMy(); }));
    add('alt', T('edClose'), () => closePop('pMy')); openPop('pMy');
  }
  // guarda neste aparelho uma fase minha que está na comunidade
  async function srvGet(s) {
    const q = await api('mycode', { id: s.id }); if (!q || !q.level || !LV.decode(q.level.code).L) return null;
    let it = save.custom.find(c => c.pub === s.id); if (!it) { it = { id: newId(), n: q.level.name, code: q.level.code, stars: 0, ok: 1, pub: s.id, pubc: q.level.code, st: s.status, pl: s.plays, hc: s.hardcore ? 1 : 0 }; save.custom.push(it); touch(it); } return it;
  }
  // botão "Baixar minhas fases": pega de uma vez todas as que postei e não estão aqui
  async function srvAll(b) {
    if (b.disabled) return; b.disabled = true; let n = 0, bad = 0, cheio = 0, r = null;
    try { r = await api('mine'); if (r && r.levels) for (const s of r.levels) { if (save.custom.some(c => c.pub === s.id)) continue; if (save.custom.length >= MAXC) { cheio = 1; break; } if (await srvGet(s)) n++; else bad++; } } finally { b.disabled = false; }
    toast(!r || !r.levels || (bad && !n) ? T('offline') : cheio ? T('limit') : n ? T(n === 1 ? 'dlOne' : 'dlOk').replace('{n}', n) : T(r.levels.length ? 'dlAll' : 'dlNone')); if (n && screen === 'my') openMy();
  }
  // traz do servidor a situação de cada fase postada, e mostra as que só existem na comunidade (celular novo)
  async function myPubLoad() {
    const r = await api('mine'); if (!r || !r.levels) return; const by = new Map(r.levels.map(l => [l.id, l])); let ch = false;
    for (const it of save.custom) { if (!it.pub) continue; const s = by.get(it.pub); if (!s) { for (const k of ['pub', 'pubc', 'st', 'pl', 'hc']) delete it[k]; ch = true; } else { if (it.st !== s.status || it.pl !== s.plays) { it.st = s.status; it.pl = s.plays; ch = true; } it.hc = s.hardcore ? 1 : 0; by.delete(it.pub); } }
    if (ch) persist(); if (screen !== 'my' || document.querySelector('.pop.on')) return; if (ch) { openMy(); return; }
    const box = $('myList'); box.querySelectorAll('.srv').forEach(e => e.remove()); if (!by.size) return; if (!save.custom.length) box.innerHTML = '';
    box.append(nel('div', 'emp mph srv', T('edOther')));
    for (const s of by.values()) {
      const row = nel('div', 'mi my srv'), top = nel('div', 'mytop'), nm = nel('div', 'nm'), th = nel('canvas', 'thumb'), bar = nel('div', 'mybar'); th.width = th.height = 168; try { const d = LV.decode(s.thumb, { puzzle: true }); if (d.L) drawThumb(th, d.L); } catch (e) { }
      nm.append(nel('span', '', s.name), nel('span', 'tag st ' + s.status, T(TAGT[s.status] || 'stPend')), nel('small', '', T('edPlaysS').replace('{n}', s.plays))); top.append(th, nm, icBtn('g', 'pontos', '', () => itMenu({ srv: 1, id: '', n: s.name, pub: s.id })));
      bar.append(icBtn('g', 'editar', T('edEdit'), async b => {
        if (save.custom.length >= MAXC) { toast(T('limit')); return; } b.disabled = true; const it = await srvGet(s); b.disabled = false; if (!it) { toast(T('offline')); return; } edOpen(it.id);
      })); row.append(top, bar); box.append(row);
    }
  }
  function applyLangLite() { $('tMy').textContent = T('mine'); }
  function shareCode(code) {
    const text = T('shareMsg') + '\n' + code;
    try { if (window.LumoNative && window.LumoNative.share) { window.LumoNative.share(text); return; } } catch (e) { }
    try { if (navigator.share) { navigator.share({ text }).catch(() => { }); return; } } catch (e) { }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(code).then(() => toast(T('copied')), () => showCode('show', code)); return; } } catch (e) { }
    showCode('show', code);
  }
  let codeMode = 'show';
  function showCode(m, code) {
    codeMode = m; $('tCode').textContent = m === 'show' ? T('codeTitle') : T('impTitle'); $('codeTxt').value = code || ''; $('codeTxt').readOnly = m === 'show';
    $('bCodePaste').style.display = m === 'show' ? 'none' : ''; $('bCodeOk').textContent = m === 'show' ? 'OK' : T('doImport'); $('bCodeCancel').style.display = m === 'show' ? 'none' : '';
    $('sCode').classList.add('on'); prevScreen = screen; screen = 'code'; if (m === 'show') setTimeout(() => { const t = $('codeTxt'); t.focus(); t.select(); }, 50);
  }
  let prevScreen = 'my';
  function closeCode() { $('sCode').classList.remove('on'); screen = prevScreen === 'code' ? 'my' : prevScreen; }
  function doImportCode() {
    const r = LV.decode($('codeTxt').value); if (r.err) { toast(errMsg(r.err)); return; }
    const code = LV.encode(r.L, r.name); if (save.custom.some(c => c.code === code)) { toast(T('dup')); return; } if (save.custom.length >= MAXC) { toast(T('limit')); return; }
    const it = { id: newId(), n: r.name || T('noName'), code, stars: 0, ok: 0 }; save.custom.push(it); touch(it); closeCode(); openMy(); toast(T('imported')); // veio de fora: só posta depois de zerar sem dica
  }
  $('bCreate').onclick = () => { ac(); sfx.click(); openMy(); };
  $('myback').onclick = () => { sfx.click(); toTitle(); };
  $('bNew').onclick = () => { sfx.click(); if (save.custom.length >= MAXC) { toast(T('limit')); return; } edOpen(null); };
  $('bDown').onclick = () => { sfx.click(); srvAll($('bDown')); };
  $('bImport').onclick = () => { sfx.click(); showCode('import', ''); };
  $('bCodeOk').onclick = () => { sfx.click(); if (codeMode === 'show') closeCode(); else doImportCode(); };
  $('bCodeCancel').onclick = () => { sfx.click(); closeCode(); };
  $('bCodePaste').onclick = () => { sfx.click(); try { if (window.LumoNative && window.LumoNative.paste) { $('codeTxt').value = window.LumoNative.paste() || ''; return; } } catch (e) { } try { navigator.clipboard.readText().then(t => { $('codeTxt').value = t; }, () => { }); } catch (e) { } };

  // ---------- editor de fases ----------
  const CATS = { b: ['#', 'c', 'o', 'emit', 'G'], m: ['f1', 'r1', 'S'], c: ['>', 'R', 'P', 'Q'], k: ['b', 'D', 'T', 'E', 'F', 'X'] };
  const TIMG = { '#': 'wall', o: 'orb', c: 'crystal_on', f1: 'mirror_fixed', r1: 'mirror_rot', emit: 'emitter' }, SPC = '><v^SZbDRPQTEFXG', DRAG = ['#', 'o', 'c', 'erase'];
  const ICON = {};
  function iconFor(ch) { if (ICON[ch]) return ICON[ch]; const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.scale(32, 32); const sv = sim; sim = null; ICONING = true; special(g, ch, 0); ICONING = false; sim = sv; const u = c.toDataURL(); if (artOk) ICON[ch] = u; return u; }
  // rascunho em texto curtinho: 1/2 = espelho fixo, 3/4 = giratório
  const G2 = { f1: '1', f2: '2', r1: '3', r2: '4', '': ' ' }, G1 = { 1: 'f1', 2: 'f2', 3: 'r1', 4: 'r2', ' ': '' };
  const edDr = e => ({ w: e.w, h: e.h, s: [e.src.x, e.src.y, e.src.d], g: e.g.map(r => r.map(v => v in G2 ? G2[v] : v).join('')).join('|'), k: e.ck || 0, j: e.cj || 0, m: e.lm || 0, t: e.lt || 0 });
  const edFromDr = d => ({ w: d.w, h: d.h, src: { x: d.s[0], y: d.s[1], d: d.s[2] }, g: d.g.split('|').map(r => [...r].map(c => c in G1 ? G1[c] : c)), ck: d.k, cj: d.j, lm: d.m, lt: d.t });
  function edFromL(Lv) { const g = Lv.cells.map(r => [...r].map(c => c === ' ' ? '' : c)); for (const f of Lv.fixed) g[f.y][f.x] = 'f' + f.t; for (const r of Lv.rot) g[r.y][r.x] = 'r' + r.t; return { w: Lv.w, h: Lv.h, src: { ...Lv.src }, g, ck: Lv.ck, cj: Lv.cj, lm: Lv.lm, lt: Lv.lt }; }
  function edL(e) { const cells = [], fixed = [], rot = []; for (let y = 0; y < e.h; y++) { let row = ''; for (let x = 0; x < e.w; x++) { const v = e.g[y][x]; if (v && v.length === 1) row += v; else { row += ' '; if (v) (v[0] === 'f' ? fixed : rot).push({ x, y, t: +v[1] }); } } cells.push(row); } return { w: e.w, h: e.h, src: { ...e.src }, cells, fixed, rot, rotSol: [], sol: [], cap: 99, par: 0, index: -1, lm: e.lm || 0, lt: e.lt || 0, ck: e.ck || 0, cj: e.cj || 0 }; }
  const cosm = s => { const d = JSON.parse(s); d.k = d.j = 0; return JSON.stringify(d); };
  function edOpen(id) {
    const it = id && itBy(id); let e;
    if (it && it.dr) e = edFromDr(it.dr); else if (it) { const d = LV.decode(it.code); if (!d.L) { toast(T('errOther')); return; } e = edFromL(d.L); }
    else { e = { w: 6, h: 7, src: { x: 0, y: 3, d: 0 }, g: Array.from({ length: 7 }, () => new Array(6).fill('')), ck: 0, cj: 0, lm: 0, lt: 0 }; }
    ED = Object.assign(e, { id: it ? it.id : null, name: it ? (it.n === T('noName') ? '' : it.n || '') : '', tool: '#', cat: 'b', base: null, tip: 'h_#' }); if (it && it.code) { const d = LV.decode(it.code); if (d.L) ED.base = JSON.stringify(edDr(edFromL(d.L))); }
    ED.hist = [JSON.stringify(edDr(ED))]; ED.hi = 0; openEditor();
  }
  function openEditor() { screen = 'editor'; EB = null; show('sEd'); $('edName').value = ED.name; edTray(); edRender(); }
  // guarda sozinho a cada mudança: fechar o jogo ou voltar não perde nada
  function edSave() {
    const s = JSON.stringify(edDr(ED)); let it = ED.id && itBy(ED.id);
    if (!it) { it = { id: ED.id || newId(), n: '', stars: 0, ok: 0 }; ED.id = it.id; save.custom.push(it); }
    it.n = ED.name || T('noName');
    if (it.code && ED.base) { if (s === ED.base) delete it.dr; else if (cosm(s) === cosm(ED.base)) { recode(it, l => { l.ck = ED.ck; l.cj = ED.cj; }); ED.base = s; delete it.dr; if (ED.ck || ED.cj) unlock('decorador'); } else it.dr = JSON.parse(s); recode(it); } else it.dr = JSON.parse(s);
    touch(it);
  }
  function edPush() { const s = JSON.stringify(edDr(ED)); if (s === ED.hist[ED.hi]) return false; ED.hist = ED.hist.slice(0, ED.hi + 1).concat(s).slice(-100); ED.hi = ED.hist.length - 1; edSave(); return true; }
  function edGo(k) { const n = ED.hi + k; if (n < 0 || n >= ED.hist.length) return; ED.hi = n; Object.assign(ED, edFromDr(JSON.parse(ED.hist[n]))); ED.tip = ''; edSave(); edRender(); if ($('pEdSet').classList.contains('on')) edSetUi(); }
  // o que falta pra fase funcionar (mostrado o tempo todo embaixo do nome)
  function edCheck() {
    const l = edL(ED), f = l.cells.join(''), n = c => f.split(c).length - 1; if (!n('c') && !n('X')) return { m: 'needCrystal' }; if (!n('G')) return { m: 'needGoal' }; for (const c of 'PQ') if (n(c) !== 0 && n(c) !== 2) return { m: 'portalPair' };
    if (LV.simulate(l, LV.initialM(l)).win) return { m: 'alreadySolved' }; if (n('D') && !n('b')) return { ok: 1, m: 'edNeedB', w: 1 }; if ((n('E') || n('F')) && !n('T')) return { ok: 1, m: 'edNeedT', w: 1 };
    const it = ED.id && itBy(ED.id); return { ok: 1, m: it && it.code && !it.dr && it.ok ? 'edPassed' : 'edOkMsg' };
  }
  function edTray() {
    $('edCats').replaceChildren(...Object.keys(CATS).map(k => { const b = nel('button', 'pill' + (ED.cat === k ? ' on' : ''), T('ct_' + k)); b.onclick = () => { sfx.click(); ED.cat = k; edPick(CATS[k][0]); }; return b; }));
    $('edTools').replaceChildren(...CATS[ED.cat].map(k => { const b = nel('button', 'tl' + (ED.tool === k ? ' on' : '')), i = nel('img'); i.src = TIMG[k] ? 'img/' + TIMG[k] + '.png' : iconFor(k); i.alt = ''; b.append(i, nel('span', '', T('n_' + k))); b.onclick = () => { sfx.click(); edPick(k); }; return b; }));
    const act = (k, ic, t, fn, on) => { const b = icBtn('tl' + (on ? ' on' : ''), ic, T(t), fn); b.id = 'ea_' + k; return b; };
    $('edActs').replaceChildren(act('move', 'mover', 'edMove', () => edPick('move'), ED.tool === 'move'), act('erase', 'apagar', 'edErase', () => edPick('erase'), ED.tool === 'erase'), act('undo', 'desfazer', 'edUndo', () => edGo(-1)), act('redo', 'refazer', 'edRedo', () => edGo(1)), act('set', 'ajustes', 'edSet', () => { edSetUi(); openPop('pEdSet'); }));
    $('edTestT').textContent = T('edTestB'); edTip();
  }
  function edPick(k) { ED.tool = k; ED.tip = 'h_' + k; edTray(); edRender(); }
  function edTip() { const c = edCheck(), e = $('edTip'), tip = ED.tip; e.textContent = T(tip || c.m); e.className = tip ? '' : c.ok ? (c.w ? 'w' : 'ok') : 'w'; $('bEdTest').classList.toggle('dim', !c.ok); if ($('ea_undo')) { $('ea_undo').style.opacity = ED.hi > 0 ? 1 : .4; $('ea_redo').style.opacity = ED.hi < ED.hist.length - 1 ? 1 : .4; } }
  let edCs = 30, edDrag = null;
  function edRender() {
    if (!ED) return; const cv2 = $('edCv'), box = $('edBox'), bw = box.clientWidth - 8, bh = box.clientHeight - 8; if (bw < 40 || bh < 40) return;
    const cs = edCs = Math.max(16, Math.min(66, Math.floor(Math.min(bw / ED.w, bh / ED.h)))), k = Math.min(3, (devicePixelRatio || 1) * (window.LUMO_ZOOM || 1)), W2 = cs * ED.w, H2 = cs * ED.h, l = edL(ED);
    cv2.width = Math.round(W2 * k); cv2.height = Math.round(H2 * k); cv2.style.width = W2 + 'px'; cv2.style.height = H2 + 'px'; const g = cv2.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false; g.fillStyle = '#0a0e1f'; g.fillRect(0, 0, W2, H2);
    // cores escolhidas ainda carregando: desenha de novo quando chegarem
    const w8 = [['piso', ED.ck], ['parede', ED.cj]].filter(q => q[1] && !blk(q[0], q[1])).map(q => BLK[q[0] + '_' + q[1]]).filter(Boolean); if (w8.length) Promise.all(w8.map(im => im.decode().catch(() => 0))).then(() => { if (screen === 'editor') setTimeout(edRender, 30); });
    drawBoard(g, l, cs, 0, 0, .95);
    // o tabuleiro fica guardado; a luz é desenhada por cima a cada quadro, crescendo igual nas fases
    if (!edBase) edBase = document.createElement('canvas'); edBase.width = cv2.width; edBase.height = cv2.height; edBase.getContext('2d').drawImage(cv2, 0, 0);
    let bm = []; try { bm = LV.simulate(l, LV.initialM(l)).beams || []; } catch (e) { }
    const now = performance.now(); EB = { beams: growPlan(bm, EB ? EB.beams : [], EB ? (now - EB.at) * BV / 1000 : 0), at: now, k: k, l }; edDraw(now);
    edTip();
  }
  let edBase = null, edOff = null, EB = null;
  function edDraw(now) {
    if (!ED || !EB || !edBase) return; const cv2 = $('edCv'), g = cv2.getContext('2d'), cs = edCs, l = EB.l, A = (now - EB.at) * BV / 1000, pal = skinPal();
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(edBase, 0, 0);
    if (!edOff) edOff = document.createElement('canvas'); if (edOff.width !== l.w * PX || edOff.height !== l.h * PX) { edOff.width = l.w * PX; edOff.height = l.h * PX; }
    const o = edOff.getContext('2d'); o.setTransform(PX, 0, 0, PX, 0, 0); o.clearRect(0, 0, l.w, l.h); for (const be of EB.beams) { const pts = clipPts(be, A); if (pts.length > 1) beamPx(o, pts, shownLen(be, A) < be.tot, now, pal, 0); }
    g.globalCompositeOperation = 'lighter'; g.drawImage(edOff, 0, 0, cv2.width, cv2.height); g.globalCompositeOperation = 'source-over'; g.setTransform(EB.k, 0, 0, EB.k, 0, 0);
    if (artOk) { g.save(); g.scale(cs, cs); for (const f of l.fixed) { g.save(); g.translate(f.x, f.y); mirrorSprite(g, f.t, 1, .62); g.restore(); } for (const q of l.rot) { g.save(); g.translate(q.x, q.y); mirrorSprite(g, q.t, 2, .62); g.restore(); } spr(g, TINT.emitter[skinIdx()] || IMG.emitter, l.src.x + .5, l.src.y + .5, 1, l.src.d * Math.PI / 2); g.restore(); }
    if (edDrag && edDrag.mv) { const [x, y] = edDrag.at; g.strokeStyle = '#ffd84a'; g.lineWidth = 3; g.strokeRect(x * cs + 1.5, y * cs + 1.5, cs - 3, cs - 3); g.strokeStyle = 'rgba(255,255,255,.7)'; g.setLineDash([4, 4]); g.strokeRect(edDrag.from[0] * cs + 1.5, edDrag.from[1] * cs + 1.5, cs - 3, cs - 3); g.setLineDash([]); }
  }
  function srcOpts(x, y) { const o = []; if (x === 0) o.push(0); if (y === 0) o.push(1); if (x === ED.w - 1) o.push(2); if (y === ED.h - 1) o.push(3); return o; }
  function edEmit(x, y) { const o = srcOpts(x, y); if (!o.length) { toast(T('borderOnly')); sfx.err(); return; } const me = x === ED.src.x && y === ED.src.y; ED.src = { x, y, d: me ? o[(o.indexOf(ED.src.d) + 1) % o.length] : o.includes(ED.src.d) ? ED.src.d : o[0] }; ED.g[y][x] = ''; }
  const CYC = { f1: 'f2', f2: 'f1', r1: 'r2', r2: 'r1', '>': 'v', v: '<', '<': '^', '^': '>', S: 'Z', Z: 'S' }, FAM = v => !v ? '' : v[0] === 'f' && v.length > 1 ? 'f1' : v[0] === 'r' && v.length > 1 ? 'r1' : '><v^'.includes(v) ? '>' : v === 'Z' ? 'S' : v;
  function edTap(x, y) {
    const t = ED.tool, old = ED.g[y][x]; if (t === 'emit') { edEmit(x, y); return; } if (x === ED.src.x && y === ED.src.y) { sfx.err(); return; }
    if (t === 'erase') { ED.g[y][x] = ''; return; }
    if (FAM(old) === t) { ED.g[y][x] = CYC[old] || ''; return; } // mesma peça: vira; se não vira, tira
    if (t === 'G') for (const r of ED.g) for (let i = 0; i < r.length; i++) if (r[i] === 'G') r[i] = ''; // só existe um receptor
    if ((t === 'P' || t === 'Q') && ED.g.flat().filter(v => v === t).length >= 2) { toast(T('h_' + t)); sfx.err(); return; }
    ED.g[y][x] = t;
  }
  { const cv2 = $('edCv'), at = ev => { const r = cv2.getBoundingClientRect(), x = Math.floor((ev.clientX - r.left) / edCs), y = Math.floor((ev.clientY - r.top) / edCs); return [Math.max(0, Math.min(ED.w - 1, x)), Math.max(0, Math.min(ED.h - 1, y))]; };
    const paint = (x, y) => { if (x === ED.src.x && y === ED.src.y) return; const v = edDrag.er ? '' : ED.tool; if (ED.g[y][x] !== v) { ED.g[y][x] = v; ED.tip = ''; } };
    cv2.addEventListener('pointerdown', ev => {
      if (screen !== 'editor' || edDrag) return; ev.preventDefault(); try { document.activeElement.blur(); cv2.setPointerCapture(ev.pointerId); } catch (e) { } const [x, y] = at(ev), src = x === ED.src.x && y === ED.src.y; ED.tip = '';
      if (ED.tool === 'move') { if (!src && !ED.g[y][x]) return; edDrag = { id: ev.pointerId, mv: 1, src, from: [x, y], at: [x, y] }; sfx.click(); edRender(); return; }
      if (DRAG.includes(ED.tool)) { edDrag = { id: ev.pointerId, er: ED.tool === 'erase' || ED.g[y][x] === ED.tool, at: [x, y] }; if (src) sfx.err(); else { sfx.place && sfx.place(); paint(x, y); } edRender(); return; }
      edDrag = { id: ev.pointerId, tap: 1 }; sfx.place && sfx.place(); edTap(x, y); edRender();
    });
    cv2.addEventListener('pointermove', ev => { if (!edDrag || edDrag.id !== ev.pointerId || edDrag.tap) return; const [x, y] = at(ev), [px, py] = edDrag.at; if (x === px && y === py) return; edDrag.at = [x, y]; if (!edDrag.mv) { const n = Math.max(Math.abs(x - px), Math.abs(y - py)); for (let i = 1; i <= n; i++) paint(Math.round(px + (x - px) * i / n), Math.round(py + (y - py) * i / n)); } edRender(); });
    const up = ev => {
      if (!edDrag || edDrag.id !== ev.pointerId) return; const d = edDrag; edDrag = null; if (!ED) return;
      if (d.mv && ev.type === 'pointerup') { const [x, y] = d.at, [a, b] = d.from; if (x !== a || y !== b) { if (d.src) { if (srcOpts(x, y).length) edEmit(x, y); else { toast(T('borderOnly')); sfx.err(); } } else if (x === ED.src.x && y === ED.src.y) sfx.err(); else { const v = ED.g[b][a]; ED.g[b][a] = ED.g[y][x]; ED.g[y][x] = v; sfx.place && sfx.place(); } } }
      edPush(); edRender();
    };
    cv2.addEventListener('pointerup', up); cv2.addEventListener('pointercancel', up); }
  // ajustes: tamanho, limites, cores e limpar
  function edResize(dw, dh) {
    const w = Math.max(LV.MINW, Math.min(LV.MAXW, ED.w + dw)), h = Math.max(LV.MINH, Math.min(LV.MAXH, ED.h + dh)); if (w === ED.w && h === ED.h) { sfx.err(); return; }
    const onR = ED.src.x === ED.w - 1 && ED.src.d === 2, onB = ED.src.y === ED.h - 1 && ED.src.d === 3; ED.g = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (ED.g[y] && ED.g[y][x]) || '')); ED.w = w; ED.h = h;
    let { x, y, d } = ED.src; if (onR || x >= w) x = w - 1; if (onB || y >= h) y = h - 1; const o = srcOpts(x, y); if (!o.length) { x = 0; d = 0; } else if (!o.includes(d)) d = o[0]; ED.src = { x, y, d }; ED.g[y][x] = ''; edPush(); edRender(); edSetUi();
  }
  function edSetUi() {
    $('esT').textContent = T('edSetT'); $('esWL').textContent = T('edSizeW'); $('esHL').textContent = T('edSizeH'); $('esML').textContent = T('edLimM'); $('esTL').textContent = T('edLimT'); $('vW').textContent = ED.w; $('vH').textContent = ED.h; for (const [id, k] of [['edMv', 'lm'], ['edTm', 'lt']]) { $(id).value = ED[k] || ''; $(id).placeholder = T('edFreeS'); }
    $('ecPT').textContent = T('edColP'); $('ecWT').textContent = T('edColW'); $('ecOk').textContent = T('edOk'); $('bEdClear').textContent = T('edClearAll');
    const fill = (id, n, k) => { const o = $(id), sc = o.scrollLeft; o.replaceChildren(...Array.from({ length: 16 }, (_, i) => { const im = nel('img', (ED[k] || 0) === i ? 'on' : ''); im.src = 'img/blocos/' + n + '_' + i + '.png'; im.alt = ''; im.onclick = () => { sfx.click(); ED[k] = i; edPush(); edRender(); edSetUi(); }; return im; })); o.scrollLeft = sc; }; fill('ecP', 'piso', 'ck'); fill('ecW', 'parede', 'cj');
  }
  function edLim(k, v) { const mx = k === 'lm' ? 999 : 3600, mn = k === 'lm' ? 1 : 10; v = Math.max(0, Math.min(mx, v | 0)); if (v && v < mn) v = mn; ED[k] = v; edPush(); edSetUi(); edTip(); }
  for (const [id, k, st] of [['es_m', 'lm', 1], ['es_t', 'lt', 5]]) { $(id + 'm').onclick = () => { sfx.click(); const v = ED[k] || 0; edLim(k, v <= (k === 'lm' ? 1 : 10) ? 0 : v - st); }; $(id + 'p').onclick = () => { sfx.click(); const v = ED[k] || 0; edLim(k, v ? v + st : k === 'lm' ? 10 : 30); }; }
  $('edMv').onchange = () => edLim('lm', parseInt($('edMv').value.replace(/\D/g, ''), 10) || 0); $('edTm').onchange = () => edLim('lt', parseInt($('edTm').value.replace(/\D/g, ''), 10) || 0);
  $('wMinus').onclick = () => { sfx.click(); edResize(-1, 0); }; $('wPlus').onclick = () => { sfx.click(); edResize(1, 0); }; $('hMinus').onclick = () => { sfx.click(); edResize(0, -1); }; $('hPlus').onclick = () => { sfx.click(); edResize(0, 1); };
  $('ecOk').onclick = () => { sfx.click(); closePop('pEdSet'); }; $('bEdClear').onclick = () => { sfx.click(); if (!ED.g.some(r => r.some(v => v))) { closePop('pEdSet'); return; } askDel('akClrT', T('akClrS'), 'akClrY', () => { for (const r of ED.g) r.fill(''); ED.tip = ''; edPush(); edRender(); closePop('pAsk'); closePop('pEdSet'); toast(T('edClr')); }); };
  function edLeave() { edName(); const it = ED.id && itBy(ED.id), dr = it && it.dr; ED = null; openMy(); if (dr) toast(T('edSaved')); }
  function edName() { const n = $('edName').value.trim().slice(0, 20); if (n !== ED.name) { ED.name = n; if (ED.id || n) edSave(); } }
  $('edName').oninput = () => { if (ED) edName(); }; $('edName').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
  $('bEdBack').onclick = () => { sfx.click(); edLeave(); };
  $('bEdTest').onclick = () => { sfx.click(); edTest(); };
  function edTest() {
    if ($('edName') === document.activeElement) $('edName').blur(); edName(); const c = edCheck(); if (!c.ok) { ED.tip = ''; edTip(); const e = $('edTip'); e.classList.remove('shk'); void e.offsetWidth; e.classList.add('shk'); sfx.err(); return; }
    edSave(); ED.built = edL(ED); tested = null; mode = 'test'; startLevel(ED.built, 0);
  }
  // passou no teste: só aqui a fase vira "pronta". A solução guardada é exatamente a que a pessoa usou.
  function testWon() {
    let sol = []; const rotSol = [], B = ED && ED.built; if (!B || L !== B) return; for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { if (MASK[y][x] === 2) rotSol.push({ x, y, t: M[y][x] }); else if (!MASK[y][x] && M[y][x]) sol.push({ x, y, t: M[y][x] }); }
    // tira espelhos que não fazem nada, pra dica e pro ideal de estrelas ficarem certos
    for (let i = sol.length - 1; i >= 0; i--) { const s2 = sol.filter((_, k) => k !== i), l2 = Object.assign({}, B, { sol: s2, rotSol }); if (LV.simulate(l2, LV.solutionM(l2)).win) sol = s2; }
    const L2 = Object.assign({}, B, { sol, rotSol, par: sol.length, cap: sol.length + 1 }); if (L2.lm) L2.lm = Math.max(L2.lm, LV.minMoves(L2)); if (L2.lt) L2.lt = Math.max(L2.lt, LV.minTime(L2));
    const it = itBy(ED.id), code = LV.encode(L2, it.n), chk = LV.decode(code); if (chk.err) { toast(errMsg(chk.err)); openEditor(); return; }
    if (it.code !== code) it.stars = 0; it.code = code; it.ok = 1; delete it.dr; ED.lm = L2.lm; ED.lt = L2.lt; ED.base = JSON.stringify(edDr(ED)); ED.tip = ''; touch(it); if (L2.ck || L2.cj) unlock('decorador'); sfx.win(); buzz(40);
    const st = itState(it), p = nel('p', 'edu', T('edWinS').replace('{a}', MV.used).replace('{b}', Math.ceil(TM.el / 1000))); $('wStars').replaceChildren(p); $('tWin').textContent = T('edWin'); $('wCoins').style.display = 'none';
    $('bNext').textContent = T(it.pub ? 'edResend' : 'edPost'); $('bNext').style.display = st === 'ready' || st === 'changed' ? '' : 'none'; $('bAgain').textContent = T('mine'); $('bAgain').style.display = ''; $('bWinBack').textContent = T('edBackEd'); $('bWinBack').style.display = ''; show('sWin'); screen = 'win';
  }
  window.addEventListener('resize', () => { if (screen === 'editor') edRender(); });

  // ---------- fases da comunidade (online) e conquistas ----------
  Object.assign(TXT.pt, { pubS: 'Postar', pubbedS: 'Online', done: 'ZERADA', rare: 'RARA', notHard: 'Fácil demais pra hardcore! Dificuldade {a}/10, precisa de {b}/10.', lvl: 'Nível', comm: 'Comunidade', tNew: 'Novas', tPop: 'Populares', tHard: 'Hardcore', more: 'Ver mais', loading: 'Carregando...', offline: 'Sem internet ou servidor fora do ar. Tente de novo.', none: 'Nenhuma fase aqui ainda. Seja o primeiro a publicar!', by: 'por', plays: 'jogadas', publish: 'Publicar', pubTitle: 'Publicar fase', pubName: 'Seu nome de criador', hardOn: 'Modo hardcore: LIGADO (sem dicas)', hardOff: 'Modo hardcore: desligado', pubDone: 'Fase publicada!', pubbed: 'Publicada', report: 'Denunciar fase', reported: 'Denúncia enviada. Obrigado!', noHintHard: 'Fase hardcore: sem dicas!', errName: 'Esse nome não é permitido.', errDup: 'Essa fase já foi publicada.', errLimit: 'Limite de 10 publicações por dia.', achT: 'Conquista desbloqueada!', achs: 'Conquistas',
    a_first: 'Primeira Luz', a_apr: 'Aprendiz', a_mestre: 'Mestre dos Espelhos', a_lenda: 'Lenda do Lumo', a_brilho: 'Brilho Total', a_mente: 'Mente Brilhante', a_semajuda: 'Sem Ajuda', a_criador: 'Criador', a_cacador: 'Caçador de Desafios', a_famoso: 'Famoso', a_imbativel: 'Imbatível', a_secreta: 'Persistente',
    a_decorador: 'Decorador', a_energia: 'Carga Máxima', a_fio: 'Por um Fio', a_relampago: 'Relâmpago', a_luzes: 'Todas as Luzes', a_cofre: 'Cofre Cheio', a_sequencia: 'Sequência Perfeita', a_semana: 'Semana de Luz', a_explorador: 'Explorador', a_mundo: 'Mundo Perfeito', a_arquiteto: 'Arquiteto', a_capas: 'Colecionador' });
  Object.assign(TXT.en, { pubS: 'Post', pubbedS: 'Online', done: 'BEATEN', rare: 'RARE', notHard: 'Too easy for hardcore! Difficulty {a}/10, needs {b}/10.', lvl: 'Level', comm: 'Community', tNew: 'New', tPop: 'Popular', tHard: 'Hardcore', more: 'Load more', loading: 'Loading...', offline: 'No internet or server is down. Try again.', none: 'No levels here yet. Be the first to publish!', by: 'by', plays: 'plays', publish: 'Publish', pubTitle: 'Publish level', pubName: 'Your creator name', hardOn: 'Hardcore mode: ON (no hints)', hardOff: 'Hardcore mode: off', pubDone: 'Level published!', pubbed: 'Published', report: 'Report level', reported: 'Report sent. Thanks!', noHintHard: 'Hardcore level: no hints!', errName: 'That name is not allowed.', errDup: 'This level was already published.', errLimit: 'Limit of 10 publications per day.', achT: 'Achievement unlocked!', achs: 'Achievements',
    a_first: 'First Light', a_apr: 'Apprentice', a_mestre: 'Mirror Master', a_lenda: 'Lumo Legend', a_brilho: 'Total Brightness', a_mente: 'Brilliant Mind', a_semajuda: 'No Help', a_criador: 'Creator', a_cacador: 'Challenge Hunter', a_famoso: 'Famous', a_imbativel: 'Unbeatable', a_secreta: 'Persistent',
    a_decorador: 'Decorator', a_energia: 'Full Charge', a_fio: 'Close Call', a_relampago: 'Lightning Fast', a_luzes: 'Every Light', a_cofre: 'Full Vault', a_sequencia: 'Perfect Streak', a_semana: 'Week of Light', a_explorador: 'Explorer', a_mundo: 'Perfect World', a_arquiteto: 'Architect', a_capas: 'Collector' });
  const API = 'https://enodqnuzfhzgzmvxbafy.supabase.co/functions/v1/api', AKEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVub2RxbnV6Zmh6Z3ptdnhiYWZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgxMzU4MTUsImV4cCI6MjExMzcxMTgxNX0.qBGoXpa73tQwxIPQ34RcrEEWL5f_mIZsuoqno1ej8CM';
  // pid é o código secreto da conta: nunca aparece na tela. O que o jogador vê e copia é o ID público (save.pub), que não dá acesso a nada.
  const newPid = () => { const a = 'abcdefghijklmnopqrstuvwxyz0123456789', v = crypto.getRandomValues(new Uint32Array(27)); return 'q' + [...v].map(x => a[x % 36]).join(''); };
  if (!save.pid) { save.pid = newPid(); save.sec = 1; persist(); }
  if (!save.pname) { save.pname = 'Jogador' + (1000 + Math.floor(Math.random() * 9000)); persist(); }
  save.ach = save.ach || {}; save.nh = save.nh || {}; save.hw = save.hw || {}; save.rst = save.rst || 0;
  async function api(action, data) { const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), 15000); try { const r = await fetch(API, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + AKEY, apikey: AKEY }, body: JSON.stringify(Object.assign({ action, player: save.pid }, data || {})) }); const j = await r.json(); return j; } catch (e) { return { err: 'net' }; } finally { clearTimeout(tm); } }
  // nome único no servidor: se já existir, o servidor devolve Nome-2, Nome-3...
  async function regName(n, quiet) { const r = await api('name', { name: n }); if (r && r.name) { const changed = r.name !== n; save.pname = r.name; save.nameReg = 1; persist(); try { $('profName').textContent = r.name; } catch (e) { } if (!quiet) toast(changed ? T('nameTaken').replace('{n}', r.name) : T('pSaved')); return r.name; } if (!quiet) toast(r && r.err === 'name' ? T('errName2') : T('offline')); return null; }
  // nome do Play Games, quando o app nativo informar
  Object.assign(TXT.pt, { nameAuto: 'O nome vem da sua conta do Play Games.', nameLogin: 'Entre no Play Games pra usar seu nome e salvar o progresso na nuvem.', signIn: 'Entrar no Play Games', signFail: 'Não deu pra entrar no Play Games.', ckOk: 'Progresso salvo na nuvem', ckWait: 'Salvando na nuvem...', ckFail: 'Backup na nuvem indisponível agora', ckOther: 'Este progresso é de outra conta do Play Games', restored: 'Progresso recuperado da nuvem!' });
  Object.assign(TXT.en, { nameAuto: 'Your name comes from your Play Games account.', nameLogin: 'Sign in to Play Games to use your name and save progress to the cloud.', signIn: 'Sign in to Play Games', signFail: 'Could not sign in to Play Games.', ckOk: 'Progress saved to the cloud', ckWait: 'Saving to the cloud...', ckFail: 'Cloud backup unavailable right now', ckOther: 'This progress belongs to another Play Games account', restored: 'Progress restored from the cloud!' });
  const NAT = window.LumoNative || {}, pgOn = () => { try { return !!(NAT.pgsOn && NAT.pgsOn()); } catch (e) { return false; } };
  async function pgName(name) {
    const n = String(name || '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, 16); if (n.length < 3 || save.pgName === n) return;
    if (await regName(n, true)) { save.pgName = n; persist(); if (screen === 'prof') openProf(); }
  }
  // ---- backup na nuvem (Jogos salvos do Play Games) ----
  const CK = { st: 'off', ready: false, busy: false, t: 0, last: '' };
  const enc = o => { const u = new TextEncoder().encode(JSON.stringify(o)); let b = ''; for (let i = 0; i < u.length; i += 8192) b += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(b); };
  const dec = b => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0))));
  const CKEYS = ['stars', 'wins', 'coins', 'skins', 'skin', 'cHue', 'cAnim', 'ach', 'nh', 'hl', 'hw', 'ow', 'xw', 'tips', 'custom', 'dly', 'got', 'pid', 'sec', 'pname', 'pgName', 'nameReg', 'wipeAt', 'cvs', 'cv', 'cvCol', 'cvPat', 'cvEd'];
  function cloudPack() { const o = { v: 1 }; for (const k of CKEYS) if (save[k] !== undefined) o[k] = save[k]; return o; }
  function cloudMerge(c) {
    if (!c || c.v !== 1) return false; const first = !save.ckBase, before = JSON.stringify(cloudPack()), un = (a, b) => Object.assign({}, b || {}, a || {});
    const cw = c.wipeAt || 0, lw = save.wipeAt || 0;
    if (cw > lw) { save.stars = c.stars || []; save.nh = c.nh || {}; save.hl = c.hl || {}; save.wins = c.wins || 0; save.wipeAt = cw; }
    else if (cw === lw) { const s = [], a = save.stars || [], b = c.stars || []; for (let i = 0; i < Math.max(a.length || 0, b.length || 0); i++) s[i] = Math.max(a[i] || 0, b[i] || 0); save.stars = s; save.nh = un(save.nh, c.nh); save.hl = un(save.hl, c.hl); save.wins = Math.max(save.wins || 0, c.wins || 0); }
    // moedas: o que tem na nuvem + o que este aparelho ganhou/gastou desde a última sincronia
    save.coins = first ? Math.max(save.coins || 0, c.coins || 0) : Math.max(0, (c.coins || 0) + (save.coins || 0) - (save.ckCoins || 0));
    save.skins = [...new Set((c.skins || []).concat(save.skins || []))]; if (first && c.skin) { save.skin = c.skin; save.cHue = c.cHue; save.cAnim = c.cAnim; }
    for (const k of ['ach', 'hw', 'ow', 'xw', 'tips']) save[k] = un(save[k], c[k]);
    // capas compradas somam; coleção junta as dos dois aparelhos (menos as que foram apagadas aqui)
    save.cvs = [...new Set((c.cvs || []).concat(save.cvs || []))]; save.cvCol = [...new Set((save.cvCol || []).concat((c.cvCol || []).filter(x => first || !(save.cvDel || []).includes(x))))].slice(0, 60); if (first) { if (c.cv) save.cv = c.cv; save.cvPat = c.cvPat || save.cvPat; save.cvEd = Object.assign({}, save.cvEd || {}, c.cvEd || {}); }
    save.got = [...new Set((c.got || []).concat(save.got || []))].slice(-100);
    { const del = save.ckDel || []; for (const x of (c.custom || []).map(itMig)) { const k = save.custom.findIndex(y => y.id === x.id || (x.code && y.code === x.code)); if (k >= 0) { if ((x.t || 0) > (save.custom[k].t || 0) && !(ED && ED.id === save.custom[k].id)) save.custom[k] = x; } else if ((first || !(del.includes(x.id) || del.includes(x.code))) && save.custom.length < 60) save.custom.push(x); } }
    if (c.dly && c.dly.last > (save.dly.last || '')) save.dly = c.dly;
    // celular novo: volta a ser o mesmo jogador (mesmas fases publicadas)
    // ou: outro aparelho desta conta já trocou o código secreto, então usa o novo
    if (c.pid && c.pid !== save.pid && (first || (c.sec && !save.sec))) { save.pid = c.pid; save.sec = c.sec || 0; delete save.pub; save.pname = c.pname; save.pgName = c.pgName; save.nameReg = c.nameReg; delete save.pidNext; }
    return JSON.stringify(cloudPack()) !== before;
  }
  function cloudStart() {
    if (!NAT.cloudLoad || !pgOn() || CK.ready || CK.busy) return; const acc = NAT.account ? NAT.account() : ''; if (!acc) return;
    if (save.pgAcc && save.pgAcc !== acc) { CK.st = 'ckOther'; ckUi(); return; }
    CK.acc = acc; CK.busy = true; CK.st = 'ckWait'; ckUi(); NAT.cloudLoad();
  }
  window.CloudData = (ok, b64) => {
    CK.busy = false; if (!ok) { CK.st = 'ckFail'; ckUi(); setTimeout(cloudStart, 60000); try { pgName(NAT.playerName()); } catch (e) { } return; }
    let c = null; if (b64) { try { c = dec(b64); } catch (e) { CK.st = 'ckFail'; ckUi(); return; } }
    if (screen === 'game' || screen === 'out') { CK.wait = b64; CK.st = 'ckWait'; const h = setInterval(() => { if (screen !== 'game' && screen !== 'out' && screen !== 'pause') { clearInterval(h); window.CloudData(true, b64); } }, 1500); return; }
    const first = !save.ckBase, ch = c ? cloudMerge(c) : false; save.pgAcc = CK.acc; save.ckBase = 1; save.ckCoins = save.coins; save.ckDel = []; save.cvDel = []; persist(); CK.ready = true;
    if (ch) { updCoins(); applyLang(); if (screen === 'levels') buildLevels(); if (screen === 'prof') openProf(); if (first && c && (c.stars || []).some(x => x)) toast(T('restored')); achRemote(); }
    cloudSave(true); try { pgName(NAT.playerName()); } catch (e) { }
  };
  // salva sozinho quando algo muda (no máximo a cada 20s) e ao sair do app
  function cloudSave(now) {
    if (!CK.ready || CK.busy) return; const j = JSON.stringify(cloudPack()); if (j === CK.last) { CK.st = 'ckOk'; return ckUi(); } if (!now && Date.now() - CK.t < 20000) return;
    CK.t = Date.now(); CK.busy = true; CK.pend = j; CK.pendC = save.coins; CK.st = 'ckWait'; ckUi(); let n = 0; for (const x of save.stars) if (x) n++; NAT.cloudSave(enc(JSON.parse(j)), 'Lumo · ' + n + '/' + LV.TOTAL);
  }
  window.CloudSaved = ok => { CK.busy = false; if (ok) { CK.last = CK.pend; save.ckCoins = CK.pendC; persist(); CK.st = 'ckOk'; } else CK.st = 'ckFail'; ckUi(); };
  setInterval(() => cloudSave(false), 5000); document.addEventListener('visibilitychange', () => { if (document.hidden) cloudSave(true); });
  function ckUi() { const e = $('profCk'); if (!e) return; const on = pgOn(); e.textContent = on && CK.st !== 'off' ? T(CK.st) : ''; e.className = 'ck ' + CK.st; $('profHint').textContent = T(on ? 'nameAuto' : 'nameLogin'); $('bSign').textContent = T('signIn'); $('bSign').style.display = !on && NAT.signIn ? '' : 'none'; }
  window.LumoSignFail = () => toast(T('signFail'));
  window.LumoPlayer = name => { ckUi(); const other = save.pgAcc && NAT.account && NAT.account() !== save.pgAcc; if (!other && (!NAT.cloudLoad || save.ckBase)) pgName(name); cloudStart(); };
  setTimeout(() => { try { const n = NAT.playerName ? NAT.playerName() : ''; if (n) window.LumoPlayer(n); } catch (e) { } $('bSign').onclick = () => { sfx.click(); NAT.signIn(); }; }, 0);
  // conquistas: guardadas aqui e enviadas pro Play Games pelo app nativo
  const ACH_ALL = ['first', 'apr', 'mestre', 'lenda', 'brilho', 'mente', 'semajuda', 'criador', 'cacador', 'famoso', 'imbativel', 'secreta', 'decorador', 'energia', 'fio', 'relampago', 'luzes', 'cofre', 'sequencia', 'semana', 'explorador', 'mundo', 'arquiteto', 'capas'];
  window._achOn = 1;
  let achQ = [], achBusy = false;
  function achShow() { if (achBusy || !achQ.length) return; achBusy = true; const k = achQ.shift(); const el = $('achPop'); $('achName').textContent = T('a_' + k); $('achImg').src = 'img/conquistas/' + k + '.png'; $('achHdr').textContent = T('achT'); el.classList.add('on'); try { sfx.win(); } catch (e) { } setTimeout(() => { el.classList.remove('on'); setTimeout(() => { achBusy = false; achShow(); }, 400); }, 2800); }
  function unlock(k) { try { if (window.LumoNative && window.LumoNative.unlock) window.LumoNative.unlock(k); } catch (e) { } if (save.ach[k]) return; save.ach[k] = Date.now(); save.coins = (save.coins || 0) + 50; persist(); api('ach', { keys: [k] }); let pg = false; try { pg = !!(window.LumoNative && window.LumoNative.pgsOn && window.LumoNative.pgsOn()); } catch (e) { } if (!pg) { achQ.push(k); achShow(); } }
  // conquistas que podem sair a qualquer hora (energia, moedas, capas)
  function achNow() { if (!window._achOn) return; if (save.lv.n >= MAXE && !save.ach.energia) unlock('energia'); if (save.coins >= 5000 && !save.ach.cofre) unlock('cofre'); if (save.cvs && !save.ach.capas && window.Capas.CAPAS.every(c => !c.p || save.cvs.includes(c.k))) unlock('capas'); }
  // chamada ao vencer: última jogada, metade do relógio e sequência de 3 estrelas
  function achWin(stars) {
    if (mode !== 'main') return; if (MV.lim && !MV.extra && movesLeft() === 0) unlock('fio'); if (TM.lim && TM.el < TM.lim * 500) unlock('relampago');
    if (stars < 3) save.s3 = []; else { save.s3 = (save.s3 || []).filter(x => x !== cur).concat(cur); if (save.s3.length >= 10) unlock('sequencia'); save.s3 = save.s3.slice(-10); } persist();
  }
  function achCheck() {
    let won = 0, three = 0; for (let i = 0; i < LV.TOTAL; i++) { const s = save.stars[i] || 0; if (s) won++; if (s >= 3) three++; }
    if (won >= 1) unlock('first'); if (won >= 10) unlock('apr'); if (won >= 50) unlock('mestre'); if (won >= LV.TOTAL) unlock('lenda'); if (three >= LV.TOTAL) unlock('brilho');
    let m = true; for (let i = LV.TOTAL - 10; i < LV.TOTAL; i++) if (!save.nh[i]) m = false; if (m) unlock('mente');
    for (let w = 6; w * PER_WORLD < LV.TOTAL; w++) { let ok = true; for (let i = w * PER_WORLD; i < Math.min(LV.TOTAL, (w + 1) * PER_WORLD); i++) if (!save.nh[i]) ok = false; if (ok) { unlock('semajuda'); break; } }
    for (let w = 0; w * PER_WORLD < LV.TOTAL; w++) { let ok = true; for (let i = w * PER_WORLD; i < Math.min(LV.TOTAL, (w + 1) * PER_WORLD); i++) if (starsOf(i) < 3) { ok = false; break; } if (ok) { unlock('mundo'); break; } }
    if (SKINS.every(q => save.skins.includes(q.id))) unlock('luzes'); if (Object.keys(save.ow || {}).length >= 25) unlock('explorador'); if ((save.dly && save.dly.streak || 0) >= 7) unlock('semana'); achNow();
    // reenvia ao Play Games o que ja foi ganho (caso tenha ganho offline ou antes do login)
    try { if (window.LumoNative && window.LumoNative.unlock) for (const k in save.ach) window.LumoNative.unlock(k); } catch (e) { }
  }
  async function flushWins() { const q = save.pendW || []; if (!q.length) return; save.pendW = []; persist(); for (const p of q) { const r = await api('win', { id: p.id, m: p.m }); if (r && r.err === 'net') { save.pendW.push(p); continue; } if (r && r.won && !r.own) { save.ow = save.ow || {}; if (!save.ow[p.id]) { const g = Math.max(2, commReward(p.meta) - (p.hn || 0) * 4); save.coins += g; toast(T('gain').replace('{n}', g)); } save.ow[p.id] = 1; if (p.meta.hardcore) save.hw[p.id] = 1; } } persist(); updCoins(); }
  // ---------- tela de presente (texto e prêmio definidos pelo supervisor) ----------
  Object.assign(TXT.pt, { gfGet: 'Pegar presente', gfSkin: 'Luz {s}', gfClose: 'Fechar' }); Object.assign(TXT.en, { gfGet: 'Claim gift', gfSkin: '{s} light', gfClose: 'Close' });
  const popOn = (id, on) => $(id).classList.toggle('on', on);
  const skinOk = id => !!SKINS.find(s => s.id === id && s.price && !s.custom);
  function giftShow(g, preview) {
    const en = save.lang === 'en';
    $('gfT').textContent = (en && g.title_en) || g.title; $('gfM').textContent = (en && g.msg_en) || g.msg || '';
    const r = []; if (g.coins > 0) r.push('+' + g.coins + ' ' + T('coins')); if (g.skin && skinOk(g.skin)) r.push(T('gfSkin').replace('{s}', T('s_' + g.skin))); $('gfR').textContent = r.join(' · ');
    const b = $('gfOk'); b.disabled = false; b.textContent = T(preview ? 'gfClose' : 'gfGet');
    b.onclick = async () => {
      sfx.click(); if (preview) { popOn('pGift', false); return; }
      b.disabled = true; const res = await api('presentclaim', { id: g.id });
      if (res && res.err && res.err !== 'claimed' && res.err !== 'notfound') { b.disabled = false; toast(T('offline')); return; }
      popOn('pGift', false); if (!res || res.err) return;
      if (res.coins > 0) save.coins = (save.coins || 0) + res.coins;
      if (res.skin && skinOk(res.skin) && !save.skins.includes(res.skin)) save.skins.push(res.skin);
      persist(); updCoins(); try { sfx.win(); } catch (e) { }
    };
    popOn('pGift', true);
  }
  // só aparece na tela inicial, pra nunca atrapalhar uma fase
  async function checkPresent() { const r = await api('present'); if (!r || !r.present) return; const open = () => { if (screen === 'title') giftShow(r.present); else setTimeout(open, 3000); }; open(); }
  setTimeout(checkPresent, 3500);
  const giftForm = () => ({ title: $('geT').value.trim(), msg: $('geM').value.trim(), title_en: $('geTe').value.trim(), msg_en: $('geMe').value.trim(), coins: Math.max(0, Math.min(5000, parseInt($('geC').value, 10) || 0)), skin: $('geS').value });
  $('bGiftEd').onclick = async () => {
    sfx.click(); $('geS').innerHTML = '<option value="">Sem luz de prêmio</option>' + SKINS.filter(s => skinOk(s.id)).map(s => '<option value="' + s.id + '">Luz ' + T('s_' + s.id) + '</option>').join('');
    $('geI').textContent = T('loading'); popOn('pGiftEd', true);
    const r = await api('presentget'), g = r && r.present;
    if (!r || r.err) { $('geI').textContent = T('offline'); return; }
    if (g) { $('geT').value = g.title; $('geM').value = g.msg || ''; $('geTe').value = g.title_en || ''; $('geMe').value = g.msg_en || ''; $('geC').value = g.coins || ''; $('geS').value = g.skin || ''; }
    $('geI').textContent = g ? (g.active ? 'No ar' : 'Desligado') + ' · ' + r.claims + ' pessoa(s) pegaram. Publicar de novo dá o presente outra vez pra todo mundo.' : 'Nenhum presente ainda.';
  };
  $('geSee').onclick = () => { sfx.click(); const f = giftForm(); if (!f.title) { toast('Escreve um título'); return; } giftShow(f, true); };
  const giftSave = async on => {
    const f = giftForm(); if (on && !f.title) { toast('Escreve um título'); return; }
    $('gePub').disabled = $('geOff').disabled = true; const r = await api('presentset', { ...f, on }); $('gePub').disabled = $('geOff').disabled = false;
    if (!r || r.err) { toast(T('offline')); return; } popOn('pGiftEd', false); toast(on ? 'Presente no ar! 🎁' : 'Presente desligado');
  };
  $('gePub').onclick = () => { sfx.click(); giftSave(true); }; $('geOff').onclick = () => { sfx.click(); giftSave(false); }; $('geNo').onclick = () => { sfx.click(); popOn('pGiftEd', false); };
  async function claimGifts() { const g = await api('gifts'); if (g && g.coins > 0) { save.coins = (save.coins || 0) + g.coins; persist(); updCoins(); toast(T('giftGot').replace('{n}', g.coins)); try { sfx.win(); } catch (e) { } } }
  function profId() { const e = $('profId'); e.textContent = save.pub ? T('pid') + ': ' + save.pub : ''; e.onclick = () => { if (!save.pub) return; copyText(save.pub); toast(T('idCopied')); sfx.click(); }; }
  async function rotateId() {
    if (!save.pidNext) { save.pidNext = newPid(); persist(); } const de = save.pid, to = save.pidNext;
    const r = await api('rotate', { to }); if (!r || !r.ok || save.pid !== de) return false; save.pid = to; save.sec = 1; delete save.pidNext; delete save.pub; persist(); return true;
  }
  async function achRemote() { if (!save.sec) await rotateId(); const r = await api('me'); if (r && r.pub && r.pub !== save.pub) { save.pub = r.pub; persist(); if (screen === 'prof') profId(); } claimGifts(); $('bGiftEd').style.display = r && r.mod ? '' : 'none'; flushWins(); if (Object.keys(save.ach).length) api('ach', { keys: Object.keys(save.ach) }); if (r && !r.err) { if (!!r.mod !== !!save.isMod) { save.isMod = !!r.mod; persist(); } if (r.name && r.name !== save.pname) { save.pname = r.name; save.nameReg = 1; persist(); } coverSync(); if (r.realPublished > 0) unlock('criador'); if (r.hardWins >= 10) unlock('cacador'); if (r.maxPlays >= 100) unlock('famoso'); if (r.unbeatable) unlock('imbativel'); if (r.published >= 10) unlock('arquiteto'); } }
  setTimeout(async () => { achCheck(); await achRemote(); if (!save.nameReg) regName(save.pname, true); }, 2500);
  window.LumoAch = () => ACH_ALL.map(k => ({ k, name: T('a_' + k), got: !!save.ach[k] }));

  // miniatura da fase (desenhada com as texturas do jogo, sem a solucao)
  function drawThumb(cv2, Lt) {
    // fase colorida: espera as imagens da cor chegarem e desenha de novo
    { const w8 = [['piso', Lt.ck], ['parede', Lt.cj]].filter(q => q[1] && !blk(q[0], q[1])).map(q => BLK[q[0] + '_' + q[1]]); if (w8.length && !cv2._w8) { cv2._w8 = 1; Promise.all(w8.map(im => im.decode().catch(() => 0))).then(() => drawThumb(cv2, Lt)); } }
    const g = cv2.getContext('2d'), N = cv2.width, cs = Math.floor(N / Math.max(Lt.w, Lt.h)), ox = Math.floor((N - cs * Lt.w) / 2), oy = Math.floor((N - cs * Lt.h) / 2);
    g.imageSmoothingEnabled = false; g.fillStyle = '#0a0e1f'; g.fillRect(0, 0, N, N); if (!artOk) return;
    drawBoard(g, Lt, cs, ox, oy, .6);
  }
  function drawBoard(g, Lt, cs, ox, oy, ta) {
    if (!artOk) return; const tTile = blk('piso', Lt.ck) || IMG.tile, tWall = blk('parede', Lt.cj) || IMG.wall, sv = sim; sim = null; ICONING = true;
    try {
      const mk = {}; for (const f of Lt.fixed) mk[f.x + ',' + f.y] = [1, f.t]; for (const r of Lt.rot) mk[r.x + ',' + r.y] = [2, r.t];
      for (let y = 0; y < Lt.h; y++) for (let x = 0; x < Lt.w; x++) {
        g.save(); g.translate(ox + x * cs, oy + y * cs); g.scale(cs, cs); g.globalAlpha = ta; spr(g, tTile, .5, .5, 1); g.globalAlpha = 1;
        const ch = Lt.cells[y][x], m = mk[x + ',' + y];
        if (ch === '#') spr(g, tWall, .5, .5, 1); else if (ch === 'o') spr(g, IMG.orb, .5, .5, 1); else if (ch === 'c') spr(g, IMG.crystal_off, .5, .5, 1);
        else if (ch !== ' ') special(g, ch, 0, 0, x, y); else if (m) mirrorSprite(g, m[1], m[0]);
        if (x === Lt.src.x && y === Lt.src.y) spr(g, IMG.emitter, .5, .5, 1, Lt.src.d * Math.PI / 2);
        g.restore();
      }
    } finally { ICONING = false; sim = sv; }
  }
  // ---- tela da comunidade ----
  // ---------- dificuldade pela porcentagem de quem passa ----------
  Object.assign(TXT.pt, { tTop: 'Top 10', tr0: 'NOVA', tr1: 'FÁCIL', tr2: 'NORMAL', tr3: 'DIFÍCIL', tr4: 'INSANA', tr5: 'EXTREMA', tr6: 'IMPOSSÍVEL', trX: 'NINGUÉM ZEROU', beatBy: '{n} zeraram', pExt: 'Fases Extremas/Impossíveis zeradas', topInfo: 'As 10 fases mais difíceis do mundo' });
  Object.assign(TXT.en, { tTop: 'Top 10', tr0: 'NEW', tr1: 'EASY', tr2: 'NORMAL', tr3: 'HARD', tr4: 'INSANE', tr5: 'EXTREME', tr6: 'IMPOSSIBLE', trX: 'UNBEATEN', beatBy: '{n} beat it', pExt: 'Extreme/Impossible levels beaten', topInfo: "The world's 10 hardest levels" });
  function tierOf(m) { const p = m.qplays || 0, w = m.qwins || 0; if (p < 10) return 0; if (!w) return 'X'; const r = w / p; return r >= .5 ? 1 : r >= .25 ? 2 : r >= .1 ? 3 : r >= .03 ? 4 : r >= .01 ? 5 : 6; }
  function tierTag(m) { const t = tierOf(m), e = document.createElement('span'); e.className = 'tag tr tr' + t; e.textContent = T('tr' + t); return e; }
  let ONL = null, commTab = 'new', commOff = 0, commList = [], commQ = '';
  Object.assign(TXT.pt, { rnd: 'Aleatória', rndNext: 'Outra aleatória', schPh: 'Buscar fase ou criador', schNone: 'Nenhuma fase encontrada com esse nome.', rndNone: 'Ainda não tem fase de outra pessoa pra sortear.', modChg: 'O criador mudou essa fase agora. Veja de novo antes de aprovar.' });
  Object.assign(TXT.en, { rnd: 'Random', rndNext: 'Another random', schPh: 'Search level or creator', schNone: 'No level found with that name.', rndNone: 'There is no level from another player to pick yet.', modChg: 'The creator just changed this level. Check it again before approving.' });
  async function rndPlay(btn) {
    btn.disabled = true; const r = await api('random', { skip: Object.keys(save.ow || {}).slice(-1500) }); btn.disabled = false; if (r && r.err === 'none') { toast(T('rndNone')); return; } if (!r || !r.level) { toast(T('offline')); return; }
    if (screen !== 'comm' && screen !== 'win') return; await commPlay(r.level, btn, true);
  }
  function commSearch() { const q = $('schQ').value.trim(); $('schQ').blur(); if (q.length < 2) { if (commTab === 'search') openComm('new'); return; } commQ = q; openComm('search'); }
  function openComm(tab) {
    if (tab) { commTab = tab; commOff = 0; commList = []; }
    ['new', 'pop', 'hard', 'top', 'mod'].forEach(t => $('ct_' + t).classList.toggle('on', t === commTab)); $('ct_top').textContent = T('tTop'); $('ct_mod').textContent = T('tMod'); $('ct_mod').style.display = save.isMod ? '' : 'none';
    $('ct_new').textContent = T('tNew'); $('ct_pop').textContent = T('tPop'); $('ct_hard').innerHTML = '<img class="hci" src="img/hardcore.png" alt="">' + T('tHard'); $('tComm').innerHTML = '<img class="ic" src="img/ui/ic_comunidade.png" alt="">' + T('comm'); $('commBack').textContent = T('back'); $('schQ').placeholder = T('schPh'); $('tRnd').textContent = T('rnd'); if (commTab !== 'search') $('schQ').value = '';
    screen = 'comm'; show('sComm'); if (!commList.length) commLoad(); else commRender();
  }
  async function commLoad() {
    const box = $('commList'); if (!commList.length) box.innerHTML = '<div class="emp">' + T('loading') + '</div>'; $('commMore').style.display = 'none';
    const tab = commTab, r = tab === 'mod' ? await api('modlist') : await api('list', { tab, offset: commOff, q: commQ }); if (tab !== commTab || screen !== 'comm') return;
    if (r.err || !r.levels) { box.innerHTML = ''; const e = document.createElement('div'); e.className = 'emp'; e.textContent = T('offline'); box.appendChild(e); return; }
    { const seen = new Set(commList.map(l => l.id)); commList = commList.concat(r.levels.filter(l => !seen.has(l.id))); } commOff += r.levels.length; commRender(r.levels.length >= 30);
  }
  function commRender(more) {
    const box = $('commList'); box.innerHTML = '';
    if (!commList.length) { const e = document.createElement('div'); e.className = 'emp'; e.textContent = T(commTab === 'mod' ? 'modNone' : commTab === 'search' ? 'schNone' : 'none'); box.appendChild(e); }
    if (commTab === 'top' && commList.length) { const h = document.createElement('div'); h.className = 'emp'; h.textContent = T('topInfo'); box.appendChild(h); }
    let rank = 0;
    for (const lv of commList) {
      rank++; const row = document.createElement('div'); row.className = 'mi cm' + (lv.hardcore ? ' hc' : '');
      const th = document.createElement('canvas'); th.className = 'thumb'; th.width = th.height = 168; let lt = null; try { const d = LV.decode(lv.thumb, { puzzle: true }); if (d.L) { drawThumb(th, d.L); lt = d.L; } } catch (e) { }
      const nm = document.createElement('div'); nm.className = 'nm'; const tt = document.createElement('span'); tt.textContent = (commTab === 'top' ? '#' + rank + ' ' : '') + (lv.name || T('noName')); nm.appendChild(tt);
      if (lv.hardcore) { const tg = document.createElement('span'); tg.className = 'tag hard'; tg.innerHTML = '<img class="hci" src="img/hardcore.png" alt="">' + 'HARDCORE'; nm.appendChild(tg); const bd = document.createElement('img'); bd.className = 'hcb'; bd.src = 'img/hardcore.png'; th.after && 0; row.classList.add('hasb'); row.appendChild(bd); }
      if (save.hw[lv.id] || (save.ow && save.ow[lv.id])) { const tg = document.createElement('span'); tg.className = 'tag ok'; tg.textContent = T('done'); nm.appendChild(tg); }
      nm.appendChild(tierTag(lv)); if (lt && (lt.lm || lt.lt)) { const g = document.createElement('span'); g.className = 'tag lim'; g.innerHTML = (lt.lt ? '<img src="img/clock.png" alt="">' + fmtT(lt.lt) : '') + (lt.lm ? (lt.lt ? ' · ' : '') + lt.lm + ' ' + T('moves') : ''); nm.appendChild(g); } const sm = document.createElement('small'); const pct = lv.plays ? Math.round(lv.wins * 100 / lv.plays) : 0; const rw = document.createElement('span'); rw.className = 'tag rw'; rw.innerHTML = '<img src="img/coin.png" alt="">' + commReward(lv); nm.appendChild(rw); nm.appendChild(whoRow(lv)); sm.textContent = T('lvl') + ' ' + (lv.diff || 1) + '/10 · ' + lv.plays + ' ' + T('plays') + (lv.plays ? ' · ' + pct + '%' : '') + (commTab === 'top' ? ' · ' + T('beatBy').replace('{n}', lv.qwins || 0) : ''); nm.appendChild(sm);
      const bp = document.createElement('button'); bp.textContent = T('play'); bp.onclick = () => { sfx.click(); commPlay(lv, bp); };
      if (commTab === 'mod') { const ok = document.createElement('button'); ok.className = 'g'; ok.textContent = T('approve'); const no = document.createElement('button'); no.className = 'x'; no.textContent = T('reject');
        const act = async v => { ok.disabled = no.disabled = true; const rr = await api('modset', { id: lv.id, ok: v, rev: lv.rev }); if (rr && rr.err === 'changed') { toast(T('modChg')); openComm('mod'); return; } if (rr && rr.ok) { commList = commList.filter(q => q.id !== lv.id); row.remove(); toast(v ? T('approve') + ' ✓' : T('reject')); } else { ok.disabled = no.disabled = false; toast(T('offline')); } };
        ok.onclick = () => { sfx.click(); act(true); }; no.onclick = () => { sfx.click(); act(false); }; const col = document.createElement('div'); col.className = 'modb'; col.append(bp, ok, no); row.append(th, nm, col); box.appendChild(row); continue; }
      row.append(th, nm, bp); box.appendChild(row);
    }
    $('commMore').style.display = more ? '' : 'none'; $('commMore').textContent = T('more');
  }
  async function commPlay(meta, btn, rand) {
    btn.disabled = true; const r = await api('get', { id: meta.id }); btn.disabled = false;
    if (r.err || !r.code) { toast(T('offline')); return; }
    const d = LV.decode(r.code, r.level.hardcore ? { puzzle: true } : null); if (!d.L) { toast(T('errOther')); return; }
    ONL = { id: meta.id, meta: r.level, rand }; mode = 'online'; startLevel(d.L, meta.id % 90); api('play', { id: meta.id });
    // tentativa de verdade: ficou pelo menos 45s na fase e mexeu nos espelhos (abrir e sair não conta)
    const myId = meta.id; setTimeout(() => { if (mode === 'online' && ONL && ONL.id === myId && screen === 'game' && placed() >= 3) api('attempt', { id: myId }); }, 45000);
  }
  async function onlineWin() {
    if (!ONL) return; const m = []; for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (MASK[y][x] !== 1 && M[y][x]) m.push([x, y, M[y][x]]);
    const id = ONL.id, hard = ONL.meta.hardcore, meta = ONL.meta, hn = hintsN, r = await api('win', { id, m });
    if (r && r.err === 'net') { save.pendW = (save.pendW || []).filter(p => p.id !== id).concat([{ id, m, meta, hn }]).slice(-20); persist(); return; }
    if (r && r.won && !r.own) { save.ow = save.ow || {}; if (!save.ow[id]) { const g = Math.max(2, commReward(ONL.meta) - hintsN * 4); save.coins += g; showGain(g); } save.ow[id] = 1; if (hard) save.hw[id] = 1; { const t = tierOf(ONL.meta); if (t === 5 || t === 6) { save.xw = save.xw || {}; save.xw[id] = 1; } } persist(); achCheck(); achRemote(); }
  }
  // recompensa da comunidade: cresce com a dificuldade; hardcore vale bem mais, e mais ainda se quase ninguém zerou
  function commReward(m) { const d = (m && m.diff) || 1, qp = (m && m.qplays) || 0, pct = qp >= 10 && m.qwins >= 1 ? m.qwins / qp : 1; if (m && m.hardcore) return 60 + d * 10 + (pct < .1 ? 60 : pct < .25 ? 30 : 0); return 10 + d * 3; }
  Object.assign(TXT.pt, { lvName: 'Nome da fase', needName: 'Dê um nome pra fase (mínimo 3 letras).', pubWait: 'Enviada! Ela aparece na comunidade depois de aprovada.', stPend: 'EM ANÁLISE', stOk: 'APROVADA', stRej: 'RECUSADA', myPub: 'Publicadas na comunidade', delServer: 'Apagar', delAsk2: 'Apagar?', deleted: 'Fase apagada da comunidade.', tMod: 'Aprovar', approve: 'Aprovar', reject: 'Recusar', modNone: 'Nenhuma fase esperando aprovação.' });
  Object.assign(TXT.en, { lvName: 'Level name', needName: 'Give the level a name (at least 3 letters).', pubWait: 'Sent! It shows up in the community once approved.', stPend: 'IN REVIEW', stOk: 'APPROVED', stRej: 'REJECTED', myPub: 'Published in the community', delServer: 'Delete', delAsk2: 'Delete?', deleted: 'Level deleted from the community.', tMod: 'Approve', approve: 'Approve', reject: 'Reject', modNone: 'No levels waiting for approval.' });
  // ---- publicar ----
  Object.assign(TXT.pt, { reT: 'Reenviar fase', reSame: 'Só a solução, os limites ou as cores mudaram: a fase continua no ar com o placar dela.', reName: 'O nome mudou: ela sai do ar até ser aprovada, mas mantém o placar.', reNew: 'O desenho mudou: ela sai do ar até ser aprovada e o placar começa do zero.', reOk: 'Fase atualizada!', errUpd: 'Limite de 30 reenvios por dia.' });
  Object.assign(TXT.en, { reT: 'Resend level', reSame: 'Only the solution, limits or colors changed: the level stays online and keeps its score.', reName: 'The name changed: it goes offline until approved, but keeps its score.', reNew: 'The layout changed: it goes offline until approved and its score restarts.', reOk: 'Level updated!', errUpd: 'Limit of 30 resends per day.' });
  let pubId = null, pubHard = false, pubBusy = false;
  const pubSig = c => { const d = LV.decode(c); return d.L ? JSON.stringify([d.L.w, d.L.h, d.L.src, d.L.cells, d.L.fixed, d.L.rot]) : ''; };
  function openPub(id) {
    const it = itBy(id), st = it && itState(it); if (!it || (st !== 'ready' && st !== 'changed')) { toast(T('edNeedPass')); sfx.err(); return; }
    pubId = id; pubHard = !!it.hc; $('tPub').textContent = T(it.pub ? 'reT' : 'pubTitle'); $('pubName').textContent = T('by') + ' ' + save.pname; $('pubLvl').value = it.n && it.n !== T('noName') && !/^(unnamed|fase sem nome)/i.test(it.n) ? it.n : ''; $('pubLvl').placeholder = T('lvName'); $('pubLvlLbl').textContent = T('lvName') + ' *';
    pubInfo(); pubHardTxt(); $('bPubOk').textContent = T(it.pub ? 'edResend' : 'publish'); $('bPubCancel').textContent = T('cancel'); $('sPub').classList.add('on'); prevScreen = screen; screen = 'pub';
  }
  function pubInfo() { const it = itBy(pubId), e = $('pubInfo'); if (!it || !it.pub) { e.style.display = 'none'; return; } const o = LV.decode(it.pubc); e.style.display = ''; e.textContent = T(pubSig(it.code) !== pubSig(it.pubc) ? 'reNew' : (o.name || '') !== $('pubLvl').value.trim() || it.st !== 'ok' ? 'reName' : 'reSame'); if (it.st !== 'ok') e.textContent = T('pubWait').replace(/^.*?! */, ''); }
  $('pubLvl').oninput = pubInfo;
  function pubHardTxt() { const b = $('bPubHard'); b.innerHTML = (pubHard ? '<img class="hci" src="img/hardcore.png" alt="">' : '') + (pubHard ? T('hardOn') : T('hardOff')); b.classList.toggle('hot', pubHard); }
  function closePub() { $('sPub').classList.remove('on'); screen = prevScreen; }
  async function doPub() {
    const it = itBy(pubId); if (!it || pubBusy) return; const ln = $('pubLvl').value.trim().slice(0, 20); if (ln.length < 3 || ln === T('noName')) { toast(T('needName')); sfx.err(); $('pubLvl').focus(); return; }
    if (it.n !== ln) { it.n = ln; recode(it); touch(it); } const code = it.code, upd = !!it.pub; pubBusy = true; $('bPubOk').disabled = true; const r = await api(upd ? 'update' : 'publish', { id: it.pub, code, name: ln, author: save.pname, hardcore: pubHard }); pubBusy = false; $('bPubOk').disabled = false;
    const c = itBy(it.id); if (r.id && c) { c.pub = r.id; c.pubc = code; c.st = r.status; c.hc = pubHard ? 1 : 0; touch(c); closePub(); ED = null; openMy(); toast(r.status === 'pending' ? T('pubWait') : T(upd ? 'reOk' : 'pubDone')); achRemote(); return; }
    if (upd && (r.err === 'notfound' || r.err === 'forbidden') && c) { for (const k of ['pub', 'pubc', 'st', 'pl', 'hc']) delete c[k]; touch(c); closePub(); ED = null; openMy(); toast(T('edGone')); return; }
    if (r.err === 'lvname') { toast(T('needName')); sfx.err(); return; }
    if (r.err === 'nothard') { toast(T('notHard').replace('{a}', r.level).replace('{b}', r.need)); sfx.err(); return; }
    toast(r.err === 'name' ? T('errName') : r.err === 'dup' ? T('errDup') : r.err === 'limit' ? T(upd ? 'errUpd' : 'errLimit') : r.err === 'net' || r.err === 'server' ? T('offline') : errMsg(r.err));
  }
  $('bPubHard').onclick = () => { sfx.click(); pubHard = !pubHard; pubHardTxt(); };
  $('bPubOk').onclick = () => { sfx.click(); doPub(); };
  $('bPubCancel').onclick = () => { sfx.click(); closePub(); };
  $('bComm').onclick = () => { sfx.click(); openComm(commTab); };
  ['new', 'pop', 'hard', 'top', 'mod'].forEach(t => $('ct_' + t).onclick = () => { sfx.click(); openComm(t); });
  $('bRnd').onclick = () => { sfx.click(); rndPlay($('bRnd')); }; $('bSch').onclick = () => { sfx.click(); commSearch(); }; $('schQ').onkeydown = e => { if (e.key === 'Enter') commSearch(); };
  $('commMore').onclick = () => { sfx.click(); commLoad(); };
  $('commBack').onclick = () => { sfx.click(); toTitle(); };
  $('bReport').onclick = async () => { if (!ONL) return; sfx.click(); const r = await api('report', { id: ONL.id }); toast(r.ok ? T('reported') : T('offline')); closePause(); };

  Object.assign(TXT.pt, { d_first: 'Zere a fase 1', d_apr: 'Zere 10 fases', d_mestre: 'Zere 50 fases', d_lenda: 'Zere todas as fases', d_brilho: '3 estrelas em todas as fases', d_mente: 'Zere as 10 últimas fases sem dica', d_semajuda: 'Zere um mundo do 7 pra cima inteiro sem dica', d_criador: 'Publique uma fase de nível 3 ou mais na comunidade', d_cacador: 'Zere 10 fases hardcore da comunidade', d_famoso: 'Uma fase sua foi jogada por 100 pessoas', d_imbativel: 'Crie uma fase hardcore que menos de 1% conseguiu zerar', d_secreta: '???',
    d_decorador: 'Crie uma fase com blocos coloridos', d_energia: 'Junte 20 energias, o máximo', d_fio: 'Zere uma fase usando a última jogada', d_relampago: 'Zere uma fase com tempo usando menos da metade do relógio', d_luzes: 'Tenha todas as 12 luzes', d_cofre: 'Junte 5.000 moedas', d_sequencia: 'Ganhe 3 estrelas em 10 fases diferentes seguidas', d_semana: 'Faça o desafio diário 7 dias seguidos', d_explorador: 'Zere 25 fases da comunidade', d_mundo: '3 estrelas em todas as fases de um mundo', d_arquiteto: 'Tenha 10 fases aprovadas na comunidade', d_capas: 'Tenha todas as 15 capas' });
  Object.assign(TXT.en, { d_first: 'Beat level 1', d_apr: 'Beat 10 levels', d_mestre: 'Beat 50 levels', d_lenda: 'Beat every level', d_brilho: '3 stars on every level', d_mente: 'Beat the last 10 levels with no hints', d_semajuda: 'Beat a whole world from 7 up with no hints', d_criador: 'Publish a level of difficulty 3+ to the community', d_cacador: 'Beat 10 community hardcore levels', d_famoso: 'One of your levels was played by 100 people', d_imbativel: 'Make a hardcore level beaten by less than 1%', d_secreta: '???',
    d_decorador: 'Create a level with colored blocks', d_energia: 'Reach 20 energy, the maximum', d_fio: 'Beat a level with your very last move', d_relampago: 'Beat a timed level using less than half the clock', d_luzes: 'Own all 12 lights', d_cofre: 'Save up 5,000 coins', d_sequencia: 'Get 3 stars on 10 different levels in a row', d_semana: 'Do the daily challenge 7 days in a row', d_explorador: 'Beat 25 community levels', d_mundo: '3 stars on every level of a world', d_arquiteto: 'Have 10 levels approved in the community', d_capas: 'Own all 15 covers' });
  const TIER = { first: 0, apr: 0, mestre: 1, criador: 1, semajuda: 2, cacador: 2, famoso: 2, lenda: 3, brilho: 4, mente: 4, imbativel: 4, secreta: 5, decorador: 0, energia: 1, fio: 1, relampago: 1, luzes: 2, cofre: 2, sequencia: 2, semana: 2, explorador: 2, mundo: 3, arquiteto: 3, capas: 4 };
  let achPct = null;
  const fmtPct = p => (p < 1 && p > 0 ? p.toFixed(1) : Math.round(p)) + '%';
  function openAch() {
    const box = $('achList'); box.innerHTML = ''; $('tAch').textContent = T('achs'); $('achBack').textContent = T('back');
    for (const k of ACH_ALL) { const got = !!save.ach[k], row = document.createElement('div'); row.className = 'mi' + (got ? '' : ' lk');
      const nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = (k === 'secreta' && !got ? '???' : T('a_' + k)); { const tr = TIER[k]; const tg = document.createElement('span'); tg.className = 'tag tier t' + tr; tg.textContent = T('tier' + tr); nm.appendChild(tg); } const sm = document.createElement('small'); sm.textContent = k === 'secreta' && !got ? '???' : T('d_' + k); nm.appendChild(sm); { const ic = document.createElement('img'); ic.className = 'aic'; ic.src = 'img/conquistas/' + k + '.png'; ic.alt = ''; row.appendChild(ic); } const pc = document.createElement('small'); pc.className = 'apct'; pc.dataset.k = k; pc.textContent = achPct ? T('pctOf').replace('{p}', fmtPct(achPct[k] || 0)) : ''; nm.appendChild(pc); row.appendChild(nm); box.appendChild(row); }
    api('achstats').then(r => { if (!r || !r.pct || screen !== 'ach') return; achPct = r.pct; document.querySelectorAll('.apct').forEach(e => e.textContent = T('pctOf').replace('{p}', fmtPct(achPct[e.dataset.k] || 0))); });
    let pg = false; try { pg = !!(window.LumoNative && window.LumoNative.pgsOn && window.LumoNative.pgsOn()); } catch (e) { } const bp = $('achPG'); bp.style.display = pg ? '' : 'none'; bp.textContent = T('openPG');
    screen = 'ach'; show('sAch');
  }
  $('achPG').onclick = () => { sfx.click(); try { window.LumoNative.showAch(); } catch (e) { } };
  $('bAch').onclick = () => { sfx.click(); openAch(); };
  $('achBack').onclick = () => { sfx.click(); openSet(setFrom); };
  Object.assign(TXT.pt, { openPG: 'Abrir no Play Games', tier0: 'COMUM', tier1: 'RARA', tier2: 'ÉPICA', tier3: 'LENDÁRIA', tier4: 'MÍTICA', tier5: 'SECRETA', pctOf: '{p} dos jogadores têm', giftGot: 'Você ganhou {n} moedas de presente!', idCopied: 'ID copiado!', nameTaken: 'Esse nome já existe. Seu nome ficou: {n}', errName2: 'Nome inválido (3 a 16 letras, sem palavrão).', pid: 'ID do jogador', prof: 'Perfil', pBeat: 'Fases zeradas', pStars: 'Estrelas', pAch: 'Conquistas', pPub: 'Fases publicadas', pPlays: 'Jogadas nas suas fases', pHard: 'Hardcore vencidas', pName: 'Seu nome', pSave: 'Salvar nome', pSaved: 'Nome salvo!' });
  Object.assign(TXT.en, { openPG: 'Open in Play Games', tier0: 'COMMON', tier1: 'RARE', tier2: 'EPIC', tier3: 'LEGENDARY', tier4: 'MYTHIC', tier5: 'SECRET', pctOf: '{p} of players have it', giftGot: 'You got {n} gift coins!', idCopied: 'ID copied!', nameTaken: 'That name is taken. Your name is: {n}', errName2: 'Invalid name (3 to 16 letters, no swearing).', pid: 'Player ID', prof: 'Profile', pBeat: 'Levels beaten', pStars: 'Stars', pAch: 'Achievements', pPub: 'Levels published', pPlays: 'Plays on your levels', pHard: 'Hardcore beaten', pName: 'Your name', pSave: 'Save name', pSaved: 'Name saved!' });
  async function openProf() {
    let beat = 0, st = 0; for (let i = 0; i < LV.TOTAL; i++) { const v = save.stars[i] || 0; if (v) beat++; st += v; }
    const row = (k, v) => '<div class="mi"><div class="nm">' + T(k) + '</div><b style="font-size:18px">' + v + '</b></div>';
    $('tProf').textContent = T('prof'); profCover(); $('profName').textContent = save.pname; if (save.pro) $('profName').insertAdjacentHTML('beforeend', SELO); ckUi(); $('profBack').textContent = T('back');
    const base = row('pBeat', beat + '/' + LV.TOTAL) + row('pStars', st + '/' + LV.TOTAL * 3) + row('pAch', Object.keys(save.ach).length + '/' + ACH_ALL.length) + row('pHard', Object.keys(save.hw).length) + row('pExt', Object.keys(save.xw || {}).length);
    $('profStats').innerHTML = base + row('pPub', '...') + row('pPlays', '...'); profId(); screen = 'prof'; show('sProf');
    const r = await api('me'); if (screen !== 'prof') return;
    $('profStats').innerHTML = base + row('pPub', r.err ? '-' : r.published) + row('pPlays', r.err ? '-' : (r.totalPlays != null ? r.totalPlays : r.maxPlays));
  }
  $('bProf').onclick = () => { sfx.click(); openProf(); };
  $('profBack').onclick = () => { sfx.click(); toTitle(); };
  // ---- fases oficiais online: baixa a lista do servidor; mundos novos chegam sem atualizar o app ----
  Object.assign(TXT.pt, { newLv: 'Fases novas chegaram!' }); Object.assign(TXT.en, { newLv: 'New levels arrived!' });
  async function syncCampaign() {
    const r = await api('campaign'); if (!r || r.err || !Array.isArray(r.levels) || r.levels.length < LV.TOTAL) return;
    for (const c of r.levels) if (!LV.decode(c).L) return; // só aceita se todas forem válidas
    let old = null; try { old = JSON.parse(localStorage.getItem('lumo_campaign') || 'null'); } catch (e) { }
    if (old && old.levels && old.levels.join('|') === r.levels.join('|')) return;
    try { localStorage.setItem('lumo_campaign', JSON.stringify({ t: Date.now(), levels: r.levels })); } catch (e) { return; }
    if (r.levels.length > LV.TOTAL) { toast(T('newLv')); if (screen === 'title') setTimeout(() => location.reload(), 1500); }
  }
  setTimeout(syncCampaign, 1500);
  // ---- loja de luzes ----
  Object.assign(TXT.pt, { shop: 'Luzes', coins: 'moedas', buy: 'Comprar', equip: 'Usar', using: 'Usando', noCoins: 'Moedas insuficientes. Zere fases para ganhar mais!', bought: 'Luz nova liberada!', gain: '+{n} moedas', cHue: 'Cor', cAnim: 'Animação', an0: 'Parada', an1: 'Respirar', an2: 'Arco-íris', an3: 'Piscar', howCoins: 'Ganhe moedas zerando fases (10 por estrela, cada dica tira 4), fases da comunidade (13 a 40), hardcore (130 a 220) e conquistas (50).',
    s_ciano: 'Ciano', s_rosa: 'Rosa', s_verde: 'Verde', s_ouro: 'Ouro', s_brasa: 'Brasa', s_lilas: 'Lilás', s_pulsar: 'Pulsar', s_fogo: 'Fogo', s_eletrica: 'Elétrica', s_arcoiris: 'Arco-íris', s_galaxia: 'Galáxia', s_custom: 'Personalizada' });
  Object.assign(TXT.en, { shop: 'Lights', coins: 'coins', buy: 'Buy', equip: 'Use', using: 'Using', noCoins: 'Not enough coins. Beat levels to earn more!', bought: 'New light unlocked!', gain: '+{n} coins', cHue: 'Color', cAnim: 'Animation', an0: 'Still', an1: 'Breathe', an2: 'Rainbow', an3: 'Blink', howCoins: 'Earn coins by beating levels (10 per star, each hint costs 4), community levels (13 to 40), hardcore (130 to 220) and achievements (50).',
    s_ciano: 'Cyan', s_rosa: 'Pink', s_verde: 'Green', s_ouro: 'Gold', s_brasa: 'Ember', s_lilas: 'Lilac', s_pulsar: 'Pulse', s_fogo: 'Fire', s_eletrica: 'Electric', s_arcoiris: 'Rainbow', s_galaxia: 'Galaxy', s_custom: 'Custom' });
  function showGain(g) { const el = $('wCoins'); if (!el) return; if (g > 0) { el.innerHTML = '<img src="img/coin.png" alt="">' + T('gain').replace('{n}', g); el.style.display = ''; } else el.style.display = 'none'; updCoins(); }
  function updCoins() { achNow(); document.querySelectorAll('.coinv').forEach(e => e.textContent = save.coins); }
  let shopRaf = 0;
  // ---------- loja: energia, moedas (compra real) e sem anúncios ----------
  Object.assign(TXT.pt, { store: 'Loja', tEn: 'Energia', tCo: 'Moedas', tLi: 'Luzes', en1: '+1 energia', en5: 'Encher energia', enHow: 'Recarrega sozinha até 5 (1 a cada 20 min). Comprando, dá pra guardar até 20!', maxE: 'Passa do limite de 20, fica no máximo 20', enBought: 'Energia comprada!', coS: 'Saquinho', coM: 'Baú', coL: 'Tesouro', popular: 'MAIS VENDIDO', best: 'MELHOR OFERTA', noAdsT: 'Sem anúncios', noAdsD: 'Tira o banner e os anúncios entre as fases. Para sempre!', owned: 'Comprado', soon: 'Em breve', buyOk: 'Compra feita! Valeu!', buyFail: 'Compra não concluída.', fullEn: 'Energia cheia!' });
  Object.assign(TXT.en, { store: 'Shop', tEn: 'Energy', tCo: 'Coins', tLi: 'Lights', en1: '+1 energy', en5: 'Refill energy', enHow: 'Recharges up to 5 on its own (1 every 20 min). Buy to store up to 20!', maxE: 'Goes over the 20 limit, you get up to 20', enBought: 'Energy bought!', coS: 'Pouch', coM: 'Chest', coL: 'Treasure', popular: 'BEST SELLER', best: 'BEST VALUE', noAdsT: 'No ads', noAdsD: 'Removes the banner and ads between levels. Forever!', owned: 'Owned', soon: 'Soon', buyOk: 'Purchase done! Thanks!', buyFail: 'Purchase not completed.', fullEn: 'Energy is full!' });
  const PACKS = [{ id: 'lumo_coins_s', n: 1000, k: 'coS' }, { id: 'lumo_coins_m', n: 3000, k: 'coM', tag: 'popular' }, { id: 'lumo_coins_l', n: 8000, k: 'coL', tag: 'best' }];
  const EN = [{ id: 'e1', n: 1, price: 200 }, { id: 'e5', n: 5, price: 800 }, { id: 'e10', n: 10, price: 1500 }];
  let shopTab = 'en', shopFrom = 'title';
  const storePrices = () => { try { return JSON.parse(window.LumoShop ? LumoShop.prices() : '{}') || {}; } catch (e) { return {}; } };
  window.LumoPrices = () => { if (screen === 'shop') openShop(shopTab, true); };
  window.LumoOwned = id => { if (id === 'lumo_pro' && !save.pro) { save.pro = save.noAds = true; persist(); closePop('pPro'); toast(T('proOk')); sfx.win(); coverSync(); if (screen === 'cap') capUi(); if (screen === 'shop') openShop(shopTab, true); if (screen === 'prof') openProf(); } if (id === 'lumo_noads' && !save.noAds) { save.noAds = true; persist(); if (screen === 'shop') openShop(shopTab, true); } };
  // compras: o Android guarda o que foi pago até o jogo confirmar que entregou; o token evita entregar duas vezes
  function claimBuys() {
    if (!window.LumoShop || !LumoShop.pending) return; let list = []; try { list = JSON.parse(LumoShop.pending()) || []; } catch (e) { return; }
    save.got = save.got || []; let sum = 0;
    for (const q of list) { const pk = PACKS.find(p => p.id === q.id); if (!pk) continue; if (!save.got.includes(q.t)) { save.coins += pk.n; sum += pk.n; save.got = save.got.concat([q.t]).slice(-100); persist(); } try { LumoShop.delivered(q.t); } catch (e) { } }
    if (sum) { updCoins(); showGain(sum); toast(T('buyOk')); sfx.win(); if (screen === 'shop') openShop(shopTab, true); }
  }
  window.LumoBuy = (id, ok) => { if (ok) claimBuys(); else toast(T('buyFail')); };
  setTimeout(claimBuys, 2500); document.addEventListener('visibilitychange', () => { if (!document.hidden) claimBuys(); });
  if (window.LumoAds && LumoAds.noAds && LumoAds.noAds()) save.noAds = true;
  function shopCard(icon, title, desc, btnHtml, onBuy, extra) { const c = document.createElement('div'); c.className = 'shc' + (extra || ''); c.innerHTML = '<div class="shi">' + icon + '</div><div class="sht"><b>' + title + '</b>' + (desc ? '<small>' + desc + '</small>' : '') + '</div>'; const b = document.createElement('button'); b.className = 'buy'; b.innerHTML = btnHtml; if (onBuy) b.onclick = () => { sfx.click(); onBuy(); }; else b.disabled = true; c.appendChild(b); return c; }
  function openShop(tab, keep) {
    if (tab) shopTab = tab; if (!keep && screen !== 'shop') shopFrom = screen === 'levels' ? 'levels' : 'title';
    ['en', 'co', 'li', 'ca'].forEach(t => { $('sht_' + t).classList.toggle('on', t === shopTab); $('sht_' + t).textContent = T('t' + t[0].toUpperCase() + t[1]); });
    $('tShop').textContent = T('store'); $('shopBack').textContent = T('back'); updCoins(); livesUi(); $('shopList').className = shopTab === 'ca' ? 'ca' : ''; if (shopTab === 'ca') { shopCovers(keep); return; }
    if (shopTab !== 'li') { const box = $('shopList'); box.innerHTML = ''; cancelAnimationFrame(shopRaf);
      if (shopTab === 'en') { $('shopHow').textContent = T('enHow');
        for (const e of EN) { const full = lives() >= MAXE; box.appendChild(shopCard('<img src="img/energy.png" alt="">' + (e.n > 1 ? '<i>x' + e.n + '</i>' : ''), '+' + e.n + ' ' + T('tEn').toLowerCase(), lives() + e.n > MAXE ? T('maxE') : '', full ? T('full') : '<img src="img/coin.png" alt="">' + e.price, full ? null : () => { if (save.coins < e.price) { toast(T('noCoins')); sfx.err(); return; } lives(); save.coins -= e.price; save.lv.n = Math.min(MAXE, save.lv.n + e.n); if (save.lv.n >= LIVES) save.lv.t = clockNow(); persist(); sfx.win(); toast(T('enBought')); livesUi(); openShop('en', true); })); }
      } else { $('shopHow').textContent = ''; const pr = storePrices();
        box.appendChild(proCard()); box.appendChild(shopCard('<img src="img/noads.png" alt="">', T('noAdsT'), T('noAdsD'), save.noAds ? T('owned') : (pr.lumo_noads || T('soon')), save.noAds || !pr.lumo_noads ? null : () => LumoShop.buy('lumo_noads'), ' gold'));
        for (const pk of PACKS) box.appendChild(shopCard('<img src="img/coin.png" alt=""><i>' + (pk.n >= 3000 ? (pk.n >= 8000 ? '+++' : '++') : '') + '</i>', T(pk.k) + ' · ' + pk.n.toLocaleString(save.lang === 'en' ? 'en' : 'pt-BR'), pk.tag ? '<span class="shtag">' + T(pk.tag) + '</span>' : '', pr[pk.id] || T('soon'), pr[pk.id] ? () => LumoShop.buy(pk.id) : null));
      }
      screen = 'shop'; show('sShop'); return; }
    $('tShop').textContent = T('store'); $('shopBack').textContent = T('back'); $('shopHow').textContent = T('howCoins'); updCoins();
    const box = $('shopList'); box.innerHTML = ''; if (!keep && screen !== 'shop') shopFrom = screen === 'levels' ? 'levels' : 'title';
    for (const sk of SKINS) {
      const own = save.skins.includes(sk.id), on = save.skin === sk.id, card = document.createElement('div'); card.className = 'skc' + (on ? ' on' : '');
      const cv2 = document.createElement('canvas'); cv2.width = 160; cv2.height = 60; cv2.dataset.sk = sk.id; card.appendChild(cv2);
      const nm = document.createElement('b'); nm.textContent = T('s_' + sk.id); card.appendChild(nm);
      const bt = document.createElement('button'); bt.className = own ? (on ? 'dim' : '') : 'buy';
      bt.innerHTML = own ? (on ? T('using') : T('equip')) : '<img src="img/coin.png" alt="">' + sk.price;
      bt.onclick = () => { sfx.click(); if (own) { save.skin = sk.id; persist(); openShop('li', true); return; } if (save.coins < sk.price) { toast(T('noCoins')); sfx.err(); return; } save.coins -= sk.price; save.skins.push(sk.id); save.skin = sk.id; persist(); toast(T('bought')); sfx.win(); openShop('li', true); };
      card.appendChild(bt);
      if (sk.custom && own) {
        const r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 359; r.value = save.cHue; r.className = 'hue'; r.oninput = () => { save.cHue = +r.value; persist(); };
        const sel = document.createElement('select'); sel.className = 'anim'; [0, 1, 2, 3].forEach(i => { const o = document.createElement('option'); o.value = i; o.textContent = T('an' + i); if (save.cAnim === i) o.selected = true; sel.appendChild(o); }); sel.onchange = () => { save.cAnim = +sel.value; persist(); };
        card.append(r, sel);
      }
      box.appendChild(card);
    }
    screen = 'shop'; show('sShop'); cancelAnimationFrame(shopRaf); const loop = () => { if (screen !== 'shop') return; drawSwatches(); shopRaf = requestAnimationFrame(loop); }; loop();
  }
  // carrega antes a arte dos botões (senão o 'apertado' piscaria no primeiro toque)
  ['escuro', 'azul', 'claro', 'vinho', 'petroleo', 'vermelho', 'rubi', 'roxo', 'cinza', 'amarelo', 'verde', 'laranja'].forEach(n => ['', '_ap'].forEach(a => { (window._ui = window._ui || []).push(Object.assign(new Image(), { src: 'img/ui/btn_' + n + a + '.png' })); }));
  // ---------- capas de perfil + Lumo PRO ----------
  const CP = window.Capas, SELO = '<img class="selo" src="img/ui/selo_pro.png" alt="PRO">';
  Object.assign(TXT.pt, { tCa: 'Capas', caHow: 'Sua capa aparece ao lado do seu nome na Comunidade.', inUse: 'Em uso', capT: 'Criar capa', capRnd: 'Sortear', capSave: 'Salvar', capSaved: 'Capa salva e em uso!', capUsing: 'Capa em uso!', capOrig: 'Voltar ao original', capCol: 'Minha coleção', capColV: 'As capas que você salvar ficam aqui.', capDel: 'Apagar esta da coleção', capMade: 'Estampas que você já fez', capAllE: 'Todas as estampas', capCorE: 'Cor da estampa', capFs: 'Desenho do fundo', capCorM: 'Cor da moldura', capNoO: 'Sem contorno', capChange: 'Mudar capa', tbE: 'Estampa', tbF: 'Fundo', tbO: 'Contorno', tbM: 'Moldura', capNew: 'Capa nova liberada!', capFull: 'Sua coleção está cheia (60). Apague uma pra salvar outra.',
    proT: 'Lumo PRO', proD: 'Crie capas só suas e jogue sem anúncios entre as fases', proSub: 'Deixe sua capa com a sua cara', proL: ['Mude as cores das suas capas', 'Estampas, fundos e molduras', 'Coleção com até 60 capas', 'Selo PRO ao lado do nome', 'Sem anúncios entre as fases'], proOnce: 'Paga uma vez só', proNo: 'Agora não', proOk: 'Você é PRO! Aproveite!',
    capN: ['Eclipse', 'Lua', 'Gema', 'Olho', 'Farol', 'Corvo', 'Serpente', 'Lobo', 'Pantera', 'Vigia', 'Cavaleiro', 'Samurai', 'Dragão', 'Buraco Negro', 'Rei Sombrio'],
    capP: [['Anel', 'Estrelas'], ['Montanha', 'Lua'], ['Gema', 'Brilho'], ['Íris', 'Pupila', 'Olho'], ['Listras', 'Luz', 'Torre'], ['Penas', 'Olhos', 'Bico'], ['Pele', 'Olhos', 'Barriga'], ['Pelo', 'Olhos'], ['Pelo', 'Olhos', 'Nariz'], ['Capuz', 'Olhos'], ['Metal', 'Olhos', 'Detalhe'], ['Armadura', 'Olhos', 'Máscara'], ['Pele', 'Olhos', 'Chifres'], ['Disco', 'Estrelas'], ['Elmo', 'Olhos', 'Coroa']],
    capE: ['Liso', 'Listras', 'Escamas', 'Manchas', 'Xadrez', 'Raios', 'Pontos', 'Trincas', 'Ondas', 'Estrelas', 'Pontas', 'Metade'], capF: ['Disco', 'Liso', 'Raios', 'Anéis', 'Losango', 'Faixas', 'Grade', 'Estrelas', 'Sol', 'Montanhas', 'Chuva', 'Alvo'], capM: ['Nenhuma', 'Simples', 'Dupla', 'Cantos', 'Tracejada', 'Pregos', 'Gema', 'Coroa', 'Chamas', 'Degraus'] });
  Object.assign(TXT.en, { tCa: 'Covers', caHow: 'Your cover shows next to your name in the Community.', inUse: 'In use', capT: 'Create cover', capRnd: 'Shuffle', capSave: 'Save', capSaved: 'Cover saved and in use!', capUsing: 'Cover in use!', capOrig: 'Back to original', capCol: 'My collection', capColV: 'Covers you save show up here.', capDel: 'Delete this one', capMade: 'Patterns you made', capAllE: 'All patterns', capCorE: 'Pattern color', capFs: 'Background style', capCorM: 'Frame color', capNoO: 'No outline', capChange: 'Change cover', tbE: 'Pattern', tbF: 'Background', tbO: 'Outline', tbM: 'Frame', capNew: 'New cover unlocked!', capFull: 'Your collection is full (60). Delete one to save another.',
    proT: 'Lumo PRO', proD: 'Create your own covers and play with no ads between levels', proSub: 'Make a cover that is all yours', proL: ['Change the colors of your covers', 'Patterns, backgrounds and frames', 'Collection of up to 60 covers', 'PRO badge next to your name', 'No ads between levels'], proOnce: 'One-time payment', proNo: 'Not now', proOk: 'You are PRO! Enjoy!',
    capN: ['Eclipse', 'Moon', 'Gem', 'Eye', 'Lighthouse', 'Raven', 'Serpent', 'Wolf', 'Panther', 'Watcher', 'Knight', 'Samurai', 'Dragon', 'Black Hole', 'Shadow King'],
    capP: [['Ring', 'Stars'], ['Mountain', 'Moon'], ['Gem', 'Shine'], ['Iris', 'Pupil', 'Eye'], ['Stripes', 'Light', 'Tower'], ['Feathers', 'Eyes', 'Beak'], ['Skin', 'Eyes', 'Belly'], ['Fur', 'Eyes'], ['Fur', 'Eyes', 'Nose'], ['Hood', 'Eyes'], ['Metal', 'Eyes', 'Detail'], ['Armor', 'Eyes', 'Mask'], ['Skin', 'Eyes', 'Horns'], ['Disc', 'Stars'], ['Helm', 'Eyes', 'Crown']],
    capE: ['Plain', 'Stripes', 'Scales', 'Spots', 'Checks', 'Zigzag', 'Dots', 'Cracks', 'Waves', 'Stars', 'Spikes', 'Half'], capF: ['Disc', 'Plain', 'Rays', 'Rings', 'Diamond', 'Bands', 'Grid', 'Stars', 'Sun', 'Mountains', 'Rain', 'Target'], capM: ['None', 'Simple', 'Double', 'Corners', 'Dashed', 'Studs', 'Gem', 'Crown', 'Flames', 'Steps'] });
  save.cvs = save.cvs || []; save.cvCol = (save.cvCol || []).filter(CP.dec); save.cvPat = (save.cvPat || []).filter(q => q[0] > 0 && q[0] < CP.NE && q[1]); save.cvEd = save.cvEd || {};
  if (!CP.dec(save.cv)) save.cv = CP.free(save.pname);
  const ownCap = i => !CP.CAPAS[i].p || save.cvs.includes(CP.CAPAS[i].k);
  const coverOf = lv => CP.dec(lv.cover) ? lv.cover : CP.free(lv.author);
  function whoRow(lv) { const d = document.createElement('div'); d.className = 'by'; d.appendChild(CP.view(coverOf(lv))); const b = document.createElement('b'); b.textContent = lv.author; d.appendChild(b); if (lv.pro) d.insertAdjacentHTML('beforeend', SELO); return d; }
  // avisa o servidor qual capa mostrar para os outros
  let cvBusy = false;
  async function coverSync() { const k = save.cv + (save.pro ? 1 : 0); if (cvBusy || !save.nameReg || save.cvSent === k) return; cvBusy = true; const r = await api('cover', { cover: save.cv, pro: !!save.pro }); cvBusy = false; if (r && r.ok) { save.cvSent = k; persist(); if (save.cv + (save.pro ? 1 : 0) !== k) coverSync(); } }
  function useCover(t, msg) { save.cv = t; persist(); toast(T(msg || 'capUsing')); coverSync(); commList.forEach(l => { if (l.author === save.pname) { l.cover = t; l.pro = !!save.pro; } }); }
  function buyCover(i) { const C = CP.CAPAS[i]; if (save.coins < C.p) { toast(T('noCoins')); sfx.err(); return false; } save.coins -= C.p; save.cvs.push(C.k); persist(); updCoins(); sfx.win(); useCover(CP.plain(i), 'capNew'); return true; }
  function proCard() { const pr = storePrices().lumo_pro, c = shopCard('', 'Lumo ' + SELO, T('proD'), save.pro ? T('owned') : pr || T('soon'), save.pro ? null : openPro, ' gold'); c.querySelector('.shi').appendChild(CP.view('GNM-ZB-C-G-')); c.querySelector('.buy').classList.add('pro'); return c; }
  function openPro() { const pr = storePrices().lumo_pro; $('proSub').textContent = T('proSub'); $('proOnce').textContent = T('proOnce'); $('proNo').textContent = T('proNo'); $('proL').innerHTML = T('proL').map(x => '<li>· ' + x + '</li>').join(''); $('proRow').replaceChildren(...[6, 12, 7, 13, 11, 3, 14, 5].map(i => CP.view(CP.enc(CP.novo(i))))); $('proBuy').textContent = pr || T('soon'); $('proBuy').disabled = !pr; $('pPro').classList.add('on'); }
  $('proBuy').onclick = () => { sfx.click(); LumoShop.buy('lumo_pro'); }; $('proNo').onclick = () => { sfx.click(); closePop('pPro'); };
  function shopCovers(keep) {
    cancelAnimationFrame(shopRaf); const box = $('shopList'), top = keep && screen === 'shop' ? box.scrollTop : 0; box.innerHTML = ''; $('shopHow').textContent = T('caHow'); if (!save.pro) box.appendChild(proCard()); { const b = document.createElement('button'); b.className = 'cpb wide am'; b.innerHTML = '<img class="ic" src="img/ui/ic_sortear.png" alt="">' + T('capT'); b.onclick = () => { sfx.click(); openCap(CP.dec(save.cv).i, 'shop', save.cv); }; box.appendChild(b); }
    CP.CAPAS.forEach((C, i) => { const own = ownCap(i), on = CP.dec(save.cv).i === i, c = document.createElement('div'); c.className = 'avc' + (on ? ' on' : ''); const v = CP.view(on ? save.cv : CP.plain(i)); v.onclick = () => { sfx.click(); openCap(i, 'shop'); }; const n = document.createElement('b'); n.textContent = T('capN')[i]; const b = document.createElement('button');
      if (own) { b.textContent = on ? T('inUse') : T('equip'); if (on) b.className = 'dim'; } else { b.className = 'buy'; b.innerHTML = '<img src="img/coin.png" alt="">' + C.p; }
      b.onclick = () => { sfx.click(); if (on) { openCap(i, 'shop'); return; } if (own) useCover(CP.plain(i)); else if (!buyCover(i)) return; openShop('ca', true); }; c.append(v, n, b); box.appendChild(c); });
    screen = 'shop'; show('sShop'); box.scrollTop = top;
  }
  function profCover() { const b = document.createElement('button'), v = CP.view(save.cv); b.className = 'pill'; b.textContent = T('capChange'); b.onclick = v.onclick = () => { sfx.click(); const s = CP.dec(save.cv); openCap(s.i, 'prof', save.cv); }; $('profCap').replaceChildren(v, b); }
  // ---- criador: mexer é livre; salvar precisa ter a capa e, se mudou alguma coisa, ser PRO ----
  let CE = null, cHist = [], cFut = [], cTab = 'a', capFrom = 'shop';
  function openCap(i, from, code) { capFrom = from; CE = CP.dec(code || save.cvEd[i]) || CP.orig(i); cHist = []; cFut = []; cTab = 'a'; $('cpCaps').innerHTML = ''; screen = 'cap'; show('sCap'); $('sCap').scrollTop = 0; capUi(); const on = $('cpCaps').children[i]; if (on) $('cpCaps').scrollLeft = on.offsetLeft - 150; }
  function capKeep() { const t = CP.enc(CE); if (CP.isPlain(t)) delete save.cvEd[CE.i]; else save.cvEd[CE.i] = t; persist(); capUi(); }
  const madePat = s => { if (s.e) save.cvPat = [[s.e, s.ec]].concat(save.cvPat.filter(q => q[0] !== s.e || q[1] !== s.ec)).slice(0, 12); };
  function capPut(n) { cHist.push(CE); if (cHist.length > 60) cHist.shift(); cFut = []; CE = n; capKeep(); }
  function capSet(o) { const n = Object.assign({}, CE, o); if (CE.e && (n.e !== CE.e || n.ec !== CE.ec)) madePat(CE); sfx.click(); capPut(n); }
  const el = (c, t) => { const d = document.createElement('div'); d.className = c; if (t) d.textContent = t; return d; };
  function capCores(k) { const g = el('ccor'); for (const h of CP.PAL) { const b = document.createElement('i'); b.style.setProperty('--c', h); if (CE[k] === h) b.className = 'on'; b.onclick = () => capSet({ [k]: h }); g.appendChild(b); } return g; }
  function capOpts(k, L) { const g = el('cest'); L.forEach((n, i) => { const d = el('', ''), v = CP.view(CP.enc(Object.assign({}, CE, { [k]: i })), CE[k] === i ? 'on' : ''); d.append(v, n); d.onclick = () => capSet({ [k]: i }); g.appendChild(d); }); return g; }
  function capUi() {
    if (!CE) return; const i = CE.i, C = CP.CAPAS[i], code = CP.enc(CE), own = ownCap(i), pl = CP.isPlain(code), P = T('capP')[i]; if (cTab === 'c' && !P[2]) cTab = 'a';
    $('tCap').textContent = T('capT'); $('cpName').textContent = T('capN')[i]; CP.draw($('cpBig'), CE); $('cpRnd').lastChild.textContent = T('capRnd'); $('cpOrig').textContent = T('capOrig'); $('cpOrig').style.display = pl ? 'none' : ''; $('cpUndo').disabled = !cHist.length; $('cpRedo').disabled = !cFut.length; $('cpBack').textContent = T('back');
    const sv = $('cpSave'), used = save.cv === code, inCol = save.cvCol.includes(code); sv.disabled = own && used; sv.className = 'cpb ' + (own ? 'vd' : 'am'); if (own) sv.textContent = used ? T('inUse') : pl || inCol ? T('equip') : T('capSave'); else sv.innerHTML = '<img src="img/coin.png" alt="">' + C.p;
    const cs = $('cpCaps'); if (!cs.children.length) CP.CAPAS.forEach((q, j) => { const v = CP.view(save.cvEd[j] || CP.plain(j)); v.onclick = () => { sfx.click(); capPut(CP.dec(save.cvEd[j]) || CP.orig(j)); }; cs.appendChild(v); }); [...cs.children].forEach((v, j) => { v.classList.toggle('on', j === i); if (j === i) CP.draw(v, CE); });
    $('cpTabs').replaceChildren(...[['a', P[0]], ['b', P[1]], ['c', P[2]], ['e', T('tbE')], ['f', T('tbF')], ['o', T('tbO')], ['m', T('tbM')]].filter(q => q[1]).map(([k, n]) => { const b = document.createElement('button'); b.className = 'cpb' + (k === cTab ? ' on' : ''); b.textContent = n; b.onclick = () => { sfx.click(); cTab = k; capUi(); }; return b; }));
    const pan = $('cpPan'), lab = k => el('clab', T(k));
    if (cTab === 'e') { const L = save.cvPat.filter(q => q[0] !== CE.e || q[1] !== CE.ec), u = el('cscr'); L.forEach(q => { const v = CP.view(CP.enc(Object.assign({}, CE, { e: q[0], ec: q[1] }))); v.onclick = () => capSet({ e: q[0], ec: q[1] }); u.appendChild(v); }); pan.replaceChildren(...(L.length ? [lab('capMade'), u, lab('capAllE')] : []), capOpts('e', T('capE')), lab('capCorE'), capCores('ec')); }
    else if (cTab === 'f') pan.replaceChildren(capCores('f'), lab('capFs'), capOpts('fs', T('capF')));
    else if (cTab === 'm') pan.replaceChildren(capOpts('m', T('capM')), lab('capCorM'), capCores('mc'));
    else if (cTab === 'o') { const b = document.createElement('button'); b.className = 'cpb wide'; b.textContent = T('capNoO'); b.disabled = !CE.o; b.onclick = () => capSet({ o: '' }); pan.replaceChildren(capCores('o'), b); }
    else pan.replaceChildren(capCores(cTab));
    $('cpColT').textContent = T('capCol'); $('cpColV').textContent = save.cvCol.length ? '' : T('capColV'); $('cpCol').replaceChildren(...save.cvCol.map(t => { const v = CP.view(t, t === code ? 'on' : ''); v.onclick = () => { sfx.click(); capPut(CP.dec(t)); $('sCap').scrollTo({ top: 0, behavior: 'smooth' }); }; return v; })); $('cpDel').style.display = inCol ? '' : 'none'; $('cpDel').lastChild.textContent = T('capDel');
  }
  $('cpSave').onclick = () => {
    sfx.click(); const i = CE.i, code = CP.enc(CE); if (!ownCap(i)) { if (buyCover(i)) capUi(); return; }
    if (CP.isPlain(code)) { useCover(code); capUi(); return; } if (!save.pro) { openPro(); return; }
    if (!save.cvCol.includes(code)) { if (save.cvCol.length >= 60) { toast(T('capFull')); sfx.err(); return; } madePat(CE); save.cvCol.unshift(code); useCover(code, 'capSaved'); sfx.win(); } else useCover(code); capUi();
  };
  $('cpRnd').onclick = () => { sfx.click(); capPut(CP.novo(CE.i)); };
  $('cpUndo').onclick = () => { if (!cHist.length) return; sfx.click(); cFut.push(CE); CE = cHist.pop(); capKeep(); };
  $('cpRedo').onclick = () => { if (!cFut.length) return; sfx.click(); cHist.push(CE); CE = cFut.pop(); capKeep(); };
  $('cpOrig').onclick = () => { sfx.click(); capPut(CP.orig(CE.i)); };
  $('cpDel').onclick = () => { sfx.click(); const t = CP.enc(CE); save.cvCol = save.cvCol.filter(x => x !== t); save.cvDel = (save.cvDel || []).concat(t).slice(-60); persist(); capUi(); };
  $('cpBack').onclick = () => { sfx.click(); if (capFrom === 'prof') openProf(); else openShop('ca', true); };
  function drawSwatches() {
    const t = performance.now() / 1000;
    document.querySelectorAll('#shopList canvas').forEach(cv2 => {
      const g = cv2.getContext('2d'), pal = skinPalOf(cv2.dataset.sk, t), W2 = cv2.width, H2 = cv2.height; g.clearRect(0, 0, W2, H2); g.fillStyle = '#0a0e1f'; g.fillRect(0, 0, W2, H2);
      const pts = [[8, 44], [60, 44], [60, 16], [118, 16], [118, 44], [152, 44]];
      for (const [w, col, al] of [[12, pal[0], .22], [7, pal[0], .5], [3, pal[1], .95], [1.5, '#fff', 1]]) { g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
      g.globalAlpha = 1; if (artOk) { const ti = TINT.crystal_on[skinIdxOf(cv2.dataset.sk, t)]; if (ti) g.drawImage(ti, 136, 30, 28, 28); }
    });
  }
  $('bShop').onclick = () => { sfx.click(); openShop('en'); }; $('bStore').onclick = () => { sfx.click(); openShop('en'); }; ['en', 'co', 'li', 'ca'].forEach(t => $('sht_' + t).onclick = () => { sfx.click(); openShop(t, true); });
  document.addEventListener('click', e => { const l = e.target.closest('.lives'); if (l && !l.closest('#sShop')) { e.stopPropagation(); sfx.click(); closePop('pLevel'); closePop('pNoLife'); openShop('en'); return; } const c = e.target.closest('.coinchip'); if (c && !c.closest('#sShop')) { sfx.click(); openShop('co'); } }, true);
  $('shopBack').onclick = () => { sfx.click(); shopFrom === 'levels' ? buildLevels() : toTitle(); };
  setTimeout(updCoins, 300);
  function copyText(t) { try { if (window.LumoNative && window.LumoNative.copy) { window.LumoNative.copy(t); return; } } catch (e) { } try { navigator.clipboard.writeText(t); } catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } }
  // ---------- desafio diário: uma fase nova por dia, igual para todo mundo ----------
  Object.assign(TXT.pt, { daily: 'Desafio diário', dailyDone: 'Feito hoje! Volte amanhã', streak: 'Sequência: {n} dia(s)', dailyOff: 'Sem internet para baixar o desafio de hoje.', dailyBy: 'Fase de hoje' });
  Object.assign(TXT.en, { daily: 'Daily challenge', dailyDone: 'Done today! Come back tomorrow', streak: 'Streak: {n} day(s)', dailyOff: 'No internet to download today\'s challenge.', dailyBy: "Today's level" });
  const DAILY_URL = 'https://saulowesley69-create.github.io/swserver/lumo/daily.json';
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dayNum = ds => Math.floor(Date.parse(ds + 'T12:00:00Z') / 864e5);
  save.dly = save.dly || { last: '', streak: 0 };
  let DPOOL = null; try { DPOOL = JSON.parse(localStorage.getItem('lumo_daily') || 'null'); } catch (e) { }
  async function loadDaily() { try { const ctl = new AbortController(); setTimeout(() => ctl.abort(), 10000); const r = await fetch(DAILY_URL + '?d=' + today(), { signal: ctl.signal }); const j = await r.json(); if (j && Array.isArray(j.levels) && j.levels.length) { DPOOL = j; try { localStorage.setItem('lumo_daily', JSON.stringify(j)); } catch (e) { } } } catch (e) { } dailyBtn(); }
  function dailyBtn() { const b = $('bDaily'); if (!b) return; const done = save.dly.last === today(); b.querySelector('.dl1').textContent = T('daily'); b.querySelector('.dl2').textContent = done ? T('dailyDone') : (save.dly.streak ? T('streak').replace('{n}', save.dly.streak) : ''); b.classList.toggle('done', done); }
  function dailyLevel() { if (!DPOOL) return null; const n = DPOOL.levels.length, i = ((dayNum(today()) - dayNum(DPOOL.start || '2026-12-25')) % n + n) % n; const d = LV.decode(DPOOL.levels[i]); return d.L ? { L: d.L, i } : null; }
  function playDaily() { if (save.dly.last === today()) { toast(T('dailyDone')); return; } const d = dailyLevel(); if (!d) { toast(T('dailyOff')); loadDaily(); return; } mode = 'daily'; startLevel(d.L, d.i % 90); }
  function dailyWin(stars) {
    const t = today(), y = new Date(Date.now() - 864e5), yd = y.getFullYear() + '-' + String(y.getMonth() + 1).padStart(2, '0') + '-' + String(y.getDate()).padStart(2, '0');
    if (save.dly.last === t) return 0; save.dly.streak = save.dly.last === yd ? save.dly.streak + 1 : 1; save.dly.last = t;
    const g = Math.max(5, 20 + stars * 10 + Math.min(save.dly.streak, 10) * 5 - hintsN * 4); save.coins += g; persist(); return g;
  }
  $('bDaily').onclick = () => { sfx.click(); playDaily(); };
  setTimeout(loadDaily, 800); setTimeout(dailyBtn, 300);
  // ---------- menus ----------
  // ---------- mapa das fases (estilo trilha, de baixo pra cima) ----------
  const WH = [190, 135, 320, 45, 18, 275, 165, 222, 85, 0]; // matiz de cada mundo (1 = cor padrão do jogo)
  const WBG = w => w === 0 ? '#12163a' : w === 9 ? '#24243a' : 'hsl(' + WH[w] + ',42%,14%)';
  const WNODE = WH.map((h, w) => w === 0 ? '#35c8ff' : w === 9 ? '#e8ecff' : 'hsl(' + h + ',82%,56%)');
  const SEC = 1350, STEP = 82, FIRST = 110;
  function mapPos(i) { const w = Math.floor(i / PER_WORLD), k = i % PER_WORLD, nW = Math.ceil(LV.TOTAL / PER_WORLD); const yb = w * SEC + FIRST + k * STEP; return { x: 180 + 72 * Math.sin(i * 0.95 + 0.6), y: nW * SEC - yb }; }
  let MAPC = null;
  // parte pesada do mapa (fundo, blocos, trilha, placas): feita uma vez só, na tela de carregamento
  function mapStatic() {
    const g = $('lvgrid'); g.innerHTML = ''; g.className = 'map'; const nW = Math.ceil(LV.TOTAL / PER_WORLD), H = nW * SEC;
    const sc = Math.min(document.documentElement.clientWidth || innerWidth, 560) / 360; g.style.width = 360 * sc + 'px'; g.style.height = H * sc + 'px';
    const inner = document.createElement('div'); inner.className = 'mapin'; inner.style.transform = 'scale(' + sc + ')'; inner.style.height = H + 'px'; g.appendChild(inner);
        { const st = []; for (let w = 0; w < nW; w++) { const y0 = (w * SEC) / H * 100, y1 = ((w + 1) * SEC) / H * 100; st.push(WBG(w) + ' ' + (y0 + 3).toFixed(2) + '%', WBG(w) + ' ' + (y1 - 3).toFixed(2) + '%'); } inner.style.background = 'linear-gradient(to top,' + st.join(',') + ')'; }
    { let sd = 7; const rnd = () => (sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296, ON = ['crystal_on', 'mirror_a', 'mirror_fixed', 'crystal_off', 'mirror_b'];
      const used = new Set(), cell = (x, y) => Math.round(x / 30) + ',' + Math.round(y / 30), dpr2 = 1;
      for (let w = 0; w < nW; w++) {
        const cv2 = document.createElement('canvas'); cv2.className = 'mdc'; cv2.width = Math.round(360 * dpr2); cv2.height = Math.round(SEC * dpr2); cv2.style.top = (H - (w + 1) * SEC) + 'px'; const c = cv2.getContext('2d'); c.imageSmoothingEnabled = false; c.scale(dpr2, dpr2);
        const T0 = (WT && WT[w]) || { tile: IMG.tile, wall: IMG.wall }, f = WFILT(w), base = H - (w + 1) * SEC;
        const draw1 = (img, x, y, a, tint) => { if (!img || !img.width) return; c.globalAlpha = a; if (tint && f !== 'none') c.filter = f; c.drawImage(img, x, y - base, 30, 30); c.filter = 'none'; };
        for (let k = 0; k < 16; k++) { const left = k % 2 === 0, bx = left ? 4 + Math.floor(rnd() * 2) * 30 : 266 + Math.floor(rnd() * 2) * 30, by = Math.round((H - w * SEC - 70 - rnd() * (SEC - 140)) / 30) * 30, cols = 1 + Math.floor(rnd() * 2), rows = 1 + Math.floor(rnd() * 3);
          let ok = true; for (let cx = -1; cx <= cols; cx++) for (let cy = -1; cy <= rows; cy++) if (used.has(cell(bx + cx * 30, by + cy * 30))) ok = false; if (!ok) continue;
          for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) { const x = bx + cx * 30, y = by + cy * 30; used.add(cell(x, y)); const r = rnd(); draw1(r < .78 ? T0.tile : T0.wall, x, y, .5);
            if (r < .78 && rnd() < .4) draw1(IMG[ON[Math.floor(rnd() * ON.length)]], x, y, .75, true); }
        }
        inner.appendChild(cv2);
      } }
    // trilha
    const pts = []; for (let i = 0; i < LV.TOTAL; i++) pts.push(mapPos(i));
    // pontos da trilha (curva suave entre as fases); o desenho é feito carimbando as peças de img/map/trilha_*.png
    const way = []; for (let i = 1; i < pts.length; i++) { const p0 = pts[Math.max(0, i - 2)], p1 = pts[i - 1], p2 = pts[i], p3 = pts[Math.min(pts.length - 1, i + 1)], ax = p1.x + (p2.x - p0.x) / 6, ay = p1.y + (p2.y - p0.y) / 6, bx = p2.x - (p3.x - p1.x) / 6, by = p2.y - (p3.y - p1.y) / 6; for (let k = 0; k < 30; k++) { const t = k / 30, u = 1 - t; way.push([(u * u * u * p1.x + 3 * u * u * t * ax + 3 * u * t * t * bx + t * t * t * p2.x) / 3, (u * u * u * p1.y + 3 * u * u * t * ay + 3 * u * t * t * by + t * t * t * p2.y) / 3]); } } way.push([pts[pts.length - 1].x / 3, pts[pts.length - 1].y / 3]);
    const road = []; for (let w = 0; w < nW; w++) { const cv2 = document.createElement('canvas'); cv2.className = 'mdc'; cv2.width = 120; cv2.height = SEC / 3; cv2.style.top = (H - (w + 1) * SEC) + 'px'; inner.appendChild(cv2); road.push(cv2.getContext('2d')); }
    // placas dos mundos
    for (let w = 0; w < nW; w++) { const pl = document.createElement('div'); pl.className = 'mplate'; pl.style.top = (H - w * SEC - 62) + 'px'; pl.innerHTML = T('world').toUpperCase() + ' ' + (w + 1); pl.style.borderImageSource = 'url(img/ui/placa_' + w % WNODE.length + '.png)'; inner.appendChild(pl); }
    const nodes = document.createElement('div'); nodes.className = 'mnodes'; inner.appendChild(nodes);
    nodes.onclick = e => { const b = e.target.closest('.mn'); if (!b || b.classList.contains('lock')) return; sfx.click(); levelPop(+b.dataset.i); };
    MAPC = { sc, pts, H, way, road, nodes, w: document.documentElement.clientWidth, lang: save.lang };
  }
  const ROAD = {}; const roadOk = Promise.all(['borda', 'base', 'base_on', 'pedra', 'pedra_on'].map(n => new Promise(ok => { const im = ROAD[n] = new Image(); im.onload = im.onerror = ok; im.src = 'img/map/trilha_' + n + '.png'; })));
  function mapRoad(un) {
    if (MAPC.un === un) return; const M = MAPC; M.un = un;
    roadOk.then(() => {
      const h = SEC / 3, nW = M.road.length, lim = un * 30; M.road.forEach(g => g.clearRect(0, 0, 120, h));
      const put = (im, p, dy) => { const x = Math.round(p[0] - im.width / 2), y = Math.round(p[1] - im.width / 2 + dy); for (let r = Math.floor(y / h); r <= Math.floor((y + im.height) / h); r++) { const g = M.road[nW - 1 - r]; if (g) g.drawImage(im, x, y - r * h); } };
      for (const p of M.way) put(ROAD.borda, p, 1); for (const p of M.way) put(ROAD.borda, p, 0);
      M.way.forEach((p, i) => { if (i > lim) put(ROAD.base, p, 0); }); M.way.forEach((p, i) => { if (i <= lim) put(ROAD.base_on, p, 0); });
      M.way.forEach((p, i) => { const k = i % 30; if (k === 10 || k === 20) put(i <= lim ? ROAD.pedra_on : ROAD.pedra, p, 0); });
    });
  }
  function buildLevels() {
    if (!MAPC || MAPC.w !== document.documentElement.clientWidth || MAPC.lang !== save.lang) mapStatic();
    const g = $('lvgrid'), un = unlocked(), { sc, pts } = MAPC; mapRoad(un);
    const LOCK = '<img class="ic" src="img/ui/ic_cadeado.png" alt="">';
    let html = ''; for (let i = 0; i < LV.TOTAL; i++) { const p = pts[i], st = starsOf(i);
      html += '<button class="mn' + (i > un ? ' lock' : '') + (i === un ? ' cur' : '') + (st === 3 ? ' full' : '') + '" data-i="' + i + '" style="left:' + p.x + 'px;top:' + p.y + 'px;--no:url(img/ui/fase_' + (i > un ? 'travada' : world(i) % WNODE.length + (st === 3 ? '_3' : '')) + '.png)"><span class="mnum">' + (i > un ? LOCK : (i + 1)) + '</span>' + (i < un || st ? '<span class="mst">' + [0, 1, 2].map(k => '<img src="img/star_' + (k < st ? 'on' : 'off') + '.png" alt="">').join('') + '</span>' : '') + (isTimed(i) ? '<img class="mclk" src="img/clock.png" alt="">' : '') + (i === un ? '<img class="mav" src="img/crystal_on.png" alt="">' : '') + '</button>'; }
    MAPC.nodes.innerHTML = html;
    let tot = 0; for (let i = 0; i < LV.TOTAL; i++) tot += starsOf(i); $('tLevels').innerHTML = '<span class="lives"></span>' + ' <span class="mtot"><img src="img/star_on.png" alt="">' + tot + '/' + LV.TOTAL * 3 + '</span>'; livesUi();
    show('lv'); screen = 'levels'; const scr = $('lv'); requestAnimationFrame(() => { scr.scrollTop = g.offsetTop + pts[un].y * sc - scr.clientHeight * .55; });
  }
  function toTitle() { screen = 'title'; applyLang(); show('sTitle'); }
  window.lumoBack = function () { const op = $('pAsk').classList.contains('on') ? $('pAsk') : document.querySelector('.pop.on:not(.load)'); if (op) { if (op.id === 'pOut') $('omQuit').click(); else if (op.id === 'pQuit') $('qNo').click(); else op.classList.remove('on'); return true; } if ($('pLoad').classList.contains('on')) return true; if (screen === 'game') { openPause(); return true; } if (screen === 'pause') { closePause(); return true; } if (screen === 'win') { winBack(); return true; } if (screen === 'code') { closeCode(); return true; } if (screen === 'my') { toTitle(); return true; } if (screen === 'editor') { edLeave(); return true; } if (screen === 'levels') { toTitle(); return true; } if (screen === 'cap') { $('cpBack').click(); return true; } if (screen === 'comm' || screen === 'prof' || screen === 'shop') { $('shopBack').click(); return true; } if (screen === 'wipe') { closeWipe(); return true; } if (screen === 'ach') { openSet(setFrom); return true; } if (screen === 'pub') { closePub(); return true; } if (screen === 'settings') { closeSet(); return true; } return false; };
  function openSet(from) { setFrom = from; wipeArmed = false; screen = 'settings'; const A = window.LumoAds; $('bPriv').style.display = (A && A.privacyRequired && A.privacyRequired()) ? '' : 'none'; applyLang(); $('bAch').textContent = T('achs'); show('sSet'); }
  function closeSet() { wipeArmed = false; if (setFrom === 'pause') openPause(); else toTitle(); }
  function openPause() { if (won) return; screen = 'pause'; limHud(); $('bToLevels').textContent = mode === 'test' ? T('editor') : mode === 'custom' ? T('mine') : mode === 'online' ? T('comm') : mode === 'daily' ? T('back') : T('levels'); $('bReport').style.display = mode === 'online' ? '' : 'none'; $('bReport').textContent = T('report'); show('sPause'); }
  function winBack() { if (mode === 'test') openEditor(); else if (mode === 'custom') openMy(); else if (mode === 'online') openComm(commTab); else if (mode === 'daily') { toTitle(); dailyBtn(); } else buildLevels(); }
  function closePause() { screen = 'game'; show(null); limHud(); if (MV.lim && !won && movesLeft() <= 0) setTimeout(outOfMoves, 300); }

  $('bPlay').onclick = () => { ac(); sfx.click(); buildLevels(); levelPop(unlocked()); };
  $('bLevels').onclick = () => { ac(); sfx.click(); buildLevels(); };
  $('lvback').onclick = () => { sfx.click(); toTitle(); };
  // volumes: − e +, tocar ou arrastar na barra, e tocar no ícone pra silenciar
  Object.assign(TXT.pt, { volM: 'Música', volS: 'Efeitos' }); Object.assign(TXT.en, { volM: 'Music', volS: 'Effects' });
  function volSet(k, v) { v = Math.max(0, Math.min(10, v)); const old = k === 'vm' ? volM() : volS(); if (v === old) return; save[k] = v; if (k === 'vm') save.music = v > 0; else save.sound = v > 0; ac(); volApply(); volUi(); if (k === 'vs') sfx.click(); persist(); }
  function volUi() { for (const [id, k, v, on] of [['vSnd', 'vs', volS(), 'azul']]) { const e = $(id); e.querySelector('.vt').textContent = T(k === 'vm' ? 'volM' : 'volS'); e.classList.toggle('mudo', v <= 0); e.querySelectorAll('.vseg img').forEach((m, i) => { m.src = 'img/ui/vol_' + (i < v ? on : 'vazio') + '.png'; }); e.querySelector('.vn').textContent = v; } }
  for (const [id, k] of [['vSnd', 'vs']]) { const e = $(id), sg = e.querySelector('.vseg'), val = () => k === 'vm' ? volM() : volS(); let ant = val() || 6;
    sg.innerHTML = '<img src="img/ui/vol_vazio.png" alt="" draggable="false">'.repeat(10);
    e.querySelector('.vmenos').onclick = () => volSet(k, val() - 1); e.querySelector('.vmais').onclick = () => volSet(k, val() + 1);
    e.querySelector('.vi').onclick = () => { if (val() > 0) { ant = val(); volSet(k, 0); } else volSet(k, ant); };
    const pos = ev => { const r = sg.getBoundingClientRect(); volSet(k, Math.ceil((ev.clientX - r.left) / r.width * 10)); }; let dn = false;
    sg.addEventListener('pointerdown', ev => { dn = true; try { sg.setPointerCapture(ev.pointerId); } catch (e) { } pos(ev); }); sg.addEventListener('pointermove', ev => { if (dn) pos(ev); }); for (const x of ['pointerup', 'pointercancel']) sg.addEventListener(x, () => { dn = false; }); }
  $('bSettings').onclick = () => { sfx.click(); openSet('title'); };
  $('bToSet').onclick = () => { sfx.click(); openSet('pause'); };
  $('setback').onclick = () => { sfx.click(); closeSet(); };
  $('bVibr').onclick = () => { save.vibr = save.vibr === false; persist(); sfx.click(); buzz(30); applyLang(); };
  $('bPriv').onclick = () => { try { window.LumoAds.privacyOptions(); } catch (e) { } };
  Object.assign(TXT.pt, { wipeT: 'Apagar progresso?', wipeMsg: 'Isso apaga TODAS as estrelas e fases que você passou. Não dá pra desfazer! Para confirmar, digite APAGAR:', wipeWord: 'APAGAR', wipeBtn: 'Apagar tudo', wipeNo: 'Digite APAGAR certinho para confirmar.' });
  Object.assign(TXT.en, { wipeT: 'Erase progress?', wipeMsg: 'This erases ALL your stars and beaten levels. It cannot be undone! To confirm, type DELETE:', wipeWord: 'DELETE', wipeBtn: 'Erase everything', wipeNo: 'Type DELETE exactly to confirm.' });
  $('bWipe').onclick = () => { sfx.click(); $('tWipe').textContent = T('wipeT'); $('wipeMsg').textContent = T('wipeMsg'); $('wipeIn').value = ''; $('wipeIn').placeholder = T('wipeWord'); $('bWipeOk').textContent = T('wipeBtn'); $('bWipeNo').textContent = T('cancel'); $('sWipe').classList.add('on'); prevScreen = screen; screen = 'wipe'; };
  function closeWipe() { $('sWipe').classList.remove('on'); screen = prevScreen; }
  $('bWipeNo').onclick = () => { sfx.click(); closeWipe(); };
  $('bWipeOk').onclick = () => { if ($('wipeIn').value.trim().toUpperCase() !== T('wipeWord')) { sfx.err(); toast(T('wipeNo')); return; } runClear(); if (setFrom === 'pause') { setFrom = 'title'; L = null; } save.stars = []; save.wins = 0; save.tips = {}; save.lastAd = 0; save.nh = {}; save.wipeAt = Date.now(); persist(); cloudSave(true); sfx.click(); closeWipe(); applyLang(); toast(T('wiped')); };
  $('bTut').onclick = () => { sfx.click(); for (const k of ['t0', 't1', 't2', 'tF', 'tR', 'tO', 'tW', 'tS', 'tB', 'tT', 'tP', 'tI', 'tX', 'tD', 'tG']) delete save.tips[k]; persist(); toast(T('tutOn')); };
  $('bLang').onclick = () => { save.lang = save.lang === 'pt' ? 'en' : 'pt'; persist(); sfx.click(); applyLang(); };
  $('bMenu').onclick = () => { sfx.click(); openPause(); };
  $('bResume').onclick = () => { sfx.click(); closePause(); };
  // sair ou recomeçar no meio da fase: avisa e gasta 1 energia (sem nenhuma jogada feita, sai de graça)
  Object.assign(TXT.pt, { qT: 'Sair da fase?', qS: 'Você perde 1 energia e o que já fez nesta fase.', qNo: 'Continuar jogando', qYes: 'Sair (-1 energia)', qrT: 'Recomeçar?', qrS: 'Recomeçar do zero gasta 1 energia.', qrYes: 'Recomeçar (-1 energia)' });
  Object.assign(TXT.en, { qT: 'Leave level?', qS: 'You lose 1 energy and your progress in this level.', qNo: 'Keep playing', qYes: 'Leave (-1 energy)', qrT: 'Restart?', qrS: 'Restarting costs 1 energy.', qrYes: 'Restart (-1 energy)' });
  let quitGo = null;
  function askQuit(go, re) { quitGo = go; $('qT').textContent = T(re ? 'qrT' : 'qT'); $('qS').textContent = T(re ? 'qrS' : 'qS'); $('qNo').textContent = T('qNo'); $('qYes').textContent = T(re ? 'qrYes' : 'qYes'); if (TM.lim) $('stage').classList.add('blind'); openPop('pQuit'); }
  $('qNo').onclick = () => { sfx.click(); quitGo = null; closePop('pQuit'); if (screen === 'pause') closePause(); else limHud(); };
  $('qYes').onclick = () => { const f = quitGo; quitGo = null; closePop('pQuit'); if (!f) return; sfx.zap(); runClear(); loseLife(); f(); };
  const leave = go => { sfx.click(); if (mode === 'main' && begun() && !won) askQuit(go); else { runClear(); go(); } };
  $('bToLevels').onclick = () => leave(winBack);
  $('bToTitle').onclick = () => leave(toTitle);
  $('bUndo').onclick = doUndo; $('bReset').onclick = doReset; $('bHint').onclick = askHint;
  $('bNext').onclick = () => { sfx.click(); if (mode === 'test') openPub(ED.id); else if (mode === 'online') rndPlay($('bNext')); else next(); };
  $('bAgain').onclick = () => { sfx.click(); if (mode === 'test') { ED = null; openMy(); } else if (mode === 'main') { if (lives() <= 0) { buildLevels(); showNoLives(); return; } loadingTo(cur); } else startLevel(L, cur); };
  $('bWinBack').onclick = () => { sfx.click(); winBack(); };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); tap(e); });

  // ---------- desenho ----------
  function layout() {
    const st = $('stage').getBoundingClientRect(); dpr = Math.min(3, (window.devicePixelRatio || 1) * (window.LUMO_ZOOM || 1)); W = st.width; H = st.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (!L) return; const pad = 14, cs = Math.floor(Math.min((W - pad * 2) / L.w, (H - pad * 2) / L.h)); lay = { cs, ox: Math.round((W - cs * L.w) / 2), oy: Math.round((H - cs * L.h) / 2) };
  }
  window.addEventListener('resize', () => setTimeout(layout, 50));
  function burst(x, y, n) { const c = skinPal()[1]; for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, v = .8 + Math.random() * 2.2; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .5 + Math.random() * .5, c }); } }
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

  // ---------- arte (feita no Gemini) ----------
  const IMG = {}, TINT = {}, HUE = [0, 125, -95, -145, -185, 75]; let artOk = false;
  (function () { const names = ['mirror_a', 'mirror_b', 'mirror_fixed', 'mirror_rot', 'crystal_off', 'crystal_on', 'emitter', 'orb', 'wall', 'tile', 'star_on', 'star_off']; let n = 0;
    names.forEach(k => { const im = new Image(); im.onload = () => { bootStep(); if (++n === names.length) { artOk = true; makeTints(); } }; im.onerror = bootStep; im.src = 'img/' + k + '.png'; IMG[k] = im; }); })();
  const WFILT = w => w === 0 ? 'none' : w === 9 ? 'grayscale(1) brightness(1.3)' : 'hue-rotate(' + (WH[w] - 190) + 'deg)';
  let WT = null; // cores dos blocos escolhidas pelo criador da fase (arquivos em img/blocos)
  const BLK = {}, blk = (n, i) => { if (!i) return null; const k = n + '_' + i, im = BLK[k] || (BLK[k] = Object.assign(new Image(), { src: 'img/blocos/' + k + '.png' })); return im.complete && im.width ? im : null; };
  const BLKBG = [0, 215, 187, 162, 130, 90, 50, 27, 0, 342, 310, 270, 25, -1, -1, 234];
  const curT = () => mode !== 'main' && L && (L.ck || L.cj) ? { tile: blk('piso', L.ck) || IMG.tile, wall: blk('parede', L.cj) || IMG.wall } : (WT && WT[mode === 'main' ? world(cur) : 0]) || { tile: IMG.tile, wall: IMG.wall };
  function makeTints() { setTimeout(() => { try { mapStatic(); } catch (e) { } bootStep(); }, 0); WT = WH.map((h, w) => { const o = {}; for (const k of ['tile', 'wall']) { const c = document.createElement('canvas'); c.width = IMG[k].width; c.height = IMG[k].height; const g = c.getContext('2d'); g.filter = WFILT(w); g.drawImage(IMG[k], 0, 0); o[k] = c; } return o; });
    for (const k of ['crystal_on', 'emitter']) { TINT[k] = HUE.map(h => { const c = document.createElement('canvas'); c.width = IMG[k].width; c.height = IMG[k].height; const g = c.getContext('2d'); if (h) g.filter = 'hue-rotate(' + h + 'deg)'; g.drawImage(IMG[k], 0, 0); return c; }); } }
  
  function spr(c, img, cx, cy, k, ang, flip) { const sz = k || 1; c.save(); c.translate(cx, cy); if (ang) c.rotate(ang); if (flip) c.scale(-1, 1); c.drawImage(img, -sz / 2, -sz / 2, sz, sz); c.restore(); }
  const pxr = (c, x, y, w, h) => c.fillRect(x / PX, y / PX, w / PX, h / PX);
  function arrowPx(c, cx, cy, ang, col) { c.save(); c.translate(cx, cy); c.rotate(ang); for (const pass of [0, 1]) { c.fillStyle = pass ? col : '#0a1230'; for (let i = 0; i < 8; i++) { const hh = Math.floor((7 - i) / 2) + (pass ? 0 : 1); pxr(c, 9 + i - (pass ? 0 : 1), -hh, pass ? 1 : 3, 2 * hh + 1); } } c.restore(); }
  function mirrorSprite(c, t, kind, alpha) { const base = kind === 1 ? IMG.mirror_fixed : kind === 2 ? IMG.mirror_rot : (t === 1 ? IMG.mirror_a : IMG.mirror_b); const flip = kind ? t === 2 : false; c.save(); c.globalAlpha = alpha == null ? 1 : alpha; spr(c, base, .5, .5, 1, 0, flip); c.restore(); }

  // texturas novas feitas com IA (porta, botao, alavanca, barreiras, espelho duplo)
  const AI = {}; let aiOk = false, ICONING = false;
  (function () { const ns = ['splitter', 'button', 'door', 'lever', 'gate_g', 'gate_p']; let n = 0;
    ns.forEach(k => { const im = new Image(); im.onload = () => { if (++n === ns.length) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.filter = 'hue-rotate(125deg) saturate(1.2)'; g.drawImage(AI.button, 0, 0); AI.button_on = c; aiOk = true; for (const k2 in ICON) delete ICON[k2]; try { if (screen === 'editor') edTools(); } catch (e) { } } }; im.src = 'img/ai_' + k + '.png'; AI[k] = im; }); })();
  function aiSpecial(c, ch, mine) {
    const A = (img, al, flip) => { c.save(); c.globalAlpha *= al; spr(c, img, .5, .5, 1, 0, flip); c.restore(); };
    if (ch === 'S' || ch === 'Z') { A(AI.splitter, 1, ch === 'Z'); if (mine) { c.fillStyle = '#7af0ff'; const u = 1 / 16; for (const [x, y, w, h] of [[0, 0, 4, 1], [0, 0, 1, 4], [12, 15, 4, 1], [15, 12, 1, 4]]) c.fillRect(x * u, y * u, w * u, h * u); } return true; }
    if (ch === 'b') { A(sim && sim.btn ? AI.button_on : AI.button, 1); return true; }
    if (ch === 'D') { A(AI.door, sim && sim.open ? .22 : 1); return true; }
    if (ch === 'T') { A(AI.lever, 1, !!(sim && sim.on)); return true; }
    if (ch === 'E') { A(AI.gate_g, ICONING || (sim && sim.on) ? 1 : .22); return true; }
    if (ch === 'F') { A(AI.gate_p, sim && sim.on ? .22 : 1); return true; }
    return false;
  }
  // pecas novas, desenhadas em pixel (grade 16x16 por casa)
  function special(c, ch, now, mine, cx, cy) {
    if (aiOk && aiSpecial(c, ch, mine)) return;
    const u = 1 / 16, R = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x * u, y * u, w * u, h * u); };
    c.save();
    if (ch in LV.ONEWAY) {
      R(1, 1, 14, 14, '#16304a'); R(1, 1, 14, 1, '#2c5a80'); R(1, 14, 14, 1, '#0b1a2a');
      c.translate(.5, .5); c.rotate(LV.ONEWAY[ch] * Math.PI / 2); c.translate(-.5, -.5);
      const off = Math.floor((now / 160) % 4);
      for (const bx of [2, 8]) { const x0 = bx + off - 1; for (let k = 0; k < 4; k++) { R(x0 + k, 4 + k, 2, 1, '#59e3ff'); R(x0 + k, 11 - k, 2, 1, '#59e3ff'); } }
    } else if (ch === 'S' || ch === 'Z') {
      if (ch === 'Z') { c.translate(1, 0); c.scale(-1, 1); }
      R(1, 1, 14, 14, mine ? 'rgba(60,200,255,.18)' : 'rgba(120,60,140,.35)'); if (mine) { R(1, 1, 3, 1, '#7af0ff'); R(1, 1, 1, 3, '#7af0ff'); R(12, 14, 3, 1, '#7af0ff'); R(14, 12, 1, 3, '#7af0ff'); }
      for (let k = 0; k < 14; k++) { R(1 + k, 13 - k, 3, 2, '#ff6fd8'); R(1 + k, 14 - k, 2, 1, '#ffd6f6'); R(3 + k, 14 - k, 1, 1, '#9a2f8a'); }
      for (let k = 2; k < 14; k += 4) R(k, 15 - k, 1, 1, '#ffffff');
      R(1, 1, 2, 2, '#ff6fd8'); R(13, 13, 2, 2, '#ff6fd8');
    } else if (ch === 'R') {
      R(1, 1, 14, 14, '#1e3a2a'); R(1, 1, 14, 1, '#3e7a52'); R(1, 14, 14, 1, '#0e1e14');
      c.translate(.5, .5); c.rotate((now / 2400) % 1 * 0); c.translate(-.5, -.5);
      const G = '#7dffb0', D2 = '#2fae66';
      R(4, 4, 6, 2, G); R(10, 4, 2, 2, G); R(10, 6, 2, 5, G); R(8, 9, 6, 1, G); R(9, 10, 4, 1, G); R(10, 11, 2, 1, G); R(4, 6, 2, 1, D2); R(12, 6, 1, 4, D2);
    } else if (ch === 'P' || ch === 'Q') {
      const A = ch === 'P' ? ['#2fd6ff', '#9af0ff', '#0d4a66'] : ['#ff9a2f', '#ffd29a', '#663a0d'], f = Math.floor(now / 120) % 4;
      R(3, 2, 10, 12, A[2]); R(2, 3, 12, 10, A[2]);
      R(4, 3, 8, 1, A[0]); R(4, 12, 8, 1, A[0]); R(3, 4, 1, 8, A[0]); R(12, 4, 1, 8, A[0]);
      R(5, 5, 6, 6, '#05080f'); const sp = [[6, 6], [9, 6], [9, 9], [6, 9]]; R(sp[f][0], sp[f][1], 1, 1, A[1]); R(sp[(f + 2) % 4][0], sp[(f + 2) % 4][1], 1, 1, A[0]); R(7, 7, 2, 2, A[1]);
    } else if (ch === 'G') {
      const on = sim && sim.goal, f = Math.floor(now / 200) % 2;
      R(1, 1, 14, 14, '#141a2e'); R(1, 1, 14, 1, '#3a4468'); R(1, 14, 14, 1, '#0a0e1a'); R(1, 1, 1, 14, '#3a4468'); R(14, 1, 1, 14, '#0a0e1a');
      R(4, 4, 8, 8, on ? '#7dffb0' : '#2a3352'); R(5, 5, 6, 6, on ? '#e8fff0' : '#141a2e'); R(6, 6, 4, 4, on ? (f ? '#7dffb0' : '#c6ffd9') : '#3a4468');
      for (const [qx, qy] of [[2, 2], [12, 2], [2, 12], [12, 12]]) R(qx, qy, 2, 2, on ? '#7dffb0' : '#59e3ff');
    } else if (ch === 'X') {
      const n = sim && sim.xl ? (sim.xl[cx + ',' + cy] || 0) : 0;
      R(2, 2, 12, 12, 'rgba(255,255,255,.06)'); R(2, 2, 12, 1, '#ffd84a'); R(2, 13, 12, 1, '#ffd84a'); R(2, 2, 1, 12, '#ffd84a'); R(13, 2, 1, 12, '#ffd84a');
      if (artOk) { spr(c, n >= 1 ? TINT.crystal_on[pw(cur)] || IMG.crystal_on : IMG.crystal_off, .34, .5, .55); spr(c, n >= 2 ? TINT.crystal_on[pw(cur)] || IMG.crystal_on : IMG.crystal_off, .66, .5, .55); }
    } else if (ch === 'T') {
      const on = sim && sim.on;
      R(3, 10, 10, 4, '#2a2f48'); R(3, 10, 10, 1, '#4a5278');
      if (on) { R(9, 4, 2, 6, '#c9cfe6'); R(9, 3, 3, 2, '#ffd84a'); } else { R(5, 4, 2, 6, '#c9cfe6'); R(4, 3, 3, 2, '#7a8299'); }
      R(6, 11, 4, 2, on ? '#ffd84a' : '#555b75');
    } else if (ch === 'E' || ch === 'F') {
      const closed = ch === 'E' ? (sim && sim.on) : !(sim && sim.on), col = ch === 'E' ? ['#3dff8a', '#c4ffd9', '#0f4a28'] : ['#b06bff', '#e2c9ff', '#2e1250'];
      R(1, 1, 14, 2, col[2]); R(1, 13, 14, 2, col[2]); R(1, 1, 2, 14, col[2]); R(13, 1, 2, 14, col[2]);
      if (closed) { for (const by of [4, 7, 10]) { R(3, by, 10, 2, col[0]); R(3, by, 10, 1, col[1]); } } else { R(3, 3, 10, 1, col[2]); R(3, 12, 10, 1, col[2]); }
    } else if (ch === 'b') {
      const on = sim && sim.btn;
      R(2, 2, 12, 12, '#2a2f48'); R(3, 3, 10, 10, '#4a5278'); R(3, 12, 10, 1, '#1a1e30');
      R(5, 5, 6, 6, on ? '#5dff8a' : '#ff5a6a'); R(5, 5, 6, 1, on ? '#c6ffd6' : '#ffb3ba'); R(6, 4, 4, 1, on ? '#5dff8a' : '#ff5a6a'); R(6, 11, 4, 1, on ? '#2c9e52' : '#a02c38');
    } else if (ch === 'D') {
      const open = sim && sim.open;
      R(1, 1, 14, 2, '#7a5a2a'); R(1, 13, 14, 2, '#7a5a2a'); R(1, 1, 2, 14, '#7a5a2a'); R(13, 1, 2, 14, '#7a5a2a');
      if (!open) { R(3, 3, 10, 10, '#3a2a14'); for (const bx of [4, 7, 10]) { R(bx, 3, 2, 10, '#ffb347'); R(bx, 3, 1, 10, '#ffe0a8'); } R(3, 7, 10, 2, '#c97f2a'); }
      else { R(3, 3, 10, 1, 'rgba(255,179,71,.4)'); R(3, 12, 10, 1, 'rgba(255,179,71,.4)'); }
    }
    c.restore();
  }
  function mirror(c, t, kind, alpha, pulse) {
    if (t >= 3) { c.save(); c.globalAlpha = alpha == null ? 1 : alpha; special(c, t === 3 ? 'S' : 'Z', 0, 1); c.restore(); return; }
    if (artOk) { mirrorSprite(c, t, kind, alpha); return; }
    const a = 0.2, b = 0.8; c.save(); c.globalAlpha = alpha == null ? 1 : alpha; c.lineCap = 'round';
    const col = kind === 1 ? '#8e9bbd' : kind === 2 ? '#ffd36a' : '#e6f6ff'; c.shadowColor = kind === 1 ? 'rgba(140,155,190,.5)' : kind === 2 ? 'rgba(255,200,90,.9)' : 'rgba(150,230,255,.95)'; c.shadowBlur = 10;
    c.strokeStyle = col; c.lineWidth = 0.11; c.beginPath(); if (t === 1) { c.moveTo(a, b); c.lineTo(b, a); } else { c.moveTo(a, a); c.lineTo(b, b); } c.stroke();
    c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.03; c.beginPath(); if (t === 1) { c.moveTo(a + .02, b - .02); c.lineTo(b - .02, a + .02); } else { c.moveTo(a + .02, a + .02); c.lineTo(b - .02, b - .02); } c.stroke();
    if (kind === 1) { c.fillStyle = '#c9d2ec'; for (const [px, py] of (t === 1 ? [[a, b], [b, a]] : [[a, a], [b, b]])) { c.beginPath(); c.arc(px, py, .055, 0, 6.283); c.fill(); } }
    if (kind === 2) { c.fillStyle = '#7a5410'; c.strokeStyle = '#ffe9a8'; c.lineWidth = .03; c.beginPath(); c.arc(.5, .5, .09, 0, 6.283); c.fill(); c.stroke(); }
    c.restore();
  }
  // o raio em pixel art: brilho, miolo branco e pontinhos correndo
  function beamPx(c, pts, grow, now, pal, wv) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const seg = (a, b, w, col, al) => { const h = w / 2, x0 = Math.round(Math.min(a[0], b[0]) * PX - h), x1 = Math.round(Math.max(a[0], b[0]) * PX + h), y0 = Math.round(Math.min(a[1], b[1]) * PX - h), y1 = Math.round(Math.max(a[1], b[1]) * PX + h); c.globalAlpha = al; c.fillStyle = col; c.fillRect(x0 / PX, y0 / PX, (x1 - x0) / PX, (y1 - y0) / PX); };
    for (const [w, col, al] of [[12 + wv * 2, pal[0], .22], [8, pal[0], .45], [4, pal[1], .95], [2, '#ffffff', 1]]) for (let k = 1; k < pts.length; k++) seg(pts[k - 1], pts[k], w, col, al);
    if (grow) { const tp = pts[pts.length - 1], q = 6 + 2 * Math.sin(now / 40); c.globalAlpha = .9; c.fillStyle = '#fff'; c.fillRect(Math.round(tp[0] * PX - q / 2), Math.round(tp[1] * PX - q / 2), q, q); c.globalAlpha = .35; c.fillStyle = pal[0]; c.fillRect(Math.round(tp[0] * PX - q), Math.round(tp[1] * PX - q), q * 2, q * 2); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#fff';
    let tot = 0; const sl = []; for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); sl.push(l); tot += l; }
    for (let d = (timeT * 2.6) % .8; d < tot; d += .8) { let r = d, k = 0; while (k < sl.length && r > sl[k]) { r -= sl[k]; k++; } if (k >= sl.length) break; const f = r / (sl[k] || 1), qx = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f, qy = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f; pxr(c, Math.round(qx * PX) - 1, Math.round(qy * PX) - 1, 2, 2); }
    c.restore();
  }
  function draw(now) {
    timeT = now / 1000; mctx.setTransform(dpr, 0, 0, dpr, 0, 0); mctx.clearRect(0, 0, W, H);
    if (!L || (screen !== 'game' && screen !== 'win' && screen !== 'pause' && screen !== 'out')) return;
    const pix = artOk, ctx = pix ? octx : mctx;
    if (pix) { const ow = L.w * PX, oh = L.h * PX; if (off.width !== ow || off.height !== oh) { off.width = ow; off.height = oh; } octx.imageSmoothingEnabled = false; octx.setTransform(PX, 0, 0, PX, 0, 0); octx.clearRect(0, 0, L.w, L.h); }
    const pal = skinPal(), cs = lay.cs; ctx.save(); if (!pix) { ctx.translate(lay.ox, lay.oy); ctx.scale(cs, cs); }
    // tabuleiro
    if (!pix) { ctx.fillStyle = 'rgba(255,255,255,.03)'; rr(ctx, -.08, -.08, L.w + .16, L.h + .16, .2); ctx.fill(); }
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { if (artOk) { ctx.globalAlpha = .6; spr(ctx, curT().tile, x + .5, y + .5, 1); ctx.globalAlpha = 1; } else { ctx.fillStyle = 'rgba(255,255,255,.04)'; ctx.strokeStyle = 'rgba(255,255,255,.06)'; ctx.lineWidth = .02; rr(ctx, x + .04, y + .04, .92, .92, .14); ctx.fill(); ctx.stroke(); } }
    // paredes, orbes, cristais
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const ch = L.cells[y][x]; let sx = 0, sy = 0; const sh = shake[x + ',' + y]; if (sh) { const k = now - sh; if (k < 300) { sx = Math.sin(k / 18) * .06 * (1 - k / 300); } else delete shake[x + ',' + y]; }
      ctx.save(); ctx.translate(x + sx, y + sy);
      if ('><v^SZbDRPQTEFXG'.indexOf(ch) >= 0) special(ctx, ch, now, 0, x, y);
      else if (artOk && ch === '#') { spr(ctx, curT().wall, .5, .5, 1); }
      else if (artOk && ch === 'o') { const hit = sim.hitOrb, p = .5 + .5 * Math.sin(timeT * 3 + x + y); if (hit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(.5, .5, .1, .5, .5, .9); g.addColorStop(0, 'rgba(255,60,80,.8)'); g.addColorStop(1, 'rgba(255,60,80,0)'); ctx.fillStyle = g; ctx.fillRect(-.5, -.5, 2, 2); ctx.restore(); } spr(ctx, IMG.orb, .5, .5, 1 + .04 * p + (hit ? .08 : 0)); }
      else if (artOk && ch === 'c') { const lit = !!sim.lit[x + ',' + y] && now >= (CR[x + ',' + y] || 0), p = .5 + .5 * Math.sin(timeT * 4 + x * 2); if (lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(.5, .5, .05, .5, .5, .75 + .1 * p); g.addColorStop(0, pal[0] + 'cc'); g.addColorStop(1, pal[0] + '00'); ctx.fillStyle = g; ctx.fillRect(-.4, -.4, 1.8, 1.8); ctx.restore(); spr(ctx, TINT.crystal_on[pw(cur)], .5, .5, 1 + .05 * p); } else spr(ctx, IMG.crystal_off, .5, .5, 1); }
      else if (ch === '#') { const g = ctx.createLinearGradient(0, 0, 0, 1); g.addColorStop(0, '#3a4468'); g.addColorStop(1, '#1f2644'); ctx.fillStyle = g; rr(ctx, .06, .06, .88, .88, .14); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.1)'; rr(ctx, .12, .12, .76, .14, .07); ctx.fill(); }
      else if (ch === 'o') { const hit = sim.hitOrb, p = .5 + .5 * Math.sin(timeT * 3 + x + y); const g = ctx.createRadialGradient(.42, .4, .04, .5, .5, .36); g.addColorStop(0, hit ? '#ffd0d0' : '#ff7a86'); g.addColorStop(1, hit ? '#ff1f3a' : '#5a0f22'); ctx.shadowColor = 'rgba(255,60,80,' + (hit ? .95 : .4 + .3 * p) + ')'; ctx.shadowBlur = hit ? 22 : 10; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(.5, .5, .3, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = .03; ctx.beginPath(); ctx.moveTo(.36, .36); ctx.lineTo(.64, .64); ctx.moveTo(.64, .36); ctx.lineTo(.36, .64); ctx.stroke(); }
      else if (ch === 'c') { const lit = !!sim.lit[x + ',' + y] && now >= (CR[x + ',' + y] || 0), p = .5 + .5 * Math.sin(timeT * 4 + x * 2); ctx.beginPath(); ctx.moveTo(.5, .12); ctx.lineTo(.82, .5); ctx.lineTo(.5, .88); ctx.lineTo(.18, .5); ctx.closePath(); if (lit) { ctx.shadowColor = pal[0]; ctx.shadowBlur = 20 + 8 * p; const g = ctx.createLinearGradient(.2, .1, .8, .9); g.addColorStop(0, '#ffffff'); g.addColorStop(1, pal[0]); ctx.fillStyle = g; } else { ctx.fillStyle = '#2a3560'; } ctx.fill(); ctx.shadowBlur = 0; ctx.lineWidth = .04; ctx.strokeStyle = lit ? '#fff' : '#58679c'; ctx.stroke(); ctx.beginPath(); ctx.moveTo(.5, .12); ctx.lineTo(.5, .88); ctx.moveTo(.18, .5); ctx.lineTo(.82, .5); ctx.lineWidth = .02; ctx.strokeStyle = lit ? 'rgba(255,255,255,.7)' : 'rgba(120,140,200,.5)'; ctx.stroke(); }
      ctx.restore();
    }
    // espelhos
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const t = M[y][x]; if (!t) continue; let sx = 0; const sh = shake[x + ',' + y]; if (sh && now - sh < 300) sx = Math.sin((now - sh) / 18) * .06; ctx.save(); ctx.translate(x + sx, y); mirror(ctx, t, MASK[y][x], 1); ctx.restore(); }
    // raio
    if (FX.length) { FX = FX.filter(q => { if (now >= q.at) { q.f(); return false; } return true; }); }
    const BAa = (now - BA.at) * BV / 1000;
    for (const be of BA.beams) { const pts = clipPts(be, BAa), grow = shownLen(be, BAa) < be.tot;
    if (pix && pts.length > 1) {
      beamPx(ctx, pts, grow, now, pal, won ? 1 + (Math.sin((now - winAt) / 120) > 0 ? 2 : 0) : 0);
    } else if (pts.length > 1) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) ctx.lineTo(pts[k][0], pts[k][1]); };
      const k = won ? 1 + .25 * Math.sin((now - winAt) / 120) : 1; ctx.strokeStyle = pal[0]; ctx.globalAlpha = .22; ctx.lineWidth = .34 * k; path(); ctx.stroke(); ctx.globalAlpha = .5; ctx.lineWidth = .15; path(); ctx.stroke(); ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = .05; path(); ctx.stroke();
      // pontinhos correndo pelo raio
      let tot = 0; const seg = []; for (let k2 = 1; k2 < pts.length; k2++) { const l = Math.hypot(pts[k2][0] - pts[k2 - 1][0], pts[k2][1] - pts[k2 - 1][1]); seg.push(l); tot += l; }
      ctx.fillStyle = '#fff'; for (let d = (timeT * 2.6) % .8; d < tot; d += .8) { let r = d, k2 = 0; while (k2 < seg.length && r > seg[k2]) { r -= seg[k2]; k2++; } if (k2 >= seg.length) break; const f = r / (seg[k2] || 1), px = pts[k2][0] + (pts[k2 + 1][0] - pts[k2][0]) * f, py = pts[k2][1] + (pts[k2 + 1][1] - pts[k2][1]) * f; ctx.globalAlpha = .85; ctx.beginPath(); ctx.arc(px, py, .045, 0, 6.283); ctx.fill(); }
      ctx.restore();
    }
    }
    // espelho de vidro: por cima do raio, um pouco transparente (o raio aparece por baixo)
    if (pix) for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) { const t = M[y][x]; if (!t) continue; ctx.save(); ctx.translate(x, y); mirror(ctx, t, MASK[y][x], .62); ctx.restore(); }
    // fonte de luz
    if (artOk) { const s0 = L.src; spr(ctx, TINT.emitter[pw(cur)], s0.x + .5, s0.y + .5, 1, s0.d * Math.PI / 2); arrowPx(ctx, s0.x + .5, s0.y + .5, s0.d * Math.PI / 2, pal[1]); } else { const s = L.src, ang = s.d * Math.PI / 2; ctx.save(); ctx.translate(s.x + .5, s.y + .5); ctx.rotate(ang); ctx.shadowColor = pal[0]; ctx.shadowBlur = 16; const g = ctx.createRadialGradient(0, 0, .02, 0, 0, .36); g.addColorStop(0, '#fff'); g.addColorStop(1, pal[0]); ctx.fillStyle = g; rr(ctx, -.32, -.32, .64, .64, .16); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = '#0a0e1f'; ctx.beginPath(); ctx.moveTo(.05, -.17); ctx.lineTo(.27, 0); ctx.lineTo(.05, .17); ctx.closePath(); ctx.fill(); ctx.restore(); }
    // dica
    if (hint && !won && M[hint.y][hint.x] !== hint.t) { const p = .5 + .5 * Math.sin(timeT * 5); ctx.save(); ctx.translate(hint.x, hint.y); const hc = hint.t ? '#ffd36a' : '#ff5a6a'; ctx.strokeStyle = hc; ctx.lineWidth = .06; ctx.shadowColor = hc; ctx.shadowBlur = 14; ctx.globalAlpha = .5 + .5 * p; rr(ctx, .05, .05, .9, .9, .16); ctx.stroke(); ctx.shadowBlur = 0; if (hint.t) mirror(ctx, hint.t, 0, .3 + .4 * p); else if (HX.complete) { ctx.globalAlpha = .7 + .3 * p; ctx.imageSmoothingEnabled = false; ctx.drawImage(HX, .22, .22, .56, .56); } ctx.restore(); }
    // particulas
    for (let k = parts.length - 1; k >= 0; k--) { const p = parts[k]; p.life -= 1 / 60; if (p.life <= 0) { parts.splice(k, 1); continue; } p.x += p.vx / 60; p.y += p.vy / 60; ctx.globalAlpha = Math.max(0, p.life * 1.6); if (p.ring) { ctx.strokeStyle = p.c; ctx.lineWidth = .05; ctx.beginPath(); ctx.arc(p.x, p.y, (.35 - p.life) * 1.6, 0, 6.283); ctx.stroke(); } else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, .05, 0, 6.283); ctx.fill(); } ctx.globalAlpha = 1; }
    ctx.restore();
    if (pix) { mctx.imageSmoothingEnabled = false; mctx.drawImage(off, 0, 0, off.width, off.height, lay.ox, lay.oy, L.w * cs, L.h * cs); }
    // dica de texto
    if (tipTxt && now < tipUntil) { const ctx = mctx; ctx.save(); ctx.font = '700 14px "Trebuchet MS",system-ui,sans-serif'; ctx.textAlign = 'center'; const words = tipTxt.split(' '), lines = []; let ln = ''; const mw = Math.min(W - 40, 330); for (const w of words) { const t = ln ? ln + ' ' + w : w; if (ctx.measureText(t).width > mw && ln) { lines.push(ln); ln = w; } else ln = t; } lines.push(ln); const bh = lines.length * 19 + 16, bw = mw + 22, by = Math.max(6, lay.oy - bh - 6); ctx.fillStyle = 'rgba(15,20,50,.92)'; ctx.strokeStyle = 'rgba(255,255,255,.2)'; rr(ctx, W / 2 - bw / 2, by, bw, bh, 14); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#eaf2ff'; lines.forEach((l, k) => ctx.fillText(l, W / 2, by + 24 + k * 19)); ctx.restore(); }
  }
  function loop(now) { tick(now); draw(now); if (screen === 'editor') edDraw(performance.now()); if (tut && screen === 'game') tutShow(); requestAnimationFrame(loop); }
  window.__lumo = { get lay() { return lay; }, get mode() { return mode; }, get L() { return L; }, get M() { return M; }, load, tap, giveHint, solve: () => { const s = LV.solutionM(L); for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (!MASK[y][x]) M[y][x] = s[y][x]; else if (MASK[y][x] === 2) M[y][x] = s[y][x]; resolve(false); updateHud(); }, get sim() { return sim; }, res: () => { resolve(false); updateHud(); } };
  applyLang(); requestAnimationFrame(loop); layout();
  new ResizeObserver(layout).observe($('stage'));
  runLoad();
})();
