'use strict';

// Offline only. Follow the same registered entries as the lobby, never scan
// development folders or rewrite the underlying JS, CSS or image files.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const hash = text => createHash('sha256').update(text).digest('hex').slice(0, 12);
const versions = new Map();
function version(file, previous) {
  if (!versions.has(file)) {
    const lf = read(file).replace(/\r\n/g, '\n');
    versions.set(file, [hash(lf), hash(lf.replace(/\n/g, '\r\n'))]);
  }
  const [current, windows] = versions.get(file);
  // Keep valid historical Windows fingerprints. New revisions and root
  // scripts always use LF, independent of the developer's Git settings.
  return file.includes('/') && previous === windows ? windows : current;
}

const registry = {};
vm.runInNewContext(read('gamelist.js'), { window: registry });
const art = {};
const outputs = new Map();
function entry(file) {
  const html = read(file);
  const dir = path.posix.dirname(file);
  // The catalogue and artwork have their own version generators. Leave
  // manually versioned scripts, the loader and analytics contracts alone.
  const out = html.replace(/(["'])((?:\.\.?\/)*(?:[\w-]+\/)*[\w.-]+\.(?:css|js))(?:\?v=([\w.-]+))?\1/g,
    (tag, quote, ref, old, offset) => {
      const asset = path.posix.join(dir, ref);
      const common = /^(?:i18n|games-i18n|loading-notes|new-year)\.js$/.test(asset);
      if (!common) {
        if (!/^(games|assets)\//.test(asset) || (old && !/^[a-f0-9]{12}$/.test(old))) return tag;
        if (!html.startsWith('src=', offset - 4) && !html.startsWith('href=', offset - 5)) return tag;
      }
      return quote + ref + '?v=' + version(asset, old) + quote;
    });
  if (file === 'games.html') {
    const marker = /const launchArt = \{[\s\S]*?\};/;
    if (!marker.test(out)) throw Error('Missing launchArt in games.html');
    const rows = Object.entries(art).map(([slug, urls]) =>
      '        ' + JSON.stringify(slug) + ': ' + JSON.stringify(urls));
    const newline = html.includes('\r\n') ? '\r\n' : '\n';
    outputs.set(file, out.replace(marker, 'const launchArt = {' + newline +
      rows.join(',' + newline) + newline + '      };'));
  } else outputs.set(file, out);
  return out;
}
for (const game of registry.GAME_LIST) {
  const html = entry(game.path);
  // Only mirror explicit, unconditional, cacheable launch requests. In
  // particular, leave portrait/landscape choices to the actual game frame.
  const urls = [];
  for (const [tag] of html.matchAll(/<link\b[^>]*\brel=["']preload["'][^>]*>/gi)) {
    if (/\s(?:media|crossorigin|imagesrcset)\b/i.test(tag) || !/\bas=["']image["']/.test(tag)) continue;
    const ref = tag.match(/\bhref=["']((?:\.\/)?(?:[\w-]+\/)*[\w-]+\.webp(?:\?art=[a-f0-9]{12})?)["']/)?.[1];
    if (!ref || urls.includes(ref)) continue;
    if (!fs.existsSync(path.join(root, path.dirname(game.path), ref.split('?')[0]))) throw Error(game.path + ': ' + ref);
    urls.push(ref);
    if (urls.length === 2) break;
  }
  if (urls.length) art[path.posix.basename(path.posix.dirname(game.path))] = urls;
}
for (const file of ['index.html', 'contact.html', 'games.html']) entry(file);
const check = process.argv.includes('--check');
for (const [file, output] of outputs) {
  if (read(file) === output) continue;
  if (check) {
    console.error(file + ' is stale. Run node scripts/update-startup-versions.cjs');
    process.exitCode = 1;
  } else fs.writeFileSync(path.join(root, file), output);
}
