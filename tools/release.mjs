// node tools/release.mjs <version> <boot-linked.bin> <name on the card>=<file> ...   writes release/ (parts of 45 MB, manifest.json)
// 0.2.0-alpha (29/12/2026), what the card of the console test has besides the game (all sealed: the NRO and the shaders hold what comes
// from the game's program): uncharted.nro=... dksh_pack.bin=... dksh_pack.idx=... tcache_r2.bin=... receitas_proprias.tsv=...
// Every file is AES-GCM under a key made from the game's own program image: it only opens next to a copy of the game.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { sealKey, sha256 } from '../lib/seal.js';
const [version, image, ...files] = process.argv.slice(2), out = new URL('../release/', import.meta.url), PART = 45e6;
const img = readFileSync(image), want = JSON.parse(readFileSync(new URL('../game.json', import.meta.url))).image_sha256;
if ((await sha256(img)) !== want) throw new Error('image');
const key = await sealKey(img);
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) unlinkSync(new URL(f, out));
// 5.1: personal data looked for BEFORE sealing (sealed, nothing can be seen): a PC user's folder, a home path, a mail address, a home
// network address. A text of a third-party library may show up: look at each one, and only then put it in tools/permitidos.txt.
const personal = /[a-z]:[\\/]+users[\\/]+\w+|\/home\/\w+|[\w.]+@(?:gmail|hotmail|outlook|live|yahoo|icloud)\.\w+|192\.168\.\d+\.\d+/gi;
let allowed = [];
try { allowed = readFileSync(new URL('./permitidos.txt', import.meta.url), 'utf8').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#')); } catch {}
for (const a of files) {
  const at = a.indexOf('='), found = [...new Set(readFileSync(a.slice(at + 1)).toString('latin1').match(personal) || [])].filter((x) => !allowed.includes(x));
  if (found.length) throw new Error(a.slice(0, at) + ': personal data, nothing was sealed: ' + found.slice(0, 5).join(', '));
}
const m = { version, files: [] };
for (const [i, a] of files.entries()) {
  const at = a.indexOf('='), path = a.slice(0, at), data = readFileSync(a.slice(at + 1)), iv = crypto.getRandomValues(new Uint8Array(12));
  const box = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data)), parts = [];
  const parts_sha256 = [];   // 5.2: each sealed part's own SHA-256, so the published files can be checked without the game
  for (let o = 0; o < box.length; o += PART) { const n = `f${i}.${parts.length}.bin`, b = box.subarray(o, o + PART); writeFileSync(new URL(n, out), b); parts.push(n); parts_sha256.push(await sha256(b)); }
  m.files.push({ path, size: data.length, sha256: await sha256(data), iv: Buffer.from(iv).toString('hex'), parts, parts_sha256 });
  console.log(path, data.length, parts.length);
}
writeFileSync(new URL('manifest.json', out), JSON.stringify(m, null, 1) + '\n');
