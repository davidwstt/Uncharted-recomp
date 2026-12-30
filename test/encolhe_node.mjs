// node test/encolhe_node.mjs <side> <pak>...   the smaller .pak made by lib/encolhe.js (as the page does), its SHA-256 printed per file
// (compare with tools/uncharted/encolhe_jogo.py / EngineTool encolher.py on the same files: they must be equal)
import { openSync, readSync, fstatSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { smallerPak } from '../lib/encolhe.js';
const [lado, ...paks] = process.argv.slice(2);
for (const p of paks) {
  const fd = openSync(p, 'r'), size = fstatSync(fd).size;
  const src = { size, read: async (o, l) => { const b = Buffer.alloc(l); let got = 0; while (got < l) { const n = readSync(fd, b, got, l - got, o + got); if (!n) break; got += n; } return new Uint8Array(b.buffer, b.byteOffset, got); } };
  const why = [], s = await smallerPak(src, +lado, (m) => why.push(m)), h = createHash('sha256');
  let n = 0;
  if (s) { const r = s.stream().getReader(); for (;;) { const { done, value } = await r.read(); if (done) break; h.update(value); n += value.byteLength; } }
  else { const r = src; for (let o = 0; o < size; o += 4 << 20) { const b = await r.read(o, Math.min(4 << 20, size - o)); h.update(b); n += b.byteLength; } }
  console.log(h.digest('hex'), n, s ? `${s.cortadas}/${s.texturas}` : 'inteiro' + (why.length ? ' (' + why[0] + ')' : ''), p.split(/[\\/]/).pop());
}
