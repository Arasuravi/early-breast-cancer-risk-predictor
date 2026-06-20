// ============================================================
// page1.js — Symptoms-Based Prediction
// ============================================================

let page1State = {
  age_group: '40_49',
  family_history: {},
  lifestyle: {},
  medical_history: {},
  symptoms: {}
};

function renderPage1() {
  document.getElementById('app').innerHTML = `
  ${buildNavbar()}
  <div class="page-hero">
    <div class="hero-badge">🎗️ ${t('p1_badge')}</div>
    <h1>${t('p1_title')}</h1>
    <p>${t('p1_subtitle')}</p>
  </div>
  <div class="page-content">
    ${buildDisclaimer()}

    <!-- Progress -->
    <div class="progress-steps" id="form-progress">
      ${['p1_sec1','p1_sec2','p1_sec3','p1_sec4','p1_sec5'].map((s,i)=>`
      <div class="progress-step">
        <div class="step-dot ${i===0?'active':''}" id="step-dot-${i}">${i+1}</div>
        ${i<4?'<div class="step-line" id="step-line-'+i+'"></div>':''}
      </div>`).join('')}
    </div>

    <form id="symptoms-form" onsubmit="return false">

      <!-- Section 1: Age -->
      <div class="card" style="margin-bottom:1.25rem; animation: fadeInUp 0.5s ease">
        <div class="card-title">
          <div class="card-icon">🎂</div>
          1. ${t('p1_sec1')}
        </div>
        <div class="age-pills" id="age-pills">
          ${[['under_20',t('age_u20')],['20_29',t('age_2029')],['30_39',t('age_3039')],
             ['40_49',t('age_4049')],['50_59',t('age_5059')],['60_plus',t('age_60')]].map(([v,l])=>`
          <div class="age-pill ${page1State.age_group===v?'selected':''}"
               onclick="selectAge('${v}',this)">${l}</div>`).join('')}
        </div>
      </div>

      <!-- Section 2: Family History -->
      <div class="card" style="margin-bottom:1.25rem; animation: fadeInUp 0.55s ease">
        <div class="card-title"><div class="card-icon">👨‍👩‍👧</div>2. ${t('p1_sec2')}</div>
        <div class="checkbox-grid">
          ${buildCheckboxes('family_history',[
            ['first_degree', t('fam_1st')],
            ['second_degree',t('fam_2nd')],
            ['brca_gene',    t('fam_brca')],
            ['ovarian_cancer_family',t('fam_ov')],
          ])}
        </div>
      </div>

      <!-- Section 3: Lifestyle -->
      <div class="card" style="margin-bottom:1.25rem; animation: fadeInUp 0.6s ease">
        <div class="card-title"><div class="card-icon">🏃‍♀️</div>3. ${t('p1_sec3')}</div>
        <div class="checkbox-grid">
          ${buildCheckboxes('lifestyle',[
            ['alcohol',           t('lf_alc')],
            ['smoking',           t('lf_smk')],
            ['obesity',           t('lf_obes')],
            ['sedentary',         t('lf_sed')],
            ['hrt',               t('lf_hrt')],
            ['oral_contraceptives',t('lf_oc')],
          ])}
        </div>
      </div>

      <!-- Section 4: Medical History -->
      <div class="card" style="margin-bottom:1.25rem; animation: fadeInUp 0.65s ease">
        <div class="card-title"><div class="card-icon">🏥</div>4. ${t('p1_sec4')}</div>
        <div class="checkbox-grid">
          ${buildCheckboxes('medical_history',[
            ['prev_breast_cancer', t('med_prev')],
            ['atypical_hyperplasia',t('med_ah')],
            ['radiation_exposure', t('med_rad')],
            ['dense_breasts',      t('med_dense')],
            ['early_menstruation', t('med_em')],
            ['late_menopause',     t('med_lm')],
            ['no_children',        t('med_nc')],
          ])}
        </div>
      </div>

      <!-- Section 5: Symptoms -->
      <div class="card" style="margin-bottom:2rem; animation: fadeInUp 0.7s ease">
        <div class="card-title"><div class="card-icon">🔍</div>5. ${t('p1_sec5')}</div>
        <div class="checkbox-grid">
          ${buildCheckboxes('symptoms',[
            ['lump',            t('sym_lump')],
            ['nipple_discharge',t('sym_nd')],
            ['skin_changes',    t('sym_skin')],
            ['nipple_inversion',t('sym_ni')],
            ['breast_pain',     t('sym_pain')],
            ['size_change',     t('sym_size')],
            ['axillary_lump',   t('sym_ax')],
          ])}
        </div>
      </div>

      <!-- Buttons -->
      <div style="display:flex;gap:1rem;flex-wrap:wrap;justify-content:center">
        <button class="btn btn-primary btn-lg" onclick="runSymptomsPredict()">
          🔬 ${t('p1_predict')}
        </button>
        <button class="btn btn-outline" onclick="resetPage1()">
          ↺ ${t('p1_reset')}
        </button>
      </div>
    </form>

    <!-- Results Section -->
    <div id="p1-results" style="margin-top:2.5rem"></div>
  </div>`;

  // Restore checkbox states
  restoreCheckboxStates();
}

function buildCheckboxes(section, items) {
  return items.map(([key, label]) => {
    const checked = page1State[section]?.[key] || false;
    return `
    <div class="checkbox-item ${checked ? 'checked' : ''}"
         id="cb-${section}-${key}"
         onclick="toggleCheck('${section}','${key}',this)">
      <div class="check-box">${checked ? '✓' : ''}</div>
      <span class="checkbox-label">${label}</span>
    </div>`;
  }).join('');
}

function selectAge(val, el) {
  page1State.age_group = val;
  document.querySelectorAll('.age-pill').forEach(p => p.classList.remove('selected'));
  el.classList.add('selected');
  updateProgress(0);
}

function toggleCheck(section, key, el) {
  const isChecked = !el.classList.contains('checked');
  page1State[section] = page1State[section] || {};
  page1State[section][key] = isChecked;
  el.classList.toggle('checked', isChecked);
  const box = el.querySelector('.check-box');
  if (box) box.textContent = isChecked ? '✓' : '';
  updateProgress();
}

function updateProgress() {
  const sections = ['family_history','lifestyle','medical_history','symptoms'];
  sections.forEach((s, i) => {
    const hasAny = Object.values(page1State[s]||{}).some(Boolean);
    const dot = document.getElementById(`step-dot-${i+1}`);
    const line = document.getElementById(`step-line-${i}`);
    if (dot) { dot.classList.toggle('done', hasAny); dot.textContent = hasAny ? '✓' : i+2; }
    if (line) line.classList.toggle('done', hasAny);
  });
}

function resetPage1() {
  page1State = { age_group:'40_49', family_history:{}, lifestyle:{}, medical_history:{}, symptoms:{} };
  document.getElementById('p1-results').innerHTML = '';
  renderPage1();
}

async function runSymptomsPredict() {
  const resultsDiv = document.getElementById('p1-results');
  resultsDiv.innerHTML = loadingHTML();
  resultsDiv.scrollIntoView({ behavior:'smooth', block:'start' });

  try {
    const payload = {
      age_group: page1State.age_group,
      family_history: page1State.family_history || {},
      lifestyle:       page1State.lifestyle || {},
      medical_history: page1State.medical_history || {},
      symptoms:        page1State.symptoms || {},
    };
    const result = await apiPost('/predict/symptoms', payload);
    renderSymptomsResult(result, resultsDiv);
  } catch(e) {
    resultsDiv.innerHTML = `<div class="card" style="border-color:var(--danger)">
      <p style="color:var(--danger)">❌ ${t('error')}: ${e.message}</p>
      <p style="color:var(--text-secondary);font-size:0.85rem;margin-top:0.5rem">
        Make sure the backend server is running on port 8000.
      </p>
    </div>`;
  }
}

function renderSymptomsResult(r, container) {
  const riskClass = r.risk_level.toLowerCase();
  container.innerHTML = `
  <div class="result-container">

    <!-- Risk Score -->
    <div class="section-header">
      <h2>📊 ${t('result_title')}</h2>
      <div class="section-divider"></div>
    </div>
    <div class="grid-2" style="margin-bottom:1.5rem">
      <div class="card" style="text-align:center">
        ${buildGaugeSVG(r.risk_score, r.risk_level)}
        <p style="color:var(--text-secondary);font-size:0.85rem;margin-top:0.5rem">${t('risk_score')}</p>
      </div>
      <div class="card">
        <div class="card-title"><div class="card-icon">💬</div>Summary</div>
        <p style="color:var(--text-secondary);font-size:0.9rem;line-height:1.7">${r.summary}</p>
        <div style="margin-top:1rem;padding:0.75rem;background:var(--bg-glass);border-radius:var(--r-sm)">
          <strong style="color:${r.risk_color==='green'?'var(--success)':r.risk_color==='orange'?'var(--warning)':'var(--danger)'}">
            ${r.risk_level === 'Low' ? '🟢' : r.risk_level === 'Medium' ? '🟡' : '🔴'}
            ${t('risk_'+riskClass)} — Score: ${r.risk_score}/100
          </strong>
        </div>
      </div>
    </div>

    <!-- Contributing Factors -->
    ${r.contributing_factors && r.contributing_factors.length ? `
    <div class="card" style="margin-bottom:1.5rem">
      <div class="card-title"><div class="card-icon">⚠️</div>${t('factors_title')}</div>
      <div class="factor-list">
        ${r.contributing_factors.map(f=>`
        <div class="factor-item">
          <div>
            <span class="factor-impact ${f.impact}">${f.impact}</span>
          </div>
          <div>
            <div class="factor-name">${f.factor}</div>
            <div class="factor-detail">${f.detail}</div>
          </div>
        </div>`).join('')}
      </div>
    </div>` : ''}

    <!-- Recommendations -->
    <div class="card" style="margin-bottom:1.5rem">
      <div class="card-title"><div class="card-icon">💊</div>${t('recs_title')}</div>
      ${buildRecs(r.recommendations)}
    </div>

    <!-- Hospital Finder -->
    <div class="card">
      <div class="card-title"><div class="card-icon">🏥</div>${t('hospital_title')}</div>
      <p style="color:var(--text-secondary);font-size:0.87rem;margin-bottom:1rem">
        We recommend consulting a specialist. Find cancer care hospitals near you.
      </p>
      <button class="btn btn-primary btn-sm" onclick="detectLocationAndFindHospitals('hospital-list-p1')">
        📍 ${t('detect_loc')}
      </button>
      <div id="hospital-list-p1" style="margin-top:1.25rem"></div>
      <div id="booking-actions" style="margin-top:1rem"></div>
    </div>

  </div>`;
}
