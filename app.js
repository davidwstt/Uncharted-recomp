import { T } from './i18n.js';
import { UPDATES } from './updates.js';
import { list, rootOf, merge, without, missing, sizeAt, textAt, write } from './lib/files.js';
import { INI, iniWith } from './lib/ini.js';
import { INPUTS } from './lib/image.js';
import { openPkg } from './lib/pkg.js';
import { prepareLsfg } from './lib/lsfg.js';
import { sealKey, openFile, sha256 } from './lib/seal.js';
import { smallerPak, fromBlob } from './lib/encolhe.js';
import { ZipWriter } from './lib/zip.js';

const $ = (id) => document.getElementById(id);
let cfg;
try { cfg = await (await fetch('./game.json', { cache: 'no-cache' })).json(); }
catch (e) { document.querySelector('main').insertAdjacentHTML('afterbegin', '<section><h2>⚠️ game.json</h2><p>Reload the page. / Recarregue a página. / Recarga la página.</p></section>'); throw e; }
const s = { base: null, files: null, bytes: 0, nro: null, sd: null, busy: null, lsfg: null, making: false };
const known = (l) => ['pt', 'es', 'en'].find((k) => (l || '').startsWith(k));
let lang = known(localStorage.getItem('lang')) || known(navigator.language) || 'en';
let gameLang = null; // tlou_nx.ini language: 0 the console's, 1 Portuguese, 2 English, 3 Spanish; null: not chosen, a card that has one keeps it
const shown = {};

const t = (k, ...a) => T[lang][k].replace(/\{(\d)\}/g, (_, i) => a[i]);
const gb = (n) => (n < 1e9 ? (n / 1e6).toFixed(0) + ' MB' : (n / 1e9).toLocaleString(lang, { maximumFractionDigits: 1 }) + ' GB');
function state(id, kind, key, ...a) {
  shown[id] = [kind, key, a];
  paint(id);
  if (key !== 'copying' && key !== 'reading') log($(id).textContent);
}
function log(line) { $('log').textContent += `${new Date().toISOString().slice(11, 19)} ${line}\n`; $('log').scrollTop = 1e6; }
// errors no one would see otherwise (they used to end as "undefined error")
addEventListener('error', (e) => log(`Error: ${e.message || e.error?.message || 'unknown'}` + (e.filename ? ` (${e.filename.split('/').pop()}:${e.lineno})` : '')));
addEventListener('unhandledrejection', (e) => log(`Error: ${e.reason?.message || e.reason || 'unknown'}`));
function paint(id) {
  const [kind, key, a] = shown[id];
  $(id).hidden = false;
  $(id).className = 'detected ' + ({ ok: 'good', bad: 'bad' }[kind] || '');
  $(id).textContent = t(key, ...a.map((x) => (typeof x === 'function' ? x() : x)));
}
function language() {
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang;
  for (const e of document.querySelectorAll('[data-i18n]')) e.innerHTML = t(e.dataset.i18n);
  $('upd-list').innerHTML = UPDATES.map((u) => `<h3>v${u.v} <small>${u.d}</small></h3><ul>${(u[lang] || u.en).map((x) => `<li>${x}</li>`).join('')}</ul>`).join('');
  for (const b of document.querySelectorAll('[data-lang]')) { b.classList.toggle('on', b.dataset.lang === lang); b.setAttribute('aria-pressed', b.dataset.lang === lang); }
  Object.keys(shown).forEach(paint);
}
const ready = () => {
  $('go').disabled = !(s.files && s.nro && s.sd) || !!s.busy || s.making;
  $('zip').disabled = !(s.files && s.nro) || !!s.busy || s.making;   // the zip needs no card
};

async function check() {
  s.files = null;
  const all = merge(s.base), files = without(all, cfg.skip);
  if (!files.size) return state('gameState', 'bad', 'noGame');
  const lacks = missing(files, cfg.needs);
  if (lacks.length) return state('gameState', 'bad', 'lacks', lacks.join(', '));
  const eboot = await files.get('eboot.bin').getFile();
  s.eboot = eboot.size + ' bytes';
  // a folder whose programs were already turned from SELF into ELF by some tool: the scripts need the ones of the package
  if (eboot.slice && new Uint8Array(await eboot.slice(0, 4).arrayBuffer()).join() === '127,69,76,70') return state('gameState', 'bad', 'opened');
  if (eboot.size !== cfg.eboot_size) return state('gameState', 'bad', 'wrong');
  s.bytes = 0;
  const sizes = new Map();
  for (const [p, h] of files) { const n = (await h.getFile()).size; sizes.set(p, n); s.bytes += n; }
  // the whole copy against the collection's list (names and sizes only, game_list.json): a cut or missing file is said by its name
  try {
    const want = await (await fetch('./game_list.json', { cache: 'no-cache' })).json();
    const lacks = Object.keys(want).filter((p) => !sizes.has(p)), bad = Object.keys(want).filter((p) => sizes.has(p) && sizes.get(p) !== want[p]);
    if (lacks.length || bad.length) {
      const ex = [...lacks, ...bad].slice(0, 3).join(', ');
      log(`copy: ${lacks.length} missing, ${bad.length} of another size: ${[...lacks, ...bad].slice(0, 20).join(', ')}`);
      return state('gameState', 'bad', 'incomplete', lacks.length, bad.length, ex);
    }
  } catch (e) { log('game_list.json: ' + (e.message || e)); }
  s.files = files;
  if (all.size > files.size) log(`skip: ${all.size - files.size}`);
  state('gameState', 'ok', 'found', files.size, () => gb(s.bytes));
}

async function pick(id, mode, then) {
  let dir;
  try { dir = await showDirectoryPicker({ id, mode }); } catch (e) { if (e.name === 'AbortError') return; throw e; }
  await then(dir);
  ready();
}
const pickGame = () => pick('base', 'read', async (dir) => {
  state('gameState', '', 'reading');
  s.base = await list(dir);
  if (rootOf(s.base) === null) { s.base = null; s.files = null; return state('gameState', 'bad', 'noGame'); }
  await check();
});

// the collection is one .pkg (CATEGORY gd); it has no update for this port, so an update (gp) is refused
async function takePkg(f) {
  s.base = s.files = null;
  state('gameState', '', 'reading');
  let p;
  try { p = await openPkg(f); } catch (e) {
    const key = { notpkg: 'pkgNot', locked: 'pkgLocked', short: 'pkgShort' }[e.message];
    return key ? state('gameState', 'bad', key, f.name) : state('gameState', 'bad', 'pkgErr', f.name, e.message);
  }
  log(`${f.name}: ${p.info.TITLE_ID} ${p.info.APP_VER} ${p.info.CATEGORY} ${p.files.size}`);
  if (p.info.TITLE_ID !== cfg.title_id) return state('gameState', 'bad', 'pkgOther', f.name, p.info.TITLE_ID || '?');
  if (p.info.CATEGORY === 'gp') return state('gameState', 'bad', 'pkgUpdate', f.name);
  s.base = p.files;
  await check();
}

// frame generation: the shader cache made here from the player's own Lossless.dll, which goes nowhere
async function takeDll(file) {
  s.lsfg = null;
  s.making = true;
  ready();
  state('lsfgState', '', 'lsfgMaking');
  try {
    s.lsfg = (await prepareLsfg(file, () => {})).filter((f) => f.path.includes('/Performance/'));
    state('lsfgState', 'ok', 'lsfgOk', s.lsfg.length);
  } catch (e) {
    state('lsfgState', 'bad', { notDll: 'lsfgNot', missing: 'lsfgMissing' }[e.message] || 'lsfgErr', e.message);
  } finally {
    s.making = false;
    $('lsfg-remove').hidden = !s.lsfg;
    ready();
  }
}

// a release with the program in it (release/manifest.json, written by tools/release.mjs); without one there is nothing to prepare yet
async function release() {
  try {
    const r = await fetch('./release/manifest.json', { cache: 'no-cache' });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}
async function download(m, img, where = 'goState') {
  const key = await sealKey(img), out = [];
  for (const f of m.files) {
    state(where, '', 'getting', f.path);
    const parts = [];
    for (const p of f.parts) {
      const r = await fetch('./release/' + p + '?v=' + encodeURIComponent(m.version));
      if (!r.ok) throw new Error(p + ': ' + r.status);
      parts.push(await r.blob());
    }
    out.push([f.path, await openFile(key, f, await new Blob(parts).arrayBuffer()), true]);
  }
  return out;
}

async function image() {
  const files = {};
  for (const n of INPUTS) files[n] = new Uint8Array(await (await s.files.get(n).getFile()).arrayBuffer());
  const w = new Worker('./worker.js', { type: 'module' });
  try {
    return await new Promise((ok, no) => {
      w.onmessage = ({ data }) => (data.error ? no(new Error(data.error)) : ok(data));
      w.onerror = (e) => no(new Error(e.message || 'worker'));
      w.postMessage({ files });
    });
  } finally { w.terminate(); }
}

// the player's settings stay as they are, but for the language when one is chosen here; the first time the generator goes in, it is turned on (4: the game free, the screen filled up to an even 30)
async function settings() {
  const path = cfg.sd_folder + '/tlou_nx.ini', had = await textAt(s.sd, path), old = had ?? INI;
  const text = iniWith(old, !!s.lsfg, gameLang);
  if (text !== had) await write(s.sd, path, new Blob([text]));
}

// what the player reads on the card: the forwarder (39-bit address space, 4 cores) and where the logs are
const readme = () => [
  "UNCHARTED: DRAKE'S FORTUNE NO SWITCH (" + (s.nro?.version || '') + ')', '',
  '1. No Sphaira, crie um forwarder de switch/uncharted/uncharted.nro com endereco de 39 bits e 4 nucleos.',
  '   Abra sempre por ele (nunca pelo Album). Na primeira vez ele monta os shaders: abra de novo.',
  '2. No jogo, + e - juntos abrem as opcoes.',
  '3. Registros: switch/uncharted/logs (uma pasta run_000, run_001... por partida).', '',
  "1. In Sphaira, make a forwarder of switch/uncharted/uncharted.nro: 39-bit address space, 4 cores. Always start from it.",
  '2. In the game, + and - together open the options. Logs: switch/uncharted/logs.', '',
  'Esta pasta e feita da sua copia do jogo: nao distribua. / This folder is made from your copy of the game: do not share it.', '',
].join('\r\n');

// 0.2.0-alpha: the two switches of the console test (storage loads through the L1, depth targets let go) and the read-me at the card's root; the full install and the update write the same
const extras = () => [['dk_ldg', new Blob(['1']), true], ['dk_solta_prof', new Blob(['1']), true], ['/LEIA-ME.txt', new Blob([readme()]), true]];

// already installed: the program image is on the card (switch/uncharted/boot-linked.bin) and the release opens with it, so only the card is needed
async function updateOnly() {
  if (s.busy || !s.nro) return;
  let dir;
  try { dir = await showDirectoryPicker({ id: 'sd', mode: 'readwrite' }); } catch { return; }
  const stop = (s.busy = new AbortController());
  let lock = null, now = '';
  ready();
  $('upd-go').disabled = true;
  try {
    lock = await navigator.wakeLock?.request('screen').catch(() => null);
    let h;
    try {
      let d = dir;
      for (const p of cfg.sd_folder.split('/')) d = await d.getDirectoryHandle(p);
      h = await d.getFileHandle('boot-linked.bin');
    } catch { return state('updState', 'bad', 'updNoCard'); }
    const image = new Uint8Array(await (await h.getFile()).arrayBuffer());
    if ((await sha256(image)) !== cfg.image_sha256 || s.nro.needs_full) return state('updState', 'bad', 'updOther');
    const jobs = [...(await download(s.nro, image, 'updState')), ...extras()];
    for (const [path, blob] of jobs) {
      now = path;
      await write(dir, path[0] === '/' ? path.slice(1) : cfg.sd_folder + '/' + path, blob, undefined, stop.signal);
    }
    now = 'tlou_nx.ini';
    const sd = s.sd; s.sd = dir;
    try { await settings(); } finally { s.sd = sd; }
    state('updState', 'ok', 'updDone', 'v' + s.nro.version);
  } catch (e) {
    if (e.name === 'QuotaExceededError') state('updState', 'bad', 'full');
    else state('updState', 'bad', 'updFail', (now ? now + ': ' : '') + (e.message || e.name));
  } finally {
    lock?.release();
    s.busy = null;
    $('upd-go').disabled = false;
    ready();
  }
}

// what goes to the card (or into the zip): [path, data, always]. The .pak files with smaller textures (lib/encolhe.js: the card that was
// tested, the same bytes as tools/uncharted/encolhe_jogo.py's textures). null: it stopped, and said why.
async function makeJobs() {
  state('goState', '', 'image');
  let img;
  try { img = await image(); } catch (e) { state('goState', 'bad', 'imageErr', e.message); return null; }
  if (img.sha !== cfg.image_sha256) { state('goState', 'bad', 'imageBad'); return null; }
  let port;
  try { port = await download(s.nro, img.image); } catch (e) { state('goState', 'bad', 'getErr', e.message || e.name); return null; }
  const jobs = [...port, ['boot-linked.bin', new Blob([img.image]), true], ...extras()];
  const paks = [...s.files.keys()].filter((p) => cfg.lado && p.endsWith('.pak'));
  let k = 0, cut = 0, before = 0, after = 0;
  for (const [p, h] of s.files) {
    let f = await h.getFile();
    if (cfg.lado && p.endsWith('.pak')) {
      state('goState', '', 'shrink', ++k, paks.length);
      const small = await smallerPak(f.read ? f : fromBlob(f), cfg.lado, (m) => log(`pak ${p}: ${m} (whole)`));
      if (small) { cut++; before += f.size; after += small.size; f = small; }
    }
    jobs.push(['game/' + p, f, false]);
  }
  if (cut) log(`textures: ${cut} .pak smaller, ${gb(before)} -> ${gb(after)}`);
  for (const f of s.lsfg || []) jobs.push(['/config/lsfg/Cache/Deko3D/' + f.path.slice('lsfg/Cache/'.length), new Blob([f.data]), true]);
  return jobs;
}

// 4.2: the zip, for whoever cannot plug the card in or prefers to copy later. Chrome and Edge on a computer write it straight into
// the file picked (asked first: it needs the click); the others get a normal download through sw.js (lib/zip.js and sw.js from the
// MGSV's installer, GPL-3.0)
async function pickZipFile(name) {
  if (!window.showSaveFilePicker || window.matchMedia?.('(pointer: coarse)').matches) return null;
  try {
    const h = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: 'Zip', accept: { 'application/zip': ['.zip'] } }] });
    return await h.createWritable();
  } catch (e) { return e?.name === 'AbortError' ? 'cancelled' : null; }
}
async function downloadSink(name) {
  if (!('serviceWorker' in navigator)) throw new Error(t('zipNoSw'));
  await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
  const reg = await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller) {
    const claimed = new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
    reg.active.postMessage({ type: 'claim' });
    await claimed;
  }
  const ctl = navigator.serviceWorker.controller, ch = new MessageChannel(), ack = new MessageChannel(), id = crypto.randomUUID().replace(/-/g, '');
  const registered = new Promise((r) => (ack.port1.onmessage = r));
  ctl.postMessage({ type: 'download', id, filename: name, size: null }, [ch.port2, ack.port2]);
  await registered;
  const frame = document.createElement('iframe');
  frame.hidden = true; frame.src = `./download/${id}/${name}`; document.body.appendChild(frame);
  let credit = 0, cancelled = false; const waiting = [];
  ch.port1.onmessage = ({ data }) => { if (data.type === 'pull') { credit++; waiting.shift()?.(); } else if (data.type === 'cancel') { cancelled = true; waiting.splice(0).forEach((w) => w()); } };
  const ping = setInterval(() => ctl.postMessage({ type: 'ping' }), 10000);
  return {
    async write(b) {
      while (!credit && !cancelled) await new Promise((r) => waiting.push(r));
      if (cancelled) throw new DOMException('', 'AbortError');
      credit--;
      const c = b.slice();
      ch.port1.postMessage({ type: 'chunk', buffer: c.buffer }, [c.buffer]);
    },
    async close() { clearInterval(ping); ch.port1.postMessage({ type: 'end' }); },
    async abort() { clearInterval(ping); ch.port1.postMessage({ type: 'error', message: 'stopped' }); },
  };
}
async function* chunks(blob) {
  const r = blob.stream().getReader();
  for (;;) { const { done, value } = await r.read(); if (done) return; yield value; }
}
async function runZip() {
  const name = 'uncharted-switch.zip';
  let file = await pickZipFile(name);           // (first: the picker needs the click)
  if (file === 'cancelled') return;
  const stop = (s.busy = new AbortController());
  let lock = null, sink = null;
  ready();
  $('stop').hidden = false; $('bar').hidden = false; $('bar').removeAttribute('value');
  try {
    lock = await navigator.wakeLock?.request('screen').catch(() => null);
    sink = file ? { write: (b) => file.write(b), close: () => file.close(), abort: () => file.abort?.() } : await downloadSink(name);
    const jobs = await makeJobs();
    if (!jobs) { await sink.abort(); return; }
    jobs.push(['tlou_nx.ini', new Blob([iniWith(INI, !!s.lsfg, gameLang)]), true]);   // no old settings in a zip: the default, with the language chosen
    const total = jobs.reduce((n, j) => n + j[1].size, 0);
    let done = 0, last = 0;
    const zip = new ZipWriter({ write: (b) => { if (stop.signal.aborted) throw new DOMException('', 'AbortError'); return sink.write(b); }, close: () => sink.close() });
    for (const [path, blob] of jobs)
      await zip.addFile(path[0] === '/' ? path.slice(1) : cfg.sd_folder + '/' + path, blob.size, chunks(blob), (c) => {
        done += c.length; const at = performance.now();
        if (at - last > 500) { last = at; $('bar').value = done / total; state('goState', '', 'copying', () => gb(done), () => gb(total), () => ''); }
      });
    await zip.finish();
    $('bar').value = 1;
    state('goState', 'ok', 'zipDone');
  } catch (e) {
    await sink?.abort?.().catch?.(() => {});
    if (e.name === 'AbortError') state('goState', '', 'stopped');
    else state('goState', 'bad', 'zipErr', e.message || e.name);
  } finally {
    lock?.release();
    s.busy = null;
    $('stop').hidden = true;
    ready();
  }
}

async function run() {
  const stop = (s.busy = new AbortController());
  let lock = null, now = '';
  ready();
  $('stop').hidden = false;
  $('bar').hidden = false;
  $('bar').removeAttribute('value');
  try {
    lock = await navigator.wakeLock?.request('screen').catch(() => null);
    const jobs = await makeJobs();
    if (!jobs) return;
    const total = jobs.reduce((n, j) => n + j[1].size, 0), t0 = performance.now();
    let done = 0, copied = 0, last = 0;
    const show = (n) => {
      done += n;
      const at = performance.now();
      if (at - last < 500) return;
      last = at;
      $('bar').value = done / total;
      const min = copied > 2e8 ? Math.max(1, Math.round(((total - done) * (at - t0)) / copied / 60000)) : 0;
      state('goState', '', 'copying', () => gb(done), () => gb(total), () => (min ? t('left', min) : ''));
    };
    for (const [path, blob, always] of jobs) {
      if (stop.signal.aborted) throw new DOMException('', 'AbortError');
      now = path;
      const to = path[0] === '/' ? path.slice(1) : cfg.sd_folder + '/' + path;
      if (!always && (await sizeAt(s.sd, to)) === blob.size) { show(blob.size); continue; }
      await write(s.sd, to, blob, (n) => { copied += n; show(n); }, stop.signal);
    }
    now = 'tlou_nx.ini';
    await settings();
    $('bar').value = 1;
    state('goState', 'ok', 'done');
  } catch (e) {
    if (e.name === 'AbortError') state('goState', '', 'stopped');
    else if (e.name === 'QuotaExceededError') state('goState', 'bad', 'full');
    else state('goState', 'bad', 'fail', now, e.message || e.name);
  } finally {
    lock?.release();
    s.busy = null;
    $('stop').hidden = true;
    ready();
  }
}

const paintGame = () => { for (const b of document.querySelectorAll('[data-game]')) { const on = +b.dataset.game === (gameLang ?? 0); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } };
for (const b of document.querySelectorAll('[data-game]')) b.onclick = () => { if (s.busy) return; gameLang = +b.dataset.game; paintGame(); };
paintGame();
for (const b of document.querySelectorAll('[data-lang]')) b.onclick = () => { lang = b.dataset.lang; localStorage.setItem('lang', lang); language(); };
$('copy-log').onclick = async () => {
  await navigator.clipboard.writeText('```\n' + ['page v' + (s.nro?.version || '-'), navigator.userAgent, 'eboot ' + (s.eboot || '-')].join('\n') + '\n' + $('log').textContent + '```');
  $('copy-log').textContent = t('copied');
  setTimeout(() => { $('copy-log').textContent = t('help_copy'); }, 2000);
};
$('pkg').onchange = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (f && !s.busy) { await takePkg(f); ready(); } };
$('dll').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f && !s.busy && !s.making) takeDll(f); };
$('lsfg-remove').onclick = () => { if (s.busy) return; s.lsfg = null; $('lsfg-remove').hidden = true; state('lsfgState', '', 'lsfgNo'); };
$('game').onclick = pickGame;
$('sd').onclick = () => pick('sd', 'readwrite', async (dir) => { s.sd = dir; state('sdState', 'ok', 'sdOk', dir.name); });
$('go').onclick = run;
$('zip').onclick = runZip;
$('upd-go').onclick = updateOnly;
$('stop').onclick = () => s.busy?.abort();
addEventListener('beforeunload', (e) => { if (s.busy) e.preventDefault(); });

language();
if (!window.showDirectoryPicker) {
  $('browser').hidden = false;
  for (const id of ['game', 'sd']) $(id).disabled = true;
}
const m = await release();
$('already').hidden = !!m;
$('upd').hidden = !m || !window.showDirectoryPicker;
if (m) { s.nro = m; $('version').removeAttribute('data-i18n'); $('version').textContent = 'v' + m.version; }
ready();
