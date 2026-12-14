import assert from 'assert';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const LearningEngine = require('../js/learning_engine.js');
const BacterioData = require('../js/bacterio_data.js');
require('../js/bacterio_ui.js');
const BacterioUI = globalThis.BacterioUI;

LearningEngine.resetProgress();

// 1. Integridad de BACTERIO_DATA
assert.strictEqual(BacterioData.SECTIONS.length, 8, 'Debe haber 8 secciones de temario');
assert.ok(BacterioData.TERMS.length >= 26, 'Debe haber al menos 26 términos para flashcards');
assert.strictEqual(Object.keys(BacterioData.CONFUSABLES).length, 8, 'Debe haber 8 pares confusables');
assert.strictEqual(BacterioData.SORT_SETS.length, 7, 'Debe haber 7 sets de clasificación');
assert.strictEqual(BacterioData.CASES.length, 7, 'Debe haber 7 casos clínicos');
assert.ok(BacterioData.CARDS.length >= 30, 'Debe haber al menos 30 tarjetas SM-2');

// Unicidad de IDs y validez de opciones/respuestas en CARDS
const cardIds = new Set();
for (const c of BacterioData.CARDS) {
  assert.ok(c.id && !cardIds.has(c.id), `ID duplicado o vacío: ${c.id}`);
  cardIds.add(c.id);
  assert.ok(Array.isArray(c.options) && c.options.length >= 3, `Opciones inválidas en ${c.id}`);
  assert.ok(Number.isInteger(c.correctIndex) && c.correctIndex >= 0 && c.correctIndex < c.options.length, `Respuesta fuera de rango en ${c.id}`);
  assert.ok(BacterioData.TOPIC_LABELS[c.topic], `Topic sin etiqueta: ${c.topic}`);
}

// Validez de casos clínicos
for (const k of BacterioData.CASES) {
  assert.ok(Array.isArray(k.steps) && k.steps.length >= 2, `Caso sin pasos suficientes: ${k.id}`);
  for (const s of k.steps) {
    assert.ok(Number.isInteger(s.correct) && s.correct >= 0 && s.correct < s.options.length, `Paso inválido en caso ${k.id}`);
  }
}

// 2. Sesión intercalada SM-2 con tarjetas de Bacteriología
const session = LearningEngine.buildStudySession(BacterioData.CARDS, {
  limit: 15,
  topicFilter: 'all',
  now: Date.now()
});
assert.strictEqual(session.length, 15, 'La sesión SM-2 debe devolver 15 tarjetas');

// 3. Generador de problemas epidemiológicos y detección de trampas
const seenKinds = new Set();
for (let i = 0; i < 40; i++) {
  const p = BacterioUI._newEpiProblem();
  assert.ok(['incidencia', 'prevalencia', 'mortalidad'].includes(p.kind), `Tipo desconocido: ${p.kind}`);
  seenKinds.add(p.kind);
  assert.ok(Number.isFinite(p.answer) && p.answer > 0, `Respuesta inválida en ${p.kind}`);
  assert.ok(Array.isArray(p.traps) && p.traps.length >= 2, `Trampas faltantes en ${p.kind}`);
  for (const t of p.traps) {
    assert.ok(Math.abs(t.value - p.answer) > 1e-4, `Trampa indistinguible de la respuesta en ${p.kind}`);
  }
  assert.ok(Array.isArray(p.steps) && p.steps.length >= 2, `Pasos faltantes en ${p.kind}`);
}
assert.strictEqual(seenKinds.size, 3, 'El generador debe producir los 3 tipos epidemiológicos');

console.log('test_bacterio.mjs: ALL PASSED');
