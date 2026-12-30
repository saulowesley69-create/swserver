/* Lumo web (Playgama): liga o jogo ao portal: salvar, anúncios, idioma, som e pausa. */
(function () {
  'use strict';
  const KEYS = ['lumo_save', 'lumo_run'], mem = {}, dirty = {};
  let B = null, timer = 0, adAudio = false, adPause = false, muted = false;
  const flush = () => {
    clearTimeout(timer); timer = 0; if (!B) return;
    const k = Object.keys(dirty); if (!k.length) return;
    const v = k.map(x => mem[x] === undefined ? null : mem[x]); k.forEach(x => delete dirty[x]);
    try { B.storage.set(k, v).catch(() => { }); } catch (e) { }
  };
  const later = k => { dirty[k] = 1; if (!timer) timer = setTimeout(flush, 800); };
  window.LStore = {
    getItem: k => mem[k] === undefined ? null : mem[k],
    setItem: (k, v) => { v = String(v); if (mem[k] === v) return; mem[k] = v; later(k); },
    removeItem: k => { if (mem[k] === undefined) return; delete mem[k]; later(k); }
  };
  // o SDK do portal fica na página de fora
  try { if (!window.bridge && window.parent !== window) window.bridge = window.parent.bridge; } catch (e) { }
  const hide = () => { if (window.lumoMute) window.lumoMute(muted); if (window.lumoHide) window.lumoHide(document.hidden || adAudio || adPause); };
  function ads() {
    const A = B.advertisement, E = B.EVENT_NAME;
    let rewarded = false;
    A.on(E.INTERSTITIAL_STATE_CHANGED, s => { adPause = s === 'opened'; hide(); if (s === 'closed' || s === 'failed') { const f = window.AdDone; window.AdDone = () => { }; if (f) f(); } });
    A.on(E.REWARDED_STATE_CHANGED, s => {
      adPause = s === 'opened'; hide();
      if (s === 'rewarded') rewarded = true;
      if (s === 'closed' || s === 'failed') { const ok = rewarded; rewarded = false; if (window.RewardDone) window.RewardDone(ok); }
    });
    window.LumoAds = {
      isReady: () => !!A.isInterstitialSupported,
      show: () => A.showInterstitial('level_complete'),
      rewardReady: () => !!A.isRewardedSupported,
      showReward: () => { rewarded = false; A.showRewarded('reward'); }
    };
  }
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.appendChild(s); });
  const timeout = (p, ms) => Promise.race([p, new Promise((ok, no) => setTimeout(() => no(new Error('timeout')), ms))]);
  async function start() {
    try {
      if (window.bridge) {
        await timeout(window.bridge.initialize(), 8000); B = window.bridge;
        const got = await timeout(B.storage.get(KEYS), 6000);
        KEYS.forEach((k, i) => { let v = got && got[i]; if (v != null && typeof v !== 'string') v = JSON.stringify(v); if (v != null) mem[k] = v; });
      }
    } catch (e) { console.warn('bridge', e); }
    const lang = String((B && B.platform && B.platform.language) || navigator.language || 'en').toLowerCase();
    window.LUMO_LANG = lang.indexOf('pt') === 0 ? 'pt' : 'en';
    document.documentElement.lang = window.LUMO_LANG;
    const step = p => { try { if (B && B.setGameLoadingProgress) B.setGameLoadingProgress(p); } catch (e) { } };
    if (B) try { ads(); } catch (e) { console.warn('ads', e); }
    step(20);
    for (const f of ['js/data.js', 'js/levels.js', 'js/capas.js', 'js/game.js']) await script(f);
    step(90);
    const tag = document.getElementById('hintAd'); if (tag && !(window.LumoAds && window.LumoAds.rewardReady())) tag.style.display = 'none';
    if (B) try {
      const E = B.EVENT_NAME;
      muted = B.platform.isAudioEnabled === false; hide();
      B.platform.on(E.AUDIO_STATE_CHANGED, on => { muted = !on; hide(); });
      B.platform.on(E.PAUSE_STATE_CHANGED, p => { adPause = !!p; hide(); });
    } catch (e) { console.warn('events', e); }
    const ready = () => {
      const bt = document.getElementById('boot');
      if (bt && getComputedStyle(bt).display !== 'none' && !bt.classList.contains('out') && !bt.classList.contains('done')) { setTimeout(ready, 150); return; }
      step(100); try { if (B) B.platform.sendMessage('game_ready'); } catch (e) { }
      window.LUMO_READY = true; try { window.parent.LUMO_READY = true; } catch (e) { }
    };
    setTimeout(ready, 300);
  }
  document.addEventListener('visibilitychange', () => { hide(); if (document.hidden) flush(); });
  addEventListener('pagehide', flush);
  addEventListener('contextmenu', e => e.preventDefault());
  start();
})();
