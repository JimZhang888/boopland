'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = (() => {
  try { return require('playwright-core'); }
  catch { return require('playwright'); }
})();

test('landmark hit areas, single-stamp corrections and all six deliveries', async () => {
  const browser = await chromium.launch({channel: 'chrome'});
  try {
    const page = await browser.newPage({hasTouch:true, reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => errors.push(request.url()));
    const stamps = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland-post99-v1')).stamps);
    const pin = name => page.locator('[data-land="' + name + '"]');
    await page.goto(pathToFileURL(path.join(__dirname, 'index.html')).href + '?lang=zh-CN');

    const routes = [
      ['roof','cross','paw'],
      ['fountain','bell','cross','flower'],
      ['mill','cross','tree','pier'],
      ['bakery','tree','bell','fountain','book'],
      ['tree','fountain','bell','well','pier','lantern'],
      ['paw','bakery','bell','mill','pier','lantern','hall']
    ];
    for (const [i, route] of routes.entries()) {
      for (const [width,height] of [[1280,720],[320,568],[568,320]]) {
        await page.setViewportSize({width,height});
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        // A programmatic click would miss oversized SVG bounds and overlapping rows.
        const misses = await page.locator('.pin').evaluateAll(pins => pins.flatMap(pin => {
          return [pin, pin.querySelector('.place-name')].filter(el => {
            const r = el.getBoundingClientRect();
            return document.elementFromPoint(r.x+r.width/2, r.y+r.height/2)?.closest('.pin') !== pin;
          }).map(() => pin.dataset.land);
        }));
        assert.deepEqual(misses, [], 'letter ' + (i+1) + ' at ' + width);
      }
      for (const [step, name] of route.entries()) {
        if (step % 2) await pin(name).locator('.place-name').tap();
        else await pin(name).tap();
        assert.deepEqual(await stamps(), route.slice(0,step+1));
      }
      if (i === 0) {
        await page.locator('.slot').nth(1).click();
        await page.keyboard.press('ArrowRight');
        await page.click('#send');
        await page.waitForSelector('.slot.bad[data-num="2"]');
        await page.click('#quality-hint');
        assert.deepEqual(await stamps(), ['roof','N','paw']);
        await page.reload();
        assert.equal(await page.locator('.slot.filled').count(), 3);
      }
      await page.tap('#send');
      await page.waitForSelector('#status.success');
      if (i < routes.length-1) await page.tap('#send');
    }
    await page.waitForSelector('dialog[open] .album-item');
    assert.equal(await page.locator('.album-item:enabled').count(), 6);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
