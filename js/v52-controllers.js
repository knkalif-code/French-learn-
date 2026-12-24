    (function () {
      // Delegated click listener so Daily Plan always opens even after dynamic re-renders
      document.addEventListener('click', (e) => {
        const dpTrigger = e.target.closest('#header-daily-box, #prog-today-card');
        if (dpTrigger && typeof openDailyPlanModal === 'function') {
          e.preventDefault();
          openDailyPlanModal();
        }
      });

      document.addEventListener('DOMContentLoaded', () => {
        const bubbleBtn = document.getElementById('test-bubble-btn');
        if (bubbleBtn) {
          bubbleBtn.onclick = () => {
            if (!window.AndroidBridge) {
              if (typeof window.dftToast === 'function') {
                window.dftToast('النافذة العائمة تعمل داخل تطبيق الأندرويد (APK).', 'info');
              }
              return;
            }
            if (typeof window.AndroidBridge.hasOverlayPermission === 'function' && !window.AndroidBridge.hasOverlayPermission()) {
              if (typeof window.dftToast === 'function') window.dftToast('يرجى تفعيل إذن الظهور فوق التطبيقات أولاً.', 'info');
              if (typeof window.AndroidBridge.requestOverlayPermission === 'function') window.AndroidBridge.requestOverlayPermission();
              return;
            }
            let sample = [];
            try {
              if (typeof buildBalancedDailyWords === 'function') {
                const plan = buildBalancedDailyWords();
                if (plan && Array.isArray(plan.words) && plan.words.length) {
                  sample = plan.words.slice(0, 2).map((w) => ({
                    id: w.id,
                    fr: w.fr || '',
                    ipa: w.ipa || '',
                    ar: w.ar || '',
                    en: w.en || '',
                    examples: Array.isArray(w.examples) ? w.examples.slice(0, 3) : []
                  }));
                }
              }
            } catch (_) {}
            if (!sample.length) {
              sample = [
                {
                  id: 'test_1',
                  fr: 'Bonjour',
                  ipa: '/bɔ̃ʒuʁ/',
                  ar: 'مرحباً / صباح الخير',
                  en: 'Hello / Good morning',
                  examples: [
                    { fr: 'Bonjour, comment allez-vous ?', en: 'Hello, how are you?', ar: 'مرحباً، كيف حالك؟' },
                    { fr: 'Bonjour tout le monde !', en: 'Hello everyone!', ar: 'مرحباً بالجميع!' },
                    { fr: 'Je dis bonjour à mes voisins.', en: 'I say hello to my neighbors.', ar: 'أقول مرحباً لجيراني.' }
                  ]
                },
                {
                  id: 'test_2',
                  fr: 'Merci',
                  ipa: '/mɛʁsi/',
                  ar: 'شكراً',
                  en: 'Thank you',
                  examples: [
                    { fr: 'Merci pour votre aide.', en: 'Thank you for your help.', ar: 'شكراً لمساعدتك.' },
                    { fr: 'Merci beaucoup !', en: 'Thank you very much!', ar: 'شكراً جزيلاً!' },
                    { fr: 'Elle a dit merci.', en: 'She said thank you.', ar: 'قالت شكراً.' }
                  ]
                }
              ];
            }
            if (typeof window.AndroidBridge.testBubble === 'function') {
              window.AndroidBridge.testBubble(JSON.stringify(sample));
            } else if (typeof window.AndroidBridge.openTestPopup === 'function') {
              window.AndroidBridge.openTestPopup(sample[0].id);
            }
          };
        }
      });
    })();
