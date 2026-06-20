// ============================================================
// page2.js — FNA Wisconsin Dataset Prediction
// ============================================================

const FNA_FIELDS = [
  // mean values
  {key:'radius_mean',       label:'Radius (mean)',       min:6,  max:30,  step:0.01, def:14.13},
  {key:'texture_mean',      label:'Texture (mean)',      min:9,  max:40,  step:0.01, def:19.29},
  {key:'perimeter_mean',    label:'Perimeter (mean)',    min:40, max:200, step:0.1,  def:91.97},
  {key:'area_mean',         label:'Area (mean)',         min:140,max:2500,step:1,    def:654.89},
  {key:'smoothness_mean',   label:'Smoothness (mean)',   min:0.05,max:0.17,step:0.001,def:0.096},
  {key:'compactness_mean',  label:'Compactness (mean)',  min:0.02,max:0.35,step:0.001,def:0.104},
  {key:'concavity_mean',    label:'Concavity (mean)',    min:0,  max:0.43, step:0.001,def:0.089},
  {key:'concave_points_mean',label:'Concave Points (mean)',min:0,max:0.2,step:0.001,def:0.049},
  {key:'symmetry_mean',     label:'Symmetry (mean)',     min:0.1,max:0.3,  step:0.001,def:0.181},
  {key:'fractal_dim_mean',  label:'Fractal Dim (mean)',  min:0.05,max:0.1, step:0.0001,def:0.063},
  // se values
  {key:'radius_se',         label:'Radius (SE)',         min:0.1,max:3,    step:0.001,def:0.405},
  {key:'texture_se',        label:'Texture (SE)',        min:0.3,max:5,    step:0.01, def:1.217},
  {key:'perimeter_se',      label:'Perimeter (SE)',      min:0.7,max:22,   step:0.01, def:2.866},
  {key:'area_se',           label:'Area (SE)',           min:6,  max:550,  step:0.1,  def:40.34},
  {key:'smoothness_se',     label:'Smoothness (SE)',     min:0.001,max:0.03,step:0.0001,def:0.007},
  {key:'compactness_se',    label:'Compactness (SE)',    min:0.002,max:0.14,step:0.001,def:0.025},
  {key:'concavity_se',      label:'Concavity (SE)',      min:0,  max:0.4,  step:0.001,def:0.032},
  {key:'concave_pts_se',    label:'Concave Pts (SE)',    min:0,  max:0.05, step:0.0001,def:0.012},
  {key:'symmetry_se',       label:'Symmetry (SE)',       min:0.007,max:0.08,step:0.001,def:0.021},
  {key:'fractal_dim_se',    label:'Fractal Dim (SE)',    min:0.0009,max:0.03,step:0.0001,def:0.004},
  // worst values
  {key:'radius_worst',      label:'Radius (worst)',      min:7,  max:37,   step:0.01, def:16.27},
  {key:'texture_worst',     label:'Texture (worst)',     min:12, max:50,   step:0.01, def:25.68},
  {key:'perimeter_worst',   label:'Perimeter (worst)',   min:50, max:250,  step:0.1,  def:107.26},
  {key:'area_worst',        label:'Area (worst)',        min:185,max:4250, step:1,    def:880.58},
  {key:'smoothness_worst',  label:'Smoothness (worst)',  min:0.07,max:0.22,step:0.001,def:0.132},
  {key:'compactness_worst', label:'Compactness (worst)', min:0.02,max:1.06,step:0.001,def:0.254},
  {key:'concavity_worst',   label:'Concavity (worst)',   min:0,  max:1.25, step:0.001,def:0.272},
  {key:'concave_pts_worst', label:'Concave Pts (worst)', min:0,  max:0.29, step:0.001,def:0.115},
  {key:'symmetry_worst',    label:'Symmetry (worst)',    min:0.15,max:0.66,step:0.001,def:0.290},
  {key:'fractal_dim_worst', label:'Fractal Dim (worst)', min:0.055,max:0.21,step:0.0001,def:0.084},
];

function renderPage2() {
  document.getElementById('app').innerHTML = `
  ${buildNavbar()}
  <div class="page-hero">
    <div class="hero-badge">🧬 ${t('p2_badge')}</div>
    <h1>${t('p2_title')}</h1>
    <p>${t('p2_subtitle')}</p>
  </div>
  <div class="page-content">
    ${buildDisclaimer()}

    <!-- Stats Row -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-value">95%+</div>
        <div class="stat-label">Model Accuracy</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">569</div>
        <div class="stat-label">Training Samples</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">30</div>
        <div class="stat-label">Features Analysed</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">RF</div>
        <div class="stat-label">Random Forest Model</div>
      </div>
    </div>

    <!-- Sample Loaders -->
    <div class="card" style="margin-bottom:1.25rem">
      <div class="card-title"><div class="card-icon">📂</div>Quick Load Sample Data</div>
      <p style="color:var(--text-secondary);font-size:0.87rem;margin-bottom:1rem">
        Don't have FNA data? Load a pre-filled example to see how the model works.
      </p>
      <div style="display:flex;gap:0.75rem;flex-wrap:wrap">
        <button class="btn btn-success btn-sm" onclick="loadSampleFNA('benign')">
          🟢 ${t('p2_load_ben')}
        </button>
        <button class="btn btn-sm" style="background:linear-gradient(135deg,#dc2626,#ef4444);color:#fff"
                onclick="loadSampleFNA('malignant')">
          🔴 ${t('p2_load_mal')}
        </button>
      </div>
    </div>

    <!-- Input Fields -->
    <div class="card" style="margin-bottom:1.5rem">
      <div class="card-title"><div class="card-icon">🔢</div>Cell Nucleus Measurements (30 Features)</div>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin-bottom:1rem">
        <span style="font-size:0.78rem;font-weight:600;padding:0.25rem 0.75rem;background:rgba(16,185,129,0.1);color:var(--success);border-radius:var(--r-full)">Mean (1–10)</span>
        <span style="font-size:0.78rem;font-weight:600;padding:0.25rem 0.75rem;background:rgba(59,130,246,0.1);color:var(--info);border-radius:var(--r-full)">Standard Error (11–20)</span>
        <span style="font-size:0.78rem;font-weight:600;padding:0.25rem 0.75rem;background:rgba(239,68,68,0.1);color:var(--danger);border-radius:var(--r-full)">Worst (21–30)</span>
      </div>
      <div class="fna-input-grid" id="fna-grid">
        ${FNA_FIELDS.map((f,i) => {
          const group = i < 10 ? 'var(--success)' : i < 20 ? 'var(--info)' : 'var(--danger)';
          return `
          <div class="fna-field">
            <label style="color:${group}">${i+1}. ${f.label}</label>
            <input type="number" id="fna-${f.key}"
              min="${f.min}" max="${f.max}" step="${f.step}"
              value="${f.def}" placeholder="${f.def}">
          </div>`;
        }).join('')}
      </div>
    </div>

    <!-- Action Buttons -->
    <div style="display:flex;gap:1rem;flex-wrap:wrap;justify-content:center;margin-bottom:2rem">
      <button class="btn btn-primary btn-lg" onclick="runFNAPredict()">
        🧬 ${t('p2_predict')}
      </button>
      <button class="btn btn-outline" onclick="resetFNA()">
        ↺ ${t('p2_reset')}
      </button>
    </div>

    <!-- Results -->
    <div id="p2-results"></div>
  </div>`;
}

async function loadSampleFNA(type) {
  try {
    const data = await apiGet(`/sample-fna/${type}`);
    FNA_FIELDS.forEach((f, i) => {
      const el = document.getElementById(`fna-${f.key}`);
      if (el) el.value = data.features[i];
    });
    showToast(`Loaded sample ${type} values`, 'success');
  } catch(e) {
    showToast('Could not load sample data: ' + e.message, 'error');
  }
}

function resetFNA() {
  FNA_FIELDS.forEach(f => {
    const el = document.getElementById(`fna-${f.key}`);
    if (el) el.value = f.def;
  });
  document.getElementById('p2-results').innerHTML = '';
}

async function runFNAPredict() {
  const features = FNA_FIELDS.map(f => {
    const el = document.getElementById(`fna-${f.key}`);
    return parseFloat(el?.value || f.def) || f.def;
  });

  const resultsDiv = document.getElementById('p2-results');
  resultsDiv.innerHTML = loadingHTML();
  resultsDiv.scrollIntoView({ behavior:'smooth', block:'start' });

  try {
    const result = await apiPost('/predict/fna', { features });
    renderFNAResult(result, resultsDiv);
  } catch(e) {
    resultsDiv.innerHTML = `<div class="card" style="border-color:var(--danger)">
      <p style="color:var(--danger)">❌ ${t('error')}: ${e.message}</p>
    </div>`;
  }
}

function renderFNAResult(r, container) {
  const isMal   = r.is_malignant;
  const resColor = isMal ? 'var(--danger)' : 'var(--success)';
  const resIcon  = isMal ? '🔴' : '🟢';
  const sevColors = { Low:'#10b981', Moderate:'#f59e0b', High:'#ef4444' };
  const sevColor  = sevColors[r.severity] || '#6060a0';

  container.innerHTML = `
  <div class="result-container">
    <div class="section-header">
      <h2>🧬 ${t('p2_result')}</h2>
      <div class="section-divider"></div>
    </div>

    <!-- Main Result Banner -->
    <div class="card" style="margin-bottom:1.5rem;
         border-color:${resColor};
         background:linear-gradient(135deg, ${isMal?'rgba(239,68,68,0.08)':'rgba(16,185,129,0.08)'}, var(--bg-card))">
      <div style="text-align:center;padding:1rem 0">
        <div style="font-size:3rem;margin-bottom:0.5rem">${resIcon}</div>
        <div style="font-family:'Outfit',sans-serif;font-size:1.8rem;font-weight:800;color:${resColor}">
          ${isMal ? t('p2_cancer') : t('p2_nocancer')}
        </div>
        <div style="color:var(--text-secondary);margin-top:0.5rem;font-size:0.9rem">
          Model Prediction: <strong style="color:${resColor}">${r.prediction}</strong>
        </div>
      </div>
    </div>

    <!-- Probability + Severity -->
    <div class="grid-2" style="margin-bottom:1.5rem">

      <!-- Probability Bars -->
      <div class="card">
        <div class="card-title"><div class="card-icon">📊</div>Probability Breakdown</div>
        <div style="margin-bottom:1rem">
          <div style="display:flex;justify-content:space-between;margin-bottom:0.4rem;font-size:0.85rem">
            <span>🟢 ${t('p2_benign_prob')}</span>
            <strong style="color:var(--success)">${r.benign_probability}%</strong>
          </div>
          <div class="feature-bar-track">
            <div class="feature-bar-fill" style="width:${r.benign_probability}%;background:linear-gradient(90deg,#059669,#10b981)"></div>
          </div>
        </div>
        <div>
          <div style="display:flex;justify-content:space-between;margin-bottom:0.4rem;font-size:0.85rem">
            <span>🔴 ${t('p2_malignant_prob')}</span>
            <strong style="color:var(--danger)">${r.malignant_probability}%</strong>
          </div>
          <div class="feature-bar-track">
            <div class="feature-bar-fill" style="width:${r.malignant_probability}%;background:linear-gradient(90deg,#dc2626,#ef4444)"></div>
          </div>
        </div>
        <div style="margin-top:1.25rem;padding:0.75rem;background:var(--bg-glass);border-radius:var(--r-sm)">
          <div style="font-size:0.82rem;color:var(--text-secondary)">Model Confidence</div>
          <div style="font-size:1.2rem;font-weight:700;color:${resColor}">
            ${Math.max(r.benign_probability, r.malignant_probability)}% confident
          </div>
        </div>
      </div>

      <!-- Severity Ring -->
      <div class="card">
        <div class="card-title"><div class="card-icon">⚡</div>${t('p2_severity')}</div>
        ${buildSeverityRing(r.severity_score, r.severity, sevColor)}
        <div style="text-align:center">
          <span style="font-size:0.85rem;color:var(--text-secondary)">
            ${r.severity === 'Low' ? 'Low concern. Regular monitoring recommended.' :
              r.severity === 'Moderate' ? 'Moderate concern. Clinical evaluation advised.' :
              'High concern. Urgent medical consultation required.'}
          </span>
        </div>
      </div>
    </div>

    <!-- Feature Importance -->
    <div class="card" style="margin-bottom:1.5rem">
      <div class="card-title"><div class="card-icon">📈</div>${t('p2_features')}</div>
      <p style="color:var(--text-secondary);font-size:0.85rem;margin-bottom:1.25rem">
        These are the cell features that most influenced this prediction:
      </p>
      ${buildFeatureBars(r.feature_impacts)}
      ${r.explanations && r.explanations.length ? `
      <div style="margin-top:1.25rem;padding:1rem;background:var(--bg-glass);border-radius:var(--r-md)">
        <div style="font-weight:600;margin-bottom:0.5rem;font-size:0.9rem">💡 Interpretation:</div>
        ${r.explanations.map(e=>`<div style="font-size:0.83rem;color:var(--text-secondary);margin-bottom:0.35rem">• ${e}</div>`).join('')}
      </div>` : ''}
    </div>

    <!-- Healthy Routine -->
    <div class="card">
      <div class="card-title"><div class="card-icon">🌿</div>${t('p2_routine')}</div>
      ${buildRecs(r.routine_suggestions)}
    </div>
  </div>`;
}
