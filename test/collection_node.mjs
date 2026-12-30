// node test/collection_node.mjs: the collection is one package; only what this port uses goes to the card. The packages are made here,
// without encryption and without any game data. The checks that must refuse are here too.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { openPkg } from '../lib/pkg.js';
import { merge, without, missing } from '../lib/files.js';
import { INI } from '../lib/ini.js';
import { T } from '../i18n.js';
const cfg = JSON.parse(readFileSync(new URL('../game.json', import.meta.url)));
const B = 0x10000, enc = new TextEncoder();

function sfo(values) {
  const keys = Object.keys(values), names = [], data = [], h = Buffer.alloc(20 + 16 * keys.length);
  let k = 0, d = 0;
  keys.forEach((key, i) => {
    const kb = Buffer.from(key + '\0'), vb = Buffer.from(values[key] + '\0'), p = 20 + 16 * i;
    h.writeUInt16LE(k, p); h.writeUInt16LE(0x204, p + 2); h.writeUInt32LE(vb.length, p + 4); h.writeUInt32LE(vb.length, p + 8); h.writeUInt32LE(d, p + 12);
    names.push(kb); data.push(vb); k += kb.length; d += vb.length;
  });
  h.write('\0PSF', 0, 'latin1'); h.writeUInt32LE(0x101, 4); h.writeUInt32LE(h.length, 8); h.writeUInt32LE(h.length + k, 12); h.writeUInt32LE(keys.length, 16);
  return Buffer.concat([h, ...names, ...data]);
}
// a small file system image: block 0 the header, 1 the inodes, then the contents, each in one run of blocks
function pfs(files) {
  const nodes = [{ dir: true, entries: [] }];
  const put = (at, parts, data) => {
    const [name, ...rest] = parts;
    if (!rest.length) { nodes.push({ data }); nodes[at].entries.push([name, nodes.length - 1, 2]); return; }
    let e = nodes[at].entries.find((x) => x[0] === name);
    if (!e) { nodes.push({ dir: true, entries: [] }); e = [name, nodes.length - 1, 3]; nodes[at].entries.push(e); }
    put(e[1], rest, data);
  };
  for (const [p, data] of Object.entries(files)) put(0, p.split('/'), Buffer.from(data));
  for (const n of nodes) if (n.dir) n.data = Buffer.concat(n.entries.map(([name, no, type]) => {
    const e = Buffer.alloc((16 + name.length + 1 + 7) & ~7);
    e.writeUInt32LE(no, 0); e.writeUInt32LE(type, 4); e.writeUInt32LE(name.length, 8); e.writeUInt32LE(e.length, 12); e.write(name, 16);
    return e;
  }));
  const head = Buffer.alloc(B), table = Buffer.alloc(B), out = [head, table];
  let block = 2;
  assert.ok(nodes.length * 0xa8 <= B);
  nodes.forEach((n, i) => {
    const p = i * 0xa8, blocks = Math.max(1, Math.ceil(n.data.length / B)), room = Buffer.alloc(blocks * B);
    n.data.copy(room); out.push(room);
    table.writeUInt16LE(n.dir ? 0x4000 : 0x8000, p); table.writeBigUInt64LE(BigInt(n.data.length), p + 8);
    table.writeInt32LE(block, p + 0x64); block += blocks;
  });
  head.writeBigUInt64LE(1n, 0); head.writeBigUInt64LE(20130315n, 8); head.writeUInt32LE(B, 0x20); head.writeBigUInt64LE(0n, 0x48);
  return Buffer.concat(out);
}
function pkg(info, files) {
  const inner = pfs(Object.fromEntries(Object.entries(files).map(([p, d]) => ['uroot/' + p, d]))), outer = pfs({ 'uroot/pfs_image.dat': inner });
  const h = Buffer.alloc(0x10000), s = sfo(info);
  h.writeUInt32BE(0x7f434e54, 0); h.writeUInt32BE(1, 0x10); h.writeUInt32BE(0x2000, 0x18);
  h.writeUInt32BE(0x1000, 0x2000); h.writeUInt32BE(0x3000, 0x2010); h.writeUInt32BE(s.length, 0x2014); s.copy(h, 0x3000);
  h.writeBigUInt64BE(BigInt(h.length), 0x410); h.writeBigUInt64BE(BigInt(outer.length), 0x418);
  return { blob: new Blob([h, outer]), sfo: s };
}

const wanted = Object.fromEntries(cfg.needs.filter((n) => n !== 'sce_sys/param.sfo').map((n) => [n, 'data of ' + n]));
wanted['u1data/build/main/big.bin'] = 'x'.repeat(3 * B + 5);
const others = { 'u2data/a.bin': '2', 'u2data/build/main/b.pak': '2', 'u3data/c.bin': '3', 'big2-ps4_Shipping.elf': '2', 'big3-ps4_Shipping.elf': '3' };
const near = { 'u1data/u2data/keep.bin': 'k', 'u2data-notes.txt': 'k' }; // look alike, but are not the other games
const made = pkg({ TITLE_ID: cfg.title_id, APP_VER: cfg.version, CATEGORY: 'gd' }, { ...wanted, ...others, ...near });
const { info, files } = await openPkg(made.blob);
assert.deepEqual([info.TITLE_ID, info.APP_VER, info.CATEGORY], [cfg.title_id, cfg.version, 'gd']);

// one package alone is complete, and param.sfo comes from the package's own table
const all = merge(files), kept = without(all, cfg.skip);
assert.deepEqual(missing(kept, cfg.needs), []);
assert.deepEqual(Buffer.from(await (await kept.get('sce_sys/param.sfo').getFile()).arrayBuffer()), made.sfo);
for (const [p, d] of Object.entries(wanted)) assert.equal(new TextDecoder().decode(await (await kept.get(p).getFile()).arrayBuffer()), d, p);
// the other two games stay out, and nothing else
assert.deepEqual([...all.keys()].filter((p) => !kept.has(p)).sort(), Object.keys(others).sort());
// the list switched off: everything goes
assert.equal(without(all, []).size, all.size);
assert.equal(without(all).size, all.size);

// must refuse: a needed file taken away; a list that takes too much
for (const n of cfg.needs) { const m = new Map(kept); m.delete(n); assert.deepEqual(missing(m, cfg.needs), [n]); }
assert.ok(missing(without(all, ['u1data/']), cfg.needs).length > 0);
// must refuse: not a package, one cut short
await assert.rejects(openPkg(new Blob([enc.encode('x'.repeat(0x3000))])), /notpkg/);
await assert.rejects(openPkg(made.blob.slice(0, made.blob.size - B)), /short/);

// settings and texts agree with the program
assert.match(INI, /^light_mode=1$/m); assert.match(INI, /^frame_gen=0$/m);
for (const l of Object.keys(T)) {
  assert.ok(T[l].s4_ol.includes(cfg.sd_folder + '/' + cfg.nro), l);
  assert.doesNotMatch(JSON.stringify(T[l]), /tlou|last of us|CUSA00557|1\.09/i, l);
}
console.log('collection: ok,', all.size, 'files in the package,', kept.size, 'to the card');
