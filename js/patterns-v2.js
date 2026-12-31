/* Talq Patterns & Sentence Building v2 — Real, Multi-Answer, 3-Way Graded Tests */
(function () {
  'use strict';

  var STORAGE_KEY = 'talq_patterns_v2';

  /*
   * Extensible Seed Catalog: add new real tests simply by appending an object here.
   * Each item supports:
   *   - ar: Arabic prompt
   *   - hint: optional grammatical focus hint
   *   - tiles: shuffled French word chips (includes distractors)
   *   - accepted: array of valid French sentences (strings)
   *   - coreTokens: required tokens for the 3-way "possible unlisted correct" check
   *   - explainAr: clear Arabic explanation shown after grading
   */
  var PATTERN_TESTS = [
    {
      id: 'pat-etre',
      cefr: 'A1',
      domain: 'أفعال أساسية',
      title: 'فعل être في المواقف اليومية',
      subtitle: 'الهوية، الجنسية، المهنة، الوصف والموقع',
      linkedLessonId: 'ls-etre',
      linkedLessonTitle: 'درس فعل الكينونة être في الحاضر',
      items: [
        {
          id: 'pe1',
          ar: 'أنا طبيب في المستشفى.',
          hint: 'المهنة بدون أداة نكرة بعد être',
          tiles: ['Je', 'suis', 'médecin', 'un', 'à', "l'hôpital", 'es', '.'],
          accepted: ["Je suis médecin à l'hôpital."],
          coreTokens: ['je', 'suis', 'médecin', "l'hôpital"],
          explainAr: 'مع المهنة بعد être مباشرةً لا نضع أداة نكرة (un)، فنقول Je suis médecin.'
        },
        {
          id: 'pe2',
          ar: 'هي جزائرية وتسكن في وهران.',
          hint: 'تأنيث الجنسية',
          tiles: ['Elle', 'est', 'algérienne', 'algérien', 'et', 'habite', 'à', 'Oran', '.'],
          accepted: ['Elle est algérienne et habite à Oran.'],
          coreTokens: ['elle', 'est', 'algérienne', 'oran'],
          explainAr: 'الجنسية تتبع الفاعل المؤنث Elle فتأخذ النهاية المؤنثة algérienne.'
        },
        {
          id: 'pe3',
          ar: 'نحن مستعدون للمغادرة.',
          hint: 'تصريف nous + جمع الصفة',
          tiles: ['Nous', 'sommes', 'prêts', 'prêt', 'êtes', 'pour', 'le', 'départ', '.'],
          accepted: ['Nous sommes prêts pour le départ.'],
          coreTokens: ['nous', 'sommes', 'prêts', 'départ'],
          explainAr: 'مع الفاعل الجمع nous نستخدم sommes وتُجمع الصفة بإضافة s لتصبح prêts.'
        },
        {
          id: 'pe4',
          ar: 'إنها فكرة ممتازة!',
          hint: "استخدام C'est قبل اسم مع أداة نكرة",
          tiles: ["C'est", 'Il est', 'une', 'excellente', 'idée', 'bon', '!'],
          accepted: ["C'est une excellente idée !", "C'est une excellente idée!"],
          coreTokens: ["c'est", 'une', 'excellente', 'idée'],
          explainAr: "عندما يتبع الكينونة اسم مسبوق بأداة نكرة (une) نستخدم C'est وليس Il est."
        },
        {
          id: 'pe5',
          ar: 'الكتاب على الطاولة.',
          hint: 'تحديد الموقع',
          tiles: ['Le', 'livre', 'est', 'sont', 'sur', 'dans', 'la', 'table', '.'],
          accepted: ['Le livre est sur la table.'],
          coreTokens: ['le', 'livre', 'est', 'sur', 'table'],
          explainAr: 'الفاعل مفرد (Le livre) لذلك نختار est وحرف الجر sur للموضع فوق السطح.'
        },
        {
          id: 'pe6',
          ar: 'هل أنتم سعداء اليوم؟',
          hint: 'جمع الصفة مع vous',
          tiles: ['Vous', 'êtes', 'sommes', 'heureux', 'aujourd’hui', "aujourd'hui", '?'],
          accepted: ["Vous êtes heureux aujourd'hui ?", "Vous êtes heureux aujourd’hui ?"],
          coreTokens: ['vous', 'êtes', 'heureux'],
          explainAr: 'تصريف être مع vous هو êtes، وصفة heureux لا يتغير شكلها بين المفرد والجمع المذكر.'
        },
        {
          id: 'pe7',
          ar: 'هم متأخرون هذا الصباح.',
          hint: 'جمع الغائب ils',
          tiles: ['Ils', 'sont', 'est', 'en', 'retard', 'ce', 'matin', '.'],
          accepted: ['Ils sont en retard ce matin.'],
          coreTokens: ['ils', 'sont', 'en', 'retard'],
          explainAr: 'التعبير الثابت للتأخر هو être en retard ومع ils نستخدم sont.'
        },
        {
          id: 'pe8',
          ar: 'أنت ذكي جداً.',
          hint: 'تصريف tu',
          tiles: ['Tu', 'es', 'est', 'suis', 'très', 'intelligent', '.'],
          accepted: ['Tu es très intelligent.'],
          coreTokens: ['tu', 'es', 'intelligent'],
          explainAr: 'مع tu يُصرّف الفعل إلى es وليس est.'
        }
      ]
    },
    {
      id: 'pat-avoir',
      cefr: 'A1',
      domain: 'أفعال أساسية',
      title: 'فعل avoir والتعبيرات اليومية',
      subtitle: 'العمر، الإحساس الجسدي، الحاجة والملكية',
      linkedLessonId: 'ls-avoir',
      linkedLessonTitle: 'درس فعل الملكية avoir وتعبيراته اليومية',
      items: [
        {
          id: 'pa1',
          ar: 'أنا جائع وعطشان.',
          hint: 'الإحساس الجسدي يُصاغ بفعل avoir',
          tiles: ["J'ai", 'Je suis', 'faim', 'et', 'soif', '.'],
          accepted: ["J'ai faim et j'ai soif.", "J'ai faim et soif.", "J'ai soif et faim."],
          coreTokens: ["j'ai", 'faim', 'soif'],
          explainAr: 'في الفرنسية نستخدم avoir (أملك) مع الجوع والعطش: avoir faim / avoir soif.'
        },
        {
          id: 'pa2',
          ar: 'عمري خمسة وعشرون عاماً.',
          hint: 'العمر يُعبَّر عنه بفعل avoir',
          tiles: ["J'ai", 'Je suis', '25', 'ans', 'an', '.'],
          accepted: ["J'ai 25 ans."],
          coreTokens: ["j'ai", '25', 'ans'],
          explainAr: 'العمر في الفرنسية يُصاغ دائماً بـ avoir: J\'ai 25 ans.'
        },
        {
          id: 'pa3',
          ar: 'هو يشعر بالبرد هذا الصباح.',
          hint: 'avoir froid مع il',
          tiles: ['Il', 'a', 'est', 'froid', 'chaud', 'ce', 'matin', '.'],
          accepted: ['Il a froid ce matin.'],
          coreTokens: ['il', 'a', 'froid'],
          explainAr: 'مع il نصرّف avoir إلى a، والبرد يُعبَّر عنه بـ avoir froid.'
        },
        {
          id: 'pa4',
          ar: 'نحن بحاجة إلى وقت.',
          hint: 'التركيب avoir besoin de',
          tiles: ['Nous', 'avons', 'sommes', 'besoin', 'de', 'du', 'temps', '.'],
          accepted: ['Nous avons besoin de temps.'],
          coreTokens: ['nous', 'avons', 'besoin', 'de', 'temps'],
          explainAr: 'التركيب الثابت للحاجة هو avoir besoin de + اسم دون أداة تجزئة.'
        },
        {
          id: 'pa5',
          ar: 'معك حق.',
          hint: 'avoir raison مع vous',
          tiles: ['Vous', 'avez', 'êtes', 'raison', 'tort', '.'],
          accepted: ['Vous avez raison.'],
          coreTokens: ['vous', 'avez', 'raison'],
          explainAr: 'أن يكون المرء محقاً يُقال في الفرنسية avoir raison (وعكسه avoir tort).'
        },
        {
          id: 'pa6',
          ar: 'لديهم سيارة جديدة.',
          hint: 'جمع الغائب ils + أداة نكرة',
          tiles: ['Ils', 'ont', 'sont', 'une', 'nouvelle', 'voiture', '.'],
          accepted: ['Ils ont une nouvelle voiture.'],
          coreTokens: ['ils', 'ont', 'nouvelle', 'voiture'],
          explainAr: 'تصريف avoir مع ils هو ont (وليس sont الخاصة بفعل être).'
        },
        {
          id: 'pa7',
          ar: 'هل لديك موعد اليوم؟',
          hint: 'سؤال مع tu',
          tiles: ['Tu', 'as', 'a', 'un', 'rendez-vous', "aujourd'hui", '?'],
          accepted: ["Tu as un rendez-vous aujourd'hui ?"],
          coreTokens: ['tu', 'as', 'rendez-vous'],
          explainAr: 'تصريف avoir مع الضمير tu هو as (مع حرف s الصامت).'
        },
        {
          id: 'pa8',
          ar: 'هي تخاف من الكلب.',
          hint: 'avoir peur de',
          tiles: ['Elle', 'a', 'est', 'peur', 'du', 'de', 'chien', '.'],
          accepted: ['Elle a peur du chien.'],
          coreTokens: ['elle', 'a', 'peur', 'du', 'chien'],
          explainAr: 'يدغم حرف الجر de مع أداة التعريف le ليصبح du أمام الاسم المذكر chien.'
        }
      ]
    },
    {
      id: 'pat-negation',
      cefr: 'A1',
      domain: 'نفي وتركيب',
      title: 'النفي وتحوّل الأدوات',
      subtitle: 'ne ... pas، الحذف الصوتي، وقاعدة de / d\'',
      linkedLessonId: 'ls-negation',
      linkedLessonTitle: 'درس النفي في الفرنسية: ne ... pas وقاعدة de',
      items: [
        {
          id: 'pn1',
          ar: 'ليس لديّ أخ.',
          hint: 'تتحول un إلى de بعد النفي',
          tiles: ['Je', "n'ai", 'ne', 'pas', 'de', 'un', 'frère', '.'],
          accepted: ["Je n'ai pas de frère."],
          coreTokens: ['je', "n'ai", 'pas', 'de', 'frère'],
          explainAr: 'بعد نفي فعل avoir تتحول أداة النكرة un إلى de.'
        },
        {
          id: 'pn2',
          ar: 'هو لا يحب القهوة.',
          hint: 'حذف حرف e في ne قبل aime',
          tiles: ['Il', "n'aime", 'ne', 'pas', 'le', 'de', 'café', '.'],
          accepted: ["Il n'aime pas le café."],
          coreTokens: ['il', "n'aime", 'pas', 'le', 'café'],
          explainAr: 'أدوات التعريف (le / la / les) تبقى كما هي مع أفعال المشاعر مثل aimer.'
        },
        {
          id: 'pn3',
          ar: 'ليست مشكلة.',
          hint: 'استثناء فعل être مع أداة النكرة',
          tiles: ['Ce', "n'est", 'pas', 'un', 'de', 'problème', '.'],
          accepted: ["Ce n'est pas un problème."],
          coreTokens: ['ce', "n'est", 'pas', 'un', 'problème'],
          explainAr: 'مع فعل être لا تتحول أداة النكرة un إلى de؛ بل تبقى كما هي.'
        },
        {
          id: 'pn4',
          ar: 'ليس معي مال.',
          hint: "استخدام d' قبل حرف متحرك",
          tiles: ['Je', "n'ai", 'pas', "d'argent", 'de', 'argent', '.'],
          accepted: ["Je n'ai pas d'argent."],
          coreTokens: ['je', "n'ai", 'pas', "d'argent"],
          explainAr: "لأن argent تبدأ بحرف متحرك تتحول de إلى d' وجوباً."
        },
        {
          id: 'pn5',
          ar: 'هي لا تخرج أبداً متأخرة.',
          hint: 'نفي الديمومة: ne ... jamais',
          tiles: ['Elle', 'ne', 'sort', 'jamais', 'pas', 'tard', '.'],
          accepted: ['Elle ne sort jamais tard.'],
          coreTokens: ['elle', 'ne', 'sort', 'jamais', 'tard'],
          explainAr: 'كلمة jamais تحل محل pas ولا نجمعهما معاً في الجملة.'
        },
        {
          id: 'pn6',
          ar: 'نحن لا نفهم السؤال.',
          hint: 'إحاطة الفعل بـ ne ... pas',
          tiles: ['Nous', 'ne', 'comprenons', 'pas', 'la', 'question', '.'],
          accepted: ['Nous ne comprenons pas la question.'],
          coreTokens: ['nous', 'ne', 'comprenons', 'pas', 'question'],
          explainAr: 'تُحيط أداتا ne و pas بالفعل المصرّف comprenons مباشرةً.'
        },
        {
          id: 'pn7',
          ar: 'لم يعد لديّ وقت.',
          hint: 'استخدام ne ... plus',
          tiles: ['Je', "n'ai", 'plus', 'pas', 'de', 'temps', '.'],
          accepted: ["Je n'ai plus de temps."],
          coreTokens: ['je', "n'ai", 'plus', 'de', 'temps'],
          explainAr: 'ne ... plus تعني «لم يعد»، وتتبَعها de قبل الاسم غير المعرّف temps.'
        },
        {
          id: 'pn8',
          ar: 'هو لا يشرب الحليب.',
          hint: 'تحوّل du إلى de بعد النفي',
          tiles: ['Il', 'ne', 'boit', 'pas', 'de', 'du', 'lait', '.'],
          accepted: ['Il ne boit pas de lait.'],
          coreTokens: ['il', 'ne', 'boit', 'pas', 'de', 'lait'],
          explainAr: 'أداة التجزئة du تتحول إلى de في الجملة المنفية.'
        }
      ]
    },
    {
      id: 'pat-questions',
      cefr: 'A1–A2',
      domain: 'أسئلة',
      title: 'بناء الأسئلة بالصيغ الثلاث',
      subtitle: 'النبرة، est-ce que، قلب الفاعل، وأدوات الاستفهام',
      linkedLessonId: 'ls-questions',
      linkedLessonTitle: 'درس طرح الأسئلة: الصيغ الثلاث وأدوات الاستفهام',
      items: [
        {
          id: 'pq1',
          ar: 'هل تتحدث الفرنسية؟ (صيغة محايدة أو ودّية)',
          hint: 'يمكن بناؤها بـ Est-ce que أو بالنبرة',
          tiles: ['Est-ce que', 'tu', 'parles', 'français', '?'],
          accepted: ['Est-ce que tu parles français ?', 'Tu parles français ?'],
          coreTokens: ['tu', 'parles', 'français'],
          explainAr: 'يمكنك استخدام الصيغة المحايدة (Est-ce que tu parles français ?) أو الصيغة الودية بالنبرة (Tu parles français ?).'
        },
        {
          id: 'pq2',
          ar: 'أين تسكن؟ (صيغة رسمية)',
          hint: 'استخدام Où مع قلب الفعل والفاعل',
          tiles: ['Où', 'Quand', 'habitez-vous', 'vous', '?'],
          accepted: ['Où habitez-vous ?', 'Où vous habitez ?'],
          coreTokens: ['où', 'habitez-vous'],
          explainAr: 'أداة الاستفهام للمكان هي Où، ومع القلب الرسمي نقول Où habitez-vous ?'
        },
        {
          id: 'pq3',
          ar: 'متى يصل القطار؟',
          hint: 'أداة الزمان Quand + est-ce que',
          tiles: ['Quand', 'est-ce que', 'le', 'train', 'arrive', '?'],
          accepted: ['Quand est-ce que le train arrive ?', 'Quand arrive le train ?'],
          coreTokens: ['quand', 'train', 'arrive'],
          explainAr: 'نستخدم Quand للزمان مع التركيب est-ce que متبوعاً بالفاعل ثم الفعل.'
        },
        {
          id: 'pq4',
          ar: 'لماذا أنت متأخر؟',
          hint: 'أداة السبب Pourquoi',
          tiles: ['Pourquoi', 'Comment', 'tu', 'es', 'en', 'retard', '?'],
          accepted: ['Pourquoi tu es en retard ?', 'Pourquoi es-tu en retard ?'],
          coreTokens: ['pourquoi', 'tu', 'retard'],
          explainAr: 'أداة السؤال عن السبب هي Pourquoi ويُجاب عنها غالباً بـ parce que.'
        },
        {
          id: 'pq5',
          ar: 'كيف حالك؟ (صيغة رسمية)',
          hint: 'Comment مع vous',
          tiles: ['Comment', 'allez-vous', 'vas-tu', 'est', '?'],
          accepted: ['Comment allez-vous ?'],
          coreTokens: ['comment', 'allez-vous'],
          explainAr: 'في الصيغة الرسمية نستخدم الضمير vous مع الفعل allez.'
        },
        {
          id: 'pq6',
          ar: 'هل يتحدث الفرنسية؟ (قلب رسمي مع حرف -t-)',
          hint: 'إضافة -t- بين حرفين متحركين',
          tiles: ['Parle-t-il', 'Parle-il', 'français', 'anglais', '?'],
          accepted: ['Parle-t-il français ?'],
          coreTokens: ['parle-t-il', 'français'],
          explainAr: 'عند قلب الفعل المنتهي بحرف متحرك مع الضمير il نُقحم -t- لتسهيل النطق.'
        },
        {
          id: 'pq7',
          ar: 'كم سعر هذه الحقيبة؟',
          hint: 'أداة السعر Combien',
          tiles: ['Combien', 'coûte', 'ce', 'sac', 'cette', '?'],
          accepted: ['Combien coûte ce sac ?'],
          coreTokens: ['combien', 'coûte', 'sac'],
          explainAr: 'كلمة sac مذكرة لذلك نستخدم اسم الإشارة ce.'
        },
        {
          id: 'pq8',
          ar: 'في أي ساعة نبدأ؟',
          hint: 'À quelle heure (مؤنث)',
          tiles: ['À', 'quelle', 'quel', 'heure', 'commençons-nous', '?'],
          accepted: ['À quelle heure commençons-nous ?'],
          coreTokens: ['quelle', 'heure', 'commençons-nous'],
          explainAr: 'كلمة heure مؤنثة لذلك نستخدم الصيغة المؤنثة quelle.'
        }
      ]
    },
    {
      id: 'pat-aller-temps',
      cefr: 'A2',
      domain: 'أزمنة عملية',
      title: 'المستقبل القريب والماضي الحديث',
      subtitle: 'aller + مصدر و venir de + مصدر مع النفي',
      linkedLessonId: 'ls-futur-proche',
      linkedLessonTitle: 'درس المستقبل القريب والماضي الحديث',
      items: [
        {
          id: 'pt1',
          ar: 'سأغادر غداً.',
          hint: 'aller (حاضر) + مصدر الفعل',
          tiles: ['Je', 'vais', 'partir', 'pars', 'demain', '.'],
          accepted: ['Je vais partir demain.'],
          coreTokens: ['je', 'vais', 'partir', 'demain'],
          explainAr: 'المستقبل القريب يُبنى بتصريف aller وإبقاء الفعل الثاني بالمصدر (partir).'
        },
        {
          id: 'pt2',
          ar: 'لن أغادر غداً.',
          hint: 'النفي يحيط بالفعل المساعد aller فقط',
          tiles: ['Je', 'ne', 'vais', 'pas', 'partir', 'demain', '.'],
          accepted: ['Je ne vais pas partir demain.'],
          coreTokens: ['je', 'ne', 'vais', 'pas', 'partir'],
          explainAr: 'تُحيط أداتا ne ... pas بالفعل المصرّف vais فقط وليس بالفعل في المصدر.'
        },
        {
          id: 'pt3',
          ar: 'لقد وصلت للتو.',
          hint: "venir de + مصدر مع تحوّل de إلى d'",
          tiles: ['Je', 'viens', "d'arriver", 'de', 'arriver', '.'],
          accepted: ["Je viens d'arriver."],
          coreTokens: ['je', 'viens', "d'arriver"],
          explainAr: "في الماضي الحديث نستخدم venir de + infinitif، وتتحول de إلى d' قبل متحرك."
        },
        {
          id: 'pt4',
          ar: 'سنبدأ الاجتماع الآن.',
          hint: 'تصريف aller مع nous',
          tiles: ['Nous', 'allons', 'commencer', 'la', 'réunion', 'maintenant', '.'],
          accepted: ['Nous allons commencer la réunion maintenant.'],
          coreTokens: ['nous', 'allons', 'commencer', 'réunion'],
          explainAr: 'تصريف aller مع nous هو allons ويليه المصدر commencer.'
        },
        {
          id: 'pt5',
          ar: 'لقد أنهت عملها للتو.',
          hint: 'الماضي الحديث مع elle',
          tiles: ['Elle', 'vient', 'de', 'terminer', 'son', 'travail', '.'],
          accepted: ['Elle vient de terminer son travail.'],
          coreTokens: ['elle', 'vient', 'de', 'terminer', 'travail'],
          explainAr: 'مع elle نصرّف venir إلى vient ثم de والمصدر terminer.'
        },
        {
          id: 'pt6',
          ar: 'هل ستأخذ قهوة؟',
          hint: 'سؤال في المستقبل القريب',
          tiles: ['Tu', 'vas', 'prendre', 'prends', 'un', 'café', '?'],
          accepted: ['Tu vas prendre un café ?'],
          coreTokens: ['tu', 'vas', 'prendre', 'café'],
          explainAr: 'يبقى الفعل الثاني (prendre) في صيغة المصدر بعد vas.'
        },
        {
          id: 'pt7',
          ar: 'لقد اشتروا سيارة.',
          hint: 'الماضي الحديث مع ils',
          tiles: ['Ils', 'viennent', "d'acheter", 'de', 'une', 'voiture', '.'],
          accepted: ["Ils viennent d'acheter une voiture."],
          coreTokens: ['ils', 'viennent', "d'acheter", 'voiture'],
          explainAr: 'مع ils نستخدم viennent ثم d\' قبل الفعل المبدوء بحرف متحرك acheter.'
        },
        {
          id: 'pt8',
          ar: 'لن نخرج هذا المساء.',
          hint: 'نفي المستقبل القريب مع nous',
          tiles: ['Nous', "n'allons", 'ne', 'pas', 'sortir', 'ce', 'soir', '.'],
          accepted: ["Nous n'allons pas sortir ce soir."],
          coreTokens: ['nous', "n'allons", 'pas', 'sortir'],
          explainAr: "قبل avons / allons تُكتب ne بصيغة n' لالتقاء الحرفين المتحركين."
        }
      ]
    },
    {
      id: 'pat-mixed-a1',
      cefr: 'A1–A2',
      domain: 'تحدي متكامل',
      title: 'تحدي الأنماط المتكامل (A1–A2)',
      subtitle: 'مزيج متوازن بين الكينونة، الملكية، النفي، الأسئلة والأزمنة',
      linkedLessonId: 'ls-etre',
      linkedLessonTitle: 'مراجعة درس فعل الكينونة être',
      items: [
        {
          id: 'pm1',
          ar: 'أنا لست متأخراً اليوم.',
          hint: 'نفي فعل être',
          tiles: ['Je', 'ne', 'suis', 'pas', 'en', 'retard', "aujourd'hui", '.'],
          accepted: ["Je ne suis pas en retard aujourd'hui."],
          coreTokens: ['je', 'ne', 'suis', 'pas', 'retard'],
          explainAr: 'نفي être يتم بإحاطة suis مباشرةً بـ ne و pas.'
        },
        {
          id: 'pm2',
          ar: 'ليس لديهم أطفال.',
          hint: 'تحوّل des إلى d\' قبل متحرك',
          tiles: ['Ils', "n'ont", 'pas', "d'enfants", 'des', 'enfants', '.'],
          accepted: ["Ils n'ont pas d'enfants."],
          coreTokens: ['ils', "n'ont", 'pas', "d'enfants"],
          explainAr: "تتحول des إلى d' بعد النفي لأن كلمة enfants تبدأ بحرف متحرك."
        },
        {
          id: 'pm3',
          ar: 'كم عمرك؟',
          hint: 'استخدام avoir مع العمر في السؤال',
          tiles: ['Quel', 'âge', 'as-tu', 'es-tu', '?'],
          accepted: ['Quel âge as-tu ?', 'Tu as quel âge ?'],
          coreTokens: ['quel', 'âge', 'as-tu'],
          explainAr: 'السؤال عن العمر يستخدم فعل avoir وليس être، وكلمة âge مذكرة (quel).'
        },
        {
          id: 'pm4',
          ar: 'سوف نلتقي في المساء.',
          hint: 'المستقبل القريب مع nous',
          tiles: ['Nous', 'allons', 'nous', 'voir', 'ce', 'soir', '.'],
          accepted: ['Nous allons nous voir ce soir.'],
          coreTokens: ['nous', 'allons', 'voir', 'soir'],
          explainAr: 'الضمير الانعكاسي يسبق المصدر مباشرةً في المستقبل القريب.'
        },
        {
          id: 'pm5',
          ar: 'هل هذا المكان شاغر؟',
          hint: 'سؤال بالنبرة أو بـ Est-ce que',
          tiles: ['Est-ce que', 'cette', 'place', 'est', 'libre', '?'],
          accepted: ['Est-ce que cette place est libre ?', 'Cette place est libre ?'],
          coreTokens: ['cette', 'place', 'est', 'libre'],
          explainAr: 'كلمة place مؤنثة لذلك نستخدم cette.'
        },
        {
          id: 'pm6',
          ar: 'لقد انتهى الفيلم للتو.',
          hint: 'الماضي الحديث مع مفرد مذكر',
          tiles: ['Le', 'film', 'vient', 'de', 'finir', '.'],
          accepted: ['Le film vient de finir.'],
          coreTokens: ['le', 'film', 'vient', 'de', 'finir'],
          explainAr: 'venir de + infinitif يعبّر عن حدث انتهى قبل لحظات.'
        },
        {
          id: 'pm7',
          ar: 'أنت بحاجة إلى مساعدة.',
          hint: 'avoir besoin d\'aide',
          tiles: ['Tu', 'as', 'besoin', "d'aide", 'de', 'aide', '.'],
          accepted: ["Tu as besoin d'aide."],
          coreTokens: ['tu', 'as', 'besoin', "d'aide"],
          explainAr: "لأن aide تبدأ بحرف متحرك نكتب d'aide بدلاً من de aide."
        },
        {
          id: 'pm8',
          ar: 'هي ليست طالبة، إنها أستاذة.',
          hint: "المقابلة بين n'est pas و c'est",
          tiles: ['Elle', "n'est", 'pas', 'étudiante,', "c'est", 'une', 'professeure', '.'],
          accepted: ["Elle n'est pas étudiante, c'est une professeure.", "Elle n'est pas étudiante , c'est une professeure."],
          coreTokens: ['elle', "n'est", 'pas', 'étudiante', "c'est", 'professeure'],
          explainAr: "بعد être مباشرةً نحذف الأداة (étudiante)، ومع C'est نضع الأداة (une professeure)."
        }
      ]
    }
  ];

  var uiState = {
    filter: 'الكل',
    showQueue: false,
    activeTestId: null,
    idx: 0,
    pickedIndices: [],
    results: [],     // 'approved' | 'review' | 'wrong'
    feedback: null,  // { kind, userSentence, explanation, accepted, coreNote }
    finished: false,
    startedAt: 0
  };

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var d = raw ? JSON.parse(raw) : {};
      if (!d || typeof d !== 'object') d = {};
      if (!d.tests || typeof d.tests !== 'object') d.tests = {};
      if (!Array.isArray(d.reviewQueue)) d.reviewQueue = [];
      return d;
    } catch (e) {
      return { tests: {}, reviewQueue: [] };
    }
  }

  function saveStore(d) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeSentence(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[.,!?;:]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function joinTiles(tiles, idxs) {
    var parts = idxs.map(function (i) { return tiles[i]; });
    var out = parts.join(' ');
    return out
      .replace(/\s+([.,!?;:])/g, '$1')
      .replace(/,\s+/g, ', ')
      .trim();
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

  function logPatternAttempt(itemId, ok, errorType) {
    try {
      if (window.TalqLog && typeof window.TalqLog.recordAttempt === 'function') {
        window.TalqLog.recordAttempt({
          kind: 'pattern',
          id: itemId,
          surface: 'patterns',
          ok: ok,
          errorType: ok ? '' : (errorType || 'order'),
          ms: Math.max(0, Date.now() - (uiState.startedAt || Date.now()))
        });
      }
    } catch (e) {}
  }

  function getTestById(id) {
    for (var i = 0; i < PATTERN_TESTS.length; i++) {
      if (PATTERN_TESTS[i].id === id) return PATTERN_TESTS[i];
    }
    return null;
  }

  /* 3-way grading: 'approved' | 'review' | 'wrong' */
  function gradeAnswer(item, userSentence) {
    var normUser = normalizeSentence(userSentence);
    for (var i = 0; i < item.accepted.length; i++) {
      if (normalizeSentence(item.accepted[i]) === normUser) {
        return { kind: 'approved' };
      }
    }
    // Check if user hit all core grammatical tokens (possible unlisted correct order/variant)
    var userTokens = normUser.split(' ').filter(Boolean);
    var core = item.coreTokens || [];
    var hits = 0;
    for (var c = 0; c < core.length; c++) {
      var ct = normalizeSentence(core[c]);
      if (normUser.indexOf(ct) !== -1) hits++;
    }
    if (core.length > 0 && hits === core.length && userTokens.length <= core.length + 4) {
      return { kind: 'review' };
    }
    return { kind: 'wrong' };
  }

  function renderHub(stage, store) {
    var stats = (window.TalqLog && typeof window.TalqLog.getStats === 'function')
      ? window.TalqLog.getStats('patterns')
      : { total: 0, accuracy: 0, avgMs: 0 };

    var doneCount = PATTERN_TESTS.filter(function (t) {
      return store.tests[t.id] && store.tests[t.id].done;
    }).length;
    var domains = ['الكل'];
    PATTERN_TESTS.forEach(function (t) {
      if (domains.indexOf(t.domain) === -1) domains.push(t.domain);
    });
    var list = uiState.filter === 'الكل'
      ? PATTERN_TESTS
      : PATTERN_TESTS.filter(function (t) { return t.domain === uiState.filter; });

    var avgSec = stats.avgMs ? (stats.avgMs / 1000).toFixed(1) + ' ث' : '—';
    var accTxt = stats.total ? stats.accuracy + '%' : '—';

    var html = '<div class="lp-root space-y-4">';

    // Analytics summary
    html += '<div class="lp-card p-4 space-y-3">';
    html += '  <div class="flex items-center justify-between gap-2">';
    html += '    <div>';
    html += '      <h3 class="text-base font-black">ملخص أدائك في تكوين الجمل</h3>';
    html += '      <p class="text-[11.5px]" style="color:var(--lp-muted)">سجل مستقل تماماً عن طقس إتقان الكلمات • يقبل أكثر من صياغة صحيحة.</p>';
    html += '    </div>';
    html += '    <span class="lp-pill is-ok ltr">' + doneCount + ' / ' + PATTERN_TESTS.length + '</span>';
    html += '  </div>';
    html += '  <div class="grid grid-cols-3 gap-2 text-center">';
    html += '    <div class="lp-subcard p-2.5"><div class="text-base font-black ltr">' + accTxt + '</div><div class="text-[10.5px]" style="color:var(--lp-muted)">دقة الإجابات</div></div>';
    html += '    <div class="lp-subcard p-2.5"><div class="text-base font-black ltr">' + avgSec + '</div><div class="text-[10.5px]" style="color:var(--lp-muted)">متوسط السرعة</div></div>';
    html += '    <button type="button" class="lp-subcard p-2.5 cursor-pointer" data-pt-act="toggle-queue"><div class="text-base font-black ltr" style="color:var(--lp-warn)">' + store.reviewQueue.length + '</div><div class="text-[10.5px]" style="color:var(--lp-muted)">للمراجعة</div></button>';
    html += '  </div>';
    html += '</div>';

    // Optional Review Queue panel
    if (uiState.showQueue) {
      html += '<div class="lp-card p-4 space-y-2.5">';
      html += '  <div class="flex items-center justify-between gap-2">';
      html += '    <h4 class="text-sm font-black">صياغات محتملة محفوظة للمراجعة</h4>';
      if (store.reviewQueue.length) {
        html += '  <button type="button" class="lp-btn" data-pt-act="clear-queue" style="padding:5px 10px;font-size:11px">مسح القائمة</button>';
      }
      html += '  </div>';
      if (!store.reviewQueue.length) {
        html += '  <p class="text-xs" style="color:var(--lp-muted)">لا توجد صياغات معلّقة حالياً. عندما تركّب جملة صحيحة محتملة غير مدرجة حرفياً ستُحفظ هنا دون احتسابها كخطأ.</p>';
      } else {
        html += '  <div class="space-y-2">';
        store.reviewQueue.slice(0, 12).forEach(function (q) {
          html += '  <div class="lp-subcard p-3 space-y-1">';
          html += '    <p class="text-[11px]" style="color:var(--lp-muted)">' + esc(q.ar) + '</p>';
          html += '    <p class="text-xs font-black ltr text-left" dir="ltr" style="color:var(--lp-warn)">' + esc(q.user) + '</p>';
          html += '    <p class="text-[11px] ltr text-left" dir="ltr" style="color:var(--lp-ok)">المعتمد: ' + esc(q.approved) + '</p>';
          html += '  </div>';
        });
        html += '  </div>';
      }
      html += '</div>';
    }

    // Domain filters
    html += '<div class="lp-filter-row">';
    domains.forEach(function (d) {
      html += '<button type="button" class="lp-filter-chip ' + (uiState.filter === d ? 'is-active' : '') + '" data-pt-act="filter" data-val="' + esc(d) + '">' + esc(d) + '</button>';
    });
    html += '</div>';

    // Test catalog cards
    html += '<div class="space-y-3">';
    list.forEach(function (t) {
      var tp = store.tests[t.id];
      var badge = tp && tp.done
        ? '<span class="lp-pill is-ok">مكتمل • ' + tp.bestPct + '%</span>'
        : '<span class="lp-pill">' + t.items.length + ' جمل</span>';
      html += '<div class="lp-card p-4 space-y-2.5">';
      html += '  <div class="flex items-center justify-between gap-2">';
      html += '    <div class="flex items-center gap-1.5">';
      html += '      <span class="lp-pill is-accent ltr">' + esc(t.cefr) + '</span>';
      html += '      <span class="lp-pill">' + esc(t.domain) + '</span>';
      html += '    </div>';
      html +=      badge;
      html += '  </div>';
      html += '  <div>';
      html += '    <h3 class="text-base font-black">' + esc(t.title) + '</h3>';
      html += '    <p class="text-xs leading-relaxed" style="color:var(--lp-muted)">' + esc(t.subtitle) + '</p>';
      html += '  </div>';
      html += '  <div class="flex flex-wrap gap-2 pt-1">';
      html += '    <button type="button" class="lp-btn is-primary flex-1" data-pt-act="start" data-id="' + esc(t.id) + '">' + (tp && tp.done ? 'إعادة الاختبار' : 'ابدأ الاختبار') + '</button>';
      if (t.linkedLessonId) {
        html += '  <button type="button" class="lp-btn" data-pt-act="open-lesson" data-lesson="' + esc(t.linkedLessonId) + '">📖 الدرس المرتبط</button>';
      }
      html += '  </div>';
      html += '</div>';
    });
    html += '</div>';

    html += '</div>';
    stage.innerHTML = html;
  }

  function renderSession(stage, test, store) {
    var html = '<div class="lp-root space-y-4">';

    if (uiState.finished) {
      var okCnt = uiState.results.filter(function (r) { return r === 'approved'; }).length;
      var revCnt = uiState.results.filter(function (r) { return r === 'review'; }).length;
      var errCnt = uiState.results.filter(function (r) { return r === 'wrong'; }).length;
      var pct = Math.round(((okCnt + revCnt) / test.items.length) * 100);

      html += '<div class="lp-card p-6 text-center space-y-3">';
      html += '  <span class="lp-pill is-accent ltr">' + esc(test.cefr) + '</span>';
      html += '  <h3 class="text-xl font-black">أنهيت ' + esc(test.title) + '</h3>';
      html += '  <div class="text-4xl font-black ltr" style="color:var(--lp-ok)">' + pct + '%</div>';
      html += '  <div class="grid grid-cols-3 gap-2 pt-1">';
      html += '    <div class="lp-subcard p-2.5"><div class="text-base font-black" style="color:var(--lp-ok)">' + okCnt + '</div><div class="text-[11px]" style="color:var(--lp-muted)">صحيح معتمد</div></div>';
      html += '    <div class="lp-subcard p-2.5"><div class="text-base font-black" style="color:var(--lp-warn)">' + revCnt + '</div><div class="text-[11px]" style="color:var(--lp-muted)">للمراجعة</div></div>';
      html += '    <div class="lp-subcard p-2.5"><div class="text-base font-black" style="color:var(--lp-err)">' + errCnt + '</div><div class="text-[11px]" style="color:var(--lp-muted)">خطأ</div></div>';
      html += '  </div>';
      html += '  <div class="flex flex-col gap-2 pt-2">';
      html += '    <button type="button" class="lp-btn is-primary w-full" data-pt-act="start" data-id="' + esc(test.id) + '">إعادة الاختبار</button>';
      html += '    <button type="button" class="lp-btn w-full" data-pt-act="exit">العودة إلى قائمة الاختبارات</button>';
      html += '  </div>';
      html += '</div>';
      html += '</div>';
      stage.innerHTML = html;
      return;
    }

    var item = test.items[uiState.idx];
    var userSentence = joinTiles(item.tiles, uiState.pickedIndices);

    // Top bar
    html += '<div class="flex items-center justify-between gap-2">';
    html += '  <button type="button" class="lp-btn" data-pt-act="exit">→ الاختبارات</button>';
    html += '  <span class="lp-pill ltr">' + (uiState.idx + 1) + ' / ' + test.items.length + '</span>';
    html += '</div>';

    // Segmented progress bar
    html += '<div class="pt-seg-bar">';
    test.items.forEach(function (_, i) {
      var cls = 'pt-seg-dot';
      if (i < uiState.results.length) {
        cls += uiState.results[i] === 'approved' ? ' is-done' : uiState.results[i] === 'review' ? ' is-review' : ' is-err';
      } else if (i === uiState.idx) {
        cls += ' is-cur';
      }
      html += '<span class="' + cls + '"></span>';
    });
    html += '</div>';

    // Prompt card
    html += '<div class="lp-card p-5 space-y-3">';
    html += '  <div class="flex items-center justify-between gap-2">';
    html += '    <span class="lp-pill">' + esc(test.domain) + '</span>';
    if (test.linkedLessonId) {
      html += '  <button type="button" class="text-[11px] font-bold cursor-pointer" style="color:var(--lp-muted)" data-pt-act="open-lesson" data-lesson="' + esc(test.linkedLessonId) + '">📖 مراجعة الدرس</button>';
    }
    html += '  </div>';
    html += '  <p class="text-lg font-black leading-snug">' + esc(item.ar) + '</p>';
    if (item.hint) {
      html += '  <p class="text-xs font-bold" style="color:var(--lp-muted)">💡 ' + esc(item.hint) + '</p>';
    }

    // Answer composition zone
    html += '  <div class="lp-inset-box pt-answer-zone">';
    if (!uiState.pickedIndices.length) {
      html += '    <span class="text-xs" style="color:var(--lp-muted);direction:rtl;width:100%;text-align:right">اضغط على البطاقات بالأسفل لتركيب الجملة الفرنسية...</span>';
    } else {
      uiState.pickedIndices.forEach(function (ti, pos) {
        html += '  <button type="button" class="pt-tile is-selected" data-pt-act="unpick" data-pos="' + pos + '">' + esc(item.tiles[ti]) + '</button>';
      });
    }
    html += '  </div>';

    // Word bank tiles
    html += '  <div class="flex flex-wrap gap-2 pt-1" dir="ltr">';
    item.tiles.forEach(function (tok, ti) {
      var used = uiState.pickedIndices.indexOf(ti) !== -1;
      html += '    <button type="button" class="pt-tile ' + (used ? 'is-used' : '') + '" data-pt-act="pick" data-ti="' + ti + '">' + esc(tok) + '</button>';
    });
    html += '  </div>';

    // Action buttons or feedback
    if (!uiState.feedback) {
      html += '  <div class="flex gap-2 pt-2">';
      html += '    <button type="button" class="lp-btn" data-pt-act="clear-picked" ' + (uiState.pickedIndices.length ? '' : 'disabled') + '>مسح</button>';
      html += '    <button type="button" class="lp-btn is-primary flex-1" data-pt-act="check" ' + (uiState.pickedIndices.length ? '' : 'disabled') + '>تحقق من الجملة</button>';
      html += '  </div>';
    } else {
      var fb = uiState.feedback;
      var fbCls = fb.kind === 'approved' ? 'is-approved' : fb.kind === 'review' ? 'is-review' : 'is-wrong';
      var fbTitle = fb.kind === 'approved'
        ? '✓ إجابة صحيحة ومعتمدة'
        : fb.kind === 'review'
          ? '◐ صياغة محتملة حُفظت للمراجعة (لم تُحتسب خطأ)'
          : '✕ تحتاج إلى تعديل';

      html += '  <div class="pt-feedback ' + fbCls + ' space-y-2">';
      html += '    <div class="flex items-center justify-between gap-2">';
      html += '      <p class="text-sm font-black">' + fbTitle + '</p>';
      html += '      <button type="button" class="lp-audio-btn" data-pt-act="speak" data-text="' + esc(fb.approved) + '" aria-label="استماع">🔊</button>';
      html += '    </div>';
      html += '    <p class="text-sm font-black ltr text-left" dir="ltr">' + esc(fb.approved) + '</p>';
      if (fb.alternatives && fb.alternatives.length) {
        html += '    <p class="text-[11.5px] ltr text-left" dir="ltr" style="color:var(--lp-muted)">صياغة بديلة مقبولة: ' + esc(fb.alternatives.join(' / ')) + '</p>';
      }
      html += '    <p class="text-xs leading-relaxed">' + esc(fb.explanation) + '</p>';
      html += '  </div>';
      html += '  <button type="button" class="lp-btn is-primary w-full" data-pt-act="next">' + (uiState.idx + 1 < test.items.length ? 'الجملة التالية ←' : 'عرض النتيجة النهائية') + '</button>';
    }

    html += '</div>';
    html += '</div>';
    stage.innerHTML = html;
  }

  function bindEvents(stage) {
    if (stage.__talqPatternsBound) return;
    stage.__talqPatternsBound = true;
    stage.addEventListener('click', function (ev) {
      var btn = ev.target.closest('[data-pt-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-pt-act');
      var store = loadStore();

      if (act === 'filter') {
        uiState.filter = btn.getAttribute('data-val') || 'الكل';
        render();
      } else if (act === 'toggle-queue') {
        uiState.showQueue = !uiState.showQueue;
        render();
      } else if (act === 'clear-queue') {
        store.reviewQueue = [];
        saveStore(store);
        render();
      } else if (act === 'open-lesson') {
        var lid = btn.getAttribute('data-lesson');
        if (lid && window.TalqLessonsV2 && typeof window.TalqLessonsV2.openLesson === 'function') {
          window.TalqLessonsV2.openLesson(lid);
        }
      } else if (act === 'start') {
        startTest(btn.getAttribute('data-id'));
      } else if (act === 'exit') {
        uiState.activeTestId = null;
        uiState.finished = false;
        uiState.feedback = null;
        render();
      } else if (act === 'pick' && !uiState.feedback) {
        var ti = Number(btn.getAttribute('data-ti'));
        if (!isNaN(ti) && uiState.pickedIndices.indexOf(ti) === -1) {
          uiState.pickedIndices.push(ti);
          render();
        }
      } else if (act === 'unpick' && !uiState.feedback) {
        var pos = Number(btn.getAttribute('data-pos'));
        if (!isNaN(pos)) {
          uiState.pickedIndices.splice(pos, 1);
          render();
        }
      } else if (act === 'clear-picked' && !uiState.feedback) {
        uiState.pickedIndices = [];
        render();
      } else if (act === 'speak') {
        speak(btn.getAttribute('data-text') || '');
      } else if (act === 'check' && !uiState.feedback) {
        var test = getTestById(uiState.activeTestId);
        if (!test) return;
        var item = test.items[uiState.idx];
        var userSentence = joinTiles(item.tiles, uiState.pickedIndices);
        var res = gradeAnswer(item, userSentence);
        uiState.results.push(res.kind);
        uiState.feedback = {
          kind: res.kind,
          userSentence: userSentence,
          approved: item.accepted[0],
          alternatives: item.accepted.slice(1),
          explanation: item.explainAr
        };
        if (res.kind === 'review') {
          store.reviewQueue.unshift({
            testId: test.id,
            itemId: item.id,
            ar: item.ar,
            user: userSentence,
            approved: item.accepted[0],
            ts: Date.now()
          });
          store.reviewQueue = store.reviewQueue.slice(0, 60);
          saveStore(store);
        }
        logPatternAttempt(item.id, res.kind !== 'wrong');
        if (res.kind === 'approved') speak(item.accepted[0]);
        render();
      } else if (act === 'next') {
        var t = getTestById(uiState.activeTestId);
        if (!t) return;
        if (uiState.idx + 1 < t.items.length) {
          uiState.idx++;
          uiState.pickedIndices = [];
          uiState.feedback = null;
          uiState.startedAt = Date.now();
        } else {
          uiState.finished = true;
          var ok = uiState.results.filter(function (r) { return r === 'approved' || r === 'review'; }).length;
          var pct = Math.round((ok / t.items.length) * 100);
          var prev = store.tests[t.id] || { bestPct: 0 };
          store.tests[t.id] = {
            done: true,
            bestPct: Math.max(prev.bestPct || 0, pct),
            lastPct: pct,
            ts: Date.now()
          };
          saveStore(store);
        }
        render();
      }
    });
  }

  function startTest(testId) {
    var test = getTestById(testId);
    if (!test) return;
    uiState.activeTestId = testId;
    uiState.idx = 0;
    uiState.pickedIndices = [];
    uiState.results = [];
    uiState.feedback = null;
    uiState.finished = false;
    uiState.startedAt = Date.now();
    render();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
  }

  function render() {
    var sub = document.getElementById('quiz-subcontrols');
    if (sub) sub.innerHTML = '';
    var stage = document.getElementById('quiz-stage');
    if (!stage) return;
    bindEvents(stage);
    var store = loadStore();
    var doneCnt = PATTERN_TESTS.filter(function (t) {
      return store.tests[t.id] && store.tests[t.id].done;
    }).length;
    if (typeof window.syncModHero === 'function') {
      window.syncModHero('sec2', Boolean(uiState.activeTestId), doneCnt + ' / ' + PATTERN_TESTS.length);
    }
    if (uiState.activeTestId) {
      var test = getTestById(uiState.activeTestId);
      if (test) {
        renderSession(stage, test, store);
        return;
      }
      uiState.activeTestId = null;
    }
    renderHub(stage, store);
  }

  window.TalqPatternsV2 = {
    TESTS: PATTERN_TESTS,
    render: render,
    startTest: startTest
  };
})();
