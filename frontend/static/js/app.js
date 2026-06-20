// ============================================================
// app.js — Shared utilities, navbar, routing, hospital finder
// ============================================================

const API_BASE = 'http://localhost:8000/api';

// ── Router ────────────────────────────────────────────────────
function router() {
  const hash = location.hash || '#/';
  // Evaluated at call-time so page renderers are already defined
  const pages = {
    '#/':          renderPage1,
    '#/fna':       renderPage2,
    '#/awareness': renderPage3,
  };
  const render = pages[hash] || renderPage1;
  render();
  updateNav(hash);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('hashchange', router);
window.addEventListener('load', router);
document.addEventListener('langchange', router);

function updateNav(hash) {
  document.querySelectorAll('.navbar-nav a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === hash);
  });
}

// ── Navbar HTML ───────────────────────────────────────────────
function buildNavbar() {
  return `
  <nav class="navbar" id="main-navbar">
    <a href="#/" class="navbar-brand">
      <div class="logo-icon">🎗️</div>
      <span>CancerSense AI</span>
    </a>
    <ul class="navbar-nav" id="navbar-nav">
      <li><a href="#/"         id="nav-symptoms">🔍 ${t('nav_symptoms')}</a></li>
      <li><a href="#/fna"      id="nav-fna">🧬 ${t('nav_fna')}</a></li>
      <li><a href="#/awareness"id="nav-awareness">📚 ${t('nav_awareness')}</a></li>
    </ul>
    <div class="navbar-right">
      <div class="lang-switcher">
        <select id="lang-select" onchange="setLanguage(this.value)">
          <option value="en"  ${currentLang==='en' ?'selected':''}>🌐 English</option>
          <option value="ta"  ${currentLang==='ta' ?'selected':''}>தமிழ்</option>
          <option value="hi"  ${currentLang==='hi' ?'selected':''}>हिन्दी</option>
          <option value="te"  ${currentLang==='te' ?'selected':''}>తెలుగు</option>
          <option value="ml"  ${currentLang==='ml' ?'selected':''}>മലയാളം</option>
          <option value="kn"  ${currentLang==='kn' ?'selected':''}>ಕನ್ನಡ</option>
        </select>
      </div>
      <button class="menu-toggle" onclick="toggleMenu()" aria-label="Menu">☰</button>
    </div>
  </nav>`;
}

function toggleMenu() {
  document.getElementById('navbar-nav').classList.toggle('open');
}

// ── Disclaimer ────────────────────────────────────────────────
function buildDisclaimer() {
  return `
  <div class="disclaimer-banner">
    <span class="disc-icon">⚠️</span>
    <span>${t('disclaimer')}</span>
  </div>`;
}

// ── Toast ─────────────────────────────────────────────────────
function showToast(msg, type='info', duration=4000) {
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const icons = { success:'✅', error:'❌', info:'ℹ️' };
  el.innerHTML = `<span>${icons[type]||'ℹ️'}</span><span>${msg}</span>`;
  document.body.appendChild(el);
  setTimeout(() => { el.style.opacity='0'; setTimeout(()=>el.remove(), 400); }, duration);
}

// ── Loading ───────────────────────────────────────────────────
function loadingHTML(msg='') {
  return `<div class="loading-overlay">
    <div class="spinner"></div>
    <div class="loading-text">${msg || t('loading')}</div>
  </div>`;
}

// ── API helpers ───────────────────────────────────────────────
async function apiPost(path, data) {
  const r = await fetch(API_BASE + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
async function apiGet(path) {
  const r = await fetch(API_BASE + path);
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

// ── Gauge SVG ─────────────────────────────────────────────────
function buildGaugeSVG(score, riskLevel) {
  const colors = { Low:'#10b981', Medium:'#f59e0b', High:'#ef4444' };
  const color  = colors[riskLevel] || '#6060a0';
  const R = 80, cx = 100, cy = 100;
  const dashTotal = Math.PI * R;
  const dashOff   = dashTotal * (1 - score / 100);
  return `
  <div class="risk-gauge-wrapper">
    <svg class="risk-gauge-svg" width="200" height="120" viewBox="0 0 200 130">
      <defs>
        <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%"   stop-color="#10b981"/>
          <stop offset="50%"  stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#ef4444"/>
        </linearGradient>
      </defs>
      <!-- Track -->
      <path d="M20,100 A80,80 0 0,1 180,100"
        fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="14" stroke-linecap="round"/>
      <!-- Fill -->
      <path id="gauge-fill" d="M20,100 A80,80 0 0,1 180,100"
        fill="none" stroke="url(#gaugeGrad)" stroke-width="14" stroke-linecap="round"
        stroke-dasharray="${dashTotal}" stroke-dashoffset="${dashOff}"
        style="transition: stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)"/>
      <!-- Needle -->
      <g id="gauge-needle">
        <line x1="100" y1="100" x2="100" y2="30"
          stroke="${color}" stroke-width="3" stroke-linecap="round"
          style="transform-origin:100px 100px; transform: rotate(${score*1.8 - 90}deg);
                 transition: transform 1.5s cubic-bezier(0.4,0,0.2,1)"/>
        <circle cx="100" cy="100" r="6" fill="${color}"/>
      </g>
      <!-- Labels -->
      <text x="14" y="118" font-size="10" fill="#6060a0">0</text>
      <text x="178" y="118" font-size="10" fill="#6060a0">100</text>
      <text x="95" y="118" font-size="10" fill="#6060a0">50</text>
    </svg>
    <div class="risk-score-text">${score}</div>
    <div class="risk-badge ${riskLevel.toLowerCase()}">
      ${riskLevel === 'Low'?'🟢':riskLevel==='Medium'?'🟡':'🔴'}
      ${t('risk_'+riskLevel.toLowerCase())}
    </div>
  </div>`;
}

// ── Severity Ring ─────────────────────────────────────────────
function buildSeverityRing(score, label, color) {
  const C = 2 * Math.PI * 54;
  const offset = C - (C * score / 100);
  return `
  <div class="severity-meter">
    <div class="severity-ring">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle class="ring-bg" cx="70" cy="70" r="54" stroke-width="10"/>
        <circle class="ring-fill" cx="70" cy="70" r="54"
          stroke="${color}" stroke-width="10" stroke-linecap="round"
          fill="none" stroke-dasharray="${C}" stroke-dashoffset="${offset}"
          style="transition: stroke-dashoffset 1.2s ease; transform: rotate(-90deg); transform-origin: 70px 70px"/>
      </svg>
      <div class="severity-center">
        <div class="severity-value" style="color:${color}">${score}%</div>
        <div class="severity-label">${label}</div>
      </div>
    </div>
  </div>`;
}

// ── Feature Bar Chart ─────────────────────────────────────────
function buildFeatureBars(impacts) {
  return `<div class="feature-bars">
    ${impacts.map(f => `
    <div class="feature-bar-item">
      <div class="feature-bar-label">
        <span>${f.name}</span>
        <span>${f.importance.toFixed(1)}%</span>
      </div>
      <div class="feature-bar-track">
        <div class="feature-bar-fill" style="width:${Math.min(f.importance*8,100)}%"></div>
      </div>
    </div>`).join('')}
  </div>`;
}

// ── Recommendations ───────────────────────────────────────────
function buildRecs(recs) {
  return `<div class="rec-list">
    ${recs.map(r=>`
    <div class="rec-item">
      <span class="rec-dot">💡</span>
      <span>${r}</span>
    </div>`).join('')}
  </div>`;
}

// ── Hospital Finder ───────────────────────────────────────────
let selectedHospital = null;

async function detectLocationAndFindHospitals(containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = loadingHTML('Finding your location…');

  if (!navigator.geolocation) {
    container.innerHTML = `<p class="text-muted">Geolocation not supported by your browser.</p>`;
    return;
  }

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const { latitude: lat, longitude: lon } = pos.coords;
    container.innerHTML = loadingHTML('Searching for nearby cancer hospitals…');
    try {
      const hospitals = await fetchNearbyHospitals(lat, lon);
      container.innerHTML = buildHospitalList(hospitals);
    } catch(e) {
      container.innerHTML = buildMockHospitalList(lat, lon);
    }
  }, () => {
    container.innerHTML = buildMockHospitalList(13.08, 80.27); // Chennai fallback
  });
}

async function fetchNearbyHospitals(lat, lon) {
  const r = 10000;
  const query = `
    [out:json][timeout:15];
    (
      node["amenity"="hospital"]["name"~"cancer|Cancer|oncol|Oncol",i](around:${r},${lat},${lon});
      way["amenity"="hospital"]["name"~"cancer|Cancer|oncol|Oncol",i](around:${r},${lat},${lon});
      node["amenity"="hospital"](around:${r},${lat},${lon});
    );
    out body 8;
  `;
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method:'POST', body: query
  });
  const data = await res.json();
  return data.elements.slice(0,6).map(el => ({
    name: el.tags?.name || 'Hospital',
    address: [el.tags?.['addr:street'], el.tags?.['addr:city']].filter(Boolean).join(', ') || 'Nearby',
    phone: el.tags?.phone || '',
    type: el.tags?.healthcare || 'hospital',
    lat: el.lat || lat, lon: el.lon || lon
  }));
}

function buildMockHospitalList(lat, lon) {
  const mockHospitals = [
    { name:"Apollo Cancer Centre", address:"21 Greams Lane, Chennai, Tamil Nadu", phone:"044-28290200", type:"oncology" },
    { name:"MIOT International", address:"4/112 Mount Poonamallee Rd, Chennai", phone:"044-42004000", type:"hospital" },
    { name:"Cancer Institute (WIA)", address:"38 Sardar Patel Rd, Adyar, Chennai", phone:"044-24910754", type:"oncology" },
    { name:"Fortis Malar Hospital", address:"52, 1st Main Rd, Gandhi Nagar, Adyar", phone:"044-42896000", type:"hospital" },
    { name:"MGM Healthcare", address:"Nelson Manickam Road, Chennai", phone:"044-45002020", type:"hospital" },
    { name:"Sri Ramachandra Hospital", address:"No.1, Ramachandra Nagar, Porur", phone:"044-45928000", type:"hospital" },
  ];
  return buildHospitalList(mockHospitals);
}

function buildHospitalList(hospitals) {
  if (!hospitals.length) return `<p style="color:var(--text-muted)">No hospitals found nearby. Try searching manually.</p>`;
  return `
  <div class="hospital-grid">
    ${hospitals.slice(0,6).map((h,i) => `
    <div class="hospital-card" id="hosp-${i}" onclick="selectHospital(${i}, '${escHtml(h.name)}', '${escHtml(h.phone||'')}')">
      <div class="hosp-name">${h.name}</div>
      <div class="hosp-address">📍 ${h.address}</div>
      ${h.phone ? `<div class="hosp-address">📞 ${h.phone}</div>` : ''}
      <div class="hosp-tags">
        <span class="hosp-tag">${h.type === 'oncology' ? '🎗️ Oncology' : '🏥 Hospital'}</span>
        ${h.phone ? `<span class="hosp-tag">📞 Call Available</span>` : ''}
      </div>
    </div>`).join('')}
  </div>
  <div style="margin-top:1.25rem; display:flex; gap:0.75rem; flex-wrap:wrap;" id="booking-actions" style="display:none">
  </div>`;
}

function selectHospital(idx, name, phone) {
  document.querySelectorAll('.hospital-card').forEach(c=>c.classList.remove('selected'));
  const card = document.getElementById(`hosp-${idx}`);
  if (card) card.classList.add('selected');
  selectedHospital = { name, phone };
  showBookingOptions(name, phone);
}

function showBookingOptions(name, phone) {
  const el = document.getElementById('booking-actions');
  if (!el) return;
  el.style.display = 'flex';
  el.innerHTML = `
    <button class="btn btn-whatsapp btn-sm" onclick="openWhatsApp('${escHtml(name)}','${phone}')">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
      ${t('wa_book')} — ${name}
    </button>
    <button class="btn btn-outline btn-sm" onclick="openReminderModal('${escHtml(name)}')">
      🔔 ${t('set_reminder')}
    </button>`;
}

function openWhatsApp(hospitalName, phone) {
  const msg = encodeURIComponent(
    `Hello, I would like to book an appointment at ${hospitalName} for a breast cancer screening. ` +
    `I was referred by the CancerSense AI early detection tool. Please let me know available slots. Thank you.`
  );
  const waPhone = phone ? phone.replace(/[^0-9]/g,'') : '919876543210';
  window.open(`https://wa.me/${waPhone}?text=${msg}`, '_blank');
}

// ── Reminder Modal ────────────────────────────────────────────
function openReminderModal(hospitalName) {
  const now = new Date();
  now.setDate(now.getDate() + 1);
  const defDate = now.toISOString().slice(0,16);

  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.innerHTML = `
  <div class="modal">
    <div class="modal-title">
      🔔 Set Appointment Reminder
      <button class="modal-close" onclick="this.closest('.modal-backdrop').remove()">✕</button>
    </div>
    <p style="color:var(--text-secondary);font-size:0.88rem;margin-bottom:1.25rem">
      Set a browser notification reminder for your appointment at <strong>${hospitalName}</strong>.
    </p>
    <div class="form-group">
      <label class="form-label">Appointment Date & Time</label>
      <input type="datetime-local" class="form-control" id="reminder-dt" value="${defDate}">
    </div>
    <div class="form-group">
      <label class="form-label">Your Name (for reminder)</label>
      <input type="text" class="form-control" id="reminder-name" placeholder="Enter your name">
    </div>
    <div style="display:flex;gap:0.75rem;margin-top:1.5rem">
      <button class="btn btn-primary" onclick="scheduleReminder('${escHtml(hospitalName)}')">
        🔔 Set Reminder
      </button>
      <button class="btn btn-outline" onclick="this.closest('.modal-backdrop').remove()">
        ${t('close')}
      </button>
    </div>
  </div>`;
  document.body.appendChild(modal);
}

async function scheduleReminder(hospitalName) {
  const dt   = document.getElementById('reminder-dt')?.value;
  const name = document.getElementById('reminder-name')?.value || 'there';
  if (!dt) { showToast('Please select a date and time', 'error'); return; }

  const reminderTime = new Date(dt).getTime() - Date.now();
  if (reminderTime <= 0) { showToast('Please select a future time', 'error'); return; }

  // Request notification permission
  let perm = Notification.permission;
  if (perm === 'default') perm = await Notification.requestPermission();

  if (perm === 'granted') {
    setTimeout(() => {
      new Notification('🎗️ CancerSense — Appointment Reminder', {
        body: `Hi ${name}! You have an appointment at ${hospitalName} today. Please don't forget!`,
        icon: '/static/favicon.ico',
        badge: '/static/favicon.ico'
      });
    }, Math.max(reminderTime, 1000));
    showToast(t('appointment_set'), 'success');
  } else {
    showToast('Notification permission denied. Set a manual alert.', 'error');
  }
  document.querySelector('.modal-backdrop')?.remove();
}

function escHtml(s) {
  return String(s).replace(/'/g,"\\'").replace(/"/g,'&quot;');
}
