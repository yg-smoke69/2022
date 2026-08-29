'use strict';

function renderCustomLoginPage({ redirectUri = 'fbconnect://success', initialKey = '' } = {}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Free Fire — Server Access Portal</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&family=Outfit:wght@500;600;700;800;900&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/remixicon@3.5.0/fonts/remixicon.css" rel="stylesheet">
  <style>
    :root {
      --bg: #070A10;
      --surface: rgba(18, 25, 42, 0.85);
      --border: rgba(255, 255, 255, 0.1);
      --accent-cyan: #00F0FF;
      --accent-gold: #FFB800;
      --accent-crimson: #FF3366;
      --accent-emerald: #00FF9D;
      --text: #F0F4F8;
      --text-muted: #8E9BAE;
      --font-head: 'Outfit', sans-serif;
      --font-body: 'Inter', sans-serif;
      --font-mono: 'JetBrains Mono', monospace;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: var(--font-body);
      background: var(--bg);
      color: var(--text);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      background-image:
        radial-gradient(circle at 10% 10%, rgba(0, 240, 255, 0.08) 0%, transparent 40%),
        radial-gradient(circle at 90% 90%, rgba(255, 184, 0, 0.06) 0%, transparent 40%),
        linear-gradient(180deg, #090E17 0%, var(--bg) 100%);
    }
    .auth-box {
      width: 100%;
      max-width: 440px;
      background: var(--surface);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid var(--border);
      border-radius: 20px;
      box-shadow: 0 16px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1);
      overflow: hidden;
      animation: fadeIn 0.3s ease;
    }
    .auth-header {
      padding: 1.75rem 1.5rem 1rem 1.5rem;
      text-align: center;
      border-bottom: 1px solid var(--border);
      background: linear-gradient(180deg, rgba(255,255,255,0.02) 0%, transparent 100%);
    }
    .logo-icon {
      font-size: 2.75rem;
      color: var(--accent-gold);
      text-shadow: 0 0 24px rgba(255, 184, 0, 0.7);
      margin-bottom: 0.25rem;
      display: inline-block;
    }
    .auth-title {
      font-family: var(--font-head);
      font-size: 1.45rem;
      font-weight: 800;
      letter-spacing: 0.04em;
      background: linear-gradient(135deg, #FFF 40%, var(--accent-gold) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .auth-subtitle {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-top: 0.2rem;
    }
    .tab-bar {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      background: rgba(0, 0, 0, 0.3);
      padding: 4px;
      margin: 1rem 1.25rem 0.5rem 1.25rem;
      border-radius: 12px;
      border: 1px solid var(--border);
    }
    .tab-btn {
      background: transparent;
      border: none;
      color: var(--text-muted);
      font-family: var(--font-head);
      font-weight: 600;
      font-size: 0.8rem;
      padding: 0.6rem 0.4rem;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
    }
    .tab-btn.active {
      background: rgba(0, 240, 255, 0.15);
      color: var(--accent-cyan);
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    }
    .tab-content {
      padding: 1.25rem 1.5rem 1.75rem 1.5rem;
    }
    .form-pane {
      display: none;
      flex-direction: column;
      gap: 1rem;
    }
    .form-pane.active {
      display: flex;
      animation: fadeIn 0.2s ease;
    }
    .field-group {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    .field-group label {
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--text-muted);
      display: flex;
      align-items: center;
      gap: 0.35rem;
    }
    .field-group input {
      background: rgba(0, 0, 0, 0.4);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 0.75rem 1rem;
      color: #FFF;
      font-family: var(--font-body);
      font-size: 0.9rem;
      outline: none;
      transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }
    .field-group input:focus {
      border-color: var(--accent-cyan);
      box-shadow: 0 0 12px rgba(0, 240, 255, 0.25);
    }
    .key-input {
      font-family: var(--font-mono) !important;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .btn {
      width: 100%;
      padding: 0.8rem 1.25rem;
      border-radius: 10px;
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 0.95rem;
      cursor: pointer;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: all 0.2s ease;
      margin-top: 0.5rem;
    }
    .btn-primary {
      background: linear-gradient(135deg, var(--accent-cyan) 0%, #0099FF 100%);
      color: #000;
      box-shadow: 0 4px 16px rgba(0, 240, 255, 0.3);
    }
    .btn-primary:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 22px rgba(0, 240, 255, 0.45);
    }
    .btn-gold {
      background: linear-gradient(135deg, var(--accent-gold) 0%, #FF8800 100%);
      color: #000;
      box-shadow: 0 4px 16px rgba(255, 184, 0, 0.3);
    }
    .btn-gold:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 22px rgba(255, 184, 0, 0.45);
    }
    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none !important;
    }
    .alert-box {
      padding: 0.75rem 1rem;
      border-radius: 10px;
      font-size: 0.8rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
    }
    .alert-error {
      background: rgba(255, 51, 102, 0.15);
      border: 1px solid var(--accent-crimson);
      color: #FFA3B5;
    }
    .alert-success {
      background: rgba(0, 255, 157, 0.15);
      border: 1px solid var(--accent-emerald);
      color: #A3FFD5;
    }
    .alert-warning {
      background: rgba(255, 184, 0, 0.15);
      border: 1px solid var(--accent-gold);
      color: #FFE28A;
    }
    .key-promo-box {
      margin-top: 1rem;
      padding: 0.85rem;
      background: rgba(0, 0, 0, 0.25);
      border: 1px dashed var(--border);
      border-radius: 10px;
      text-align: center;
      font-size: 0.78rem;
      color: var(--text-muted);
    }
    .key-promo-box a {
      color: var(--accent-gold);
      text-decoration: none;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      margin-top: 0.25rem;
    }
    .key-promo-box a:hover {
      text-decoration: underline;
    }
    .hidden { display: none !important; }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
  </style>
</head>
<body>

  <div class="auth-box">
    
    <!-- HEADER -->
    <div class="auth-header">
      <div class="logo-icon"><i class="ri-fire-fill"></i></div>
      <h1 class="auth-title">FREE FIRE OPS</h1>
      <p class="auth-subtitle">Server Access & Player Authentication</p>
    </div>

    <!-- TABS -->
    <div class="tab-bar">
      <button class="tab-btn active" onclick="switchAuthTab('paneLogin')">
        <i class="ri-login-box-line"></i> Login
      </button>
      <button class="tab-btn" onclick="switchAuthTab('paneRegister')">
        <i class="ri-user-add-line"></i> Register
      </button>
      <button class="tab-btn" onclick="switchAuthTab('paneRenew')">
        <i class="ri-key-line"></i> Renew Key
      </button>
    </div>

    <!-- TAB CONTENTS -->
    <div class="tab-content">
      
      <!-- GLOBAL MESSAGE ALERT -->
      <div id="authAlert" class="alert-box alert-error hidden"></div>

      <!-- 1. LOGIN FORM -->
      <form id="formLogin" class="form-pane active">
        <div class="field-group">
          <label><i class="ri-user-line"></i> Username</label>
          <input type="text" id="loginUsername" placeholder="Enter username..." required autofocus>
        </div>
        <div class="field-group">
          <label><i class="ri-lock-password-line"></i> Password</label>
          <input type="password" id="loginPassword" placeholder="Enter password..." required>
        </div>
        <button type="submit" class="btn btn-primary" id="btnLogin">
          <span>Log In to Game</span> <i class="ri-arrow-right-line"></i>
        </button>

        <div class="key-promo-box">
          <div>Need a 24-Hour Key for your free account?</div>
          <a href="/get-key" class="key-gen-link" target="_blank"><i class="ri-external-link-line"></i> Get Free 24h Key</a>
        </div>
      </form>

      <!-- 2. REGISTER FORM -->
      <form id="formRegister" class="form-pane">
        <div class="field-group">
          <label><i class="ri-user-line"></i> Desired Username</label>
          <input type="text" id="regUsername" placeholder="e.g. SmokePlayer69" required>
        </div>
        <div class="field-group">
          <label><i class="ri-lock-password-line"></i> Create Password</label>
          <input type="password" id="regPassword" placeholder="Minimum 4 characters..." required>
        </div>
        <div class="field-group">
          <label><i class="ri-key-2-line text-gold"></i> 24-Hour Access Key</label>
          <input type="text" id="regKey" class="key-input" placeholder="FF-XXXX-XXXX-XXXX" value="${initialKey}" required>
        </div>
        <button type="submit" class="btn btn-gold" id="btnRegister">
          <span>Create Account & Play</span> <i class="ri-arrow-right-line"></i>
        </button>

        <div class="key-promo-box">
          <div>Don't have a 24h key yet?</div>
          <a href="/get-key" class="key-gen-link" target="_blank"><i class="ri-external-link-line"></i> Generate 24h Key Here</a>
        </div>
      </form>

      <!-- 3. RENEW KEY FORM -->
      <form id="formRenew" class="form-pane">
        <div class="field-group">
          <label><i class="ri-user-line"></i> Your Existing Username</label>
          <input type="text" id="renewUsername" placeholder="Enter username to recharge..." required>
        </div>
        <div class="field-group">
          <label><i class="ri-key-2-line text-gold"></i> New 24-Hour Key</label>
          <input type="text" id="renewKey" class="key-input" placeholder="FF-XXXX-XXXX-XXXX" value="${initialKey}" required>
        </div>
        <button type="submit" class="btn btn-gold" id="btnRenew">
          <span>Renew Access (+24 Hours)</span> <i class="ri-refresh-line"></i>
        </button>

        <div class="key-promo-box">
          <div>Generate your daily 24h renewal key:</div>
          <a href="/get-key" class="key-gen-link" target="_blank"><i class="ri-external-link-line"></i> Key Generator Portal</a>
        </div>
      </form>

    </div>
  </div>

  <script>
    const REDIRECT_URI = "${redirectUri}";

    // Fetch the admin-configurable ad shortener URL and wire up all key-gen links
    let KEY_GEN_URL = '/get-key';
    (async () => {
      try {
        const r = await fetch('/api/settings/key-gen-url');
        const d = await r.json();
        if (d.ok && d.url) KEY_GEN_URL = d.url;
      } catch (_) {}
      document.querySelectorAll('.key-gen-link').forEach(a => { a.href = KEY_GEN_URL; });
    })();

    function switchAuthTab(paneId) {
      document.querySelectorAll('.tab-btn').forEach((btn, idx) => {
        const panes = ['paneLogin', 'paneRegister', 'paneRenew'];
        btn.classList.toggle('active', panes[idx] === paneId);
      });
      document.querySelectorAll('.form-pane').forEach((p) => {
        p.classList.toggle('active', p.id === paneId);
      });
      hideAlert();
    }

    function showAlert(msg, type = 'error') {
      const el = document.getElementById('authAlert');
      el.className = 'alert-box alert-' + type;
      el.textContent = msg;
      el.classList.remove('hidden');
    }

    function hideAlert() {
      document.getElementById('authAlert').classList.add('hidden');
    }

    // Auto load saved username
    const savedUser = localStorage.getItem('ff_auth_username');
    if (savedUser) {
      document.getElementById('loginUsername').value = savedUser;
      document.getElementById('renewUsername').value = savedUser;
    }

    // 1. Handle Login
    document.getElementById('formLogin').addEventListener('submit', async (e) => {
      e.preventDefault();
      hideAlert();
      const username = document.getElementById('loginUsername').value.trim();
      const password = document.getElementById('loginPassword').value;
      const btn = document.getElementById('btnLogin');

      btn.disabled = true;
      btn.innerHTML = '<i class="ri-loader-4-line"></i> Authenticating...';

      try {
        const res = await fetch('/auth/user-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, redirect_uri: REDIRECT_URI })
        });
        const data = await res.json();

        if (data.ok && data.redirect_url) {
          localStorage.setItem('ff_auth_username', username);
          showAlert('✅ Login successful! Entering lobby...', 'success');
          setTimeout(() => { window.location.href = data.redirect_url; }, 400);
        } else if (data.error === 'EXPIRED') {
          showAlert(data.message || '24-hour access expired. Please renew with a key.', 'warning');
          document.getElementById('renewUsername').value = username;
          setTimeout(() => { switchAuthTab('paneRenew'); }, 1200);
        } else {
          showAlert(data.error || 'Invalid credentials');
        }
      } catch (err) {
        showAlert('Connection error: ' + err.message);
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<span>Log In to Game</span> <i class="ri-arrow-right-line"></i>';
      }
    });

    // 2. Handle Register
    document.getElementById('formRegister').addEventListener('submit', async (e) => {
      e.preventDefault();
      hideAlert();
      const username = document.getElementById('regUsername').value.trim();
      const password = document.getElementById('regPassword').value;
      const keyCode = document.getElementById('regKey').value.trim();
      const btn = document.getElementById('btnRegister');

      btn.disabled = true;
      btn.innerHTML = '<i class="ri-loader-4-line"></i> Creating Account...';

      try {
        const res = await fetch('/auth/user-register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, key_code: keyCode, redirect_uri: REDIRECT_URI })
        });
        const data = await res.json();

        if (data.ok && data.redirect_url) {
          localStorage.setItem('ff_auth_username', username);
          showAlert('🎉 Account created! Entering lobby...', 'success');
          setTimeout(() => { window.location.href = data.redirect_url; }, 500);
        } else {
          showAlert(data.error || 'Registration failed');
        }
      } catch (err) {
        showAlert('Connection error: ' + err.message);
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<span>Create Account & Play</span> <i class="ri-arrow-right-line"></i>';
      }
    });

    // 3. Handle Renew Key
    document.getElementById('formRenew').addEventListener('submit', async (e) => {
      e.preventDefault();
      hideAlert();
      const username = document.getElementById('renewUsername').value.trim();
      const keyCode = document.getElementById('renewKey').value.trim();
      const btn = document.getElementById('btnRenew');

      btn.disabled = true;
      btn.innerHTML = '<i class="ri-loader-4-line"></i> Validating Key...';

      try {
        const res = await fetch('/auth/user-renew', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, key_code: keyCode })
        });
        const data = await res.json();

        if (data.ok) {
          localStorage.setItem('ff_auth_username', username);
          showAlert('✨ ' + (data.message || 'Account renewed for +24 hours! Please log in.'), 'success');
          document.getElementById('loginUsername').value = username;
          setTimeout(() => { switchAuthTab('paneLogin'); }, 1500);
        } else {
          showAlert(data.error || 'Renewal failed');
        }
      } catch (err) {
        showAlert('Connection error: ' + err.message);
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<span>Renew Access (+24 Hours)</span> <i class="ri-refresh-line"></i>';
      }
    });
  </script>
</body>
</html>`;
}

module.exports = renderCustomLoginPage;
