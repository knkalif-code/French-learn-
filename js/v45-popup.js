    (function(){
      let _popWord = null;
      let _meaningVisible = false;

      function getUnmasteredTodayBatch() {
        try {
          const bFn = window.buildBalancedDailyWords || (typeof buildBalancedDailyWords === 'function' ? buildBalancedDailyWords : null);
          const wIdx = window.WORD_INDEX || (typeof WORD_INDEX !== 'undefined' ? WORD_INDEX : null);
          let src = bFn ? ((bFn() || {}).words || []) : [];
          if (!src.length && wIdx) {
            for (const w of wIdx.values()) {
              if (w) {
                src.push(w);
                if (src.length >= 20) break;
              }
            }
          }
          const goal = (typeof window.getDailyGoalCount === 'function') ? window.getDailyGoalCount() : 20;
          const done = (typeof window.getTodayMasteredCount === 'function') ? window.getTodayMasteredCount() : 0;
          const remaining = Math.max(0, goal - done);
          if (remaining <= 0) return [];
          return src.slice(0, remaining).map((w) => ({
            id: w.id,
            fr: w.fr || '',
                audio: w.audio || '',
            ipa: w.ipa || '',
            ar: w.ar || '',
            en: w.en || '',
            examples: Array.isArray(w.examples) ? w.examples.slice(0, 3) : []
          }));
        } catch (e) { return []; }
      }
      function todayIsoLocal() {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return y + '-' + m + '-' + day;
      }
      window.syncDailyWordsToAndroid = function() {
        try {
          const today = todayIsoLocal();
          const lastDay = localStorage.getItem('talq_queue_day_v1') || '';
          const rolledOver = lastDay !== today;
          if (rolledOver) {
            localStorage.setItem('talq_queue_day_v1', today);
          }
          const batch = getUnmasteredTodayBatch();
          if (window.AndroidBridge && typeof window.AndroidBridge.saveDailyWords === 'function' && Array.isArray(batch)) {
            if (rolledOver) {
              window.AndroidBridge.saveDailyWords('[]');
            }
            window.AndroidBridge.saveDailyWords(JSON.stringify(batch));
          }
          if (window.AndroidBridge && typeof window.AndroidBridge.syncDailyProgress === 'function') {
            const done = (typeof window.getTodayMasteredCount === 'function') ? window.getTodayMasteredCount() : 0;
            const goal = (typeof window.getDailyGoalCount === 'function') ? window.getDailyGoalCount() : 20;
            window.AndroidBridge.syncDailyProgress(done, goal);
          }
          if (typeof window.refreshSchedStatus === 'function') {
            setTimeout(window.refreshSchedStatus, 180);
          }
        } catch (e) {}
      };
      window.v45MinimizePopup = function() {
        try {
          if (window.AndroidBridge && typeof window.AndroidBridge.minimizeBubble === 'function') {
            window.AndroidBridge.minimizeBubble();
          } else {
            window.v45ClosePopup();
          }
        } catch (e) {}
      };
      window.v45ClosePopup = function() {
        try {
          if (window.AndroidBridge && typeof window.AndroidBridge.closePopup === 'function') {
            window.AndroidBridge.closePopup();
          } else {
            document.documentElement.classList.remove('popup-mode');
          }
        } catch (e) {}
      };
      window.v45ToggleMeaning = function() {
        _meaningVisible = !_meaningVisible;
        const wrap = document.getElementById('vp-ar-wrap');
        const btn = document.getElementById('vp-reveal-btn');
        if (wrap) wrap.style.display = _meaningVisible ? 'block' : 'none';
        if (_meaningVisible && _popWord && window.TalqLog && window.TalqLog.recordReveal) window.TalqLog.recordReveal('word', _popWord.id, 'bubble');
        if (btn) btn.textContent = _meaningVisible ? '🙈 إخفاء المعنى' : '👁️ إظهار المعنى';
      };
      window.v45SpeakPopup = function() {
        if (_popWord && typeof speakText === 'function') {
          speakText(_popWord.fr, 'fr-FR', 0.9);
        }
      };
      window.v45CheckSpeechPopup = function() {
        const stEl = document.getElementById('vp-speech-status');
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          if (stEl) {
            stEl.style.display = 'block';
            stEl.style.background = '#27272a';
            stEl.style.color = '#fca5a5';
            stEl.textContent = 'التعرف الصوتي غير مدعوم على هذا الجهاز.';
          }
          return;
        }
        if (stEl) {
          stEl.style.display = 'block';
          stEl.style.background = '#1e1b4b';
          stEl.style.color = '#c7d2fe';
          stEl.textContent = '🎙️ استمع الآن... انطق الكلمة بالفرنسية';
        }
        try {
          const rec = new SR();
          rec.lang = 'fr-FR';
          rec.interimResults = false;
          rec.maxAlternatives = 3;
          rec.onresult = (ev) => {
            const target = (_popWord?.fr || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, '').trim();
            let matched = false;
            let heard = '';
            for (let i = 0; i < ev.results[0].length; i++) {
              const t = ev.results[0][i].transcript.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, '').trim();
              if (!heard) heard = ev.results[0][i].transcript;
              if (t && target && (t === target || t.includes(target) || target.includes(t))) {
                matched = true;
                break;
              }
            }
            if (stEl) {
              stEl.style.display = 'block';
              if (matched) {
                stEl.style.background = '#064e3b';
                stEl.style.color = '#6ee7b7';
                stEl.textContent = '✅ نطق ممتاز: ' + heard;
                if (window.TalqLog && _popWord && window.TalqLog.recordAttempt) window.TalqLog.recordAttempt({ kind: 'word', id: _popWord.id, surface: 'bubble_speech', ok: true });
              } else {
                stEl.style.background = '#450a0a';
                stEl.style.color = '#fca5a5';
                stEl.textContent = '❌ سمعت "' + (heard || '...') + '" — حاول مجدداً';
                if (window.TalqLog && _popWord && window.TalqLog.recordAttempt) window.TalqLog.recordAttempt({ kind: 'word', id: _popWord.id, surface: 'bubble_speech', ok: false, errorType: 'pronunciation' });
              }
            }
          };
          rec.onerror = () => {
            if (stEl) {
              stEl.style.display = 'block';
              stEl.style.background = '#450a0a';
              stEl.style.color = '#fca5a5';
              stEl.textContent = 'تعذر التقاط الصوت، تأكد من إذن الميكروفون.';
            }
          };
          rec.start();
        } catch (e) {}
      };
      window.v45StartRitualPopup = function() {
        if (_popWord && typeof startWordRitual === 'function') {
          document.documentElement.classList.remove('popup-mode');
          startWordRitual(_popWord.id);
        }
      };
      window.v45LoadPopupWord = function(w, count) {
        if (!w) return;
        _popWord = w;
        _meaningVisible = false;
        const wrap = document.getElementById('vp-ar-wrap');
        const btn = document.getElementById('vp-reveal-btn');
        const stEl = document.getElementById('vp-speech-status');
        if (wrap) wrap.style.display = 'none';
        if (btn) btn.textContent = '👁️ إظهار المعنى';
        if (stEl) stEl.style.display = 'none';
        document.getElementById('vp-fr').textContent = w.fr || '';
        document.getElementById('vp-ipa').textContent = w.ipa || '';
        document.getElementById('vp-ar').textContent = w.ar || '';
        const enEl = document.getElementById('vp-en');
        if (enEl) enEl.textContent = w.en || '';
        const cTxt = (typeof count === 'number' && count > 0) ? ('المتراكم: ' + count) : 'كلمة اليوم';
        document.getElementById('vp-progress').textContent = cTxt;
        if (window.TalqLog && typeof window.TalqLog.recordExposure === 'function') {
          window.TalqLog.recordExposure('word', w.id, 'bubble', 1);
        }
      };
      window.v45MasterPopup = function() {
        if (_popWord && typeof toggleMasterWord === 'function') {
          if (!state.masteredMap || !state.masteredMap[_popWord.id]) {
            toggleMasterWord(_popWord.id);
          }
          window.syncDailyWordsToAndroid();
        }
        if (window.AndroidBridge && typeof window.AndroidBridge.completeCurrentQueuedWord === 'function') {
          window.AndroidBridge.completeCurrentQueuedWord();
        } else {
          window.v45ClosePopup();
        }
      };
      function initPopupIfRequested() {
        const params = new URLSearchParams(window.location.search);
        if (params.get('popup') !== 'word') {
          setTimeout(window.syncDailyWordsToAndroid, 1200);
          return;
        }
        document.documentElement.classList.add('popup-mode');
        const wid = params.get('id');
        const cnt = parseInt(params.get('count') || '0', 10);
        let w = (wid && typeof getWordById === 'function') ? getWordById(wid) : null;
        if (!w) {
          const list = getUnmasteredTodayBatch();
          if (list.length) w = list[0];
        }
        if (w) window.v45LoadPopupWord(w, cnt);
      }
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(initPopupIfRequested, 120));
      } else {
        setTimeout(initPopupIfRequested, 120);
      }
    })();
  
