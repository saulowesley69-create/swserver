// Trust Me Bro - fases. Mapa 30x17 (as linhas de cima que faltam viram ar).
// # chao | F chao falso | I bloco invisivel (aparece quando bate a cabeca) | P inicio | D porta | X porta falsa (morde)
// S placa do Bro | k botao X que mata | ^ espinho | v espinho no teto | h espinho escondido (sobe perto) | u espinho do teto que cai | x espinho de mentira
// a..n = grupos usados pelas armadilhas
(function (root) {
  const G = '##############################';
  const L = [];
  // 1 - Facil
  L.push({ name: ['Facil', 'Easy'], map: [
    '..P.S.....................D...',
    '##############aaa#############',
    '##############aaa#############',
    '##############aaa#############'],
    traps: [{ g: 'a', type: 'drop', trig: [13.2, 17.5], say: ['Opa. Esse chao era de enfeite.', 'Oops. That floor was decorative.'] }],
    msgs: [[0, 'Oi! Eu sou o Bro. Essa fase e facil: so anda pra direita. Confia.', 'Hi! I am Bro. This level is easy: just walk right. Trust me.']] });
  // 2 - Porta timida
  L.push({ name: ['Porta timida', 'Shy door'], map: [
    '..P.S.....................D...', G, G, G],
    traps: [{ type: 'doorRun', pos: [[1, 13], [15, 13], [28, 13]], dist: 2.4, says: [['Ela e timida.', 'She is shy.'], ['Vai devagar com ela...', 'Easy with her...'], ['Tadinha, cansou.', 'Poor thing, she is tired.']] }],
    msgs: [[0, 'A porta ta logo ali. Ela nao morde.', 'The door is right there. It does not bite.']] });
  // 3 - Pula o buraco
  L.push({ name: ['Pula o buraco', 'Jump the hole'], map: [
    '.............I................',
    '..............................',
    '..P.S.....................D...',
    '############...###############',
    '############...###############',
    '############...###############'],
    traps: [],
    msgs: [[0, 'Pula esse buraquinho. Nao tem nada em cima, confia.', 'Jump this little hole. Nothing above it, trust me.'], [15, 'Viu? Eu nunca minto. Quase nunca.', 'See? I never lie. Almost never.']] });
  // 4 - Nao pule
  L.push({ name: ['Nao pule', 'Do not jump'], map: [
    '..........vvvvvvvvvvv.........',
    '..............................',
    '..............................',
    '..P.S..........h..........D...', G, G, G],
    traps: [],
    msgs: [[0, 'Regra dessa fase: NAO pule. Serio.', 'Rule of this level: do NOT jump. Seriously.'], [13, 'Ta, pode pular... BAIXINHO. Toca rapido no pulo.', 'Ok, you can jump... a LITTLE. Tap jump quickly.']] });
  // 5 - Botao de pausa
  L.push({ name: ['Pausa', 'Pause'], map: [
    '..P.S.....................D...', G, G, G],
    traps: [{ type: 'pause', trig: [11, 14], say: ['Ele tambem cansou de voce.', 'It got tired of you too.'] }],
    msgs: [[0, 'Se precisar descansar, o botao de pausa ta ali em cima.', 'If you need a break, the pause button is up there.']] });
  // 6 - Elevador
  L.push({ name: ['Elevador', 'Elevator'], map: [
    '............vvvvvv............',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..P.S.....................D...',
    '###########..aaaa..###########',
    '###########........###########',
    '###########........###########'],
    traps: [{ g: 'a', type: 'rise', trig: 'stand', dy: -8, speed: 55, delay: .3, say: ['Elevador gratis! Sobe sobe sobe...', 'Free elevator! Going up up up...'] }],
    msgs: [[0, 'Pula na plataforma e descansa um pouquinho.', 'Hop on the platform and rest a little.']] });
  // 7 - A porta certa
  L.push({ name: ['A porta certa', 'The right door'], map: [
    'D..P.S....................X...', G, G, G],
    traps: [],
    msgs: [[0, 'A saida e aquela porta bonita ali na direita!', 'The exit is that pretty door on the right!'], [20, 'Tem certeza que e essa?', 'Are you sure it is that one?']] });
  // 8 - Chao firme
  L.push({ name: ['Chao firme', 'Solid ground'], map: [
    '..P.S...................h.D...',
    '##########FFF#################',
    '##########...#################',
    '##########...#################'],
    traps: [],
    msgs: [[0, 'Esse chao aqui e firminho, confia.', 'This floor is nice and solid, trust me.'], [15, 'Agora e so entrar na porta. Sem surpresa.', 'Now just walk into the door. No surprises.']] });
  // 9 - Contador
  L.push({ name: ['Contador', 'Counter'], map: [
    '..P.S.....................D...',
    '#################aa###########',
    '#################aa###########',
    '#################aa###########'],
    traps: [{ type: 'counter', trig: [8, 30], n: 3, gap: .55, speed: 170 }, { g: 'a', type: 'drop', trig: [16.3, 19.5] }],
    msgs: [[0, 'Olha la em cima quantas vezes voce ja morreu. Impressionante.', 'Look up there at how many times you died. Impressive.'], [8, 'Ih... acho que ele ficou bravo.', 'Uh... I think it got mad.']] });
  // 10 - Controles trocados
  L.push({ name: ['Ops', 'Oops'], map: [
    '..P.S.....................D...',
    '###############...############',
    '###############...############',
    '###############...############'],
    traps: [{ type: 'swap', trig: [11, 14], say: ['Foi mal, esbarrei nos botoes.', 'My bad, I bumped the buttons.'] }],
    msgs: [[0, 'Fase tranquila. So um buraquinho.', 'Chill level. Just a tiny hole.']] });
  // 11 - Paciencia
  L.push({ name: ['Paciencia', 'Patience'], map: [
    '..aa..........................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..P.S.....................D...', G, G, G],
    traps: [{ type: 'still', secs: 3, say: ['Isso! Destrancou. Paciencia e tudo.', 'Yes! Unlocked. Patience is everything.'] }, { g: 'a', type: 'crush', trig: { still: 1.4, x: [0, 4.5] }, say: ['Ai nao, ai nao.', 'Not there, not there.'] }],
    msgs: [[0, 'A porta ta trancada. Se vira.', 'The door is locked. Figure it out.'], [{ t: 9 }, 'Dica: as vezes nao fazer nada resolve. Mas nao aqui embaixo.', 'Tip: sometimes doing nothing works. Just not down here.']] });
  // 12 - Letras
  L.push({ name: ['Letreiro', 'Big letters'], map: [
    '........bb...cc...ddd.........',
    '........b.b..c.c..d.d.........',
    '........bb...cc...d.d.........',
    '........b.b..c.c..d.d.........',
    '........bb...c.c..ddd.........',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..P.S.....................D...', G, G, G],
    traps: [
      { g: 'b', type: 'crush', trig: [6.6, 11.2], shatter: true },
      { g: 'c', type: 'crush', trig: [11.6, 16.2], shatter: true, delay: .1 },
      { g: 'd', type: 'crush', trig: [16.6, 21.2], shatter: true, delay: .2 }],
    msgs: [[0, 'Gostou do letreiro? Paguei caro nele.', 'Like the sign? It cost me a lot.']] });
  // 13 - Serras
  L.push({ name: ['Serras', 'Saws'], map: [
    '..P.S.....................D...', G, G, G],
    traps: [{ type: 'saw', from: 'right', y: 13, trig: [9, 30], speed: 170, r: 7 }, { type: 'saw', from: 'left', py: 180, trig: [17, 30], speed: 200, r: 7 }],
    msgs: [[0, 'Relaxa, nada vai vir da direita.', 'Relax, nothing is coming from the right.'], [12, 'E nem da esquerda. Palavra de Bro.', 'Or from the left. Bro promise.']] });
  // 14 - Escada
  L.push({ name: ['Escada', 'Stairs'], map: [
    '..............................',
    '..............................',
    '......................h.D.....',
    '....................#######...',
    '.................##...........',
    '..............#a#.............',
    '...........##.................',
    '..P.S.....##..................', G, G, G],
    traps: [{ g: 'a', type: 'drop', trig: [14.7, 16.3], ty: [9.5, 11.2] }],
    msgs: [[0, 'Sobe a escada. Todos os degraus sao de verdade.', 'Climb the stairs. Every step is real.']] });
  // 15 - Porta fujona
  L.push({ name: ['Fujona', 'Runaway'], map: [
    '..............................',
    '..............................',
    '..............................',
    '...............####...........',
    '..............................',
    '..........####................',
    '..P.S..............h......D...', G, G, G],
    traps: [{ type: 'doorRun', pos: [[16, 9], [12, 11], [27, 13]], dist: 2.4, says: [['La em cima agora!', 'Up there now!'], ['Opa, mudou de ideia.', 'Oops, she changed her mind.'], ['Voltou pro lugar dela.', 'Back to her spot.']] }],
    msgs: [[0, 'Essa porta e meio agitada. Paciencia com ela.', 'This door is a bit restless. Be patient with her.']] });
  // 16 - Chuva de espinho
  L.push({ name: ['Chuva', 'Rain'], map: [
    '.......u...u...u...u...u......',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..............................',
    '..P.S.....................D...', G, G, G],
    traps: [],
    msgs: [[0, 'Que dia bonito. Nenhuma nuvem no ceu.', 'What a nice day. Not a cloud in the sky.'], [9, 'Corre! Digo... anda normal. Ta tudo bem.', 'Run! I mean... walk normally. It is fine.']] });
  // 17 - Ilhas
  L.push({ name: ['Ilhas', 'Islands'], map: [
    '..P.S.........................',
    '#####..aa..bb..FF..cc..#######',
    '#####..........................',
    '#####..........................'].map(r => r.slice(0, 30)).concat([]),
    traps: [{ g: 'a', type: 'drop', trig: 'stand0', delay: .25 }, { g: 'b', type: 'drop', trig: 'stand0', delay: .25 }, { g: 'c', type: 'drop', trig: 'stand0', delay: .25 }, { g: 'd', type: 'drop', trig: 'stand0', delay: .1 }],
    msgs: [[0, 'Pula de ilha em ilha. Pode parar pra descansar em todas.', 'Hop island to island. You can rest on all of them.'], [17, 'A ultima e a mais firme de todas.', 'The last one is the most solid of all.']] });
  // 18 - Anuncio
  L.push({ name: ['Anuncio', 'Ad break'], map: [
    '..............................',
    '..............................',
    '.................k............',
    '............aaaaaa............',
    '..P.S.......aaaaaa........D...', G, G, G],
    traps: [{ g: 'a', type: 'panel' }],
    msgs: [[0, 'Pra continuar, feche o anuncio. E so tocar no X.', 'To continue, close the ad. Just touch the X.'], [9, 'Brincadeira. Pula por cima, mas sem encostar no X.', 'Kidding. Jump over it, but do not touch the X.']] });
  // 19 - Tudo junto
  L.push({ name: ['Tudo junto', 'All together'], map: [
    '..............................',
    '..............................',
    '..............................',
    '..P.S.......h.............D...', G.slice(0, 18) + 'FFF' + G.slice(0, 9), G.slice(0, 18) + '...' + G.slice(0, 9), G.slice(0, 18) + '...' + G.slice(0, 9)],
    traps: [{ type: 'pause', trig: [7, 9] }, { type: 'doorRun', pos: [[24, 13]], dist: 2.2, says: [['Ultimo passinho dela, prometo.', 'Her last little step, I promise.']] }],
    msgs: [[0, 'Revisao geral! Mas hoje eu to bonzinho.', 'Review time! But I am nice today.']] });
  // 20 - Confia
  L.push({ name: ['Confia', 'Trust'], map: [
    '..P.S......xxx............D...',
    '####################FF########',
    '####################..########',
    '####################..########'],
    traps: [],
    msgs: [[0, 'Ultima fase. Hoje eu so falo a verdade.', 'Last level. Today I only tell the truth.'], [6, 'Esses espinhos sao de mentira. Pode passar por cima.', 'These spikes are fake. Walk right over them.'], [16, 'Aquele chao ali e falso. Pula ele.', 'That floor over there is fake. Jump it.'], [23, 'Viu? Sempre falei a verdade. Voce que nao confiava.', 'See? I always told the truth. You just never trusted me.']] });

  // ajustes: fase 17 precisa de chao no fim e porta
  L[16].map = [
    '..P.S.....................D...',
    '#####..aa..bb..cc..dd..#######',
    '#####..................#######',
    '#####..................#######'];
  for (const t of L[16].traps) t.trig = 'stand';
  root.TMB_LEVELS = L;
  if (typeof module !== 'undefined' && module.exports) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
