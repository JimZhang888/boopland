'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const out = __dirname;
const configs = [
  { slug: 'pencil-bridges', modal: '#help-dialog', title: '#help-title', close: '#help-dialog .close-dialog', copy: '.intro-copy', footer: '.intro-actions', start: '#start-button', help: '#help-button', ready: '#board [data-node]' },
  { slug: 'pencil-futoshiki', modal: '#modal', title: '#dialog-title', close: '#dialog-close', copy: '#dialog-body', footer: '.dialog-footer', start: '[data-action="start"]', help: '#help', ready: '#board .cell' },
  { slug: 'rolling-block', modal: '#modal', title: '#modal-title', close: '#close', copy: '#help-content', footer: '.help-actions', start: '#begin', help: '#help', ready: '#moves' },
];
const viewports = [{ width: 320, height: 568 }, { width: 568, height: 320 }, { width: 1280, height: 720 }];
const report = {
  generatedAt: new Date().toISOString(),
  scope: configs.map(c => c.slug),
  method: 'Independent headless Chrome; fresh context per language/viewport; actual mouse clicks for start, board input, help, close and lobby return; no production response rewriting, state injection or mock canvas.',
  languages: ['zh-CN', 'de'], viewports, cases: [], errors: [], checks: 0,
};
function check(condition, message) { report.checks++; assert.ok(condition, message); }
async function settle(page) { await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))); }
async function measure(page, c) {
  return page.evaluate(c => {
    const rect = el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom }; };
    const q = s => document.querySelector(s);
    const record = s => {
      const el = q(s), r = rect(el), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return { ...r, text: el.textContent.trim(), hit: hit === el || el.contains(hit), overflowX: Math.max(0, el.scrollWidth - el.clientWidth), overflowY: Math.max(0, el.scrollHeight - el.clientHeight) };
    };
    const copy = q(c.copy), modal = q(c.modal), footer = q(c.footer);
    return {
      viewport: { width: innerWidth, height: innerHeight }, open: modal.open,
      title: record(c.title), close: record(c.close), start: record(c.start), back: record(c.modal + ' .dialog-back'),
      modal: { ...rect(modal), scrollTop: modal.scrollTop, scrollHeight: modal.scrollHeight, clientHeight: modal.clientHeight },
      copy: { ...rect(copy), scrollTop: copy.scrollTop, scrollHeight: copy.scrollHeight, clientHeight: copy.clientHeight, overflowY: getComputedStyle(copy).overflowY },
      footer: rect(footer), documentOverflow: { x: Math.max(0, document.documentElement.scrollWidth - innerWidth), y: Math.max(0, document.documentElement.scrollHeight - innerHeight) },
    };
  }, c);
}
function validate(m, label) {
  check(m.open, label + ': dialog open');
  check(m.modal.y >= -1 && m.modal.bottom <= m.viewport.height + 1, label + ': dialog fits vertically');
  check(m.modal.x >= -1 && m.modal.right <= m.viewport.width + 1, label + ': dialog fits horizontally');
  for (const key of ['title', 'close', 'start', 'back']) {
    const r = m[key];
    check(r.width > 0 && r.height > 0 && r.x >= 0 && r.y >= 0 && r.right <= m.viewport.width + 1 && r.bottom <= m.viewport.height + 1, label + ': ' + key + ' entirely visible');
    check(r.hit, label + ': ' + key + ' unobstructed at center');
    check(r.overflowX <= 1 && r.overflowY <= 1, label + ': ' + key + ' text not clipped');
  }
  for (const key of ['close', 'start', 'back']) check(m[key].height >= 44 && m[key].width >= 44, label + ': ' + key + ' >= 44 px');
  check(m.copy.height >= 28 && m.copy.y >= m.title.bottom - 1 && m.copy.bottom <= m.footer.y + 1, label + ': rule region has usable space');
  check(m.modal.scrollHeight <= m.modal.clientHeight + 1 && m.modal.scrollTop === 0, label + ': outer dialog does not scroll');
  check(m.documentOverflow.x <= 1 && m.documentOverflow.y <= 1, label + ': page does not overflow');
}
async function inspect(page, c, label) {
  await settle(page);
  const before = await measure(page, c); validate(before, label);
  await page.locator(c.copy).evaluate(el => { el.scrollTop = el.scrollHeight; });
  await settle(page);
  const after = await measure(page, c); validate(after, label + '/rules-bottom');
  for (const key of ['title', 'close', 'start', 'back']) check(Math.abs(before[key].y - after[key].y) < 1, label + ': scrolling rules leaves ' + key + ' fixed');
  check(after.copy.scrollTop + after.copy.clientHeight >= after.copy.scrollHeight - 1, label + ': all rules reachable by internal scroll');
  if (before.copy.scrollHeight > before.copy.clientHeight + 1) check(after.copy.scrollTop > 0, label + ': long rules scroll internally');
  await page.locator(c.copy).evaluate(el => { el.scrollTop = 0; });
  return { before, rulesBottom: after };
}
async function realClick(page, selector, shouldSettle = true) {
  const box = await page.locator(selector).boundingBox();
  check(!!box && box.width > 0 && box.height > 0, selector + ': pointer target exists');
  const viewport = page.viewportSize();
  check(box.x >= 0 && box.y >= 0 && box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1, selector + ': pointer click without scrollIntoView');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); if (shouldSettle) await settle(page);
}
async function gameplay(page, c) {
  if (c.slug === 'pencil-bridges') {
    await realClick(page, '[data-node="0"]'); await realClick(page, '[data-node="1"]');
    const values = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('boopland-pencil-bridges-v1')); return s.runs[s.current].values; });
    check(values[0] === 1 && values.slice(1).every(v => v === 0), 'bridges: actual node clicks create one bridge');
    return { action: 'mouse click island 0, then island 1', state: values };
  }
  if (c.slug === 'pencil-futoshiki') {
    const selector = '#board .cell:not(.given)';
    const index = await page.locator(selector).first().getAttribute('data-index');
    await realClick(page, '#board .cell[data-index="' + index + '"]'); await realClick(page, '[data-number="1"]');
    const cell = await page.locator('#board .cell[data-index="' + index + '"]').textContent();
    check(cell.startsWith('1') && !(await page.locator('#undo').isDisabled()), 'futoshiki: actual board and number clicks record an entry');
    return { action: 'mouse click editable cell then number 1', cell: index, value: cell };
  }
  await realClick(page, '[data-direction="right"]');
  const moves = await page.locator('#moves').textContent();
  check(moves === '1', 'rolling: actual right-arrow click advances one move');
  return { action: 'mouse click right arrow', moves: Number(moves) };
}
(async () => {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  report.browser = browser.version();
  try {
    for (const c of configs) for (const language of report.languages) for (const viewport of viewports) {
      const entry = { slug: c.slug, language, viewport, status: 'running' }; report.cases.push(entry);
      const context = await browser.newContext({ viewport, locale: language }); const page = await context.newPage();
      const errors = []; page.on('pageerror', e => errors.push(String(e)));
      try {
        await page.goto(`http://127.0.0.1:8765/games/${c.slug}/index.html?lang=${language}`, { waitUntil: 'load' });
        await page.locator(c.ready).first().waitFor(); await page.locator(c.start).waitFor({ state: 'visible' });
        check(await page.locator('html').getAttribute('lang') === language, c.slug + ': requested locale applied');
        entry.firstVisit = await inspect(page, c, `${c.slug}/${language}/${viewport.width}x${viewport.height}/first`);
        if (language === 'de' && viewport.height === 320) {
          entry.screenshot = path.join(out, `${c.slug}-intro-de-568x320.png`);
          await page.screenshot({ path: entry.screenshot });
        }
        const rotated = { width: viewport.height, height: viewport.width }; await page.setViewportSize(rotated);
        entry.rotated = await inspect(page, c, `${c.slug}/${language}/${rotated.width}x${rotated.height}/rotated`);
        await page.setViewportSize(viewport); await settle(page);
        await realClick(page, c.start);
        check(!(await page.locator(c.modal).evaluate(el => el.open)), c.slug + ': primary start closes help');
        entry.gameplay = await gameplay(page, c);
        await realClick(page, c.help);
        entry.reopened = await inspect(page, c, `${c.slug}/${language}/${viewport.width}x${viewport.height}/reopened`);
        await realClick(page, c.close);
        check(!(await page.locator(c.modal).evaluate(el => el.open)), c.slug + ': close returns to live board');
        if (c.slug === 'rolling-block') check(await page.locator('#moves').textContent() === '1', 'rolling: reopening help preserves play state');
        if (c.slug === 'pencil-futoshiki') check(!(await page.locator('#undo').isDisabled()), 'futoshiki: reopening help preserves play state');
        if (c.slug === 'pencil-bridges') check(!(await page.locator('#undo-button').isDisabled()), 'bridges: reopening help preserves play state');
        await realClick(page, c.help);
        const href = await page.locator(c.modal + ' .dialog-back').getAttribute('href');
        check(href.includes('games.html') && href.includes('lang=' + language), c.slug + ': lobby link keeps locale');
        await realClick(page, c.modal + ' .dialog-back', false);
        await page.waitForURL(/\/games\.html\?lang=/);
        check(new URL(page.url()).searchParams.get('lang') === language, c.slug + ': lobby return navigates successfully');
        check(errors.length === 0, c.slug + ': no page exceptions');
        entry.status = 'passed'; entry.pageErrors = errors;
      } catch (e) { entry.status = 'failed'; entry.error = String(e.stack || e); entry.pageErrors = errors; report.errors.push({ slug: c.slug, language, viewport, error: String(e.message || e) }); }
      finally { await context.close(); fs.writeFileSync(path.join(out, 'puzzle-intro-fixes.json'), JSON.stringify(report, null, 2)); }
      console.log(entry.status, c.slug, language, viewport.width + 'x' + viewport.height, entry.error?.split('\n')[0] || '');
    }
  } finally { await browser.close(); }
  report.summary = { cases: report.cases.length, passed: report.cases.filter(c => c.status === 'passed').length, failed: report.errors.length, checks: report.checks, nodeTest: false };
  report.productionChanges = ['games/pencil-bridges/index.html', 'games/pencil-bridges/style.css', 'games/pencil-futoshiki/index.html', 'games/pencil-futoshiki/style.css', 'games/rolling-block/index.html', 'games/rolling-block/style.css'];
  report.limitations = ['Layout and actual mouse interaction coverage at specified viewports; not a physical phone or screen-reader audit.', 'No engine, translation, or game.js changes.'];
  fs.writeFileSync(path.join(out, 'puzzle-intro-fixes.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report.summary)); if (report.errors.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
