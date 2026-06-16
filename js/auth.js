/* ============================================================
   Authentication - Store Manager Pro
   ============================================================ */

const AUTH_KEY = 'storeManagerAuth';

function getCredentials() {
  const saved = localStorage.getItem(AUTH_KEY);
  if (saved) {
    try { return JSON.parse(saved); }
    catch { return null; }
  }
  return null;
}

function saveCredentials(user, pass) {
  localStorage.setItem(AUTH_KEY, JSON.stringify({ user, pass }));
}

function clearCredentials() {
  localStorage.removeItem(AUTH_KEY);
}

function checkAuth() {
  const creds = getCredentials();
  if (creds && creds.user === 'admin' && creds.pass === 'admin123') {
    return true;
  }
  return false;
}

function doLogin(user, pass) {
  if (user === 'admin' && pass === 'admin123') {
    saveCredentials(user, pass);
    return true;
  }
  return false;
}

// DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const loginScreen = document.getElementById('loginScreen');
  const appEl = document.getElementById('app');
  const loginForm = document.getElementById('loginForm');
  const loginBtn = document.getElementById('loginBtn');
  const loginError = document.getElementById('loginError');
  const passToggle = document.getElementById('passToggle');
  const passInput = document.getElementById('loginPass');

  // Auto-login if remembered
  if (checkAuth()) {
    loginScreen.classList.add('hidden');
    appEl.style.display = 'flex';
    return;
  }

  loginScreen.classList.remove('hidden');
  appEl.style.display = 'none';

  // Password visibility toggle
  passToggle.addEventListener('click', () => {
    const type = passInput.type === 'password' ? 'text' : 'password';
    passInput.type = type;
    passToggle.querySelector('i').className = type === 'password' ? 'fas fa-eye' : 'fas fa-eye-slash';
  });

  // Login form submit
  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    loginError.classList.remove('show');

    const user = document.getElementById('loginUser').value.trim();
    const pass = document.getElementById('loginPass').value.trim();

    if (!user || !pass) {
      loginError.querySelector('span').textContent = 'يرجى إدخال اسم المستخدم وكلمة المرور';
      loginError.classList.add('show');
      return;
    }

    loginBtn.classList.add('loading');

    setTimeout(() => {
      loginBtn.classList.remove('loading');

      if (doLogin(user, pass)) {
        loginScreen.classList.add('hidden');
        appEl.style.display = 'flex';
        document.dispatchEvent(new Event('app-ready'));
        showToast('مرحباً بك في مدير المحلات', 'success');
      } else {
        loginError.querySelector('span').textContent = 'اسم المستخدم أو كلمة المرور غير صحيحة';
        loginError.classList.add('show');
      }
    }, 800);
  });

  // Enter key support
  passInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loginForm.dispatchEvent(new Event('submit'));
  });
});
