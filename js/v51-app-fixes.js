    (function () {
      function updateVisibilityAndWindow() {
        // Hide install-app-btn inside Android APK or installed standalone PWA
        const installBtn = document.getElementById('install-app-btn');
        if (installBtn) {
          const isStandalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
          const inApk = !!window.AndroidBridge;
          installBtn.classList.toggle('hidden', inApk || isStandalone);
        }
        // Refresh account card on resume so overlay permission button disappears immediately once granted
        if (typeof renderAccountCard === 'function') renderAccountCard();
        if (typeof refreshSchedStatus === 'function') refreshSchedStatus();
      }

      window.refreshSchedStatus = refreshSchedStatus;
      function refreshSchedStatus() {
        const stEl = document.getElementById('bubble-sched-status');
        const batBtn = document.getElementById('battery-unrestricted-btn');
        if (!window.AndroidBridge) {
          if (stEl) stEl.textContent = 'تعمل الجدولة التلقائية داخل تطبيق الأندرويد';
          if (batBtn) batBtn.classList.add('hidden');
          return;
        }
        if (stEl && typeof window.AndroidBridge.getNextBubbleInfo === 'function') {
          try { stEl.textContent = window.AndroidBridge.getNextBubbleInfo(); } catch (_) {}
        }
        const dbgEl = document.getElementById('bubble-alarm-debug');
        if (dbgEl && typeof window.AndroidBridge.getLastAlarmDebug === 'function') {
          try { dbgEl.textContent = window.AndroidBridge.getLastAlarmDebug(); } catch (_) {}
        }
        if (batBtn && typeof window.AndroidBridge.isBatteryUnrestricted === 'function') {
          try {
            const ok = window.AndroidBridge.isBatteryUnrestricted();
            batBtn.classList.toggle('hidden', !!ok);
            batBtn.onclick = () => {
              if (typeof window.AndroidBridge.requestBatteryUnrestricted === 'function') {
                window.AndroidBridge.requestBatteryUnrestricted();
              }
            };
          } catch (_) {}
        }
        const exBtn = document.getElementById('exact-alarm-btn');
        if (exBtn && typeof window.AndroidBridge.hasExactAlarmPermission === 'function') {
          try {
            const exOk = window.AndroidBridge.hasExactAlarmPermission();
            exBtn.classList.toggle('hidden', !!exOk);
            exBtn.onclick = () => {
              if (typeof window.AndroidBridge.requestExactAlarmPermission === 'function') {
                window.AndroidBridge.requestExactAlarmPermission();
              }
            };
          } catch (_) {}
        }
      }
      (function wireBubbleNextTimeControls() {
        const ivSel = document.getElementById('sched-custom-interval');
        const tIn = document.getElementById('sched-next-time');
        const tBtn = document.getElementById('sched-set-time-btn');
        if (ivSel) {
          try {
            const savedIv = localStorage.getItem('talq_custom_interval_min') || '0';
            if (window.AndroidBridge && typeof window.AndroidBridge.getCustomIntervalMinutes === 'function') {
              ivSel.value = String(window.AndroidBridge.getCustomIntervalMinutes());
            } else {
              ivSel.value = savedIv;
            }
          } catch (_) {}
          ivSel.addEventListener('change', () => {
            const mins = Math.max(0, parseInt(ivSel.value, 10) || 0);
            try { localStorage.setItem('talq_custom_interval_min', String(mins)); } catch (_) {}
            if (window.AndroidBridge && typeof window.AndroidBridge.setCustomIntervalMinutes === 'function') {
              try { window.AndroidBridge.setCustomIntervalMinutes(mins); } catch (_) {}
              setTimeout(refreshSchedStatus, 180);
            }
            window.dftToast && window.dftToast(mins > 0 ? ('تم ضبط الفاصل: كل ' + mins + ' دقيقة') : 'تم تفعيل الفاصل التلقائي الذكي', 'success');
          });
        }
        if (tBtn && tIn) {
          tBtn.addEventListener('click', () => {
            const raw = String(tIn.value || '').trim();
            const m = raw.match(/^(\d{1,2}):(\d{2})$/);
            if (!m) { window.dftToast && window.dftToast('اختر ساعة ودقيقة أولاً', 'info'); return; }
            const hh = Math.min(23, Math.max(0, parseInt(m[1], 10)));
            const mm = Math.min(59, Math.max(0, parseInt(m[2], 10)));
            if (typeof window.syncDailyWordsToAndroid === 'function') window.syncDailyWordsToAndroid();
            if (window.AndroidBridge && typeof window.AndroidBridge.setNextBubbleExactTime === 'function') {
              try { window.AndroidBridge.setNextBubbleExactTime(hh, mm); } catch (_) {}
              setTimeout(refreshSchedStatus, 180);
              window.dftToast && window.dftToast('تم جدولة الكلمة التالية عند ' + raw, 'success');
            } else {
              window.dftToast && window.dftToast('ميزة الجدولة الدقيقة تعمل داخل تطبيق أندرويد', 'info');
            }
          });
        }
        document.querySelectorAll('[data-bubble-delay]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const mins = Math.max(1, parseInt(btn.getAttribute('data-bubble-delay'), 10) || 15);
            if (typeof window.syncDailyWordsToAndroid === 'function') window.syncDailyWordsToAndroid();
            if (window.AndroidBridge && typeof window.AndroidBridge.setNextBubbleDelayMinutes === 'function') {
              try { window.AndroidBridge.setNextBubbleDelayMinutes(mins); } catch (_) {}
              setTimeout(refreshSchedStatus, 180);
              window.dftToast && window.dftToast('ستظهر الكلمة التالية بعد ' + mins + ' دقيقة', 'success');
            } else {
              window.dftToast && window.dftToast('ميزة الجدولة الدقيقة تعمل داخل تطبيق أندرويد', 'info');
            }
          });
        });
      })();

      function initNotifWindowInputs() {
        const sIn = document.getElementById('notif-start-hour');
        const eIn = document.getElementById('notif-end-hour');
        const gIn = document.getElementById('notif-daily-goal');
        const mIn = document.getElementById('sched-morning');
        const aIn = document.getElementById('sched-afternoon');
        const vIn = document.getElementById('sched-evening');
        if (!sIn || !eIn) return;

        let saved = {};
        try { saved = JSON.parse(localStorage.getItem('talq_schedule_cfg') || '{}') || {}; } catch (_) {}
        sIn.value = saved.startTime || localStorage.getItem('talq_notif_start') || '09:00';
        eIn.value = saved.endTime || localStorage.getItem('talq_notif_end') || '22:00';
        if (gIn) gIn.value = saved.dailyGoal || 20;
        if (mIn) mIn.value = saved.morning || 'balanced';
        if (aIn) aIn.value = saved.afternoon || 'balanced';
        if (vIn) vIn.value = saved.evening || 'light';

        function pushWindow() {
          const sv = sIn.value || '09:00';
          const ev = eIn.value || '22:00';
          const sh = parseInt(sv.split(':')[0], 10);
          const eh = parseInt(ev.split(':')[0], 10);
          const cfg = {
            startTime: sv,
            endTime: ev,
            startHour: isNaN(sh) ? 9 : sh,
            endHour: isNaN(eh) ? 22 : eh,
            dailyGoal: Math.max(1, Math.min(50, parseInt(gIn ? gIn.value : '20', 10) || 20)),
            morning: mIn ? mIn.value : 'balanced',
            afternoon: aIn ? aIn.value : 'balanced',
            evening: vIn ? vIn.value : 'light',
            hourlyModes: window._talqHourlyModes || {}
          };
          localStorage.setItem('talq_notif_start', sv);
          localStorage.setItem('talq_notif_end', ev);
          localStorage.setItem('talq_schedule_cfg', JSON.stringify(cfg));
          if (window.AndroidBridge) {
            if (typeof window.AndroidBridge.saveScheduleConfig === 'function') {
              window.AndroidBridge.saveScheduleConfig(JSON.stringify(cfg));
            } else if (typeof window.AndroidBridge.setNotifWindow === 'function') {
              window.AndroidBridge.setNotifWindow(cfg.startHour, cfg.endHour);
            }
          }
          setTimeout(refreshSchedStatus, 250);
        }
        window._talqHourlyModes = (saved && saved.hourlyModes && typeof saved.hourlyModes === 'object') ? saved.hourlyModes : {};
        const hGrid = document.getElementById('sched-hours-grid');
        const hClear = document.getElementById('sched-clear-hours');
        const cycle = ['balanced', 'intense', 'light', 'off'];
        const modeLabel = { off: '×', light: 'خ', balanced: 'م', intense: '🔥' };
        const modeCls = {
          off: 'opacity-40 border-slate-300 dark:border-zinc-700',
          light: 'border-slate-400 dark:border-zinc-500',
          balanced: 'border-slate-600 dark:border-zinc-300',
          intense: 'border-slate-900 dark:border-white ring-1 ring-slate-900/40 dark:ring-white/50 font-black'
        };
        function getFallbackMode(hr) {
          if (hr >= 6 && hr < 12) return mIn ? mIn.value : 'balanced';
          if (hr >= 12 && hr < 18) return aIn ? aIn.value : 'balanced';
          if (hr >= 18 && hr <= 23) return vIn ? vIn.value : 'light';
          return 'off';
        }
        function renderHoursGrid() {
          if (!hGrid) return;
          const html = [];
          for (let hr = 6; hr <= 23; hr++) {
            const explicit = window._talqHourlyModes[String(hr)];
            const md = explicit || getFallbackMode(hr);
            const lbl = String(hr).padStart(2, '0');
            html.push(`<button type="button" data-hr="${hr}" class="tq-chip-btn py-1.5 rounded-lg border text-[10px] font-bold ltr cursor-pointer transition ${modeCls[md] || ''}">${lbl} ${modeLabel[md] || ''}</button>`);
          }
          hGrid.innerHTML = html.join('');
          hGrid.querySelectorAll('button[data-hr]').forEach((btn) => {
            btn.onclick = () => {
              const k = String(btn.dataset.hr);
              const cur = window._talqHourlyModes[k] || getFallbackMode(parseInt(k, 10));
              const next = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
              window._talqHourlyModes[k] = next;
              renderHoursGrid();
              pushWindow();
            };
          });
        }
        if (hClear) {
          hClear.onclick = () => {
            window._talqHourlyModes = {};
            renderHoursGrid();
            pushWindow();
          };
        }
        [sIn, eIn, gIn, mIn, aIn, vIn].forEach((el) => { if (el) el.addEventListener('change', () => { renderHoursGrid(); pushWindow(); }); });
        renderHoursGrid();
        if (window.AndroidBridge) { setTimeout(refreshSchedStatus, 250); }
      }

      // Allow Android FloatingCardService to mark any queued word mastered cleanly
      window.v45MasterPopupById = function (wid) {
        if (!wid) return;
        if (typeof toggleMasterWord === 'function' && typeof state !== 'undefined') {
          if (!state.masteredMap || !state.masteredMap[wid]) {
            toggleMasterWord(wid);
          }
          if (typeof window.syncDailyWordsToAndroid === 'function') {
            window.syncDailyWordsToAndroid();
          }
        }
      };

      document.addEventListener('DOMContentLoaded', () => {
        updateVisibilityAndWindow();
        initNotifWindowInputs();
      });
      window.addEventListener('focus', updateVisibilityAndWindow);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) updateVisibilityAndWindow();
      });
    })();
