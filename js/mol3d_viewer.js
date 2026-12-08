/**
 * Visor molecular 3D (bolas y varillas) sin dependencias — Canvas 2D.
 *
 * - Arrastrar (mouse o dedo) para girar, con inercia.
 * - Pellizcar o rueda del mouse para acercar/alejar. Doble toque: reiniciar vista.
 * - Tocar un átomo: lo identifica (callback onAtomTap).
 * - Teclado: flechas giran, +/− zoom, 0 reinicia.
 * - Modo comparar: dos moléculas lado a lado (sustrato → producto) que giran juntas.
 *
 * Datos de entrada por molécula: { atoms: [[el, x, y, z, cip?], ...], bonds: [[a, b, orden], ...], label }
 */
(function (root) {
  'use strict';

  const ELEMENTS = {
    C: { r: 0.42, color: '#4a4a4f', name: 'Carbono', label: true },
    O: { r: 0.40, color: '#d62828', name: 'Oxígeno', label: true },
    H: { r: 0.24, color: '#dfe9f3', name: 'Hidrógeno', label: false },
    S: { r: 0.50, color: '#c9c21c', name: 'Azufre', label: true },
    N: { r: 0.40, color: '#2f5bea', name: 'Nitrógeno', label: true },
    CoA: { r: 0.62, color: '#fde2c4', name: 'Coenzima A', label: true }
  };

  const BOND_R = 0.085; // radio visual de la varilla (Å)

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (amt >= 0) {
      r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt;
    } else {
      r *= 1 + amt; g *= 1 + amt; b *= 1 + amt;
    }
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }

  // Matrices 3x3 (filas)
  function mul(a, b) {
    const o = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        o[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
    return o;
  }
  function rotX(t) { const c = Math.cos(t), s = Math.sin(t); return [[1, 0, 0], [0, c, -s], [0, s, c]]; }
  function rotY(t) { const c = Math.cos(t), s = Math.sin(t); return [[c, 0, s], [0, 1, 0], [-s, 0, c]]; }
  function orthonormalize(m) {
    // Gram-Schmidt para evitar deriva numérica tras muchas rotaciones
    const a = m[0], b = m[1];
    const la = Math.hypot(a[0], a[1], a[2]);
    const x = a.map(v => v / la);
    const d = b[0] * x[0] + b[1] * x[1] + b[2] * x[2];
    let y = [b[0] - d * x[0], b[1] - d * x[1], b[2] - d * x[2]];
    const ly = Math.hypot(y[0], y[1], y[2]);
    y = y.map(v => v / ly);
    const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    return [x, y, z];
  }

  const DEFAULT_ROT = () => mul(rotX(-0.35), rotY(0.45));

  function createViewState() {
    const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    return { rot: DEFAULT_ROT(), zoom: 1, showH: true, autoRotate: !reduced };
  }

  /** Describe químicamente un átomo según su entorno (para el toque/teclado). */
  function describeAtom(mol, idx) {
    const [el, , , , cip] = mol.atoms[idx];
    const neighbors = [];
    mol.bonds.forEach(([a, b, o]) => {
      if (a === idx) neighbors.push({ i: b, el: mol.atoms[b][0], o });
      else if (b === idx) neighbors.push({ i: a, el: mol.atoms[a][0], o });
    });
    const count = e => neighbors.filter(n => n.el === e).length;
    const has = (e, o) => neighbors.some(n => n.el === e && n.o === o);
    let role = '';

    if (el === 'O') {
      if (has('C', 2)) role = 'Oxígeno de carbonilo (C=O)';
      else if (count('H') === 1) role = 'Oxígeno de hidroxilo (–OH)';
      else role = 'Oxígeno';
    } else if (el === 'C') {
      const carbonylO = neighbors.some(n => n.el === 'O' && n.o === 2);
      const ohO = neighbors.filter(n => n.el === 'O' && n.o === 1).length;
      if (carbonylO && ohO >= 1) role = 'Carbono de carboxilo (–COOH)';
      else if (carbonylO && count('S') === 1) role = 'Carbono de tioéster (–CO–S–CoA)';
      else if (carbonylO) role = 'Carbono de cetona (C=O)';
      else if (has('C', 2)) role = 'Carbono de doble enlace (C=C)';
      else if (ohO === 1) role = 'Carbono con hidroxilo (alcohol)';
      else if (count('H') === 3) role = 'Carbono de metilo (–CH₃)';
      else if (count('H') === 2) role = 'Carbono de metileno (–CH₂–)';
      else role = 'Carbono';
      if (cip) role += ` · centro quiral (${cip})`;
    } else if (el === 'S') {
      role = 'Azufre del enlace tioéster (rico en energía)';
    } else if (el === 'CoA') {
      role = 'Coenzima A (resto de la molécula, simplificado)';
    } else if (el === 'H') {
      const n = neighbors[0];
      role = n && n.el === 'O' ? 'Hidrógeno ácido/hidroxilo (unido a O)' : 'Hidrógeno unido a carbono';
    }
    return { element: el, name: (ELEMENTS[el] || {}).name || el, role };
  }

  class Mol3DViewer {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.state = options.state || createViewState();
      this.onAtomTap = options.onAtomTap || null;
      this.molecules = [];
      this.selected = null; // { m, i }
      this.vel = { x: 0, y: 0 };
      this.pointers = new Map();
      this.lastInteraction = 0;
      this.lastTap = 0;
      this.dirty = true;
      this.visible = true;
      this.drawn = []; // primitivas de átomos para hit-test

      this._bind();
      this._resize();
      this._tick = this._tick.bind(this);
      this.raf = requestAnimationFrame(this._tick);
    }

    setMolecules(list, { resetView = false } = {}) {
      this.molecules = list.filter(Boolean);
      this.selected = null;
      if (resetView) {
        this.state.rot = DEFAULT_ROT();
        this.state.zoom = 1;
      }
      this._computeLayout();
      this.dirty = true;
    }

    resetView() {
      this.state.rot = DEFAULT_ROT();
      this.state.zoom = 1;
      this.vel.x = this.vel.y = 0;
      this.dirty = true;
    }

    setShowH(v) { this.state.showH = v; this._computeLayout(); this.dirty = true; }
    setAutoRotate(v) { this.state.autoRotate = v; this.lastInteraction = 0; this.dirty = true; }

    destroy() {
      cancelAnimationFrame(this.raf);
      if (this.ro) this.ro.disconnect();
      if (this.io) this.io.disconnect();
      this.destroyed = true;
    }

    /* ── Interacción ─────────────────────────────────────── */
    _bind() {
      const c = this.canvas;
      c.style.touchAction = 'none';

      c.addEventListener('pointerdown', e => {
        c.setPointerCapture(e.pointerId);
        this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now() });
        this.vel.x = this.vel.y = 0;
        this.lastInteraction = performance.now();
        if (this.pointers.size === 2) this.pinchDist = this._pinchDistance();
      });

      c.addEventListener('pointermove', e => {
        const p = this.pointers.get(e.pointerId);
        if (!p) return;
        const dx = e.clientX - p.x;
        const dy = e.clientY - p.y;
        p.x = e.clientX;
        p.y = e.clientY;
        this.lastInteraction = performance.now();

        if (this.pointers.size === 1) {
          const k = 0.0105;
          this._rotate(dx * k, dy * k);
          this.vel.x = dx * k;
          this.vel.y = dy * k;
        } else if (this.pointers.size === 2) {
          const d = this._pinchDistance();
          if (this.pinchDist) this._zoomBy(d / this.pinchDist);
          this.pinchDist = d;
        }
      });

      const end = e => {
        const p = this.pointers.get(e.pointerId);
        if (!p) return;
        this.pointers.delete(e.pointerId);
        if (this.pointers.size < 2) this.pinchDist = null;
        const moved = Math.hypot(e.clientX - p.x0, e.clientY - p.y0);
        const dt = performance.now() - p.t0;
        if (e.type === 'pointerup' && moved < 6 && dt < 350) {
          this.vel.x = this.vel.y = 0;
          const now = performance.now();
          if (now - this.lastTap < 320) {
            this.resetView();
            this.lastTap = 0;
          } else {
            this.lastTap = now;
            this._tap(e.clientX, e.clientY);
          }
        }
      };
      c.addEventListener('pointerup', end);
      c.addEventListener('pointercancel', end);

      c.addEventListener('wheel', e => {
        e.preventDefault();
        this.lastInteraction = performance.now();
        this._zoomBy(Math.exp(-e.deltaY * 0.0015));
      }, { passive: false });

      c.addEventListener('keydown', e => {
        const step = 0.12;
        let handled = true;
        if (e.key === 'ArrowLeft') this._rotate(-step, 0);
        else if (e.key === 'ArrowRight') this._rotate(step, 0);
        else if (e.key === 'ArrowUp') this._rotate(0, -step);
        else if (e.key === 'ArrowDown') this._rotate(0, step);
        else if (e.key === '+' || e.key === '=') this._zoomBy(1.15);
        else if (e.key === '-' || e.key === '_') this._zoomBy(1 / 1.15);
        else if (e.key === '0') this.resetView();
        else handled = false;
        if (handled) {
          e.preventDefault();
          this.lastInteraction = performance.now();
        }
      });

      if (typeof ResizeObserver !== 'undefined') {
        this.ro = new ResizeObserver(() => this._resize());
        this.ro.observe(c);
      }
      if (typeof IntersectionObserver !== 'undefined') {
        this.io = new IntersectionObserver(entries => {
          this.visible = entries[0].isIntersecting;
          if (this.visible) this.dirty = true;
        });
        this.io.observe(c);
      }
    }

    _pinchDistance() {
      const [a, b] = [...this.pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    }

    _rotate(ax, ay) {
      // ax: giro alrededor del eje vertical de pantalla; ay: alrededor del horizontal
      this.state.rot = orthonormalize(mul(mul(rotY(ax), rotX(-ay)), this.state.rot));
      this.dirty = true;
    }

    _zoomBy(f) {
      this.state.zoom = Math.max(0.45, Math.min(3.2, this.state.zoom * f));
      this.dirty = true;
    }

    _tap(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      // Recorrer del frente hacia atrás
      for (let k = this.drawn.length - 1; k >= 0; k--) {
        const d = this.drawn[k];
        if (Math.hypot(x - d.x, y - d.y) <= Math.max(d.r, 10)) {
          this.selected = { m: d.m, i: d.i };
          this.dirty = true;
          if (this.onAtomTap) this.onAtomTap(describeAtom(this.molecules[d.m], d.i), this.molecules[d.m]);
          return;
        }
      }
      if (this.selected) {
        this.selected = null;
        this.dirty = true;
        if (this.onAtomTap) this.onAtomTap(null);
      }
    }

    /* ── Geometría ───────────────────────────────────────── */
    _computeLayout() {
      // Radio envolvente de cada molécula (centrada en su origen)
      this.radii = this.molecules.map(mol => {
        let r = 0;
        mol.atoms.forEach(([el, x, y, z]) => {
          if (el === 'H' && !this.state.showH) return;
          r = Math.max(r, Math.hypot(x, y, z) + (ELEMENTS[el] || ELEMENTS.C).r);
        });
        return Math.max(r, 1.5);
      });
      const gap = this.molecules.length > 1 ? 1.6 : 0;
      const total = this.radii.reduce((s, r) => s + 2 * r, 0) + gap;
      let cursor = -total / 2;
      this.offsets = this.radii.map(r => {
        const off = cursor + r;
        cursor += 2 * r + gap;
        return off;
      });
      this.extentX = total / 2;
      this.extentY = Math.max(...this.radii, 1.5);
    }

    _resize() {
      const c = this.canvas;
      const dpr = Math.min(root.devicePixelRatio || 1, 2.5);
      const w = c.clientWidth || 300;
      const h = c.clientHeight || 260;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      this.dpr = dpr;
      this.w = w;
      this.h = h;
      this.dirty = true;
    }

    /* ── Bucle ───────────────────────────────────────────── */
    _tick() {
      if (this.destroyed) return;
      if (!this.canvas.isConnected) {
        this.destroy();
        return;
      }
      const now = performance.now();
      const interacting = this.pointers.size > 0;

      if (!interacting && (Math.abs(this.vel.x) > 0.0002 || Math.abs(this.vel.y) > 0.0002)) {
        this._rotate(this.vel.x, this.vel.y);
        this.vel.x *= 0.93;
        this.vel.y *= 0.93;
      } else if (!interacting && this.state.autoRotate && now - this.lastInteraction > 2200) {
        this._rotate(0.006, 0);
      }

      if (this.dirty && this.visible) {
        this._draw();
        this.dirty = false;
      }
      this.raf = requestAnimationFrame(this._tick);
    }

    _draw() {
      const { ctx, w, h, dpr } = this;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!this.molecules.length) return;

      const pad = 16;
      const labelSpace = this.molecules.length > 1 ? 22 : 0;
      const fit = Math.min((w - pad * 2) / (2 * this.extentX), (h - pad * 2 - labelSpace) / (2 * this.extentY));
      const scale = fit * this.state.zoom;
      const cx = w / 2;
      const cy = (h - labelSpace) / 2;
      const R = this.state.rot;
      const camD = 14; // distancia de cámara (Å) → perspectiva suave

      const prims = [];
      this.drawn = [];

      this.molecules.forEach((mol, m) => {
        const off = this.offsets[m];
        const P = mol.atoms.map(([el, x, y, z]) => {
          const rx = R[0][0] * x + R[0][1] * y + R[0][2] * z;
          const ry = R[1][0] * x + R[1][1] * y + R[1][2] * z;
          const rz = R[2][0] * x + R[2][1] * y + R[2][2] * z;
          const f = camD / (camD - rz);
          return { el, sx: cx + (rx * f + off) * scale, sy: cy - ry * f * scale, z: rz, f };
        });

        mol.atoms.forEach(([el], i) => {
          if (el === 'H' && !this.state.showH) return;
          prims.push({ type: 'atom', m, i, p: P[i], z: P[i].z });
        });
        mol.bonds.forEach(([a, b, o]) => {
          if (!this.state.showH && (mol.atoms[a][0] === 'H' || mol.atoms[b][0] === 'H')) return;
          prims.push({ type: 'bond', m, a: P[a], b: P[b], o, z: (P[a].z + P[b].z) / 2 - 0.01 });
        });
      });

      prims.sort((p, q) => p.z - q.z);

      prims.forEach(pr => {
        if (pr.type === 'bond') this._drawBond(pr, scale);
        else this._drawAtom(pr, scale);
      });

      if (this.molecules.length > 1) this._drawCompareDecor(scale, cx, cy, h);
    }

    _drawBond({ a, b, o }, scale) {
      const { ctx } = this;
      const ra = (ELEMENTS[a.el] || ELEMENTS.C).r * 0.8;
      const rb = (ELEMENTS[b.el] || ELEMENTS.C).r * 0.8;
      const dx = b.sx - a.sx;
      const dy = b.sy - a.sy;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len, uy = dy / len;
      const nx = -uy, ny = ux;
      const f = (a.f + b.f) / 2;
      const width = Math.max(2, BOND_R * 2 * scale * f);

      const x1 = a.sx + ux * ra * scale * a.f * 0.6;
      const y1 = a.sy + uy * ra * scale * a.f * 0.6;
      const x2 = b.sx - ux * rb * scale * b.f * 0.6;
      const y2 = b.sy - uy * rb * scale * b.f * 0.6;

      const offsets = o === 2 ? [-1, 1] : o === 3 ? [-1.6, 0, 1.6] : [0];
      const sep = o > 1 ? width * 0.95 : 0;
      const w = o > 1 ? width * 0.78 : width;

      ctx.lineCap = 'round';
      offsets.forEach(k => {
        const ox = nx * sep * k, oy = ny * sep * k;
        ctx.beginPath();
        ctx.moveTo(x1 + ox, y1 + oy);
        ctx.lineTo(x2 + ox, y2 + oy);
        ctx.strokeStyle = '#7d838c';
        ctx.lineWidth = w + 1.6;
        ctx.stroke();
        ctx.strokeStyle = '#d7dbe1';
        ctx.lineWidth = w;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x1 + ox - nx * w * 0.2, y1 + oy - ny * w * 0.2);
        ctx.lineTo(x2 + ox - nx * w * 0.2, y2 + oy - ny * w * 0.2);
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = Math.max(0.8, w * 0.28);
        ctx.stroke();
      });
    }

    _drawAtom({ m, i, p }, scale) {
      const { ctx } = this;
      const spec = ELEMENTS[p.el] || ELEMENTS.C;
      const r = spec.r * scale * p.f;
      const isSel = this.selected && this.selected.m === m && this.selected.i === i;

      if (p.el === 'CoA') {
        const bw = r * 2.4, bh = r * 1.35;
        const x = p.sx - bw / 2, y = p.sy - bh / 2;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, bw, bh, 4);
        else ctx.rect(x, y, bw, bh);
        ctx.fillStyle = spec.color;
        ctx.fill();
        ctx.lineWidth = isSel ? 3 : 1.5;
        ctx.strokeStyle = isSel ? '#0ea5e9' : '#8a4b1f';
        ctx.stroke();
        ctx.fillStyle = '#5b2c0e';
        ctx.font = `700 ${Math.max(9, bh * 0.52)}px "DM Sans", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('CoA', p.sx, p.sy + 0.5);
        this.drawn.push({ m, i, x: p.sx, y: p.sy, r: Math.max(bw, bh) / 2 });
        return;
      }

      const g = ctx.createRadialGradient(p.sx - r * 0.38, p.sy - r * 0.42, r * 0.08, p.sx, p.sy, r);
      g.addColorStop(0, shade(spec.color, 0.75));
      g.addColorStop(0.45, spec.color);
      g.addColorStop(1, shade(spec.color, -0.45));
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.stroke();

      if (isSel) {
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r + 4, 0, Math.PI * 2);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#0ea5e9';
        ctx.stroke();
      }

      if (spec.label && r >= 6.5) {
        ctx.fillStyle = p.el === 'S' ? '#2b2a05' : '#ffffff';
        ctx.font = `700 ${Math.max(8, r * 0.95)}px "DM Sans", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.el, p.sx, p.sy + 0.5);
      }
      this.drawn.push({ m, i, x: p.sx, y: p.sy, r });
    }

    _drawCompareDecor(scale, cx, cy, h) {
      const { ctx } = this;
      const [o0, o1] = this.offsets;
      const [r0, r1] = this.radii;
      const xa = cx + (o0 + r0) * scale + 4;
      const xb = cx + (o1 - r1) * scale - 4;
      const xm = (xa + xb) / 2;
      ctx.strokeStyle = '#0284c7';
      ctx.fillStyle = '#0284c7';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(xm - 14, cy);
      ctx.lineTo(xm + 10, cy);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(xm + 16, cy);
      ctx.lineTo(xm + 7, cy - 6);
      ctx.lineTo(xm + 7, cy + 6);
      ctx.closePath();
      ctx.fill();

      ctx.font = '600 12px "DM Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#334155';
      this.molecules.forEach((mol, m) => {
        if (!mol.label) return;
        ctx.fillText(mol.label, cx + this.offsets[m] * scale, h - 8);
      });
    }
  }

  const api = { Mol3DViewer, createViewState, describeAtom, ELEMENTS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Mol3D = api;
})(typeof window !== 'undefined' ? window : globalThis);
