/* Talq Writing Skill v2 — Modular Neumorphic Redesign
 * Preserves original hero image & never modifies word mastery state (طقس الإتقان).
 * Features:
 *  - Two tabs: التحديات (Challenges) / المسار (Path)
 *  - Analytics powered by window.TalqLog
 *  - Progressive challenge setup (Words / Sentences / Paragraphs)
 *  - Direct Transparent Overlay Trace (NO separate input, red hard-stop on wrong char)
 *  - Paragraphs: 3–5 sentences, Trace / Continuous Dictation / Step-by-step Dictation
 *  - Winding Path: 10 real curated stories with 2-half progress rings (extensible array)
 */
(function (root) {
  'use strict';

  var PATH_STORE_KEY = 'talq_writing_path_v2';
  var LOCAL_STATS_KEY = 'talq_writing_v2_stats';

  // Extensible curated seed stories (10 real stories, 3-4 sentences each)
  var PATH_STORIES = [
    {
      id: 'wp01', level: 'A1', topic: 'daily', title_fr: 'Un matin calme', title_ar: 'صباح هادئ',
      text_fr: "Je me lève tôt le matin. Je prends un grand café chaud. Ensuite, j'ouvre la fenêtre pour écouter les oiseaux. La journée commence très bien.",
      ar: 'أستيقظ باكراً في الصباح. أتناول قهوة ساخنة كبيرة. بعد ذلك أفتح النافذة لأسمع الطيور. يبدأ اليوم بشكل رائع.',
      keys: [{ fr: 'matin', ar: 'صباح' }, { fr: 'café', ar: 'قهوة' }, { fr: 'fenêtre', ar: 'نافذة' }]
    },
    {
      id: 'wp02', level: 'A1', topic: 'food', title_fr: 'À la boulangerie', title_ar: 'في المخبز',
      text_fr: "Bonjour madame, je voudrais une baguette fraîche. Je prends aussi deux croissants pour ma famille. Combien ça coûte ? Merci beaucoup et bonne journée.",
      ar: 'مرحباً سيدتي، أريد رغيف باغيت طازجاً. آخذ أيضاً قطعتي كرواسون لعائلتي. كم يكلف ذلك؟ شكراً جزيلاً ويومك سعيد.',
      keys: [{ fr: 'baguette', ar: 'رغيف خبز' }, { fr: 'famille', ar: 'عائلة' }, { fr: 'merci', ar: 'شكراً' }]
    },
    {
      id: 'wp03', level: 'A1', topic: 'travel', title_fr: 'Le départ en train', title_ar: 'المغادرة بالقطار',
      text_fr: "Nous arrivons à la gare à huit heures. Le train part dans dix minutes. J'ai mon billet dans ma poche. Ce voyage va être magnifique.",
      ar: 'نصل إلى المحطة عند الساعة الثامنة. يغادر القطار خلال عشر دقائق. تذكرتي في جيبي. هذه الرحلة ستكون رائعة.',
      keys: [{ fr: 'gare', ar: 'محطة' }, { fr: 'train', ar: 'قطار' }, { fr: 'billet', ar: 'تذكرة' }]
    },
    {
      id: 'wp04', level: 'A1', topic: 'home', title_fr: 'La nouvelle maison', title_ar: 'المنزل الجديد',
      text_fr: "Ma famille habite dans une petite maison blanche. Il y a un joli jardin devant la porte. Ma chambre est calme et lumineuse. J'aime beaucoup cet endroit.",
      ar: 'تسكن عائلتي في بيت صغير أبيض. توجد حديقة جميلة أمام الباب. غرفتي هادئة ومضيئة. أحب هذا المكان كثيراً.',
      keys: [{ fr: 'maison', ar: 'منزل' }, { fr: 'jardin', ar: 'حديقة' }, { fr: 'chambre', ar: 'غرفة' }]
    },
    {
      id: 'wp05', level: 'A2', topic: 'work', title_fr: 'Au bureau lundi', title_ar: 'في المكتب يوم الاثنين',
      text_fr: "Le lundi matin, je lis mes messages importants. Nous avons une réunion avec toute l'équipe à dix heures. Chacun explique son projet avec clarté. À midi, nous déjeunons ensemble.",
      ar: 'صباح الاثنين أقرأ رسائلي المهمة. لدينا اجتماع مع كامل الفريق عند العاشرة. كل شخص يشرح مشروعه بوضوح. عند الظهر نتغدى معاً.',
      keys: [{ fr: 'réunion', ar: 'اجتماع' }, { fr: 'équipe', ar: 'فريق' }, { fr: 'projet', ar: 'مشروع' }]
    },
    {
      id: 'wp06', level: 'A2', topic: 'health', title_fr: 'Une promenade utile', title_ar: 'نزهة مفيدة',
      text_fr: "Après le travail, je préfère marcher dans le parc. L'air frais aide à oublier la fatigue. Je bois toujours une bouteille d'eau pendant la marche. Mon corps se sent beaucoup mieux.",
      ar: 'بعد العمل أفضل المشي في الحديقة. الهواء المنعش يساعد على نسيان التعب. أشرب دائماً زجاجة ماء أثناء المشي. أشعر بتحسن كبير.',
      keys: [{ fr: 'marcher', ar: 'المشي' }, { fr: 'fatigue', ar: 'تعب' }, { fr: 'eau', ar: 'ماء' }]
    },
    {
      id: 'wp07', level: 'A2', topic: 'study', title_fr: 'Apprendre chaque jour', title_ar: 'التعلّم كل يوم',
      text_fr: "Chaque soir, j'étudie le français pendant vingt minutes. J'écris de nouvelles phrases dans mon cahier. Si je fais une erreur, je la corrige avec patience. Petit à petit, mes progrès deviennent visibles.",
      ar: 'كل مساء أدرس الفرنسية لمدة عشرين دقيقة. أكتب جملاً جديدة في دفتري. إذا أخطأت أصحح الخطأ بصبر. شيئاً فشيئاً يصبح تقدمي واضحاً.',
      keys: [{ fr: 'cahier', ar: 'دفتر' }, { fr: 'erreur', ar: 'خطأ' }, { fr: 'progrès', ar: 'تقدم' }]
    },
    {
      id: 'wp08', level: 'A2', topic: 'daily', title_fr: 'Un dîner entre amis', title_ar: 'عشاء مع الأصدقاء',
      text_fr: "Samedi soir, mes amis viennent manger chez moi. Nous préparons une grande salade et un plat chaud. Tout le monde rit et partage des histoires. Nous passons une soirée inoubliable.",
      ar: 'مساء السبت يأتي أصدقائي للأكل عندي. نحضر سلطة كبيرة وطبقاً ساخناً. الجميع يضحك ويشارك القصص. نقضي سهرة لا تُنسى.',
      keys: [{ fr: 'amis', ar: 'أصدقاء' }, { fr: 'salade', ar: 'سلطة' }, { fr: 'soirée', ar: 'سهرة' }]
    },
    {
      id: 'wp09', level: 'B1', topic: 'travel', title_fr: 'Une ville au bord de la mer', title_ar: 'مدينة على شاطئ البحر',
      text_fr: "L'été dernier, j'ai visité une ancienne ville près de la mer. Les rues étaient étroites mais pleines de couleurs. J'ai découvert un petit restaurant tenu par un couple très accueillant. Je garde de très beaux souvenirs de ce séjour.",
      ar: 'في الصيف الماضي زرت مدينة قديمة قرب البحر. كانت الشوارع ضيقة لكنها مليئة بالألوان. اكتشفت مطعماً صغيراً يديره زوجان لطيفان جداً. أحتفظ بذكريات جميلة جداً عن هذه الإقامة.',
      keys: [{ fr: 'ville', ar: 'مدينة' }, { fr: 'couleurs', ar: 'ألوان' }, { fr: 'souvenirs', ar: 'ذكريات' }]
    },
    {
      id: 'wp10', level: 'B1', topic: 'study', title_fr: 'Atteindre son objectif', title_ar: 'بلوغ الهدف',
      text_fr: "Réussir demande du temps et une vraie régularité. Il n'est pas nécessaire d'aller vite tous les jours. L'essentiel est de continuer même quand l'exercice semble difficile. Chaque petit effort finit toujours par payer.",
      ar: 'النجاح يتطلب وقتاً وانتظاماً حقيقياً. ليس ضرورياً أن تتقدم بسرعة كل يوم. الأهم هو الاستمرار حتى عندما يبدو التمرين صعباً. كل مجهود صغير يؤتي ثماره في النهاية.',
      keys: [{ fr: 'régularité', ar: 'انتظام' }, { fr: 'difficile', ar: 'صعب' }, { fr: 'effort', ar: 'مجهود' }]
    }
  ];

  // Runtime & persistent state
  var _tab = 'challenges'; // 'challenges' | 'path'
  var _setupOpen = false;
  var _pathModalId = null;
  var _session = null;
  var _setup = {
    level: 'words',      // 'words' | 'sentences' | 'paragraphs'
    mode: 'trace',       // 'trace' | 'standard' | 'dictation' | 'dict_cont' | 'dict_step'
    source: 'smart',     // 'smart' | 'all' | 'mastered' | 'unmastered' | 'family' | 'topic'
    sourceVal: '',
    count: 10,
    openMode: false,
    paraLevel: 'all'
  };

  function loadJson(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; } catch (_) { return fallback; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function loadPathState() { return loadJson(PATH_STORE_KEY, {}); }
  function savePathState(st) { saveJson(PATH_STORE_KEY, st); }
  function loadLocalStats() {
    return loadJson(LOCAL_STATS_KEY, { words: 0, sentences: 0, paragraphs: 0, sessions: 0, totalAcc: 0, totalMs: 0, bestAcc: 0 });
  }
  function bumpLocalStats(kind, acc, ms) {
    var s = loadLocalStats();
    if (kind === 'words' || kind === 'word') s.words++;
    else if (kind === 'sentences' || kind === 'sentence') s.sentences++;
    else s.paragraphs++;
    s.totalAcc = (s.totalAcc || 0) + acc;
    s.totalMs = (s.totalMs || 0) + (ms || 0);
    s.sessions = (s.sessions || 0) + 1;
    if (acc > (s.bestAcc || 0)) s.bestAcc = acc;
    saveJson(LOCAL_STATS_KEY, s);
  }

  function escHtml(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function normLoose(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[’‘`]/g, "'").replace(/[^a-z0-9œæ'\s-]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function splitSentences(text) {
    if (typeof root.splitStorySentences === 'function') return root.splitStorySentences(text);
    return String(text || '').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [String(text || '')];
  }

  function getWordsList() {
    return (typeof root.getAllWords === 'function') ? root.getAllWords() : [];
  }
  function isMastered(id) {
    return !!(typeof root.state !== 'undefined' && root.state && root.state.masteredMap && root.state.masteredMap[id]);
  }
  function getWordTopicSafe(w) {
    return (typeof root.getWordTopic === 'function') ? root.getWordTopic(w) : 'daily';
  }
  function speakFr(text, wordId) {
    if (wordId && typeof root.playNeuralWordAudio === 'function') {
      root.playNeuralWordAudio(wordId, text, 1);
    } else if (typeof root.speakText === 'function') {
      root.speakText(text, 'fr-FR', 0.95);
    }
  }

  function buildSourceItems() {
    var allW = getWordsList();
    var filtered = allW.slice();
    if (_setup.source === 'mastered') filtered = allW.filter(function (w) { return isMastered(w.id); });
    else if (_setup.source === 'unmastered') filtered = allW.filter(function (w) { return !isMastered(w.id); });
    else if (_setup.source === 'family' && _setup.sourceVal) filtered = allW.filter(function (w) { return w.family === _setup.sourceVal; });
    else if (_setup.source === 'topic' && _setup.sourceVal) filtered = allW.filter(function (w) { return getWordTopicSafe(w) === _setup.sourceVal; });
    else if (_setup.source === 'unseen' && root.TalqLog && root.TalqLog.getChallengeBatch) filtered = root.TalqLog.getChallengeBatch(allW, { mode: 'unseen', count: Math.max(20, allW.length) });
    else if (_setup.source === 'least_exposed' && root.TalqLog && root.TalqLog.getLeastExposed) filtered = root.TalqLog.getLeastExposed(allW);
    else if (_setup.source === 'weakest' && root.TalqLog && root.TalqLog.getChallengeBatch) filtered = root.TalqLog.getChallengeBatch(allW, { mode: 'weakest', count: Math.max(20, allW.length) });
    else if (_setup.source === 'smart' && root.TalqLog) filtered = root.TalqLog.sortBySmartPriority(allW);

    if (_setup.level === 'words') {
      return filtered.map(function (w) {
        return { kind: 'word', id: w.id, fr: String(w.fr || '').split('/')[0].replace(/\([^)]*\)/g, '').trim(), ar: w.ar || '', en: w.en || '' };
      }).filter(function (x) { return x.fr; });
    }
    if (_setup.level === 'sentences') {
      var out = [];
      filtered.forEach(function (w) {
        var ex = (w.examples && w.examples[0]) ? w.examples[0] : null;
        if (ex && ex.fr) out.push({ kind: 'sentence', id: w.id + '_0', wordId: w.id, fr: ex.fr.trim(), ar: ex.ar || '', en: ex.en || '' });
      });
      return out;
    }
    var paras = PATH_STORIES.slice();
    if (_setup.paraLevel !== 'all') paras = paras.filter(function (p) { return p.level === _setup.paraLevel; });
    return paras.map(function (p) {
      return { kind: 'paragraph', id: p.id, fr: p.text_fr, ar: p.ar, title_fr: p.title_fr, title_ar: p.title_ar, level: p.level, keys: p.keys };
    });
  }

  function renderProgressBar(total, doneCount, openMode) {
    if (!openMode && total > 0 && total <= 15) {
      var segs = '';
      for (var i = 0; i < total; i++) {
        segs += '<span class="wr2-seg ' + (i < doneCount ? 'is-done' : (i === doneCount ? 'is-cur' : '')) + '"></span>';
      }
      return '<div class="wr2-seg-bar">' + segs + '</div>';
    }
    var pct = total > 0 ? Math.min(100, Math.round((doneCount / total) * 100)) : Math.min(100, (doneCount * 10) % 100);
    return '<div class="wr2-cont-bar"><div class="wr2-cont-fill" style="width:' + pct + '%"></div></div>';
  }

  function buildTraceHtml(typed, target, errIdx) {
    var html = '';
    for (var i = 0; i < target.length; i++) {
      var ch = target[i];
      var disp = ch === ' ' ? ' ' : escHtml(ch);
      if (i === errIdx) html += '<span class="wr2-ch is-err">' + disp + '</span>';
      else if (i < typed.length) html += '<span class="wr2-ch is-ok">' + disp + '</span>';
      else if (i === typed.length) html += '<span class="wr2-ch is-caret">' + disp + '</span>';
      else html += '<span class="wr2-ch">' + disp + '</span>';
    }
    return html;
  }

  function scoreAccuracy(targetLen, errors) {
    if (!targetLen) return 100;
    // Capped penalty so one repeated error never drops score below 15%
    var raw = Math.round(100 * (1 - Math.min(errors, targetLen * 0.85) / targetLen));
    return Math.max(15, Math.min(100, raw));
  }

  function isPathUnlocked(idx, pState) {
    if (idx === 0) return true;
    var prev = pState[PATH_STORIES[idx - 1].id];
    return !!(prev && prev.stage1Passed);
  }

  function startChallengeSession() {
    var pool = buildSourceItems();
    if (!pool.length) {
      if (root.dftToast) root.dftToast('لا توجد عناصر في المصدر المختار.', 'info');
      return;
    }
    var items = _setup.openMode ? pool.slice() : pool.slice(0, Math.max(1, Math.min(_setup.count, pool.length)));
    _session = {
      type: 'challenge',
      level: _setup.level,
      mode: _setup.mode,
      openMode: _setup.openMode,
      items: items,
      idx: 0,
      stepIdx: 0,
      typed: '',
      errIdx: -1,
      errors: 0,
      wrongChars: [],
      startMs: Date.now(),
      results: [],
      done: false,
      itemDone: false,
      lastAcc: 0,
      lastMs: 0,
      peekOpen: false
    };
    _setupOpen = false;
    render();
  }

  function startPathStage(storyId, stageNum) {
    var story = PATH_STORIES.find(function (s) { return s.id === storyId; });
    if (!story) return;
    _pathModalId = null;
    if (stageNum === 1) {
      _session = {
        type: 'path',
        story: story,
        stageNum: 1,
        level: 'paragraphs',
        mode: 'trace',
        items: [{ kind: 'paragraph', id: story.id, fr: story.text_fr, ar: story.ar, title_fr: story.title_fr, title_ar: story.title_ar }],
        keyRecallItems: story.keys || [],
        inKeyRecall: false,
        idx: 0,
        typed: '',
        errIdx: -1,
        errors: 0,
        wrongChars: [],
        startMs: Date.now(),
        results: [],
        done: false,
        itemDone: false,
        hiddenPractice: false
      };
    } else {
      _session = {
        type: 'path',
        story: story,
        stageNum: 2,
        level: 'paragraphs',
        mode: 'standard',
        items: [{ kind: 'paragraph', id: story.id, fr: story.text_fr, ar: story.ar, title_fr: story.title_fr, title_ar: story.title_ar }],
        idx: 0,
        typed: '',
        errIdx: -1,
        errors: 0,
        wrongChars: [],
        startMs: Date.now(),
        results: [],
        done: false,
        itemDone: false
      };
    }
    render();
  }

  function finishCurrentItem(acc) {
    var s = _session;
    if (!s) return;
    var elapsed = Math.max(200, Date.now() - (s.startMs || Date.now()));
    s.lastAcc = acc;
    s.lastMs = elapsed;
    var cur = s.items[s.idx];
    s.results.push({ id: cur.id, acc: acc, ms: elapsed, errors: s.errors });
    bumpLocalStats(s.level, acc, elapsed);
    if (root.TalqLog) {
      var _et = '';
      if (acc < 80) {
        var _strip = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim(); };
        var _u = _strip(s.typed), _g = _strip(cur.fr || cur.text || '');
        if (_u && _g && _u === _g) _et = 'accent';
        else if (_u && _g && _u.split(' ').sort().join(' ') === _g.split(' ').sort().join(' ')) _et = 'order';
        else _et = 'spelling';
      }
      root.TalqLog.recordAttempt({
        kind: cur.kind || 'word',
        id: cur.wordId || cur.id,
        surface: s.type === 'path' ? 'writing_path' : ('writing_' + (s.level === 'words' ? 'l1' : s.level === 'sentences' ? 'l2' : 'l3')),
        ok: acc >= 80,
        ms: elapsed,
        errorType: _et,
        wrongChars: s.wrongChars
      });
    }
    if (s.type === 'path' && s.stageNum === 1 && !s.inKeyRecall && s.keyRecallItems && s.keyRecallItems.length) {
      s.itemDone = true;
      render();
      return;
    }
    if (s.type === 'path') {
      var ps = loadPathState();
      var rec = ps[s.story.id] || { stage1Attempts: 0, stage1Passed: false, stage2Done: false, bestMs: 0 };
      if (s.stageNum === 1) {
        rec.stage1Attempts = (rec.stage1Attempts || 0) + 1;
        if (acc >= 85) rec.stage1Passed = true;
        if (!rec.bestMs || elapsed < rec.bestMs) rec.bestMs = elapsed;
      } else if (acc >= 75) {
        rec.stage2Done = true;
      }
      ps[s.story.id] = rec;
      savePathState(ps);
      s.done = true;
      render();
      return;
    }
    s.itemDone = true;
    render();
  }

  function renderAnalytics() {
    var st = root.TalqLog ? root.TalqLog.getStats() : { attempts: 0, accuracy: null, avgMs: 0, seenWords: 0, topWeakChars: [] };
    var ls = loadLocalStats();
    var totalW = getWordsList().length || 2000;
    var unseen = Math.max(0, totalW - (st.seenWords || 0));
    var weakChars = (st.topWeakChars && st.topWeakChars.length)
      ? st.topWeakChars.map(function (c) { return '<span class="wr2-chip ltr">' + escHtml(c.ch) + ' (' + c.count + ')</span>'; }).join(' ')
      : '<span class="text-xs" style="color:var(--nm-muted)">لا توجد حروف ضعيفة مرصودة بعد</span>';
    return '<div class="wr2-card p-5 space-y-4">'
      + '<div class="flex items-center justify-between"><h3 class="text-base font-black">تحليلات الكتابة</h3><span class="text-[11px] font-bold" style="color:var(--nm-muted)">تحديث فوري</span></div>'
      + '<div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">'
      + '<div class="wr2-subcard p-3 text-center"><div class="text-lg font-black ltr">' + (st.accuracy !== null ? st.accuracy + '%' : '—') + '</div><div class="text-[11px]" style="color:var(--nm-muted)">الدقة</div></div>'
      + '<div class="wr2-subcard p-3 text-center"><div class="text-lg font-black ltr">' + ls.words + '/' + ls.sentences + '/' + ls.paragraphs + '</div><div class="text-[11px]" style="color:var(--nm-muted)">كلمات / جمل / فقرات</div></div>'
      + '<div class="wr2-subcard p-3 text-center"><div class="text-lg font-black ltr">' + (st.avgMs ? (st.avgMs / 1000).toFixed(1) + 's' : '—') + '</div><div class="text-[11px]" style="color:var(--nm-muted)">متوسط الزمن</div></div>'
      + '<div class="wr2-subcard p-3 text-center"><div class="text-lg font-black ltr">' + unseen + '</div><div class="text-[11px]" style="color:var(--nm-muted)">غير مقابَلة</div></div>'
      + '</div>'
      + '<div class="space-y-1.5"><div class="text-xs font-extrabold" style="color:var(--nm-muted)">أكثر الحروف خطأً</div><div class="flex flex-wrap gap-1.5">' + weakChars + '</div></div>'
      + '</div>';
  }

  function renderSetupModal() {
    if (!_setupOpen) return '';
    var modes = _setup.level === 'paragraphs'
      ? [{ id: 'trace', l: 'الشفاف' }, { id: 'dict_cont', l: 'إملاء متواصل' }, { id: 'dict_step', l: 'إملاء تدريجي' }]
      : [{ id: 'trace', l: 'التتبّع الشفاف' }, { id: 'standard', l: 'القياسي' }, { id: 'dictation', l: 'الإملاء' }];
    if (!modes.some(function (m) { return m.id === _setup.mode; })) _setup.mode = modes[0].id;
    var pool = buildSourceItems();
    var maxC = Math.max(1, pool.length);
    if (_setup.count > maxC) _setup.count = maxC;

    var sourceHtml = '';
    if (_setup.level !== 'paragraphs') {
      var srcs = [
        { id: 'smart', l: 'ذكي' }, { id: 'all', l: 'الكل' }, { id: 'unmastered', l: 'غير المتقنة' },
        { id: 'mastered', l: 'المتقنة' }, { id: 'family', l: 'محور' }, { id: 'topic', l: 'موضوع' }
      ];
      sourceHtml = '<div class="space-y-2"><div class="text-xs font-extrabold" style="color:var(--nm-muted)">المصدر</div><div class="flex flex-wrap gap-1.5">'
        + srcs.map(function (s) { return '<button type="button" data-wr2-src="' + s.id + '" class="wr2-chip ' + (_setup.source === s.id ? 'is-active' : '') + '">' + s.l + '</button>'; }).join('')
        + '</div></div>';
      if (_setup.source === 'family' && typeof root.FAMILIES !== 'undefined') {
        sourceHtml += '<div class="flex flex-wrap gap-1.5">' + root.FAMILIES.map(function (f) {
          return '<button type="button" data-wr2-sval="' + f.id + '" class="wr2-chip ' + (_setup.sourceVal === f.id ? 'is-active' : '') + '">' + escHtml(f.name) + '</button>';
        }).join('') + '</div>';
      }
      if (_setup.source === 'topic' && typeof root.TOPIC_META !== 'undefined') {
        sourceHtml += '<div class="flex flex-wrap gap-1.5">' + root.TOPIC_META.map(function (t) {
          return '<button type="button" data-wr2-sval="' + t.id + '" class="wr2-chip ' + (_setup.sourceVal === t.id ? 'is-active' : '') + '">' + escHtml(t.name) + '</button>';
        }).join('') + '</div>';
      }
    } else {
      sourceHtml = '<div class="space-y-2"><div class="text-xs font-extrabold" style="color:var(--nm-muted)">المستوى</div><div class="flex flex-wrap gap-1.5">'
        + ['all', 'A1', 'A2', 'B1'].map(function (lv) {
          return '<button type="button" data-wr2-plv="' + lv + '" class="wr2-chip ' + (_setup.paraLevel === lv ? 'is-active' : '') + '">' + (lv === 'all' ? 'الكل' : lv) + '</button>';
        }).join('') + '</div></div>';
    }

    return '<div class="wr2-modal-backdrop" data-wr2-close="setup">'
      + '<div class="wr2-card wr2-modal space-y-4" onclick="event.stopPropagation()">'
      + '<div class="flex items-center justify-between"><h3 class="text-base font-black">إعداد التحدي</h3><button type="button" data-wr2-act="closesetup" class="wr2-ghost-btn py-1.5 px-3">✕</button></div>'
      + '<div class="space-y-2"><div class="text-xs font-extrabold" style="color:var(--nm-muted)">المستوى</div><div class="grid grid-cols-3 gap-2">'
      + [{ id: 'words', l: 'الكلمات' }, { id: 'sentences', l: 'الجمل' }, { id: 'paragraphs', l: 'الفقرات' }].map(function (lv) {
        return '<button type="button" data-wr2-lvl="' + lv.id + '" class="wr2-chip ' + (_setup.level === lv.id ? 'is-active' : '') + '">' + lv.l + '</button>';
      }).join('') + '</div></div>'
      + '<div class="space-y-2"><div class="text-xs font-extrabold" style="color:var(--nm-muted)">النمط</div><div class="grid grid-cols-3 gap-2">'
      + modes.map(function (m) {
        return '<button type="button" data-wr2-mode="' + m.id + '" class="wr2-chip ' + (_setup.mode === m.id ? 'is-active' : '') + '">' + m.l + '</button>';
      }).join('') + '</div></div>'
      + sourceHtml
      + '<div class="space-y-2"><div class="flex items-center justify-between"><span class="text-xs font-extrabold" style="color:var(--nm-muted)">العدد (المتاح: ' + pool.length + ')</span><button type="button" data-wr2-act="toggleopen" class="wr2-chip ' + (_setup.openMode ? 'is-active' : '') + '">مفتوح ∞</button></div>'
      + (!_setup.openMode ? '<div class="flex items-center justify-center gap-4"><button type="button" data-wr2-act="cntminus" class="wr2-ghost-btn px-5 text-lg">−</button><span class="text-xl font-black ltr min-w-[42px] text-center">' + _setup.count + '</span><button type="button" data-wr2-act="cntplus" class="wr2-ghost-btn px-5 text-lg">+</button></div>' : '')
      + '</div>'
      + '<button type="button" data-wr2-act="start" class="wr2-primary-btn w-full">ابدأ الاختبار</button>'
      + '</div></div>';
  }

  function renderPath() {
    var ps = loadPathState();
    var nodesHtml = PATH_STORIES.map(function (story, i) {
      var unlocked = isPathUnlocked(i, ps);
      var rec = ps[story.id] || {};
      var half1Color = rec.stage1Passed ? '#58cc02' : 'rgba(148,163,184,0.28)';
      var half2Color = rec.stage2Done ? '#38bdf8' : 'rgba(148,163,184,0.28)';
      var offset = i % 2 === 0 ? '-42px' : '42px';
      return '<div class="wr2-node-row" style="transform:translateX(' + offset + ')">'
        + '<div class="flex flex-col items-center">'
        + '<button type="button" data-wr2-node="' + story.id + '" ' + (!unlocked ? 'disabled' : '') + ' class="wr2-node-btn ' + (!unlocked ? 'is-locked' : '') + '">'
        + '<svg viewBox="0 0 100 100" class="wr2-node-ring">'
        + '<path d="M50 6 A44 44 0 0 1 50 94" fill="none" stroke="' + half1Color + '" stroke-width="6" stroke-linecap="round"/>'
        + '<path d="M50 94 A44 44 0 0 1 50 6" fill="none" stroke="' + half2Color + '" stroke-width="6" stroke-linecap="round"/>'
        + '</svg>'
        + '<span class="text-lg font-black ltr">' + (i + 1) + '</span>'
        + '<span class="text-[10px] font-bold" style="color:var(--nm-muted)">' + story.level + '</span>'
        + '</button>'
        + '<div class="wr2-node-label">' + escHtml(story.title_ar) + '</div>'
        + '<div class="wr2-node-sub">' + escHtml(story.title_fr) + '</div>'
        + '</div></div>';
    }).join('');

    var modalHtml = '';
    if (_pathModalId) {
      var st = PATH_STORIES.find(function (x) { return x.id === _pathModalId; });
      if (st) {
        var r = ps[st.id] || {};
        var b1Label = r.stage1Attempts ? 'مراجعة المرحلة الأولى' : 'بدء المرحلة الأولى';
        var b2Html = '';
        if (r.stage2Done) b2Html = '<button type="button" data-wr2-pstart="2" class="wr2-primary-btn w-full">مراجعة المرحلة الثانية</button>';
        else if (r.stage1Passed) b2Html = '<button type="button" data-wr2-pstart="2" class="wr2-primary-btn w-full">بدء مرحلة الذاكرة</button>';
        else if (r.stage1Attempts) b2Html = '<button type="button" disabled class="wr2-primary-btn w-full">مرحلة الذاكرة (مقفلة)</button>';
        modalHtml = '<div class="wr2-modal-backdrop" data-wr2-close="path"><div class="wr2-card wr2-modal space-y-4" onclick="event.stopPropagation()">'
          + '<div class="flex items-center justify-between"><div><h3 class="text-base font-black">' + escHtml(st.title_ar) + '</h3><p class="text-xs ltr" style="color:var(--nm-muted)">' + escHtml(st.title_fr) + ' • ' + st.level + '</p></div><button type="button" data-wr2-act="closepath" class="wr2-ghost-btn py-1.5 px-3">✕</button></div>'
          + '<button type="button" data-wr2-pstart="1" class="wr2-primary-btn w-full">' + b1Label + '</button>'
          + b2Html
          + '</div></div>';
      }
    }
    return '<div class="wr2-card p-4 sm:p-6"><div class="wr2-path-wrap">' + nodesHtml + '</div></div>' + modalHtml;
  }

  function renderSession() {
    var s = _session;
    if (s.done) {
      var avg = s.results.length ? Math.round(s.results.reduce(function (a, x) { return a + x.acc; }, 0) / s.results.length) : 100;
      return '<div class="wr2-card p-7 text-center space-y-4">'
        + '<div class="text-4xl font-black ltr">' + avg + '%</div>'
        + '<h3 class="text-lg font-black">انتهت الجلسة</h3>'
        + '<p class="text-sm" style="color:var(--nm-muted)">أنجزت ' + s.results.length + ' عنصر' + (s.type === 'path' && s.stageNum === 1 ? (avg >= 85 ? ' • فُتحت مرحلة الذاكرة والاختبار التالي' : ' • حاول تحقيق 85% لفتح المرحلة التالية') : '') + '</p>'
        + '<button type="button" data-wr2-act="exit" class="wr2-primary-btn px-8">العودة</button>'
        + '</div>';
    }

    var cur = s.items[s.idx];
    var total = s.items.length;
    var progHtml = renderProgressBar(total, s.idx, s.openMode);
    var head = '<div class="space-y-3 pb-4">'
      + '<div class="flex items-center justify-between gap-2">'
      + '<button type="button" data-wr2-act="exit" class="wr2-ghost-btn">→ العودة</button>'
      + '<span class="text-xs font-black ltr" style="color:var(--nm-muted)">' + (s.idx + 1) + (s.openMode ? '' : ' / ' + total) + '</span>'
      + '<button type="button" data-wr2-act="speak" class="wr2-ghost-btn">استمع</button>'
      + '</div>' + progHtml + '</div>';

    if (s.itemDone) {
      var keyBtn = (s.type === 'path' && s.stageNum === 1 && !s.inKeyRecall && s.keyRecallItems && s.keyRecallItems.length)
        ? '<button type="button" data-wr2-act="keyrecall" class="wr2-primary-btn">اكتب الكلمات الرئيسية</button>'
        : '<button type="button" data-wr2-act="next" class="wr2-primary-btn">' + (s.idx + 1 >= total ? 'عرض النتيجة' : 'التالي ←') + '</button>';
      return '<div class="wr2-card p-6 space-y-5">' + head
        + '<div class="text-center space-y-3 py-4">'
        + '<div class="text-3xl font-black ltr">' + s.lastAcc + '%</div>'
        + '<div class="text-xs" style="color:var(--nm-muted)">الزمن: ' + (s.lastMs / 1000).toFixed(1) + ' ث • الأخطاء: ' + s.errors + '</div>'
        + '<p class="text-sm ltr text-left p-3 wr2-subcard">' + escHtml(cur.fr) + '</p>'
        + keyBtn + '</div></div>';
    }

    var targetText = cur.fr;
    var subPrompt = cur.ar || '';
    if (s.mode === 'dict_step') {
      var sents = splitSentences(cur.fr);
      s.stepIdx = Math.min(sents.length - 1, Math.max(0, s.stepIdx || 0));
      targetText = sents[s.stepIdx] || cur.fr;
      subPrompt = 'جملة ' + (s.stepIdx + 1) + ' من ' + sents.length;
    }

    // TRACE MODE: direct overlay directly on the text, NO separate box!
    if (s.mode === 'trace') {
      var sizeCls = s.level === 'words' ? 'is-word' : (s.level === 'sentences' ? 'is-sent' : 'is-para');
      var hideBtn = (s.type === 'path' && s.stageNum === 1)
        ? '<button type="button" data-wr2-act="togglehide" class="wr2-chip">' + (s.hiddenPractice ? 'إظهار النص' : 'إخفاء للتدرّب') + '</button>' : '';
      return '<div class="wr2-card p-5 sm:p-7 space-y-4">' + head
        + '<div class="flex items-center justify-between gap-2"><span class="text-xs font-bold" style="color:var(--nm-muted)">' + escHtml(subPrompt) + '</span>' + hideBtn + '</div>'
        + '<div class="wr2-trace-stage" id="wr2-trace-wrap">'
        + '<input id="wr2-trace-in" type="text" lang="fr" dir="ltr" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" class="wr2-trace-input" value="' + escHtml(s.typed) + '" />'
        + '<div id="wr2-trace-out" class="wr2-trace-text ' + sizeCls + '">' + (s.hiddenPractice ? '<span style="color:var(--nm-muted)">اكتب من ذاكرتك...</span>' : buildTraceHtml(s.typed, targetText, s.errIdx)) + '</div>'
        + '</div>'
        + '<div class="flex justify-between items-center text-[11px]" style="color:var(--nm-muted)"><span>اضغط فوق النص وابدأ الكتابة مباشرة</span><span class="ltr" id="wr2-err-cnt">أخطاء: ' + s.errors + '</span></div>'
        + '</div>';
    }

    // STANDARD / DICTATION
    return '<div class="wr2-card p-5 sm:p-7 space-y-4">' + head
      + '<div class="space-y-1 text-center"><p class="text-base font-black">' + escHtml(subPrompt) + '</p>' + (cur.en && s.mode === 'dictation' ? '<p class="text-xs ltr" style="color:var(--nm-muted)">' + escHtml(cur.en) + '</p>' : '') + '</div>'
      + '<textarea id="wr2-std-in" rows="' + (s.level === 'paragraphs' && s.mode !== 'dict_step' ? 4 : 2) + '" lang="fr" dir="ltr" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="..." class="wr2-input">' + escHtml(s.typed) + '</textarea>'
      + '<div class="flex justify-center"><button type="button" data-wr2-act="check" class="wr2-primary-btn px-10">تحقق</button></div>'
      + '</div>';
  }

  function bindTraceInput(targetText) {
    var inp = document.getElementById('wr2-trace-in');
    var out = document.getElementById('wr2-trace-out');
    var wrap = document.getElementById('wr2-trace-wrap');
    if (!inp || !out) return;
    if (wrap) wrap.onclick = function () { inp.focus(); };
    setTimeout(function () { try { inp.focus(); } catch (_) {} }, 60);
    inp.oninput = function () {
      var s = _session;
      if (!s) return;
      var val = inp.value;
      // Backspace always allowed
      if (val.length < s.typed.length) {
        s.typed = val;
        s.errIdx = -1;
        out.innerHTML = s.hiddenPractice ? escHtml(s.typed) : buildTraceHtml(s.typed, targetText, -1);
        return;
      }
      // Hard-stop at first wrong character!
      var pos = s.typed.length;
      if (pos >= targetText.length) { inp.value = s.typed; return; }
      var expected = targetText[pos];
      var got = val[pos];
      if (got !== expected) {
        s.errors++;
        s.errIdx = pos;
        s.wrongChars.push(expected);
        inp.value = s.typed; // block advancing past wrong letter!
        var ec = document.getElementById('wr2-err-cnt');
        if (ec) ec.textContent = 'أخطاء: ' + s.errors;
        out.innerHTML = s.hiddenPractice ? escHtml(s.typed) : buildTraceHtml(s.typed, targetText, pos);
        return;
      }
      s.typed += got;
      s.errIdx = -1;
      inp.value = s.typed;
      out.innerHTML = s.hiddenPractice ? escHtml(s.typed) : buildTraceHtml(s.typed, targetText, -1);
      if (s.typed.length >= targetText.length) {
        finishCurrentItem(scoreAccuracy(targetText.length, s.errors));
      }
    };
  }

  function render() {
    var stage = document.getElementById('wr-stage');
    if (!stage) return;
    // Hide legacy writing sub-bars so UI stays clean and un-cluttered
    ['wr-level-tabs', 'wr-controls-bar', 'wr-stats', 'wr-secondary', 'wr-level-desc'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.classList.add('hidden');
    });

    if (typeof root.syncModHero === 'function') root.syncModHero('writing', !!_session);

    if (_session) {
      stage.className = 'wr2-root';
      stage.innerHTML = renderSession();
      if (!_session.done && !_session.itemDone && _session.mode === 'trace') {
        bindTraceInput(_session.items[_session.idx].fr);
      } else if (!_session.done && !_session.itemDone) {
        var ta = document.getElementById('wr2-std-in');
        if (ta) setTimeout(function () { try { ta.focus(); } catch (_) {} }, 60);
      }
      return;
    }

    var switcher = '<div class="wr2-switch-track">'
      + '<button type="button" data-wr2-tab="challenges" class="wr2-switch-btn ' + (_tab === 'challenges' ? 'is-active' : '') + '">التحديات</button>'
      + '<button type="button" data-wr2-tab="path" class="wr2-switch-btn ' + (_tab === 'path' ? 'is-active' : '') + '">المسار</button>'
      + '</div>';

    var body = _tab === 'path'
      ? renderPath()
      : (renderAnalytics() + '<button type="button" data-wr2-act="opensetup" class="wr2-primary-btn w-full mt-2">بدء تحدٍ</button>' + renderSetupModal());

    stage.className = 'wr2-root space-y-4';
    stage.innerHTML = switcher + body;
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var tabBtn = t.closest('[data-wr2-tab]');
    if (tabBtn) { _tab = tabBtn.dataset.wr2Tab; render(); return; }
    var lvlBtn = t.closest('[data-wr2-lvl]');
    if (lvlBtn) { _setup.level = lvlBtn.dataset.wr2Lvl; render(); return; }
    var modeBtn = t.closest('[data-wr2-mode]');
    if (modeBtn) { _setup.mode = modeBtn.dataset.wr2Mode; render(); return; }
    var srcBtn = t.closest('[data-wr2-src]');
    if (srcBtn) { _setup.source = srcBtn.dataset.wr2Src; _setup.sourceVal = ''; render(); return; }
    var svalBtn = t.closest('[data-wr2-sval]');
    if (svalBtn) { _setup.sourceVal = svalBtn.dataset.wr2Sval; render(); return; }
    var plvBtn = t.closest('[data-wr2-plv]');
    if (plvBtn) { _setup.paraLevel = plvBtn.dataset.wr2Plv; render(); return; }
    var nodeBtn = t.closest('[data-wr2-node]');
    if (nodeBtn && !nodeBtn.disabled) { _pathModalId = nodeBtn.dataset.wr2Node; render(); return; }
    var pstartBtn = t.closest('[data-wr2-pstart]');
    if (pstartBtn && _pathModalId) { startPathStage(_pathModalId, Number(pstartBtn.dataset.wr2Pstart)); return; }
    var closeEl = t.closest('[data-wr2-close]');
    if (closeEl && t === closeEl) {
      if (closeEl.dataset.wr2Close === 'setup') _setupOpen = false;
      if (closeEl.dataset.wr2Close === 'path') _pathModalId = null;
      render();
      return;
    }
    var actEl = t.closest('[data-wr2-act]');
    if (!actEl) return;
    var act = actEl.dataset.wr2Act;
    if (act === 'opensetup') { _setupOpen = true; render(); }
    else if (act === 'closesetup') { _setupOpen = false; render(); }
    else if (act === 'closepath') { _pathModalId = null; render(); }
    else if (act === 'toggleopen') { _setup.openMode = !_setup.openMode; render(); }
    else if (act === 'cntminus') { _setup.count = Math.max(1, _setup.count - 1); render(); }
    else if (act === 'cntplus') { _setup.count = Math.min(Math.max(1, buildSourceItems().length), _setup.count + 1); render(); }
    else if (act === 'start') { startChallengeSession(); }
    else if (act === 'exit') { _session = null; render(); }
    else if (act === 'speak' && _session) {
      var cur = _session.items[_session.idx];
      var txt = _session.mode === 'dict_step' ? (splitSentences(cur.fr)[_session.stepIdx || 0] || cur.fr) : cur.fr;
      speakFr(txt, _session.level === 'words' ? cur.id : null);
    } else if (act === 'togglehide' && _session) {
      _session.hiddenPractice = !_session.hiddenPractice; render();
    } else if (act === 'keyrecall' && _session) {
      _session.inKeyRecall = true;
      _session.items = _session.keyRecallItems.map(function (k, i) { return { kind: 'word', id: _session.story.id + '_k' + i, fr: k.fr, ar: k.ar }; });
      _session.idx = 0; _session.mode = 'standard'; _session.itemDone = false; _session.typed = ''; _session.errors = 0; _session.startMs = Date.now();
      render();
    } else if (act === 'next' && _session) {
      if (_session.idx + 1 >= _session.items.length) { _session.done = true; }
      else { _session.idx++; _session.itemDone = false; _session.typed = ''; _session.errIdx = -1; _session.errors = 0; _session.wrongChars = []; _session.stepIdx = 0; _session.startMs = Date.now(); }
      render();
    } else if (act === 'check' && _session) {
      var inp = document.getElementById('wr2-std-in');
      var typed = inp ? inp.value : '';
      var curItem = _session.items[_session.idx];
      var sents = _session.mode === 'dict_step' ? splitSentences(curItem.fr) : null;
      var target = sents ? (sents[_session.stepIdx || 0] || curItem.fr) : curItem.fr;
      var ok = normLoose(typed) === normLoose(target);
      if (ok && sents && (_session.stepIdx || 0) + 1 < sents.length) {
        _session.stepIdx = (_session.stepIdx || 0) + 1;
        _session.typed = '';
        if (root.dftToast) root.dftToast('أحسنت! الجملة التالية', 'success');
        render();
        return;
      }
      var dist = 0;
      var nt = normLoose(target), ny = normLoose(typed);
      var maxL = Math.max(nt.length, ny.length);
      for (var j = 0; j < maxL; j++) if (nt[j] !== ny[j]) dist++;
      _session.errors = dist;
      finishCurrentItem(ok ? 100 : scoreAccuracy(Math.max(1, nt.length), dist));
    }
  });

  root.TalqWritingV2 = { render: render, PATH_STORIES: PATH_STORIES };
})(typeof window !== 'undefined' ? window : globalThis);
