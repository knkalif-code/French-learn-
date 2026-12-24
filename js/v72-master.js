(function() {
  // === #11 Multi-layer Word Translation Bubble (with live fallback + auto-save to review) ===
  const GLOSS_KEY = 'talq_word_gloss_v1';
  let _glossCache = {};
  try { _glossCache = JSON.parse(localStorage.getItem(GLOSS_KEY) || '{}') || {}; } catch (_) {}
  const EXTRA_FR_AR = {
    'le':'الـ (مذكر)','la':'الـ (مؤنث)','les':'الـ (جمع)','un':'واحد / نكرة','une':'واحدة / نكرة','des':'بعض',
    'du':'من الـ','de':'من','et':'و','ou':'أو','mais':'لكن','donc':'لذلك','car':'لأن','ni':'ولا','que':'أن / الذي',
    'qui':'الذي','quoi':'ماذا','où':'أين','dans':'في','sur':'على','sous':'تحت','avec':'مع','sans':'بدون','pour':'من أجل',
    'par':'بواسطة','vers':'نحو','chez':'عند','entre':'بين','comme':'مثل','plus':'أكثر','moins':'أقل','très':'جداً',
    'aussi':'أيضاً','tout':'كل','tous':'الجميع','toute':'كل (مؤنث)','toutes':'الجميع','ne':'لا / لم','pas':'ليس',
    'est':'يكون','sont':'يكونون','était':'كان','étaient':'كانوا','être':'أن يكون','avoir':'أن يملك',
    'fait':'يفعل / فعل','faire':'أن يفعل','dit':'يقول / قال','va':'يذهب','vont':'يذهبون','suis':'أنا أكون',
    'ce':'هذا','cet':'هذا','cette':'هذه','ces':'هؤلاء','je':'أنا','tu':'أنت','il':'هو','elle':'هي','on':'المرء / نحن',
    'nous':'نحن','vous':'أنتم','ils':'هم','elles':'هنّ','bien':'جيداً','mal':'سيئاً','oui':'نعم','non':'لا',
    'jamais':'أبداً','toujours':'دائماً','souvent':'غالباً','parfois':'أحياناً','déjà':'بالفعل','encore':'ما زال',
    'alors':'إذن','après':'بعد','avant':'قبل','pendant':'خلال','depuis':'منذ','jusque':'حتى','contre':'ضد','malgré':'رغم',
    'puis':'ثم','ainsi':'هكذا','peut':'يستطيع','doit':'يجب','veut':'يريد','sait':'يعرف','voit':'يرى','prend':'يأخذ'
  };
  function _normFr(w) {
    return String(w || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function _escHtml(s) {
    return (typeof esc === 'function') ? esc(s) : String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function _lookupLocalGloss(frTok) {
    let raw = String(frTok || '').replace(/^[^A-Za-zÀ-ÿ0-9'’-]+|[^A-Za-zÀ-ÿ0-9'’-]+$/g, '').toLowerCase();
    raw = raw.replace(/^(?:lorsqu|puisqu|jusqu|quoiqu|qu|l|d|j|n|s|c|m|t)['’]/i, '');
    const clean = raw.replace(/[^A-Za-zÀ-ÿ0-9'-]/g, '').replace(/^aujourd'hui$/, "aujourd'hui");
    if (!clean) return { clean: '', ar: '' };
    if (_glossCache[clean]) return { clean, ar: _glossCache[clean] };
    if (EXTRA_FR_AR[clean]) return { clean, ar: EXTRA_FR_AR[clean] };
    const words = (typeof CURRICULUM !== 'undefined' && CURRICULUM.words) ? CURRICULUM.words : [];
    const stems = [clean];
    if (clean.endsWith('s') || clean.endsWith('x')) stems.push(clean.slice(0, -1));
    if (clean.endsWith('es')) stems.push(clean.slice(0, -2), clean.slice(0, -1));
    if (clean.endsWith('ent')) stems.push(clean.slice(0, -3) + 'er', clean.slice(0, -3) + 'ir', clean.slice(0, -3) + 're', clean.slice(0, -2));
    if (clean.endsWith('ons') || clean.endsWith('ez')) stems.push(clean.slice(0, -3) + 'er', clean.slice(0, -3) + 'ir', clean.slice(0, -3) + 're');
    if (/(aient|ait|ais)$/.test(clean)) stems.push(clean.replace(/(aient|ait|ais)$/, 'er'), clean.replace(/(aient|ait|ais)$/, 'ir'), clean.replace(/(aient|ait|ais)$/, 're'));
    if (/(issent|issons|issez|issait|issaient|is|it)$/.test(clean)) stems.push(clean.replace(/(issent|issons|issez|issait|issaient|is|it)$/, 'ir'));
    if (/é(e|s|es)?$/.test(clean)) stems.push(clean.replace(/é(e|s|es)?$/, 'er'));
    if (/i(e|s|es)?$/.test(clean)) stems.push(clean.replace(/i(e|s|es)?$/, 'ir'));
    if (/u(e|s|es)?$/.test(clean)) stems.push(clean.replace(/u(e|s|es)?$/, 're'), clean.replace(/u(e|s|es)?$/, 'oir'));
    if (clean.endsWith('e')) stems.push(clean.slice(0, -1));
    for (const st of stems) {
      if (st.length < 2) continue;
      const nst = _normFr(st);
      const hit = words.find((w) => {
        const p0 = String(w.fr || '').toLowerCase().split('/')[0].trim().replace(/^(?:le|la|les|un|une|des|se)\s+|^(?:s|l|d)['’]/i, '');
        return p0 === st || _normFr(p0) === nst;
      });
      if (hit && hit.ar) return { clean, ar: hit.ar };
    }
    return { clean, ar: '' };
  }
  function _saveToReview(fr, ar) {
    try {
      if (typeof state === 'undefined' || !state) return;
      if (!Array.isArray(state.reviewWords)) state.reviewWords = [];
      const k = String(fr || '').toLowerCase();
      if (!state.reviewWords.some((x) => String(x.fr || '').toLowerCase() === k)) {
        state.reviewWords.unshift({ fr, ar: ar || '—', ts: Date.now() });
        if (state.reviewWords.length > 200) state.reviewWords.length = 200;
        if (typeof saveState === 'function') saveState();
      }
    } catch (_) {}
  }
  function _calcPenalty(qr) {
    try {
      const len = String((qr && qr.item && qr.item.text_fr) || '').split(/\s+/).length;
      const cefr = String((qr && qr.item && qr.item.cefr) || 'A1').toUpperCase();
      const base = cefr.startsWith('B') ? 3 : cefr.startsWith('A2') ? 2 : 1.5;
      const lenAdj = len > 80 ? 0.6 : len > 45 ? 0.85 : 1;
      const xp = (typeof state !== 'undefined' && state && state.xp) ? state.xp : 0;
      const lvlAdj = xp > 800 ? 1.2 : xp > 300 ? 1.0 : 0.8;
      return Math.max(1, Math.min(6, Math.round(base * lenAdj * lvlAdj)));
    } catch (_) { return 2; }
  }
  function _showBubble(el, fr, ar, penalty) {
    let b = document.getElementById('talq-word-bubble');
    if (!b) { b = document.createElement('div'); b.id = 'talq-word-bubble'; document.body.appendChild(b); }
    const rect = el.getBoundingClientRect();
    b.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:3px;"><strong dir="ltr">${_escHtml(fr)}</strong>${penalty ? `<span style="font-size:11px;font-weight:800;color:#fbbf24;">−${Number(penalty)}%</span>` : ''}</div><div class="talq-b-ar">${_escHtml(ar || 'جارٍ جلب الترجمة...')}</div>`;
    b.style.top = Math.max(12, rect.top - 72) + 'px';
    b.style.left = Math.max(12, Math.min(window.innerWidth - 260, rect.left)) + 'px';
    b.style.display = 'block';
    clearTimeout(window.__talqBT);
    window.__talqBT = setTimeout(() => { b.style.display = 'none'; }, 3800);
  }
  document.addEventListener('contextmenu', function(ev) {
    if (ev.target && ev.target.closest && ev.target.closest('.pk-word')) ev.preventDefault();
  }, true);
  let _lpTimer = null;
  let _lpStartX = 0;
  let _lpStartY = 0;
  document.addEventListener('pointerdown', function(ev) {
    const wEl = ev.target && ev.target.closest ? ev.target.closest('.pk-word') : null;
    if (!wEl) {
      const b = document.getElementById('talq-word-bubble');
      if (b && !ev.target.closest('#talq-word-bubble')) b.style.display = 'none';
      return;
    }
    _lpStartX = ev.clientX || 0;
    _lpStartY = ev.clientY || 0;
    wEl.classList.add('is-held');
    clearTimeout(_lpTimer);
    _lpTimer = setTimeout(async () => {
      const fr = (wEl.textContent || '').trim();
      const { clean, ar } = _lookupLocalGloss(fr);
      const qr = (typeof ui !== 'undefined' && ui && ui.quizR) ? ui.quizR : null;
      const inQuiz = !!(qr && !qr.done && !wEl.classList.contains('is-revealed'));
      const pen = inQuiz ? _calcPenalty(qr) : 0;
      if (inQuiz) { qr.helperPenalty = (qr.helperPenalty || 0) + pen; wEl.classList.add('is-revealed'); }
      _showBubble(wEl, fr, ar, pen);
      _saveToReview(clean || fr, ar);
      if (!ar && clean) {
        try {
          const resp = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=fr|ar`);
          if (resp && resp.ok) {
            const data = await resp.json();
            const tr = data && data.responseData && String(data.responseData.translatedText || '').trim();
            if (tr && !/MYMEMORY|INVALID/i.test(tr) && tr.toLowerCase() !== clean) {
              _glossCache[clean] = tr;
              try { localStorage.setItem(GLOSS_KEY, JSON.stringify(_glossCache)); } catch (_) {}
              const el = document.querySelector('#talq-word-bubble .talq-b-ar');
              if (el) el.textContent = tr;
              _saveToReview(clean, tr);
            }
          }
        } catch (_) {}
      }
    }, 360);
  }, true);
  ['pointerup', 'pointercancel'].forEach((evt) => {
    document.addEventListener(evt, () => {
      clearTimeout(_lpTimer);
      document.querySelectorAll('.pk-word.is-held').forEach((x) => x.classList.remove('is-held'));
    }, true);
  });
  document.addEventListener('pointermove', (ev) => {
    if (!_lpTimer) return;
    if (Math.hypot((ev.clientX || 0) - _lpStartX, (ev.clientY || 0) - _lpStartY) > 10) {
      clearTimeout(_lpTimer);
      _lpTimer = null;
      document.querySelectorAll('.pk-word.is-held').forEach((x) => x.classList.remove('is-held'));
    }
  }, true);

  // === #13 Real Web Audio API Analyser driving Listening Waveform ===
  let _ac = null;
  let _srcMap = new WeakMap();
  let _raf = 0;
  function _stopWave() {
    if (_raf) { cancelAnimationFrame(_raf); _raf = 0; }
    document.querySelectorAll('.talq-wave-btn').forEach((btn) => {
      btn.classList.remove('is-live-audio', 'is-playing');
      btn.querySelectorAll('.talq-wave-bar').forEach((b) => { b.style.height = '18%'; b.style.opacity = '0.45'; });
    });
  }
  function _attachWave(audioEl) {
    if (!audioEl) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!_ac) _ac = new AC();
      if (_ac.state === 'suspended') _ac.resume().catch(() => {});
      if (!_srcMap.has(audioEl)) {
        const src = _ac.createMediaElementSource(audioEl);
        const an = _ac.createAnalyser();
        an.fftSize = 64;
        an.smoothingTimeConstant = 0.72;
        src.connect(an);
        an.connect(_ac.destination);
        _srcMap.set(audioEl, an);
      }
      const an = _srcMap.get(audioEl);
      if (!an) return;
      const data = new Uint8Array(an.frequencyBinCount);
      if (_raf) cancelAnimationFrame(_raf);
      const tick = () => {
        const btn = document.querySelector('.talq-wave-btn');
        if (!btn || !audioEl || audioEl.paused || audioEl.ended) { _stopWave(); return; }
        btn.classList.add('is-playing', 'is-live-audio');
        an.getByteFrequencyData(data);
        let avg = 0;
        for (let i = 0; i < data.length; i++) avg += data[i];
        avg = data.length ? avg / data.length : 0;
        const bars = btn.querySelectorAll('.talq-wave-bar');
        bars.forEach((b, idx) => {
          const bin = Math.min(data.length - 1, Math.floor((idx / Math.max(1, bars.length)) * 12) + 1);
          const v = data[bin] || 0;
          const pct = avg < 3 ? 14 : Math.max(14, Math.min(96, Math.round(14 + (v / 255) * 82)));
          b.style.height = pct + '%';
          b.style.opacity = avg < 3 ? '0.45' : String((0.55 + (v / 255) * 0.45).toFixed(2));
        });
        _raf = requestAnimationFrame(tick);
      };
      _raf = requestAnimationFrame(tick);
    } catch (_) {}
  }
  document.addEventListener('play', (ev) => { if (ev.target && ev.target.tagName === 'AUDIO') _attachWave(ev.target); }, true);
  document.addEventListener('pause', (ev) => { if (ev.target && ev.target.tagName === 'AUDIO') _stopWave(); }, true);
  document.addEventListener('ended', (ev) => { if (ev.target && ev.target.tagName === 'AUDIO') _stopWave(); }, true);

  // === #13 Sentence Navigation & Real Neural MP3 Slice Playback ===
  let _sentTimer = null;
  let _sentReqToken = 0;
  function _normTok(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  }
  function _findSentBoundsInTimings(timings, sents, sIdx) {
    if (!Array.isArray(timings) || !timings.length) return null;
    const tokenize = (str) => String(str || '').split(/[\s'’\-—–.,!?;:()«»"]+/).map(_normTok).filter(Boolean);
    let cursor = 0;
    let startT = null, endT = null;
    for (let i = 0; i <= sIdx && i < sents.length; i++) {
      const toks = tokenize(sents[i]);
      if (!toks.length) continue;
      let sHit = cursor;
      for (let j = cursor; j < Math.min(timings.length, cursor + 8); j++) {
        if (_normTok(timings[j].w) === toks[0]) { sHit = j; break; }
      }
      const eHit = Math.min(timings.length - 1, sHit + toks.length - 1);
      if (i === sIdx) {
        startT = timings[Math.min(sHit, timings.length - 1)];
        endT = timings[eHit];
      }
      cursor = Math.min(timings.length, eHit + 1);
    }
    if (startT && endT && Number.isFinite(startT.s) && Number.isFinite(endT.e)) {
      return { t0: Math.max(0, startT.s - 0.08), t1: endT.e + 0.16 };
    }
    return null;
  }
  document.addEventListener('click', async function(ev) {
    const btn = ev.target && ev.target.closest ? ev.target.closest('[data-lnav]') : null;
    if (!btn || typeof ui === 'undefined' || !ui || !ui.quizR) return;
    const qr = ui.quizR;
    const sents = (typeof splitStorySentences === 'function') ? splitStorySentences(qr.item.text_fr || '') : [qr.item.text_fr || ''];
    if (!qr.sRevealedFr) qr.sRevealedFr = {};
    if (!qr.sRevealedAr) qr.sRevealedAr = {};
    const act = btn.dataset.lnav;
    if (act === 'prev') { qr.sIdx = Math.max(0, (qr.sIdx || 0) - 1); qr.sShowFr = !!qr.sRevealedFr[qr.sIdx]; qr.sShowAr = !!qr.sRevealedAr[qr.sIdx]; renderPassageStage(qr.kind); return; }
    if (act === 'next') { qr.sIdx = Math.min(sents.length - 1, (qr.sIdx || 0) + 1); qr.sShowFr = !!qr.sRevealedFr[qr.sIdx]; qr.sShowAr = !!qr.sRevealedAr[qr.sIdx]; renderPassageStage(qr.kind); return; }
    if (act === 'showfr') { const i = qr.sIdx || 0; if (!qr.sRevealedFr[i]) { qr.sRevealedFr[i] = true; if (!qr.done) qr.helperPenalty = (qr.helperPenalty || 0) + 4; } qr.sShowFr = true; renderPassageStage(qr.kind); return; }
    if (act === 'showar') { const i = qr.sIdx || 0; if (!qr.sRevealedAr[i]) { qr.sRevealedAr[i] = true; if (!qr.done) qr.helperPenalty = (qr.helperPenalty || 0) + 8; } qr.sShowAr = true; renderPassageStage(qr.kind); return; }
    if (act === 'play') {
      ev.preventDefault();
      const mySentToken = ++_sentReqToken;
      const sIdx = Math.min(sents.length - 1, Math.max(0, qr.sIdx || 0));
      const curSent = sents[sIdx] || '';
      if (!curSent) return;
      const spd = Number(qr.speed) || 1;
      if (_sentTimer) { clearTimeout(_sentTimer); _sentTimer = null; }
      try { if (typeof _stopAllDirectAudio === 'function') _stopAllDirectAudio(); } catch (_) {}
      const mp3Rel = `./audio/pk/${encodeURIComponent(qr.item.id)}.mp3`;
      const url = (typeof window.talqResolveAudioUrl === 'function') ? window.talqResolveAudioUrl(mp3Rel) : mp3Rel;
      let timings = null;
      try { if (typeof loadPkTimingsForPath === 'function') timings = await loadPkTimingsForPath(mp3Rel); } catch (_) {}
      if (mySentToken !== _sentReqToken) return;
      const audio = new Audio();
      audio.src = url;
      audio.playbackRate = spd;
      const wc = sents.map((s) => s.trim().split(/\s+/).filter(Boolean).length);
      let before = 0, total = 0;
      wc.forEach((n, i) => { if (i < sIdx) before += n; total += n; });
      const curW = wc[sIdx] || 1;
      const start = () => {
        if (mySentToken !== _sentReqToken) return;
        const dur = audio.duration || 10;
        let t0 = (before / Math.max(1, total)) * dur;
        let t1 = ((before + curW) / Math.max(1, total)) * dur;
        const exact = _findSentBoundsInTimings(timings, sents, sIdx);
        if (exact) { t0 = exact.t0; t1 = Math.min(dur, exact.t1); }
        try { if (typeof _stopAllDirectAudio === 'function') _stopAllDirectAudio(); } catch (_) {}
        try { _activeAudio = audio; } catch (_) {}
        audio.currentTime = Math.max(0, t0);
        _attachWave(audio);
        audio.play().then(() => {
          if (mySentToken !== _sentReqToken) { try { audio.pause(); } catch (_) {} return; }
          _sentTimer = setTimeout(() => { try { audio.pause(); } catch (_) {} _stopWave(); }, Math.max(600, ((t1 - t0) / Math.max(0.5, spd)) * 1000));
        }).catch(() => { if (mySentToken === _sentReqToken && typeof speakQueue === 'function') speakQueue([curSent], 'fr-FR', spd); });
      };
      if (audio.readyState >= 1) start();
      else {
        audio.addEventListener('loadedmetadata', start, { once: true });
        audio.addEventListener('error', () => { if (mySentToken === _sentReqToken && typeof speakQueue === 'function') speakQueue([curSent], 'fr-FR', spd); }, { once: true });
        audio.load();
      }
    }
  }, true);

  // === #17 Paragraph Personal Best Time Persistence ===
  const PARA_KEY = 'talq_para_best_v1';
  window.talqGetParaBestMs = function(key) {
    try { return Number((JSON.parse(localStorage.getItem(PARA_KEY) || '{}') || {})[key]) || 0; } catch (_) { return 0; }
  };
  window.talqSaveParaBestMs = function(key, ms) {
    if (!key || !(ms > 0)) return false;
    try {
      const m = JSON.parse(localStorage.getItem(PARA_KEY) || '{}') || {};
      const prev = Number(m[key]) || 0;
      if (!prev || ms < prev) { m[key] = Math.round(ms); localStorage.setItem(PARA_KEY, JSON.stringify(m)); return true; }
    } catch (_) {}
    return false;
  };
})();
