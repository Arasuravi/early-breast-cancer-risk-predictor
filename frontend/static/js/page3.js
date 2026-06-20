// ============================================================
// page3.js — Awareness & Self-Testing Guide
// ============================================================

let activeTab = 'about';

function renderPage3() {
  document.getElementById('app').innerHTML = `
  ${buildNavbar()}
  <div class="page-hero">
    <div class="hero-badge">📚 ${t('p3_badge')}</div>
    <h1>${t('p3_title')}</h1>
    <p>${t('p3_subtitle')}</p>
  </div>
  <div class="page-content">
    ${buildDisclaimer()}

    <!-- Tabs -->
    <div class="tab-list">
      <button class="tab-btn ${activeTab==='about'?'active':''}"   onclick="switchTab('about')">   ℹ️ ${t('p3_tab1')}</button>
      <button class="tab-btn ${activeTab==='selfexam'?'active':''}" onclick="switchTab('selfexam')">🤲 ${t('p3_tab2')}</button>
      <button class="tab-btn ${activeTab==='tips'?'active':''}"    onclick="switchTab('tips')">    💚 ${t('p3_tab3')}</button>
      <button class="tab-btn ${activeTab==='faq'?'active':''}"     onclick="switchTab('faq')">     ❓ ${t('p3_tab4')}</button>
    </div>

    <div id="tab-content">
      ${renderTabContent(activeTab)}
    </div>
  </div>`;
}

function switchTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.tab-btn').forEach((b,i) => {
    const tabs = ['about','selfexam','tips','faq'];
    b.classList.toggle('active', tabs[i] === tab);
  });
  const tc = document.getElementById('tab-content');
  tc.style.opacity = '0';
  setTimeout(() => {
    tc.innerHTML = renderTabContent(tab);
    tc.style.opacity = '1';
    tc.style.transition = 'opacity 0.3s ease';
  }, 150);
}

function renderTabContent(tab) {
  switch(tab) {
    case 'about':    return renderAboutTab();
    case 'selfexam': return renderSelfExamTab();
    case 'tips':     return renderTipsTab();
    case 'faq':      return renderFAQTab();
    default:         return renderAboutTab();
  }
}

// ── Tab 1: About Breast Cancer ────────────────────────────────
function renderAboutTab() {
  return `
  <!-- Key Stats -->
  <div class="stats-grid" style="margin-bottom:2rem">
    <div class="stat-card">
      <div class="stat-value">1 in 8</div>
      <div class="stat-label">Women develop breast cancer in their lifetime</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">99%</div>
      <div class="stat-label">5-year survival rate when caught early (Stage I)</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">2.3M</div>
      <div class="stat-label">New cases diagnosed globally each year</div>
    </div>
    <div class="stat-card">
      <div class="stat-value">40+</div>
      <div class="stat-label">Age at which annual mammograms are recommended</div>
    </div>
  </div>

  <!-- What is breast cancer -->
  <div class="card" style="margin-bottom:1.25rem">
    <div class="card-title"><div class="card-icon">🔬</div>What is Breast Cancer?</div>
    <p style="color:var(--text-secondary);font-size:0.9rem;line-height:1.8;margin-bottom:1rem">
      Breast cancer occurs when cells in the breast grow out of control and form a tumour. 
      It can begin in different parts of the breast — the ducts (ductal carcinoma), the lobules 
      (lobular carcinoma), or other tissues. It can be invasive (spreading) or non-invasive (in situ).
    </p>
    <p style="color:var(--text-secondary);font-size:0.9rem;line-height:1.8">
      Most breast cancers are <strong style="color:var(--text-primary)">not hereditary</strong> — 
      only 5–10% are linked to inherited gene mutations (BRCA1/BRCA2). 
      The vast majority are caused by a combination of lifestyle, hormonal, and environmental factors.
    </p>
  </div>

  <!-- Types -->
  <div class="section-header"><h2>Types of Breast Cancer</h2><div class="section-divider"></div></div>
  <div class="grid-2" style="margin-bottom:1.5rem">
    ${[
      ['🔵','Ductal Carcinoma In Situ (DCIS)','Non-invasive. Abnormal cells in the milk ducts, have not spread. Highly treatable (near 100% survival rate).'],
      ['🟠','Invasive Ductal Carcinoma (IDC)','The most common type (70–80% of cases). Cancer starts in the duct and invades surrounding tissue.'],
      ['🟣','Invasive Lobular Carcinoma (ILC)','Starts in lobules (milk-producing glands). Often less distinct on mammograms.'],
      ['🔴','Inflammatory Breast Cancer (IBC)','Rare but aggressive. Causes redness, swelling, warmth. No distinct lump. Requires immediate care.'],
    ].map(([icon,name,desc])=>`
    <div class="info-box">
      <div class="info-box-icon">${icon}</div>
      <div><h4>${name}</h4><p>${desc}</p></div>
    </div>`).join('')}
  </div>

  <!-- Warning Signs -->
  <div class="section-header"><h2>⚠️ Warning Signs to Watch For</h2><div class="section-divider"></div></div>
  <div class="grid-2" style="margin-bottom:1.5rem">
    ${[
      ['🔴','New lump or mass','A painless, hard lump with irregular edges is most likely cancerous, but lumps can also be tender or soft.'],
      ['🟡','Skin changes','Dimpling, puckering, redness, or "orange peel" texture on the breast skin.'],
      ['🟡','Nipple changes','Nipple inversion (turning inward), unusual discharge (especially bloody), or skin changes around the nipple.'],
      ['🟠','Breast swelling','Swelling of all or part of the breast, even if no distinct lump is felt.'],
      ['🟡','Breast pain','Although pain is more often from benign causes, persistent unexplained pain should be evaluated.'],
      ['🔴','Armpit lump','Enlarged lymph nodes in the armpit can indicate cancer has spread beyond the breast.'],
    ].map(([dot,title,desc])=>`
    <div class="step-card">
      <div style="font-size:1.4rem;flex-shrink:0">${dot}</div>
      <div class="step-content"><h4>${title}</h4><p>${desc}</p></div>
    </div>`).join('')}
  </div>

  <!-- Risk Factors Overview -->
  <div class="card">
    <div class="card-title"><div class="card-icon">📋</div>Key Risk Factors</div>
    <div class="grid-2">
      <div>
        <div style="font-weight:600;color:var(--danger);margin-bottom:0.5rem;font-size:0.88rem">⬆️ Higher Risk</div>
        ${['Age 50+','Family history of breast/ovarian cancer','BRCA1 or BRCA2 mutations','Previous breast cancer diagnosis',
           'Dense breast tissue','Long-term HRT use','Chest radiation before age 30'].map(r=>
          `<div style="font-size:0.84rem;color:var(--text-secondary);padding:0.35rem 0;border-bottom:1px solid var(--border)">• ${r}</div>`
        ).join('')}
      </div>
      <div>
        <div style="font-weight:600;color:var(--success);margin-bottom:0.5rem;font-size:0.88rem">⬇️ Lower Risk / Protective</div>
        ${['Regular physical exercise','Maintaining healthy body weight','Limiting alcohol consumption',
           'Not smoking','Breastfeeding (if possible)','Annual mammograms for early detection',
           'Healthy diet rich in vegetables'].map(r=>
          `<div style="font-size:0.84rem;color:var(--text-secondary);padding:0.35rem 0;border-bottom:1px solid var(--border)">✓ ${r}</div>`
        ).join('')}
      </div>
    </div>
  </div>`;
}

// ── Tab 2: Self-Examination Guide ─────────────────────────────
function renderSelfExamTab() {
  const steps = [
    { when: 'When to Self-Examine',
      icon: '📅',
      title: 'Timing',
      desc: 'Perform monthly exams <strong>7–10 days after your period starts</strong> (when breasts are least tender). If post-menopausal, choose the same day each month — for example, the 1st.' },
    { icon:'🪞', title:'Step 1 — Visual Check (Mirror, Arms Down)',
      desc:'Stand in front of a mirror with shoulders straight and arms at your sides. Look for: changes in size/shape, dimpling or puckering of skin, nipple changes (inversion, discharge), redness or a rash.' },
    { icon:'💪', title:'Step 2 — Visual Check (Arms Raised)',
      desc:'Raise both arms above your head. Repeat the visual check, looking for the same signs. This position brings out subtle changes in breast shape.' },
    { icon:'🛁', title:'Step 3 — Lying Down',
      desc:'Lie down and place your right arm behind your head. Use your left hand to feel your right breast. Use a firm, smooth circular motion (about the size of a coin) covering the entire breast from armpit to cleavage and from collarbone to the top of your abdomen.' },
    { icon:'🚿', title:'Step 4 — Standing or in Shower',
      desc:'Many women find the best time to examine their breasts is when the skin is wet and slippery. Use the same circular technique as in Step 3. Ensure you feel from armpit to collarbone.' },
    { icon:'🤏', title:'Step 5 — Check the Nipple',
      desc:'Gently squeeze each nipple between your fingers. Check for any discharge (fluid). A small amount of clear or milky discharge in non-breastfeeding women is often normal; bloody or spontaneous discharge is not.' },
    { icon:'🤲', title:'Step 6 — Check the Armpit',
      desc:'With your arm relaxed by your side, feel under your armpit for any lumps or enlarged lymph nodes. Breast tissue extends into the armpit, so this is an important part of the exam.' },
    { icon:'📝', title:'Step 7 — Record and Act',
      desc:'Know what is normal for your body. If you notice anything new or different — a new lump, change in appearance, or discharge — <strong>consult your doctor promptly</strong>. Don\'t panic; most lumps are benign, but early evaluation is key.' },
  ];

  return `
  <div class="card" style="margin-bottom:1.5rem;background:linear-gradient(135deg,rgba(233,30,140,0.06),var(--bg-card))">
    <div class="card-title"><div class="card-icon">🤲</div>Breast Self-Examination (BSE) Guide</div>
    <p style="color:var(--text-secondary);font-size:0.9rem;line-height:1.8">
      Regular self-examination helps you understand your normal breast tissue so you can detect changes early.
      It takes only <strong style="color:var(--primary-light)">5 minutes per month</strong> and could save your life.
    </p>
  </div>

  <div style="display:flex;flex-direction:column;gap:0.85rem">
    ${steps.map((s,i)=>`
    <div class="step-card" style="animation-delay:${i*0.08}s">
      <div class="step-number">${i < 1 ? s.icon : i}</div>
      <div class="step-content">
        <h4>${s.title}</h4>
        <p>${s.desc}</p>
      </div>
    </div>`).join('')}
  </div>

  <!-- When to See a Doctor -->
  <div class="card" style="margin-top:1.5rem;border-color:var(--warning)">
    <div class="card-title" style="color:var(--warning)"><div class="card-icon">⚠️</div>When to See a Doctor</div>
    <div class="grid-2">
      ${[
        'A new lump or thickening in the breast or armpit',
        'Any change in the size, shape, or feel of the breast',
        'Nipple discharge (especially bloody or spontaneous)',
        'Skin changes: dimpling, puckering, redness, rash',
        'Nipple inversion that is new or has changed',
        'Persistent breast or armpit pain with no obvious cause',
      ].map(s=>`<div class="rec-item"><span class="rec-dot">🚨</span>${s}</div>`).join('')}
    </div>
  </div>`;
}

// ── Tab 3: Preventive Tips ────────────────────────────────────
function renderTipsTab() {
  const tips = [
    { cat:'🥗 Diet & Nutrition', items:[
      'Eat 5+ servings of fruits and vegetables daily',
      'Choose whole grains over refined carbohydrates',
      'Include omega-3 rich foods: salmon, walnuts, flaxseeds',
      'Limit red and processed meats',
      'Stay hydrated — aim for 8 glasses of water per day',
      'Eat soy foods in moderation (tofu, edamame)',
      'Maintain a healthy body weight (BMI 18.5–24.9)',
    ]},
    { cat:'🏃‍♀️ Physical Activity', items:[
      'Aim for 150+ minutes of moderate exercise per week',
      'Include strength training 2 days per week',
      'Even brisk walking 30 min/day reduces risk by up to 18%',
      'Reduce sedentary time — take standing/walking breaks',
      'Yoga and meditation help reduce cortisol levels',
    ]},
    { cat:'🚫 Avoid Risk Factors', items:[
      'Limit alcohol to 1 drink per day or less — ideally none',
      'Quit smoking — smoking is linked to higher breast cancer risk',
      'Avoid unnecessary hormone replacement therapy',
      'Reduce exposure to environmental toxins and pesticides',
      'Minimise unnecessary medical radiation exposure',
    ]},
    { cat:'🏥 Screening & Early Detection', items:[
      'Annual mammograms recommended from age 40',
      'Clinical breast exam by doctor every 1–3 years (20s–30s), annually after 40',
      'Monthly breast self-examination',
      'If BRCA+: discuss MRI screening and risk-reduction options with doctor',
      'Know your personal risk factors and family history',
    ]},
    { cat:'😴 Lifestyle & Wellbeing', items:[
      'Get 7–9 hours of quality sleep nightly',
      'Manage chronic stress through mindfulness, therapy, or yoga',
      'Breastfeed if possible — shown to reduce breast cancer risk',
      'Maintain social connections and emotional health',
      'Consider annual wellness checkups with your primary care doctor',
    ]},
  ];

  return `
  <div class="grid-2">
    ${tips.map(tip=>`
    <div class="card">
      <div class="card-title" style="font-size:1rem">
        <div></div>${tip.cat}
      </div>
      <div class="rec-list">
        ${tip.items.map(item=>`
        <div class="rec-item">
          <span class="rec-dot">✓</span>${item}
        </div>`).join('')}
      </div>
    </div>`).join('')}
  </div>

  <!-- Screening Schedule -->
  <div class="card" style="margin-top:1.5rem">
    <div class="card-title"><div class="card-icon">📅</div>Recommended Screening Schedule</div>
    <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:0.87rem">
        <thead>
          <tr style="border-bottom:1px solid var(--border)">
            <th style="text-align:left;padding:0.75rem;color:var(--primary-light)">Age Group</th>
            <th style="text-align:left;padding:0.75rem;color:var(--primary-light)">Breast Self-Exam</th>
            <th style="text-align:left;padding:0.75rem;color:var(--primary-light)">Clinical Exam</th>
            <th style="text-align:left;padding:0.75rem;color:var(--primary-light)">Mammogram</th>
          </tr>
        </thead>
        <tbody>
          ${[
            ['20s–30s','Monthly','Every 1–3 years','Not routinely recommended (consult doctor)'],
            ['40–49','Monthly','Annually','Annually (discuss with doctor)'],
            ['50–74','Monthly','Annually','Every 1–2 years (standard recommendation)'],
            ['75+','Monthly','Annually','Based on individual health & risk'],
          ].map(([age,bse,ce,mammo])=>`
          <tr style="border-bottom:1px solid var(--border)">
            <td style="padding:0.75rem;font-weight:600;color:var(--primary-light)">${age}</td>
            <td style="padding:0.75rem;color:var(--text-secondary)">${bse}</td>
            <td style="padding:0.75rem;color:var(--text-secondary)">${ce}</td>
            <td style="padding:0.75rem;color:var(--text-secondary)">${mammo}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

// ── Tab 4: FAQs ───────────────────────────────────────────────
const FAQS = [
  { q:'Is every breast lump cancerous?',
    a:'No. The vast majority of breast lumps are benign (non-cancerous). Common benign causes include cysts, fibroadenomas, and lipomas. However, any new or changing lump should be evaluated by a doctor — don\'t try to self-diagnose.' },
  { q:'Can men get breast cancer?',
    a:'Yes, though it is rare. Male breast cancer accounts for about 1% of all breast cancers. Men with a family history, BRCA2 gene mutation, or Klinefelter syndrome are at higher risk. The same warning signs apply.' },
  { q:'At what age should I start mammograms?',
    a:'Most guidelines recommend beginning annual mammograms at age 40–50. If you have a family history of breast cancer or a genetic mutation, your doctor may recommend starting earlier or adding MRI scans.' },
  { q:'Does a breast cancer diagnosis mean I need chemotherapy?',
    a:'Not necessarily. Treatment depends on the type, stage, and grade of cancer, as well as your overall health. Options include surgery (lumpectomy or mastectomy), radiation, hormone therapy, targeted therapy, immunotherapy, and chemotherapy — or a combination.' },
  { q:'Is breast cancer hereditary?',
    a:'About 5–10% of breast cancers are hereditary, linked to mutations in BRCA1, BRCA2, or other genes. If you have multiple first-degree relatives with breast or ovarian cancer, genetic counselling and testing may be recommended.' },
  { q:'Can I reduce my risk if I have a family history?',
    a:'Yes. Lifestyle changes (exercise, healthy weight, limited alcohol) reduce risk even for those with family history. High-risk individuals may discuss chemoprevention medications (tamoxifen, raloxifene), increased screening frequency, or preventive surgery with their doctors.' },
  { q:'Is this AI tool a substitute for medical advice?',
    a:'Absolutely not. This tool provides educational information and a general risk screening based on your inputs. It cannot and does not diagnose cancer. Only a qualified healthcare professional with clinical exams and imaging can diagnose breast cancer.' },
  { q:'What is a mammogram and does it hurt?',
    a:'A mammogram is a low-dose X-ray of the breast. It can detect tumours that cannot yet be felt. It may cause temporary discomfort from compression of the breast, but only for a few seconds per image. It is generally not described as painful.' },
  { q:'What does "dense breasts" mean?',
    a:'Dense breasts have more glandular and connective tissue than fatty tissue. Density is seen on a mammogram and increases cancer risk while also making mammograms harder to read. Women with dense breasts may need additional ultrasound or MRI screening.' },
  { q:'Can I breastfeed after breast cancer treatment?',
    a:'If you had surgery on one breast, it may still be possible to breastfeed from the other. After chemotherapy or radiation, it depends on the specific treatment. Discuss with your oncologist and a lactation consultant before making a decision.' },
];

function renderFAQTab() {
  return `
  <div style="margin-bottom:1rem">
    <p style="color:var(--text-secondary);font-size:0.9rem">
      Common questions about breast cancer, screening, and early detection.
    </p>
  </div>
  ${FAQS.map((faq,i)=>`
  <div class="faq-item" id="faq-${i}">
    <div class="faq-question" onclick="toggleFAQ(${i})">
      <span>${faq.q}</span>
      <span class="faq-icon">▾</span>
    </div>
    <div class="faq-answer">${faq.a}</div>
  </div>`).join('')}`;
}

function toggleFAQ(i) {
  const item = document.getElementById(`faq-${i}`);
  item.classList.toggle('open');
}
