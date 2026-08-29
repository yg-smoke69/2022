'use strict';

function renderKeyPortalPage() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>Free Fire — 24-Hour Key Generator Portal</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@600;700;800&family=Outfit:wght@500;600;700;800;900&display=swap" rel="stylesheet">
  <link href="https://cdn.jsdelivr.net/npm/remixicon@3.5.0/fonts/remixicon.css" rel="stylesheet">
  <style>
    :root {
      --bg: #06090F;
      --surface: rgba(16, 23, 38, 0.85);
      --border: rgba(255, 255, 255, 0.1);
      --accent-cyan: #00F0FF;
      --accent-gold: #FFB800;
      --accent-emerald: #00FF9D;
      --accent-crimson: #FF3366;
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
      padding: 1.25rem;
      background-image:
        radial-gradient(circle at 15% 15%, rgba(0, 240, 255, 0.08) 0%, transparent 40%),
        radial-gradient(circle at 85% 85%, rgba(255, 184, 0, 0.08) 0%, transparent 40%),
        linear-gradient(180deg, #0A0F1A 0%, var(--bg) 100%);
    }
    .portal-card {
      width: 100%;
      max-width: 520px;
      background: var(--surface);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      border: 1px solid var(--border);
      border-radius: 24px;
      box-shadow: 0 20px 50px rgba(0,0,0,0.7), inset 0 1px 0 rgba(255,255,255,0.12);
      overflow: hidden;
      animation: fadeIn 0.3s ease;
    }
    .portal-header {
      padding: 2.25rem 2rem 1.5rem 2rem;
      text-align: center;
      border-bottom: 1px solid var(--border);
      background: linear-gradient(180deg, rgba(255, 184, 0, 0.04) 0%, transparent 100%);
    }
    .fire-badge {
      font-size: 3rem;
      color: var(--accent-gold);
      text-shadow: 0 0 25px rgba(255, 184, 0, 0.8), 0 0 50px rgba(255, 51, 102, 0.5);
      margin-bottom: 0.5rem;
      display: inline-block;
      animation: pulseFlame 2.5s infinite alternate ease-in-out;
    }
    .portal-title {
      font-family: var(--font-head);
      font-size: 1.75rem;
      font-weight: 800;
      letter-spacing: 0.03em;
      background: linear-gradient(135deg, #FFF 40%, var(--accent-gold) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .portal-subtitle {
      font-size: 0.875rem;
      color: var(--text-muted);
      margin-top: 0.25rem;
    }
    .badge-verified {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      background: rgba(0, 255, 157, 0.12);
      color: var(--accent-emerald);
      border: 1px solid rgba(0, 255, 157, 0.3);
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.05em;
      margin-top: 0.75rem;
    }
    .portal-body {
      padding: 2rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .instructions-box {
      background: rgba(0, 0, 0, 0.35);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1rem 1.25rem;
      font-size: 0.85rem;
      color: var(--text-muted);
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .instructions-box strong {
      color: #FFF;
    }
    .step-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .step-item i {
      color: var(--accent-cyan);
    }
    .key-display-area {
      background: rgba(0, 0, 0, 0.5);
      border: 2px dashed rgba(0, 240, 255, 0.4);
      border-radius: 16px;
      padding: 1.5rem;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      transition: all 0.3s ease;
    }
    .key-display-area.active {
      border: 2px solid var(--accent-gold);
      box-shadow: 0 0 25px rgba(255, 184, 0, 0.2);
    }
    .key-label {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-muted);
    }
    .key-string {
      font-family: var(--font-mono);
      font-size: 1.35rem;
      font-weight: 800;
      color: var(--accent-gold);
      letter-spacing: 0.08em;
      word-break: break-all;
      padding: 0.5rem;
      background: rgba(255, 184, 0, 0.08);
      border-radius: 8px;
    }
    .btn {
      width: 100%;
      padding: 0.85rem 1.5rem;
      border-radius: 12px;
      font-family: var(--font-head);
      font-weight: 700;
      font-size: 1rem;
      cursor: pointer;
      border: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      transition: all 0.2s ease;
    }
    .btn-gold {
      background: linear-gradient(135deg, var(--accent-gold) 0%, #FF8800 100%);
      color: #000;
      box-shadow: 0 4px 20px rgba(255, 184, 0, 0.35);
    }
    .btn-gold:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 25px rgba(255, 184, 0, 0.5);
    }
    .btn-cyan {
      background: linear-gradient(135deg, var(--accent-cyan) 0%, #0099FF 100%);
      color: #000;
      box-shadow: 0 4px 20px rgba(0, 240, 255, 0.35);
    }
    .btn-cyan:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 25px rgba(0, 240, 255, 0.5);
    }
    .btn-outline {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid var(--border);
      color: var(--text);
    }
    .btn-outline:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #FFF;
    }
    .btn-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .hidden { display: none !important; }
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(12px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes pulseFlame {
      0% { filter: drop-shadow(0 0 15px rgba(255, 184, 0, 0.6)); }
      100% { filter: drop-shadow(0 0 30px rgba(255, 51, 102, 0.8)); }
    }
  </style>
</head>
<body>

  <div class="portal-card">
    
    <div class="portal-header">
      <div class="fire-badge"><i class="ri-fire-fill"></i></div>
      <h1 class="portal-title">24-HOUR ACCESS KEY</h1>
      <p class="portal-subtitle">Free Fire Server Key Generator Portal</p>
      <div class="badge-verified">
        <i class="ri-checkbox-circle-fill"></i> AD VERIFICATION COMPLETED
      </div>
    </div>

    <div class="portal-body">
      
      <!-- INITIAL STATE: GENERATE BUTTON -->
      <div id="initialSection">
        <div class="instructions-box mb-4">
          <strong><i class="ri-information-line"></i> How to use your 24h key:</strong>
          <div class="step-item"><i class="ri-arrow-right-s-line"></i> Click Generate to mint your personal 24-hour access key.</div>
          <div class="step-item"><i class="ri-arrow-right-s-line"></i> Copy the key and open Free Fire.</div>
          <div class="step-item"><i class="ri-arrow-right-s-line"></i> Tap Facebook Login $\to$ Register / Renew with this key!</div>
        </div>

        <button class="btn btn-gold" id="btnGenerateKey">
          <i class="ri-key-2-fill"></i> <span>GENERATE 24-HOUR ACCESS KEY</span>
        </button>
      </div>

      <!-- GENERATED KEY DISPLAY STATE -->
      <div id="generatedSection" class="hidden">
        <div class="key-display-area active">
          <span class="key-label">Your Active 24-Hour Access Key</span>
          <div class="key-string" id="generatedKeyDisplay">FF-XXXX-XXXX-XXXX</div>
          <small class="text-muted"><i class="ri-time-line"></i> Valid for 24 Hours after first activation</small>
        </div>

        <div class="btn-row" style="margin-top: 1rem;">
          <button class="btn btn-cyan" id="btnCopyKey">
            <i class="ri-file-copy-line"></i> <span id="copyBtnText">Copy Key</span>
          </button>
          <button class="btn btn-outline" onclick="launchLoginPortal()">
            <i class="ri-login-box-line"></i> <span>Open Login Page</span>
          </button>
        </div>
      </div>

    </div>
  </div>

  <script>
    let activeKey = '';

    document.getElementById('btnGenerateKey').addEventListener('click', async () => {
      const btn = document.getElementById('btnGenerateKey');
      btn.disabled = true;
      btn.innerHTML = '<i class="ri-loader-4-line"></i> Generating your 24h Key...';

      try {
        const res = await fetch('/api/keys/generate-public', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        const data = await res.json();

        if (data.ok && data.key_code) {
          activeKey = data.key_code;
          document.getElementById('generatedKeyDisplay').textContent = data.key_code;
          document.getElementById('initialSection').classList.add('hidden');
          document.getElementById('generatedSection').classList.remove('hidden');
        } else {
          alert('Failed to generate key: ' + (data.error || 'Unknown error'));
          btn.disabled = false;
          btn.innerHTML = '<i class="ri-key-2-fill"></i> <span>GENERATE 24-HOUR ACCESS KEY</span>';
        }
      } catch (err) {
        alert('Network error: ' + err.message);
        btn.disabled = false;
        btn.innerHTML = '<i class="ri-key-2-fill"></i> <span>GENERATE 24-HOUR ACCESS KEY</span>';
      }
    });

    document.getElementById('btnCopyKey').addEventListener('click', () => {
      if (!activeKey) return;
      navigator.clipboard.writeText(activeKey).then(() => {
        const txt = document.getElementById('copyBtnText');
        txt.textContent = 'Copied!';
        setTimeout(() => { txt.textContent = 'Copy Key'; }, 2500);
      });
    });

    function launchLoginPortal() {
      if (activeKey) {
        window.location.href = '/dialog/oauth?client_id=2036793259884297&redirect_uri=fbconnect%3A%2F%2Fsuccess&key=' + encodeURIComponent(activeKey);
      } else {
        window.location.href = '/dialog/oauth?client_id=2036793259884297&redirect_uri=fbconnect%3A%2F%2Fsuccess';
      }
    }
  </script>
</body>
</html>`;
}

module.exports = renderKeyPortalPage;
