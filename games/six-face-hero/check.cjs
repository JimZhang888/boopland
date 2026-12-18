const {chromium}=require('playwright-core');
const {pathToFileURL}=require('node:url');
const {decide}=require('./test.cjs');
const S=require('./engine.js');
const assert=require('node:assert/strict');
const sizes=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const key='boopland.six-face-hero.v1';
const url=pathToFileURL(__dirname+'/index.html').href+'?lang=zh-CN';
const size=([width,height])=>({width,height});
const snap=process.argv.includes('--snap');
const err=[];
async function run(){
  const t0=Date.now();
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const page=await browser.newPage({viewport:size(sizes[2]),hasTouch:true});
    const click=async (doit,touch=false)=>{
      const b=page.locator('[data-do="'+doit+'"]').first();
      if(touch)await b.tap({timeout:1800});else await b.click({timeout:1800});
    };
    const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).s,key);
    const saved=async s=>{
      await page.evaluate(s=>sessionStorage.setItem('case',JSON.stringify({s})),s);
      await page.reload();
    };
    console.log(browser.version(),process.platform,process.version);
    page.on('pageerror',e=>err.push(e.message));
    page.on('console',e=>{if(e.type()==='error')err.push(e.text())});
    await page.addInitScript(k=>{const v=sessionStorage.getItem('case'); if(v){localStorage.setItem(k,v); sessionStorage.removeItem('case')}},key);
    await page.goto(url);
    assert.equal((await state()).stage,1);
    const shot=async name=>{if(snap)await page.screenshot({path:'tmp-'+name+'.png'})};
    await shot('first');
    await click('hold:0',true);await click('roll',true);
    const v=await state();
    assert(v.held[0]&&v.dice[0]===0&&v.used===1);
    await page.reload();assert.deepEqual(await state(),v);
    await click('rules');await shot('rules');await page.keyboard.press('Escape');
    await click('modes');await click('choice:1');await click('accept');
    assert.equal((await state()).mode,1);
    await page.keyboard.press('2');assert((await state()).held[1]);
    await click('modes');await click('choice:2');
    assert.equal((await state()).mode,2);
    await page.emulateMedia({reducedMotion:'reduce'});
    if(process.argv.includes('--quick')){console.log(err);return}
    const cases={};
    for(const id of [1,2]){
      const s=S.create(id);
      let done=false;
      while(!done){
        const [a,...params]=decide(s,0)||[];
        if(a)S[a](s,...params);else done=true;
        if(!cases[s.phase]||s.stage===7)cases[s.phase]=structuredClone(s);
      }
    }
    const issues={};
    for(const [phase,s] of Object.entries(cases)){
      await saved(s);
      for(const dims of sizes){
        await page.setViewportSize(size(dims));
        for(const lang of langs){
          const problems=await page.evaluate(l=>{
            BooplandI18n.setLanguage(l,false);
            const out=[];
            const test=(el,axis)=>el['scroll'+axis]-el['client'+axis];
            if(test(document.documentElement,'Width')>1||test(document.documentElement,'Height')>1)out.push('root');
            for(const el of document.querySelectorAll('main, header, .page,.tray, button,.panel,.name,.intents,.hint')){
              const excess=Math.max(test(el,'Width'),test(el,'Height'));
              if(excess>2)out.push((el.className||el.tagName)+':'+excess);
              if(el.getBoundingClientRect().bottom>innerHeight+1)out.push('bottom:'+el.className);
            }
            if(document.body.innerText.match(/six-face-hero\.|undefined|NaN/))out.push('text');
            return out;
          },lang);
          if(problems.length)issues[phase+':'+dims[0]+lang]=problems;
          if((lang==='zh-CN'&&[320,390,568,1280].includes(dims[0]))||(lang==='de'&&[320,568].includes(dims[0])))await shot(phase+dims[0]+lang);
        }
      }
    }
    console.log('overflow',JSON.stringify(issues).slice(0,4000));
    await page.setViewportSize(size([390,844]));
    await page.evaluate(()=>BooplandI18n.setLanguage('zh-CN'));
    for(const [id,style,mode] of [[2,0,0],[1,1,0],[1,0,0],[2,4,2]]){
      const s=S.create(id,mode),t=Date.now();
      await saved(s);
      let n=0;
      for(let step=0;step<1000;step++){
        const action=decide(s,style);
        if(!action)break;
        const [a,...args]=action;
        if(a==='next')await click('paths');
        if(a==='swap'){
          await click('slot:'+args[0]);await click('pocket:'+args[1]);await click('swap');
        }else await click(a==='reroll'?'roll':action.join(':'),step===0);
        if(['reroll','play','next'].includes(a))await page.waitForTimeout(105);
        S[a](s,...args); n++;
        const actual=await state();
        assert.deepEqual(actual,s,a+' desync '+n+' '+s.stage);
      }
      console.log(id,style,mode,s.phase,s.wins,s.turns,n,Date.now()-t);
      await click('book:3');await click('book:1');await click('filter:5');await click('book:2');await click('close');
      await click('retry');
      assert.deepEqual(await state(),S.create(id,mode));
    }
    assert((await page.locator('header a').getAttribute('href')).includes('lang=zh-CN'));
    console.log('errors',err,'ms',Date.now()-t0);assert(!err.length);assert.deepEqual(issues,{});
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
