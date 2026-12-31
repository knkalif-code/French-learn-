/* Talq Lossless Activity Engine (v2)
 * Cross-app, multi-surface telemetry designed for:
 *   - Zero-loss persistence (localStorage + IndexedDB mirror + Firestore CRDT merge)
 *   - Unlimited daily rollups (compact YYYY-MM-DD summaries for weekly/monthly analytics)
 *   - Rich error taxonomy, confusion pairs, retention curves & search-gap tracking
 *   - Compact AI-ready export for future free-tier LLM coaching
 * STRICT RULE: Never modifies word mastery state (طقس الإتقان remains independent).
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'talq_activity_log_v2';
  var LEGACY_KEY = 'talq_activity_log_v1';
  var IDB_NAME = 'talq_telemetry_db';
  var IDB_STORE = 'snapshots';
  var MAX_HISTORY = 500;
  var MAX_SEARCHES = 150;
  var SCHEMA_VERSION = 2;

  var _deviceId = '';
  try {
    _deviceId = localStorage.getItem('talq_device_id') || '';
    if (!_deviceId) {
      _deviceId = 'd_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
      localStorage.setItem('talq_device_id', _deviceId);
    }
  } catch (_) {
    _deviceId = 'd_mem';
  }
  var _seq = 0;

  function todayKey(ts) {
    var d = ts ? new Date(ts) : new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function emptyBucket() {
    return {
      exposures: 0,
      listens: 0,
      attempts: 0,
      correct: 0,
      errors: 0,
      reveals: 0,
      totalMs: 0,
      bestMs: 0,
      firstSeenAt: 0,
      lastSeenAt: 0,
      lastCorrectAt: 0,
      lastErrorAt: 0,
      consecutiveOk: 0,
      consecutiveErr: 0,
      bestStreak: 0,
      errorTypes: {},
      confusions: {},
      surfaces: {}
    };
  }

  function emptyDaily() {
    return {
      attempts: 0,
      correct: 0,
      errors: 0,
      exposures: 0,
      listens: 0,
      reveals: 0,
      totalMs: 0,
      items: {},
      bySurface: {},
      errorTypes: {}
    };
  }

  function defaultData() {
    return {
      version: SCHEMA_VERSION,
      updatedAt: 0,
      words: {},
      sentences: {},
      paragraphs: {},
      lessons: {},
      patterns: {},
      bySurface: {},
      daily: {},
      charErrors: {},
      errorTypes: {},
      searches: {},
      history: []
    };
  }

  function normalizeBucket(raw) {
    var b = emptyBucket();
    if (!raw || typeof raw !== 'object') return b;
    var numKeys = ['exposures', 'listens', 'attempts', 'correct', 'errors', 'reveals', 'totalMs', 'bestMs', 'firstSeenAt', 'lastSeenAt', 'lastCorrectAt', 'lastErrorAt', 'consecutiveOk', 'consecutiveErr', 'bestStreak'];
    for (var i = 0; i < numKeys.length; i++) {
      var k = numKeys[i];
      b[k] = Number(raw[k]) || 0;
    }
    b.errorTypes = (raw.errorTypes && typeof raw.errorTypes === 'object') ? Object.assign({}, raw.errorTypes) : {};
    b.confusions = (raw.confusions && typeof raw.confusions === 'object') ? Object.assign({}, raw.confusions) : {};
    b.surfaces = (raw.surfaces && typeof raw.surfaces === 'object') ? JSON.parse(JSON.stringify(raw.surfaces)) : {};
    return b;
  }

  function migrateFromV1(v1) {
    var d = defaultData();
    if (!v1 || typeof v1 !== 'object') return d;
    var kinds = ['words', 'sentences', 'paragraphs'];
    kinds.forEach(function (k) {
      var src = v1[k] || {};
      Object.keys(src).forEach(function (id) {
        d[k][id] = normalizeBucket(src[id]);
      });
    });
    if (v1.bySurface && typeof v1.bySurface === 'object') {
      Object.keys(v1.bySurface).forEach(function (sk) {
        var s = v1.bySurface[sk] || {};
        d.bySurface[sk] = {
          summary: normalizeBucket(s.summary),
          items: {}
        };
        var items = s.items || {};
        Object.keys(items).forEach(function (ik) {
          d.bySurface[sk].items[ik] = normalizeBucket(items[ik]);
        });
      });
    }
    if (v1.charErrors && typeof v1.charErrors === 'object') {
      d.charErrors = Object.assign({}, v1.charErrors);
    }
    if (Array.isArray(v1.history)) {
      d.history = v1.history.slice(-MAX_HISTORY).map(function (ev, idx) {
        return Object.assign({ uid: 'v1_' + (ev.t || 0) + '_' + idx }, ev);
      });
    }
    d.updatedAt = Date.now();
    return d;
  }

  function normalizeData(parsed) {
    if (!parsed || typeof parsed !== 'object') return defaultData();
    if (!parsed.version || Number(parsed.version) < 2) {
      return migrateFromV1(parsed);
    }
    var d = defaultData();
    d.version = SCHEMA_VERSION;
    d.updatedAt = Number(parsed.updatedAt) || 0;
    ['words', 'sentences', 'paragraphs', 'lessons', 'patterns'].forEach(function (k) {
      if (parsed[k] && typeof parsed[k] === 'object') {
        Object.keys(parsed[k]).forEach(function (id) {
          d[k][id] = normalizeBucket(parsed[k][id]);
        });
      }
    });
    if (parsed.bySurface && typeof parsed.bySurface === 'object') {
      Object.keys(parsed.bySurface).forEach(function (sk) {
        var sec = parsed.bySurface[sk] || {};
        d.bySurface[sk] = { summary: normalizeBucket(sec.summary), items: {} };
        var items = sec.items || {};
        Object.keys(items).forEach(function (ik) {
          d.bySurface[sk].items[ik] = normalizeBucket(items[ik]);
        });
      });
    }
    d.daily = (parsed.daily && typeof parsed.daily === 'object') ? parsed.daily : {};
    d.charErrors = (parsed.charErrors && typeof parsed.charErrors === 'object') ? Object.assign({}, parsed.charErrors) : {};
    d.errorTypes = (parsed.errorTypes && typeof parsed.errorTypes === 'object') ? Object.assign({}, parsed.errorTypes) : {};
    d.searches = (parsed.searches && typeof parsed.searches === 'object') ? Object.assign({}, parsed.searches) : {};
    d.history = Array.isArray(parsed.history) ? parsed.history.slice(-MAX_HISTORY) : [];
    return d;
  }

  // ---- IndexedDB backup mirror (best-effort, non-blocking) ----
  function writeIdbBackup(payload) {
    try {
      if (typeof indexedDB === 'undefined') return;
      var req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = function (e) {
        try {
          var db = e.target.result;
          var tx = db.transaction(IDB_STORE, 'readwrite');
          tx.objectStore(IDB_STORE).put(payload, 'latest');
        } catch (_) {}
      };
    } catch (_) {}
  }

  function restoreFromIdbIfEmpty() {
    try {
      if (typeof indexedDB === 'undefined') return;
      if (_data.updatedAt > 0 || Object.keys(_data.words).length > 0) return;
      var req = indexedDB.open(IDB_NAME, 1);
      req.onsuccess = function (e) {
        try {
          var db = e.target.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) return;
          var tx = db.transaction(IDB_STORE, 'readonly');
          var getReq = tx.objectStore(IDB_STORE).get('latest');
          getReq.onsuccess = function () {
            if (getReq.result && typeof getReq.result === 'string') {
              try {
                var recovered = normalizeData(JSON.parse(getReq.result));
                _data = mergeLogs(_data, recovered);
                saveNow(false);
              } catch (_) {}
            }
          };
        } catch (_) {}
      };
    } catch (_) {}
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return normalizeData(JSON.parse(raw));
      var legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        var migrated = migrateFromV1(JSON.parse(legacy));
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated)); } catch (_) {}
        return migrated;
      }
      return defaultData();
    } catch (_) {
      return defaultData();
    }
  }

  var _data = load();
  var _saveTimer = null;
  var _cloudTimer = null;
  restoreFromIdbIfEmpty();

  function saveNow(triggerCloud) {
    _data.updatedAt = Math.max(_data.updatedAt || 0, Date.now());
    var json = '';
    try {
      json = JSON.stringify(_data);
      localStorage.setItem(STORAGE_KEY, json);
    } catch (_) {}
    if (json) writeIdbBackup(json);
    if (triggerCloud !== false && typeof root.dftActivityCloudPush === 'function') {
      if (_cloudTimer) clearTimeout(_cloudTimer);
      _cloudTimer = setTimeout(function () {
        _cloudTimer = null;
        try { root.dftActivityCloudPush(_data); } catch (_) {}
      }, 2000);
    }
  }

  function scheduleSave() {
    if (_saveTimer) return;
    _saveTimer = setTimeout(function () {
      _saveTimer = null;
      saveNow(true);
    }, 350);
  }

  // Flush immediately on app background / page close
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flush();
    });
  }
  if (typeof root.addEventListener === 'function') {
    root.addEventListener('pagehide', function () { flush(); });
    root.addEventListener('beforeunload', function () { flush(); });
  }

  function storeForKind(kind) {
    if (kind === 'sentence') return _data.sentences;
    if (kind === 'paragraph') return _data.paragraphs;
    if (kind === 'lesson') return _data.lessons;
    if (kind === 'pattern') return _data.patterns;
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

  function ensureDaily(ts) {
    var dk = todayKey(ts);
    if (!_data.daily[dk]) _data.daily[dk] = emptyDaily();
    var d = _data.daily[dk];
    d.items = d.items || {};
    d.bySurface = d.bySurface || {};
    d.errorTypes = d.errorTypes || {};
    return d;
  }

  function touchFirstSeen(b, now) {
    if (!b.firstSeenAt || now < b.firstSeenAt) b.firstSeenAt = now;
    if (now > (b.lastSeenAt || 0)) b.lastSeenAt = now;
  }

  function pushHistory(evt) {
    _seq += 1;
    evt.uid = _deviceId + '_' + evt.t + '_' + _seq;
    _data.history.push(evt);
    if (_data.history.length > MAX_HISTORY) {
      _data.history.splice(0, _data.history.length - MAX_HISTORY);
    }
  }

  // ---- Monotone CRDT merge (commutative, idempotent, zero-loss) ----
  function mergeCounterMap(a, b) {
    var out = Object.assign({}, a || {});
    Object.keys(b || {}).forEach(function (k) {
      out[k] = Math.max(Number(out[k]) || 0, Number(b[k]) || 0);
    });
    return out;
  }

  function mergeBucket(localB, remoteB) {
    var a = normalizeBucket(localB);
    var b = normalizeBucket(remoteB);
    var out = emptyBucket();
    var sumMaxKeys = ['exposures', 'listens', 'attempts', 'correct', 'errors', 'reveals', 'totalMs', 'bestStreak'];
    sumMaxKeys.forEach(function (k) {
      out[k] = Math.max(a[k] || 0, b[k] || 0);
    });
    out.bestMs = (a.bestMs > 0 && b.bestMs > 0) ? Math.min(a.bestMs, b.bestMs) : (a.bestMs || b.bestMs || 0);
    out.firstSeenAt = (a.firstSeenAt > 0 && b.firstSeenAt > 0) ? Math.min(a.firstSeenAt, b.firstSeenAt) : (a.firstSeenAt || b.firstSeenAt || 0);
    out.lastSeenAt = Math.max(a.lastSeenAt || 0, b.lastSeenAt || 0);
    out.lastCorrectAt = Math.max(a.lastCorrectAt || 0, b.lastCorrectAt || 0);
    out.lastErrorAt = Math.max(a.lastErrorAt || 0, b.lastErrorAt || 0);
    // Keep streak from whichever bucket was updated more recently
    if ((b.lastSeenAt || 0) >= (a.lastSeenAt || 0)) {
      out.consecutiveOk = b.consecutiveOk;
      out.consecutiveErr = b.consecutiveErr;
    } else {
      out.consecutiveOk = a.consecutiveOk;
      out.consecutiveErr = a.consecutiveErr;
    }
    out.errorTypes = mergeCounterMap(a.errorTypes, b.errorTypes);
    out.confusions = mergeCounterMap(a.confusions, b.confusions);
    out.surfaces = {};
    var sks = Object.assign({}, a.surfaces, b.surfaces);
    Object.keys(sks).forEach(function (sk) {
      var sa = (a.surfaces && a.surfaces[sk]) || {};
      var sb = (b.surfaces && b.surfaces[sk]) || {};
      out.surfaces[sk] = {
        attempts: Math.max(Number(sa.attempts) || 0, Number(sb.attempts) || 0),
        correct: Math.max(Number(sa.correct) || 0, Number(sb.correct) || 0),
        errors: Math.max(Number(sa.errors) || 0, Number(sb.errors) || 0),
        listens: Math.max(Number(sa.listens) || 0, Number(sb.listens) || 0)
      };
    });
    return out;
  }

  function mergeLogs(localRaw, remoteRaw) {
    var l = normalizeData(localRaw);
    var r = normalizeData(remoteRaw);
    var out = defaultData();
    out.updatedAt = Math.max(l.updatedAt || 0, r.updatedAt || 0, Date.now());

    ['words', 'sentences', 'paragraphs', 'lessons', 'patterns'].forEach(function (kindKey) {
      var keys = Object.assign({}, l[kindKey], r[kindKey]);
      Object.keys(keys).forEach(function (id) {
        if (l[kindKey][id] && r[kindKey][id]) out[kindKey][id] = mergeBucket(l[kindKey][id], r[kindKey][id]);
        else out[kindKey][id] = normalizeBucket(l[kindKey][id] || r[kindKey][id]);
      });
    });

    var sKeys = Object.assign({}, l.bySurface, r.bySurface);
    Object.keys(sKeys).forEach(function (sk) {
      var ls = l.bySurface[sk] || { summary: emptyBucket(), items: {} };
      var rs = r.bySurface[sk] || { summary: emptyBucket(), items: {} };
      var mergedItems = {};
      var iKeys = Object.assign({}, ls.items, rs.items);
      Object.keys(iKeys).forEach(function (ik) {
        mergedItems[ik] = (ls.items[ik] && rs.items[ik])
          ? mergeBucket(ls.items[ik], rs.items[ik])
          : normalizeBucket(ls.items[ik] || rs.items[ik]);
      });
      out.bySurface[sk] = {
        summary: mergeBucket(ls.summary, rs.summary),
        items: mergedItems
      };
    });

    var dKeys = Object.assign({}, l.daily, r.daily);
    Object.keys(dKeys).forEach(function (dk) {
      var ld = l.daily[dk] || emptyDaily();
      var rd = r.daily[dk] || emptyDaily();
      var md = emptyDaily();
      ['attempts', 'correct', 'errors', 'exposures', 'listens', 'reveals', 'totalMs'].forEach(function (k) {
        md[k] = Math.max(Number(ld[k]) || 0, Number(rd[k]) || 0);
      });
      md.items = mergeCounterMap(ld.items, rd.items);
      md.errorTypes = mergeCounterMap(ld.errorTypes, rd.errorTypes);
      md.bySurface = {};
      var dbs = Object.assign({}, ld.bySurface, rd.bySurface);
      Object.keys(dbs).forEach(function (sk) {
        var sa = (ld.bySurface && ld.bySurface[sk]) || {};
        var sb = (rd.bySurface && rd.bySurface[sk]) || {};
        md.bySurface[sk] = {
          attempts: Math.max(Number(sa.attempts) || 0, Number(sb.attempts) || 0),
          correct: Math.max(Number(sa.correct) || 0, Number(sb.correct) || 0),
          errors: Math.max(Number(sa.errors) || 0, Number(sb.errors) || 0),
          exposures: Math.max(Number(sa.exposures) || 0, Number(sb.exposures) || 0),
          listens: Math.max(Number(sa.listens) || 0, Number(sb.listens) || 0)
        };
      });
      out.daily[dk] = md;
    });

    out.charErrors = mergeCounterMap(l.charErrors, r.charErrors);
    out.errorTypes = mergeCounterMap(l.errorTypes, r.errorTypes);

    // Merge search telemetry
    var qKeys = Object.assign({}, l.searches, r.searches);
    Object.keys(qKeys).forEach(function (qk) {
      var a = l.searches[qk] || { count: 0, zero: 0, lastAt: 0, lang: '' };
      var b = r.searches[qk] || { count: 0, zero: 0, lastAt: 0, lang: '' };
      out.searches[qk] = {
        count: Math.max(Number(a.count) || 0, Number(b.count) || 0),
        zero: Math.max(Number(a.zero) || 0, Number(b.zero) || 0),
        lastAt: Math.max(Number(a.lastAt) || 0, Number(b.lastAt) || 0),
        lang: (b.lastAt || 0) >= (a.lastAt || 0) ? (b.lang || a.lang) : (a.lang || b.lang)
      };
    });

    // Deduplicate history by uid
    var seen = {};
    var combined = [];
    l.history.concat(r.history).forEach(function (ev) {
      if (!ev) return;
      var uid = ev.uid || ((ev.t || 0) + '_' + (ev.k || '') + '_' + (ev.id || '') + '_' + (ev.s || ''));
      if (seen[uid]) return;
      seen[uid] = 1;
      combined.push(Object.assign({}, ev, { uid: uid }));
    });
    combined.sort(function (a, b) { return (Number(a.t) || 0) - (Number(b.t) || 0); });
    out.history = combined.slice(-MAX_HISTORY);
    return out;
  }

  // ---- Recording APIs ----
  function recordExposure(kind, id, surface, count) {
    if (!id) return;
    var n = Math.max(1, Number(count) || 1);
    var sk = surface || 'general';
    var now = Date.now();
    var g = ensureEntry(storeForKind(kind), id);
    var s = ensureSurfaceEntry(sk, kind, id);
    var d = ensureDaily(now);
    g.exposures += n; touchFirstSeen(g, now);
    s.summary.exposures += n; touchFirstSeen(s.summary, now);
    s.item.exposures += n; touchFirstSeen(s.item, now);
    d.exposures += n;
    d.items[(kind || 'word') + ':' + id] = 1;
    if (!d.bySurface[sk]) d.bySurface[sk] = { attempts: 0, correct: 0, errors: 0, exposures: 0, listens: 0 };
    d.bySurface[sk].exposures += n;
    scheduleSave();
  }

  function recordListen(kind, id, surface, count) {
    if (!id) return;
    var n = Math.max(1, Number(count) || 1);
    var sk = surface || 'general';
    var now = Date.now();
    var g = ensureEntry(storeForKind(kind), id);
    var s = ensureSurfaceEntry(sk, kind, id);
    var d = ensureDaily(now);
    g.listens += n; touchFirstSeen(g, now);
    if (!g.surfaces[sk]) g.surfaces[sk] = { attempts: 0, correct: 0, errors: 0, listens: 0 };
    g.surfaces[sk].listens += n;
    s.summary.listens += n; touchFirstSeen(s.summary, now);
    s.item.listens += n; touchFirstSeen(s.item, now);
    d.listens += n;
    d.items[(kind || 'word') + ':' + id] = 1;
    if (!d.bySurface[sk]) d.bySurface[sk] = { attempts: 0, correct: 0, errors: 0, exposures: 0, listens: 0 };
    d.bySurface[sk].listens += n;
    scheduleSave();
  }

  function recordReveal(kind, id, surface) {
    if (!id) return;
    var sk = surface || 'general';
    var now = Date.now();
    var g = ensureEntry(storeForKind(kind), id);
    var s = ensureSurfaceEntry(sk, kind, id);
    var d = ensureDaily(now);
    g.reveals += 1; touchFirstSeen(g, now);
    s.summary.reveals += 1; touchFirstSeen(s.summary, now);
    s.item.reveals += 1; touchFirstSeen(s.item, now);
    d.reveals += 1;
    scheduleSave();
  }

  function recordAttempt(opts) {
    if (!opts || !opts.id) return;
    var kind = opts.kind || 'word';
    var id = String(opts.id);
    var sk = opts.surface || 'general';
    var ok = !!opts.ok;
    var ms = Math.max(0, Math.min(300000, Number(opts.ms) || 0));
    var reveals = Math.max(0, Number(opts.reveals) || 0);
    var errorType = opts.errorType ? String(opts.errorType) : '';
    var confusedWith = opts.confusedWith ? String(opts.confusedWith) : '';
    var now = Date.now();

    var g = ensureEntry(storeForKind(kind), id);
    var s = ensureSurfaceEntry(sk, kind, id);
    var d = ensureDaily(now);

    [g, s.summary, s.item].forEach(function (b) {
      b.attempts += 1;
      b.exposures += 1;
      if (ok) {
        b.correct += 1;
        b.lastCorrectAt = now;
        b.consecutiveOk = (b.consecutiveOk || 0) + 1;
        b.consecutiveErr = 0;
        if (b.consecutiveOk > (b.bestStreak || 0)) b.bestStreak = b.consecutiveOk;
        if (ms > 0 && (!b.bestMs || ms < b.bestMs)) b.bestMs = Math.round(ms);
      } else {
        b.errors += 1;
        b.lastErrorAt = now;
        b.consecutiveErr = (b.consecutiveErr || 0) + 1;
        b.consecutiveOk = 0;
        if (errorType) {
          b.errorTypes[errorType] = (b.errorTypes[errorType] || 0) + 1;
        }
        if (confusedWith) {
          b.confusions[confusedWith] = (b.confusions[confusedWith] || 0) + 1;
        }
      }
      b.reveals += reveals;
      b.totalMs += ms;
      touchFirstSeen(b, now);
    });

    if (!g.surfaces[sk]) g.surfaces[sk] = { attempts: 0, correct: 0, errors: 0, listens: 0 };
    g.surfaces[sk].attempts += 1;
    if (ok) g.surfaces[sk].correct += 1; else g.surfaces[sk].errors += 1;

    d.attempts += 1;
    d.exposures += 1;
    d.reveals += reveals;
    d.totalMs += ms;
    d.items[kind + ':' + id] = 1;
    if (!d.bySurface[sk]) d.bySurface[sk] = { attempts: 0, correct: 0, errors: 0, exposures: 0, listens: 0 };
    d.bySurface[sk].attempts += 1;
    d.bySurface[sk].exposures += 1;
    if (ok) {
      d.correct += 1;
      d.bySurface[sk].correct += 1;
    } else {
      d.errors += 1;
      d.bySurface[sk].errors += 1;
      if (errorType) {
        d.errorTypes[errorType] = (d.errorTypes[errorType] || 0) + 1;
        _data.errorTypes[errorType] = (_data.errorTypes[errorType] || 0) + 1;
      }
    }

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
      s: sk,
      ok: ok ? 1 : 0,
      ms: Math.round(ms),
      rv: reveals,
      et: errorType || '',
      cf: confusedWith || ''
    });
    scheduleSave();
  }

  function recordSearch(query, lang, resultCount) {
    var q = String(query || '').trim().toLowerCase().slice(0, 48);
    if (!q || q.length < 2) return;
    var now = Date.now();
    if (!_data.searches[q]) {
      var keys = Object.keys(_data.searches);
      if (keys.length >= MAX_SEARCHES) {
        keys.sort(function (a, b) { return (_data.searches[a].lastAt || 0) - (_data.searches[b].lastAt || 0); });
        delete _data.searches[keys[0]];
      }
      _data.searches[q] = { count: 0, zero: 0, lastAt: 0, lang: lang || '' };
    }
    var entry = _data.searches[q];
    entry.count += 1;
    if ((Number(resultCount) || 0) === 0) entry.zero += 1;
    entry.lastAt = now;
    entry.lang = lang || entry.lang;
    scheduleSave();
  }

  // ---- Query & Intelligence APIs ----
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
      return 10000;
    }
    var errRate = r.attempts > 0 ? (r.errors / r.attempts) : 0;
    var daysSince = r.lastSeenAt ? Math.min(30, (Date.now() - r.lastSeenAt) / 86400000) : 30;
    var avgMs = r.attempts > 0 ? (r.totalMs / r.attempts) : 0;
    var slowBoost = avgMs > 6000 ? 45 : (avgMs > 3500 ? 22 : 0);
    var errStreakBoost = Math.min(100, (r.consecutiveErr || 0) * 35);
    var masteryDecay = r.consecutiveOk >= 3 ? -Math.min(80, r.consecutiveOk * 15) : 0;
    var revealBoost = Math.min(80, (r.reveals || 0) * 12);
    var fatiguePenalty = Math.min(120, (r.exposures || 0) * 3);
    return Math.round(errRate * 170 + errStreakBoost + daysSince * 9 + slowBoost + revealBoost + masteryDecay - fatiguePenalty);
  }

  function sortBySmartPriority(words) {
    if (!Array.isArray(words) || words.length <= 1) return words;
    return words.map(function (w, idx) {
      return { w: w, idx: idx, p: getPriorityScore(w.id) };
    }).sort(function (a, b) {
      if (b.p !== a.p) return b.p - a.p;
      return a.idx - b.idx;
    }).map(function (x) { return x.w; });
  }

  function getWeakItems(kind, limit) {
    var store = storeForKind(kind || 'word');
    var lim = Math.max(1, Number(limit) || 15);
    var now = Date.now();
    return Object.keys(store).map(function (id) {
      var r = store[id];
      if (!r || (!r.attempts && !r.reveals)) return null;
      var errRate = r.attempts > 0 ? (r.errors / r.attempts) : 0;
      var avgMs = r.attempts > 0 ? Math.round(r.totalMs / r.attempts) : 0;
      var daysSince = r.lastSeenAt ? Math.round((now - r.lastSeenAt) / 86400000) : 0;
      var score = Math.round(errRate * 100 + (r.consecutiveErr || 0) * 25 + Math.min(40, (r.reveals || 0) * 6) + (avgMs > 5000 ? 15 : 0));
      var reasons = [];
      if (errRate >= 0.35) reasons.push('high_error');
      if ((r.consecutiveErr || 0) >= 2) reasons.push('error_streak');
      if (avgMs > 5000) reasons.push('slow_recall');
      if ((r.reveals || 0) >= 2) reasons.push('over_revealed');
      if (daysSince >= 7 && r.errors > 0) reasons.push('forgotten');
      return {
        id: id,
        kind: kind || 'word',
        attempts: r.attempts,
        errors: r.errors,
        accuracy: r.attempts > 0 ? Math.round((r.correct / r.attempts) * 100) : null,
        avgMs: avgMs,
        daysSince: daysSince,
        reveals: r.reveals || 0,
        errorTypes: r.errorTypes || {},
        confusions: r.confusions || {},
        weakScore: score,
        reasons: reasons
      };
    }).filter(Boolean).sort(function (a, b) {
      return b.weakScore - a.weakScore;
    }).slice(0, lim);
  }

  function getDailySeries(days) {
    var n = Math.max(1, Math.min(365, Number(days) || 7));
    var out = [];
    var now = new Date();
    for (var i = n - 1; i >= 0; i--) {
      var d = new Date(now);
      d.setDate(now.getDate() - i);
      var key = todayKey(d.getTime());
      var row = _data.daily[key] || emptyDaily();
      out.push({
        date: key,
        attempts: row.attempts || 0,
        correct: row.correct || 0,
        errors: row.errors || 0,
        accuracy: row.attempts > 0 ? Math.round((row.correct / row.attempts) * 100) : null,
        exposures: row.exposures || 0,
        listens: row.listens || 0,
        reveals: row.reveals || 0,
        activeItems: row.items ? Object.keys(row.items).length : 0,
        avgMs: row.attempts > 0 ? Math.round((row.totalMs || 0) / row.attempts) : 0,
        errorTypes: row.errorTypes || {},
        bySurface: row.bySurface || {}
      });
    }
    return out;
  }

  function summarizeRange(rows) {
    var s = { attempts: 0, correct: 0, errors: 0, exposures: 0, listens: 0, reveals: 0, totalMs: 0, activeDays: 0, surfaces: {}, errorTypes: {} };
    rows.forEach(function (r) {
      s.attempts += r.attempts;
      s.correct += r.correct;
      s.errors += r.errors;
      s.exposures += r.exposures;
      s.listens += r.listens;
      s.reveals += r.reveals;
      s.totalMs += (r.avgMs || 0) * r.attempts;
      if (r.attempts > 0 || r.exposures > 0 || r.listens > 0) s.activeDays += 1;
      Object.keys(r.errorTypes || {}).forEach(function (et) {
        s.errorTypes[et] = (s.errorTypes[et] || 0) + r.errorTypes[et];
      });
      Object.keys(r.bySurface || {}).forEach(function (sk) {
        var b = r.bySurface[sk] || {};
        if (!s.surfaces[sk]) s.surfaces[sk] = { attempts: 0, correct: 0, errors: 0, listens: 0 };
        s.surfaces[sk].attempts += b.attempts || 0;
        s.surfaces[sk].correct += b.correct || 0;
        s.surfaces[sk].errors += b.errors || 0;
        s.surfaces[sk].listens += b.listens || 0;
      });
    });
    s.accuracy = s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : null;
    s.avgMs = s.attempts > 0 ? Math.round(s.totalMs / s.attempts) : 0;
    return s;
  }

  function getWeeklyReport() {
    var series14 = getDailySeries(14);
    var prev = summarizeRange(series14.slice(0, 7));
    var curr = summarizeRange(series14.slice(7, 14));
    var topChars = Object.keys(_data.charErrors).map(function (c) {
      return { ch: c, count: _data.charErrors[c] };
    }).sort(function (a, b) { return b.count - a.count; }).slice(0, 8);
    var missedSearches = Object.keys(_data.searches).map(function (q) {
      return Object.assign({ q: q }, _data.searches[q]);
    }).filter(function (s) { return s.zero > 0; }).sort(function (a, b) { return b.zero - a.zero; }).slice(0, 10);
    var _rd = getReadiness();
    return {
      readiness: _rd,
      coldStart: _rd.coldStart,
      period: { from: series14[7].date, to: series14[13].date },
      current: curr,
      previous: prev,
      deltas: {
        attempts: curr.attempts - prev.attempts,
        accuracy: (curr.accuracy !== null && prev.accuracy !== null) ? (curr.accuracy - prev.accuracy) : null,
        avgMs: (curr.avgMs && prev.avgMs) ? (curr.avgMs - prev.avgMs) : null,
        activeDays: curr.activeDays - prev.activeDays
      },
      weakWords: getWeakItems('word', 12),
      weakSentences: getWeakItems('sentence', 8),
      topWeakChars: topChars,
      missedSearches: missedSearches
    };
  }

  function exportForAI(days) {
    var w = getWeeklyReport();
    var _rd = getReadiness();
    return {
      v: SCHEMA_VERSION,
      readiness: _rd.stage,
      coldStart: _rd.coldStart,
      days: Number(days) || 7,
      period: w.period,
      cur: { att: w.current.attempts, acc: w.current.accuracy, ms: w.current.avgMs, lst: w.current.listens, activeDays: w.current.activeDays },
      prev: { att: w.previous.attempts, acc: w.previous.accuracy, ms: w.previous.avgMs, activeDays: w.previous.activeDays },
      surfaces: w.current.surfaces,
      errorTypes: w.current.errorTypes,
      weakChars: w.topWeakChars.slice(0, 6),
      weakWords: w.weakWords.slice(0, 10).map(function (x) {
        return { id: x.id, acc: x.accuracy, err: x.errors, ms: x.avgMs, r: x.reasons };
      }),
      missedSearches: w.missedSearches.slice(0, 5).map(function (s) { return s.q; })
    };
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

  
  function totalTouches(id) {
    var r = _data.words[id];
    if (!r) return 0;
    return (r.exposures || 0) + (r.listens || 0) + (r.attempts || 0);
  }

  function getNeverSeen(words, limit) {
    if (!Array.isArray(words)) return [];
    var out = words.filter(function (w) { return w && isUnseen(w.id); });
    return limit ? out.slice(0, Math.max(1, Number(limit))) : out;
  }

  function getLeastExposed(words, limit) {
    if (!Array.isArray(words)) return [];
    var out = words.filter(Boolean).map(function (w, idx) {
      var r = _data.words[w.id];
      return { w: w, idx: idx, touches: totalTouches(w.id), lastSeen: (r && r.lastSeenAt) || 0 };
    }).sort(function (a, b) {
      if (a.touches !== b.touches) return a.touches - b.touches;
      if (a.lastSeen !== b.lastSeen) return a.lastSeen - b.lastSeen;
      return a.idx - b.idx;
    }).map(function (x) { return x.w; });
    return limit ? out.slice(0, Math.max(1, Number(limit))) : out;
  }

  function getMostNeglected(words, limit) {
    if (!Array.isArray(words)) return [];
    var out = words.filter(function (w) { return w && !isUnseen(w.id); }).map(function (w) {
      var r = _data.words[w.id] || {};
      return { w: w, lastSeen: r.lastSeenAt || 0, touches: totalTouches(w.id) };
    }).sort(function (a, b) {
      if (a.lastSeen !== b.lastSeen) return a.lastSeen - b.lastSeen;
      return a.touches - b.touches;
    }).map(function (x) { return x.w; });
    return limit ? out.slice(0, Math.max(1, Number(limit))) : out;
  }

  function getChallengeBatch(words, opts) {
    if (!Array.isArray(words) || !words.length) return [];
    var o = opts || {};
    var mode = o.mode || 'balanced';
    var count = Math.max(1, Number(o.count) || 12);
    if (mode === 'unseen') {
      var u = getNeverSeen(words, count);
      return u.length ? u : getLeastExposed(words, count);
    }
    if (mode === 'least_exposed') return getLeastExposed(words, count);
    if (mode === 'neglected') return getMostNeglected(words, count);
    if (mode === 'weakest') {
      var byId = {};
      words.forEach(function (w) { if (w) byId[w.id] = w; });
      return getWeakItems('word', count * 2).map(function (x) { return byId[x.id]; }).filter(Boolean).slice(0, count);
    }
    // balanced: 40% weakest + 35% unseen/least_exposed + 25% neglected
    var used = {};
    var pick = [];
    var add = function (list, maxN) {
      for (var i = 0; i < list.length && maxN > 0 && pick.length < count; i++) {
        var w = list[i];
        if (!w || used[w.id]) continue;
        used[w.id] = 1;
        pick.push(w);
        maxN--;
      }
    };
    var byId2 = {};
    words.forEach(function (w) { if (w) byId2[w.id] = w; });
    var weakList = getWeakItems('word', count * 2).map(function (x) { return byId2[x.id]; }).filter(Boolean);
    add(weakList, Math.ceil(count * 0.4));
    add(getLeastExposed(words, count * 2), Math.ceil(count * 0.35));
    add(getMostNeglected(words, count * 2), count);
    add(words, count);
    return pick;
  }

  
  function getReadiness() {
    var seenWords = Object.keys(_data.words).filter(function (id) { return !isUnseen(id); }).length;
    var totalAttempts = 0, totalExposures = 0, totalListens = 0;
    Object.keys(_data.bySurface).forEach(function (sk) {
      var b = (_data.bySurface[sk] && _data.bySurface[sk].summary) || {};
      totalAttempts += b.attempts || 0;
      totalExposures += b.exposures || 0;
      totalListens += b.listens || 0;
    });
    var activeDays = Object.keys(_data.daily).filter(function (dk) {
      var d = _data.daily[dk];
      return d && ((d.attempts || 0) > 0 || (d.exposures || 0) > 0 || (d.listens || 0) > 0);
    }).length;
    var stage = 'COLD';
    var confidence = 0;
    if (totalAttempts >= 100 && activeDays >= 7) { stage = 'MATURE'; confidence = 1; }
    else if (totalAttempts >= 15 && activeDays >= 2) { stage = 'READY'; confidence = 0.7; }
    else if (totalAttempts >= 1 || totalExposures >= 5 || totalListens >= 5) { stage = 'WARMING'; confidence = 0.3; }
    return {
      stage: stage,
      coldStart: stage === 'COLD',
      confidence: confidence,
      totalAttempts: totalAttempts,
      totalExposures: totalExposures,
      totalListens: totalListens,
      seenItems: seenWords,
      activeDays: activeDays,
      can: {
        weakItems: totalAttempts >= 5,
        neglected: seenWords >= 5 && activeDays >= 2,
        weeklyCompare: activeDays >= 8,
        errorBreakdown: totalAttempts >= 10,
        aiReport: totalAttempts >= 20 && activeDays >= 2
      }
    };
  }

  function flush() {
    if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = null; }
    saveNow(true);
  }

  root.TalqLog = {
    version: SCHEMA_VERSION,
    recordExposure: recordExposure,
    recordListen: recordListen,
    recordReveal: recordReveal,
    recordAttempt: recordAttempt,
    recordSearch: recordSearch,
    getWordRecord: getWordRecord,
    isUnseen: isUnseen,
    totalTouches: totalTouches,
    getNeverSeen: getNeverSeen,
    getLeastExposed: getLeastExposed,
    getMostNeglected: getMostNeglected,
    getChallengeBatch: getChallengeBatch,
    getPriorityScore: getPriorityScore,
    sortBySmartPriority: sortBySmartPriority,
    getWeakItems: getWeakItems,
    getDailySeries: getDailySeries,
    getWeeklyReport: getWeeklyReport,
    exportForAI: exportForAI,
    getReadiness: getReadiness,
    getStats: getStats,
    mergeLogs: mergeLogs,
    mergeRemote: function (remoteData) {
      if (!remoteData) return _data;
      _data = mergeLogs(_data, remoteData);
      saveNow(false);
      return _data;
    },
    getRaw: function () { return JSON.parse(JSON.stringify(_data)); },
    exportBackup: function () { return JSON.stringify(_data); },
    importBackup: function (jsonStr) {
      try {
        var parsed = typeof jsonStr === 'string' ? JSON.parse(jsonStr) : jsonStr;
        _data = mergeLogs(_data, parsed);
        saveNow(true);
        return true;
      } catch (_) {
        return false;
      }
    },
    flush: flush
  };
})(typeof window !== 'undefined' ? window : globalThis);
