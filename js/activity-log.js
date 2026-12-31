/* Talq Shared Internal Activity Log (v1)
 * Invisible, cross-app activity telemetry feeding smart sorting, quizzes & analytics.
 * STRICT RULE: Never modifies word mastery state (طقس الإتقان remains independent).
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'talq_activity_log_v1';
  var _sessionSeed = Math.floor(Math.random() * 1000003) + 1;
  var MAX_HISTORY = 200;

  function emptyBucket() {
    return {
      exposures: 0,
      listens: 0,
      attempts: 0,
      correct: 0,
      errors: 0,
      reveals: 0,
      totalMs: 0,
      lastSeenAt: 0
    };
  }

  function defaultData() {
    return {
      version: 1,
      words: {},
      sentences: {},
      paragraphs: {},
      bySurface: {},
      charErrors: {},
      history: []
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultData();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultData();
      parsed.words = parsed.words && typeof parsed.words === 'object' ? parsed.words : {};
      parsed.sentences = parsed.sentences && typeof parsed.sentences === 'object' ? parsed.sentences : {};
      parsed.paragraphs = parsed.paragraphs && typeof parsed.paragraphs === 'object' ? parsed.paragraphs : {};
      parsed.bySurface = parsed.bySurface && typeof parsed.bySurface === 'object' ? parsed.bySurface : {};
      parsed.charErrors = parsed.charErrors && typeof parsed.charErrors === 'object' ? parsed.charErrors : {};
      parsed.history = Array.isArray(parsed.history) ? parsed.history : [];
      return parsed;
    } catch (_) {
      return defaultData();
    }
  }

  var _data = load();
  var _saveTimer = null;

  function scheduleSave() {
    if (_saveTimer) return;
    _saveTimer = setTimeout(function () {
      _saveTimer = null;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(_data));
      } catch (_) {}
    }, 350);
  }

  function storeForKind(kind) {
    if (kind === 'sentence') return _data.sentences;
    if (kind === 'paragraph') return _data.paragraphs;
    return _data.words;
  }

  function ensureEntry(store, id) {
    if (!store[id]) store[id] = emptyBucket();
    return store[id];
  }

  function ensureSurfaceEntry(surface, kind, id) {
    var sk = surface || 'general';
    if (!_data.bySurface[sk]) _data.bySurface[sk] = { summary: emptyBucket(), items: {} };
    var sec = _data.bySurface[sk];
    var ik = (kind || 'word') + ':' + id;
    if (!sec.items[ik]) sec.items[ik] = emptyBucket();
    return { summary: sec.summary, item: sec.items[ik] };
  }

  function pushHistory(evt) {
    _data.history.push(evt);
    if (_data.history.length > MAX_HISTORY) {
      _data.history.splice(0, _data.history.length - MAX_HISTORY);
    }
  }

  function recordExposure(kind, id, surface, count) {
    if (!id) return;
    var n = Math.max(1, Number(count) || 1);
    var now = Date.now();
    var g = ensureEntry(storeForKind(kind), id);
    var s = ensureSurfaceEntry(surface, kind, id);
    g.exposures += n; g.lastSeenAt = now;
    s.summary.exposures += n; s.summary.lastSeenAt = now;
    s.item.exposures += n; s.item.lastSeenAt = now;
    scheduleSave();
  }

  function recordListen(kind, id, surface, count) {
    if (!id) return;
    var n = Math.max(1, Number(count) || 1);
    var now = Date.now();
    var g = ensureEntry(storeForKind(kind), id);
    var s = ensureSurfaceEntry(surface, kind, id);
    g.listens += n; g.lastSeenAt = now;
    s.summary.listens += n; s.summary.lastSeenAt = now;
    s.item.listens += n; s.item.lastSeenAt = now;
    scheduleSave();
  }

  function recordReveal(kind, id, surface) {
    if (!id) return;
    var now = Date.now();
    var g = ensureEntry(storeForKind(kind), id);
    var s = ensureSurfaceEntry(surface, kind, id);
    g.reveals += 1; g.lastSeenAt = now;
    s.summary.reveals += 1; s.summary.lastSeenAt = now;
    s.item.reveals += 1; s.item.lastSeenAt = now;
    scheduleSave();
  }

  function recordAttempt(opts) {
    if (!opts || !opts.id) return;
    var kind = opts.kind || 'word';
    var id = String(opts.id);
    var surface = opts.surface || 'general';
    var ok = !!opts.ok;
    var ms = Math.max(0, Math.min(300000, Number(opts.ms) || 0));
    var reveals = Math.max(0, Number(opts.reveals) || 0);
    var now = Date.now();

    var g = ensureEntry(storeForKind(kind), id);
    var s = ensureSurfaceEntry(surface, kind, id);
    [g, s.summary, s.item].forEach(function (b) {
      b.attempts += 1;
      b.exposures += 1;
      if (ok) b.correct += 1; else b.errors += 1;
      b.reveals += reveals;
      b.totalMs += ms;
      b.lastSeenAt = now;
    });

    if (Array.isArray(opts.wrongChars)) {
      opts.wrongChars.forEach(function (ch) {
        var c = String(ch || '').toLowerCase();
        if (!c || c.length > 2) return;
        _data.charErrors[c] = (_data.charErrors[c] || 0) + 1;
      });
    }

    pushHistory({
      t: now,
      k: kind,
      id: id,
      s: surface,
      ok: ok ? 1 : 0,
      ms: Math.round(ms),
      rv: reveals
    });
    scheduleSave();
  }

  function getWordRecord(id) {
    return _data.words[id] || null;
  }

  function isUnseen(id) {
    var r = _data.words[id];
    return !r || ((r.exposures || 0) === 0 && (r.listens || 0) === 0 && (r.attempts || 0) === 0);
  }

  function getPriorityScore(id) {
    var r = _data.words[id];
    if (!r || ((r.exposures || 0) === 0 && (r.listens || 0) === 0 && (r.attempts || 0) === 0)) {
      return 10000; // Top priority: never encountered even once!
    }
    var errRate = r.attempts > 0 ? (r.errors / r.attempts) : 0;
    var daysSince = r.lastSeenAt ? Math.min(30, (Date.now() - r.lastSeenAt) / 86400000) : 30;
    var avgMs = r.attempts > 0 ? (r.totalMs / r.attempts) : 0;
    var slowBoost = avgMs > 6000 ? 40 : (avgMs > 3500 ? 20 : 0);
    var revealBoost = Math.min(80, (r.reveals || 0) * 12);
    var fatiguePenalty = Math.min(120, (r.exposures || 0) * 3);
    return Math.round(errRate * 160 + daysSince * 8 + slowBoost + revealBoost - fatiguePenalty);
  }

  function sortBySmartPriority(words) {
    if (!Array.isArray(words) || words.length <= 1) return words;
    // Stable sort preserving natural curriculum order among equal-priority unseen words
    return words.map(function (w, idx) {
      return { w: w, idx: idx, p: getPriorityScore(w.id) };
    }).sort(function (a, b) {
      if (b.p !== a.p) return b.p - a.p;
      return a.idx - b.idx;
    }).map(function (x) { return x.w; });
  }

  function getStats(surface) {
    var src = surface ? ((_data.bySurface[surface] && _data.bySurface[surface].summary) || emptyBucket()) : null;
    var tot = src ? Object.assign({}, src) : emptyBucket();
    if (!src) {
      Object.keys(_data.bySurface).forEach(function (k) {
        var b = _data.bySurface[k].summary;
        tot.exposures += b.exposures || 0;
        tot.listens += b.listens || 0;
        tot.attempts += b.attempts || 0;
        tot.correct += b.correct || 0;
        tot.errors += b.errors || 0;
        tot.reveals += b.reveals || 0;
        tot.totalMs += b.totalMs || 0;
        if ((b.lastSeenAt || 0) > tot.lastSeenAt) tot.lastSeenAt = b.lastSeenAt;
      });
    }
    var seenWords = Object.keys(_data.words).filter(function (id) { return !isUnseen(id); }).length;
    var topChars = Object.keys(_data.charErrors).map(function (c) {
      return { ch: c, count: _data.charErrors[c] };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, 6);
    return {
      seenWords: seenWords,
      attempts: tot.attempts,
      correct: tot.correct,
      errors: tot.errors,
      accuracy: tot.attempts > 0 ? Math.round((tot.correct / tot.attempts) * 100) : null,
      avgMs: tot.attempts > 0 ? Math.round(tot.totalMs / tot.attempts) : 0,
      exposures: tot.exposures,
      listens: tot.listens,
      reveals: tot.reveals,
      topWeakChars: topChars
    };
  }

  root.TalqLog = {
    recordExposure: recordExposure,
    recordListen: recordListen,
    recordReveal: recordReveal,
    recordAttempt: recordAttempt,
    getWordRecord: getWordRecord,
    isUnseen: isUnseen,
    getPriorityScore: getPriorityScore,
    sortBySmartPriority: sortBySmartPriority,
    getStats: getStats,
    flush: function () {
      if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = null; }
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(_data)); } catch (_) {}
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
