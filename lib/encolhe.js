// The textures of the game's .pak files made smaller, in the browser, the same way as tools/uncharted/encolhe_jogo.py (the card that
// was tested: lado 256) and the EngineTool's encolher.py: nothing is compressed again. Each texture already carries its smaller levels,
// largest first, in 8x8 blocks aligned to 256 bytes: dropping the first levels is dropping the first bytes, and fixing the texture's
// entry (VRAM_DESC). What is kept is the game's own bytes. Only the .pak's head (its pages) is read and changed; the textures are
// copied from the original, piece by piece, when the new file is read: a 1.48 GB file never sits in memory.
// A texture whose size does not add up (cubes, layers) is kept whole. If anything does not add up, the original is used whole.

// DXGI format number: [name, bits per point, block]
const FORMATO = {2: ['RGBA32F', 128, 1], 6: ['RGB32F', 96, 1], 10: ['RGBA16F', 64, 1], 11: ['RGBA16', 64, 1], 13: ['RGBA16S', 64, 1], 16: ['RG32F', 64, 1], 24: ['RGB10A2', 32, 1],
  26: ['R11G11B10F', 32, 1], 28: ['RGBA8', 32, 1], 29: ['RGBA8_SRGB', 32, 1], 31: ['RGBA8S', 32, 1], 34: ['RG16F', 32, 1], 35: ['RG16', 32, 1], 37: ['RG16S', 32, 1], 41: ['R32F', 32, 1],
  49: ['RG8', 16, 1], 51: ['RG8S', 16, 1], 54: ['R16F', 16, 1], 56: ['R16', 16, 1], 58: ['R16S', 16, 1], 61: ['R8', 8, 1], 63: ['R8S', 8, 1], 65: ['A8', 8, 1],
  71: ['BC1', 4, 4], 72: ['BC1_SRGB', 4, 4], 74: ['BC2', 8, 4], 75: ['BC2_SRGB', 8, 4], 77: ['BC3', 8, 4], 78: ['BC3_SRGB', 8, 4], 80: ['BC4', 4, 4], 81: ['BC4S', 4, 4],
  83: ['BC5', 8, 4], 84: ['BC5S', 8, 4], 85: ['B5G6R5', 16, 1], 86: ['B5G5R5A1', 16, 1], 87: ['BGRA8', 32, 1], 91: ['BGRA8_SRGB', 32, 1], 95: ['BC6H', 8, 4], 96: ['BC6HS', 8, 4], 98: ['BC7', 8, 4], 99: ['BC7_SRGB', 8, 4]};
const POR_NOME = Object.fromEntries(Object.values(FORMATO).map(([n, b, bl]) => [n, [b, bl]]));
const ceil = (a, b) => Math.ceil(a / b);

// the menu and screen textures are never cut (encolhe_jogo.py: every group but "tela" at the same side)
export function isScreen(nome) {
  const x = nome.toLowerCase().replace(/\/[0-9a-f]+\.ndb$/, '');
  return !x || /\/(ui|hud|menu|fonts?|net|e3-trailer)\//.test(x) && !x.includes('/lightmap');
}

export function niveis(fmt, w, h, mips) {
  const [bits, bl] = POR_NOME[fmt], bp = bits * bl * bl / 8, r = [];
  for (let k = 0; k < mips; k++) {
    const x = Math.max(1, ceil(Math.max(1, Math.floor(w / 2 ** k)), bl)), y = Math.max(1, ceil(Math.max(1, Math.floor(h / 2 ** k)), bl));
    r.push(ceil(ceil(x, 8) * 8 * (ceil(y, 8) * 8) * bp, 256) * 256);
  }
  return r;
}

// [levels dropped, bytes dropped]; [0, 0]: left as it is
export function corte(fmt, w, h, mips, bts, lado) {
  if (!lado || !(fmt in POR_NOME) || Math.max(w, h) <= lado) return [0, 0];
  const N = niveis(fmt, w, h, mips);
  if (N.reduce((a, b) => a + b, 0) !== bts) return [0, 0];
  let k = 0;
  while (k + 1 < mips && Math.floor(Math.max(w, h) / 2 ** k) > lado && Math.floor(Math.min(w, h) / 2 ** (k + 1)) >= 4) k++;
  return [k, N.slice(0, k).reduce((a, b) => a + b, 0)];
}

const cad = (d, o, n = 400) => {
  let s = '';
  for (let i = o; i < Math.min(d.length, o + n); i++) { if (!d[i]) return s; s += String.fromCharCode(d[i]); }
  return '';
};

function* pakItens(d, v) {
  const np = v.getUint32(16, true), op = v.getUint32(20, true);
  for (let i = 0; i < np; i++) {
    const o = v.getUint32(op + 12 * i, true), m = v.getUint32(o, true), n = v.getUint16(o + 18, true);
    if (m !== 0xDEADBEEF && m !== 0) throw new Error('page without its mark');
    for (let k = 0; k < n; k++) {
      const nm = v.getUint32(o + 20 + 16 * k, true), it = v.getUint32(o + 20 + 16 * k + 8, true);
      yield [cad(d, o + v.getUint32(o + it + 8, true)), cad(d, o + nm), o + it + 32];
    }
  }
}

function pakPtr(v) {
  const np = v.getUint32(16, true), op = v.getUint32(20, true), nf = v.getUint32(24, true), of = v.getUint32(28, true), ini = [], r = new Map();
  for (let i = 0; i < np; i++) ini.push(v.getUint32(op + 12 * i, true));
  for (let i = 0; i < nf; i++) {
    const o = v.getUint32(of + 12 * i + 4, true), n = v.getUint32(of + 12 * i + 8, true);
    for (let j = 0; j < n; j++) {
      const pp = v.getUint32(o + 8 * j, true), q = v.getUint32(o + 8 * j + 4, true);
      r.set(ini[pp & 0xFFFF] + q, ini[pp >>> 16]);
    }
  }
  return r;
}

// where the textures start (after the pages): from the first bytes and the page table
export function headSize(first, table) {
  const v = new DataView(first.buffer, first.byteOffset, first.byteLength), np = v.getUint32(16, true);
  const t = new DataView(table.buffer, table.byteOffset, table.byteLength);
  let fim = v.getUint32(4, true);
  for (let i = 0; i < np; i++) fim = Math.max(fim, t.getUint32(12 * i, true) + t.getUint32(12 * i + 4, true));
  return fim;
}

// The plan of the smaller file, from the head (the bytes before the textures) and the file's size:
// { head: the new head, parts: [[offset in the original, length] or [null, zeros]...], size, cortadas, texturas } or null (keep it whole)
export function planeja(head, size, lado) {
  const d = head, v = new DataView(d.buffer, d.byteOffset, d.byteLength);
  const np = v.getUint32(16, true), op = v.getUint32(20, true);
  let fim = v.getUint32(4, true);
  for (let i = 0; i < np; i++) fim = Math.max(fim, v.getUint32(op + 12 * i, true) + v.getUint32(op + 12 * i + 4, true));
  if (fim !== d.length) throw new Error('head of another size');
  const total = v.getUint32(32, true), T = [];
  for (const [tipo, , o] of pakItens(d, v)) if (tipo === 'VRAM_DESC') T.push(o);
  if (!T.length) return null;
  if (fim + total !== size) throw new Error('bytes after the textures: ' + (size - fim - total));
  const fix = pakPtr(v), novo = d.slice(0), nv = new DataView(novo.buffer), faixas = new Map();
  for (const o of T) {
    const q = []; for (let i = 0; i < 16; i++) q.push(v.getUint32(o + 4 * i, true));
    if (!faixas.has(q[2])) faixas.set(q[2], []);
    faixas.get(q[2]).push([o, q]);
  }
  const parts = [], R = [];
  let pos = 0, cortadas = 0, texturas = 0;
  for (const p of [...faixas.keys()].sort((a, b) => a - b)) {
    const L = faixas.get(p);
    if (p < pos && R.length && p < R[R.length - 1][0] + R[R.length - 1][1]) throw new Error('textures over each other');
    const cortes = new Set();
    for (const [o, q] of L) {
      const nome = fix.has(o + 0x38) ? cad(d, fix.get(o + 0x38) + q[14]) : '';
      const f = (FORMATO[q[7]] || ['?'])[0];
      cortes.add(corte(f, q[10], q[11], q[9], q[4], isScreen(nome) ? 0 : lado).join(','));
    }
    const tam = Math.max(...L.map(([, q]) => q[4]));
    const [k, tira] = cortes.size === 1 && new Set(L.map(([, q]) => q[4])).size === 1 ? [...cortes][0].split(',').map(Number) : [0, 0];
    R.push([p, tam]);
    const n = tam - tira;
    for (const [o, q] of L) {
      nv.setUint32(o + 8, pos, true);
      nv.setUint32(o + 16, q[4] - tira, true);
      nv.setUint32(o + 36, q[9] - k, true); nv.setUint32(o + 40, Math.max(1, q[10] >>> k), true); nv.setUint32(o + 44, Math.max(1, q[11] >>> k), true);
    }
    texturas++; cortadas += k > 0;
    if (n > 0) parts.push([fim + p + tira, n]);
    pos += n;
    const falta = (256 - pos % 256) % 256;
    if (falta) parts.push([null, falta]);
    pos += falta;
  }
  nv.setUint32(32, pos, true);
  confere(d, novo);
  return { head: novo, parts, size: fim + pos, cortadas, texturas };
}

// the two heads read again: the same textures in the same order, the entries fixed as they must be
function confere(a, b) {
  const le = (d) => { const v = new DataView(d.buffer, d.byteOffset, d.byteLength), r = []; for (const [t, , o] of pakItens(d, v)) if (t === 'VRAM_DESC') { const q = []; for (let i = 0; i < 16; i++) q.push(v.getUint32(o + 4 * i, true)); r.push(q); } return r; };
  const A = le(a), B = le(b);
  if (A.length !== B.length) throw new Error('the number of textures changed');
  for (let i = 0; i < A.length; i++) {
    const x = A[i], y = B[i], k = x[9] - y[9];
    for (const j of [0, 1, 3, 5, 6, 7, 8, 12, 13, 14, 15]) if (x[j] !== y[j]) throw new Error('entry changed');
    if (y[10] !== Math.max(1, x[10] >>> k) || y[11] !== Math.max(1, x[11] >>> k)) throw new Error('entry changed');
    if (k && niveis(FORMATO[y[7]][0], y[10], y[11], y[9]).reduce((s, n) => s + n, 0) !== y[4]) throw new Error('new size does not add up');
  }
}

// The smaller .pak as something write() and the zip can read: { size, stream() }, from src = { size, read(offset, length) }.
// null: keep the original (no texture cut, or something did not add up: why goes to `log`)
export async function smallerPak(src, lado, log = () => {}) {
  try {
    if (src.size < 64) return null;
    const first = await src.read(0, 64), fv = new DataView(first.buffer, first.byteOffset, first.byteLength);
    const np = fv.getUint32(16, true), op = fv.getUint32(20, true);
    if (!np || np > 1 << 20 || op + 12 * np > src.size) return null;
    const fim = headSize(first, await src.read(op, 12 * np));
    if (fim > src.size || fim > 512 << 20) return null;
    const plan = planeja(await src.read(0, fim), src.size, lado);
    if (!plan || !plan.cortadas) return null;
    return { size: plan.size, cortadas: plan.cortadas, texturas: plan.texturas, stream: () => streamOf(src, plan) };
  } catch (e) {
    log(String(e.message || e));
    return null;
  }
}

const PIECE = 4 << 20;
function streamOf(src, plan) {
  let i = -1, at = 0;
  return new ReadableStream({
    async pull(c) {
      if (i < 0) { i = 0; return c.enqueue(plan.head); }
      if (i >= plan.parts.length) return c.close();
      const [off, len] = plan.parts[i];
      if (off === null) { c.enqueue(new Uint8Array(len)); i++; return; }
      const n = Math.min(PIECE, len - at);
      const b = await src.read(off + at, n);
      if (b.byteLength !== n) throw new Error('short read');
      c.enqueue(b); at += n;
      if (at >= len) i++, at = 0;
    },
  }, { highWaterMark: 2 });
}

// a File/Blob from a folder, read by position
export const fromBlob = (b) => ({ size: b.size, read: async (o, l) => new Uint8Array(await b.slice(o, o + l).arrayBuffer()) });
