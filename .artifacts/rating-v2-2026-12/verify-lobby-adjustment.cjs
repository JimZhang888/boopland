'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { chromium } = require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root = path.resolve(__dirname, '../..');
process.chdir(root);
const parse = file => { const context = { window: {} }; vm.runInNewContext(fs.readFileSync(file, 'utf8'), context); return JSON.parse(JSON.stringify(context.window.GAME_LIST)); };
const current = parse('gamelist.js'), before = parse(path.join(__dirname, 'pre-lobby-adjustment-gamelist.js'));
const report = JSON.parse(fs.readFileSync('docs/game-rating-reports/2026-12-05-lobby-ranking.json', 'utf8'));
const policy = JSON.parse(fs.readFileSync('docs/game-rating-policy.json', 'utf8'));
const penalties = new Set(policy.traditionalPenalty.games.map(game => game.slug));
const slug = game => game.path.match(/games\/([^/]+)\/index\.html/)[1];
const sorted = [...current].sort((a, b) => b.compositeScore - a.compositeScore);
assert.equal(current.length, 151);
let changedScores = 0;
current.forEach((game, index) => {
  assert.equal(game.compositeScore, Number((before[index].compositeScore - (penalties.has(slug(game)) ? 2 : 0)).toFixed(1)));
  if (game.compositeScore !== before[index].compositeScore) changedScores++;
  const original = { ...before[index] }, updated = { ...game };
  delete original.compositeScore; delete updated.compositeScore;
  assert.deepEqual(updated, original, 'Game content, translations and registry order remain intact');
});
assert.equal(changedScores, 20);
assert.deepEqual(report.games.map(game => game.slug), sorted.map(slug));
const rows = fs.readFileSync('docs/game-ratings.md', 'utf8').split(/\r?\n/).filter(line => /^\| \d+ \|/.test(line));
assert.equal(rows.length, 151);
rows.forEach((line, index) => {
  const cells = line.split('|').slice(1, -1).map(cell => cell.trim()), game = report.games[index];
  assert(cells[2].includes(`/games/${game.slug}/index.html`));
  assert.deepEqual([Number(cells[0]), Number(cells[1]), Number(cells[3]), Number(cells[4]), Number(cells[5])],
    [game.rank, game.page, game.rankingScore, game.baseScore, game.preferenceDeduction]);
});
const readiness = JSON.parse(fs.readFileSync('docs/game-rating-reports/2026-12-05-v2.2-readiness.json', 'utf8'));
assert(readiness.games.every(game => game.rankingScore === null && game.dimensions.every(d => d.score === null)));
const mime = { '.html':'text/html; charset=utf-8', '.js':'application/javascript; charset=utf-8', '.css':'text/css', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.png':'image/png', '.jpg':'image/jpeg' };
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (!pathname.startsWith('/preview/')) { res.writeHead(404).end(); return; }
  const target = path.resolve(root, pathname.slice('/preview/'.length));
  if (!target.startsWith(root + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': mime[path.extname(target)] || 'application/octet-stream' });
  fs.createReadStream(target).pipe(res);
});
const results = { date: '2026-12-05', rankingVersion: report.version, adjusted: changedScores, pages: [], languages: [], checks: [], errors: [] };
(async () => {
  let browser;
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    browser = await chromium.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:true });
    results.browser = browser.version();
    const context = await browser.newContext({ viewport:{width:1280,height:900} });
    const page = await context.newPage();
    page.on('pageerror', error => results.errors.push(error.message));
    const cards = () => page.locator('#game-grid .game-card').evaluateAll(nodes => nodes.map(node => node.href.match(/games\/([^/]+)\/index\.html/)[1]));
    const bases = [pathToFileURL(path.join(root,'games.html')).href, `http://127.0.0.1:${server.address().port}/preview/games.html`];
    for (const base of bases) {
      await page.goto(`${base}?lang=zh-CN&page=1&q=&category=`, {waitUntil:'load'});
      await page.locator('#game-grid .game-card').first().waitFor();
      assert((await page.locator('script[src*="gamelist.js"]').getAttribute('src')).includes(report.cacheVersion));
      const all = [];
      for (let number=1; number<=13; number++) {
        const actual = await cards();
        assert.deepEqual(actual, sorted.slice((number-1)*12, number*12).map(slug));
        all.push(...actual);
        results.pages.push({mode:base.startsWith('file:')?'file':'http-subdirectory',page:number,count:actual.length});
        if (number<13) await page.locator('.pagination-top .page-next').click();
      }
      assert.equal(new Set(all).size,151);
      await page.reload(); assert.deepEqual(await cards(),sorted.slice(144).map(slug));
    }
    const base = bases[1];
    await page.goto(`${base}?lang=zh-CN&page=1&q=&category=`);
    await page.locator('#category-filter').selectOption('棋牌');
    const board = sorted.filter(game=>game.category==='棋牌');
    const boardCount = Math.ceil(board.length/12);
    for(let i=0;i<boardCount;i++) {
      assert.deepEqual(await cards(),board.slice(i*12,i*12+12).map(slug));
      if(i+1<boardCount) await page.locator('.pagination-top .page-next').click();
    }
    await page.locator('#category-filter').selectOption('');
    await page.locator('#search').fill('接龙');
    const search = sorted.filter(game=>[game.title,game.description,game.category].some(text=>text.includes('接龙'))).map(slug);
    assert.deepEqual(await cards(),search.slice(0,12));
    await page.reload(); assert.deepEqual(await cards(),search.slice(0,12));
    results.checks.push('151 records: exactly 20 deductions, other fields unchanged; Markdown and JSON match', 'All 13 pages: file and HTTP subdirectory; 151 unique games', 'Category, search, refresh, stable ties; v2.2 pending scores remain null');
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']) {
      await page.goto(`${base}?lang=${lang}&page=1&q=&category=`);
      assert.deepEqual(await cards(),sorted.slice(0,12).map(slug));
      assert(await page.locator('#game-grid .game-card').evaluateAll((nodes,lang)=>nodes.every(node=>new URL(node.href).searchParams.get('lang')===lang),lang));
      results.languages.push(lang);
    }
    await page.goto(`${base}?lang=zh-CN&page=1&q=&category=`);
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:path.join(__dirname,'lobby-adjusted-first-page.png'),fullPage:true});
    await page.setViewportSize({width:390,height:844});
    assert.deepEqual(await cards(),sorted.slice(0,12).map(slug));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.screenshot({path:path.join(__dirname,'lobby-adjusted-mobile.png'),fullPage:true});
    assert.deepEqual(results.errors,[]);
    results.firstPage = report.games.slice(0,12).map(game=>({title:game.title,score:game.rankingScore}));
    results.status = 'passed';
  } finally {
    if(browser) await browser.close();
    await new Promise(resolve=>server.close(resolve));
    fs.writeFileSync(path.join(__dirname,'lobby-adjustment-verification.json'),JSON.stringify(results,null,2)+'\n');
  }
  console.log(JSON.stringify(results,null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
