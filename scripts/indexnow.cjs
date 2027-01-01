'use strict';

// No network by default. In production retain only a digest per canonical URL
// from the last accepted submission. Deleted URLs are notified once as well.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const host = 'www.boopland.com';
const origin = 'https://' + host;
const key = '17ef916bfa26120d70032082ec469150';
const keyFile = key + '.txt';
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n');
const hash = value => createHash('sha256').update(value).digest('hex');

function pages(sitemap) {
  const list = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1].replaceAll('&amp;', '&'));
  if (!list.length || list.length !== new Set(list).size) throw Error('Empty or duplicate sitemap');
  for (const url of list) {
    if (new URL(url).origin !== origin || !url.startsWith(origin + '/')) throw Error('Unexpected domain');
  }
  return list;
}

function snapshot(urls, tree) {
  // Work from Git tree IDs to cover changes to scripts, levels and artwork
  // without needing to download the entire game collection on CI.
  const files = new Map();
  const assets = new Map();
  for (const line of tree.split('\0')) {
    const [info, file] = line.split('\t');
    if (!file) continue;
    const digest = info.split(' ')[2];
    files.set(file, digest);
    const match = file.match(/^games\/([a-z0-9-]+)\/(.+\.(?:js|css|webp|svg|png|json|html))$/);
    if (!match || /(?:^|\/)(?:tests?|qa|evidence|fixtures|artifacts|verification|test-results|\.test-tools)\//.test(match[2]) ||
        /(?:\.test\.js|browser-(check|test)\.js)$/.test(file)) continue;
    const group = match[1];
    if (!assets.has(group)) assets.set(group, []);
    assets.get(group).push(file + ':' + digest);
  }
  return Object.fromEntries(urls.map(url => {
    const pathname = new URL(url).pathname.slice(1);
    const file = pathname === '' || pathname.endsWith('/') ? pathname + 'index.html' : pathname;
    if (!files.has(file)) throw Error('No committed page for ' + url);
    const id = file.match(/^games\/([\w-]+)\/index\.html$/)?.[1];
    return [url, hash(id ? assets.get(id).join('\n') : files.get(file))];
  }));
}
function changes(before, after) {
  const all = new Set([...Object.keys(after), ...Object.keys(before)]);
  return [...all].filter(url => after[url] !== before[url]);
}
async function submit(urls, sitemap, request = fetch) {
  if (!urls.length) return;
  if (urls.length > 10000 || urls.some(url => !url.startsWith(origin + '/') || new URL(url).origin !== origin)) {
    throw Error('Invalid IndexNow batch');
  }
  for (const [file, expected] of [[keyFile, key], ['sitemap.xml', sitemap]]) {
    const response = await request(origin + '/' + file, { redirect: 'error', signal: AbortSignal.timeout(15000) });
    if (!response.ok || (await response.text()).replace(/\r\n/g, '\n').trim() !== expected.trim()) {
      throw Error('Production does not match ' + file + '. No submission sent.');
    }
  }
  const response = await request('https://api.indexnow.org/indexnow', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20000),
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation: origin + '/' + keyFile, urlList: urls })
  });
  if (![200, 202].includes(response.status)) throw Error('IndexNow returned HTTP ' + response.status);
  console.log('IndexNow HTTP ' + response.status + ' for ' + urls.length + ' URLs. Indexing is not guaranteed.');
}
async function main() {
  const sitemap = read('sitemap.xml');
  const urls = pages(sitemap);
  if (read(keyFile).trim() !== key) throw Error('Incorrect IndexNow key file');
  const publish = process.argv.includes('--submit');
  const state = process.env.INDEXNOW_STATE;
  if (publish && !state) throw Error('Provide INDEXNOW_STATE outside the public site');
  let pending = urls;
  let current;
  if (state) {
    if (path.resolve(state).startsWith(root + path.sep)) throw Error('Store submission state outside the site');
    const tree = execFileSync('git', ['ls-tree', '-rz', 'HEAD'], { cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
    current = snapshot(urls, tree);
    const previous = fs.existsSync(state) ? JSON.parse(fs.readFileSync(state, 'utf8')) : {};
    pending = changes(previous, current);
  }
  console.log(`${pending.length} URLs (${publish ? 'production' : 'dry run, no network'})`);
  if (!publish) return;
  await submit(pending, sitemap);
  fs.writeFileSync(state, JSON.stringify(current));
}
module.exports = { pages, changes, snapshot, submit };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
