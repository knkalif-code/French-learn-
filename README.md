# طَلْق (Talq) — إتقان الفرنسية الثلاثية

تطبيق ويب تقدمي (PWA) لتعلّم اللغة الفرنسية للناطقين بالعربية مع دعم الترجمة الإنجليزية (فرنسية / إنجليزية / عربية)، ويعمل بدون إنترنت عبر Service Worker.

## المحتوى
- `data.js`: قاعدة بيانات تضم **2000 كلمة** مع أمثلتها الثلاثية.
- `packs.js`: حزم القراءة والاستماع (`R`: 53، `A`: 52، `P`: 16، `DOM`: 2).
- `audio/`: تسجيلات صوتية عصبية مولّدة عبر `edge-tts`:
  - فرنسية بصوت ذكوري (`fr-FR-RemyMultilingualNeural`) في `audio/` و`audio/slow/`.
  - فرنسية بصوت أنثوي (`fr-FR-VivienneMultilingualNeural`) في `audio/f/` و`audio/f/slow/`.
  - ترجمة صوتية عربية (`audio/ar/`, `audio/ex_ar/`) وإنجليزية (`audio/en/`, `audio/ex_en/`) وروابط صوتية (`audio/conn/`).
  - ملفات `.timings.json` لمزامنة تظليل الكلمات في مقاطع القراءة والاستماع.
- `js/`: وحدات التطبيق (`lessons-v2.js`, `patterns-v2.js`, `writing-v2.js`, `activity-log.js`, `v45-popup.js`, `v48-auth-modal.js`, `v51-app-fixes.js`, `v52-controllers.js`, `v72-master.js`).
- `styles/`: ملفات التنسيق (`part-01.css` حتى `part-10.css`, `writing-v2.css`, `lessons-patterns.css`).
- `assets/`: الصور والشعارات المستخدمة في التطبيق.
- `sw.js`: Service Worker للتخزين المؤقت للعمل دون اتصال (الإصدار الحالي: `dft2000-v81-lessons-patterns`).

## الأتمتة (GitHub Actions)
- [`.github/workflows/generate-audio.yml`](.github/workflows/generate-audio.yml): توليد الملفات الصوتية وملفات التوقيت `.timings.json` عند الطلب عبر `workflow_dispatch`.
  - يدعم أوضاع `speed_set`: `both`, `slow_only`, `normal_only`, `pk_only` (المقاطع والتوقيتات فقط بالسرعتين)، و`trilingual_ar_en`.

## التشغيل والنشر
- يُنشر التطبيق مباشرة عبر **GitHub Pages** من فرع `main`.
- تطبيق أندرويد (WebView + جسر أصلي للإشعارات والبطاقات العائمة) في مستودع [`knkalif-code/App`](https://github.com/knkalif-code/App).

## ملاحظة تاريخية
ملف [`README-REDESIGN.md`](README-REDESIGN.md) محفوظ كمرجع تاريخي لإعادة التصميم (v16).