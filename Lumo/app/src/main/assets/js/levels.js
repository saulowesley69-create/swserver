// Lumo: motor de luz + gerador de fases (cada fase nasce de uma solucao, entao sempre tem resposta)
(function (root) {
  'use strict';
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1]; // 0 direita, 1 baixo, 2 esquerda, 3 cima
  // espelho 1 = "/" , espelho 2 = "\"
  function reflect(t, d) { const dx = DX[d], dy = DY[d]; const nx = t === 1 ? -dy : dy, ny = t === 1 ? -dx : dx; for (let k = 0; k < 4; k++) if (DX[k] === nx && DY[k] === ny) return k; return d; }
  function mirrorFor(d, d2) { return reflect(1, d) === d2 ? 1 : 2; }
  function rng(seed) { let s = (Math.imul(seed + 7, 2654435761) >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  // tamanho e dificuldade de cada fase
  function params(i) {
    const size = i < 8 ? [5, 5] : i < 20 ? [5, 6] : i < 35 ? [6, 7] : i < 50 ? [7, 8] : i < 70 ? [7, 9] : [8, 10];
    return { w: size[0], h: size[1], nm: Math.min(10, 1 + Math.floor(i / 9)), orbs: i >= 15 ? Math.min(5, 1 + Math.floor((i - 15) / 12)) : 0,
      walls: Math.min(0.2, 0.05 + i * 0.002), fixed: i >= 4, rot: i >= 8, crystals: Math.min(6, 1 + Math.floor(i / 7)) };
  }

  // simula o raio. m[y][x] = 0/1/2 (espelhos). retorna caminho, cristais acesos, se bateu em orbe
  // pecas especiais: > v < ^ mao unica, S/Z espelho duplo (divide a luz), b botao, D porta (abre se algum botao tiver luz)
  const ONEWAY = { '>': 0, 'v': 1, '<': 2, '^': 3 };
  function simOnce(L, m, open, on) {
    const beams = [], lit = {}, xd = {}; let hitOrb = false, btn = false, sw = false, goal = false; const seen = {};
    const portal = ch => { const r = []; for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.cells[y][x] === ch) r.push([x, y]); return r; };
    const PO = { P: portal('P'), Q: portal('Q') };
    const queue = [[L.src.x, L.src.y, L.src.d]];
    let steps = 0;
    while (queue.length && beams.length < 60) {
      let [x, y, d] = queue.shift(); const pts = [[x + 0.5, y + 0.5]]; beams.push(pts);
      for (let n = 0; n < 400 && steps < 6000; n++, steps++) {
        const nx = x + DX[d], ny = y + DY[d];
        const edge = () => pts.push([nx + 0.5 - DX[d] * 0.5, ny + 0.5 - DY[d] * 0.5]);
        if (nx < 0 || ny < 0 || nx >= L.w || ny >= L.h) { edge(); break; }
        const c = L.cells[ny][nx];
        if (c === '#' || (c === 'D' && !open) || (c === 'E' && on) || (c === 'F' && !on) || (c in ONEWAY && ONEWAY[c] !== d)) { edge(); break; }
        x = nx; y = ny;
        if (c === 'o') { hitOrb = true; pts.push([x + 0.5, y + 0.5]); break; }
        if (c === 'G') { goal = true; pts.push([x + 0.5, y + 0.5]); break; }
        if (c === 'c') lit[x + ',' + y] = 1;
        if (c === 'X') { const k2 = x + ',' + y; (xd[k2] = xd[k2] || {})[d] = 1; }
        if (c === 'b') btn = true;
        if (c === 'T') sw = true;
        const k = x + ',' + y + ',' + d; if (seen[k]) { pts.push([x + 0.5, y + 0.5]); break; } seen[k] = 1;
        if ((c === 'P' || c === 'Q') && PO[c].length === 2) { pts.push([x + 0.5, y + 0.5]); const o = PO[c][0][0] === x && PO[c][0][1] === y ? PO[c][1] : PO[c][0]; const k3 = o[0] + ',' + o[1] + ',' + d; if (!seen[k3]) { seen[k3] = 1; queue.unshift([o[0], o[1], d]); } break; }
        const t = m[y][x];
        if (c === 'S' || c === 'Z' || t === 3 || t === 4) { const tt = (c === 'S' || t === 3) ? 1 : 2, nd = reflect(tt, d); if (!seen[x + ',' + y + ',s' + nd]) { seen[x + ',' + y + ',s' + nd] = 1; queue.push([x, y, nd]); } continue; }
        if (c === 'R') { pts.push([x + 0.5, y + 0.5]); d = (d + 1) % 4; continue; }
        if (t) { pts.push([x + 0.5, y + 0.5]); d = reflect(t, d); }
      }
    }
    return { beams, lit, xd, hitOrb, btn, sw, goal };
  }
  function simulate(L, m) {
    const flat = L.cells.join('');
    let r = simOnce(L, m, false, false), open = false, on = false;
    if ((r.btn && flat.indexOf('D') >= 0) || (r.sw && /[EF]/.test(flat))) { open = r.btn; on = r.sw; r = simOnce(L, m, open, on); }
    let total = 0, got = 0; const xl = {};
    for (let yy = 0; yy < L.h; yy++) for (let xx = 0; xx < L.w; xx++) { const ch = L.cells[yy][xx], k = xx + ',' + yy; if (ch === 'c') { total++; if (r.lit[k]) got++; } else if (ch === 'X') { total++; const n = r.xd[k] ? Object.keys(r.xd[k]).length : 0; xl[k] = n; if (n >= 2) { got++; r.lit[k] = 1; } } }
    const needG = flat.indexOf('G') >= 0;
    return { pts: r.beams[0] || [], beams: r.beams, lit: r.lit, xl, hitOrb: r.hitOrb, btn: r.btn, sw: r.sw, goal: r.goal, needG, open, on, total, got, win: total > 0 && got === total && !r.hitOrb && (!needG || r.goal) };
  }

  function emptyM(L) { const m = []; for (let y = 0; y < L.h; y++) { m.push(new Array(L.w).fill(0)); } return m; }
  // estado inicial: espelhos fixos e giratorios ja no tabuleiro
  function initialM(L) { const m = emptyM(L); for (const f of L.fixed) m[f.y][f.x] = f.t; for (const r of L.rot) m[r.y][r.x] = r.t; return m; }
  function solutionM(L) { const m = emptyM(L); for (const f of L.fixed) m[f.y][f.x] = f.t; for (const r of L.rotSol) m[r.y][r.x] = r.t; for (const s of L.sol) m[s.y][s.x] = s.t; return m; }

  function tryGen(i, seed, nmAdj) {
    const R = rng(seed), P = (tryGen.P || params)(i), w = P.w, h = P.h; const nm = Math.max(1, P.nm + nmAdj);
    const ri = n => Math.floor(R() * n);
    const side = ri(4); let x, y, d;
    if (side === 0) { x = 0; y = ri(h); d = 0; } else if (side === 1) { x = ri(w); y = 0; d = 1; } else if (side === 2) { x = w - 1; y = ri(h); d = 2; } else { x = ri(w); y = h - 1; d = 3; }
    const src = { x, y, d }, ax = new Array(w * h).fill(0), isMir = {}, mirrors = [], segs = [[]];
    const mark = (cx, cy, dd) => { ax[cy * w + cx] |= (dd % 2 === 0 ? 1 : 2); };
    const okPass = (cx, cy, dd) => !isMir[cx + ',' + cy] && !(ax[cy * w + cx] & (dd % 2 === 0 ? 1 : 2));
    mark(x, y, d); segs[0].push([x, y]);
    for (let k = 0; k < nm; k++) {
      // quantas casas andar ate o proximo espelho
      let maxj = 0; for (let j = 1; ; j++) { const cx = x + DX[d] * j, cy = y + DY[d] * j; if (cx < 0 || cy < 0 || cx >= w || cy >= h) break; if (!okPass(cx, cy, d) && j > 0) { if (isMir[cx + ',' + cy] || (ax[cy * w + cx] & (d % 2 === 0 ? 1 : 2))) break; } maxj = j; }
      const cand = []; for (let j = 1; j <= maxj; j++) { const cx = x + DX[d] * j, cy = y + DY[d] * j; if (ax[cy * w + cx] === 0 && !(cx === src.x && cy === src.y)) { // casa livre para virar espelho; precisa ter saida perpendicular
          for (const dd of [(d + 1) % 4, (d + 3) % 4]) { const ex = cx + DX[dd], ey = cy + DY[dd]; if (ex >= 0 && ey >= 0 && ex < w && ey < h && okPass(ex, ey, dd)) cand.push([j, dd]); } } }
      if (!cand.length) return null;
      const [j, dd] = cand[ri(cand.length)];
      for (let s = 1; s < j; s++) { const cx = x + DX[d] * s, cy = y + DY[d] * s; if (!okPass(cx, cy, d)) return null; mark(cx, cy, d); segs[segs.length - 1].push([cx, cy]); }
      const mx = x + DX[d] * j, my = y + DY[d] * j; isMir[mx + ',' + my] = 1; ax[my * w + mx] |= 4; mirrors.push({ x: mx, y: my, t: mirrorFor(d, dd) });
      x = mx; y = my; d = dd; segs.push([]);
    }
    // ultimo trecho ate a borda
    for (let s = 1; ; s++) { const cx = x + DX[d] * s, cy = y + DY[d] * s; if (cx < 0 || cy < 0 || cx >= w || cy >= h) break; if (!okPass(cx, cy, d)) return null; mark(cx, cy, d); segs[segs.length - 1].push([cx, cy]); }
    // cristais: um por trecho depois do primeiro espelho
    const cells = []; for (let yy = 0; yy < h; yy++) cells.push(new Array(w).fill(' '));
    const crystals = []; const order = []; for (let s = 1; s < segs.length; s++) order.push(s); for (let a = order.length - 1; a > 0; a--) { const b = ri(a + 1); [order[a], order[b]] = [order[b], order[a]]; }
    const want = Math.max(1, Math.min(P.crystals, order.length + (nm > 2 ? 1 : 0)));
    const pick = (seg) => { const free = seg.filter(([cx, cy]) => (ax[cy * w + cx] === 1 || ax[cy * w + cx] === 2) && cells[cy][cx] === ' '); return free.length ? free[ri(free.length)] : null; };
    for (const s of order) { if (crystals.length >= want) break; const c = pick(segs[s]); if (c) { crystals.push(c); cells[c[1]][c[0]] = 'c'; } }
    if (!crystals.length) return null;
    // fixos, giratorios, e o resto livre para o jogador
    const idx = mirrors.map((_, k) => k); for (let a = idx.length - 1; a > 0; a--) { const b = ri(a + 1); [idx[a], idx[b]] = [idx[b], idx[a]]; }
    let nf = 0, nr = 0; if (P.fixed && nm >= 3) nf = ri(Math.floor(nm / 3) + 1); if (P.rot && nm >= 2) nr = ri(Math.floor(nm / 2) + 1); while (nf + nr > nm - 1) { if (nf) nf--; else nr--; }
    const L = { w, h, src, cells, fixed: [], rot: [], rotSol: [], sol: [], cap: 0, par: 0 };
    idx.forEach((k, n) => { const mm = mirrors[k]; if (n < nf) L.fixed.push(mm); else if (n < nf + nr) { L.rotSol.push(mm); L.rot.push({ x: mm.x, y: mm.y, t: R() < 0.6 ? 3 - mm.t : mm.t }); } else L.sol.push(mm); });
    L.par = L.sol.length; L.cap = L.par + (i < 10 ? 2 : 1);
    // paredes e orbes so onde o raio da solucao nao passa
    const freeCells = []; for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) if (ax[yy * w + xx] === 0 && !(xx === src.x && yy === src.y)) freeCells.push([xx, yy]);
    for (let a = freeCells.length - 1; a > 0; a--) { const b = ri(a + 1); [freeCells[a], freeCells[b]] = [freeCells[b], freeCells[a]]; }
    let o = 0; for (const [cx, cy] of freeCells) { if (o >= P.orbs) break; cells[cy][cx] = 'o'; o++; }
    const nw = Math.floor(freeCells.length * P.walls); let q = 0; for (const [cx, cy] of freeCells) { if (q >= nw) break; if (cells[cy][cx] === ' ') { cells[cy][cx] = '#'; q++; } }
    // confere: a solucao vence e o tabuleiro inicial nao vence sozinho
    const s1 = simulate(L, solutionM(L)); if (!s1.win) return null;
    const s0 = simulate(L, initialM(L)); if (s0.win) return null;
    L.cells = cells.map(r => r.join(''));
    return L;
  }

  function levelFor(i) {
    for (let t = 0; t < 400; t++) { const adj = t < 150 ? 0 : t < 300 ? -1 : -2; const L = tryGen(i, i * 977 + t * 31 + 11, adj); if (L) { L.index = i; return L; } }
    throw new Error('nao deu para gerar a fase ' + i);
  }

  // ---------- fases personalizadas: codigo de compartilhamento ----------
  const MAXW = 10, MAXH = 14, MINW = 4, MINH = 4;
  function b64e(str) { const u = unescape(encodeURIComponent(str)); const b = (typeof btoa !== 'undefined') ? btoa(u) : Buffer.from(u, 'binary').toString('base64'); return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function b64d(t) { t = t.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; const u = (typeof atob !== 'undefined') ? atob(t) : Buffer.from(t, 'base64').toString('binary'); return decodeURIComponent(escape(u)); }
  const tri = a => a.map(o => [o.x, o.y, o.t]);
  // limites opcionais do criador: lm = jogadas, lt = segundos. O mínimo sai da própria solução dele.
  function minMoves(L) { let n = 0; for (const q of L.sol) n += q.t || 1; for (const r of L.rot) { const e = L.rotSol.find(q => q.x === r.x && q.y === r.y); if (e && e.t !== r.t) n++; } return Math.max(1, n); }
  function minTime(L) { return Math.max(10, Math.ceil(minMoves(L) * 1.5)); }
  const lims = L => Object.assign({}, L.lm ? { m: L.lm } : {}, L.lt ? { t: L.lt } : {}, L.ck ? { k: L.ck } : {}, L.cj ? { j: L.cj } : {}); // k/j = cor do piso e da parede
  function encode(L, name) { return 'LUMO1:' + b64e(JSON.stringify({ n: String(name || '').slice(0, 20), w: L.w, h: L.h, s: [L.src.x, L.src.y, L.src.d], c: L.cells.join('|'), f: tri(L.fixed), r: tri(L.rot), q: tri(L.rotSol), o: tri(L.sol), ...lims(L) })); }
  function encodePuzzle(L, name) { const pS = L.sol.filter(q => q.t >= 3).length; return 'LUMO1:' + b64e(JSON.stringify({ n: String(name || '').slice(0, 20), w: L.w, h: L.h, s: [L.src.x, L.src.y, L.src.d], c: L.cells.join('|'), f: tri(L.fixed), r: tri(L.rot), q: L.rot.map(r => [r.x, r.y, r.t]), p: [L.sol.length - pS, pS], ...lims(L) })); }
  // devolve {L,name} ou {err}. Confere tudo: o codigo pode vir de qualquer pessoa.
  function decode(code, opt) {
    const puz = !!(opt && opt.puzzle);
    try {
      code = String(code || '').trim(); const k = code.indexOf('LUMO1:'); if (k < 0) return { err: 'format' }; code = code.slice(k + 6).split(/\s/)[0].replace(/[^A-Za-z0-9_\-]/g, '');
      const o = JSON.parse(b64d(code)); const w = o.w | 0, h = o.h | 0; if (w < MINW || h < MINH || w > MAXW || h > MAXH) return { err: 'size' };
      const rows = String(o.c).split('|'); if (rows.length !== h) return { err: 'size' }; const cells = rows.map(r => { if (r.length !== w || /[^ #oc><v^SZbDRPQTEFXG]/.test(r)) throw new Error('cells'); return r; });
      const inb = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < w && y < h;
      const lst = (a, sp) => { if (!Array.isArray(a) || a.length > 80) throw new Error('list'); return a.map(v => { if (!Array.isArray(v) || !inb(v[0], v[1]) || !(v[2] === 1 || v[2] === 2 || (sp && (v[2] === 3 || v[2] === 4)))) throw new Error('item'); return { x: v[0], y: v[1], t: v[2] }; }); };
      const src = { x: o.s[0], y: o.s[1], d: o.s[2] }; if (!inb(src.x, src.y) || !(src.d >= 0 && src.d <= 3) || !Number.isInteger(src.d)) return { err: 'src' };
      const L = { w, h, src, cells, fixed: lst(o.f), rot: lst(o.r), rotSol: lst(o.q), sol: puz ? [] : lst(o.o, 1), index: -1 };
      for (const ch of 'PQ') { const n = cells.join('').split(ch).length - 1; if (n !== 0 && n !== 2) return { err: 'format' }; }
      const used = {}; for (const a of [L.fixed, L.rot, L.sol]) for (const m of a) { const key = m.x + ',' + m.y; if (used[key] || cells[m.y][m.x] !== ' ' || (m.x === src.x && m.y === src.y)) return { err: 'overlap' }; used[key] = 1; }
      if (L.rot.length !== L.rotSol.length) return { err: 'rot' };
      for (const r of L.rot) if (!L.rotSol.some(q => q.x === r.x && q.y === r.y)) return { err: 'rot' };
      if (cells[src.y][src.x] !== ' ') return { err: 'src' };
      if (puz) { const p = Array.isArray(o.p) ? o.p : []; L.par = p[0] | 0; L.parS = p[1] | 0; if (L.par < 0 || L.par > 80 || L.parS < 0 || L.parS > 80) return { err: 'format' }; L.noSol = true; } else { L.parS = L.sol.filter(q => q.t >= 3).length; L.par = L.sol.length - L.parS; }
      L.cap = L.par + 1; L.capS = L.parS;
      for (const [k, v, mx] of [['lm', o.m, 999], ['lt', o.t, 3600], ['ck', o.k, 15], ['cj', o.j, 15]]) { L[k] = v === undefined ? 0 : v; if (!Number.isInteger(L[k]) || L[k] < 0 || L[k] > mx) return { err: 'format' }; }
      if (!puz && !simulate(L, solutionM(L)).win) return { err: 'unsolvable' };
      if (!puz && ((L.lm && L.lm < minMoves(L)) || (L.lt && L.lt < minTime(L)))) return { err: 'limit' };
      if (simulate(L, initialM(L)).win) return { err: 'solved' };
      return { L, name: String(o.n || '').slice(0, 20) };
    } catch (e) { if (typeof process !== 'undefined' && process.env.LDEBUG) console.log(e); return { err: 'format' }; }
  }
  const TOTAL = (typeof root !== 'undefined' && root.LUMO_DATA && root.LUMO_DATA.length) || 90, cache = {};
  function getLevel(i) {
    if (cache[i]) return cache[i];
    const D = (typeof root !== 'undefined' && root.LUMO_DATA) || null;
    if (D && D[i]) { const r = decode(D[i]); if (r.L) { r.L.index = i; r.L.cap = r.L.par + (i < 3 ? 1 : 0); return (cache[i] = r.L); } }
    return (cache[i] = levelFor(i));
  }

  const api = { minMoves, minTime, ONEWAY, tryGen, encode, encodePuzzle, decode, MAXW, MAXH, MINW, MINH, DX, DY, reflect, simulate, initialM, solutionM, emptyM, getLevel, TOTAL, params };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LumoLevels = api;
})(typeof window !== 'undefined' ? window : globalThis);
