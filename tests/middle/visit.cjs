'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { root, launch, output, waitForGame } = require('../gameplay/suite.cjs');
let browser;
before(async () => {
  browser = await launch();
});
after(async () => browser?.close());

// Each case owns its local storage. A page reload sees the same saved game.
function play(
  slug,
  run,
  sizes = [
    [390, 844],
    [1280, 720],
  ],
) {
  test(slug, async () => {
    for (const [width, height, lang = 'zh-CN'] of sizes) {
      const touch = width < 1100;
      const p = await browser.newPage({
        viewport: { width, height },
        hasTouch: touch,
        isMobile: touch,
        locale: lang,
        reducedMotion: 'reduce',
      });
      p.setDefaultTimeout(6000);
      p.setDefaultNavigationTimeout(30000);
      const issues = [];
      p.on('pageerror', (e) => issues.push(e.message));
      p.on('requestfailed', (r) => {
        if (!r.failure().errorText.includes('ERR_ABORTED')) issues.push(r.url());
      });
      const dir = path.join(root, 'games', slug),
        file = pathToFileURL(path.join(dir, 'index.html')).href + '?lang=' + lang;
      const go = async (extra = '') => {
        await p.goto(file + extra);
        await waitForGame(p);
      };
      const reload = async () => {
        await p.reload();
        await waitForGame(p);
      };
      const saved = (key) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
      const loc = (s) => (typeof s === 'string' ? p.locator(s) : s);
      const tap = (selector) => loc(selector)[touch ? 'tap' : 'click']();
      const point = async (sel, fx, fy) => {
        const r = await loc(sel).boundingBox();
        assert(r, slug + ' · ' + sel);
        return [r.x + r.width * fx, r.y + r.height * fy];
      };
      const hit = async (sel, fx = 0.5, fy = 0.5) =>
        touch ? p.touchscreen.tap(...(await point(sel, fx, fy))) : p.mouse.click(...(await point(sel, fx, fy)));
      const key = (k) => p.keyboard.press(k);
      const check = async (label = 'play') => {
        assert(
          !(await p.locator('body').innerText()).includes(slug + '.'),
          slug + ' · untranslated key in ' + lang,
        );
        const excess = await p.evaluate(() => [
          document.documentElement.scrollWidth - innerWidth,
          document.documentElement.scrollHeight - innerHeight,
        ]);
        assert(
          excess.every((n) => n <= 2),
          slug + ' ' + label + ' ' + excess,
        );
        if (output) await p.screenshot({ path: path.join(output, slug + '-' + width + '-' + label + '.png') });
      };
      const hand = async () => {
        if (!touch)
          return {
            down: (x, y) => p.mouse.move(x, y).then(() => p.mouse.down()),
            move: (x, y) => p.mouse.move(x, y),
            up: () => p.mouse.up(),
          };
        const client = await p.context().newCDPSession(p);
        const send = (type, x, y) =>
          client.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
        return {
          down: (x, y) => send('touchStart', x, y),
          move: (x, y) => send('touchMove', x, y),
          up: () => send('touchEnd'),
        };
      };
      try {
        await go();
        await run({
          p,
          dir,
          go,
          reload,
          saved,
          loc,
          tap,
          point,
          hit,
          key,
          check,
          hand,
          width,
          height,
          touch,
          lang,
        });
        assert.deepEqual(issues, []);
      } catch (e) {
        if (output)
          await p.screenshot({ path: path.join(output, slug + '-' + width + '-fail.png') }).catch(() => {});
        console.error(slug, width, issues, (await p.locator('body').innerText()).slice(0, 330));
        throw e;
      } finally {
        await p.close();
      }
    }
  });
}
module.exports = { play };
