'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');

const root = path.join(__dirname, '..');
const data = file => fs.readFileSync(path.join(root, file));
const text = file => data(file).toString('utf8').replace(/\r\n/g, '\n');
const digest = input => createHash('sha256').update(input).digest('hex').slice(0, 12);

test('Only fingerprinted artwork and wardrobe packs opt into a long browser cache', () => {
  execFileSync(process.execPath, [path.join(root, 'scripts/update-art-versions.cjs'), '--check']);
  const rules = JSON.parse(text('vercel.json')).headers.filter(rule =>
    rule.headers.some(header => header.value.includes('immutable')));
  assert.deepEqual(rules.map(rule => rule.has), ['art', 'v'].map(key =>
    [{type: 'query', key, value: '[a-f0-9]{12}'}]));
  assert.ok(rules.every(rule => rule.source.startsWith('/games/') && !rule.source.includes('html')));
  const window = {};
  vm.runInNewContext(text('assets/lobby/gamelist.js'), { window });
  for (const [i, { cover }] of window.GAME_LIST.entries()) {
    if (!cover) continue;
    const bytes = cover.endsWith('.svg') ? text(cover) : data(cover);
    assert.equal(window.GAME_COVER_VERSIONS[i], digest(bytes), cover);
  }
  const query = '&covers=' + digest(JSON.stringify(window.GAME_COVER_VERSIONS));
  for (const file of ['games.html', 'index.html']) assert.ok(text(file).includes(query), file);
});

test('Wardrobe backdrops keep the six original WebP streams and load the default first', () => {
  const dir = 'games/paper-wardrobe/';
  const original = {}, window = {};
  vm.runInNewContext(text(dir + 'scene-art.js'), { window: original });
  vm.runInNewContext(text(dir + 'engine.js'), { window });
  vm.runInNewContext(text(dir + 'scene-start.js'), { window });
  assert.deepEqual(Object.keys(window.WardrobeSceneArt), [window.PaperWardrobe.freshState().outfit.background]);
  for (const [name, ref] of Object.entries(window.WardrobeSceneFiles)) {
    const [file, hash] = ref.split('?v=');
    const script = text(dir + file);
    assert.equal(digest(script), hash);
    vm.runInNewContext(script, { window });
    assert.equal(window.WardrobeSceneArt[name], original.WardrobeSceneArt[name], name);
  }
  assert.deepEqual({...window.WardrobeSceneArt}, {...original.WardrobeSceneArt});
});

test('Poetry game keeps its PNG masters offline, with full-size lossless runtime images', () => {
  const dir = 'games/daqian-poet/';
  const ignored = new Set(text('.vercelignore').split('\n'));
  for (const file of ['game.js', 'index.html']) assert.doesNotMatch(text(dir + file), /\.png\b/);
  const masters = fs.readdirSync(path.join(root, dir, 'assets')).filter(f => f.endsWith('.png'));
  assert.ok(masters.length >= 13);
  for (const file of masters) {
    const name = dir + 'assets/' + file;
    assert.ok(ignored.has('/' + name));
    const png = data(name), webp = data(name.replace(/\.png$/, '.webp'));
    assert.equal(webp.toString('ascii', 8, 16), 'WEBPVP8L', name);
    assert.equal(webp[20], 0x2f);
    const dimensions = webp.readUInt32LE(21);
    assert.equal(1 + (dimensions & 16383), png.readUInt32BE(16), name);
    assert.equal(1 + ((dimensions >>> 14) & 16383), png.readUInt32BE(20), name);
    assert.ok(webp.length < png.length);
  }
});
