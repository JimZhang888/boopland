'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { root, read, origin, games, languages, slug, collections } = require('../scripts/seo-catalogue.cjs');
const { pages, snapshot, changes, submit } = require('../scripts/indexnow.cjs');
const xml = read('sitemap.xml');
const urls = new Set(pages(xml));

test('SEO is reproducible and canonical paths resolve to local files', () => {
  execFileSync(process.execPath, [path.join(root, 'scripts/update-sitemap.cjs'), '--check']);
  for (const url of urls) {
    const loc = new URL(url);
    const file = loc.pathname.slice(1) + (loc.pathname.endsWith('/') ? 'index.html' : '');
    const html = read(file);
    const head = html.split('</head>')[0];
    const canonical = loc.origin + loc.pathname;
    assert.equal(head.match(/<link rel="canonical"/g)?.length, 1, file);
    assert.ok(head.includes('rel="canonical" href="' + canonical + '"'), file);
    assert.equal(head.match(/<meta name="description"/g)?.length, 1, file);
    assert.ok(head.includes('property="og:url" content="' + canonical + '"'), file);
    const ld = JSON.parse(head.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
    assert.equal(ld.url, canonical, file);
    if (loc.search) assert.ok(head.includes('rel="alternate" hreflang="' + loc.searchParams.get('lang') + '" href="' + url + '"'));
    if (!loc.search) {
      const links = html.match(/<noscript data-catalogue>[\s\S]*?<\/noscript>/)?.[0] || '';
      for (const [, href] of links.matchAll(/href="([^"]+)"/g)) {
        const local = new URL(href, url);
        assert.equal(local.origin, origin);
        assert.ok(fs.existsSync(path.join(root, local.pathname)), file + ' ' + href);
      }
    }
  }
});
test('Every playable page has unique English copy, localized metadata and real related games', () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const g of games) {
    const page = read(g.path);
    const head = page.split('</head>')[0];
    const url = new URL(g.path, origin).href;
    assert.ok(urls.has(url), url);
    const copies = JSON.parse(head.match(/id="game-locales">([^<]+)<\/script>/)[1]);
    for (const lang of languages) {
      const words = lang === 'zh-CN' ? g : g.locales[lang];
      assert.ok(copies[lang][0].includes(words.title) && copies[lang][0].includes('Boopland'), url);
      assert.equal(copies[lang][1], words.description);
    }
    const data = JSON.parse(head.match(/application\/ld\+json">([^<]+)/)[1]);
    assert.equal(data['@type'], 'VideoGame');
    assert.equal(data.name, g.locales.en.title);
    assert.equal(data.image, new URL(g.cover, origin).href);
    assert.equal(data.description, g.locales.en.description);
    assert.ok(head.includes('<title>' + copies.en[0].replaceAll('&', '&amp;').replaceAll('"', '&quot;') + '</title>'));
    titles.add(copies.en[0]);
    descriptions.add(copies.en[1]);
    const related = page.match(/<noscript data-catalogue>(.*?)<\/noscript>/s)[1];
    const others = [...related.matchAll(/<a href="\.\.\/([\w-]+)\/index\.html"/g)].map(m => m[1]);
    assert.ok(others.length >= 2 && !others.includes(slug(g)), url);
  }
  assert.equal(titles.size, games.length);
  assert.equal(descriptions.size, games.length);
});
test('The static directory covers every game and the six requested themes', () => {
  const hub = read('collections/index.html');
  const found = new Set();
  for (const theme of ['cat','merge','puzzle','dress-up','two-player','relaxing']) {
    assert.ok(urls.has(origin + '/' + theme + '-games/'));
  }
  for (const c of collections) {
    const page = read(c.dir + '/index.html');
    assert.ok(hub.includes('href="../' + c.dir + '/index.html"'));
    const ids = [...page.matchAll(/data-game="([\w-]+)" href="\.\.\/games\/\1\/index\.html"/g)].map(m => m[1]);
    assert.deepEqual(ids, c.items.map(slug));
    ids.forEach(id => found.add(id));
  }
  assert.equal(found.size, games.length);
});
test('IndexNow batches new, updated and retired games and ignores unchanged ones', () => {
  const list = [origin + '/', origin + '/games/cat-merge/index.html'];
  const tree = '100644 blob a\tindex.html\0' + '100644 blob b\tgames/cat-merge/index.html\0';
  const initial = snapshot(list, tree);
  const next = snapshot(list, tree + '100644 blob c\tgames/cat-merge/game.js\0');
  assert.deepEqual(changes({}, initial), list);
  assert.deepEqual(changes(initial, next), [list[1]]);
  assert.deepEqual(changes(next, next), []);
  assert.deepEqual(changes(initial, snapshot(list.slice(0,1), tree)), [list[1]]);
  assert.throws(() => pages('<loc>https://preview.example/</loc>'));
});
test('IndexNow never posts until the production key and sitemap match', async () => {
  let sent = 0;
  await assert.rejects(submit([...urls], xml, async (url, options) => {
    if (options.method) sent++;
    return new Response('stale');
  }), /No submission sent/);
  assert.equal(sent, 0);
  await submit([...urls], xml, async (url, options) => {
    if (!options.method) return new Response(read(new URL(url).pathname.slice(1)));
    assert.equal(url, 'https://api.indexnow.org/indexnow');
    const body = JSON.parse(options.body);
    assert.equal(body.host, new URL(origin).host);
    assert.equal(body.keyLocation, origin + '/' + body.key + '.txt');
    assert.deepEqual(body.urlList, [...urls]);
    sent++;
    return new Response('', { status: 202 });
  });
  assert.equal(sent, 1);
});
