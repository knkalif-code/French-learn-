/* Talq Lessons v2 — Real, Structured, Extensible French Lessons inside Learn */
(function () {
  'use strict';

  var STORAGE_KEY = 'talq_lessons_v1';

  /*
   * Extensible Seed Catalog: add new lessons simply by appending an object here.
   * Each lesson is a complete, real instructional unit linked to a real test in patterns-v2.js.
   */
  var LESSONS = [
    {
      id: 'ls-etre',
      cefr: 'A1',
      category: 'أفعال أساسية',
      duration: '6 دقائق',
      title: 'فعل الكينونة être في الحاضر',
      subtitle: 'الهوية، الجنسية، المهنة، الوصف والموقع',
      linkedTestId: 'pat-etre',
      linkedTestTitle: 'اختبار فعل être في المواقف اليومية',
      summary: 'يُعدّ فعل être حجر الأساس في اللغة الفرنسية؛ إذ نستخدمه للتعريف بالنفس ووصف الأشخاص والأشياء وتحديد المكان، كما يعمل كفعل مساعد في أزمنة لاحقة.',
      table: {
        title: 'تصريف الفعل في زمن الحاضر (Présent)',
        headers: ['الضمير', 'التصريف', 'ملاحظة نطق'],
        rows: [
          ['je', 'suis', 'سْوي (لا تُنطق s)'],
          ['tu', 'es', 'إي (لا تُنطق s)'],
          ['il / elle / on', 'est', 'إي (لا تُنطق s ولا t)'],
          ['nous', 'sommes', 'سوم'],
          ['vous', 'êtes', 'إيت (مع وصل الصوت: vous_êtes)'],
          ['ils / elles', 'sont', 'سون (لا تُنطق t)']
        ]
      },
      sections: [
        {
          heading: 'الاستخدامات الأساسية في الحياة اليومية',
          points: [
            { fr: 'Je suis médecin.', ar: 'أنا طبيب.', note: 'لا نضع أداة نكرة (un/une) قبل المهنة مع il/elle/je.' },
            { fr: 'Elle est algérienne.', ar: 'هي جزائرية.', note: 'الجنسية تتبع الفاعل في التذكير والتأنيث.' },
            { fr: 'Nous sommes prêts pour le départ.', ar: 'نحن مستعدون للمغادرة.', note: 'الصفة تُجمع بإضافة s مع الفاعل الجمع.' },
            { fr: 'Le livre est sur la table.', ar: 'الكتاب على الطاولة.', note: 'لتحديد الموقع الثابت للأشخاص أو الأشياء.' },
            { fr: "C'est une excellente idée.", ar: 'إنها فكرة ممتازة.', note: 'نستخدم c\'est عندما يتبعه اسم مع أداة (un/une/le/la).' }
          ]
        }
      ],
      pitfalls: [
        {
          wrong: 'Je suis un étudiant.',
          right: 'Je suis étudiant.',
          why: 'في الفرنسية العادية لا نضع أداة قبل المهنة أو الصفة مباشرة بعد être إلا إذا وُصفت بصفة إضافية.'
        },
        {
          wrong: 'Il est un professeur.',
          right: "C'est un professeur. / Il est professeur.",
          why: 'إذا أردت وضع الأداة (un/une) فاستخدم C\'est بدلاً من Il est.'
        },
        {
          wrong: 'Je suis 25 ans.',
          right: "J'ai 25 ans.",
          why: 'العمر يُعبَّر عنه بفعل avoir (أملك 25 سنة) وليس بفعل être.'
        }
      ]
    },
    {
      id: 'ls-avoir',
      cefr: 'A1',
      category: 'أفعال أساسية',
      duration: '6 دقائق',
      title: 'فعل الملكية avoir وتعبيراته اليومية',
      subtitle: 'الملكية، العمر، الإحساس الجسدي والحاجة',
      linkedTestId: 'pat-avoir',
      linkedTestTitle: 'اختبار فعل avoir والتعبيرات اليومية',
      summary: 'إلى جانب معنى «يملك»، يحمل فعل avoir عشرات التعبيرات اليومية التي تُترجم في لغات أخرى باستخدام «يكون»، لذلك من الضروري إتقانها كحزمة واحدة.',
      table: {
        title: 'تصريف الفعل في الحاضر (Présent)',
        headers: ['الضمير', 'التصريف', 'ملاحظة نطق'],
        rows: [
          ["j'", 'ai', 'جي (حذف حرف e قبل الصوت المتحرك)'],
          ['tu', 'as', 'آ (لا تُنطق s)'],
          ['il / elle / on', 'a', 'آ'],
          ['nous', 'avons', 'آفون (وصل: nous_avons)'],
          ['vous', 'avez', 'آفي (وصل: vous_avez)'],
          ['ils / elles', 'ont', 'أون (وصل: ils_ont)']
        ]
      },
      sections: [
        {
          heading: 'تعبيرات أساسية تستخدم avoir وليس être',
          points: [
            { fr: "J'ai faim et j'ai soif.", ar: 'أنا جائع وعطشان.', note: 'حرفياً: لديّ جوع ولديّ عطش.' },
            { fr: 'Il a froid ce matin.', ar: 'هو يشعر بالبرد هذا الصباح.', note: 'للحرارة والبرودة: avoir chaud / avoir froid.' },
            { fr: 'Nous avons besoin de temps.', ar: 'نحن بحاجة إلى وقت.', note: 'التركيب الثابت: avoir besoin de + اسم/فعل.' },
            { fr: 'Vous avez raison.', ar: 'أنت محق / معك حق.', note: 'والعكس: avoir tort (على خطأ).' },
            { fr: "J'ai vingt-huit ans.", ar: 'عمري ثمانية وعشرون عاماً.', note: 'نستخدم avoir دائماً مع العمر.' }
          ]
        }
      ],
      pitfalls: [
        {
          wrong: 'Je suis faim. / Tu es chaud.',
          right: "J'ai faim. / Tu as chaud.",
          why: 'الإحساس الجسدي (جوع، عطش، برد، حر، خوف، نعاس) يُصاغ دائماً مع avoir.'
        },
        {
          wrong: "Je ai un rendez-vous.",
          right: "J'ai un rendez-vous.",
          why: 'يُحذف حرف e من je وجوباً قبل ai فتُكتب j\'ai.'
        }
      ]
    },
    {
      id: 'ls-negation',
      cefr: 'A1',
      category: 'نفي وتركيب',
      duration: '7 دقائق',
      title: 'النفي في الفرنسية: ne ... pas وقاعدة de',
      subtitle: 'بناء النفي، الحذف الصوتي وتحوّل أدوات النكرة',
      linkedTestId: 'pat-negation',
      linkedTestTitle: 'اختبار النفي وتحوّل الأدوات',
      summary: 'يعتمد النفي القياسي في الفرنسية على إحاطة الفعل المصرّف بكلمتَي ne و pas. الأهم عند البناء هو مراقبة الحرف المتحرك وتحوّل أدوات النكرة والتجزئة إلى de.',
      table: {
        title: 'أبرز صيغ النفي المتدرجة',
        headers: ['الصيغة', 'المعنى', 'مثال'],
        rows: [
          ['ne ... pas', 'لا (نفي عام)', 'Je ne comprends pas.'],
          ["n' ... pas", 'لا (قبل متحرك/h صامتة)', "Il n'aime pas le café."],
          ['ne ... jamais', 'أبداً', 'Elle ne sort jamais tard.'],
          ['ne ... plus', 'لم يعد', "Je n'ai plus de temps."],
          ['ne ... rien', 'لا شيء', 'Nous ne voyons rien.']
        ]
      },
      sections: [
        {
          heading: 'القاعدة الذهبية: تحوّل الأدوات إلى de / d\'',
          points: [
            { fr: "J'ai un frère. → Je n'ai pas de frère.", ar: 'لديّ أخ → ليس لديّ أخ.', note: 'تتحول un / une / des إلى de بعد النفي.' },
            { fr: 'Il boit du lait. → Il ne boit pas de lait.', ar: 'هو يشرب الحليب → هو لا يشرب الحليب.', note: 'تتحول أدوات التجزئة du / de la / de l\' إلى de.' },
            { fr: "Je n'ai pas d'argent.", ar: 'ليس معي مال.', note: 'تصبح de بصيغة d\' قبل الحرف المتحرك.' },
            { fr: "Ce n'est pas un problème.", ar: 'ليست مشكلة.', note: 'استثناء مهم: مع فعل être تبقى الأداة un/une/des كما هي.' }
          ]
        }
      ],
      pitfalls: [
        {
          wrong: "Je n'ai pas un stylo.",
          right: "Je n'ai pas de stylo.",
          why: 'بعد نفي أي فعل عدا être تتحول أداة النكرة un/une/des إلى de (أو d\' قبل متحرك).'
        },
        {
          wrong: "Ce n'est pas de problème.",
          right: "Ce n'est pas un problème.",
          why: 'مع فعل être لا نطبّق قاعدة التحويل إلى de؛ بل نحافظ على الأداة un.'
        }
      ]
    },
    {
      id: 'ls-questions',
      cefr: 'A1–A2',
      category: 'أسئلة',
      duration: '7 دقائق',
      title: 'طرح الأسئلة: الصيغ الثلاث وأدوات الاستفهام',
      subtitle: 'النبرة، est-ce que، قلب الفاعل، وأدوات السؤال',
      linkedTestId: 'pat-questions',
      linkedTestTitle: 'اختبار بناء الأسئلة بالصيغ الثلاث',
      summary: 'يمكن طرح السؤال نفسه في الفرنسية بثلاث درجات من الرسمية. فهم الفروق بينها يجعلك تفهم المتحدثين بطلاقة وتختار الصيغة الأنسب للموقف.',
      table: {
        title: 'المستويات الثلاثة للسؤال (هل)',
        headers: ['الصيغة', 'الأسلوب', 'مثال'],
        rows: [
          ['النبرة الصوتية', 'ودّي / يومي', 'Tu parles français ?'],
          ['Est-ce que + جملة', 'محايد / شائع', 'Est-ce que tu parles français ?'],
          ['قلب الفعل والفاعل', 'رسمي / كتابي', 'Parles-tu français ?']
        ]
      },
      sections: [
        {
          heading: 'أدوات الاستفهام الأكثر استخداماً',
          points: [
            { fr: 'Où habitez-vous ?', ar: 'أين تسكن؟', note: 'où للمكان.' },
            { fr: 'Quand est-ce que le train arrive ?', ar: 'متى يصل القطار؟', note: 'quand للزمان.' },
            { fr: 'Pourquoi tu es en retard ?', ar: 'لماذا أنت متأخر؟', note: 'pourquoi للسبب (والجواب غالباً parce que).' },
            { fr: 'Comment allez-vous ?', ar: 'كيف حالك؟', note: 'comment للكيفية أو الحال.' },
            { fr: 'Combien coûte ce sac ?', ar: 'كم سعر هذه الحقيبة؟', note: 'combien للكمية والسعر.' }
          ]
        }
      ],
      pitfalls: [
        {
          wrong: 'Parle-il français ?',
          right: 'Parle-t-il français ?',
          why: 'عند قلب الفعل والفاعل مع il / elle / on، إذا انتهى الفعل بحرف متحرك نضيف -t- لتسهيل النطق.'
        },
        {
          wrong: 'Est-ce que tu parles-tu français ?',
          right: 'Est-ce que tu parles français ?',
          why: 'لا نجمع بين est-ce que وقلب الفاعل في السؤال نفسه.'
        }
      ]
    },
    {
      id: 'ls-futur-proche',
      cefr: 'A2',
      category: 'أزمنة عملية',
      duration: '6 دقائق',
      title: 'المستقبل القريب والماضي الحديث',
      subtitle: 'aller + مصدر الفعل و venir de + مصدر الفعل',
      linkedTestId: 'pat-aller-temps',
      linkedTestTitle: 'اختبار المستقبل القريب والماضي الحديث',
      summary: 'أسهل طريقتين للتعبير عن الخطط القريبة والأحداث التي وقعت للتو دون حفظ تصريفات أزمنة معقّدة؛ يكفي تصريف فعل مساعد واحد ثم إلحاق الفعل الثاني بالمصدر.',
      table: {
        title: 'بنية الزمنين في لمحة',
        headers: ['الزمن', 'القاعدة', 'مثال'],
        rows: [
          ['المستقبل القريب (Futur proche)', 'aller (حاضر) + infinitif', 'Je vais partir demain.'],
          ['نفي المستقبل القريب', 'ne + aller + pas + infinitif', 'Je ne vais pas partir.'],
          ['الماضي الحديث (Passé récent)', 'venir (حاضر) + de + infinitif', "Je viens d'arriver."],
          ['نفي الماضي الحديث', 'ne + venir + pas + de + infinitif', 'Il ne vient pas de finir.']
        ]
      },
      sections: [
        {
          heading: 'أمثلة تطبيقية من الحياة اليومية',
          points: [
            { fr: 'Nous allons commencer la réunion.', ar: 'سنبدأ الاجتماع.', note: 'خطة قريبة أو مؤكدة.' },
            { fr: 'Tu vas prendre un café ?', ar: 'هل ستأخذ قهوة؟', note: 'شائع جداً في العروض والطلبات.' },
            { fr: 'Elle vient de terminer son travail.', ar: 'لقد أنهت عملها للتو.', note: 'حدث منتهٍ منذ لحظات قليلة.' },
            { fr: "Ils viennent d'acheter une voiture.", ar: 'لقد اشتروا سيارة مؤخراً.', note: 'تتحول de إلى d\' قبل الفعل المبدوء بمتحرك.' }
          ]
        }
      ],
      pitfalls: [
        {
          wrong: 'Je vais pars demain.',
          right: 'Je vais partir demain.',
          why: 'الفعل الثاني يبقى دائماً في صيغة المصدر (infinitif) ولا يُصرَّف.'
        },
        {
          wrong: 'Je ne vais partir pas.',
          right: 'Je ne vais pas partir.',
          why: 'أداتا النفي ne ... pas تحيطان بالفعل المساعد المصرّف (aller) فقط.'
        }
      ]
    }
  ];

  var uiState = {
    filter: 'الكل',
    activeLessonId: null
  };

  function loadProgress() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : {};
      if (!data || typeof data !== 'object') data = {};
      if (!data.done || typeof data.done !== 'object') data.done = {};
      if (!data.opened || typeof data.opened !== 'object') data.opened = {};
      return data;
    } catch (e) {
      return { done: {}, opened: {} };
    }
  }

  function saveProgress(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function speak(text) {
    try {
      if (typeof window.speakText === 'function') {
        window.speakText(text);
        return;
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.lang = 'fr-FR';
        u.rate = 0.92;
        window.speechSynthesis.speak(u);
      }
    } catch (e) {}
  }

  function logExposure(lessonId) {
    try {
      if (window.TalqLog && typeof window.TalqLog.recordExposure === 'function') {
        window.TalqLog.recordExposure('lesson', lessonId, 'lessons', 1);
      }
    } catch (e) {}
  }

  function logListen(lessonId) {
    try {
      if (window.TalqLog && typeof window.TalqLog.recordListen === 'function') {
        window.TalqLog.recordListen('lesson', lessonId, 'lessons', 1);
      }
    } catch (e) {}
  }

  function jumpToTest(testId) {
    if (!testId) return;
    try {
      if (typeof window.openPracticeModule === 'function') {
        window.openPracticeModule('sec2');
      } else if (window.state) {
        window.state.activeTab = 'practice';
        window.state.quizSection = 'sec2';
        if (window.ui) window.ui.prOpen = true;
      }
      if (typeof window.switchMainTab === 'function') {
        window.switchMainTab('practice');
      }
      setTimeout(function () {
        if (window.TalqPatternsV2 && typeof window.TalqPatternsV2.startTest === 'function') {
          window.TalqPatternsV2.startTest(testId);
        }
      }, 60);
    } catch (e) {}
  }

  function getLessonById(id) {
    for (var i = 0; i < LESSONS.length; i++) {
      if (LESSONS[i].id === id) return LESSONS[i];
    }
    return null;
  }

  function renderDetail(container, lesson, prog) {
    var isDone = Boolean(prog.done[lesson.id]);
    var html = '';
    html += '<div class="lp-root space-y-4">';

    // Top bar
    html += '<div class="flex items-center justify-between gap-2">';
    html += '  <button type="button" class="lp-btn" data-ls-act="back">→ قائمة الدروس</button>';
    html += '  <div class="flex items-center gap-1.5">';
    html += '    <span class="lp-pill is-accent ltr">' + esc(lesson.cefr) + '</span>';
    html += '    <span class="lp-pill">' + esc(lesson.duration) + '</span>';
    html += '  </div>';
    html += '</div>';

    // Header card
    html += '<div class="lp-card p-5 space-y-2.5">';
    html += '  <span class="lp-pill">' + esc(lesson.category) + '</span>';
    html += '  <h2 class="text-xl font-black leading-snug">' + esc(lesson.title) + '</h2>';
    html += '  <p class="text-sm leading-relaxed" style="color:var(--lp-muted)">' + esc(lesson.summary) + '</p>';
    html += '</div>';

    // Conjugation / Structure table
    if (lesson.table) {
      html += '<div class="lp-card p-4 space-y-2">';
      html += '  <h3 class="text-sm font-black">' + esc(lesson.table.title) + '</h3>';
      html += '  <div class="overflow-x-auto"><table class="lp-table">';
      html += '    <thead><tr>';
      lesson.table.headers.forEach(function (h) {
        html += '<th>' + esc(h) + '</th>';
      });
      html += '    </tr></thead><tbody>';
      lesson.table.rows.forEach(function (row) {
        html += '<tr>';
        html += '<td class="font-bold ltr" dir="ltr">' + esc(row[0]) + '</td>';
        html += '<td class="font-black ltr" dir="ltr">' + esc(row[1]) + '</td>';
        html += '<td style="color:var(--lp-muted)">' + esc(row[2]) + '</td>';
        html += '</tr>';
      });
      html += '    </tbody></table></div>';
      html += '</div>';
    }

    // Core example sections
    (lesson.sections || []).forEach(function (sec) {
      html += '<div class="lp-card p-4 space-y-3">';
      html += '  <h3 class="text-sm font-black">' + esc(sec.heading) + '</h3>';
      html += '  <div class="space-y-2.5">';
      sec.points.forEach(function (pt, idx) {
        html += '  <div class="lp-subcard p-3.5 flex items-start gap-3">';
        html += '    <button type="button" class="lp-audio-btn" data-ls-act="speak" data-text="' + esc(pt.fr) + '" aria-label="استماع">🔊</button>';
        html += '    <div class="min-w-0 flex-1 space-y-1">';
        html += '      <p class="text-[15px] font-black ltr text-left" dir="ltr">' + esc(pt.fr) + '</p>';
        html += '      <p class="text-xs font-bold">' + esc(pt.ar) + '</p>';
        if (pt.note) {
          html += '    <p class="text-[11.5px] leading-relaxed" style="color:var(--lp-muted)">' + esc(pt.note) + '</p>';
        }
        html += '    </div>';
        html += '  </div>';
      });
      html += '  </div>';
      html += '</div>';
    });

    // Common pitfalls
    if (lesson.pitfalls && lesson.pitfalls.length) {
      html += '<div class="lp-card p-4 space-y-3">';
      html += '  <h3 class="text-sm font-black">أخطاء شائعة يجب تجنّبها</h3>';
      html += '  <div class="space-y-2.5">';
      lesson.pitfalls.forEach(function (pf) {
        html += '  <div class="lp-subcard p-3.5 space-y-1.5">';
        html += '    <p class="text-xs font-bold ltr text-left" dir="ltr" style="color:var(--lp-err);text-decoration:line-through">' + esc(pf.wrong) + '</p>';
        html += '    <p class="text-sm font-black ltr text-left" dir="ltr" style="color:var(--lp-ok)">✓ ' + esc(pf.right) + '</p>';
        html += '    <p class="text-xs leading-relaxed" style="color:var(--lp-muted)">' + esc(pf.why) + '</p>';
        html += '  </div>';
      });
      html += '  </div>';
      html += '</div>';
    }

    // Actions: mark complete + jump to linked pattern test
    html += '<div class="lp-card p-4 space-y-2.5">';
    html += '  <button type="button" class="lp-btn is-primary w-full" data-ls-act="jump-test" data-test="' + esc(lesson.linkedTestId) + '">تدرّب الآن: ' + esc(lesson.linkedTestTitle) + ' ←</button>';
    html += '  <button type="button" class="lp-btn ' + (isDone ? 'is-ok' : '') + ' w-full" data-ls-act="toggle-done" data-id="' + esc(lesson.id) + '">' + (isDone ? '✓ تم إكمال هذا الدرس (إلغاء)' : 'وضع علامة «مكتمل» لهذا الدرس') + '</button>';
    html += '</div>';

    html += '</div>';
    container.innerHTML = html;
  }

  function renderCatalog(container, prog) {
    var cats = ['الكل'];
    LESSONS.forEach(function (l) {
      if (cats.indexOf(l.category) === -1) cats.push(l.category);
    });

    var doneCount = LESSONS.filter(function (l) { return Boolean(prog.done[l.id]); }).length;
    var pct = LESSONS.length ? Math.round((doneCount / LESSONS.length) * 100) : 0;

    var filtered = uiState.filter === 'الكل'
      ? LESSONS
      : LESSONS.filter(function (l) { return l.category === uiState.filter; });

    var html = '<div class="lp-root space-y-4">';

    // Summary header
    html += '<div class="lp-card p-4 space-y-2.5">';
    html += '  <div class="flex items-center justify-between gap-2">';
    html += '    <div>';
    html += '      <h2 class="text-lg font-black">الدروس المنهجية</h2>';
    html += '      <p class="text-xs" style="color:var(--lp-muted)">شروحات واضحة ومكتملة مرتبطة مباشرةً باختبارات تكوين الجمل والأنماط.</p>';
    html += '    </div>';
    html += '    <span class="lp-pill is-ok ltr">' + doneCount + ' / ' + LESSONS.length + '</span>';
    html += '  </div>';
    html += '  <div class="h-2 rounded-full overflow-hidden" style="background:rgba(148,163,184,0.2)">';
    html += '    <div class="h-full rounded-full transition-all" style="width:' + pct + '%;background:var(--lp-ok)"></div>';
    html += '  </div>';
    html += '</div>';

    // Category filters
    html += '<div class="lp-filter-row">';
    cats.forEach(function (c) {
      html += '<button type="button" class="lp-filter-chip ' + (uiState.filter === c ? 'is-active' : '') + '" data-ls-act="filter" data-val="' + esc(c) + '">' + esc(c) + '</button>';
    });
    html += '</div>';

    // Lesson cards
    html += '<div class="space-y-3">';
    filtered.forEach(function (lesson) {
      var isDone = Boolean(prog.done[lesson.id]);
      var isOpened = Boolean(prog.opened[lesson.id]);
      var statusBadge = isDone
        ? '<span class="lp-pill is-ok">مكتمل ✓</span>'
        : isOpened
          ? '<span class="lp-pill is-warn">قيد القراءة</span>'
          : '<span class="lp-pill">جديد</span>';

      html += '<button type="button" class="lp-card w-full p-4 text-start space-y-2 cursor-pointer transition hover:opacity-95" data-ls-act="open" data-id="' + esc(lesson.id) + '">';
      html += '  <div class="flex items-center justify-between gap-2">';
      html += '    <div class="flex items-center gap-1.5">';
      html += '      <span class="lp-pill is-accent ltr">' + esc(lesson.cefr) + '</span>';
      html += '      <span class="lp-pill">' + esc(lesson.category) + '</span>';
      html += '    </div>';
      html +=      statusBadge;
      html += '  </div>';
      html += '  <h3 class="text-base font-black">' + esc(lesson.title) + '</h3>';
      html += '  <p class="text-xs leading-relaxed" style="color:var(--lp-muted)">' + esc(lesson.subtitle) + '</p>';
      html += '  <div class="flex items-center justify-between pt-1 text-[11px] font-bold" style="color:var(--lp-muted)">';
      html += '    <span>المدة التقديرية: ' + esc(lesson.duration) + '</span>';
      html += '    <span style="color:var(--lp-text)">افتح الدرس ←</span>';
      html += '  </div>';
      html += '</button>';
    });
    html += '</div>';

    html += '</div>';
    container.innerHTML = html;
  }

  function bindEvents(container) {
    if (container.__talqLessonsBound) return;
    container.__talqLessonsBound = true;
    container.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-ls-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-ls-act');
      var prog = loadProgress();
      if (act === 'filter') {
        uiState.filter = btn.getAttribute('data-val') || 'الكل';
        render();
      } else if (act === 'open') {
        var id = btn.getAttribute('data-id');
        uiState.activeLessonId = id;
        prog.opened[id] = Date.now();
        saveProgress(prog);
        logExposure(id);
        render();
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
      } else if (act === 'back') {
        uiState.activeLessonId = null;
        render();
      } else if (act === 'speak') {
        var txt = btn.getAttribute('data-text') || '';
        if (txt) {
          speak(txt);
          if (uiState.activeLessonId) logListen(uiState.activeLessonId);
        }
      } else if (act === 'toggle-done') {
        var tid = btn.getAttribute('data-id');
        if (prog.done[tid]) delete prog.done[tid];
        else prog.done[tid] = Date.now();
        saveProgress(prog);
        render();
      } else if (act === 'jump-test') {
        jumpToTest(btn.getAttribute('data-test'));
      }
    });
  }

  function render() {
    var container = document.getElementById('view-lessons');
    if (!container) return;
    bindEvents(container);
    var prog = loadProgress();
    if (uiState.activeLessonId) {
      var lesson = getLessonById(uiState.activeLessonId);
      if (lesson) {
        renderDetail(container, lesson, prog);
        return;
      }
      uiState.activeLessonId = null;
    }
    renderCatalog(container, prog);
  }

  function openLesson(lessonId) {
    uiState.activeLessonId = lessonId;
    var prog = loadProgress();
    prog.opened[lessonId] = Date.now();
    saveProgress(prog);
    logExposure(lessonId);
    if (window.state) {
      window.state.activeTab = 'learn';
      window.state.learnSub = 'lessons';
      if (typeof window.saveState === 'function') window.saveState();
    }
    if (typeof window.switchMainTab === 'function') {
      window.switchMainTab('learn');
    } else if (typeof window.refreshAllUI === 'function') {
      window.refreshAllUI();
    }
    requestAnimationFrame(function () {
      if (typeof window.moveLearnSubPill === 'function') window.moveLearnSubPill(false);
      render();
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
    });
  }

  window.TalqLessonsV2 = {
    LESSONS: LESSONS,
    render: render,
    openLesson: openLesson,
    getLessonById: getLessonById
  };
})();
