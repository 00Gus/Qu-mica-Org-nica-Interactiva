/**
 * Genera js/krebs_3d_data.js con coordenadas 3D reales de los metabolitos del ciclo de Krebs.
 *
 * - Conformero con OpenChemLib ConformerGenerator (semilla fija → resultado reproducible).
 * - Minimizacion de energia con campo de fuerza MMFF94s.
 * - Orientacion por componentes principales: eje mas largo en X, el segundo en Y
 *   (la molecula aparece "acostada" como en el diagrama de referencia).
 *
 * Uso:  node tools/build_krebs_3d.mjs
 * (Requiere node_modules/openchemlib; el resultado es un archivo estatico que funciona offline en la PWA).
 */
import { createRequire } from 'module';
import { writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const OCL = require('openchemlib');
const { KREBS_METABOLITES } = require('../js/biochem_data.js');

const __dirname = dirname(fileURLToPath(import.meta.url));
OCL.Resources.registerFromNodejs();

const COA_MASS_MARKER = 13;

function principalAxes(points) {
  const n = points.length;
  const c = [0, 0, 0];
  points.forEach(p => { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; });
  c[0] /= n; c[1] /= n; c[2] /= n;

  const cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  points.forEach(p => {
    const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cov[i][j] += d[i] * d[j];
  });

  // Iteracion de potencia con deflacion → 3 ejes propios ordenados por varianza
  const axes = [];
  let m = cov.map(r => r.slice());
  for (let k = 0; k < 3; k++) {
    let v = k === 0 ? [1, 0.3, 0.1] : k === 1 ? [0.2, 1, 0.3] : [0.1, 0.2, 1];
    for (let it = 0; it < 200; it++) {
      const w = [0, 1, 2].map(i => m[i][0] * v[0] + m[i][1] * v[1] + m[i][2] * v[2]);
      // Ortogonalizar contra los ejes previos
      axes.forEach(a => {
        const d = w[0] * a[0] + w[1] * a[1] + w[2] * a[2];
        w[0] -= d * a[0]; w[1] -= d * a[1]; w[2] -= d * a[2];
      });
      const len = Math.hypot(w[0], w[1], w[2]) || 1;
      v = w.map(x => x / len);
    }
    const lambda = [0, 1, 2].reduce((s, i) => s + v[i] * (m[i][0] * v[0] + m[i][1] * v[1] + m[i][2] * v[2]), 0);
    axes.push(v);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i][j] -= lambda * v[i] * v[j];
  }
  // Base derecha (evita reflejar la molecula → conserva la quiralidad R/S)
  const [a, b] = axes;
  axes[2] = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  return { center: c, axes };
}

function buildMolecule(meta) {
  const mol = OCL.Molecule.fromSmiles(meta.smiles);
  mol.addImplicitHydrogens();
  const gen = new OCL.ConformerGenerator(42, false);
  const conf = gen.getOneConformerAsMolecule(mol);
  if (!conf) throw new Error(`Sin conformero para ${meta.id}`);

  try {
    const ff = new OCL.ForceFieldMMFF94(conf, OCL.ForceFieldMMFF94.MMFF94SPLUS);
    ff.minimise();
  } catch (e) {
    console.warn(`  (MMFF no aplicado a ${meta.id}: ${e.message})`);
  }

  // Indices: quitar H unidos al marcador CoA
  const keep = [];
  const coaIdx = [];
  for (let i = 0; i < conf.getAllAtoms(); i++) {
    if (conf.getAtomMass(i) === COA_MASS_MARKER) coaIdx.push(i);
  }
  for (let i = 0; i < conf.getAllAtoms(); i++) {
    if (conf.getAtomicNo(i) === 1) {
      const nb = conf.getConnAtom(i, 0);
      if (coaIdx.includes(nb)) continue;
    }
    keep.push(i);
  }
  const remap = new Map(keep.map((old, idx) => [old, idx]));

  const raw = keep.map(i => [conf.getAtomX(i), conf.getAtomY(i), conf.getAtomZ(i)]);

  // Alejar el bloque CoA del azufre para que la etiqueta no tape la molecula
  coaIdx.forEach(ci => {
    const s = conf.getConnAtom(ci, 0);
    const pi = remap.get(ci);
    const ps = [conf.getAtomX(s), conf.getAtomY(s), conf.getAtomZ(s)];
    const p = raw[pi];
    raw[pi] = [0, 1, 2].map(k => ps[k] + (p[k] - ps[k]) * 1.55);
  });

  const heavy = keep
    .map((old, idx) => (conf.getAtomicNo(old) !== 1 ? raw[idx] : null))
    .filter(Boolean);
  const { center, axes } = principalAxes(heavy);

  const atoms = keep.map((old, idx) => {
    const p = raw[idx];
    const d = [p[0] - center[0], p[1] - center[1], p[2] - center[2]];
    const x = d[0] * axes[0][0] + d[1] * axes[0][1] + d[2] * axes[0][2];
    const y = d[0] * axes[1][0] + d[1] * axes[1][1] + d[2] * axes[1][2];
    const z = d[0] * axes[2][0] + d[1] * axes[2][1] + d[2] * axes[2][2];
    const el = coaIdx.includes(old) ? 'CoA' : conf.getAtomLabel(old);
    return [el, +x.toFixed(3), +y.toFixed(3), +z.toFixed(3)];
  });

  const bonds = [];
  for (let b = 0; b < conf.getAllBonds(); b++) {
    const a1 = conf.getBondAtom(0, b);
    const a2 = conf.getBondAtom(1, b);
    if (!remap.has(a1) || !remap.has(a2)) continue;
    bonds.push([remap.get(a1), remap.get(a2), conf.getBondOrder(b)]);
  }

  return { atoms, bonds };
}

const out = {};
for (const meta of KREBS_METABOLITES) {
  out[meta.id] = buildMolecule(meta);
  console.log(`✓ ${meta.id.padEnd(13)} ${out[meta.id].atoms.length} átomos, ${out[meta.id].bonds.length} enlaces`);
}

const header = `/**
 * GENERADO AUTOMATICAMENTE por tools/build_krebs_3d.mjs — no editar a mano.
 * Coordenadas 3D (Å) de los metabolitos del ciclo de Krebs (OpenChemLib + MMFF94s).
 * atoms: [elemento, x, y, z]  ·  bonds: [indiceA, indiceB, orden]
 */
`;
const body = `(function (root) {
  'use strict';
  const KREBS_3D = ${JSON.stringify(out)};
  if (typeof module !== 'undefined' && module.exports) module.exports = KREBS_3D;
  root.KREBS_3D = KREBS_3D;
})(typeof window !== 'undefined' ? window : globalThis);
`;
writeFileSync(join(__dirname, '../js/krebs_3d_data.js'), header + body);
console.log('\nEscrito js/krebs_3d_data.js');
