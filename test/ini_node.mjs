// node test/ini_node.mjs
import assert from 'node:assert/strict';
import { INI, iniWith } from '../lib/ini.js';
import { T } from '../i18n.js';
assert.equal(iniWith(INI, false, null), INI);
assert.equal(iniWith(INI, false, 1), INI + 'language=1\n');
assert.equal(iniWith('language=2\nvolume=3\n', false, 3), 'language=3\nvolume=3\n');
assert.equal(iniWith('language=2\r\nvolume=3\r\n', false, 0).replace(/\r/g, ''), 'language=0\nvolume=3\n');
assert.equal(iniWith('# language: 0 automatico\nfps_cap=30', false, 1), '# language: 0 automatico\nfps_cap=30\nlanguage=1\n');
assert.match(iniWith(INI, true, 1), /^frame_gen=4$/m);
assert.match(iniWith('frame_gen=2\n', true, null), /^frame_gen=2$/m);
assert.match(iniWith('x=1\n', true, null), /^frame_gen=4$/m);
// every language has the same texts, with the same places to fill
for (const l of Object.keys(T)) for (const k of Object.keys(T.en)) assert.deepEqual((T[l][k]?.match(/\{\d\}/g) || []).sort(), (T.en[k].match(/\{\d\}/g) || []).sort(), l + ' ' + k), assert.ok(T[l][k], l + ' ' + k);
for (const l of Object.keys(T)) assert.equal(Object.keys(T[l]).length, Object.keys(T.en).length, l);
console.log('ini and texts: ok,', Object.keys(T).join(' '), Object.keys(T.en).length, 'texts');
