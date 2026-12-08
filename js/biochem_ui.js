/**
 * Interfaz Interactiva de Bioquímica QFB
 * Simuladores visuales (Krebs, CTE/Fosforilación, Carbohidratos) + Repaso SM-2.
 */
(function (root) {
  'use strict';

  let initialized = false;
  let activeSubtab = 'krebs';

  // Estado Ciclo de Krebs
  let krebsStepIndex = 0;
  let krebsMetaboliteId = 'citrate';
  let krebsMode = 'explore'; // 'explore' | 'reconstruct'
  let krebsMultiplier = 1;
  let krebsChallenge = null;
  let krebsCompareMode = false;
  let krebsShowH = true;
  let krebsAutoRotate = true;
  let krebsViewer = null;
  let krebsAtomInfo = null;

  // Estado CTE
  let etcDonor = 'nadh'; // 'nadh' | 'fadh2'
  let etcPerturbationId = 'none';
  let etcDiagTarget = null;
  let etcDiagFeedback = '';
  let atpRotationStep = 0; // 0, 1, 2 (rotación de 120° de subunidad gamma)

  // Estado Carbohidratos
  let selectedMonoId = 'glucose';
  let carbsFilter = 'all'; // 'all' | 'reducing' | 'non-reducing'

  // Estado Repaso SM-2
  let reviewTopic = 'all';
  let sessionQueue = [];
  let sessionIndex = 0;
  let sessionHintsUsed = 0;
  let sessionAnswered = false;
  let sessionLastCorrect = false;
  let sessionStats = { correct: 0, total: 0 };

  const $ = id => document.getElementById(id);

  function init() {
    if (initialized) return;
    const container = $('biochemRoot');
    if (!container || typeof BIOCHEM_DATA === 'undefined') return;
    initialized = true;
    render();
  }

  function render() {
    const container = $('biochemRoot');
    if (!container) return;

    const dueCount =
      typeof LearningEngine !== 'undefined'
        ? LearningEngine.getTopicStats(BIOCHEM_DATA.BIOCHEM_CARDS).dueCount
        : 0;

    container.innerHTML = `
      <div class="biochem-subnav" role="tablist" aria-label="Módulos de Bioquímica">
        <button class="biochem-subbtn ${activeSubtab === 'krebs' ? 'active' : ''}" data-sub="krebs">
          🔄 Ciclo de Krebs
        </button>
        <button class="biochem-subbtn ${activeSubtab === 'etc' ? 'active' : ''}" data-sub="etc">
          ⚡ Cadena Respiratoria y ATP
        </button>
        <button class="biochem-subbtn ${activeSubtab === 'carbs' ? 'active' : ''}" data-sub="carbs">
          🧬 Carbohidratos
        </button>
        <button class="biochem-subbtn ${activeSubtab === 'review' ? 'active' : ''}" data-sub="review">
          🧠 Repaso Inteligente (SM-2)
          ${dueCount > 0 ? `<span class="biochem-badge-count">${dueCount}</span>` : ''}
        </button>
      </div>
      <div id="biochemStage"></div>
    `;

    container.querySelectorAll('.biochem-subbtn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeSubtab = btn.dataset.sub;
        render();
      });
    });

    if (activeSubtab === 'krebs') renderKrebs($('biochemStage'));
    else if (activeSubtab === 'etc') renderETC($('biochemStage'));
    else if (activeSubtab === 'carbs') renderCarbs($('biochemStage'));
    else renderReview($('biochemStage'));
  }

  /* ────────────────────────────────────────────────────────────
   * 1. SIMULADOR DEL CICLO DE KREBS
   * ──────────────────────────────────────────────────────────── */
  function buildKrebsChallenge() {
    const step = BIOCHEM_DATA.KREBS_CYCLE.steps[krebsStepIndex];
    const allSteps = BIOCHEM_DATA.KREBS_CYCLE.steps;
    const modeIdx = krebsStepIndex % 3; // 0: enzima, 1: producto, 2: cofactores/energía

    let prompt = '';
    let correctText = '';
    let options = [];

    if (modeIdx === 0) {
      correctText = step.enzyme;
      const distractors = allSteps
        .filter(s => s.step !== step.step)
        .map(s => s.enzyme)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      options = [correctText, ...distractors].sort(() => Math.random() - 0.5);
      prompt = `Paso ${step.step}: ¿Qué enzima convierte ${step.substrate} en ${step.product}?`;
    } else if (modeIdx === 1) {
      correctText = step.product;
      const distractors = allSteps
        .filter(s => s.step !== step.step)
        .map(s => s.product)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      options = [correctText, ...distractors].sort(() => Math.random() - 0.5);
      prompt = `Paso ${step.step}: ¿Qué producto forma la ${step.enzyme} a partir de ${step.substrate}?`;
    } else {
      correctText = step.cofactorsOut.length ? step.cofactorsOut.join(' + ') : 'Ningún cofactor energético';
      const pool = [
        'NADH + H⁺ + CO₂',
        'FADH₂',
        'GTP (≡ ATP) + CoA-SH',
        'NADH + H⁺',
        'CoA-SH',
        'Ningún cofactor energético'
      ].filter(x => x !== correctText);
      const distractors = pool.sort(() => Math.random() - 0.5).slice(0, 3);
      options = [correctText, ...distractors].sort(() => Math.random() - 0.5);
      prompt = `Paso ${step.step} (${step.enzyme}): ¿Qué se libera principalmente en esta reacción?`;
    }

    return {
      step,
      prompt,
      correctText,
      options,
      answered: false,
      isCorrect: false
    };
  }

  function mountKrebs3D() {
    const canvas = $('krebs3dCanvas');
    if (!canvas || typeof Mol3D === 'undefined' || typeof KREBS_3D === 'undefined') return;
    if (krebsViewer) {
      krebsViewer.destroy();
      krebsViewer = null;
    }
    const meta = BIOCHEM_DATA.KREBS_METABOLITES.find(m => m.id === krebsMetaboliteId) || BIOCHEM_DATA.KREBS_METABOLITES[3];
    const nextMeta = BIOCHEM_DATA.KREBS_METABOLITES.find(m => m.id === meta.next);

    const buildMolObj = m => {
      const geom = KREBS_3D[m.id];
      if (!geom) return null;
      return { atoms: geom.atoms, bonds: geom.bonds, label: `${m.name} (${m.carbons}C)` };
    };

    const list = krebsCompareMode && nextMeta ? [buildMolObj(meta), buildMolObj(nextMeta)] : [buildMolObj(meta)];
    krebsViewer = new Mol3D.Mol3DViewer(canvas, {
      state: {
        rot: Mol3D.createViewState().rot,
        zoom: 1,
        showH: krebsShowH,
        autoRotate: krebsAutoRotate
      },
      onAtomTap: info => {
        krebsAtomInfo = info;
        const readout = $('krebsAtomReadout');
        if (readout) {
          readout.innerHTML = info
            ? `<strong>${info.name} (${info.element}):</strong> ${info.role}`
            : 'Toca un átomo para identificar su grupo funcional, o arrastra para girar en 3D.';
        }
      }
    });
    krebsViewer.setMolecules(list, { resetView: false });
  }

  function renderKrebs(stage) {
    const data = BIOCHEM_DATA.KREBS_CYCLE;
    const step = data.steps[krebsStepIndex];
    const mult = krebsMultiplier;
    const meta = BIOCHEM_DATA.KREBS_METABOLITES.find(m => m.id === krebsMetaboliteId) || BIOCHEM_DATA.KREBS_METABOLITES[3];
    const nextMeta = BIOCHEM_DATA.KREBS_METABOLITES.find(m => m.id === meta.next);

    // Coordenadas basadas en el diagrama de referencia (Piruvato -> Acetil-CoA + Ciclo completo con cis-Aconitato)
    const nodes = [
      { id: 'pyruvate', label: 'Piruvato', x: 175, y: 26, w: 94, fill: '#f1f5f9', stroke: '#475569', stepIdx: 0 },
      { id: 'acetylcoa', label: 'Acetil-CoA', x: 175, y: 88, w: 102, fill: '#ffe4e6', stroke: '#e11d48', stepIdx: 0 },
      { id: 'oaa', label: 'Oxalacetato', x: 155, y: 152, w: 106, fill: '#dbeafe', stroke: '#2563eb', stepIdx: 0 },
      { id: 'citrate', label: 'Citrato', x: 295, y: 132, w: 86, fill: '#ffedd5', stroke: '#ea580c', stepIdx: 1 },
      { id: 'cisaconitate', label: 'cis-Aconitato', x: 405, y: 178, w: 106, fill: '#ffedd5', stroke: '#ea580c', stepIdx: 1 },
      { id: 'isocitrate', label: 'D-Isocitrato', x: 432, y: 242, w: 102, fill: '#ffedd5', stroke: '#ea580c', stepIdx: 2 },
      { id: 'akg', label: 'α-Cetoglutarato', x: 412, y: 316, w: 120, fill: '#dcfce7', stroke: '#16a34a', stepIdx: 3 },
      { id: 'succoa', label: 'Succinil-CoA', x: 350, y: 382, w: 108, fill: '#dbeafe', stroke: '#2563eb', stepIdx: 4 },
      { id: 'succinate', label: 'Succinato', x: 225, y: 404, w: 94, fill: '#dbeafe', stroke: '#2563eb', stepIdx: 5 },
      { id: 'fumarate', label: 'Fumarato', x: 106, y: 350, w: 92, fill: '#dbeafe', stroke: '#2563eb', stepIdx: 6 },
      { id: 'malate', label: 'L-Malato', x: 88, y: 248, w: 88, fill: '#dbeafe', stroke: '#2563eb', stepIdx: 7 }
    ];

    const svgNodes = nodes
      .map(n => {
        const isActive = n.id === krebsMetaboliteId;
        const isNext = krebsCompareMode && nextMeta && n.id === nextMeta.id;
        return `
          <g class="krebs-node ${isActive ? 'active' : ''}" data-meta="${n.id}" data-step="${n.stepIdx}">
            <rect x="${n.x - n.w / 2}" y="${n.y - 15}" width="${n.w}" height="30" rx="8"
                  fill="${isActive ? '#0ea5e9' : isNext ? '#fef3c7' : n.fill}"
                  stroke="${isActive ? '#0369a1' : isNext ? '#d97706' : n.stroke}"
                  stroke-width="${isActive || isNext ? '2.6' : '1.6'}" />
            <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-size="11.5" font-weight="700"
                  fill="${isActive ? '#ffffff' : '#0f172a'}">${n.label}</text>
          </g>
        `;
      })
      .join('');

    let rightPanelHtml = '';
    if (krebsMode === 'explore') {
      rightPanelHtml = `
        <div class="step-detail-box">
          <h3>Paso ${step.step} de 8 · ${step.reactionType}</h3>
          <div class="detail-kv">
            <div><span>Sustrato</span><span>${step.substrate}</span></div>
            <div><span>Producto</span><span>${step.product}</span></div>
            <div><span>Enzima</span><span><strong>${step.enzyme}</strong></span></div>
            <div><span>Entra</span><span>${step.cofactorsIn.join(', ') || '—'}</span></div>
            <div><span>Sale</span><span><strong>${step.cofactorsOut.join(', ') || '—'}</strong></span></div>
            <div><span>Localización</span><span>${step.location}</span></div>
          </div>
          <p style="font-size:0.86rem; color:var(--text-secondary);">${step.note}</p>
          <div style="display:flex; gap:0.5rem; margin-top:0.9rem;">
            <button class="btn-secondary btn-sm" id="krebsPrev">← Anterior</button>
            <button class="btn-secondary btn-sm" id="krebsNext">Siguiente →</button>
          </div>
        </div>
      `;
    } else {
      if (!krebsChallenge || krebsChallenge.step.step !== step.step) {
        krebsChallenge = buildKrebsChallenge();
      }
      rightPanelHtml = `
        <div class="step-detail-box">
          <h3>Modo Reconstrucción Activa (Paso ${step.step}/8)</h3>
          <p style="font-size:0.92rem; font-weight:600; margin:0.6rem 0;">${krebsChallenge.prompt}</p>
          <div class="sm2-options">
            ${krebsChallenge.options
              .map(
                opt => `
              <button class="sm2-opt-btn ${
                krebsChallenge.answered
                  ? opt === krebsChallenge.correctText
                    ? 'correct'
                    : opt === krebsChallenge.chosen
                    ? 'incorrect'
                    : ''
                  : ''
              }" data-opt="${opt}" ${krebsChallenge.answered ? 'disabled' : ''}>${opt}</button>`
              )
              .join('')}
          </div>
          ${
            krebsChallenge.answered
              ? `<p style="margin-top:0.75rem; font-size:0.85rem; color:${
                  krebsChallenge.isCorrect ? '#065f46' : '#991b1b'
                };">
                  <strong>${krebsChallenge.isCorrect ? '¡Correcto!' : 'Revisa este paso:'}</strong> ${step.note}
                </p>
                <button class="btn-secondary btn-sm" id="krebsNextChallenge" style="margin-top:0.6rem;">Siguiente paso →</button>`
              : ''
          }
        </div>
      `;
    }

    const transitionNote = BIOCHEM_DATA.KREBS_TRANSITIONS[meta.id] || '';

    stage.innerHTML = `
      <div class="biochem-card">
        <div class="biochem-card-header">
          <h2>${data.title} · Modelo 3D Interactivo</h2>
          <div class="mode-pills">
            <button class="mode-pill ${krebsMode === 'explore' ? 'active' : ''}" id="btnKrebsExplore">Exploración</button>
            <button class="mode-pill ${krebsMode === 'reconstruct' ? 'active' : ''}" id="btnKrebsReconstruct">Reconstrucción</button>
          </div>
        </div>

        <div class="biochem-precursor">
          <strong>Movilización y vía anaplerótica:</strong> ${data.precursorNote} Además, el piruvato puede reponer oxalacetato directamente mediante la <strong>piruvato carboxilasa</strong> (+ HCO₃⁻ + ATP).
        </div>

        <div class="biochem-grid-2">
          <div class="svg-stage" style="flex-direction:column; gap:0.5rem;">
            <svg viewBox="0 0 510 440" style="width:100%; height:auto; max-width:500px;" aria-label="Diagrama interactivo del Ciclo de Krebs">
              <defs>
                <marker id="kArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
                </marker>
              </defs>

              <!-- Ruta principal del ciclo -->
              <circle cx="255" cy="268" r="145" fill="none" stroke="#cbd5e1" stroke-width="2.5" stroke-dasharray="6 5" />

              <!-- Piruvato -> Acetil-CoA -> Citrato -->
              <line x1="175" y1="41" x2="175" y2="71" stroke="#334155" stroke-width="2" marker-end="url(#kArrow)"/>
              <text x="232" y="60" font-size="9.5" font-weight="700" fill="#991b1b">Piruvato DH</text>
              <text x="232" y="71" font-size="8.5" fill="#2563eb">NAD⁺ → NADH + CO₂</text>

              <!-- Piruvato -> Oxalacetato (Piruvato carboxilasa) -->
              <path d="M 128 26 L 62 26 L 62 152 L 99 152" fill="none" stroke="#475569" stroke-width="1.8" marker-end="url(#kArrow)"/>
              <text x="68" y="92" font-size="8.5" font-weight="700" fill="#991b1b">Piruvato</text>
              <text x="68" y="102" font-size="8.5" font-weight="700" fill="#991b1b">carboxilasa</text>
              <text x="68" y="113" font-size="8" fill="#b45309">HCO₃⁻ + ATP</text>

              <!-- Acetil-CoA -> Citrato -->
              <path d="M 205 103 Q 225 130 249 132" fill="none" stroke="#334155" stroke-width="2" marker-end="url(#kArrow)"/>
              <text x="220" y="158" text-anchor="middle" font-size="9" font-weight="700" fill="#991b1b">Citrato sintasa</text>

              <!-- Centro del ciclo -->
              <rect x="195" y="246" width="120" height="34" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.4"/>
              <text x="255" y="267" text-anchor="middle" font-size="12.5" font-weight="700" fill="#0f172a">Ciclo de Krebs</text>
              <text x="255" y="294" text-anchor="middle" font-size="9.5" fill="#475569">Toca un metabolito para verlo en 3D</text>

              <!-- Etiquetas rápidas de cofactores alrededor del ciclo -->
              <text x="366" y="153" font-size="8.5" font-weight="700" fill="#991b1b">Aconitasa (−H₂O)</text>
              <text x="415" y="213" font-size="8.5" font-weight="700" fill="#991b1b">Aconitasa (+H₂O)</text>
              <text x="365" y="280" font-size="8.5" font-weight="700" fill="#2563eb">NADH + CO₂</text>
              <text x="345" y="352" font-size="8.5" font-weight="700" fill="#2563eb">NADH + CO₂</text>
              <text x="288" y="426" font-size="8.5" font-weight="700" fill="#b45309">GTP + CoA-SH</text>
              <text x="115" y="394" font-size="8.5" font-weight="700" fill="#047857">Q → QH₂ (FADH₂)</text>
              <text x="34" y="302" font-size="8.5" font-weight="700" fill="#991b1b">Fumarasa (+H₂O)</text>
              <text x="30" y="196" font-size="8.5" font-weight="700" fill="#2563eb">NADH, H⁺</text>

              ${svgNodes}
            </svg>

            <!-- Leyenda / Clave CPK de colores -->
            <div class="clave-3d-bar">
              <span><i class="dot-el" style="background:#4a4a4f;"></i> C Carbono</span>
              <span><i class="dot-el" style="background:#d62828;"></i> O Oxígeno</span>
              <span><i class="dot-el" style="background:#dfe9f3; border:1px solid #94a3b8;"></i> H Hidrógeno</span>
              <span><i class="dot-el" style="background:#c9c21c;"></i> S Azufre</span>
              <span><i class="dot-el" style="background:#fde2c4; border:1px solid #8a4b1f;"></i> CoA</span>
            </div>
          </div>

          <!-- Panel derecho: Visor 3D interactivo + Detalle del paso -->
          <div>
            <div class="mol3d-panel">
              <div class="mol3d-header">
                <div>
                  <h3 style="margin:0; font-size:1.05rem;">${meta.name} <span class="badge badge-category">${meta.formula}</span></h3>
                  <p style="font-size:0.8rem; color:var(--text-secondary); margin-top:0.15rem;">Arrastra para girar 3D · Pellizca o rueda para zoom · Doble toque centra</p>
                </div>
                <div class="mol3d-controls">
                  <button class="btn-secondary btn-sm ${krebsShowH ? 'active-pill' : ''}" id="btn3dH">${krebsShowH ? 'Ocultar H' : 'Mostrar H'}</button>
                  <button class="btn-secondary btn-sm ${krebsAutoRotate ? 'active-pill' : ''}" id="btn3dAuto">${krebsAutoRotate ? '⏸ Girar' : '▶ Girar'}</button>
                  <button class="btn-secondary btn-sm ${krebsCompareMode ? 'active-pill' : ''}" id="btn3dCompare">⇄ Comparar</button>
                  <button class="btn-secondary btn-sm" id="btn3dReset">⟲ Centrar</button>
                </div>
              </div>

              <div class="mol3d-canvas-wrap">
                <canvas id="krebs3dCanvas" tabindex="0" aria-label="Modelo molecular 3D interactivo de ${meta.name}"></canvas>
              </div>

              <div class="mol3d-readout" id="krebsAtomReadout">
                ${
                  krebsCompareMode && nextMeta
                    ? `<strong>Transformación (${meta.name} → ${nextMeta.name}):</strong> ${transitionNote}`
                    : `<strong>${meta.name}:</strong> ${meta.note}`
                }
              </div>
            </div>

            <div style="margin-top:0.85rem;">
              ${rightPanelHtml}
            </div>

            <div class="step-detail-box" style="margin-top:0.85rem;">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
                <strong style="font-size:0.86rem;">Rendimiento del Ciclo</strong>
                <div class="mode-pills">
                  <button class="mode-pill ${mult === 1 ? 'active' : ''}" id="mult1">1 Acetil-CoA</button>
                  <button class="mode-pill ${mult === 2 ? 'active' : ''}" id="mult2">1 Glucosa (×2)</button>
                </div>
              </div>
              <div class="balance-strip">
                <span class="balance-chip">${3 * mult} NADH</span>
                <span class="balance-chip">${1 * mult} FADH₂</span>
                <span class="balance-chip">${1 * mult} GTP (ATP)</span>
                <span class="balance-chip">${2 * mult} CO₂</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    mountKrebs3D();

    stage.querySelectorAll('.krebs-node').forEach(node => {
      node.addEventListener('click', () => {
        krebsMetaboliteId = node.dataset.meta;
        krebsStepIndex = parseInt(node.dataset.step, 10);
        krebsChallenge = null;
        krebsAtomInfo = null;
        renderKrebs(stage);
      });
    });

    $('btn3dH').addEventListener('click', () => {
      krebsShowH = !krebsShowH;
      if (krebsViewer) krebsViewer.setShowH(krebsShowH);
      $('btn3dH').textContent = krebsShowH ? 'Ocultar H' : 'Mostrar H';
      $('btn3dH').classList.toggle('active-pill', krebsShowH);
    });

    $('btn3dAuto').addEventListener('click', () => {
      krebsAutoRotate = !krebsAutoRotate;
      if (krebsViewer) krebsViewer.setAutoRotate(krebsAutoRotate);
      $('btn3dAuto').textContent = krebsAutoRotate ? '⏸ Girar' : '▶ Girar';
      $('btn3dAuto').classList.toggle('active-pill', krebsAutoRotate);
    });

    $('btn3dCompare').addEventListener('click', () => {
      krebsCompareMode = !krebsCompareMode;
      renderKrebs(stage);
    });

    $('btn3dReset').addEventListener('click', () => {
      if (krebsViewer) krebsViewer.resetView();
    });

    $('btnKrebsExplore').addEventListener('click', () => {
      krebsMode = 'explore';
      renderKrebs(stage);
    });
    $('btnKrebsReconstruct').addEventListener('click', () => {
      krebsMode = 'reconstruct';
      krebsChallenge = buildKrebsChallenge();
      renderKrebs(stage);
    });

    $('mult1').addEventListener('click', () => {
      krebsMultiplier = 1;
      renderKrebs(stage);
    });
    $('mult2').addEventListener('click', () => {
      krebsMultiplier = 2;
      renderKrebs(stage);
    });

    const stepToMeta = ['oaa', 'citrate', 'isocitrate', 'akg', 'succoa', 'succinate', 'fumarate', 'malate'];
    const prevBtn = $('krebsPrev');
    const nextBtn = $('krebsNext');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        krebsStepIndex = (krebsStepIndex + 7) % 8;
        krebsMetaboliteId = stepToMeta[krebsStepIndex];
        renderKrebs(stage);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        krebsStepIndex = (krebsStepIndex + 1) % 8;
        krebsMetaboliteId = stepToMeta[krebsStepIndex];
        renderKrebs(stage);
      });
    }

    stage.querySelectorAll('.sm2-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.opt;
        krebsChallenge.answered = true;
        krebsChallenge.chosen = chosen;
        krebsChallenge.isCorrect = chosen === krebsChallenge.correctText;
        renderKrebs(stage);
      });
    });

    const nextChalBtn = $('krebsNextChallenge');
    if (nextChalBtn) {
      nextChalBtn.addEventListener('click', () => {
        krebsStepIndex = (krebsStepIndex + 1) % 8;
        krebsMetaboliteId = stepToMeta[krebsStepIndex];
        krebsChallenge = buildKrebsChallenge();
        renderKrebs(stage);
      });
    }
  }

  /* ────────────────────────────────────────────────────────────
   * 2. CADENA DE TRANSPORTE DE ELECTRONES Y ATP SINTASA
   * ──────────────────────────────────────────────────────────── */
  function renderETC(stage) {
    const pert =
      BIOCHEM_DATA.ETC_DATA.perturbations.find(p => p.id === etcPerturbationId) ||
      BIOCHEM_DATA.ETC_DATA.perturbations[0];

    const blockedCI = etcPerturbationId === 'rotenone';
    const blockedCIII = etcPerturbationId === 'antimycin';
    const blockedCIV = etcPerturbationId === 'cyanide';
    const blockedCV = etcPerturbationId === 'oligomycin';
    const isUncoupled = etcPerturbationId === 'dnp';

    const totalProtons =
      etcPerturbationId !== 'none'
        ? etcPerturbationId === 'rotenone' && etcDonor === 'fadh2'
          ? 6
          : 'Alterado'
        : etcDonor === 'nadh'
        ? '10 H⁺ (4+4+2)'
        : '6 H⁺ (0+4+2)';

    const blockMark = (x, y, show) =>
      show
        ? `<g><line x1="${x - 18}" y1="${y - 22}" x2="${x + 18}" y2="${y + 22}" stroke="#ef4444" stroke-width="4"/><line x1="${x + 18}" y1="${y - 22}" x2="${x - 18}" y2="${y + 22}" stroke="#ef4444" stroke-width="4"/></g>`
        : '';

    stage.innerHTML = `
      <div class="biochem-card">
        <div class="biochem-card-header">
          <h2>Cadena de Transporte de Electrones y Fosforilación Oxidativa</h2>
          <div class="mode-pills">
            <button class="mode-pill ${etcDonor === 'nadh' ? 'active' : ''}" id="donorNADH">Donador: NADH (CI → 10 H⁺)</button>
            <button class="mode-pill ${etcDonor === 'fadh2' ? 'active' : ''}" id="donorFADH">Donador: FADH₂ (CII → 6 H⁺)</button>
          </div>
        </div>

        <div class="etc-controls">
          <label for="etcPertSelect" style="font-weight:600; font-size:0.88rem;">Aplicar inhibidor o desacoplante:</label>
          <select id="etcPertSelect" class="select-input" style="max-width:340px;">
            ${BIOCHEM_DATA.ETC_DATA.perturbations
              .map(p => `<option value="${p.id}" ${p.id === etcPerturbationId ? 'selected' : ''}>${p.name}</option>`)
              .join('')}
          </select>
          <button class="btn-secondary btn-sm" id="btnEtcDiag">🧪 Modo Diagnóstico</button>
        </div>

        <div class="svg-stage">
          <svg viewBox="0 0 680 235" style="width:100%; height:auto; max-width:680px;" aria-label="Membrana interna mitocondrial">
            <!-- Espacio intermembranal -->
            <rect x="0" y="0" width="680" height="65" fill="#fef3c7" opacity="0.55" />
            <text x="14" y="22" font-size="11" font-weight="700" fill="#92400e">Espacio Intermembranal (Sitio P · Alta [H⁺])</text>

            <!-- Bicapa lipídica -->
            <rect x="0" y="65" width="680" height="82" fill="#e2e8f0" />
            <text x="14" y="110" font-size="10" fill="#64748b">Membrana Interna</text>

            <!-- Matriz -->
            <rect x="0" y="147" width="680" height="88" fill="#dbeafe" opacity="0.5" />
            <text x="14" y="222" font-size="11" font-weight="700" fill="#1e3a8a">Matriz Mitocondrial (Sitio N · pH alcalino)</text>

            <!-- Complejo I -->
            <rect x="95" y="55" width="64" height="102" rx="10" fill="${etcDonor === 'nadh' ? '#fb7185' : '#cbd5e1'}" stroke="#334155" stroke-width="1.5"/>
            <text x="127" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">CI</text>
            <text x="127" y="118" text-anchor="middle" font-size="9.5" fill="#0f172a">4 H⁺</text>
            ${blockMark(127, 106, blockedCI)}

            <!-- Complejo II -->
            <rect x="185" y="88" width="54" height="72" rx="8" fill="${etcDonor === 'fadh2' ? '#facc15' : '#cbd5e1'}" stroke="#334155" stroke-width="1.5"/>
            <text x="212" y="122" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">CII</text>
            <text x="212" y="137" text-anchor="middle" font-size="9.5" fill="#0f172a">0 H⁺</text>

            <!-- CoQ -->
            <circle cx="275" cy="106" r="18" fill="#fb923c" stroke="#334155" stroke-width="1.5"/>
            <text x="275" y="110" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">CoQ</text>

            <!-- Complejo III -->
            <rect x="325" y="55" width="64" height="102" rx="10" fill="#60a5fa" stroke="#334155" stroke-width="1.5"/>
            <text x="357" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">CIII</text>
            <text x="357" y="118" text-anchor="middle" font-size="9.5" fill="#0f172a">4 H⁺</text>
            ${blockMark(357, 106, blockedCIII)}

            <!-- Cyt c -->
            <circle cx="422" cy="60" r="16" fill="#c084fc" stroke="#334155" stroke-width="1.5"/>
            <text x="422" y="64" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0f172a">Cyt c</text>

            <!-- Complejo IV -->
            <rect x="458" y="55" width="64" height="102" rx="10" fill="#4ade80" stroke="#334155" stroke-width="1.5"/>
            <text x="490" y="102" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">CIV</text>
            <text x="490" y="118" text-anchor="middle" font-size="9.5" fill="#0f172a">2 H⁺</text>
            <text x="490" y="182" text-anchor="middle" font-size="10" font-weight="600" fill="#065f46">½O₂ → H₂O</text>
            ${blockMark(490, 106, blockedCIV)}

            <!-- Canal desacoplante si aplica -->
            ${
              isUncoupled
                ? `<rect x="540" y="65" width="22" height="82" rx="4" fill="#f97316" stroke="#9a3412" stroke-width="1.5"/>
                   <text x="551" y="52" text-anchor="middle" font-size="9.5" font-weight="700" fill="#c2410c">DNP/UCP1</text>
                   <text x="551" y="168" text-anchor="middle" font-size="10" font-weight="700" fill="#c2410c">H⁺ → CALOR</text>`
                : ''
            }

            <!-- ATP Sintasa -->
            <rect x="588" y="58" width="58" height="96" rx="10" fill="#f43f5e" stroke="#334155" stroke-width="1.5"/>
            <text x="617" y="96" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">F₀F₁</text>
            <text x="617" y="112" text-anchor="middle" font-size="9.5" fill="#ffffff">ATP</text>
            <text x="617" y="125" text-anchor="middle" font-size="9.5" fill="#ffffff">Sintasa</text>
            <text x="617" y="182" text-anchor="middle" font-size="10" font-weight="700" fill="#9f1239">ADP+Pi→ATP</text>
            ${blockMark(617, 106, blockedCV)}
          </svg>
        </div>

        <div class="etc-metrics-grid">
          <div class="etc-metric-card"><div class="etc-metric-label">Protones Bombeados</div><div class="etc-metric-value">${totalProtons}</div></div>
          <div class="etc-metric-card"><div class="etc-metric-label">Flujo de e⁻</div><div class="etc-metric-value">${pert.electronFlow}</div></div>
          <div class="etc-metric-card"><div class="etc-metric-label">Consumo de O₂</div><div class="etc-metric-value">${pert.oxygenConsumption}</div></div>
          <div class="etc-metric-card"><div class="etc-metric-label">Gradiente de H⁺</div><div class="etc-metric-value">${pert.protonGradient}</div></div>
          <div class="etc-metric-card"><div class="etc-metric-label">Síntesis de ATP</div><div class="etc-metric-value">${pert.atpSynthesis}</div></div>
          <div class="etc-metric-card"><div class="etc-metric-label">Calor / ROS</div><div class="etc-metric-value">${pert.heatAndRos}</div></div>
        </div>

        <p style="margin-top:0.85rem; font-size:0.88rem; color:var(--text-secondary);"><strong>Mecanismo:</strong> ${pert.explanation}</p>

        ${etcDiagTarget ? renderETCDiagnosticBox() : ''}
      </div>

      <div class="biochem-card">
        <div class="biochem-card-header">
          <h2>Mecanismo Rotatorio de la ATP Sintasa (Estados O / L / T)</h2>
          <button class="btn-secondary btn-sm" id="btnRotateATP">🔄 Girar subunidad γ (+120°)</button>
        </div>
        <div class="biochem-grid-2">
          <div class="svg-stage">
            ${renderATPSynthaseSVG()}
          </div>
          <div class="step-detail-box">
            <h3>Subunidades β (3 sitios catalíticos) · Rotación ${atpRotationStep * 120}°</h3>
            <div class="detail-kv">
              <div><span>Abierta (O)</span><span>Nula afinidad — Libera ATP y puede unir nuevo ADP + Pi</span></div>
              <div><span>Laxa (L)</span><span>Baja afinidad — Retiene ADP + Pi en el sitio activo</span></div>
              <div><span>Tensa (T)</span><span>Alta afinidad — Cataliza la síntesis de ATP</span></div>
            </div>
            <p style="font-size:0.85rem; color:var(--text-secondary);">
              El flujo de protones a través del anillo c (<strong>F₀</strong>) hace girar el eje central <strong>γ</strong> 120° en sentido antihorario dentro de <strong>F₁</strong> (α₃β₃γδε), interconvirtiendo las tres subunidades β.
            </p>
          </div>
        </div>
      </div>

      <div class="biochem-card">
        <h3>Complejos, Transportadores y Compartimentos Mitocondriales</h3>
        <div class="carbs-cards-grid">
          ${BIOCHEM_DATA.ETC_DATA.complexes
            .map(
              c => `
            <div class="carbs-mini-card">
              <h4><span>${c.name}</span><span class="tag-pill ${c.protonsPumped > 0 ? 'tag-yes' : 'tag-no'}">${c.protonsPumped >= 0 ? `${c.protonsPumped} H⁺` : 'Canal H⁺'}</span></h4>
              <p><strong>${c.fullName}</strong></p>
              <p><strong>Grupos:</strong> ${c.prostheticGroups}</p>
              <p><strong>Reacción:</strong> <code>${c.reaction}</code></p>
              <p>${c.note}</p>
            </div>`
            )
            .join('')}
        </div>
        <div class="carbs-cards-grid" style="margin-top:0.85rem;">
          ${BIOCHEM_DATA.ETC_DATA.mitochondriaParts
            .map(
              m => `
            <div class="carbs-mini-card">
              <h4><span>${m.name}</span></h4>
              <p>${m.detail}</p>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="biochem-card">
        <h3>Balance Energético Global (Oxidación de 1 Glucosa)</h3>
        <div class="table-scroll">
          <table class="etc-table">
            <thead><tr><th>Proceso</th><th>Entrada</th><th>Salida</th><th>Coenzimas / ATP</th><th>ATP Totales</th></tr></thead>
            <tbody>
              ${BIOCHEM_DATA.ETC_DATA.energyBalance
                .map(r => `<tr><td><strong>${r.stage}</strong></td><td>${r.input}</td><td>${r.output}</td><td>${r.coenzymes}</td><td>${r.atpTotal}</td></tr>`)
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    $('donorNADH').addEventListener('click', () => {
      etcDonor = 'nadh';
      renderETC(stage);
    });
    $('donorFADH').addEventListener('click', () => {
      etcDonor = 'fadh2';
      renderETC(stage);
    });
    $('etcPertSelect').addEventListener('change', e => {
      etcPerturbationId = e.target.value;
      renderETC(stage);
    });
    $('btnEtcDiag').addEventListener('click', () => {
      const pool = BIOCHEM_DATA.ETC_DATA.perturbations.filter(p => p.id !== 'none');
      etcDiagTarget = pool[Math.floor(Math.random() * pool.length)];
      etcDiagFeedback = '';
      renderETC(stage);
    });
    const rotBtn = $('btnRotateATP');
    if (rotBtn) {
      rotBtn.addEventListener('click', () => {
        atpRotationStep = (atpRotationStep + 1) % 3;
        renderETC(stage);
      });
    }

    stage.querySelectorAll('.diag-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosenId = btn.dataset.id;
        if (chosenId === etcDiagTarget.id) {
          etcDiagFeedback = `¡Correcto! ${etcDiagTarget.name}: ${etcDiagTarget.explanation}`;
        } else {
          etcDiagFeedback = `Incorrecto. Este perfil corresponde a ${etcDiagTarget.name} (${etcDiagTarget.target}).`;
        }
        renderETC(stage);
      });
    });
  }

  function renderATPSynthaseSVG() {
    const states = ['T (Sintetiza ATP)', 'O (Libera ATP)', 'L (Une ADP+Pi)'];
    const colors = ['#f43f5e', '#10b981', '#0ea5e9'];
    const sTop = states[(0 + atpRotationStep) % 3];
    const sRight = states[(1 + atpRotationStep) % 3];
    const sLeft = states[(2 + atpRotationStep) % 3];
    const cTop = colors[(0 + atpRotationStep) % 3];
    const cRight = colors[(1 + atpRotationStep) % 3];
    const cLeft = colors[(2 + atpRotationStep) % 3];
    const angle = atpRotationStep * 120;

    return `
      <svg viewBox="0 0 320 230" style="width:100%; height:auto; max-width:320px;" aria-label="Mecanismo rotatorio O L T de la ATP sintasa">
        <circle cx="160" cy="118" r="95" fill="#fff7ed" stroke="#fdba74" stroke-width="2" />
        <rect x="92" y="28" width="136" height="32" rx="14" fill="${cTop}" opacity="0.9"/>
        <text x="160" y="48" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">β₁: ${sTop}</text>

        <rect x="172" y="138" width="132" height="32" rx="14" fill="${cRight}" opacity="0.9"/>
        <text x="238" y="158" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">β₂: ${sRight}</text>

        <rect x="16" y="138" width="132" height="32" rx="14" fill="${cLeft}" opacity="0.9"/>
        <text x="82" y="158" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">β₃: ${sLeft}</text>

        <g transform="translate(160,118) rotate(${-angle})">
          <polygon points="0,-24 14,14 -14,14" fill="#6366f1" stroke="#312e81" stroke-width="2" />
          <text x="0" y="6" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">γ</text>
        </g>
        <text x="160" y="222" text-anchor="middle" font-size="10.5" font-weight="600" fill="#475569">Giro antihorario de γ (120° por paso)</text>
      </svg>
    `;
  }

  function renderETCDiagnosticBox() {
    const pool = BIOCHEM_DATA.ETC_DATA.perturbations.filter(p => p.id !== 'none');
    return `
      <div class="confusable-box" style="margin-top:1rem;">
        <h4>🧪 Desafío Diagnóstico: ¿Qué compuesto se añadió a la mitocondria?</h4>
        <p style="font-size:0.86rem; margin-bottom:0.6rem;">
          <strong>Perfil observado:</strong> Flujo de e⁻: <em>${etcDiagTarget.electronFlow}</em> · Consumo O₂: <em>${etcDiagTarget.oxygenConsumption}</em> · Gradiente H⁺: <em>${etcDiagTarget.protonGradient}</em> · ATP: <em>${etcDiagTarget.atpSynthesis}</em>
        </p>
        <div style="display:flex; flex-wrap:wrap; gap:0.45rem;">
          ${pool
            .map(p => `<button class="btn-secondary btn-sm diag-opt-btn" data-id="${p.id}">${p.name}</button>`)
            .join('')}
        </div>
        ${etcDiagFeedback ? `<p style="margin-top:0.6rem; font-size:0.86rem; font-weight:600;">${etcDiagFeedback}</p>` : ''}
      </div>
    `;
  }

  /* ────────────────────────────────────────────────────────────
   * 3. ENTRENADOR DE CARBOHIDRATOS
   * ──────────────────────────────────────────────────────────── */
  function renderFischerSVG(mono) {
    const rows = mono.fischerOH;
    const isKetose = mono.type.startsWith('Ceto');
    const height = 70 + Math.max(rows.length, 1) * 34;

    let bodySvg = '';
    if (mono.id === 'dha') {
      bodySvg = `
        <text x="110" y="28" text-anchor="middle" font-size="12" font-weight="700">CH₂OH</text>
        <line x1="110" y1="34" x2="110" y2="52" stroke="#334155" stroke-width="1.5"/>
        <text x="110" y="66" text-anchor="middle" font-size="12" font-weight="700" fill="#dc2626">C=O (Cetona)</text>
        <line x1="110" y1="72" x2="110" y2="90" stroke="#334155" stroke-width="1.5"/>
        <text x="110" y="104" text-anchor="middle" font-size="12" font-weight="700">CH₂OH</text>
      `;
    } else {
      const topLabel = isKetose ? 'CH₂OH → C=O (C2)' : 'H–C=O (Aldehído C1)';
      bodySvg += `<text x="110" y="24" text-anchor="middle" font-size="12" font-weight="700" fill="#0369a1">${topLabel}</text>`;
      rows.forEach((side, i) => {
        const y = 56 + i * 32;
        const isPenultimate = i === rows.length - 1;
        bodySvg += `
          <line x1="110" y1="${y - 24}" x2="110" y2="${y + 8}" stroke="#334155" stroke-width="1.5"/>
          <line x1="72" y1="${y}" x2="148" y2="${y}" stroke="${isPenultimate ? '#0ea5e9' : '#334155'}" stroke-width="${isPenultimate ? 2.2 : 1.5}"/>
          <circle cx="110" cy="${y}" r="${isPenultimate ? 5 : 3.5}" fill="${isPenultimate ? '#0ea5e9' : '#475569'}"/>
          <text x="64" y="${y + 4}" text-anchor="end" font-size="11.5" font-weight="${side === 'L' ? '700' : '400'}" fill="${side === 'L' ? '#dc2626' : '#334155'}">${side === 'L' ? 'HO' : 'H'}</text>
          <text x="156" y="${y + 4}" text-anchor="start" font-size="11.5" font-weight="${side === 'R' ? '700' : '400'}" fill="${side === 'R' ? '#059669' : '#334155'}">${side === 'R' ? 'OH' : 'H'}</text>
          ${isPenultimate ? `<text x="195" y="${y + 4}" font-size="9.5" fill="#0284c7" font-weight="700">← Penúltimo C (Serie D)</text>` : ''}
        `;
      });
      const lastY = 56 + rows.length * 32;
      bodySvg += `<text x="110" y="${lastY}" text-anchor="middle" font-size="12" font-weight="700">CH₂OH</text>`;
    }

    return `<svg viewBox="0 0 320 ${height + 20}" style="width:100%; height:auto; max-width:320px;" aria-label="Proyección de Fischer de ${mono.name}">${bodySvg}</svg>`;
  }

  function renderCarbs(stage) {
    const { CARBS_DATA } = BIOCHEM_DATA;
    const mono =
      CARBS_DATA.monosaccharides.find(m => m.id === selectedMonoId) ||
      CARBS_DATA.monosaccharides[0];

    const disaccharidesFiltered = CARBS_DATA.disaccharides.filter(d => {
      if (carbsFilter === 'reducing') return d.reducing;
      if (carbsFilter === 'non-reducing') return !d.reducing;
      return true;
    });

    stage.innerHTML = `
      <div class="biochem-card">
        <div class="biochem-card-header">
          <h2>Monosacáridos, Estereoquímica (D/L) y Regla de Van't Hoff (2ⁿ)</h2>
        </div>

        <div class="carbs-chip-bar">
          ${CARBS_DATA.monosaccharides
            .map(m => `<button class="carbs-chip ${m.id === selectedMonoId ? 'active' : ''}" data-mono="${m.id}">${m.name}</button>`)
            .join('')}
        </div>

        <div class="biochem-grid-2">
          <div class="svg-stage">
            ${renderFischerSVG(mono)}
          </div>
          <div class="step-detail-box">
            <h3>${mono.name} · ${mono.type}</h3>
            <div class="detail-kv">
              <div><span>Carbonos quirales (n)</span><span>${mono.chiralCenters}</span></div>
              <div><span>Estereoisómeros (2ⁿ)</span><span>${mono.chiralCenters > 0 ? `${mono.isomersCount} (mitad D, mitad L)` : '0 (sin centros quirales)'}</span></div>
              <div><span>Configuración</span><span>${mono.isD === null ? 'Ópticamente inactivo' : 'Isómero D (OH a la derecha en penúltimo C)'}</span></div>
            </div>
            <p style="font-size:0.86rem; color:var(--text-secondary);">${mono.functionQFB}</p>
            <div class="biochem-precursor" style="margin-top:0.85rem; margin-bottom:0;">
              <strong>Ciclación y Mutarrotación:</strong> En agua, las hexosas/pentosas ciclan por enlace hemiacetal (aldosa) o hemicetal (cetosa) formando anillos <strong>piranosa (6)</strong> o <strong>furanosa (5)</strong> con anómeros <strong>α</strong> (OH abajo en C1) y <strong>β</strong> (OH arriba en C1).
            </div>
          </div>
        </div>
      </div>

      <div class="biochem-card">
        <div class="biochem-card-header">
          <h2>Disacáridos y Enlace O-Glicosídico</h2>
          <div class="mode-pills">
            <button class="mode-pill ${carbsFilter === 'all' ? 'active' : ''}" data-cfilter="all">Todos</button>
            <button class="mode-pill ${carbsFilter === 'reducing' ? 'active' : ''}" data-cfilter="reducing">Reductores</button>
            <button class="mode-pill ${carbsFilter === 'non-reducing' ? 'active' : ''}" data-cfilter="non-reducing">No Reductores</button>
          </div>
        </div>

        <div class="carbs-cards-grid">
          ${disaccharidesFiltered
            .map(
              d => `
            <div class="carbs-mini-card">
              <h4>
                <span>${d.name}</span>
                <span class="tag-pill ${d.reducing ? 'tag-yes' : 'tag-no'}">${d.reducing ? 'Reductor' : 'NO reductor'}</span>
              </h4>
              <p><strong>Monómeros:</strong> ${d.monomers}</p>
              <p><strong>Enlace:</strong> ${d.linkage} · <strong>Enzima:</strong> ${d.enzyme}</p>
              <p>${d.note}</p>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="biochem-card">
        <div class="biochem-card-header">
          <h2>Anómeros α / β y Mutarrotación (Proyección de Haworth)</h2>
        </div>
        <div class="biochem-grid-2">
          <div class="svg-stage">
            <svg viewBox="0 0 420 175" style="width:100%; height:auto; max-width:420px;" aria-label="Anómeros alfa y beta de la D-glucopiranosa">
              <!-- Alfa-D-glucopiranosa -->
              <polygon points="50,90 80,60 130,60 160,90 130,120 80,120" fill="#ecfeff" stroke="#0f172a" stroke-width="2"/>
              <circle cx="130" cy="60" r="10" fill="#ffffff"/>
              <text x="130" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#dc2626">O</text>
              <line x1="160" y1="90" x2="160" y2="122" stroke="#dc2626" stroke-width="2.5"/>
              <text x="160" y="136" text-anchor="middle" font-size="11.5" font-weight="700" fill="#dc2626">OH (abajo)</text>
              <text x="105" y="158" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">α-D-Glucopiranosa (38%)</text>

              <!-- Equilibrio -->
              <text x="210" y="94" text-anchor="middle" font-size="18" font-weight="700" fill="#0284c7">⇌</text>
              <text x="210" y="112" text-anchor="middle" font-size="9.5" fill="#475569">Mutarrotación</text>

              <!-- Beta-D-glucopiranosa -->
              <polygon points="260,90 290,60 340,60 370,90 340,120 290,120" fill="#ecfdf5" stroke="#0f172a" stroke-width="2"/>
              <circle cx="340" cy="60" r="10" fill="#ffffff"/>
              <text x="340" y="64" text-anchor="middle" font-size="12" font-weight="700" fill="#dc2626">O</text>
              <line x1="370" y1="90" x2="370" y2="58" stroke="#059669" stroke-width="2.5"/>
              <text x="370" y="50" text-anchor="middle" font-size="11.5" font-weight="700" fill="#059669">OH (arriba)</text>
              <text x="315" y="158" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">β-D-Glucopiranosa (62%)</text>
            </svg>
          </div>
          <div class="step-detail-box">
            <h3>¿Cómo distinguirlos rápido?</h3>
            <p style="font-size:0.86rem; color:var(--text-secondary);">
              En el carbono anomérico (C1 en aldosas, C2 en cetosas), si el <strong>–OH hemiacetálico</strong> apunta hacia <strong>abajo</strong> (trans al CH₂OH) es <strong>α</strong>; si apunta hacia <strong>arriba</strong> (cis al CH₂OH) es <strong>β</strong>. En solución acuosa se interconvierten pasando por la forma abierta (~0.02%).
            </p>
          </div>
        </div>
      </div>

      <div class="biochem-card">
        <div class="biochem-card-header">
          <h2>Polisacáridos de Interés Biológico y QFB</h2>
        </div>
        <div class="carbs-cards-grid">
          ${CARBS_DATA.polysaccharides
            .map(
              p => `
            <div class="carbs-mini-card">
              <h4><span>${p.name}</span></h4>
              <p><strong>Tipo:</strong> ${p.category}</p>
              <p><strong>Estructura:</strong> ${p.structure}</p>
              <p><strong>Enzima / Prueba:</strong> ${p.enzymeOrTest}</p>
              <p>${p.note}</p>
            </div>`
            )
            .join('')}
        </div>
      </div>

      <div class="biochem-card">
        <div class="biochem-card-header">
          <h2>Monosacáridos Modificados y Funciones Metabólicas</h2>
        </div>
        <div class="carbs-cards-grid">
          ${CARBS_DATA.modifiedAndFunctions
            .map(
              m => `
            <div class="carbs-mini-card">
              <h4><span>${m.name}</span></h4>
              <p>${m.role}</p>
            </div>`
            )
            .join('')}
        </div>
      </div>
    `;

    stage.querySelectorAll('.carbs-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedMonoId = btn.dataset.mono;
        renderCarbs(stage);
      });
    });

    stage.querySelectorAll('[data-cfilter]').forEach(btn => {
      btn.addEventListener('click', () => {
        carbsFilter = btn.dataset.cfilter;
        renderCarbs(stage);
      });
    });
  }

  /* ────────────────────────────────────────────────────────────
   * 4. REPASO INTELIGENTE (SM-2 + INTERLEAVING + PARES CONFUNDIBLES)
   * ──────────────────────────────────────────────────────────── */
  function startReviewSession() {
    sessionQueue = LearningEngine.buildStudySession(BIOCHEM_DATA.BIOCHEM_CARDS, {
      limit: 12,
      topicFilter: reviewTopic
    });
    sessionIndex = 0;
    sessionHintsUsed = 0;
    sessionAnswered = false;
    sessionLastCorrect = false;
    sessionStats = { correct: 0, total: 0 };
  }

  function renderReview(stage) {
    const stats = LearningEngine.getTopicStats(BIOCHEM_DATA.BIOCHEM_CARDS, reviewTopic);

    if (sessionQueue.length === 0) {
      startReviewSession();
    }

    const currentCard = sessionQueue[sessionIndex] || null;

    let sessionHtml = '';
    if (!currentCard) {
      sessionHtml = `
        <div class="sm2-question-box" style="text-align:center;">
          <h3>¡Sesión completada! 🎉</h3>
          <p style="margin:0.5rem 0; color:var(--text-secondary);">
            Respondiste <strong>${sessionStats.correct} / ${sessionStats.total}</strong> correctamente en esta sesión intercalada.
          </p>
          <button class="btn-primary" id="btnNewSm2Session">Iniciar nueva sesión de repaso</button>
        </div>
      `;
    } else {
      const topicLabels = {
        krebs: 'Ciclo de Krebs',
        etc: 'CTE y Fosforilación',
        carbs: 'Carbohidratos'
      };
      const confusable =
        sessionAnswered && !sessionLastCorrect && currentCard.confusableWith
          ? BIOCHEM_DATA.CONFUSABLE_PAIRS[currentCard.confusableWith]
          : null;

      sessionHtml = `
        <div class="sm2-question-box">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.75rem;">
            <span class="badge badge-category">${topicLabels[currentCard.topic] || currentCard.topic}</span>
            <span style="font-size:0.82rem; color:var(--text-secondary); font-weight:600;">
              Tarjeta ${sessionIndex + 1} de ${sessionQueue.length}
            </span>
          </div>

          <h3 style="font-size:1.05rem; line-height:1.45;">${currentCard.question}</h3>

          ${
            !sessionAnswered && currentCard.hints && sessionHintsUsed < currentCard.hints.length
              ? `<button class="btn-ghost btn-sm" id="btnSm2Hint" style="margin-top:0.5rem;">💡 Mostrar pista (${sessionHintsUsed + 1}/${currentCard.hints.length})</button>`
              : ''
          }
          ${
            sessionHintsUsed > 0
              ? `<div class="biochem-precursor" style="margin-top:0.6rem; margin-bottom:0;">
                  ${currentCard.hints.slice(0, sessionHintsUsed).map((h, i) => `<div><strong>Pista ${i + 1}:</strong> ${h}</div>`).join('')}
                </div>`
              : ''
          }

          <div class="sm2-options">
            ${currentCard.options
              .map((opt, idx) => {
                let cls = 'sm2-opt-btn';
                if (sessionAnswered) {
                  if (idx === currentCard.correctIndex) cls += ' correct';
                  else if (idx === currentCard._chosenIdx) cls += ' incorrect';
                }
                return `<button class="${cls}" data-idx="${idx}" ${sessionAnswered ? 'disabled' : ''}>${opt}</button>`;
              })
              .join('')}
          </div>

          ${
            sessionAnswered
              ? `
                <div style="margin-top:1rem; padding:0.85rem; border-radius:var(--radius-sm); background:${
                  sessionLastCorrect ? 'var(--success-bg)' : 'var(--error-bg)'
                }; border:1px solid ${sessionLastCorrect ? 'var(--success-border)' : 'var(--error-border)'};">
                  <strong>${sessionLastCorrect ? '¡Correcto!' : 'Incorrecto (se re-agendará pronto):'}</strong>
                  <p style="font-size:0.88rem; margin-top:0.25rem;">${currentCard.explanation}</p>
                </div>

                ${
                  confusable
                    ? `
                  <div class="confusable-box">
                    <h4>⚠️ ${confusable.title}</h4>
                    <div class="confusable-cols">
                      <div class="confusable-col">
                        <strong>${confusable.leftTitle}</strong>
                        <ul>${confusable.leftPoints.map(pt => `<li>${pt}</li>`).join('')}</ul>
                      </div>
                      <div class="confusable-col">
                        <strong>${confusable.rightTitle}</strong>
                        <ul>${confusable.rightPoints.map(pt => `<li>${pt}</li>`).join('')}</ul>
                      </div>
                    </div>
                  </div>`
                    : ''
                }

                <div class="metacog-bar">
                  <span style="font-size:0.82rem; font-weight:600; color:var(--text-secondary);">¿Qué tan bien lo recordaste?</span>
                  ${
                    sessionLastCorrect
                      ? `
                        <button class="metacog-btn hard" data-rate="hard">Difícil (repasar pronto)</button>
                        <button class="metacog-btn good" data-rate="good">Bien</button>
                        <button class="metacog-btn easy" data-rate="easy">Dominado</button>
                      `
                      : `<button class="btn-primary btn-sm" data-rate="again">Continuar →</button>`
                  }
                </div>
              `
              : ''
          }
        </div>
      `;
    }

    stage.innerHTML = `
      <div class="biochem-card">
        <div class="biochem-card-header">
          <h2>Repaso Inteligente Adaptativo (SM-2 + Interleaving)</h2>
          <select id="sm2TopicFilter" class="select-input" style="max-width:220px;">
            <option value="all" ${reviewTopic === 'all' ? 'selected' : ''}>Todos los temas (Intercalado)</option>
            <option value="krebs" ${reviewTopic === 'krebs' ? 'selected' : ''}>Solo Ciclo de Krebs</option>
            <option value="etc" ${reviewTopic === 'etc' ? 'selected' : ''}>Solo CTE y ATP Sintasa</option>
            <option value="carbs" ${reviewTopic === 'carbs' ? 'selected' : ''}>Solo Carbohidratos</option>
          </select>
        </div>

        <div class="sm2-stats-row">
          <div class="sm2-stat-box"><div class="sm2-stat-num">${stats.masteryPct}%</div><div class="sm2-stat-lbl">Dominio</div></div>
          <div class="sm2-stat-box"><div class="sm2-stat-num">${stats.dueCount}</div><div class="sm2-stat-lbl">Vencidas hoy</div></div>
          <div class="sm2-stat-box"><div class="sm2-stat-num">${stats.newCount}</div><div class="sm2-stat-lbl">Nuevas</div></div>
          <div class="sm2-stat-box"><div class="sm2-stat-num">${stats.mastered}/${stats.total}</div><div class="sm2-stat-lbl">Dominadas</div></div>
        </div>

        ${sessionHtml}
      </div>
    `;

    $('sm2TopicFilter').addEventListener('change', e => {
      reviewTopic = e.target.value;
      startReviewSession();
      renderReview(stage);
    });

    const hintBtn = $('btnSm2Hint');
    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        sessionHintsUsed += 1;
        renderReview(stage);
      });
    }

    stage.querySelectorAll('.sm2-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.dataset.idx, 10);
        currentCard._chosenIdx = idx;
        sessionAnswered = true;
        sessionLastCorrect = idx === currentCard.correctIndex;
        sessionStats.total += 1;
        if (sessionLastCorrect) {
          sessionStats.correct += 1;
        } else {
          // Re-encolar tarjeta fallada 2 posiciones adelante dentro de la misma sesión
          const clone = { ...currentCard };
          delete clone._chosenIdx;
          const insertAt = Math.min(sessionQueue.length, sessionIndex + 3);
          sessionQueue.splice(insertAt, 0, clone);
        }
        renderReview(stage);
      });
    });

    stage.querySelectorAll('[data-rate]').forEach(btn => {
      btn.addEventListener('click', () => {
        const rate = btn.dataset.rate;
        const quality =
          rate === 'again'
            ? 1
            : LearningEngine.computeQuality({
                correct: true,
                hintsUsed: sessionHintsUsed,
                selfRating: rate
              });
        LearningEngine.reviewItem(currentCard.id, quality);
        delete currentCard._chosenIdx;
        sessionIndex += 1;
        sessionHintsUsed = 0;
        sessionAnswered = false;
        render();
      });
    });

    const newSessBtn = $('btnNewSm2Session');
    if (newSessBtn) {
      newSessBtn.addEventListener('click', () => {
        startReviewSession();
        renderReview(stage);
      });
    }
  }

  root.BiochemUI = { init };
})(typeof window !== 'undefined' ? window : globalThis);
