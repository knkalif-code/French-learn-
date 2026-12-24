    (function () {
      let authMode = 'signin';
      function syncAuthModalMode() {
        const title = document.getElementById('auth-modal-title');
        const btn = document.getElementById('auth-submit-btn');
        const prompt = document.getElementById('auth-mode-prompt');
        const toggle = document.getElementById('auth-mode-toggle');
        const forgot = document.getElementById('auth-forgot-btn');
        if (authMode === 'signup') {
          if (title) title.textContent = 'إنشاء حساب';
          if (btn) btn.textContent = 'إنشاء حساب';
          if (prompt) prompt.textContent = 'لديك حساب بالفعل؟';
          if (toggle) toggle.textContent = 'تسجيل الدخول';
          if (forgot) forgot.classList.add('hidden');
        } else {
          if (title) title.textContent = 'تسجيل الدخول';
          if (btn) btn.textContent = 'تسجيل الدخول';
          if (prompt) prompt.textContent = 'ليس لديك حساب؟';
          if (toggle) toggle.textContent = 'أنشئ حساباً';
          if (forgot) forgot.classList.remove('hidden');
        }
      }
      window.openAuthModal = function (mode) {
        authMode = mode === 'signup' ? 'signup' : 'signin';
        syncAuthModalMode();
        const m = document.getElementById('auth-modal');
        if (m) m.classList.remove('hidden');
      };
      window.closeAuthModal = function () {
        const m = document.getElementById('auth-modal');
        if (m) m.classList.add('hidden');
      };
      document.addEventListener('DOMContentLoaded', () => {
        const closeBtn = document.getElementById('close-auth-modal-btn');
        if (closeBtn) closeBtn.onclick = window.closeAuthModal;
        const modal = document.getElementById('auth-modal');
        if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) window.closeAuthModal(); });
        const toggleBtn = document.getElementById('auth-mode-toggle');
        if (toggleBtn) toggleBtn.onclick = () => { authMode = authMode === 'signin' ? 'signup' : 'signin'; syncAuthModalMode(); };
        const eyeBtn = document.getElementById('auth-eye-btn');
        const passIn = document.getElementById('auth-pass-input');
        if (eyeBtn && passIn) {
          eyeBtn.onclick = () => {
            passIn.type = passIn.type === 'password' ? 'text' : 'password';
          };
        }
        const googleBtn = document.getElementById('auth-google-btn');
        if (googleBtn) googleBtn.onclick = () => { if (typeof window.dftSignIn === 'function') window.dftSignIn(); };
        const forgotBtn = document.getElementById('auth-forgot-btn');
        if (forgotBtn) {
          forgotBtn.onclick = () => {
            const email = (document.getElementById('auth-email-input')?.value || '').trim();
            if (typeof window.dftEmailReset === 'function') window.dftEmailReset(email);
          };
        }
        const submitBtn = document.getElementById('auth-submit-btn');
        if (submitBtn) {
          submitBtn.onclick = () => {
            const email = (document.getElementById('auth-email-input')?.value || '').trim();
            const pass = document.getElementById('auth-pass-input')?.value || '';
            if (authMode === 'signup') {
              if (typeof window.dftEmailSignUp === 'function') window.dftEmailSignUp(email, pass);
            } else {
              if (typeof window.dftEmailSignIn === 'function') window.dftEmailSignIn(email, pass);
            }
          };
        }
      });
      const prevSetAuth = window.dftSetAuthUi;
      window.dftSetAuthUi = function (u) {
        if (typeof prevSetAuth === 'function') prevSetAuth(u);
        if (u && typeof window.closeAuthModal === 'function') window.closeAuthModal();
      };
    })();
