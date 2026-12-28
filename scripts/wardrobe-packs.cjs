// Offline only. Keep the original WebP bytes inside classic scripts so even
// file:// exports can embed their images without fetch or a tainted canvas.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');

function read(dir, context, files) {
  for (const file of new Set(Object.values(files))) {
    const name = path.join(dir, file.split('?')[0]);
    vm.runInContext(fs.readFileSync(name, 'utf8'), context, { filename: name });
  }
}

function split(dir, layers, defaults, category, paper, table = 'WardrobeWear') {
  const files = {}, groups = new Map();
  for (const [id, value] of Object.entries(layers)) {
    if (defaults.includes(id)) continue;
    const group = category(id);
    const src = paper ? value[2] : value.src;
    if (!src?.startsWith('data:image/webp;base64,')) throw Error('Missing layer ' + id);
    if (!groups.has(group)) groups.set(group, []);
    const packs = groups.get(group);
    if (!packs.length || packs.at(-1).length + src.length > 380000) packs.push('');
    const target = paper ? 'window.' + table + '[' + JSON.stringify(id) + '][2]' :
      'Studio.wearArt[' + JSON.stringify(id) + '].src';
    packs[packs.length - 1] += target + '=' + JSON.stringify(src) + ';\n';
    files[id] = 'wear/' + group + '-' + packs.length + '.js';
    if (paper) value[2] = null;
    else value.src = null;
  }
  fs.mkdirSync(path.join(dir, 'wear'), { recursive: true });
  const versions = {};
  for (const [group, packs] of groups) packs.forEach((data, i) => {
    const file = 'wear/' + group + '-' + (i + 1) + '.js';
    fs.writeFileSync(path.join(dir, file), data);
    versions[file] = createHash('sha256').update(data).digest('hex').slice(0, 12);
  });
  for (const [id, file] of Object.entries(files)) files[id] += '?v=' + versions[file];
  return JSON.stringify(files, null, 2);
}

const paperTable = wear => 'window.WardrobeWear=Object.freeze({\n' +
  Object.entries(wear).map(([id, v]) => '  ' + id + ':' + JSON.stringify(v)).join(',\n') + '\n});';
function writePaper(dir, source, engine) {
  const context = { window: {} };
  vm.runInNewContext(source, context);
  const wear = context.window.WardrobeWear;
  const files = split(dir, wear, Object.values(engine.defaultOutfit), id => engine.byId[id].category, true);
  const text = source.replace(/window\.WardrobeWear=Object\.freeze\(\{[\s\S]*?\}\);/, () => paperTable(wear));
  fs.writeFileSync(path.join(dir, 'wear-art.js'), text.trimEnd() + '\nwindow.WardrobeFiles=' + files + ';\n');
}
function writeCards(dir, cards, engine) {
  const category = id => engine.byId[id].category;
  const initial = Object.keys(cards).filter(id => category(id) === 'top');
  const files = split(dir, cards, initial, id => 'cards-' + category(id), true, 'WardrobeSprites');
  const table = Object.entries(cards).map(([id, v]) => '  ' + id + ':' + JSON.stringify(v)).join(',\n');
  fs.writeFileSync(path.join(dir, 'wardrobe-art.js'),
    '// Flat cards. Other shelves keep their dimensions while the local pack loads.\n' +
    'window.WardrobeSprites=Object.freeze({\n' + table + '\n});\nwindow.WardrobeCardFiles=' + files + ';\n');
}
function writeGoddess(dir, atlas) {
  const defaults = ['bust', 'arm', 'legs', 'dress0', 'shoe0', 'hat0'];
  const files = split(dir, atlas, defaults, id => id.replace(/\d+$/, ''), false);
  fs.writeFileSync(path.join(dir, 'wearArt.js'), 'Studio.wearArt = ' + JSON.stringify(atlas, null, 1) +
    ';\nStudio.wearFiles = ' + files + ';\n');
}

// Each optional image has an independent, idempotent assignment. In particular
// a hairstyle can arrive after the player has selected a different one.
function optionalImage(dir, name, target, src) {
  if (!src?.startsWith('data:image/webp;base64,')) throw Error('Missing image ' + name);
  const file = 'wear/' + name + '.js';
  const data = target + '=' + JSON.stringify(src) + ';\n';
  fs.mkdirSync(path.join(dir, 'wear'), { recursive: true });
  fs.writeFileSync(path.join(dir, file), data);
  return file + '?v=' + createHash('sha256').update(data).digest('hex').slice(0, 12);
}

function writePortraits(dir, heads, locks) {
  const files = {};
  const portraits = {
    heads: heads.map((src, i) => {
      if (!i) return src;
      files['head' + i] = optionalImage(dir, 'head-' + i, 'Studio.portraits.heads[' + i + ']', src);
      return null;
    }),
    locks: locks.map((layer, i) => {
      if (!i) return layer;
      files['wig' + i] = optionalImage(dir, 'wig-' + i, 'Studio.portraits.locks[' + i + '].src', layer.src);
      return { ...layer, src: null };
    }),
    files
  };
  fs.writeFileSync(path.join(dir, 'portraits.js'), 'Studio.portraits = ' + JSON.stringify(portraits, null, 1) + ';\n');
}

function writeScenes(dir, images) {
  const files = {};
  const defaults = images.map((src, i) => {
    if (!i) return src;
    files[i] = optionalImage(dir, 'scene-' + i, 'Studio.scenes[' + i + ']', src);
    return null;
  });
  fs.writeFileSync(path.join(dir, 'scenes.js'), 'Studio.scenes = ' + JSON.stringify(defaults, null, 1) + ';\n');
  fs.writeFileSync(path.join(dir, 'moreScenes.js'), 'Studio.sceneFiles = ' + JSON.stringify(files, null, 2) + ';\n');
}

module.exports = { read, paperTable, writePaper, writeCards, writeGoddess, writePortraits, writeScenes };
