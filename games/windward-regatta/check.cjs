// Supply PLAYWRIGHT_DIR and CHROME_PATH when running outside this machine.
const {chromium}=require(process.env.PLAYWRIGHT_DIR||'playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
const url=pathToFileURL(path.resolve(__dirname,'index.html')).href;
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true});
try{
const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN',hasTouch:true});
const errors=[];
page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
await page.goto(url+'?lang=zh-CN');
await page.waitForTimeout(450);
const sizes=[[390,844],[320,568],[568,320],[1280,720],[1920,1080],[360,640],[844,390],[768,1024],[1024,768],[720,590],[850,1050],[668,614]];
for(const [w,h] of sizes){
 await page.setViewportSize({width:w,height:h});
 await page.waitForTimeout(80);
 if(process.argv.includes('--images')&&[390,320,568,1280,850].includes(w))await page.screenshot({path:'test-'+w+'.png'});
 for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']){
   const res=await page.evaluate(l=>{
    BooplandI18n.setLanguage(l,false);
    const rect=water.getBoundingClientRect();
    return {height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,cw:rect.width,ch:rect.height,
      overflow:[...document.querySelectorAll('button,header,h1,small,b')].filter(n=>n.scrollWidth>n.clientWidth+2).map(n=>n.textContent),
      link:document.querySelector('a').href.endsWith('lang='+l)};
   },lang);
   if(res.height>h||res.width>w||res.overflow.length||!res.link||res.ch<200) errors.push({lang,w,h,res});
 }
}
console.log('Layout passes finished');
await page.setViewportSize({width:390,height:844});
await page.evaluate(()=>BooplandI18n.setLanguage('zh-CN'));
await page.tap('#water');
await page.waitForTimeout(650);
console.log('time',await page.textContent('#time'));
await page.tap('#pause');const stamp=await page.textContent('#time');
await page.waitForTimeout(150);assert.equal(await page.textContent('#time'),stamp);
await page.reload();await page.waitForSelector('dialog[open]');
assert.equal(await page.textContent('#time'),stamp);
await page.click('#content .primary');
await page.click('#restart');assert.equal(await page.textContent('#time'),'0.00');
await page.click('#courses');await page.locator('.routes-grid button').nth(8).click();
await page.click('#tack');await page.waitForTimeout(700);
if(process.argv.includes('--images'))await page.screenshot({path:'test-upwind.png'});
await page.tap('#tack');await page.waitForTimeout(400);await page.click('#help');
await page.locator('#content button').last().click();await page.click('#restart');
await page.click('#cup');await page.locator('#content button').first().click();
await page.tap('#water');
await page.waitForSelector('dialog[open] .results',{timeout:30000});
if(process.argv.includes('--images'))await page.screenshot({path:'test-finish.png'});
console.log(await page.textContent('#content'));
await page.click('#content .primary');assert.ok((await page.textContent('#courses')).includes('02'));
await page.click('#courses');await page.locator('.routes-grid button').first().click();
assert.equal(await page.isEnabled('#ghost'),true);await page.click('#ghost');
await page.keyboard.press('ArrowUp');await page.keyboard.press('ArrowLeft');await page.waitForTimeout(200);
assert.ok(+await page.textContent('#time')>0);
assert.deepEqual(errors,[]);console.log('Input, save/restore, cup, first finish, ghost, keyboard: passed');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
