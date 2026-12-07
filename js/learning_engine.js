/**
 * Motor de Aprendizaje Adaptativo (SM-2 modificado + Interleaving + Pares Confundibles)
 * ANNAIS — Química Orgánica y Bioquímica QFB
 */
(function (root) {
  'use strict';

  const STORAGE_KEY = 'annais-sm2-progress';
  const DAY_MS = 86400000;

  let memoryStore = {};

  function hasLocalStorage() {
    try {
      return typeof root !== 'undefined' && root.localStorage != null;
    } catch {
      return false;
    }
  }

  function loadAll() {
    if (!hasLocalStorage()) return memoryStore;
    try {
      return JSON.parse(root.localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function saveAll(data) {
    memoryStore = data;
    if (!hasLocalStorage()) return;
    try {
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignorar errores de cuota
    }
  }

  function defaultState() {
    return {
      easeFactor: 2.5,
      intervalDays: 0,
      repetitions: 0,
      lapses: 0,
      nextReviewAt: 0,
      lastReviewedAt: 0,
      lastQuality: null
    };
  }

  function getItemState(itemId) {
    const all = loadAll();
    return all[itemId] ? { ...defaultState(), ...all[itemId] } : defaultState();
  }

  function computeQuality({ correct, hintsUsed = 0, selfRating = 'good' }) {
    if (!correct) return 1;
    if (selfRating === 'hard') return 3;
    if (selfRating === 'easy') return hintsUsed > 0 ? 4 : 5;
    return hintsUsed > 0 ? 3 : 4;
  }

  function reviewItem(itemId, quality, now = Date.now()) {
    const q = Math.max(0, Math.min(5, Math.round(quality)));
    const all = loadAll();
    const state = all[itemId] ? { ...defaultState(), ...all[itemId] } : defaultState();

    if (q < 3) {
      state.repetitions = 0;
      state.intervalDays = 0;
      state.lapses += 1;
      state.nextReviewAt = now;
    } else {
      if (state.repetitions === 0) {
        state.intervalDays = 1;
      } else if (state.repetitions === 1) {
        state.intervalDays = 6;
      } else {
        state.intervalDays = Math.round(state.intervalDays * state.easeFactor);
      }
      state.repetitions += 1;
      state.nextReviewAt = now + state.intervalDays * DAY_MS;
    }

    const delta = 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
    state.easeFactor = Math.max(1.3, Number((state.easeFactor + delta).toFixed(2)));
    state.lastReviewedAt = now;
    state.lastQuality = q;

    all[itemId] = state;
    saveAll(all);
    return state;
  }

  /**
   * Intercala elementos para evitar más de 2 tarjetas seguidas del mismo subtema.
   */
  function interleaveItems(items) {
    if (items.length <= 2) return items.slice();
    const pool = items.slice();
    const result = [];

    while (pool.length > 0) {
      const last1 = result[result.length - 1];
      const last2 = result[result.length - 2];
      const avoidSubtopic =
        last1 && last2 && last1.subtopic === last2.subtopic ? last1.subtopic : null;

      let pickIdx = 0;
      if (avoidSubtopic) {
        const altIdx = pool.findIndex(item => item.subtopic !== avoidSubtopic);
        if (altIdx !== -1) pickIdx = altIdx;
      } else if (last1) {
        const diffIdx = pool.findIndex(item => item.subtopic !== last1.subtopic);
        if (diffIdx !== -1 && diffIdx <= 2) pickIdx = diffIdx;
      }

      result.push(pool.splice(pickIdx, 1)[0]);
    }
    return result;
  }

  function buildStudySession(deck, options = {}) {
    const {
      limit = 12,
      topicFilter = 'all',
      now = Date.now(),
      includeAhead = true
    } = options;

    const all = loadAll();
    const filtered = deck.filter(card => topicFilter === 'all' || card.topic === topicFilter);

    const due = [];
    const fresh = [];
    const ahead = [];

    filtered.forEach(card => {
      const st = all[card.id];
      if (!st || (st.repetitions === 0 && st.lapses === 0)) {
        fresh.push({ card, state: defaultState() });
      } else if (st.nextReviewAt <= now) {
        due.push({ card, state: st });
      } else {
        ahead.push({ card, state: st });
      }
    });

    due.sort((a, b) => (b.state.lapses - a.state.lapses) || (a.state.nextReviewAt - b.state.nextReviewAt));
    ahead.sort((a, b) => a.state.nextReviewAt - b.state.nextReviewAt);

    let selected = due.map(x => x.card);
    if (selected.length < limit) {
      selected = selected.concat(fresh.slice(0, limit - selected.length).map(x => x.card));
    }
    if (includeAhead && selected.length < limit) {
      selected = selected.concat(ahead.slice(0, limit - selected.length).map(x => x.card));
    }

    return interleaveItems(selected.slice(0, limit));
  }

  function getTopicStats(deck, topicFilter = 'all', now = Date.now()) {
    const all = loadAll();
    const filtered = deck.filter(card => topicFilter === 'all' || card.topic === topicFilter);

    let mastered = 0;
    let learning = 0;
    let dueCount = 0;
    let newCount = 0;
    let easeSum = 0;
    let seenCount = 0;

    filtered.forEach(card => {
      const st = all[card.id];
      if (!st || (st.repetitions === 0 && st.lapses === 0 && st.lastReviewedAt === 0)) {
        newCount += 1;
        return;
      }
      seenCount += 1;
      easeSum += st.easeFactor || 2.5;

      if (st.nextReviewAt <= now) {
        dueCount += 1;
      }
      if (st.repetitions >= 2 && st.intervalDays >= 6) {
        mastered += 1;
      } else {
        learning += 1;
      }
    });

    return {
      total: filtered.length,
      mastered,
      learning,
      dueCount,
      newCount,
      masteryPct: filtered.length > 0 ? Math.round((mastered / filtered.length) * 100) : 0,
      avgEase: seenCount > 0 ? Number((easeSum / seenCount).toFixed(2)) : 2.5
    };
  }

  function resetProgress() {
    saveAll({});
  }

  const api = {
    STORAGE_KEY,
    getItemState,
    computeQuality,
    reviewItem,
    interleaveItems,
    buildStudySession,
    getTopicStats,
    resetProgress
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.LearningEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
