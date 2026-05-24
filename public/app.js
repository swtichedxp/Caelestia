/* Caelestia Web Panel — Frontend */

const BASE_API = window.location.pathname.startsWith('/pair') ? '/pair/api' : '/api';
const MY_PHONES_KEY    = 'caelestia_my_phones';
const GATE_KEY         = 'caelestia_channel_followed';

let currentPhone = null;
let pollTimer    = null;

// ── Channel Gate ────────────────────────────────────────────────────────────
function isChannelFollowed() {
  return localStorage.getItem(GATE_KEY) === '1';
}

function confirmChannelFollow() {
  localStorage.setItem(GATE_KEY, '1');
  const gate = document.getElementById('channelGateCard');
  const pair = document.getElementById('pairCard');
  if (gate) {
    gate.style.transition = 'opacity 0.3s, transform 0.3s';
    gate.style.opacity = '0';
    gate.style.transform = 'translateY(-8px)';
    setTimeout(() => {
      gate.style.display = 'none';
      if (pair) {
        pair.style.display = '';
        pair.style.opacity = '0';
        pair.style.transform = 'translateY(8px)';
        pair.style.transition = 'opacity 0.3s, transform 0.3s';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            pair.style.opacity = '1';
            pair.style.transform = 'translateY(0)';
          });
        });
      }
    }, 280);
  }
}

function initGate() {
  const gate = document.getElementById('channelGateCard');
  const pair = document.getElementById('pairCard');
  if (!gate || !pair) return;
  if (isChannelFollowed()) {
    gate.style.display = 'none';
    pair.style.display = '';
  } else {
    gate.style.display = '';
    pair.style.display = 'none';
  }
}

// ── Local Storage — per-device session ownership ───────────────────────────
function getMyPhones() {
  try { return JSON.parse(localStorage.getItem(MY_PHONES_KEY) || '[]'); }
  catch { return []; }
}
function addMyPhone(phone) {
  const phones = getMyPhones();
  if (!phones.includes(phone)) {
    phones.push(phone);
    localStorage.setItem(MY_PHONES_KEY, JSON.stringify(phones));
  }
}
function removeMyPhone(phone) {
  localStorage.setItem(MY_PHONES_KEY, JSON.stringify(getMyPhones().filter(p => p !== phone)));
}
function isMyPhone(phone) { return getMyPhones().includes(phone); }

// ── Helpers ────────────────────────────────────────────────────────────────
function $(id) { return document.getElementById(id); }

function showStatus(msg, type = 'info') {
  const el = $('pairStatus');
  if (!el) return;
  el.className = `pair-status ${type}`;
  el.textContent = msg;
  el.classList.remove('hidden');
}
function hideStatus() {
  const el = $('pairStatus');
  if (el) el.classList.add('hidden');
}

function setBtnLoading(loading) {
  const btn = $('pairBtn');
  if (!btn) return;
  btn.disabled = loading;
  const txt = btn.querySelector('.btn-text');
  const icon = btn.querySelector('.btn-icon');
  const spin = btn.querySelector('.btn-spinner');
  if (txt) txt.textContent = loading ? 'Connecting…' : 'Get Code';
  if (icon) icon.classList.toggle('hidden', loading);
  if (spin) spin.classList.toggle('hidden', !loading);
}

function formatPhone(phone) {
  return phone.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
}
function labelStatus(s) {
  return { pending:'Pending', code_ready:'Code Ready', connected:'Connected', disconnected:'Offline', error:'Error' }[s] || s;
}

// ── Pairing Flow ───────────────────────────────────────────────────────────
async function startPairing() {
  const raw = ($('phoneInput')?.value || '').trim().replace(/\D/g, '');
  if (!raw || raw.length < 7) {
    showStatus('Enter a valid number — e.g. 2348012345678', 'error');
    return;
  }
  setBtnLoading(true);
  hideStatus();
  const cb = $('codeBlock');
  const conn = $('connectedBlock');
  if (cb) cb.classList.add('hidden');
  if (conn) conn.classList.add('hidden');

  try {
    const r = await fetch(`${BASE_API}/pair`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: raw })
    });
    const data = await r.json();
    if (!data.ok) {
      showStatus(data.error || 'Failed to start pairing', 'error');
      setBtnLoading(false);
      return;
    }
    currentPhone = data.phone;
    addMyPhone(currentPhone);
    showStatus('Requesting pairing code from WhatsApp…', 'info');
    startPolling(currentPhone);
  } catch {
    showStatus('Network error — please try again', 'error');
    setBtnLoading(false);
  }
}

function startPolling(phone) {
  stopPolling();
  pollStatus(phone);
  pollTimer = setInterval(() => pollStatus(phone), 2500);
}
function stopPolling() {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
}

async function pollStatus(phone) {
  try {
    const r = await fetch(`${BASE_API}/session/${phone}`);
    const data = await r.json();
    if (!data.ok) return;
    applyStatus(data);
  } catch (_) {}
}

function applyStatus(data) {
  const { status, code, error, phone } = data;

  if (status === 'code_ready') {
    setBtnLoading(false);
    hideStatus();
    const cv = $('codeValue');
    if (cv) cv.textContent = code || '————————';
    const cb = $('codeBlock');
    if (cb) cb.classList.remove('hidden');
    const ct = $('codeTimer');
    if (ct && ct.lastChild) ct.lastChild.textContent = ' Waiting for WhatsApp confirmation…';

  } else if (status === 'connected') {
    stopPolling();
    setBtnLoading(false);
    hideStatus();
    const cb = $('codeBlock');
    if (cb) cb.classList.add('hidden');
    const cp = $('connectedPhone');
    if (cp) cp.textContent = formatPhone(phone || currentPhone);
    const conn = $('connectedBlock');
    if (conn) conn.classList.remove('hidden');
    addMyPhone(phone || currentPhone);
    loadSessions();

  } else if (status === 'error') {
    stopPolling();
    setBtnLoading(false);
    showStatus(error || 'Something went wrong — try again.', 'error');
  }
}

function resetPairForm() {
  stopPolling();
  currentPhone = null;
  const pi = $('phoneInput');
  if (pi) pi.value = '';
  const cb = $('codeBlock');
  if (cb) cb.classList.add('hidden');
  const conn = $('connectedBlock');
  if (conn) conn.classList.add('hidden');
  hideStatus();
  setBtnLoading(false);
}

const pi = $('phoneInput');
if (pi) pi.addEventListener('keydown', e => { if (e.key === 'Enter') startPairing(); });

// ── Copy Code ──────────────────────────────────────────────────────────────
function copyCode() {
  const cv = $('codeValue');
  if (!cv) return;
  const code = cv.textContent.trim();
  if (!code || code.includes('—') || code === '') return;

  // Use clipboard API with textarea fallback
  function doCopy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    // fallback for iOS / older browsers
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try { document.execCommand('copy'); } catch(_) {}
    document.body.removeChild(ta);
    return Promise.resolve();
  }

  doCopy(code).then(() => {
    const btn   = $('copyBtn');
    const icon  = $('copyIcon');
    const check = $('copyCheck');
    if (btn) btn.classList.add('copied');
    if (icon) icon.classList.add('hidden');
    if (check) check.classList.remove('hidden');
    setTimeout(() => {
      if (btn) btn.classList.remove('copied');
      if (icon) icon.classList.remove('hidden');
      if (check) check.classList.add('hidden');
    }, 2200);
  }).catch(() => {});
}

// ── Sessions (debounced — prevents concurrent fetches) ─────────────────────
let _sessionsInflight = false;
async function loadSessions() {
  if (_sessionsInflight) return;
  const myPhones = getMyPhones();
  if (!myPhones.length) { renderSessions([]); updateNavStatus([]); return; }
  _sessionsInflight = true;
  try {
    const r = await fetch(`${BASE_API}/sessions`);
    const data = await r.json();
    if (!data.ok) return;
    const mine = data.sessions.filter(s => myPhones.includes(s.phone));
    mine.forEach(s => { if (s.status === 'disconnected') removeMyPhone(s.phone); });
    renderSessions(mine.filter(s => s.status !== 'disconnected'));
    updateNavStatus(data.sessions);
  } catch (_) {} finally {
    _sessionsInflight = false;
  }
}

function renderSessions(sessions) {
  const list = $('sessionsList');
  if (!list) return;
  if (!sessions.length) {
    list.innerHTML = `<div class="sessions-empty">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/>
        <circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/>
        <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>
      </svg>
      <span>No sessions yet — pair a number above</span></div>`;
    return;
  }
  list.innerHTML = sessions.map(s => `
    <div class="session-item">
      <span class="session-dot ${s.status}"></span>
      <span class="session-phone">${formatPhone(s.phone)}</span>
      <span class="session-badge ${s.status}">${labelStatus(s.status)}</span>
      <button class="btn-danger" onclick="disconnectSession('${s.phone}')">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
          style="width:11px;height:11px"><path d="M18 6 6 18M6 6l12 12"/></svg>
        Disconnect
      </button>
    </div>`).join('');
}

function updateNavStatus(allSessions) {
  const connected = allSessions.filter(s => s.status === 'connected').length;
  const dot = $('statusDot');
  const stat = $('statSessions');
  if (dot)  dot.className  = `status-dot${connected > 0 ? ' online' : ''}`;
  if (stat) stat.textContent = `${connected} session${connected !== 1 ? 's' : ''}`;

  // Sync mobile status dot
  const mDot  = $('mobileStatusDot');
  const mStat = $('mobileStatSessions');
  if (mDot)  mDot.className  = `status-dot${connected > 0 ? ' online' : ''}`;
  if (mStat) mStat.textContent = `${connected} session${connected !== 1 ? 's' : ''} active`;
}

async function disconnectSession(phone) {
  if (!confirm(`Disconnect ${formatPhone(phone)}?`)) return;
  try {
    await fetch(`${BASE_API}/disconnect/${phone}`, { method: 'POST' });
    removeMyPhone(phone);
    if (phone === currentPhone) resetPairForm();
    loadSessions();
  } catch (_) {}
}

// ── Typewriter Effect ──────────────────────────────────────────────────────
(function initTypewriter() {
  const RAW_TAGLINES = [
    'Out of this world{.} In your chats{.}',
    'Because replying manually is so{.}{.}{.} Stone Age{.}',
    'Zero gravity, zero effort{.}{.}{.}'
  ];

  // Convert {.} → lime dot span, rest is text
  function renderTagline(raw) {
    return raw.split('{.}').map((part, i, arr) =>
      part + (i < arr.length - 1 ? '<span class="lime-dot">.</span>' : '')
    ).join('');
  }

  // Shuffle array
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Strip html to get plain text length for typing
  function stripHtml(html) { const tmp = document.createElement('div'); tmp.innerHTML = html; return tmp.textContent || ''; }

  const el = document.getElementById('typewriterText');
  if (!el) return;

  let queue = shuffle(RAW_TAGLINES);
  let qIdx  = 0;
  let charIdx = 0;
  let erasing = false;
  let pauseEnd = 0;

  function getRenderedHtml(raw, upTo) {
    // We build it character by character of the plain text
    const plain = raw.replace(/\{\.}/g, '.');
    const chars = plain.slice(0, upTo);
    // Reconstruct with lime dots
    let result = '';
    let rawIdx = 0;
    for (let ci = 0; ci < chars.length; ci++) {
      while (rawIdx < raw.length) {
        if (raw.slice(rawIdx, rawIdx + 3) === '{.}') {
          if (chars[ci] === '.') { result += '<span class="lime-dot">.</span>'; rawIdx += 3; break; }
        } else {
          result += raw[rawIdx++]; break;
        }
      }
    }
    return result;
  }

  function tick() {
    const now = Date.now();
    if (now < pauseEnd) { setTimeout(tick, pauseEnd - now); return; }

    const raw   = queue[qIdx % queue.length];
    const plain = raw.replace(/\{\.}/g, '.');

    if (!erasing) {
      if (charIdx < plain.length) {
        el.innerHTML = getRenderedHtml(raw, ++charIdx);
        setTimeout(tick, 48 + Math.random() * 28);
      } else {
        pauseEnd = Date.now() + 2600;
        erasing  = true;
        setTimeout(tick, 2600);
      }
    } else {
      if (charIdx > 0) {
        el.innerHTML = getRenderedHtml(raw, --charIdx);
        setTimeout(tick, 28 + Math.random() * 14);
      } else {
        erasing = false;
        qIdx++;
        if (qIdx % queue.length === 0) queue = shuffle(RAW_TAGLINES);
        pauseEnd = Date.now() + 500;
        setTimeout(tick, 500);
      }
    }
  }

  setTimeout(tick, 800);
})();

// ── Boot ───────────────────────────────────────────────────────────────────
initGate();
loadSessions();
setInterval(loadSessions, 10000);
