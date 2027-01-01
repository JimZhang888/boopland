'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const digest = text => createHash('sha256').update(text).digest('hex').slice(0, 12);
const registry = {};
vm.runInNewContext(read('gamelist.js'), { window: registry });

test('Startup versions are current and every page reuses the same language URL', () => {
  execFileSync(process.execPath, [path.join(root, 'scripts/update-startup-versions.cjs'), '--check']);
  const version = digest(read('i18n.js'));
  const lobby = read('games.html');
  const loader = lobby.match(/warm\(new URL\('\.\/(game-loader\.js\?v=[\w.-]+)'/)[1];
  for (const file of ['index.html', 'games.html', 'contact.html', ...registry.GAME_LIST.map(g => g.path)]) {
    const html = read(file);
    const refs = [...html.matchAll(/(?:src|href)=["']([^"']*\/i18n\.js(?:\?[^"']*)?)["']/g)]
      .map(m => new URL(m[1], new URL(file, 'https://site.test/')))
      .filter(url => url.pathname === '/i18n.js');
    assert.ok(refs.length && refs.every(url => url.search === '?v=' + version), file);
    if (file.includes('/games/')) assert.ok(html.includes('../../' + loader + '"'), file);
  }
});

test('Each early image request matches an unconditional preload of the same game', () => {
  const hints = JSON.parse(read('games.html').match(/const launchArt = (\{[^;]+\});/)[1]);
  const slugs = new Set(registry.GAME_LIST.map(g => path.basename(path.dirname(g.path))));
  assert.equal(hints['three-second-club'].length, 2);
  for (const [slug, urls] of Object.entries(hints)) {
    assert.ok(slugs.has(slug), slug);
    assert.ok(urls.length > 0 && urls.length <= 2 && new Set(urls).size === urls.length);
    const tags = read('games/' + slug + '/index.html').match(/<link\b[^>]+>/g);
    for (const url of urls) {
      assert.match(url, /^(?:\.\/)?(?:[\w-]+\/)*[\w-]+\.webp(?:\?art=[\da-f]{12})?$/);
      assert.ok(tags.some(tag => tag.includes('href="' + url + '"') &&
        /rel="preload"/.test(tag) && /as="image"/.test(tag) && !/\smedia=/.test(tag)), slug + ': ' + url);
    }
  }
});

test('Day-long script and stylesheet caches require versioned requests and exclude HTML', () => {
  const rules = JSON.parse(read('vercel.json')).headers;
  const day = rules.filter(r => r.headers.some(h => h.value.includes('max-age=86400')));
  assert.ok(day.some(r => r.source.startsWith('/games/')));
  assert.ok(day.some(r => r.source.startsWith('/assets/')));
  assert.ok(day.some(r => r.source.includes('i18n')));
  for (const rule of day) {
    assert.deepEqual(rule.has, [{ type: 'query', key: 'v', value: '[a-f0-9]{12}' }]);
    assert.match(rule.source, /\.(?:js|\(js\|css\))$/);
  }
  assert.ok(rules.every(rule => !rule.source.includes('html')));
});
