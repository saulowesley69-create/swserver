import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import "./levels.js";
// deno-lint-ignore no-explicit-any
const LV: any = (globalThis as any).LumoLevels;
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const BAD = ["porra","caralho","merda","puta","puto","buceta","boceta","cu ","viado","viadinho","foder","fodase","foda-se","pinto","rola","piroca","xoxota","vagabund","arrombad","cacete","bosta","fuck","shit","bitch","dick","pussy","cunt","nigg","fag","whore","slut","asshole","nazi","hitler","sex","porn","penis","vagina"];
const norm = (t: string) => " " + t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[0@]/g, "o").replace(/[1!]/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5\$/g, "s").replace(/[^a-z ]/g, "") + " ";
// quem aprova as fases fica na tabela mods (nunca no código, que é público)
const isMod = async (p: string) => { const { data } = await db.from("mods").select("player_id").eq("player_id", p).maybeSingle(); return !!data; };
const clean = (t: string) => { const n = norm(t), nj = n.replace(/ /g, ""); return !BAD.some(b => n.includes(b) || nj.includes(b.trim())); };
const okId = (p: unknown) => typeof p === "string" && /^[A-Za-z0-9_-]{8,64}$/.test(p);
async function sha(s: string) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }

// ---- supervisor de dificuldade: calcula sozinho se a fase e dificil de verdade ----
// tira da solucao do criador os espelhos que nao fazem nada (pra ninguem inflar a fase com espelho inutil)
// deno-lint-ignore no-explicit-any
function prune(L: any) {
  let sol = L.sol.slice();
  for (let i = sol.length - 1; i >= 0; i--) { const t = sol.slice(0, i).concat(sol.slice(i + 1)); const L2 = { ...L, sol: t }; if (LV.simulate(L2, LV.solutionM(L2)).win) sol = t; }
  return sol;
}
// deno-lint-ignore no-explicit-any
function difficulty(L: any) {
  const sol = prune(L), s = L.cells.join(""), cnt = (ch: string) => s.split(ch).length - 1;
  const L2 = { ...L, sol }, sim = LV.simulate(L2, LV.solutionM(L2)); const onPath = new Set<string>();
  for (const b of sim.beams || []) for (let k = 1; k < b.length; k++) { let [x0, y0] = b[k - 1].map(Math.floor); const [x1, y1] = b[k].map(Math.floor); onPath.add(x0 + "," + y0); while (x0 !== x1 || y0 !== y1) { x0 += Math.sign(x1 - x0); y0 += Math.sign(y1 - y0); onPath.add(x0 + "," + y0); } }
  const fixedUsed = L.fixed.filter((f: { x: number; y: number }) => onPath.has(f.x + "," + f.y)).length;
  const parS = sol.filter((q: { t: number }) => q.t >= 3).length, par = sol.length - parS;
  const kinds = ["><v^", "SZ", "bD", "R", "PQ", "TEF", "X"].filter(g => [...g].some(c => s.includes(c))).length + (parS ? 1 : 0);
  const sp = Math.min(12, [...s].filter(c => "><v^SZbDRPQTEFX".includes(c)).length);
  const score = par * 0.5 + parS * 0.8 + L.rot.length * 0.35 + fixedUsed * 0.15 + Math.min(10, cnt("c")) * 0.3 + cnt("X") * 0.6 + Math.min(8, cnt("o")) * 0.15 + kinds * 0.6 + sp * 0.1 + L.w * L.h * 0.01;
  return { score: Math.round(score * 100) / 100, par, level: Math.max(1, Math.min(10, Math.round(score / 2.5))) };
}
const HARD_MIN = 18, HARD_PAR = 12;
// conquistas que o servidor confere sozinho (não dá pra trapacear pelo celular)
// deno-lint-ignore no-explicit-any
async function serverStats(player: string): Promise<any> {
  const { data: mine } = await db.from("levels").select("id,hardcore,qplays,qwins,diff,hidden").eq("author_id", player).eq("status", "ok");
  const lv = mine || [];
  const { data: wins } = await db.from("results").select("level_id").eq("player_id", player).eq("won", true).eq("qualified", true).limit(2000);
  let hardWins = 0; const ids = (wins || []).map((w: { level_id: number }) => w.level_id);
  if (ids.length) { const { count } = await db.from("levels").select("id", { count: "exact", head: true }).in("id", ids).eq("hardcore", true).neq("author_id", player); hardWins = count || 0; }
  return { published: lv.length, realPublished: lv.filter((l: { diff: number; hidden: boolean }) => l.diff >= 3 && !l.hidden).length, maxPlays: lv.reduce((m: number, l: { qplays: number }) => Math.max(m, l.qplays), 0), unbeatable: lv.some((l: { hardcore: boolean; qplays: number; qwins: number }) => l.hardcore && l.qplays >= 100 && l.qwins >= 1 && l.qwins * 100 < l.qplays), hardWins };
}

// capa de perfil: 11 letras (capa, cores, estampa, fundo, contorno, moldura; "-" = original)
const A64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789", CMAX = [15, 48, 48, 48, 48, 12, 48, 12, 48, 10, 48];
const okCover = (c: unknown) => typeof c === "string" && c.length === 11 && [...c].every((ch, i) => (i > 0 && ch === "-") || (A64.indexOf(ch) >= 0 && A64.indexOf(ch) < CMAX[i]));
// põe a capa e o selo do autor em cada fase, sem nunca mandar o ID dele
// deno-lint-ignore no-explicit-any
async function withCover(rows: any[]) {
  const ids = [...new Set(rows.map(l => l.author_id).filter(Boolean))]; const m = new Map();
  if (ids.length) { const { data } = await db.from("players").select("player_id,cover,pro").in("player_id", ids); for (const p of data || []) m.set(p.player_id, p); }
  return rows.map(l => { const { puzzle, author_id, ...r } = l; const p = m.get(author_id); return { ...r, thumb: puzzle, cover: p?.cover || null, pro: !!p?.pro }; });
}
const COLS = "id,name,author,hardcore,w,h,plays,wins,qplays,qwins,created_at,diff";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  let b: Record<string, unknown>; try { b = await req.json(); } catch { return out({ err: "json" }, 400); }
  const a = b.action, player = b.player;
  try {
    if (a === "time") return out({ now: Date.now() });
    if (a === "list") {
      const tab = b.tab === "pop" ? "pop" : b.tab === "hard" ? "hard" : b.tab === "top" ? "top" : "new"; const off = Math.max(0, Math.min(200000, Number(b.offset) | 0));
      let q = db.from("levels").select(COLS + ",puzzle,author_id").eq("hidden", false).eq("status", "ok");
      if (tab === "top") { if (off > 0) return out({ levels: [] }); q = q.gte("qplays", 20).gte("qwins", 1).order("wr", { ascending: true }).order("qplays", { ascending: false }); }
      else if (b.tab === "search") {
        const t = String(b.q || "").normalize("NFC").replace(/[^\p{L}\p{N} -]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 24); if (t.length < 2) return out({ levels: [] });
        q = q.or(`name.ilike."%${t}%",author.ilike."%${t}%"`).order("plays", { ascending: false }).order("id", { ascending: false });
      }
      else if (tab === "hard") q = q.eq("hardcore", true).order("plays", { ascending: false }).order("created_at", { ascending: false });
      else if (tab === "pop") q = q.order("plays", { ascending: false }).order("created_at", { ascending: false });
      else q = q.order("created_at", { ascending: false });
      const { data, error } = await (tab === "top" ? q.range(0, 9) : q.range(off, off + 29)); if (error) throw error;
      return out({ levels: await withCover(data || []) });
    }
    if (a === "random") {
      // sorteia uma fase aprovada, de preferência uma que a pessoa ainda não zerou e que não é dela
      const skip = new Set((Array.isArray(b.skip) ? b.skip : []).slice(0, 2000).map(Number).filter(Number.isInteger));
      const base = () => { let q = db.from("levels").select(COLS + ",author_id", { count: "exact" }).eq("hidden", false).eq("status", "ok"); if (okId(player)) q = q.neq("author_id", player as string); return q.order("id"); };
      const { count, error } = await base().range(0, 0); if (error) throw error; if (!count) return out({ err: "none" }, 404);
      const off = Math.floor(Math.random() * count), from = Math.max(0, Math.min(off, count - 100)); const { data, error: e2 } = await base().range(from, from + 99); if (e2) throw e2;
      // deno-lint-ignore no-explicit-any
      const all = (data || []) as any[], fresh = all.filter(l => !skip.has(Number(l.id))), pool = fresh.length ? fresh : all; if (!pool.length) return out({ err: "none" }, 404);
      const [lv] = await withCover([pool[Math.floor(Math.random() * pool.length)]]); return out({ level: lv, again: !fresh.length });
    }
    if (a === "campaign") {
      // fases oficiais vindas do servidor (dá pra lançar mundos novos sem atualizar o app)
      let { data, error } = await db.from("official").select("pos,code").order("pos");
      if (error) throw error;
      if (!data) data = [];
      return out({ count: data.length, levels: data.map((r: { code: string }) => r.code) });
    }
    if (a === "seed") {
      // semeadura única: só funciona com a tabela vazia, e cada fase passa pela checagem completa
      const { count } = await db.from("official").select("pos", { count: "exact", head: true });
      if ((count || 0) > 0) return out({ err: "locked" }, 403);
      const L = Array.isArray(b.levels) ? b.levels.slice(0, 1000) : [];
      for (const c of L) if (!LV.decode(String(c)).L) return out({ err: "bad" }, 400);
      const { error } = await db.from("official").insert(L.map((code: string, pos: number) => ({ pos, code }))); if (error) throw error;
      return out({ ok: true, count: L.length });
    }
    if (a === "achstats") {
      // porcentagem de jogadores que têm cada conquista
      const { data, error } = await db.rpc("lumo_ach_stats"); if (error) throw error;
      const m: Record<string, number> = {}; let total = 0; for (const r of (data || []) as { key: string; pct: number; total: number }[]) { m[r.key] = Number(r.pct); total = Number(r.total); }
      return out({ pct: m, players: total });
    }
    if (a === "get") {
      const { data, error } = await db.from("levels").select(COLS + ",code,puzzle,status,author_id").eq("id", Number(b.id)).eq("hidden", false).maybeSingle(); if (error) throw error;
      if (!data) return out({ err: "notfound" }, 404);
      const { code, puzzle, status, author_id, ...meta } = data as unknown as Record<string, unknown>;
      if (status !== "ok" && !(okId(player) && (author_id === player || await isMod(player as string)))) return out({ err: "notfound" }, 404); return out({ level: meta, code: meta.hardcore ? puzzle : code });
    }
    if (!okId(player)) return out({ err: "player" }, 400);
    if (a === "ach") {
      const ALL = ["first","apr","mestre","lenda","brilho","mente","semajuda","criador","cacador","famoso","imbativel","secreta","decorador","energia","fio","relampago","luzes","cofre","sequencia","semana","explorador","mundo","arquiteto","capas"];
      const keys = (Array.isArray(b.keys) ? b.keys : []).filter((k: unknown) => typeof k === "string" && ALL.includes(k as string)).slice(0, 40);
      const SRV = ["criador", "famoso", "imbativel", "cacador", "arquiteto"]; if (keys.some((k: string) => SRV.includes(k))) { const st = await serverStats(player as string); const okk: Record<string, boolean> = { criador: st.realPublished > 0, famoso: st.maxPlays >= 100, imbativel: st.unbeatable, cacador: st.hardWins >= 10, arquiteto: st.published >= 10 }; for (let i = keys.length - 1; i >= 0; i--) if (SRV.includes(keys[i]) && !okk[keys[i]]) keys.splice(i, 1); }
      if (keys.length) { const { error } = await db.from("ach").upsert(keys.map((k: string) => ({ player_id: player, key: k })), { onConflict: "player_id,key", ignoreDuplicates: true }); if (error) throw error; }
      return out({ ok: true });
    }
    // tela de presente: o supervisor escreve a mensagem e o prêmio dentro do app
    if (a === "present") {
      if (!okId(player)) return out({ present: null });
      const { data: g, error } = await db.from("presents").select("id,title,msg,title_en,msg_en,coins,skin").eq("active", true).order("id", { ascending: false }).limit(1).maybeSingle(); if (error) throw error;
      if (!g) return out({ present: null });
      const { data: c } = await db.from("present_claims").select("present_id").eq("present_id", g.id).eq("player_id", player).maybeSingle();
      return out({ present: c ? null : g });
    }
    if (a === "presentclaim") {
      if (!okId(player)) return out({ err: "id" }, 400);
      const { data: g } = await db.from("presents").select("id,coins,skin").eq("id", Number(b.id) || 0).eq("active", true).maybeSingle(); if (!g) return out({ err: "notfound" }, 404);
      const { error } = await db.from("present_claims").insert({ present_id: g.id, player_id: player });
      if (error) { if (error.code === "23505") return out({ err: "claimed" }, 409); throw error; }
      return out({ coins: g.coins, skin: g.skin });
    }
    if (a === "presentget") {
      if (!(await isMod(player as string))) return out({ err: "forbidden" }, 403);
      const { data: g } = await db.from("presents").select("id,title,msg,title_en,msg_en,coins,skin,active").order("id", { ascending: false }).limit(1).maybeSingle();
      let claims = 0; if (g) { const { count } = await db.from("present_claims").select("present_id", { count: "exact", head: true }).eq("present_id", g.id); claims = count || 0; }
      return out({ present: g || null, claims });
    }
    if (a === "presentset") {
      if (!(await isMod(player as string))) return out({ err: "forbidden" }, 403);
      const txt = (v: unknown, n: number) => String(v || "").replace(/[<>]/g, "").trim().slice(0, n);
      const off = async () => { const { error } = await db.from("presents").update({ active: false }).eq("active", true); if (error) throw error; };
      if (!b.on) { await off(); return out({ ok: true }); }
      const title = txt(b.title, 40), msg = txt(b.msg, 240); if (!title) return out({ err: "title" }, 400);
      const coins = Math.max(0, Math.min(5000, Number(b.coins) | 0)), skin = /^[a-z]{3,12}$/.test(String(b.skin || "")) ? String(b.skin) : null;
      await off();
      const { error } = await db.from("presents").insert({ title, msg, title_en: txt(b.title_en, 40), msg_en: txt(b.msg_en, 240), coins, skin, active: true }); if (error) throw error;
      return out({ ok: true });
    }
    if (a === "gifts") {
      // moedas de presente mandadas pelo servidor (prêmios, compensações) — cada presente só pode ser pego uma vez
      const { data, error } = await db.rpc("lumo_claim", { p_player: player }); if (error) throw error;
      return out({ coins: Number(data) || 0 });
    }
    if (a === "name") {
      // nome único: se já existir com outra pessoa, vira Nome-2, Nome-3...
      const raw = String(b.name || "").trim().replace(/\s+/g, " ").slice(0, 16);
      if (raw.length < 3 || !/^[\p{L}\p{N} _.-]+$/u.test(raw) || !clean(raw)) return out({ err: "name" }, 400);
      const { data: mine } = await db.from("players").select("name,lname").eq("player_id", player).maybeSingle();
      for (let n = 1; n < 500; n++) {
        const cand = n === 1 ? raw : raw + "-" + n, lc = cand.toLowerCase();
        if (mine && mine.lname === lc) return out({ name: mine.name });
        const { data: other } = await db.from("players").select("player_id").eq("lname", lc).maybeSingle();
        if (other && other.player_id !== player) continue;
        const { error } = await db.from("players").upsert({ player_id: player, name: cand, lname: lc }, { onConflict: "player_id" });
        if (error) { if ((error as { code?: string }).code === "23505") continue; throw error; }
        return out({ name: cand });
      }
      return out({ err: "name" }, 400);
    }
    if (a === "cover") {
      const pro = b.pro === true; let c = b.cover; if (!okCover(c)) return out({ err: "cover" }, 400);
      if (!pro) c = (c as string)[0] + "----------"; // cores e estampas são do PRO
      const { data, error } = await db.from("players").update({ cover: c, pro }).eq("player_id", player).select("name"); if (error) throw error;
      return data && data.length ? out({ ok: true }) : out({ err: "noname" }, 404);
    }
    if (a === "publish" || a === "update") {
      // update = o dono reenvia uma fase que já publicou (com solução, limites ou desenho novos)
      const id = Number(b.id); let old: Record<string, unknown> | null = null;
      if (a === "update") {
        const { data } = await db.from("levels").select("id,author_id,hash,name,status,hidden,hardcore,code,rev").eq("id", id).maybeSingle(); if (!data) return out({ err: "notfound" }, 404);
        if (data.author_id !== player) return out({ err: "forbidden" }, 403); if (data.hidden) return out({ err: "notfound" }, 404); old = data;
      }
      const name = String(b.name || "").trim().slice(0, 20); if (name.length < 3 || /^(unnamed|fase sem nome|sem nome|no name|level|fase)\b/i.test(name)) return out({ err: "lvname" }, 400); const { data: reg } = await db.from("players").select("name").eq("player_id", player).maybeSingle(); const author = reg ? reg.name : (String(b.author || "").trim().slice(0, 20) || "Jogador");
      if (!clean(name) || !clean(author)) return out({ err: "name" }, 400);
      const r = LV.decode(String(b.code || "")); if (!r.L) return out({ err: r.err || "format" }, 400);
      const L = r.L;
      // o limite diário conta os envios, então apagar e postar de novo não zera a conta
      const since = new Date(Date.now() - 864e5).toISOString();
      const { count } = await db.from("pub_log").select("id", { count: "exact", head: true }).eq("player_id", player).eq("kind", a).gte("at", since);
      if ((count || 0) >= (a === "publish" ? 10 : 30)) return out({ err: "limit" }, 429);
      const D = difficulty(L);
      if (b.hardcore && (D.score < HARD_MIN || D.par < HARD_PAR)) return out({ err: "nothard", level: D.level, need: Math.round(HARD_MIN / 2.5) }, 400);
      const hash = await sha(JSON.stringify([L.w, L.h, L.src, L.cells, L.fixed, L.rot]));
      const mod = await isMod(player as string);
      const row: Record<string, unknown> = { code: LV.encode(L, name), puzzle: LV.encodePuzzle(L, name), hash, name, author, hardcore: !!b.hardcore, w: L.w, h: L.h, diff: D.level, score: D.score };
      let status = mod ? "ok" : "pending", res;
      if (old) {
        // mudou só a solução, os limites ou as cores: continua no ar e mantém o placar. Mudou o desenho ou o nome: volta pra análise.
        const same = old.hash === hash; if (same && old.name === name && old.status === "ok") status = "ok";
        Object.assign(row, { status, rev: Number(old.rev) + 1, updated_at: new Date().toISOString() });
        if (!same) Object.assign(row, { plays: 0, wins: 0, qplays: 0, qwins: 0, reports: 0 });
        res = await db.from("levels").update(row).eq("id", id).eq("author_id", player).select("id").single();
        if (!res.error && !same) { await db.from("results").delete().eq("level_id", id); await db.from("reports").delete().eq("level_id", id); }
      } else res = await db.from("levels").insert({ ...row, author_id: player, status }).select("id").single();
      const { data, error } = res;
      if (error) { if ((error as { code?: string }).code === "23505") return out({ err: "dup" }, 409); throw error; }
      await db.from("pub_log").insert({ player_id: player, kind: a });
      return out({ id: data!.id, level: D.level, status });
    }
    if (a === "play" || a === "win" || a === "attempt") {
      const id = Number(b.id); const { data, error } = await db.from("levels").select("code,author_id,status,hidden").eq("id", id).maybeSingle(); if (error) throw error; if (!data) return out({ err: "notfound" }, 404);
      // fase em análise ou recusada não conta jogada nem dá prêmio
      if (data.status !== "ok" || data.hidden) return out({ ok: true, won: a === "win", own: true });
      let won = false;
      if (a === "win") {
        const L = LV.decode(data.code).L; if (!L) return out({ err: "format" }, 400);
        const M = LV.initialM(L); const fixedK = new Set(L.fixed.map((f: { x: number; y: number }) => f.x + "," + f.y)), rotK = new Set(L.rot.map((f: { x: number; y: number }) => f.x + "," + f.y));
        const list = Array.isArray(b.m) ? b.m.slice(0, 200) : []; let n = 0, ns = 0; const seen = new Set();
        for (const v of list) {
          if (!Array.isArray(v)) return out({ err: "move" }, 400); const [x, y, t] = v, k = x + "," + y;
          if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= L.w || y >= L.h || seen.has(k) || fixedK.has(k)) return out({ err: "move" }, 400); seen.add(k);
          if (rotK.has(k)) { if (t !== 1 && t !== 2) return out({ err: "move" }, 400); M[y][x] = t; continue; }
          if (L.cells[y][x] !== " " || (x === L.src.x && y === L.src.y) || ![1, 2, 3, 4].includes(t)) return out({ err: "move" }, 400);
          if (t >= 3) ns++; else n++; M[y][x] = t;
        }
        if (n > L.cap || ns > L.capS) return out({ err: "cap" }, 400);
        won = !!LV.simulate(L, M).win; if (!won) return out({ err: "nowin" }, 400);
      }
      const { error: e2 } = await db.rpc("lumo_play", { p_level: id, p_player: player, p_won: won, p_qual: a === "attempt" || won }); if (e2) throw e2;
      return out({ ok: true, won, own: data.author_id === player });
    }
    if (a === "report") { const { error } = await db.rpc("lumo_report", { p_level: Number(b.id), p_player: player }); if (error) throw error; return out({ ok: true }); }
    // minhas fases publicadas (para apagar no editor)
    if (a === "mine") {
      const { data, error } = await db.from("levels").select("id,name,status,plays,wins,hardcore,diff,created_at,rev,thumb:puzzle").eq("author_id", player).eq("hidden", false).order("created_at", { ascending: false }).limit(200); if (error) throw error;
      return out({ levels: data || [] });
    }
    // código completo de uma fase minha (pra editar mesmo num celular novo)
    if (a === "mycode") {
      const { data, error } = await db.from("levels").select("id,name,code,status,hardcore,rev").eq("id", Number(b.id)).eq("author_id", player).eq("hidden", false).maybeSingle(); if (error) throw error;
      return data ? out({ level: data }) : out({ err: "notfound" }, 404);
    }
    if (a === "delete") {
      const id = Number(b.id); const { data } = await db.from("levels").select("author_id").eq("id", id).maybeSingle(); if (!data) return out({ err: "notfound" }, 404);
      if (data.author_id !== player && !(await isMod(player as string))) return out({ err: "forbidden" }, 403);
      const { error } = await db.from("levels").delete().eq("id", id); if (error) throw error; return out({ ok: true });
    }
    // moderação: fases novas só aparecem depois de aprovadas
    if (a === "modlist") {
      if (!(await isMod(player as string))) return out({ err: "forbidden" }, 403);
      const { data, error } = await db.from("levels").select(COLS + ",puzzle,author_id,rev").or("status.eq.pending,and(status.eq.ok,reports.gte.5)").order("created_at", { ascending: true }).limit(50); if (error) throw error;
      return out({ levels: await withCover(data || []) });
    }
    if (a === "modset") {
      if (!(await isMod(player as string))) return out({ err: "forbidden" }, 403);
      const id = Number(b.id), st = b.ok ? "ok" : "rejected"; const upd: Record<string, unknown> = { status: st, reports: 0 };
      if (b.name) { const nm = String(b.name).trim().slice(0, 20); if (nm.length >= 3 && clean(nm)) upd.name = nm; }
      // rev: se o dono trocou a fase depois que a lista foi aberta, a aprovação não vale (senão aprovaria sem ver)
      let q = db.from("levels").update(upd).eq("id", id); if (b.ok || b.rev !== undefined) q = q.eq("rev", Number(b.rev) || 1);
      const { data: ch, error } = await q.select("id"); if (error) throw error; return ch && ch.length ? out({ ok: true }) : out({ err: "changed" }, 409);
    }
    if (a === "rotate") {
      const to = b.to; if (!okId(to) || to === player || !/^q[a-z0-9]{27}$/.test(String(to))) return out({ err: "id" }, 400);
      const { data, error } = await db.rpc("lumo_rotate", { p_old: player, p_new: to }); if (error) throw error; return out({ ok: data === true });
    }
    if (a === "me") {
      const st = await serverStats(player as string); const { data: pr } = await db.from("players").select("name").eq("player_id", player).maybeSingle();
      const { data: ro } = await db.from("rotations").select("to_id").eq("player_id", player).maybeSingle();
      // pub: ID público, só pra mostrar na tela e pedir ajuda; não dá acesso à conta
      const pub = "LUMO-" + (await sha("pub:" + player)).slice(0, 8).toUpperCase();
      return out({ name: pr ? pr.name : null, pub, rotate: !!ro, mod: (await isMod(player as string)), ...st });
    }
    return out({ err: "action" }, 400);
  } catch (e) { console.error(e); return out({ err: "server" }, 500); }
});
