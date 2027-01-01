'use strict';

// The registry stays hand-edited. These static scripts also work from file://.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const hash = text => crypto.createHash('sha256').update(text).digest('hex').slice(0, 12);
const header = '// Generated from gamelist.js by node scripts/update-lobby-data.cjs\n';
const source = read('gamelist.js').replace(/\r\n/g, '\n');
const registry = {};
vm.runInNewContext(source, { window: registry }, { filename: 'gamelist.js' });
const games = registry.GAME_LIST;
const codes = Object.keys(games[0].locales).filter(code => code !== 'zh-CN');
const versions = {};
const output = new Map();
// Keep full registry paths usable as local filenames. Each cover changes
// independently, so replacing one illustration leaves the others cached.
const covers = games.map(({ cover }) => {
  if (cover?.endsWith('.svg')) return hash(read(cover).replace(/\r\n/g, '\n'));
  return cover?.endsWith('.webp') ? hash(fs.readFileSync(path.join(root, cover))) : null;
});
for (const code of codes) {
  const descriptions = games.map(game => {
    const words = game.locales[code];
    if (!words?.title?.trim() || !words.description?.trim()) throw Error(game.path + ' missing ' + code);
    return words.description;
  });
  // Key each ordered column by its content. An outdated response cannot attach
  // descriptions to the wrong games after a catalogue update.
  const column = JSON.stringify(descriptions);
  const version = versions[code] = hash(column);
  output.set('assets/lobby/descriptions-' + code + '.js',
    header + 'window.GAME_DESCRIPTIONS["' + version + '"] = ' + column + ';\n');
}

const rows = games.map(({ locales, ...game }) => {
  const titles = codes.map(code => locales[code].title);
  return JSON.stringify({ ...game, titles });
});
output.set('assets/lobby/gamelist.js', header + [
  'window.GAME_PICKS = ' + JSON.stringify(registry.GAME_PICKS) + ';',
  'window.GAME_COVER_VERSIONS = ' + JSON.stringify(covers) + ';',
  'window.GAME_DESCRIPTION_VERSIONS = ' + JSON.stringify(versions) + ';',
  'window.GAME_DESCRIPTIONS = Object.create(null);',
  '(() => {',
  '  const codes = Object.keys(window.GAME_DESCRIPTION_VERSIONS);',
  '  window.GAME_LIST = [', rows.join(',\n'),
  '  ].map(({ titles, ...game }) => {',
  '    game.locales = Object.fromEntries(codes.map((code, i) => [code, { title: titles[i] }]));',
  '    return game;',
  '  });',
  '})();', ''
].join('\n'));

for (const file of ['index.html', 'games.html']) {
  const html = read(file);
  const url = './assets/lobby/gamelist.js?v=';
  if (!html.includes(url)) throw Error('Missing lobby data URL in ' + file);
  output.set(file, html.replace(/\.\/assets\/lobby\/gamelist\.js\?v=[\w-]+(?:&covers=[a-f0-9]+)?/g,
    url + hash(source) + '&covers=' + hash(JSON.stringify(covers))));
}
const check = process.argv.includes('--check');
for (const [file, content] of output) {
  const target = path.join(root, file);
  if (fs.existsSync(target) && read(file).replace(/\r\n/g, '\n') === content.replace(/\r\n/g, '\n')) continue;
  if (check) {
    console.error(file + ' is stale. Run node scripts/update-lobby-data.cjs');
    process.exitCode = 1;
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
}
