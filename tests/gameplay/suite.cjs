'use strict';
const fs = require('node:fs'),
  path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const output = process.env.SHOTS && path.resolve(process.env.SHOTS);
const root = path.resolve(__dirname, '../..');
async function launch() {
  if (output) fs.mkdirSync(output, { recursive: true });
  return chromium.launch({
    channel: process.env.CHROME_CHANNEL || 'chrome',
    headless: true,
    args: ['--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'],
  });
}
// Image decoding and canvas sizing can finish after window.load.
const waitForGame = p =>
  p.waitForFunction(() => !window.BooplandLoader && getComputedStyle(document.body).opacity !== '0');
module.exports = { launch, root, output, waitForGame };
