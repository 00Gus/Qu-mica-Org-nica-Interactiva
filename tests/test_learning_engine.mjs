import assert from 'assert';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const LearningEngine = require('../js/learning_engine.js');
const BiochemData = require('../js/biochem_data.js');

LearningEngine.resetProgress();

// 1. Verificar ciclo de intervalos SM-2
const t0 = 1700000000000;
let st = LearningEngine.reviewItem('krebs-1', 4, t0);
assert.strictEqual(st.repetitions, 1);
assert.strictEqual(st.intervalDays, 1);

st = LearningEngine.reviewItem('krebs-1', 5, t0 + 86400000);
assert.strictEqual(st.repetitions, 2);
assert.strictEqual(st.intervalDays, 6);

// 2. Verificar reinicio tras fallo (quality < 3)
st = LearningEngine.reviewItem('krebs-1', 1, t0 + 7 * 86400000);
assert.strictEqual(st.repetitions, 0);
assert.strictEqual(st.intervalDays, 0);
assert.strictEqual(st.lapses, 1);
assert.ok(st.easeFactor >= 1.3);

// 3. Verificar computeQuality
assert.strictEqual(LearningEngine.computeQuality({ correct: false }), 1);
assert.strictEqual(LearningEngine.computeQuality({ correct: true, hintsUsed: 0, selfRating: 'easy' }), 5);
assert.strictEqual(LearningEngine.computeQuality({ correct: true, hintsUsed: 1, selfRating: 'good' }), 3);

// 4. Verificar sesión intercalada y datos de Bioquímica
assert.strictEqual(BiochemData.KREBS_CYCLE.steps.length, 8);
assert.ok(BiochemData.BIOCHEM_CARDS.length >= 20);

const session = LearningEngine.buildStudySession(BiochemData.BIOCHEM_CARDS, {
  limit: 12,
  topicFilter: 'all',
  now: t0 + 10 * 86400000
});
assert.strictEqual(session.length, 12);
assert.strictEqual(session[0].id, 'krebs-1', 'El ítem vencido y con lapses debe ir primero');

// Verificar que no haya >2 del mismo subtema seguidos
for (let i = 2; i < session.length; i++) {
  const allSame =
    session[i].subtopic === session[i - 1].subtopic &&
    session[i - 1].subtopic === session[i - 2].subtopic;
  assert.strictEqual(allSame, false, 'Interleaving falló: más de 2 tarjetas seguidas del mismo subtema');
}

// 5. Verificar integridad de pares confundibles
BiochemData.BIOCHEM_CARDS.forEach(card => {
  assert.ok(card.options.length >= 4, `Faltan opciones en ${card.id}`);
  assert.ok(card.correctIndex >= 0 && card.correctIndex < card.options.length, `correctIndex inválido en ${card.id}`);
  if (card.confusableWith) {
    assert.ok(BiochemData.CONFUSABLE_PAIRS[card.confusableWith], `Par confundible faltante: ${card.confusableWith}`);
  }
});

console.log('✓ Todas las pruebas de LearningEngine y BIOCHEM_DATA pasaron.');
