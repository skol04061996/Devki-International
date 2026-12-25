/* Off-thread procedural formation worker for Devki 3D Stage Studio. */
'use strict';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
let activeCast = -1;

function mulberry32(seed) {
  let t = seed | 0;
  return () => {
    t = (t + 1831565813) | 0;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgbNorm(hex) {
  const clean = String(hex || '#ffffff').replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  if (Number.isNaN(n)) return [1, 1, 1];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function buildFormation({ cast, formation = 'rings', count = 840, primaryHex = '#38bdf8', accentHex = '#f59e0b' }) {
  const n = Math.max(120, Math.min(2400, Number(count) || 840));
  const positions = new Float32Array(n * 3);
  const colors = new Float32Array(n * 3);
  const phases = new Float32Array(n);

  const rand = mulberry32(cast + 9017);
  const c1 = hexToRgbNorm(primaryHex);
  const c2 = hexToRgbNorm(accentHex);

  for (let i = 0; i < n; i++) {
    if (i % 128 === 0 && activeCast !== cast) return null;

    const u = i / n;
    let x = 0;
    let y = 2.4;
    let z = 0;

    if (formation === 'rings') {
      const ringIdx = i % 3;
      const angle = (i * GOLDEN_ANGLE) + ringIdx * 0.45;
      const rad = 6.8 + ringIdx * 1.35 + (rand() - 0.5) * 0.4;
      x = Math.cos(angle) * rad;
      z = Math.sin(angle) * rad * 0.78 - 0.6;
      y = 1.6 + ringIdx * 1.25 + Math.sin(angle * 2) * 0.45;
    } else if (formation === 'fields') {
      const yNorm = 1 - 2 * u;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = GOLDEN_ANGLE * i;
      const shell = 6.4 + rand() * 3.2;
      x = Math.cos(theta) * radiusAtY * shell * 1.15;
      y = Math.max(0.4, 3.1 + yNorm * 3.4);
      z = Math.sin(theta) * radiusAtY * shell * 0.9 - 0.4;
    } else if (formation === 'grids') {
      const cols = Math.ceil(Math.sqrt(n));
      const gx = (i % cols) / Math.max(1, cols - 1) - 0.5;
      const gz = Math.floor(i / cols) / Math.max(1, cols - 1) - 0.5;
      const layer = i % 2;
      x = gx * 16.5;
      z = gz * 13.5 - 0.4;
      y = (layer === 0 ? 5.25 : 0.14) + Math.sin(gx * 6 + gz * 6) * 0.18;
    } else {
      // 'trails'
      const arm = i % 4;
      const t = u * Math.PI * 4.5 + (arm * Math.PI) / 2;
      const r = 4.6 + u * 5.8 + (rand() - 0.5) * 0.35;
      x = Math.cos(t) * r * 1.1;
      z = Math.sin(t) * r * 0.8 - 0.6;
      y = 0.6 + u * 4.9 + Math.cos(t * 2) * 0.25;
    }

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const mix = 0.25 + 0.75 * ((i % 7) / 6);
    colors[i * 3] = c1[0] * mix + c2[0] * (1 - mix);
    colors[i * 3 + 1] = c1[1] * mix + c2[1] * (1 - mix);
    colors[i * 3 + 2] = c1[2] * mix + c2[2] * (1 - mix);
    phases[i] = rand() * Math.PI * 2;
  }

  return { cast, formation, count: n, positions, colors, phases };
}

self.onmessage = (event) => {
  const payload = event.data || {};
  activeCast = Number(payload.cast ?? 0);
  const result = buildFormation(payload);
  if (!result || activeCast !== payload.cast) return;
  self.postMessage(result, [result.positions.buffer, result.colors.buffer, result.phases.buffer]);
};
