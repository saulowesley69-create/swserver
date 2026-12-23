// Trust Me Bro - motor do jogo (logica pura, roda no navegador e no Node para testes)
(function (root) {
  'use strict';
  const TS = 16, COLS = 30, ROWS = 17, VW = COLS * TS, VH = ROWS * TS;
  const P = { w: 10, h: 12, acc: 1500, air: 1100, max: 98, fric: 1700, grav: 1050, jump: 330, cut: 180, fall: 430, coyote: 0.09, buffer: 0.12 };

  function parse(def) {
    const rows = def.map.slice();
    while (rows.length < ROWS) rows.unshift('.'.repeat(COLS));
    for (const r of rows) if (r.length !== COLS) throw new Error('linha com tamanho errado: "' + r + '" (' + r.length + ') na fase ' + def.name);
    return rows;
  }

  function create(def, opts) {
    opts = opts || {};
    const rows = parse(def), W = {
      def, t: 0, solid: [], look: [], hidden: [], hazards: [], bodies: [], debris: [], projs: [], traps: [], msgs: [], events: [],
      player: null, door: null, fakeDoors: [], sign: null, swapped: false, dead: false, won: false, deadT: 0, still: 0, lockDoor: false,
      pauseBtn: { x: VW - 26, y: 5, w: 20, h: 18, state: 'hud', vy: 0, t: 0 }, counterPos: { x: VW / 2, y: 14 }, flip: 1
    };
    for (let y = 0; y < ROWS; y++) { W.solid.push(new Array(COLS).fill(0)); W.look.push(new Array(COLS).fill('')); W.hidden.push(new Array(COLS).fill(0)); }
    const groups = {};
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const c = rows[y][x];
      if (c === '#') { W.solid[y][x] = 1; W.look[y][x] = '#'; }
      else if (c === 'F') { W.look[y][x] = '#'; }
      else if (c === 'I') { W.hidden[y][x] = 1; }
      else if (c === 'P') W.start = { x: x * TS + (TS - P.w) / 2, y: (y + 1) * TS - P.h };
      else if (c === 'D') W.door = { x: x * TS + 1, y: (y - 1) * TS, w: 14, h: 32, real: true };
      else if (c === 'X') W.fakeDoors.push({ x: x * TS + 1, y: (y - 1) * TS, w: 14, h: 32, real: false });
      else if (c === 'S') W.sign = { x: x * TS, y: y * TS };
      else if (c === '^') W.hazards.push(spike(x, y, 'up', true));
      else if (c === 'v') W.hazards.push(spike(x, y, 'down', true));
      else if (c === 'k') W.hazards.push(Object.assign(spike(x, y, 'up', true), { xbtn: true }));
      else if (c === 'x') W.hazards.push(Object.assign(spike(x, y, 'up', true), { fake: true }));
      else if (c === 'h') W.hazards.push(Object.assign(spike(x, y, 'up', false), { auto: 'pop' }));
      else if (c === 'u') W.hazards.push(Object.assign(spike(x, y, 'down', true), { auto: 'fall' }));
      else if (c >= 'a' && c <= 'n') (groups[c] = groups[c] || []).push({ x, y });
    }
    if (!W.start) throw new Error('fase sem P: ' + def.name);
    for (const t of def.traps || []) {
      const tr = Object.assign({ done: false, timer: 0 }, t);
      if (t.g) {
        tr.tiles = groups[t.g] || []; if (!tr.tiles.length) throw new Error('grupo vazio ' + t.g + ' em ' + def.name);
        const xs = tr.tiles.map(p => p.x), ys = tr.tiles.map(p => p.y);
        tr.box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
        if (t.type === 'drop' || t.type === 'appear0') for (const p of tr.tiles) { W.solid[p.y][p.x] = 1; W.look[p.y][p.x] = '#'; }
        if (t.type === 'pop') { tr.hz = tr.tiles.map(p => spike(p.x, p.y, t.dir || 'up', false)); W.hazards.push(...tr.hz); }
        if (t.type === 'crush' || t.type === 'slide' || t.type === 'rise' || t.type === 'panel') {
          const b = { x: tr.box.x0 * TS, y: tr.box.y0 * TS, w: (tr.box.x1 - tr.box.x0 + 1) * TS, h: (tr.box.y1 - tr.box.y0 + 1) * TS, vx: 0, vy: 0, solid: true, kind: t.type, tiles: tr.tiles.map(p => ({ dx: (p.x - tr.box.x0) * TS, dy: (p.y - tr.box.y0) * TS })), carry: t.carry !== false, trap: tr, home: null };
          b.home = { x: b.x, y: b.y }; tr.body = b; W.bodies.push(b);
        }
        if (!tr.trig && t.type !== 'appear') tr.trig = [tr.box.x0 - .2, tr.box.x1 + 1.2];
      }
      if (t.type === 'still') W.lockDoor = true;
      W.traps.push(tr);
    }
    W.msgs = (def.msgs || []).map(m => ({ at: m[0], pt: m[1], en: m[2], shown: false }));
    W.player = { x: W.start.x, y: W.start.y, vx: 0, vy: 0, ground: false, coyote: 0, buffer: 0, face: 1, jumpHeld: false, onBody: null };
    return W;
  }
  function spike(x, y, dir, visible) { return { x: x * TS, y: y * TS, dir, visible, active: visible, t: 0, vy: 0 }; }
  function spikeBox(h) {
    if (h.xbtn) return { x: h.x + 3, y: h.y + 4, w: 10, h: 12 };
    if (h.dir === 'up') return { x: h.x + 3, y: h.y + 8, w: 10, h: 8 };
    return { x: h.x + 3, y: h.y, w: 10, h: 7 };
  }
  const ov = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  function isSolidAt(W, px, py) {
    const tx = Math.floor(px / TS), ty = Math.floor(py / TS);
    if (tx < 0 || tx >= COLS) return true;
    if (ty < 0 || ty >= ROWS) return false;
    return !!W.solid[ty][tx];
  }
  function rectHitsSolid(W, r, exitLeft) {
    const x0 = Math.floor(r.x / TS), x1 = Math.floor((r.x + r.w - .001) / TS), y0 = Math.floor(r.y / TS), y1 = Math.floor((r.y + r.h - .001) / TS);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (tx < 0) { if (!exitLeft) return true; continue; }
      if (tx >= COLS) return true;
      if (ty < 0 || ty >= ROWS) continue;
      if (W.solid[ty][tx]) return true;
    }
    for (const b of W.bodies) if (b.solid && ov(r, b)) return b;
    return false;
  }
  function emit(W, type, data) { W.events.push(Object.assign({ type }, data || {})); }
  function kill(W, why) { if (W.dead || W.won) return; W.dead = true; W.deadT = 0; emit(W, 'death', { why, x: W.player.x + P.w / 2, y: W.player.y + P.h / 2 }); }

  function trigHit(W, tr) {
    const pl = W.player, cx = (pl.x + P.w / 2) / TS;
    if (tr.trig === 'stand') {
      if (tr.body) return pl.onBody === tr.body;
      if (!pl.ground) return false; const fy = Math.floor((pl.y + P.h + 1) / TS), a = Math.floor((pl.x + 1) / TS), b = Math.floor((pl.x + P.w - 1) / TS);
      return tr.tiles.some(p => p.y === fy && (p.x === a || p.x === b));
    }
    if (tr.trig && tr.trig.still !== undefined) { const r = tr.trig.x || [-9, 99]; return W.still >= tr.trig.still && cx >= r[0] && cx <= r[1]; }
    if (Array.isArray(tr.trig)) { if (cx < tr.trig[0] || cx > tr.trig[1]) return false; if (tr.ty) { const cy = (pl.y + P.h / 2) / TS; return cy >= tr.ty[0] && cy <= tr.ty[1]; } return true; }
    if (tr.trig && tr.trig.t !== undefined) return W.t >= tr.trig.t;
    return false;
  }

  function fire(W, tr) {
    tr.done = true; emit(W, 'trap', { kind: tr.type });
    const pl = W.player;
    switch (tr.type) {
      case 'drop':
        if (tr.delay && !tr.fell) { tr.pending = tr.delay; break; }
        for (const p of tr.tiles) { W.solid[p.y][p.x] = 0; W.look[p.y][p.x] = ''; W.debris.push({ x: p.x * TS, y: p.y * TS, vx: (Math.random() - .5) * 30, vy: -20 - Math.random() * 30, rot: 0, vr: (Math.random() - .5) * 6, delay: (tr.delay || 0) + (p.y - tr.box.y0) * 0.02 }); }
        break;
      case 'pop': for (const h of tr.hz) { h.visible = true; h.active = true; h.t = 0; } break;
      case 'crush': tr.body.state = 'fall'; tr.timer = tr.delay || 0; break;
      case 'slide': tr.body.state = 'move'; tr.timer = tr.delay || 0; tr.goal = { x: tr.body.home.x + (tr.dx || 0) * TS, y: tr.body.home.y + (tr.dy || 0) * TS }; break;
      case 'rise': tr.body.state = 'move'; tr.timer = tr.delay || 0; tr.goal = { x: tr.body.home.x + (tr.dx || 0) * TS, y: tr.body.home.y + (tr.dy || 0) * TS }; break;
      case 'appear': for (const p of tr.tiles) { W.solid[p.y][p.x] = 1; W.look[p.y][p.x] = '#'; } break;
      case 'swap': W.swapped = !W.swapped; break;
      case 'pause': W.pauseBtn.state = 'shake'; W.pauseBtn.t = 0; break;
      case 'counter': tr.shots = tr.n || 3; tr.timer = 0; break;
      case 'saw': W.projs.push({ kind: 'saw', x: tr.from === 'left' ? -12 : VW + 12, y: tr.py !== undefined ? tr.py : tr.y * TS + TS - (tr.r || 7), r: tr.r || 7, vx: (tr.from === 'left' ? 1 : -1) * (tr.speed || 160), vy: 0, rot: 0 }); break;
      case 'doorRun': break;
      case 'say': break;
    }
    if (tr.say) emit(W, 'say', { pt: tr.say[0], en: tr.say[1] });
  }

  function step(W, dt, inp) {
    W.events.length = 0; W.t += dt;
    const pl = W.player;
    if (W.dead) { W.deadT += dt; updateWorld(W, dt); return W; }
    if (W.won) { W.deadT += dt; return W; }
    let L = !!inp.left, R = !!inp.right; if (W.swapped) { const t = L; L = R; R = t; }
    const any = L || R || inp.jump;
    W.still = any ? 0 : W.still + dt;
    // mensagens do Bro
    for (const m of W.msgs) if (!m.shown) {
      const cx = (pl.x + P.w / 2) / TS;
      const ok = typeof m.at === 'number' ? cx >= m.at : (m.at.t !== undefined ? W.t >= m.at.t : (m.at.still !== undefined ? W.still >= m.at.still : false));
      if (ok) { m.shown = true; emit(W, 'say', { pt: m.pt, en: m.en }); }
    }
    // armadilhas
    for (const tr of W.traps) if (!tr.done && tr.type !== 'still' && tr.type !== 'doorRun' && tr.type !== 'panel' && trigHit(W, tr)) fire(W, tr);
    for (const tr of W.traps) if (tr.pending > 0) { tr.pending -= dt; if (tr.pending <= 0) { tr.fell = true; tr.delay = 0; fire(W, tr); } }
    // movimento horizontal
    const dir = (R ? 1 : 0) - (L ? 1 : 0);
    if (dir) { pl.vx += dir * (pl.ground ? P.acc : P.air) * dt; pl.face = dir; }
    else if (pl.ground) { const f = P.fric * dt; pl.vx = Math.abs(pl.vx) <= f ? 0 : pl.vx - Math.sign(pl.vx) * f; }
    else pl.vx *= Math.pow(0.4, dt);
    pl.vx = Math.max(-P.max, Math.min(P.max, pl.vx));
    // pulo (coyote + buffer + altura variavel)
    if (inp.jump && !pl.jumpHeld) pl.buffer = P.buffer;
    pl.jumpHeld = !!inp.jump;
    pl.buffer = Math.max(0, pl.buffer - dt); pl.coyote = pl.ground ? P.coyote : Math.max(0, pl.coyote - dt);
    if (pl.buffer > 0 && pl.coyote > 0) { pl.vy = -P.jump; pl.buffer = 0; pl.coyote = 0; pl.ground = false; emit(W, 'jump'); }
    if (!inp.jump && pl.vy < -P.cut) pl.vy = -P.cut;
    pl.vy = Math.min(P.fall, pl.vy + P.grav * dt);
    // carregar em plataforma
    if (pl.onBody && pl.onBody.carry && pl.onBody.lastDx !== undefined) { moveX(W, pl, pl.onBody.lastDx); moveY(W, pl, pl.onBody.lastDy); }
    moveX(W, pl, pl.vx * dt);
    const wasGround = pl.ground; pl.ground = false; pl.onBody = null;
    moveY(W, pl, pl.vy * dt);
    if (!pl.ground) { // checar chao 1px abaixo
      const r = { x: pl.x, y: pl.y + 1, w: P.w, h: P.h }, h = rectHitsSolid(W, r, W.def.exitLeft);
      if (h && pl.vy >= 0) { pl.ground = true; if (h !== true) pl.onBody = h; }
    }
    if (pl.ground && !wasGround) emit(W, 'land');
    updateWorld(W, dt);
    // perigos
    const pr = { x: pl.x + 1, y: pl.y + 1, w: P.w - 2, h: P.h - 1 };
    for (const h of W.hazards) {
      if (h.auto === 'pop' && !h.active) { const dx = Math.abs((pl.x + P.w / 2) - (h.x + 8)), dy = Math.abs((pl.y + P.h / 2) - (h.y + 8)); if (dx < 22 && dy < 30) { h.visible = h.active = true; h.t = 0; emit(W, 'trap', { kind: 'pop' }); } }
      if (h.auto === 'fall' && !h.falling) { const dx = Math.abs((pl.x + P.w / 2) - (h.x + 8)); if (dx < 14 && pl.y > h.y) { h.falling = true; emit(W, 'trap', { kind: 'fall' }); } }
      if (h.active && !h.fake && ov(pr, spikeBox(h))) { kill(W, 'spike'); break; }
    }
    for (const b of W.bodies) if (b.kind === 'crush' && b.state === 'fall' && b.vy > 40 && ov(pr, b)) kill(W, 'crush');
    for (const p of W.projs) if (p.kind === 'saw' || p.kind === 'digit' || p.kind === 'pause') { const c = { x: p.x - p.r * .8, y: p.y - p.r * .8, w: p.r * 1.6, h: p.r * 1.6 }; if (ov(pr, c)) kill(W, p.kind); }
    const pb = W.pauseBtn; if (pb.state === 'fall' && ov(pr, { x: pb.x + 2, y: pb.y + 2, w: pb.w - 4, h: pb.h - 4 })) kill(W, 'pause');
    if (pl.y > VH + 20) kill(W, 'fall');
    // porta
    const d = W.door;
    if (d && !W.dead) {
      const dr = W.traps.find(t => t.type === 'doorRun');
      if (dr && dr.i === undefined) dr.i = 0;
      if (dr && dr.i < dr.pos.length && !d.moving) { const dx = (pl.x + P.w / 2) - (d.x + 7), dy = (pl.y + P.h / 2) - (d.y + 16); if (Math.hypot(dx, dy) < (dr.dist || 2.6) * TS) { const np = dr.pos[dr.i++]; d.moving = { tx: np[0] * TS + 1, ty: (np[1] - 1) * TS, sp: dr.speed || 420 }; emit(W, 'trap', { kind: 'door' }); if (dr.says && dr.says[dr.i - 1]) emit(W, 'say', { pt: dr.says[dr.i - 1][0], en: dr.says[dr.i - 1][1] }); } }
      if (d.moving) { const m = d.moving, dx = m.tx - d.x, dy = m.ty - d.y, dist = Math.hypot(dx, dy), s = m.sp * dt; if (dist <= s) { d.x = m.tx; d.y = m.ty; d.moving = null; } else { d.x += dx / dist * s; d.y += dy / dist * s; } }
      const still = W.traps.find(t => t.type === 'still');
      if (still && W.lockDoor && W.still >= (still.secs || 3)) { W.lockDoor = false; emit(W, 'unlock'); if (still.say) emit(W, 'say', { pt: still.say[0], en: still.say[1] }); }
      if (!d.moving && ov(pr, { x: d.x + 3, y: d.y + 6, w: d.w - 6, h: d.h - 6 })) {
        if (!d.real) kill(W, 'door');
        else if (!W.lockDoor) { W.won = true; W.deadT = 0; emit(W, 'win'); }
        else if (!W._lockedSaid) { W._lockedSaid = true; emit(W, 'locked'); }
      }
    }
    for (const fd of W.fakeDoors) if (!W.dead && !W.won && ov(pr, { x: fd.x + 3, y: fd.y + 6, w: fd.w - 6, h: fd.h - 6 })) { kill(W, 'door'); fd.bit = true; }
    if (W.def.exitLeft && pl.x + P.w < 0 && !W.dead) { W.won = true; W.deadT = 0; emit(W, 'win'); }
    return W;
  }

  function moveX(W, pl, dx) {
    if (!dx) return; const n = Math.ceil(Math.abs(dx) / 4), s = dx / n;
    for (let i = 0; i < n; i++) { pl.x += s; const h = rectHitsSolid(W, { x: pl.x, y: pl.y, w: P.w, h: P.h }, W.def.exitLeft); if (h) { pl.x -= s; pl.vx = 0; break; } }
  }
  function moveY(W, pl, dy) {
    if (!dy) return; const n = Math.ceil(Math.abs(dy) / 4), s = dy / n;
    for (let i = 0; i < n; i++) {
      pl.y += s; const r = { x: pl.x, y: pl.y, w: P.w, h: P.h };
      // bloco invisivel: so bate vindo de baixo
      if (s < 0) { const ty = Math.floor(pl.y / TS), x0 = Math.floor(pl.x / TS), x1 = Math.floor((pl.x + P.w - .001) / TS); for (let tx = x0; tx <= x1; tx++) if (ty >= 0 && tx >= 0 && tx < COLS && W.hidden[ty][tx]) { W.hidden[ty][tx] = 0; W.solid[ty][tx] = 1; W.look[ty][tx] = 'I'; emit(W, 'trap', { kind: 'bonk' }); } }
      const h = rectHitsSolid(W, r, W.def.exitLeft);
      if (h) { pl.y -= s; if (s > 0) { pl.ground = true; if (h !== true) pl.onBody = h; } pl.vy = 0; break; }
    }
  }

  function updateWorld(W, dt) {
    for (const d of W.debris) { if (d.delay > 0) { d.delay -= dt; continue; } d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vr * dt; }
    W.debris = W.debris.filter(d => d.y < VH + 40);
    for (const b of W.bodies) {
      const ox = b.x, oy = b.y, tr = b.trap;
      if (tr.timer > 0) { tr.timer -= dt; b.lastDx = 0; b.lastDy = 0; continue; }
      if (b.state === 'fall') {
        b.vy = Math.min(600, b.vy + 1300 * dt); const ny = b.y + b.vy * dt;
        // parar no chao (grade)
        const bottom = ny + b.h, tx0 = Math.floor(b.x / TS), tx1 = Math.floor((b.x + b.w - 1) / TS), ty = Math.floor(bottom / TS);
        let hit = false; if (ty < ROWS) for (let tx = tx0; tx <= tx1; tx++) if (W.solid[ty] && W.solid[ty][tx]) hit = true;
        if (hit) { b.y = ty * TS - b.h; b.vy = 0; b.state = 'rest'; emit(W, 'thud'); if (tr.shatter) { b.solid = false; b.gone = true; for (const t of b.tiles) W.debris.push({ x: b.x + t.dx, y: b.y + t.dy, vx: (Math.random() - .5) * 120, vy: -120 - Math.random() * 80, rot: 0, vr: (Math.random() - .5) * 10, delay: 0 }); } }
        else b.y = ny;
      } else if (b.state === 'move') {
        const g = tr.goal, dx = g.x - b.x, dy = g.y - b.y, dist = Math.hypot(dx, dy), s = (tr.speed || 200) * dt;
        if (dist <= s) { b.x = g.x; b.y = g.y; b.state = 'rest'; } else { b.x += dx / dist * s; b.y += dy / dist * s; }
      }
      b.lastDx = b.x - ox; b.lastDy = b.y - oy;
      if (b.y > VH + 40) { b.solid = false; b.gone = true; }
    }
    // espinhos que caem
    for (const h of W.hazards) if (h.falling) { h.vy += 1200 * dt; h.y += h.vy * dt; if (isSolidAt(W, h.x + 8, h.y + 15) && h.vy > 0) { h.falling = false; h.active = false; h.visible = false; h.broke = true; W.debris.push({ x: h.x, y: h.y, vx: 20, vy: -60, rot: 0, vr: 4, delay: 0, spike: 1 }); } }
    // botao de pausa assassino
    const pb = W.pauseBtn;
    if (pb.state === 'shake') { pb.t += dt; if (pb.t > .55) { pb.state = 'fall'; pb.vy = 0; pb.x = Math.max(4, Math.min(VW - pb.w - 4, W.player.x + P.w / 2 - pb.w / 2)); } }
    else if (pb.state === 'fall') { pb.vy = Math.min(520, pb.vy + 1100 * dt); pb.y += pb.vy * dt; if (isSolidAt(W, pb.x + pb.w / 2, pb.y + pb.h)) { pb.state = 'rest'; emit(W, 'thud'); } if (pb.y > VH + 30) pb.state = 'gone'; }
    // contador que atira numeros
    for (const tr of W.traps) if (tr.type === 'counter' && tr.done && tr.shots > 0) {
      tr.timer -= dt; if (tr.timer <= 0) { tr.timer = tr.gap || .45; tr.shots--; const pl = W.player, sx = W.counterPos.x, sy = W.counterPos.y, tx = pl.x + P.w / 2, ty = pl.y + P.h / 2, d = Math.hypot(tx - sx, ty - sy) || 1, sp = tr.speed || 190; W.projs.push({ kind: 'digit', ch: String((tr.shots + 7) % 10), x: sx, y: sy, r: 6, vx: (tx - sx) / d * sp, vy: (ty - sy) / d * sp, rot: 0 }); emit(W, 'shoot'); }
    }
    for (const p of W.projs) { p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 12; }
    W.projs = W.projs.filter(p => p.x > -40 && p.x < VW + 40 && p.y > -40 && p.y < VH + 40);
    for (const h of W.hazards) h.t += dt;
  }

  const api = { TS, COLS, ROWS, VW, VH, P, create, step, spikeBox };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TMB = api;
})(typeof window !== 'undefined' ? window : globalThis);
