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

function split(dir, layers, defaults, category, paper) {
  const files = {}, groups = new Map();
  for (const [id, value] of Object.entries(layers)) {
    if (defaults.includes(id)) continue;
    const group = category(id);
    const src = paper ? value[2] : value.src;
    if (!src?.startsWith('data:image/webp;base64,')) throw Error('Missing layer ' + id);
    if (!groups.has(group)) groups.set(group, []);
    const packs = groups.get(group);
    if (!packs.length || packs.at(-1).length + src.length > 380000) packs.push('');
    const target = paper ? 'window.WardrobeWear[' + JSON.stringify(id) + '][2]' :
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
function writeGoddess(dir, atlas) {
  const defaults = ['bust', 'arm', 'legs', 'dress0', 'shoe0', 'hat0'];
  const files = split(dir, atlas, defaults, id => id.replace(/\d+$/, ''), false);
  fs.writeFileSync(path.join(dir, 'wearArt.js'), 'Studio.wearArt = ' + JSON.stringify(atlas, null, 1) +
    ';\nStudio.wearFiles = ' + files + ';\n');
}
module.exports = { read, paperTable, writePaper, writeGoddess };
