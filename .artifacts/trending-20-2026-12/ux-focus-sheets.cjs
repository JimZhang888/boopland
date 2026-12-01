const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root = path.resolve(__dirname, '../..');
const report = JSON.parse(fs.readFileSync(path.join(__dirname, 'ux-results.json'), 'utf8'));
const slugs = process.argv.slice(2);
if (!slugs.length) throw new Error('Pass one or more audited game slugs.');
(async () => {
  const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:true});
  try {
    for (const slug of slugs) {
      const game = report.games.find(g => g.slug === slug);
      if (!game || game.scenarios.length !== 6) throw new Error(`Six scenarios required: ${slug}`);
      const cards = game.scenarios.map(s => ({lang:s.lang, viewport:s.viewport, shots:['initial', 'after-input'].map(phase => ({phase, path:s.phases.find(p => p.phase === phase)?.screenshot}))}));
      if (cards.some(c => c.shots.some(s => !s.path))) throw new Error(`Missing source screenshots: ${slug}`);
      const html = `<!doctype html><meta charset="utf-8"><title>${slug} — final source visual review</title><style>*{box-sizing:border-box}body{margin:0;padding:20px;background:#e6e8dd;color:#45543e;font:14px Segoe UI,Microsoft YaHei,sans-serif}h1{font-size:20px;font-weight:500;margin:0 0 8px}p{font-size:11px;overflow-wrap:anywhere;margin:0 0 14px}main{display:grid;grid-template-columns:repeat(6,240px);gap:12px}article{background:#fffef7;border:1px solid #bbc5ae;border-radius:6px;overflow:hidden}header{padding:9px;font-size:13px}figure{margin:0 0 12px}figcaption{padding:8px;background:#f4f3e9;font-size:12px}img{display:block;width:238px;height:auto}</style><h1>${slug} · latest audited source</h1><p>Source SHA-256: ${game.sourceFingerprint}</p><main>${cards.map(c => `<article><header>${c.lang} · ${c.viewport.width} × ${c.viewport.height}</header>${c.shots.map(s => `<figure><figcaption>${s.phase}</figcaption><img src="${pathToFileURL(path.join(root,s.path)).href}"></figure>`).join('')}</article>`).join('')}</main>`;
      const stem = `ux-focus-${slug}`;
      const file = path.join(__dirname, stem+'.html');
      fs.writeFileSync(file, html);
      const page = await browser.newPage({viewport:{width:1540,height:100}});
      await page.goto(pathToFileURL(file).href);
      await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
      await page.screenshot({path:path.join(__dirname, stem+'.png'), fullPage:true});
      await page.close();
      const evidence = {generatedAt:new Date().toISOString(), slug, sourceFingerprint:game.sourceFingerprint, auditedAt:game.finishedAt, cards, html:stem+'.html', png:stem+'.png'};
      fs.writeFileSync(path.join(__dirname, stem+'.json'), JSON.stringify(evidence,null,2)+'\n');
      console.log(JSON.stringify({slug, sourceFingerprint:game.sourceFingerprint, png:stem+'.png'}));
    }
  } finally { await browser.close(); }
})().catch(e => {console.error(e);process.exitCode=1;});
