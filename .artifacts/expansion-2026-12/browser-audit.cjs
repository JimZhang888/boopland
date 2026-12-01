const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '../..');
const mode = process.argv[2] || 'baseline';
const plan = JSON.parse(fs.readFileSync(path.join(__dirname, 'plan.json'), 'utf8'));
const snapshot = JSON.parse(fs.readFileSync(path.join(__dirname, 'baseline-snapshot.json'), 'utf8'));
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, 'gamelist.js'), 'utf8'), context);
const current = context.window.GAME_LIST;
const originalSlugs = new Set(current.map(g => g.path.split('/')[2]).filter(s => !plan.games.some(n => n.slug === s)));
let games = mode === 'new' ? plan.games.map(g => ({...g, path: `./games/${g.slug}/index.html`})) : current.filter(g => originalSlugs.has(g.path.split('/')[2]));
if (process.env.BOOPLAND_GAME_FILTER) games = games.filter(g => process.env.BOOPLAND_GAME_FILTER.split(',').includes(g.slug || g.path.split('/')[2]));
let chromium;
try { ({ chromium } = require('playwright')); }
catch { ({ chromium } = require(process.env.BOOPLAND_PLAYWRIGHT || 'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')); }
const viewports = [{width:320,height:568},{width:568,height:320},{width:1280,height:720}];
const report = { mode, startedAt: new Date().toISOString(), browser: 'Headless Chrome', games: [], limitations: ['Browser load, real button/input smoke, layout and locale checks; not a complete play-through of every game or a substitute for rule tests.', 'Automated touch uses browser emulation, not physical devices.'] };
const output = path.join(__dirname, `browser-${mode}.json`);
if(process.argv.includes('--append')&&fs.existsSync(output)){
  const previous=JSON.parse(fs.readFileSync(output,'utf8'));
  const selected=new Set(games.map(g=>g.slug||g.path.split('/')[2]));
  report.games=previous.games.filter(g=>!selected.has(g.slug));
  report.startedAt=previous.startedAt;
}
function save() { fs.writeFileSync(output, JSON.stringify(report, null, 2)); }
function inspectLayout() {
  const shown=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none';};
  // An open modal makes the board behind it inert. Locked campaign choices are
  // not active controls; their scrollable list is separately reviewed.
  const modal=[...document.querySelectorAll('dialog[open],[role="dialog"][aria-modal="true"]')].filter(shown).at(-1);
  const controls=[...document.querySelectorAll('button,input,select,a')].filter(shown).filter(e=>(!modal||modal.contains(e))&&!e.disabled&&e.getAttribute('aria-disabled')!=='true');
  return {title:document.title,language:document.documentElement.lang,modal:modal?.id||null,
    overflowX:Math.max(0,document.documentElement.scrollWidth-innerWidth),overflowY:Math.max(0,document.documentElement.scrollHeight-innerHeight),
    back:[...document.querySelectorAll('a[href]')].filter(shown).map(e=>e.href).find(h=>/\/games\.html/.test(h))||null,
    offscreenControls:controls.filter(e=>{const r=e.getBoundingClientRect();return r.left < -1||r.right>innerWidth+1||r.top < -1||r.bottom>innerHeight+1;}).slice(0,8).map(e=>({text:(e.innerText||e.ariaLabel||e.id).slice(0,60),rect:(()=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};})()})),
    emptyCanvases:[...document.querySelectorAll('canvas')].filter(shown).filter(c=>!c.width||!c.height).length,
    untranslatedKeys:[...document.querySelectorAll('[data-i18n]')].filter(shown).filter(e=>e.textContent.trim()===e.dataset.i18n).map(e=>e.dataset.i18n)
  };
}
(async () => {
  const browser = await chromium.launch({executablePath: process.env.BOOPLAND_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:true, args:['--disable-background-networking']});
  try {
    for (const game of games) {
      const slug = game.slug || game.path.split('/')[2];
      const result = {slug,title:game.title,checks:[],pageErrors:[],resourceErrors:[]};
      const context = await browser.newContext({viewport:viewports[0],locale:'zh-CN',hasTouch:true});
      const page = await context.newPage();
      page.on('pageerror', e => result.pageErrors.push(e.message));
      page.on('requestfailed', req => result.resourceErrors.push({url:req.url(),error:req.failure()?.errorText}));
      const url = pathToFileURL(path.resolve(root,game.path)).href;
      try {
        await page.goto(url+'?lang=zh-CN', {waitUntil:'load',timeout:20000});
        await page.waitForTimeout(120);
        for (const viewport of viewports) {
          await page.setViewportSize(viewport);
          await page.waitForTimeout(80);
          const check = await page.evaluate(inspectLayout);
          result.checks.push({phase:'initial',viewport,...check});
        }
        // Real user input smoke is deliberately reported separately from rule assertions.
        const start=page.getByRole('button',{name:/^(开始|进入|出发|启程|开启时代|Start(?:\s|$)|Play(?:\s|$)|Begin(?:\s|$))/i}).first();
        result.inputSmoke=[];
        if(await start.count() && await start.isVisible() && await start.isEnabled()) { await start.click({timeout:2000}); result.inputSmoke.push('start button'); }
        for(const key of ['ArrowLeft','ArrowUp','ArrowRight','ArrowDown']) await page.keyboard.press(key);
        result.inputSmoke.push('four arrow keys');
        await page.waitForTimeout(200);
        if(mode==='new') {
          for(const viewport of viewports){
            await page.setViewportSize(viewport);await page.waitForTimeout(100);
            result.checks.push({phase:'after-input',viewport,...await page.evaluate(inspectLayout)});
          }
          result.locales=[];
          for(const lang of ['en','ja','ko','fr','de','es','pt-BR']) {
            const loc=await page.evaluate(lang=>{window.BooplandI18n?.setLanguage(lang,false);return {lang,title:document.title,htmlLang:document.documentElement.lang,back:[...document.querySelectorAll('a')].find(a=>a.href.includes('/games.html'))?.href,untranslated:[...document.querySelectorAll('[data-i18n]')].filter(e=>e.textContent.trim()===e.dataset.i18n).map(e=>e.dataset.i18n)};},lang);
            result.locales.push(loc);
          }
          await page.evaluate(()=>window.BooplandI18n?.setLanguage('zh-CN',false));
          await page.screenshot({path:path.join(__dirname,`${slug}-desktop.png`)});
        }
      } catch(e) {result.error=e.message;}
      finally {await context.close();}
      result.pageErrors=[...new Set(result.pageErrors)];
      report.games.push(result);save();
      console.log(JSON.stringify({slug,errors:result.pageErrors.length,resources:result.resourceErrors.length,error:result.error,layoutWarnings:result.checks.filter(c=>c.overflowX>1||c.overflowY>1||c.offscreenControls.length).length}));
    }
  } finally { await browser.close(); report.finishedAt=new Date().toISOString(); save(); }
})().catch(e=>{report.error=e.stack;save();console.error(e);process.exitCode=1;});
