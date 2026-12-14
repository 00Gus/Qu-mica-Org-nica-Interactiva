/**
 * Bacteriología Clínica — interfaz de estudio.
 *
 * Modos (cada uno basado en una técnica de aprendizaje con evidencia):
 *  1. Temario        → lectura guiada + autoexplicación (elaborative interrogation).
 *  2. Tarjetas       → recuperación activa bidireccional + efecto de generación + SM-2.
 *  3. Clasificar     → práctica intercalada (interleaving) con re-encolado de errores.
 *  4. Casos clínicos → razonamiento escalonado con justificación de cada paso.
 *  5. Epidemiología  → problemas numéricos generados al azar con diagnóstico del error.
 *  6. Repaso         → opción múltiple con SM-2 y contraste de conceptos confundibles.
 */
(function (root) {
  'use strict';

  const READ_KEY = 'annais-bacterio-read';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const LE = () => root.LearningEngine;
  const D = () => root.BACTERIO_DATA;

  let initialized = false;
  let activeMode = 'temario';

  /* ───────── Estado por modo ───────── */
  const st = {
    sectionId: 'historia',
    selfExplainOpen: {},
    timeline: null, // { order: [...], picked: [], done }
    siteId: null,

    flash: { dir: 'mixed', queue: [], idx: 0, flipped: false, typed: '', showCue: false, stats: { seen: 0, good: 0 } },

    sort: { setId: 'mix', queue: [], idx: 0, answered: null, score: { ok: 0, total: 0 } },

    caseId: null, caseStep: 0, caseAnswers: [],

    epi: { problem: null, input: '', result: null, streak: 0, solved: 0 },

    review: { topic: 'all', queue: [], idx: 0, hints: 0, answered: false, correct: false, chosen: null, stats: { ok: 0, total: 0 } }
  };

  function readSet() {
    try { return new Set(JSON.parse(localStorage.getItem(READ_KEY) || '[]')); } catch { return new Set(); }
  }
  function markRead(id) {
    const s = readSet();
    s.add(id);
    try { localStorage.setItem(READ_KEY, JSON.stringify([...s])); } catch { /* cuota */ }
  }

  /* ───────── Mazos derivados para SM-2 ───────── */
  function flashDeck(dir) {
    const out = [];
    D().TERMS.forEach(t => {
      if (dir === 'term' || dir === 'mixed') out.push({ id: `bact-fc-${t.id}-t`, topic: 'flash', subtopic: t.group, term: t, dir: 'term' });
      if (dir === 'def' || dir === 'mixed') out.push({ id: `bact-fc-${t.id}-d`, topic: 'flash', subtopic: t.group, term: t, dir: 'def' });
    });
    return out;
  }

  function init() {
    if (initialized) return;
    if (!$('bacterioRoot') || !D() || !LE()) return;
    initialized = true;
    render();
  }

  /* ════════════════════════ ESTRUCTURA GENERAL ════════════════════════ */
  function render() {
    const rootEl = $('bacterioRoot');
    if (!rootEl) return;

    const read = readSet();
    const reviewStats = LE().getTopicStats(D().CARDS);
    const flashStats = LE().getTopicStats(flashDeck('mixed'));
    const dueTotal = reviewStats.dueCount + flashStats.dueCount;

    const modes = [
      ['temario', '📚', 'Temario'],
      ['tarjetas', '🃏', 'Tarjetas'],
      ['clasificar', '🧩', 'Clasificar'],
      ['casos', '🩺', 'Casos clínicos'],
      ['epi', '📊', 'Epidemiología'],
      ['repaso', '🧠', 'Repaso']
    ];

    rootEl.innerHTML = `
      <header class="bact-hero">
        <div>
          <p class="bact-eyebrow">Bacteriología clínica · QFB</p>
          <h2>Bacterias, epidemiología y defensa del huésped</h2>
          <p class="bact-hero-sub">Estudia, practica y razona. Tu progreso se guarda en este dispositivo.</p>
        </div>
        <div class="bact-kpis">
          <div class="bact-kpi"><strong>${read.size}/${D().SECTIONS.length}</strong><span>temas leídos</span></div>
          <div class="bact-kpi"><strong>${flashStats.mastered}/${flashStats.total}</strong><span>tarjetas dominadas</span></div>
          <div class="bact-kpi"><strong>${reviewStats.masteryPct}%</strong><span>dominio en repaso</span></div>
          <div class="bact-kpi ${dueTotal ? 'is-due' : ''}"><strong>${dueTotal}</strong><span>por repasar hoy</span></div>
        </div>
      </header>

      <nav class="bact-subnav" role="tablist" aria-label="Modos de estudio de Bacteriología">
        ${modes.map(([id, ic, label]) => `
          <button class="bact-subbtn ${activeMode === id ? 'active' : ''}" data-mode="${id}" role="tab" aria-selected="${activeMode === id}">
            <span class="bact-subicon" aria-hidden="true">${ic}</span><span>${label}</span>
          </button>`).join('')}
      </nav>

      <div id="bacterioStage"></div>
    `;

    rootEl.querySelectorAll('.bact-subbtn').forEach(b => b.addEventListener('click', () => {
      activeMode = b.dataset.mode;
      render();
    }));

    const stage = $('bacterioStage');
    ({ temario: renderTemario, tarjetas: renderFlash, clasificar: renderSort, casos: renderCases, epi: renderEpi, repaso: renderReview })[activeMode](stage);
  }

  function confusableBox(key) {
    const c = D().CONFUSABLES[key];
    if (!c) return '';
    return `
      <div class="confusable-box">
        <h4>⚠️ No los confundas: ${c.title}</h4>
        <div class="confusable-cols">
          <div class="confusable-col"><strong>${c.left.title}</strong><ul>${c.left.points.map(p => `<li>${p}</li>`).join('')}</ul></div>
          <div class="confusable-col"><strong>${c.right.title}</strong><ul>${c.right.points.map(p => `<li>${p}</li>`).join('')}</ul></div>
        </div>
      </div>`;
  }

  function progressBar(done, total) {
    const pct = total ? Math.round((done / total) * 100) : 0;
    return `<div class="bact-progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>`;
  }

  /* ════════════════════════ 1. TEMARIO ════════════════════════ */
  function renderTemario(stage) {
    const sections = D().SECTIONS;
    const idx = Math.max(0, sections.findIndex(s => s.id === st.sectionId));
    const s = sections[idx];
    const read = readSet();

    stage.innerHTML = `
      <div class="bact-chipbar" role="tablist" aria-label="Temas">
        ${sections.map(x => `
          <button class="bact-chip ${x.id === s.id ? 'active' : ''}" data-sec="${x.id}">
            ${x.icon} ${x.title}${read.has(x.id) ? ' <span class="bact-check" aria-label="leído">✓</span>' : ''}
          </button>`).join('')}
      </div>

      <article class="biochem-card bact-section">
        <div class="biochem-card-header">
          <div>
            <h2>${s.icon} ${s.title}</h2>
            <p class="bact-muted">${s.summary}</p>
          </div>
        </div>
        ${sectionBody(s)}
        ${s.fix ? `<div class="bact-fix"><strong>Nota de precisión:</strong> ${s.fix}</div>` : ''}
        ${s.selfExplain ? selfExplainBlock(s) : ''}
        <div class="bact-nav-row">
          <button class="btn-secondary btn-sm" id="secPrev" ${idx === 0 ? 'disabled' : ''}>← Anterior</button>
          <button class="btn-primary btn-sm" id="secDone">${read.has(s.id) ? '✓ Leído · Siguiente →' : 'Marcar como leído y seguir →'}</button>
        </div>
      </article>
    `;

    stage.querySelectorAll('[data-sec]').forEach(b => b.addEventListener('click', () => {
      st.sectionId = b.dataset.sec;
      st.siteId = null;
      renderTemario(stage);
      stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
    $('secPrev').addEventListener('click', () => {
      st.sectionId = sections[idx - 1].id;
      renderTemario(stage);
    });
    $('secDone').addEventListener('click', () => {
      markRead(s.id);
      st.sectionId = sections[(idx + 1) % sections.length].id;
      render();
      $('bacterioStage').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    bindSelfExplain(stage, s);
    bindTimeline(stage, s);
    bindBodyMap(stage, s);
  }

  function table(t) {
    return `
      <div class="table-scroll">
        <table class="etc-table bact-table">
          ${t.caption ? `<caption>${t.caption}</caption>` : ''}
          <thead><tr>${t.head.map(h => `<th>${h}</th>`).join('')}</tr></thead>
          <tbody>${t.rows.map(r => `<tr>${r.map((c, i) => `<td>${i === 0 ? `<strong>${c}</strong>` : c}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>`;
  }

  function sectionBody(s) {
    let h = '';
    if (s.timeline) {
      h += `<ol class="bact-timeline">${s.timeline.map(t => `
        <li><span class="bact-year">${t.label}</span><div><strong>${t.who}</strong><p>${t.what}</p></div></li>`).join('')}</ol>`;
      h += timelineGame();
    }
    if (s.points) h += `<ul class="bact-points">${s.points.map(p => `<li>${p}</li>`).join('')}</ul>`;
    if (s.cards) {
      h += `<div class="carbs-cards-grid">${s.cards.map(c => `
        <div class="carbs-mini-card"><h4><span>${c.title}</span></h4><p><em>${c.tag}</em></p><p>${c.body}</p></div>`).join('')}</div>`;
    }
    if (s.table) h += table(s.table);
    if (s.groups) {
      h += `<div class="carbs-cards-grid">${s.groups.map(g => `
        <div class="carbs-mini-card"><h4><span>${g.name}</span></h4><ul class="bact-mini-list">${g.items.map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div>`;
    }
    if (s.list) h += `<ul class="bact-points">${s.list.map(p => `<li>${p}</li>`).join('')}</ul>`;
    if (s.entry) {
      h += `<h3 class="bact-h3">Vías de entrada</h3><div class="bact-tags">${s.entry.map(e => `<span class="bact-tag">${e}</span>`).join('')}</div>`;
      h += `<h3 class="bact-h3">Factores de adquisición</h3><ul class="bact-points">${s.acquisition.map(p => `<li>${p}</li>`).join('')}</ul>`;
      h += `<h3 class="bact-h3">Mecanismos de transmisión</h3><div class="carbs-cards-grid">${s.mechanisms.map(m => `
        <div class="carbs-mini-card"><h4><span>${m.name}</span></h4><p>${m.body}</p></div>`).join('')}</div>`;
      h += `<h3 class="bact-h3">Transmisión vertical</h3>${table(s.verticalTable)}`;
      h += `<h3 class="bact-h3">Transmisión horizontal: ejemplos</h3>${table(s.horizontalTable)}`;
      h += `<ul class="bact-points">${s.extra.map(p => `<li>${p}</li>`).join('')}</ul>`;
    }
    if (s.relations) {
      h += `<div class="carbs-cards-grid">${s.relations.map(r => `
        <div class="carbs-mini-card"><h4><span>${r.name}</span><span class="bact-sign">${r.sign}</span></h4><p>${r.body}</p><p><strong>Ejemplo:</strong> ${r.example}</p></div>`).join('')}</div>`;
    }
    if (s.types) {
      h += `<div class="carbs-cards-grid">${s.types.map(t => `
        <div class="carbs-mini-card"><h4><span>${t.name}</span></h4><p>${t.body}</p></div>`).join('')}</div>`;
    }
    if (s.sites) h += bodyMap(s);
    if (s.barriers) {
      h += `<h3 class="bact-h3">Barreras de defensa</h3><div class="carbs-cards-grid">${s.barriers.map(b => `
        <div class="carbs-mini-card"><h4><span>${b.name}</span></h4><ul class="bact-mini-list">${b.items.map(i => `<li>${i}</li>`).join('')}</ul></div>`).join('')}</div>`;
      h += `<h3 class="bact-h3">Respuesta inmune</h3><div class="carbs-cards-grid">${s.immunity.map(b => `
        <div class="carbs-mini-card"><h4><span>${b.name}</span></h4><p>${b.body}</p></div>`).join('')}</div>`;
    }
    return h;
  }

  /* Autoexplicación: escribir antes de ver la respuesta modelo */
  function selfExplainBlock(s) {
    const open = st.selfExplainOpen[s.id];
    return `
      <div class="bact-self">
        <h3>🧠 Explícalo con tus palabras</h3>
        <p>${s.selfExplain.prompt}</p>
        <textarea id="selfText" rows="3" placeholder="Escribe tu explicación antes de ver la respuesta…" aria-label="Tu explicación">${esc(open ? open.text : '')}</textarea>
        ${open
          ? `<div class="bact-model"><strong>Respuesta modelo:</strong> ${s.selfExplain.answer}
               <p class="bact-muted" style="margin-top:0.4rem;">Compara: ¿mencionaste la causa, el mecanismo y la consecuencia? Si te faltó algo, vuelve a escribirlo.</p></div>`
          : `<button class="btn-secondary btn-sm" id="selfReveal">Ver respuesta modelo</button>`}
      </div>`;
  }

  function bindSelfExplain(stage, s) {
    const btn = $('selfReveal');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const text = $('selfText').value.trim();
      if (text.length < 15) {
        $('selfText').focus();
        $('selfText').placeholder = 'Escribe al menos una idea: el esfuerzo de explicar es lo que consolida el aprendizaje.';
        return;
      }
      st.selfExplainOpen[s.id] = { text };
      renderTemario(stage);
    });
  }

  /* Juego: ordenar la línea de tiempo */
  function timelineGame() {
    const tl = D().SECTIONS[0].timeline;
    if (!st.timeline) st.timeline = { order: shuffle(tl.map((_, i) => i)), picked: [], wrong: null };
    const g = st.timeline;
    const done = g.picked.length === tl.length;
    return `
      <div class="bact-game" id="tlGame">
        <h3>⏳ Ordena cronológicamente</h3>
        <p class="bact-muted">Toca a los personajes del más antiguo al más reciente.</p>
        <div class="bact-tl-picked">${g.picked.map((i, n) => `<span class="bact-tag ok">${n + 1}. ${tl[i].who} (${tl[i].label})</span>`).join('') || '<span class="bact-muted">—</span>'}</div>
        ${done
          ? `<p class="bact-ok-msg">¡Correcto! Observación (1673) → vacunación (1796) → teoría microbiana (1857–1882) → clasificación serológica (1933).</p>
             <button class="btn-secondary btn-sm" id="tlReset">Repetir</button>`
          : `<div class="bact-tl-options">${g.order.filter(i => !g.picked.includes(i)).map(i => `
              <button class="bact-opt ${g.wrong === i ? 'shake' : ''}" data-tl="${i}">${tl[i].who}</button>`).join('')}</div>`}
      </div>`;
  }

  function bindTimeline(stage, s) {
    if (!s.timeline) return;
    const tl = s.timeline;
    stage.querySelectorAll('[data-tl]').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.tl;
      const expected = st.timeline.picked.length; // índices en orden cronológico
      if (i === expected) {
        st.timeline.picked.push(i);
        st.timeline.wrong = null;
      } else {
        st.timeline.wrong = i;
      }
      $('tlGame').outerHTML = timelineGame();
      bindTimeline(stage, s);
    }));
    const r = $('tlReset');
    if (r) r.addEventListener('click', () => {
      st.timeline = null;
      $('tlGame').outerHTML = timelineGame();
      bindTimeline(stage, s);
    });
    void tl;
  }

  /* Mapa corporal de la microbiota */
  function bodyMap(s) {
    const sel = s.sites.find(x => x.id === st.siteId);
    return `
      <h3 class="bact-h3">Mapa de la microbiota normal</h3>
      <div class="biochem-grid-2 bact-bodymap">
        <div class="svg-stage">
          <svg viewBox="0 0 200 260" style="width:100%;height:auto;max-width:260px;" role="img" aria-label="Silueta humana con sitios de microbiota normal">
            <g fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5">
              <circle cx="100" cy="48" r="26"/>
              <rect x="88" y="72" width="24" height="12" rx="4"/>
              <path d="M62 86 Q100 78 138 86 L146 168 Q140 210 128 214 L72 214 Q60 210 54 168 Z"/>
              <path d="M62 90 L36 150 L44 156 L68 108 Z"/>
              <path d="M138 90 L164 150 L156 156 L132 108 Z"/>
              <path d="M76 212 L72 256 L92 256 L98 214 Z"/>
              <path d="M124 212 L128 256 L108 256 L102 214 Z"/>
            </g>
            <path d="M90 130 Q112 122 120 140 Q118 160 104 162" fill="none" stroke="#fda4af" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
            <path d="M80 170 Q100 165 122 172 Q130 190 118 204 Q100 210 82 202 Q72 188 80 170" fill="none" stroke="#fdba74" stroke-width="6" opacity="0.7"/>
            ${s.sites.map(p => `
              <g class="bact-site ${p.id === st.siteId ? 'active' : ''}" data-site="${p.id}" tabindex="0" role="button" aria-label="${p.name}">
                <circle cx="${p.x}" cy="${p.y}" r="11" fill="transparent"/>
                <circle cx="${p.x}" cy="${p.y}" r="${p.id === st.siteId ? 7 : 5.5}" />
              </g>`).join('')}
          </svg>
        </div>
        <div class="step-detail-box">
          ${sel
            ? `<h3>${sel.name}</h3><p>${sel.flora}</p>`
            : `<h3>Toca un punto del cuerpo</h3><p class="bact-muted">Cada punto es un sitio con microbiota normal. Antes de tocarlo, intenta recordar qué microorganismo predomina ahí.</p>`}
          <div class="bact-tags" style="margin-top:0.6rem;">
            ${s.sites.map(p => `<button class="bact-tag-btn ${p.id === st.siteId ? 'active' : ''}" data-site="${p.id}">${p.name}</button>`).join('')}
          </div>
        </div>
      </div>`;
  }

  function bindBodyMap(stage, s) {
    if (!s.sites) return;
    const pick = id => {
      st.siteId = id;
      const y = window.scrollY;
      renderTemario(stage);
      window.scrollTo(0, y);
    };
    stage.querySelectorAll('[data-site]').forEach(el => {
      el.addEventListener('click', () => pick(el.dataset.site));
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(el.dataset.site); } });
    });
  }

  /* ════════════════════════ 2. TARJETAS (recuperación activa) ════════════════════════ */
  function startFlash() {
    st.flash.queue = LE().buildStudySession(flashDeck(st.flash.dir), { limit: 15 });
    st.flash.idx = 0;
    st.flash.flipped = false;
    st.flash.typed = '';
    st.flash.showCue = false;
    st.flash.stats = { seen: 0, good: 0 };
  }

  function renderFlash(stage) {
    const f = st.flash;
    if (!f.queue.length) startFlash();
    const card = f.queue[f.idx];
    const stats = LE().getTopicStats(flashDeck(f.dir));

    let body;
    if (!card) {
      body = `
        <div class="bact-done">
          <h3>Sesión terminada 🎉</h3>
          <p>Recordaste bien <strong>${f.stats.good}</strong> de <strong>${f.stats.seen}</strong> intentos. Las tarjetas difíciles volverán antes; las fáciles, más tarde.</p>
          <button class="btn-primary" id="fcRestart">Nueva sesión</button>
        </div>`;
    } else {
      const t = card.term;
      const front = card.dir === 'term'
        ? `<span class="bact-fc-kind">Define el término</span><p class="bact-fc-big">${t.term}</p>`
        : `<span class="bact-fc-kind">¿Qué término es?</span><p class="bact-fc-def">${t.def}</p>`;
      const back = card.dir === 'term'
        ? `<p class="bact-fc-def">${t.def}</p>${t.fix ? `<p class="bact-fix-inline">${t.fix}</p>` : ''}`
        : `<p class="bact-fc-big">${t.term}</p>`;

      body = `
        <div class="bact-fc-meta"><span>Tarjeta ${f.idx + 1} de ${f.queue.length}</span>${progressBar(f.idx, f.queue.length)}</div>
        <div class="bact-fc ${f.flipped ? 'flipped' : ''}">
          <div class="bact-fc-face">${front}</div>
          ${f.flipped ? `<div class="bact-fc-answer"><span class="bact-fc-kind">Respuesta</span>${back}</div>` : ''}
        </div>

        ${!f.flipped ? `
          <label class="bact-label" for="fcInput">Escribe tu respuesta (opcional, pero mejora la memoria):</label>
          <textarea id="fcInput" rows="2" placeholder="${card.dir === 'term' ? 'Definición con tus palabras…' : 'Nombre del término…'}">${esc(f.typed)}</textarea>
          ${f.showCue ? `<p class="bact-cue">💡 ${t.cue}</p>` : ''}
          <div class="bact-nav-row">
            ${!f.showCue ? '<button class="btn-ghost btn-sm" id="fcCue">💡 Pista</button>' : '<span></span>'}
            <button class="btn-primary" id="fcFlip">Mostrar respuesta</button>
          </div>` : `
          ${f.typed ? `<div class="bact-yours"><strong>Tu respuesta:</strong> ${esc(f.typed)}</div>` : ''}
          <p class="bact-label">¿Qué tan bien lo recordaste?</p>
          <div class="bact-rate">
            <button class="bact-rate-btn again" data-q="1">Otra vez<small>no lo recordé</small></button>
            <button class="bact-rate-btn hard" data-q="3">Difícil<small>con esfuerzo</small></button>
            <button class="bact-rate-btn good" data-q="4">Bien<small>con duda leve</small></button>
            <button class="bact-rate-btn easy" data-q="5">Fácil<small>inmediato</small></button>
          </div>`}
      `;
    }

    stage.innerHTML = `
      <div class="biochem-card">
        <div class="biochem-card-header">
          <div>
            <h2>🃏 Tarjetas de memoria</h2>
            <p class="bact-muted">Recuerda <em>antes</em> de voltear. Calificar con honestidad ajusta cuándo vuelve cada tarjeta (SM-2).</p>
          </div>
          <div class="mode-pills">
            <button class="mode-pill ${f.dir === 'mixed' ? 'active' : ''}" data-dir="mixed">Mixto</button>
            <button class="mode-pill ${f.dir === 'term' ? 'active' : ''}" data-dir="term">Término → def.</button>
            <button class="mode-pill ${f.dir === 'def' ? 'active' : ''}" data-dir="def">Def. → término</button>
          </div>
        </div>
        <div class="sm2-stats-row">
          <div class="sm2-stat-box"><div class="sm2-stat-num">${stats.masteryPct}%</div><div class="sm2-stat-lbl">Dominio</div></div>
          <div class="sm2-stat-box"><div class="sm2-stat-num">${stats.dueCount}</div><div class="sm2-stat-lbl">Por repasar</div></div>
          <div class="sm2-stat-box"><div class="sm2-stat-num">${stats.newCount}</div><div class="sm2-stat-lbl">Nuevas</div></div>
          <div class="sm2-stat-box"><div class="sm2-stat-num">${D().TERMS.length}</div><div class="sm2-stat-lbl">Términos</div></div>
        </div>
        ${body}
        ${card && f.flipped && f.lastAgain ? confusableBox(card.subtopic) : ''}
      </div>`;

    stage.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('click', () => {
      f.dir = b.dataset.dir;
      startFlash();
      renderFlash(stage);
    }));
    const inp = $('fcInput');
    if (inp) inp.addEventListener('input', () => { f.typed = inp.value; });
    const cue = $('fcCue');
    if (cue) cue.addEventListener('click', () => { f.showCue = true; renderFlash(stage); });
    const flip = $('fcFlip');
    if (flip) flip.addEventListener('click', () => { f.flipped = true; f.lastAgain = false; renderFlash(stage); });
    stage.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => {
      let q = +b.dataset.q;
      if (f.showCue && q > 3) q -= 1; // usar pista reduce la calidad del recuerdo
      LE().reviewItem(card.id, q);
      f.stats.seen += 1;
      if (q >= 4) f.stats.good += 1;
      if (q < 3) {
        // Re-encolar 3 posiciones adelante y mostrar contraste si es un grupo confundible
        f.queue.splice(Math.min(f.queue.length, f.idx + 4), 0, card);
        if (D().CONFUSABLES[card.subtopic] && !f.lastAgain) {
          f.lastAgain = true;
          renderFlash(stage);
          // el usuario lee el contraste y luego continúa con el botón
          const row = document.createElement('div');
          row.className = 'bact-nav-row';
          row.innerHTML = '<span></span><button class="btn-primary" id="fcContinue">Continuar →</button>';
          stage.querySelector('.biochem-card').appendChild(row);
          stage.querySelectorAll('[data-q]').forEach(x => { x.disabled = true; });
          $('fcContinue').addEventListener('click', () => nextFlash(stage));
          return;
        }
      }
      nextFlash(stage);
    }));
    const rs = $('fcRestart');
    if (rs) rs.addEventListener('click', () => { startFlash(); render(); });
  }

  function nextFlash(stage) {
    const f = st.flash;
    f.idx += 1;
    f.flipped = false;
    f.typed = '';
    f.showCue = false;
    f.lastAgain = false;
    renderFlash(stage);
  }

  /* ════════════════════════ 3. CLASIFICAR (intercalado) ════════════════════════ */
  function startSort() {
    const sets = D().SORT_SETS;
    let items = [];
    if (st.sort.setId === 'mix') {
      sets.forEach(s => {
        shuffle(s.items).slice(0, 3).forEach((it, k) => items.push({ ...it, set: s, subtopic: s.id, uid: `${s.id}-${s.items.indexOf(it)}`, k }));
      });
      items = LE().interleaveItems(shuffle(items));
    } else {
      const s = sets.find(x => x.id === st.sort.setId);
      items = shuffle(s.items).map(it => ({ ...it, set: s, subtopic: s.id, uid: `${s.id}-${s.items.indexOf(it)}` }));
    }
    st.sort.queue = items;
    st.sort.idx = 0;
    st.sort.answered = null;
    st.sort.score = { ok: 0, total: 0 };
  }

  function renderSort(stage) {
    const so = st.sort;
    if (!so.queue.length) startSort();
    const item = so.queue[so.idx];

    let body;
    if (!item) {
      const pct = so.score.total ? Math.round((so.score.ok / so.score.total) * 100) : 0;
      body = `
        <div class="bact-done">
          <h3>${pct >= 85 ? '¡Excelente discriminación! 🎯' : pct >= 60 ? 'Buen trabajo 👍' : 'Sigue practicando 💪'}</h3>
          <p>Primer intento correcto: <strong>${so.score.ok}/${so.score.total}</strong> (${pct}%). Los errores se repitieron hasta acertarlos.</p>
          <button class="btn-primary" id="sortRestart">Otra ronda</button>
        </div>`;
    } else {
      const a = so.answered;
      body = `
        <div class="bact-fc-meta"><span>${so.idx + 1} de ${so.queue.length} · <em>${item.set.title}</em></span>${progressBar(so.idx, so.queue.length)}</div>
        <div class="bact-sort-card">
          <span class="bact-fc-kind">${item.set.question}</span>
          <p class="bact-sort-item">${item.text}</p>
        </div>
        <div class="bact-sort-cats">
          ${item.set.categories.map(c => {
            let cls = '';
            if (a) cls = c === item.cat ? 'correct' : c === a.choice ? 'incorrect' : 'dim';
            return `<button class="bact-opt ${cls}" data-cat="${esc(c)}" ${a ? 'disabled' : ''}>${c}</button>`;
          }).join('')}
        </div>
        ${a ? `
          <div class="bact-feedback ${a.ok ? 'ok' : 'bad'}">
            <strong>${a.ok ? '¡Correcto!' : `Es «${item.cat}».`}</strong> ${item.why}
            ${a.ok ? '' : '<br><small>Volverá a aparecer más adelante en esta ronda.</small>'}
          </div>
          <div class="bact-nav-row"><span></span><button class="btn-primary" id="sortNext">Siguiente →</button></div>` : ''}
      `;
    }

    stage.innerHTML = `
      <div class="biochem-card">
        <div class="biochem-card-header">
          <div>
            <h2>🧩 Clasificar</h2>
            <p class="bact-muted">Mezclar temas obliga a <em>decidir</em> qué concepto aplica, no solo a repetirlo. Es más difícil, y por eso fija mejor.</p>
          </div>
          <select id="sortSet" class="select-input" aria-label="Conjunto a practicar">
            <option value="mix" ${so.setId === 'mix' ? 'selected' : ''}>🔀 Mezcla intercalada (recomendado)</option>
            ${D().SORT_SETS.map(s => `<option value="${s.id}" ${so.setId === s.id ? 'selected' : ''}>${s.title}</option>`).join('')}
          </select>
        </div>
        ${body}
      </div>`;

    $('sortSet').addEventListener('change', e => { so.setId = e.target.value; startSort(); renderSort(stage); });
    stage.querySelectorAll('[data-cat]').forEach(b => b.addEventListener('click', () => {
      const choice = b.dataset.cat;
      const ok = choice === item.cat;
      if (!item.retry) {
        so.score.total += 1;
        if (ok) so.score.ok += 1;
        LE().reviewItem(`bact-sort-${item.uid}`, ok ? 4 : 1);
      }
      if (!ok) so.queue.splice(Math.min(so.queue.length, so.idx + 3), 0, { ...item, retry: true });
      so.answered = { choice, ok };
      renderSort(stage);
    }));
    const nx = $('sortNext');
    if (nx) nx.addEventListener('click', () => { so.idx += 1; so.answered = null; renderSort(stage); });
    const rs = $('sortRestart');
    if (rs) rs.addEventListener('click', () => { startSort(); render(); });
  }

  /* ════════════════════════ 4. CASOS CLÍNICOS ════════════════════════ */
  function renderCases(stage) {
    const cases = D().CASES;
    if (!st.caseId) {
      stage.innerHTML = `
        <div class="biochem-card">
          <div class="biochem-card-header">
            <div>
              <h2>🩺 Casos clínicos</h2>
              <p class="bact-muted">Cada caso se resuelve por pasos. Antes de elegir, pregúntate <em>por qué</em>: la explicación aparece después de cada respuesta.</p>
            </div>
          </div>
          <div class="carbs-cards-grid">
            ${cases.map(c => {
              const s = LE().getItemState(`bact-case-${c.id}`);
              const status = s.lastReviewedAt ? (s.lastQuality >= 4 ? '✓ Resuelto' : '↻ Repasar') : 'Nuevo';
              return `
                <button class="bact-case-card" data-case="${c.id}">
                  <span class="bact-diff ${c.difficulty.toLowerCase()}">${c.difficulty}</span>
                  <strong>${c.title}</strong>
                  <span class="bact-muted">${c.steps.length} pasos · ${status}</span>
                </button>`;
            }).join('')}
          </div>
        </div>`;
      stage.querySelectorAll('[data-case]').forEach(b => b.addEventListener('click', () => {
        st.caseId = b.dataset.case;
        st.caseStep = 0;
        st.caseAnswers = [];
        renderCases(stage);
      }));
      return;
    }

    const c = cases.find(x => x.id === st.caseId);
    const finished = st.caseAnswers.length === c.steps.length && st.caseAnswers.every(a => a != null);
    const correctCount = st.caseAnswers.filter((a, i) => a === c.steps[i].correct).length;

    stage.innerHTML = `
      <div class="biochem-card">
        <div class="biochem-card-header">
          <div>
            <span class="bact-diff ${c.difficulty.toLowerCase()}">${c.difficulty}</span>
            <h2 style="margin-top:0.35rem;">${c.title}</h2>
          </div>
          <button class="btn-secondary btn-sm" id="caseBack">← Todos los casos</button>
        </div>
        <div class="bact-scenario">${c.scenario}</div>
        ${c.steps.map((s, i) => {
          if (i > st.caseStep) return `<div class="bact-step locked"><span>Paso ${i + 1}</span> 🔒 Responde el paso anterior</div>`;
          const ans = st.caseAnswers[i];
          return `
            <div class="bact-step">
              <p class="bact-step-q"><span>Paso ${i + 1}</span> ${s.q}</p>
              <div class="sm2-options">
                ${s.options.map((o, k) => {
                  let cls = 'sm2-opt-btn';
                  if (ans != null) cls += k === s.correct ? ' correct' : k === ans ? ' incorrect' : '';
                  return `<button class="${cls}" data-step="${i}" data-opt="${k}" ${ans != null ? 'disabled' : ''}>${o}</button>`;
                }).join('')}
              </div>
              ${ans != null ? `<div class="bact-feedback ${ans === s.correct ? 'ok' : 'bad'}"><strong>${ans === s.correct ? 'Correcto.' : 'Razonamiento:'}</strong> ${s.why}</div>` : ''}
            </div>`;
        }).join('')}
        ${finished ? `
          <div class="bact-done">
            <h3>${correctCount === c.steps.length ? 'Caso resuelto sin errores 🏅' : `Caso completado: ${correctCount}/${c.steps.length}`}</h3>
            <div class="bact-nav-row" style="justify-content:center;">
              <button class="btn-secondary" id="caseRetry">Repetir caso</button>
              <button class="btn-primary" id="caseNext">Siguiente caso →</button>
            </div>
          </div>` : ''}
      </div>`;

    $('caseBack').addEventListener('click', () => { st.caseId = null; render(); });
    stage.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.step;
      st.caseAnswers[i] = +b.dataset.opt;
      if (i === st.caseStep && st.caseStep < c.steps.length - 1) st.caseStep += 1;
      if (st.caseAnswers.length === c.steps.length && st.caseAnswers.every(a => a != null)) {
        const ok = st.caseAnswers.filter((a, k) => a === c.steps[k].correct).length;
        LE().reviewItem(`bact-case-${c.id}`, ok === c.steps.length ? 5 : ok >= c.steps.length - 1 ? 3 : 1);
      }
      renderCases(stage);
    }));
    const retry = $('caseRetry');
    if (retry) retry.addEventListener('click', () => { st.caseStep = 0; st.caseAnswers = []; renderCases(stage); });
    const next = $('caseNext');
    if (next) next.addEventListener('click', () => {
      const i = cases.findIndex(x => x.id === c.id);
      st.caseId = cases[(i + 1) % cases.length].id;
      st.caseStep = 0;
      st.caseAnswers = [];
      renderCases(stage);
      stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ════════════════════════ 5. EPIDEMIOLOGÍA (cálculo) ════════════════════════ */
  const rnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  const fmt = n => n.toLocaleString('es-MX', { maximumFractionDigits: 2 });

  function newEpiProblem() {
    const kinds = ['incidencia', 'prevalencia', 'mortalidad'];
    const kind = kinds[rnd(0, kinds.length - 1)];
    const towns = ['Morelia', 'Uruapan', 'Pátzcuaro', 'Zamora', 'Toluca', 'Querétaro', 'Puebla', 'Oaxaca'];
    const diseases = ['tuberculosis', 'tos ferina', 'escarlatina', 'salmonelosis', 'infección urinaria'];
    const town = towns[rnd(0, towns.length - 1)];
    const dis = diseases[rnd(0, diseases.length - 1)];
    const N = rnd(8, 60) * 1000;
    // Casos previos = 3–10 % de la población: así usar la población total en vez de la población
    // en riesgo cambia el resultado lo suficiente para detectar ese error conceptual.
    const prev = Math.round(N * rnd(30, 100) / 1000);
    const nuevos = Math.round(N * rnd(10, 50) / 1000);
    const deaths = rnd(3, 60);

    if (kind === 'incidencia') {
      const atRisk = N - prev;
      const answer = (nuevos / atRisk) * 1000;
      return {
        kind, unit: 'casos por 1,000 habitantes en riesgo',
        text: `En ${town} (${fmt(N)} habitantes) había <strong>${prev}</strong> personas con ${dis} al inicio del año. Durante el año se diagnosticaron <strong>${nuevos}</strong> casos nuevos. Calcula la <strong>incidencia acumulada</strong> por 1,000 habitantes en riesgo.`,
        answer,
        traps: [
          { value: (nuevos / N) * 1000, msg: 'Usaste la población total. En la incidencia, el denominador es la población EN RIESGO: hay que restar a quienes ya estaban enfermos.' },
          { value: ((nuevos + prev) / atRisk) * 1000, msg: 'Sumaste los casos previos. La incidencia solo cuenta casos NUEVOS.' },
          { value: ((nuevos + prev) / N) * 1000, msg: 'Eso es la prevalencia (nuevos + existentes / población total), no la incidencia.' }
        ],
        steps: [
          `Población en riesgo = ${fmt(N)} − ${prev} = <strong>${fmt(atRisk)}</strong> (los ya enfermos no pueden ser casos nuevos).`,
          `Incidencia = casos nuevos / población en riesgo = ${nuevos} / ${fmt(atRisk)} = ${(nuevos / atRisk).toFixed(5)}`,
          `× 1,000 = <strong>${fmt(answer)}</strong> casos nuevos por cada 1,000 habitantes en riesgo.`
        ]
      };
    }
    if (kind === 'prevalencia') {
      const answer = ((prev + nuevos) / N) * 100;
      return {
        kind, unit: '% de la población',
        text: `En ${town} (${fmt(N)} habitantes) había <strong>${prev}</strong> casos de ${dis} al inicio del período y aparecieron <strong>${nuevos}</strong> casos nuevos. Calcula la <strong>prevalencia de período</strong> en porcentaje.`,
        answer,
        traps: [
          { value: (nuevos / N) * 100, msg: 'Contaste solo los casos nuevos: eso se acerca a la incidencia. La prevalencia incluye nuevos + existentes.' },
          { value: (prev / N) * 100, msg: 'Esa es la prevalencia puntual al INICIO; la de período también suma los casos nuevos.' }
        ],
        steps: [
          `Casos totales = existentes + nuevos = ${prev} + ${nuevos} = <strong>${prev + nuevos}</strong>.`,
          `Prevalencia = casos totales / población total = ${prev + nuevos} / ${fmt(N)} = ${((prev + nuevos) / N).toFixed(5)}`,
          `× 100 = <strong>${fmt(answer)} %</strong> de la población.`
        ]
      };
    }
    const answer = (deaths / N) * 100000;
    return {
      kind, unit: 'defunciones por 100,000 habitantes',
      text: `En ${town} (${fmt(N)} habitantes) se registraron <strong>${deaths}</strong> defunciones por ${dis} en un año, entre <strong>${nuevos + prev}</strong> personas enfermas. Calcula la <strong>tasa de mortalidad específica</strong> por 100,000 habitantes.`,
      answer,
      traps: [
        { value: (deaths / (nuevos + prev)) * 100000, msg: 'Dividiste entre los enfermos: eso es la letalidad. La mortalidad usa la población TOTAL como denominador.' },
        { value: (deaths / N) * 1000, msg: 'Revisa el factor: se pidió por 100,000 habitantes, no por 1,000.' }
      ],
      steps: [
        `Mortalidad = defunciones / población total = ${deaths} / ${fmt(N)} = ${(deaths / N).toFixed(6)}`,
        `× 100,000 = <strong>${fmt(answer)}</strong> defunciones por cada 100,000 habitantes.`,
        'Ojo: si divides entre los enfermos obtienes la <em>letalidad</em> (gravedad de la enfermedad), que es otra medida.'
      ]
    };
  }

  function renderEpi(stage) {
    const e = st.epi;
    if (!e.problem) e.problem = newEpiProblem();
    const p = e.problem;
    const titles = { incidencia: 'Incidencia acumulada', prevalencia: 'Prevalencia', mortalidad: 'Mortalidad específica' };

    stage.innerHTML = `
      <div class="biochem-card">
        <div class="biochem-card-header">
          <div>
            <h2>📊 Laboratorio de epidemiología</h2>
            <p class="bact-muted">Problemas nuevos cada vez. Si te equivocas, la app detecta <em>qué</em> error conceptual cometiste.</p>
          </div>
          <div class="bact-streak">🔥 Racha: <strong>${e.streak}</strong> · Resueltos: <strong>${e.solved}</strong></div>
        </div>
        <div class="bact-formulas">
          <div><strong>Incidencia</strong> = casos nuevos ÷ población en riesgo</div>
          <div><strong>Prevalencia</strong> = (casos nuevos + existentes) ÷ población total</div>
          <div><strong>Mortalidad</strong> = defunciones ÷ población total</div>
        </div>
        <div class="bact-scenario"><span class="bact-fc-kind">${titles[p.kind]}</span><p>${p.text}</p></div>
        <label class="bact-label" for="epiInput">Tu resultado (${p.unit}):</label>
        <div class="bact-epi-row">
          <input id="epiInput" class="select-input" type="text" inputmode="decimal" autocomplete="off" placeholder="Ej. 12.5" value="${esc(e.input)}" ${e.result ? 'disabled' : ''}>
          ${e.result ? '' : '<button class="btn-primary" id="epiCheck">Comprobar</button>'}
        </div>
        ${e.result ? `
          <div class="bact-feedback ${e.result.ok ? 'ok' : 'bad'}">
            <strong>${e.result.ok ? '¡Correcto!' : 'Aún no.'}</strong> ${e.result.msg}
          </div>
          <div class="step-detail-box">
            <h3>Resolución paso a paso</h3>
            <ol class="bact-solution">${p.steps.map(s => `<li>${s}</li>`).join('')}</ol>
          </div>
          <div class="bact-nav-row"><span></span><button class="btn-primary" id="epiNext">Nuevo problema →</button></div>` : ''}
      </div>`;

    const inp = $('epiInput');
    inp.addEventListener('input', () => { e.input = inp.value; });
    inp.addEventListener('keydown', ev => { if (ev.key === 'Enter' && $('epiCheck')) $('epiCheck').click(); });
    const chk = $('epiCheck');
    if (chk) chk.addEventListener('click', () => {
      const v = parseFloat(String(e.input).replace(/,/g, '.').replace(/[^\d.\-]/g, ''));
      if (Number.isNaN(v)) { inp.focus(); return; }
      const close = (a, b) => Math.abs(a - b) <= Math.max(0.01, Math.abs(b) * 0.01);
      if (close(v, p.answer)) {
        e.streak += 1;
        e.solved += 1;
        e.result = { ok: true, msg: `El resultado es ${fmt(p.answer)} ${p.unit}.` };
        LE().reviewItem(`bact-epi-${p.kind}`, 4);
      } else {
        const trap = p.traps.find(t => close(v, t.value));
        e.streak = 0;
        e.result = { ok: false, msg: trap ? trap.msg : `El resultado correcto es ${fmt(p.answer)} ${p.unit}. Revisa el numerador, el denominador y el factor de multiplicación.` };
        LE().reviewItem(`bact-epi-${p.kind}`, 1);
      }
      renderEpi(stage);
    });
    const nx = $('epiNext');
    if (nx) nx.addEventListener('click', () => { e.problem = newEpiProblem(); e.input = ''; e.result = null; renderEpi(stage); });
  }

  /* ════════════════════════ 6. REPASO (SM-2) ════════════════════════ */
  function startReview() {
    const r = st.review;
    r.queue = LE().buildStudySession(D().CARDS, { limit: 12, topicFilter: r.topic });
    r.idx = 0;
    r.hints = 0;
    r.answered = false;
    r.stats = { ok: 0, total: 0 };
  }

  function renderReview(stage) {
    const r = st.review;
    if (!r.queue.length) startReview();
    const card = r.queue[r.idx];
    const topics = D().TOPIC_LABELS;

    const bars = Object.keys(topics).map(t => {
      const s = LE().getTopicStats(D().CARDS, t);
      return `<div class="bact-bar-row"><span>${topics[t]}</span><div class="bact-progress"><span style="width:${s.masteryPct}%"></span></div><em>${s.masteryPct}%</em></div>`;
    }).join('');

    let body;
    if (!card) {
      body = `
        <div class="bact-done">
          <h3>Sesión completada 🎉</h3>
          <p>Aciertos: <strong>${r.stats.ok}/${r.stats.total}</strong>. Lo que fallaste volverá pronto; lo que dominas, en días o semanas.</p>
          <button class="btn-primary" id="revRestart">Nueva sesión</button>
        </div>`;
    } else {
      body = `
        <div class="bact-fc-meta"><span>${topics[card.topic]} · ${r.idx + 1} de ${r.queue.length}</span>${progressBar(r.idx, r.queue.length)}</div>
        <div class="sm2-question-box">
          <h3 class="bact-q">${card.question}</h3>
          ${!r.answered && r.hints < card.hints.length ? `<button class="btn-ghost btn-sm" id="revHint">💡 Pista (${r.hints + 1}/${card.hints.length})</button>` : ''}
          ${r.hints ? `<div class="bact-cue">${card.hints.slice(0, r.hints).map(h => `💡 ${h}`).join('<br>')}</div>` : ''}
          <div class="sm2-options">
            ${card.options.map((o, k) => {
              let cls = 'sm2-opt-btn';
              if (r.answered) cls += k === card.correctIndex ? ' correct' : k === r.chosen ? ' incorrect' : '';
              return `<button class="${cls}" data-k="${k}" ${r.answered ? 'disabled' : ''}>${o}</button>`;
            }).join('')}
          </div>
          ${r.answered ? `
            <div class="bact-feedback ${r.correct ? 'ok' : 'bad'}"><strong>${r.correct ? '¡Correcto!' : 'Incorrecto:'}</strong> ${card.explanation}</div>
            ${!r.correct && card.confusable ? confusableBox(card.confusable) : ''}
            <div class="metacog-bar">
              ${r.correct
                ? `<span class="bact-label" style="margin:0;">¿Qué tan seguro estabas?</span>
                   <button class="metacog-btn hard" data-rate="hard">Dudé</button>
                   <button class="metacog-btn good" data-rate="good">Seguro</button>
                   <button class="metacog-btn easy" data-rate="easy">Lo domino</button>`
                : '<button class="btn-primary" data-rate="again">Continuar →</button>'}
            </div>` : ''}
        </div>`;
    }

    stage.innerHTML = `
      <div class="biochem-card">
        <div class="biochem-card-header">
          <div>
            <h2>🧠 Repaso inteligente</h2>
            <p class="bact-muted">Repetición espaciada (SM-2) con temas intercalados. Si fallas un concepto confundible, verás el contraste.</p>
          </div>
          <select id="revTopic" class="select-input" aria-label="Tema del repaso">
            <option value="all" ${r.topic === 'all' ? 'selected' : ''}>Todos los temas (intercalado)</option>
            ${Object.keys(topics).map(t => `<option value="${t}" ${r.topic === t ? 'selected' : ''}>${topics[t]}</option>`).join('')}
          </select>
        </div>
        <details class="bact-bars"><summary>Dominio por tema</summary>${bars}</details>
        ${body}
      </div>`;

    $('revTopic').addEventListener('change', e => { r.topic = e.target.value; startReview(); renderReview(stage); });
    const hint = $('revHint');
    if (hint) hint.addEventListener('click', () => { r.hints += 1; renderReview(stage); });
    stage.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
      r.chosen = +b.dataset.k;
      r.correct = r.chosen === card.correctIndex;
      r.answered = true;
      r.stats.total += 1;
      if (r.correct) r.stats.ok += 1;
      else r.queue.splice(Math.min(r.queue.length, r.idx + 4), 0, card);
      renderReview(stage);
    }));
    stage.querySelectorAll('[data-rate]').forEach(b => b.addEventListener('click', () => {
      const rate = b.dataset.rate;
      const q = rate === 'again' ? 1 : LE().computeQuality({ correct: true, hintsUsed: r.hints, selfRating: rate });
      LE().reviewItem(card.id, q);
      r.idx += 1;
      r.hints = 0;
      r.answered = false;
      r.chosen = null;
      renderReview(stage);
    }));
    const rs = $('revRestart');
    if (rs) rs.addEventListener('click', () => { startReview(); render(); });
  }

  root.BacterioUI = { init, _newEpiProblem: newEpiProblem };
})(typeof window !== 'undefined' ? window : globalThis);
