// 5.2: the release that will be served, not the folder.
//   node test/check_release.mjs                         from git (git show HEAD:release/...): what GitHub Pages will serve
//   node test/check_release.mjs https://.../            from the site on the air
//   ... --imagem boot-linked.bin                        also opens every file with the game's image and checks its SHA-256
// Each sealed part against manifest.json's parts_sha256 (written by tools/release.mjs). Exit code 1 when something is wrong.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { sha256, sealKey, openFile } from '../lib/seal.js';
const args = process.argv.slice(2), at = args.indexOf('--imagem'), image = at >= 0 ? readFileSync(args.splice(at, 2)[1]) : null, site = args[0];
const repo = new URL('..', import.meta.url);
async function get(p) {
  if (site) { const r = await fetch(new URL('release/' + p + '?nocache=' + Date.now(), site.endsWith('/') ? site : site + '/'), { cache: 'no-store' }); if (!r.ok) throw new Error(p + ': ' + r.status); return new Uint8Array(await r.arrayBuffer()); }
  return new Uint8Array(execFileSync('git', ['show', 'HEAD:release/' + p], { cwd: repo, encoding: 'buffer', maxBuffer: 1 << 28 }));
}
let bad = 0;
const say = (ok, s) => { console.log((ok ? 'ok   ' : 'ERRO ') + s); if (!ok) bad++; };
let m;
try { m = JSON.parse(new TextDecoder().decode(await get('manifest.json'))); } catch (e) { say(false, 'manifest.json: ' + (site ? e.message : 'not in git (is release/ still in .gitignore? git ls-files release)')); process.exit(1); }
const key = image ? await sealKey(image) : null;
for (const f of m.files) {
  if (!f.parts_sha256) { say(false, f.path + ': manifest without parts_sha256 (made by the old release.mjs: make the release again)'); continue; }
  const got = [];
  for (const [i, p] of f.parts.entries()) {
    let b; try { b = await get(p); } catch (e) { say(false, p + ': ' + e.message.split('\n')[0]); continue; }
    say((await sha256(b)) === f.parts_sha256[i], `${f.path} ${p} (${b.length} bytes)`);
    got.push(b);
  }
  if (key && got.length === f.parts.length) {
    const all = new Uint8Array(got.reduce((n, b) => n + b.length, 0)); let o = 0; for (const b of got) all.set(b, o), o += b.length;
    try { const opened = new Uint8Array(await (await openFile(key, f, all.buffer)).arrayBuffer()); say((await sha256(opened)) === f.sha256 && opened.length === f.size, f.path + ' opened with the image'); }
    catch (e) { say(false, f.path + ' did not open: ' + e.message); }
  }
}
console.log(bad ? `${bad} wrong` : `release ${m.version}: everything matches (${site || 'git HEAD'})`);
process.exit(bad ? 1 : 0);
