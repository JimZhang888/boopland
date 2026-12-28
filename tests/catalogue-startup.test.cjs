const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const vm = require('node:vm');
const packs = require('../scripts/wardrobe-packs.cjs');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('Game title font ranges are disjoint and use the matching local file versions', () => {
  const css = read('assets/game-paper.css');
  const glyphs = new Set();
  const files = new Set();
  for (const [, block] of css.matchAll(/@font-face\s*\{([^}]+)}/g)) {
    if (!block.includes('"Boopland Titles"')) continue;
    const [, file, version] = block.match(/url\("fonts\/(huiwen-game-titles-\d+\.woff2)\?v=([a-f0-9]{12})"\)/);
    assert.ok(!files.has(file), file);
    files.add(file);
    const font = fs.readFileSync(path.join(root, 'assets/fonts', file));
    assert.equal(font.toString('ascii', 0, 4), 'wOF2');
    assert.equal(createHash('sha256').update(font).digest('hex').slice(0, 12), version, file);
    for (const code of block.match(/unicode-range:\s*([^;]+);/)[1].split(',')) {
      assert.match(code, /^U\+[0-9A-F]{4}$/);
      assert.ok(!glyphs.has(code), code);
      glyphs.add(code);
    }
  }
  assert.ok(files.size > 1);
  assert.ok(glyphs.has('U+7EB8') && glyphs.has('U+95F4'));
});

test('Every game counts its actual startup scripts, excluding analytics and async downloads', () => {
  const window = {};
  vm.runInNewContext(read('gamelist.js'), { window });
  assert.ok(window.GAME_LIST.length);
  const paths = new Set();
  for (const game of window.GAME_LIST) {
    assert.ok(!paths.has(game.path), game.path);
    paths.add(game.path);
    assert.ok(fs.existsSync(path.join(root, game.cover)), game.path);
    const html = read(game.path).replace(/<!--[\s\S]*?-->/g, '');
    const scripts = [...html.matchAll(/<script\b[^>]*?\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi)];
    const [loader, ...rest] = scripts;
    assert.match(loader[1], /^\.\.\/\.\.\/game-loader\.js\b/, game.path);
    const count = rest.filter(([tag, src]) => !/\sasync\b/i.test(tag) && !src.endsWith('/analytics.js')).length;
    assert.equal(Number(loader[0].match(/\bdata-scripts=["'](\d+)["']/)?.[1]), count, game.path);
    for (const [, src] of scripts) {
      const file = path.resolve(root, path.dirname(game.path), src.split(/[?#]/)[0]);
      assert.ok(fs.existsSync(file), file);
    }
  }
});

test('The initial outfits are self-contained and all extra layers can load independently of their order', () => {
  const c = vm.createContext({ window: {} });
  for (const file of ['paper-wardrobe/engine.js', 'paper-wardrobe/wear-art.js', 'goddess-wardrobe/model.js', 'goddess-wardrobe/wearArt.js']) {
    vm.runInContext(read('games/' + file), c);
  }
  const { WardrobeWear, WardrobeFiles, PaperWardrobe } = c.window;
  const studio = vm.runInContext('Studio', c);
  for (const id of Object.values(PaperWardrobe.defaultOutfit)) {
    if (WardrobeWear[id]) assert.ok(WardrobeWear[id][2], id);
  }
  for (const id of ['arm', 'bust', 'legs', 'dress0', 'shoe0', 'hat0']) assert.ok(studio.wearArt[id].src, id);
  for (const [slug, files, sprites, key] of [
    ['paper-wardrobe', WardrobeFiles, WardrobeWear, 2],
    ['goddess-wardrobe', studio.wearFiles, studio.wearArt, 'src']
  ]) {
    assert.ok(Object.keys(files).length > 0);
    for (const id of Object.keys(files)) assert.equal(sprites[id][key], null, id);
    for (const file of [...new Set(Object.values(files))].reverse()) {
      packs.read(path.join(root, 'games', slug), c, { file });
      for (const [id, expected] of Object.entries(files)) {
        if (file === expected) assert.match(sprites[id][key], /^data:image\/webp;base64,UklGR/, id);
      }
    }
    for (const sprite of Object.values(sprites)) assert.ok(sprite[key]);
  }
});

test('Wardrobe cards, faces, hairstyles and scenes defer only the non-default images', () => {
  const c = vm.createContext({ window: {} });
  for (const file of ['paper-wardrobe/engine', 'paper-wardrobe/wardrobe-art',
    'goddess-wardrobe/model', 'goddess-wardrobe/portraits', 'goddess-wardrobe/scenes',
    'goddess-wardrobe/moreScenes']) {
    vm.runInContext(read('games/' + file + '.js'), c);
  }
  const { WardrobeSprites, WardrobeCardFiles, PaperWardrobe } = c.window;
  const { portraits, scenes, sceneFiles } = vm.runInContext('Studio', c);
  const webp = /^data:image\/webp;base64,UklGR/;
  const images = [
    ...Object.keys(WardrobeSprites).map(id => ['paper-wardrobe', WardrobeCardFiles[id],
      PaperWardrobe.byId[id].category === 'top', () => WardrobeSprites[id][2]]),
    ...portraits.heads.map((_, i) => ['goddess-wardrobe', portraits.files['head' + i],
      i === 0, () => portraits.heads[i]]),
    ...portraits.locks.map((_, i) => ['goddess-wardrobe', portraits.files['wig' + i],
      i === 0, () => portraits.locks[i].src]),
    ...scenes.map((_, i) => ['goddess-wardrobe', sceneFiles[i], i === 0, () => scenes[i]])
  ];
  const pending = new Set();
  for (const [slug, file, initial, current] of images) {
    if (initial) {
      assert.equal(file, undefined);
      assert.match(current(), webp);
    } else {
      assert.equal(current(), null);
      assert.match(file, /^wear\/[\w-]+\.js\?v=[a-f0-9]{12}$/);
      pending.add('games/' + slug + '/' + file);
    }
  }
  assert.ok(pending.size);
  for (const entry of [...pending].reverse()) {
    const [file, hash] = entry.split('?v=');
    const source = read(file);
    assert.equal(createHash('sha256').update(source).digest('hex').slice(0, 12), hash, file);
    vm.runInContext(source, c);
  }
  for (const [, file, , current] of images) assert.match(current(), webp, file);
});

test('Two requests for an outfit share a download and a failed pack can be retried', async () => {
  const scripts = [], window = {};
  const document = {
    head: { append(script) { scripts.push(script); } },
    createElement: () => ({ remove() {} })
  };
  vm.runInNewContext(read('assets/wardrobe-layers.js'), {
    window, document, BooplandI18n: { register() {}, languages: [] }
  });
  const load = window.loadWardrobeLayer;
  const first = load('wear/top.js');
  assert.equal(load('wear/top.js'), first);
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].async, true);
  scripts[0].onerror();
  await assert.rejects(first, /top\.js/);
  const retry = load('wear/top.js');
  assert.equal(scripts.length, 2);
  scripts[1].onload();
  await retry;
});
