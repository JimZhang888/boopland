// Optional development check. Provide Playwright via NODE_PATH and a local Chrome.
const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const http=require('node:http');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'../..');
const pagePath='games/paper-wardrobe/index.html';
const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
const sizes=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
const types={'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.html':'text/html','.woff2':'font/woff2','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost/');
  if(url.pathname==='/favicon.ico')return res.writeHead(204).end();
  const file=path.resolve(root,decodeURIComponent(url.pathname).slice('/preview/'.length));
  if(!url.pathname.startsWith('/preview/')||!file.startsWith(root+path.sep))return res.writeHead(404).end();
  fs.readFile(file,(err,data)=>{
    if(err)return res.writeHead(404).end();
    res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');
    res.end(data);
  });
});
const errors=[];
const capture=async(p,id)=>{
  if(!process.env.WARDROBE_SHOTS)return;
  await p.waitForTimeout(170);
  await p.screenshot({path:path.join(process.env.WARDROBE_SHOTS,id+'.png')});
};
async function check(browser){
  const home='http://127.0.0.1:'+server.address().port+'/preview/';
  const context=await browser.newContext({viewport:{width:1280,height:800},hasTouch:true,locale:'nl-NL',reducedMotion:'reduce'});
  context.on('page',tab=>{
    tab.on('pageerror',err=>errors.push(err.message));
    tab.on('response',res=>{if(res.status()>=400)errors.push(res.url());});
    tab.on('console',m=>{if(m.type()==='error')errors.push([m.location().url,m.text().slice(0,180)]);});
  });
  const p=await context.newPage();
  p.setDefaultTimeout(5000);
  const click=s=>p.locator(s).click();
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('boopland-paper-wardrobe-v1')));
  const lang=()=>p.evaluate(()=>document.documentElement.lang);
  await p.goto(pathToFileURL(path.join(root,pagePath)).href);
  assert.equal(await lang(),'en');
  // Decode each pair from file:// as well as checking that the wearing layer really
  // leaves the instep and waist open to the mannequin underneath.
  const fitting=await p.evaluate(async()=>{
    if(Object.keys(WardrobeSceneArt).join()!=='bookshop')throw Error('Unexpected startup scenes');
    await Promise.all([...new Set([...Object.values(WardrobeFiles),...Object.values(WardrobeCardFiles),...Object.values(WardrobeSceneFiles)])].map(loadWardrobeLayer));
    if(Object.keys(WardrobeSceneArt).length!==6)throw Error('Incomplete scene pack');
    const image=async uri=>{const im=new Image();im.src=uri;await im.decode();return im;};
    const failures=[],images=new Map();
    for(const item of PaperWardrobe.items.filter(i=>i.category!=='scene')){
      const [a,b]=await Promise.all([WardrobeSprites[item.id],WardrobeWear[item.id]].map(sprite=>image(sprite[2])));
      images.set(item.id,b);
      if(!a.naturalWidth||!b.naturalWidth)failures.push(item.id);
    }
    for(const uri of Object.values(WardrobeSceneArt))await image(uri);
    for(const [id,probes] of Object.entries({
      roseBlouse:[[80,4,false],[80,24,true],[25,77,true],[25,86,false],[80,114,true]],
      blueDress:[[96,5,false],[96,22,true],[96,257,true],[96,300,false]],
      sagePleats:[[104,1,false],[104,9,true],[104,180,true]],
      maryJanes:[[21,3,false],[21,11,true],[21,22,false],[21,37,true]],
      ankleBoots:[[21,1,false],[21,12,true],[59,12,true]],
      roundSpecs:[[68,47,false],[183,47,false],[126,36,true]],
      rubyHeart:[[70,8,false],[70,81,true]],
      goldCuff:[[46,3,false],[46,36,true]],
      petalWatch:[[44,66,true],[3,12,false]],
      beret:[[117,72,true],[117,158,false]],
      yogaTee:[[66,15,false],[66,30,true],[66,103,true],[30,106,false],[102,106,false]],
      runShorts:[[58,3,false],[58,10,true],[58,40,true],[58,84,false]],
      balletShoes:[[21,18,false],[61,18,false],[21,36,true],[61,36,true]],
      lilacYoga:[[50,3,false],[50,15,true],[50,101,false],[29,270,true]],
      graphiteYoga:[[50,3,false],[50,15,true],[50,101,false],[29,270,true]]
    })){
      const [w,h,uri]=WardrobeWear[id];
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d');
      ctx.drawImage(await image(uri),0,0,w,h);
      for(const [x,y,solid] of probes)if((ctx.getImageData(x,y,1,1).data[3]>125)!==solid)failures.push([id,x,y]);
    }
    // The exposed arms use the same projected coordinates as the short sleeves.
    const arm=await image(WardrobeBody.fitArm[2]);
    for(const [id,placement] of Object.entries(WardrobeModel.fit)){
      if(placement.sleeve!=='short')continue;
      const canvas=document.createElement('canvas');canvas.width=140;canvas.height=200;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      for(const key of ['fitArm',id]){
        const {x,y}=WardrobeModel.fit[key];
        const [w,h]=key===id?WardrobeWear[key]:WardrobeBody[key];
        ctx.drawImage(key===id?images.get(key):arm,x-145,y-140,w,h);
      }
      for(let y=209;y<=237;y++){
        const x=Math.round(207-(y-209)*.25);
        if(ctx.getImageData(x-145,y-140,1,1).data[3]<225)failures.push([id,'cuff',x,y]);
      }
    }
    // Compare openings and seams in doll coordinates, including each garment's origin.
    for(const item of PaperWardrobe.items.filter(i=>i.kind==='crop'||i.id==='trackZip')){
      const jacket=item.id==='trackZip';
      const canvas=document.createElement('canvas');canvas.width=200;canvas.height=200;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      const [w,h]=WardrobeWear[item.id];
      ctx.drawImage(images.get(item.id),100-w/2,WardrobeModel.topY(item)-130,w,h);
      const probes=jacket?
        [[0,142,false],[0,154,true],[16,149,true],[39,158,true],[36,257,true],
         [25,269,true],[0,279,false],[79,310,true],[79,322,false]]:
        [[0,159,false],[0,171,false],[0,181,true],[30,151,true],[39,160,false],
         [38,194,true],[29,219,true],[0,230,true],[0,234,true],[0,239,false],[0,246,false]];
      for(const [offset,y,solid] of probes)for(const sign of [-1,1]){
        const x=offset*sign;
        if((ctx.getImageData(100+x,y-130,1,1).data[3]>125)!==solid)failures.push([item.id,x,y]);
      }
      for(const bottom of PaperWardrobe.items.filter(i=>i.slot==='bottom')){
        const look={...PaperWardrobe.defaultOutfit,top:item.id,bottom:bottom.id};
        const svg=WardrobeArt.render(look);
        const upper=svg.indexOf('data-worn="'+item.id+'"'),lower=svg.indexOf('data-worn="'+bottom.id+'"');
        if(upper<0||lower<0||((upper>lower)!==jacket))failures.push([item.id,bottom.id,'order']);
      }
    }
    const canvas=document.createElement('canvas');
    canvas.width=180;canvas.height=132;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    // The first solid pixel at the crown should be black hair.
    const look={...PaperWardrobe.defaultOutfit,hair:'himeBlack',hairColor:1,prop:null};
    const svg=WardrobeArt.render(look,{stage:true});
    ctx.drawImage(await image('data:image/svg+xml,'+encodeURIComponent(svg)),-170,0,520,640);
    const crown=ctx.getImageData(90,0,1,70).data;
    const edge=crown.findIndex((v,i)=>i%4===3&&v>127);
    if(edge<0||crown[edge-3]>160)failures.push(['himeBlack','hair edge']);

    // Check the composed transforms, including the scaled head and mirrored hands.
    const sample=document.createElement('div');
    sample.style.cssText='position:fixed;visibility:hidden;width:520px;height:640px';
    document.body.append(sample);
    const dress=parts=>{
      sample.innerHTML=WardrobeArt.render({...PaperWardrobe.defaultOutfit,prop:null,bag:null,...parts},{stage:true});
    };
    const worn=id=>sample.querySelector(`[data-worn="${id}"] image`);
    // Compare in the master coordinates, independently of the photo's crop.
    const placement=el=>sample.firstElementChild.getScreenCTM().inverse().multiply(el.getScreenCTM());
    const point=(id,u,v)=>{
      const el=worn(id),box=el.getBBox();
      return new DOMPoint(box.x+u*box.width,box.y+v*box.height).matrixTransform(placement(el));
    };
    // Check the composed full-body view, including both sides of the waist seam.
    const anchor=(id,x,y,px,py)=>{
      const matrix=placement(sample.querySelector('[data-worn="'+id+'"]'));
      const pt=new DOMPoint(x,y).matrixTransform(matrix);
      if(Math.hypot(pt.x-px,pt.y-py)>.1)failures.push([id,'fit',pt.x,pt.y]);
    };
    dress({top:'cherryTee',bottom:'slimJeans',shoes:'rainBoots'});
    anchor('honeyBob',260,137,260,130.88);
    anchor('honeyBob',210,137,214.23,130.88);
    anchor('cherryTee',210,149,211,145.28);
    anchor('cherryTee',260,256,260,248);
    anchor('slimJeans',260,256,260,248);
    anchor('slimJeans',300,320,299.2,313.48);
    anchor('rainBoots',260,602,260,602);
    dress({top:null,bottom:null,dress:'blueDress'});
    anchor('blueDress',260,149,260,145.28);
    // Sample a strip under each knot or clasp so it cannot hang off the hair.
    for(const {id} of PaperWardrobe.items.filter(i=>i.slot==='hair')){
      for(const [hat,u,v] of [['roseBow',.5,.27],['leafClip',.4,.5],['starClip',.32,.33]]){
        dress({hair:id,hat});
        const hair=worn(id),box=hair.getBBox();
        const pin=point(hat,u,v).matrixTransform(placement(hair).inverse());
        ctx.clearRect(0,0,7,1);
        ctx.drawImage(images.get(id),3.5+box.x-pin.x,.5+box.y-pin.y,box.width,box.height);
        const strip=ctx.getImageData(0,0,7,1).data;
        if(strip.some((a,i)=>i%4===3&&a<180))failures.push([id,hat,'off hair']);
      }
    }
    // Full-length wrist centres after fitting the shoulders and raising the waist.
    for(const [id,x,y] of [['moonTee',177.5,306.6],['mintCrop',179.6,304.8],['oatKnit',198.6,319],
      ['trackZip',180,310.4],['woolCoat',185.8,321.9],['lilacCoat',182.9,328.6]]){
      for(const [watch,bracelet] of [['petalWatch','goldCuff'],['sportWatch','jadeBangle'],
        ['goldWatch','pearlBangle'],['leatherWatch','silkBand']]){
        dress({[PaperWardrobe.byId[id].slot]:id,watch,bracelet});
        const dial=point(watch,.5,.5),strap=point(watch,.5,.8),band=point(bracelet,.5,.5);
        if(Math.hypot(dial.x-(520-x),dial.y-y)>2||Math.abs(strap.x-dial.x)<=Math.abs(strap.y-dial.y))
          failures.push([id,watch,'strap']);
        if(Math.hypot(band.x-x,band.y-y)>2)failures.push([id,bracelet,'bracelet']);
      }
    }
    // Rasterize the actual placed pieces, including the waist correction,
    // at two pixels per unit. The central 50 units alone miss side notches.
    const draw=piece=>{
      const el=worn(piece.id),box=el.getBBox();
      ctx.save();
      ctx.setTransform(new DOMMatrix().translate(90,40).scale(2).translate(-260,-248).multiply(placement(el)));
      ctx.drawImage(images.get(piece.id),box.x,box.y,box.width,box.height);
      ctx.restore();
    };
    const bottoms=PaperWardrobe.items.filter(item=>item.slot==='bottom');
    // Short tops deliberately expose the midriff. Include the actual torso
    // in this check, without a background, shadow or bag hiding any holes.
    for(const top of PaperWardrobe.items.filter(item=>item.kind==='crop'||item.id==='coralCami')){
      for(const bottom of bottoms){
        const outfit={...PaperWardrobe.defaultOutfit,prop:null,bag:null,sticker:null,top:top.id,bottom:bottom.id};
        const fragment=WardrobeArt.render(outfit,{stage:true})
          .replace(/viewBox="[^"]+"/,'width="144" height="132" viewBox="224 191 72 66"')
          .replace(/<use href="#pw\d+-figure" [^>]+\/>/,'');
        ctx.clearRect(0,0,144,132);
        ctx.drawImage(await image('data:image/svg+xml,'+encodeURIComponent(fragment)),0,0);
        const strip=ctx.getImageData(18,0,108,132).data;
        const hole=strip.findIndex((v,i)=>i%4===3&&v<200);
        if(hole!==-1)failures.push([top.id,bottom.id,'torso',233+hole%432/8,191+Math.floor(hole/432)/2]);
      }
    }
    for(const top of PaperWardrobe.items.filter(item=>item.slot==='top'&&item.kind!=='crop')){
      for(const bottom of bottoms){
        ctx.clearRect(0,0,180,132);
        dress({top:top.id,bottom:bottom.id});
        if(top.id==='trackZip'){draw(bottom);draw(top);}
        else{draw(top);draw(bottom);}
        const waist=ctx.getImageData(0,26,180,30).data;
        for(const side of [-1,1]){
          let narrowest=90;
          for(let row=0;row<30;row++){
            let edge=0;
            while(edge<89&&waist[4*(row*180+90+side*edge)+3]>160)edge++;
            narrowest=Math.min(narrowest,edge);
          }
          if(narrowest<56)failures.push([top.id,bottom.id,'gap',side,narrowest]);
        }
        if(top.id==='yogaTee'&&bottom.id.endsWith('Yoga')){
          for(const side of [-1,1]){
            for(let y=31;y<50;y++){
              if(waist[4*((y-26)*180+90+side*60)+3]<220)failures.push([bottom.id,'inset',side,y]);
            }
          }
        }
      }
    }
    sample.remove();
    return failures;
  });
  assert.deepEqual(fitting,[]);
  await click('#inspire');
  const inspired=(await read()).outfit;
  assert.deepEqual([inspired.top,inspired.bottom,inspired.hair,inspired.background],['yogaTee','lilacYoga','inkBraid','meadow']);
  await p.waitForSelector('#stage:not([aria-busy]) [data-worn=lilacYoga]');
  await capture(p,'lilac');
  await click('[data-category=coat]');await click('[data-item=sandCoat]');
  await p.waitForSelector('#stage:not([aria-busy]) [data-worn=sandCoat]');
  // The open front of a coat is transparent. Hit the visible shirt beneath it.
  const chest=await p.locator('#stage > svg').evaluate(svg=>{
    const {x,y}=new DOMPoint(260,196).matrixTransform(svg.getScreenCTM());
    return {x,y};
  });
  await p.mouse.click(chest.x,chest.y);
  assert.equal(await p.locator('[data-category=top]').getAttribute('aria-pressed'),'true');
  await click('#undo');await click('#undo');
  // Exercise the new pieces through the closet, including switching hosiery
  // without changing shoes, and keep a wearable look across a file reload.
  for(const [category,items] of Object.entries({
    hair:['pixieBlack','himeBlack','twinBlack'],
    top:['sunTee','pocketTee','catTee','marinerTee','moonTee','cherryTee'],
    bottom:['cuffJeans','slimJeans','flareJeans','cargoJeans','denimShorts'],
    feet:['maryJanes','nudeSheer','blackSheer','whiteSheer']
  })){
    await click('[data-category='+category+']');
    for(const id of items){
      await click('[data-item='+id+']');
      assert.equal(await p.locator('#stage [data-worn='+id+']').count(),1,id);
    }
    await capture(p,'casual-'+category);
  }
  const casual=(await read()).outfit;
  assert.equal(casual.shoes,'maryJanes');
  await click('[data-item=whiteSheer]');assert.equal((await read()).outfit.socks,null);
  await click('#undo');assert.deepEqual((await read()).outfit,casual);
  await click('#submit');
  await p.reload();
  assert.deepEqual((await read()).album[0].outfit,casual);
  assert.deepEqual((await read()).outfit,casual);
  await click('#export');await p.waitForSelector('.export-link');
  await capture(p,'casual-export');
  await click('#close-dialog');
  await click('#reset');
  await click('[data-item=roseBlouse]');
  await click('#submit');
  await p.reload();
  assert.equal(await p.textContent('#album-count'),'2');
  await click('a.back');
  assert.ok(p.url().includes('games.html?lang=en'));
  await p.goto(home+'index.html');
  assert.equal(await lang(),'en');
  const link='a.game-card[href*="paper-wardrobe/"]';
  const player=p.frameLocator('.game-player iframe:not([aria-hidden])');
  for(const language of langs){
    await click('#language-toggle');
    await click('[data-lang="'+language+'"]');
    await p.reload();
    assert.equal(await lang(),language);
    await click('#enter-link');
    await p.waitForURL(url=>url.pathname.endsWith('/games.html')&&url.searchParams.get('lang')===language);
    assert.equal(await lang(),language);
    const title=await p.evaluate(()=>{
      const game=GAME_LIST.find(g=>g.path.includes('paper-wardrobe/'));
      return game.locales[document.documentElement.lang]?.title||game.title;
    });
    await p.fill('#search',title);
    await click(link);
    await p.waitForURL('**/paper-wardrobe/index.html?lang=*');
    assert.equal(await player.locator('html').getAttribute('lang'),language);
    await player.locator('a.back').click();
    await p.waitForURL(url=>url.pathname.endsWith('/games.html')&&url.searchParams.get('lang')===language);
    assert.equal(await lang(),language);
    await p.goto(home+'index.html');
  }
  for(const width of [1280,390]){
    await p.setViewportSize({width,height:width===390?844:800});
    for(let n=1;n<16;n++){
      await p.goto(home+'games.html?lang=zh-CN&page='+n);
      if(await p.locator(link).isVisible())break;
    }
    await p.locator(link).evaluate(el=>el.scrollIntoView({block:'center'}));
    await capture(p,'lobby-'+width);
  }
  await click(link);
  await p.waitForURL('**/paper-wardrobe/index.html?lang=*');
  await player.locator('[data-item=roseBlouse]').tap();
  await p.reload(); // A refresh opens the standalone game at the same URL.
  await p.tap('[data-category=dress]');
  await p.tap('[data-item=teaDress]');
  assert.equal((await read()).outfit.top,null);
  await p.tap('#undo');assert.equal((await read()).outfit.top,'roseBlouse');
  await p.tap('#redo');assert.equal((await read()).outfit.dress,'teaDress');
  await p.tap('#following');
  await p.tap('[data-skin="2"]');
  await click('#submit');
  const saved=await read();
  assert.equal(saved.album.length,1);
  await click('#submit');assert.equal((await read()).album.length,1);
  await click('#reset');
  await click('#album');
  await capture(p,'album');
  await click('[data-restore]');
  assert.deepEqual((await read()).outfit,saved.outfit);
  await p.reload();
  assert.deepEqual((await read()).outfit,saved.outfit);
  const other=await context.newPage();
  await other.goto(home+'index.html');
  await other.evaluate(()=>BooplandI18n.setLanguage('de'));
  await p.waitForFunction(()=>document.documentElement.lang==='de');
  assert.deepEqual(await read(),saved);
  await other.close();
  await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN'));
  await click('#reset');await click('[data-skin="0"]');
  await click('[data-mode=challenge]');await capture(p,'tasks');
  await click('[data-task=rain]');
  await click('#criteria');assert.deepEqual((await read()).unlocked,[]);
  await click('[data-close]');await click('#submit');await capture(p,'result');
  assert.equal((await read()).scores.rain,100);
  await click('[data-try=rainCape]');assert.equal((await read()).outfit.coat,'rainCape');
  await click('[data-mode=order]');await p.keyboard.press('Escape');
  assert.equal((await read()).mode,'challenge');
  await click('[data-mode=order]');await click('[data-task=cyclist]');
  await click('#submit');assert.ok((await read()).scores.cyclist<75);
  await click('[data-close]');await click('#inspire');await click('#submit');
  assert.equal((await read()).scores.cyclist,100);
  await click('[data-next]');assert.equal((await read()).task,'curator');
  await click('[data-mode=free]');
  await click('[data-category=dress]');await click('[data-item=starDress]');
  await click('[data-task=concert]');assert.equal((await read()).task,'concert');
  await click('[data-mode=free]');await click('#reset');
  await click('#help');await capture(p,'help');await p.keyboard.press('Escape');
  await click('#zoom');await capture(p,'zoom');await click('#close-dialog');
  for(const [category,items] of Object.entries({
    hair:['straightLob'],top:['mintCrop'],bottom:['graphiteYoga'],feet:['canvasShoes','creamSocks'],
    accessory:['clearUmbrella','bookBag','moonChain','jadeBangle','sportWatch']
  })){
    await click('[data-category='+category+']');
    for(const id of items)await click('[data-item='+id+']');
  }
  await click('#beauty');
  await click('[data-palette=hairColor][data-shade="5"]');
  await click('[data-palette=lipColor][data-shade="3"]');
  await capture(p,'beauty');
  await click('#close-dialog');
  await click('#undo');assert.equal((await read()).outfit.lipColor,0);
  await click('#redo');
  const styled=(await read()).outfit;
  assert.equal(styled.hairColor,5);assert.equal(styled.lipColor,3);
  assert.equal(styled.top,'mintCrop');assert.equal(styled.bottom,'graphiteYoga');
  assert.equal(styled.bracelet,'jadeBangle');assert.equal(styled.watch,'sportWatch');assert.equal(styled.neck,'moonChain');
  await click('#submit');await click('#inspire');
  assert.equal((await read()).outfit.hairColor,5);assert.equal((await read()).outfit.lipColor,3);
  await click('#album');await p.locator('[data-restore]').first().click();
  await p.reload();assert.deepEqual((await read()).outfit,styled);
  await capture(p,'sports');
  await click('#export');await p.waitForSelector('.export-link');
  const [download]=await Promise.all([p.waitForEvent('download'),click('.export-link')]);
  const png=fs.readFileSync(await download.path());
  assert.equal(png.readUInt32BE(16),1040);assert.equal(png.readUInt32BE(20),1440);
  if(process.env.WARDROBE_SHOTS)await download.saveAs(path.join(process.env.WARDROBE_SHOTS,'postcard.png'));
  await click('#close-dialog');
  await click('#reset');
  await p.setViewportSize({width:1280,height:800});
  await click('[data-category=top]');
  await p.dragAndDrop('[data-item=roseBlouse]','#stage');
  assert.equal((await read()).outfit.top,'roseBlouse');
  await p.locator('[data-worn=sagePleats]').click();
  assert.equal(await p.getAttribute('[data-category=bottom]','aria-pressed'),'true');
  await click('#reset');
  await click('[data-category=top]');
  for(const [width,height] of sizes){
    await p.setViewportSize({width,height});
    await capture(p,'studio-'+width);
    for(const mode of ['order','free']){
      await click('[data-mode='+mode+']');
      if(mode==='order')await click('[data-task=cyclist]');
      for(const language of langs){
        const issues=await p.evaluate(language=>{
          BooplandI18n.setLanguage(language);
          const problems=[];
          if(document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight)problems.push('page');
          for(const el of document.querySelectorAll('main button:not(.item-card),main a,.studio,.wardrobe-paper,#closet-scroll,#stage')){
            if(!el.offsetWidth)continue;
            const r=el.getBoundingClientRect();
            if(r.bottom>innerHeight+1||r.top<0||r.left<0||r.right>innerWidth+1||el.scrollWidth>el.clientWidth+2)problems.push(el.id||el.className);
          }
          if(document.getElementById('closet-scroll').clientHeight<70)problems.push('closet');
          if(document.getElementById('stage').clientHeight<115)problems.push('stage');
          return problems;
        },language);
        assert.deepEqual(issues,[],[width,height,mode,language,issues].join(' '));
      }
      await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN'));
    }
    await click('#reset');
  }
  await p.setViewportSize({width:390,height:844});
  await click('[data-category=scene]');
  for(const id of ['littleCat','postage','sparkles','pressedFlowers']){
    await click('[data-item='+id+']');
    const covered=await p.evaluate(id=>{
      const r=document.querySelector('#stage [data-worn="'+id+'"]').getBoundingClientRect();
      const b=document.getElementById('inspire').getBoundingClientRect();
      return r.right>b.left&&r.left<b.right&&r.top<b.bottom&&r.bottom>b.top;
    },id);
    if(id!=='sparkles')assert.equal(covered,false,id);
    await capture(p,id);
  }
  await p.evaluate(()=>{
    const E=PaperWardrobe,state=E.freshState();
    for(const top of E.unlocked(state).filter(x=>x.slot==='top')){
      for(const bottom of E.unlocked(state).filter(x=>x.slot==='bottom')){
        state.outfit={...state.outfit,top:top.id,bottom:bottom.id};
        if(state.album.length<24)E.saveLook(state);
      }
    }
    localStorage.setItem('boopland-paper-wardrobe-v1',JSON.stringify(state));
  });
  await p.reload();
  await click('#submit');
  assert.equal(await p.locator('[data-replace]').count(),24);
  p.once('dialog',d=>d.accept());
  await click('[data-replace="3"]');
  const full=await read();
  assert.equal(full.album.length,24);
  assert.deepEqual(full.album[0].outfit,full.outfit);
  await click('#album');
  p.once('dialog',d=>d.accept());
  await click('[data-delete="0"]');
  assert.equal((await read()).album.length,23);
  await click('#close-dialog');
  await checkSeries(p,home,click,read);
  await context.close();
  assert.deepEqual(errors,[]);
  console.log('PASS: file, HTTP subdirectory, lobby round trips, 14 languages × 9 viewports, sync, touch, drag, history, album, challenge, rewards, PNG');
}
async function checkSeries(p,home,click,read){
  // Start a separate, empty wardrobe after the album capacity exercise.
  await p.evaluate(()=>localStorage.removeItem('boopland-paper-wardrobe-v1'));
  await p.goto(home+pagePath+'?lang=zh-CN');
  const choose=async(category,id)=>{
    await click('[data-category='+category+']');
    await click('[data-item='+id+']');
  };
  const layout=async()=>{
    const issues=await p.evaluate(()=>{
      const bad=[];
      for(const el of document.querySelectorAll('html,dialog[open],dialog[open] #dialog-content,dialog[open] button,#criteria,#choose,.brief,#album,#help,#categories')){
        if(!el.offsetWidth)continue;
        const r=el.getBoundingClientRect();
        if(el.scrollWidth>el.clientWidth+2||r.left<0||r.right>innerWidth+1)bad.push(el.id||el.tagName);
      }
      if(document.documentElement.scrollHeight>innerHeight)bad.push('page height');
      if(document.body.innerText.match(/wardrobe\.|undefined|\{name\}/))bad.push('missing translation');
      return bad;
    });
    assert.deepEqual(issues,[],[await p.evaluate(()=>document.documentElement.lang),p.viewportSize().width,issues].join(' '));
  };
  await p.setViewportSize({width:568,height:320});
  await p.tap('#submit');
  await p.tap('#album');await capture(p,'short-album');
  assert.equal(await p.locator('[data-restore]').count(),1);
  await p.tap('[data-restore]');
  await p.tap('#help');await p.tap('#close-dialog');
  await p.setViewportSize({width:320,height:568});
  for(const language of ['fr','de','pt-BR']){
    await p.evaluate(lang=>BooplandI18n.setLanguage(lang),language);
    await p.tap('#help');await p.tap('#close-dialog');
    await p.tap('[data-category=scene]');await p.tap('[data-item=night]');
    await layout();
    if(language==='de')await capture(p,'de-small');
  }
  await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN'));
  await p.setViewportSize({width:390,height:844});
  await click('[data-mode=challenge]');await click('[data-series]');
  await capture(p,'daily');
  const ids=await p.locator('[data-round]').evaluateAll(nodes=>nodes.map(n=>n.dataset.round));
  assert.equal(ids.length,3);
  for(const [i,id] of ids.entries()){
    await p.tap('[data-round='+id+']');
    const initial=await read();
    assert.equal(initial.mode,'series');
    if(i===0){
      await choose('dress','teaDress');
      await click('#submit');await click('[data-suggest]');
      assert.equal((await read()).outfit.top,initial.outfit.top);
      await click('#undo');assert.equal((await read()).outfit.dress,'teaDress');
      await click('#redo');
    }else{
      assert.ok(await p.locator('.used:visible').count()>=1);
      await click('#submit');
      assert.equal(Object.keys((await read()).series.looks).length,i);
      await click('[data-bottom]');
    }
    const pieces={
      rain:[['bottom','roseSkirt']],
      gallery:[['bottom','denimCulottes'],['feet','canvasShoes']],
      seaside:[['bottom','creamShorts'],['feet','sandals']],
      picnic:[['bottom','sagePleats'],['feet','sandals'],['accessory','softScarf']],
      concert:[['bottom','cocoaTrousers'],['feet','ankleBoots'],['coat','woolCoat'],['feet','darkTights']],
      stars:[['bottom','cocoaTrousers'],['coat','woolCoat'],['feet','darkTights']]
    }[id];
    for(const pair of pieces)await choose(...pair);
    if(i===1)await capture(p,'daily-edit');
    await click('#submit');
    const s=await read();
    assert.deepEqual(s.series.looks[id],s.outfit);
    assert.deepEqual(s.scores,{});assert.deepEqual(s.unlocked,[]);assert.equal(s.album.length,1);
    await p.reload();assert.deepEqual(await read(),s);
    await click('#choose');
  }
  assert.match(await p.textContent('.series-total'),/300 \/ 300/);
  await capture(p,'daily-finished');
  await click('[data-round='+ids[0]+']');
  await choose('dress','teaDress');
  for(const [width,height] of [[320,568],[568,320],[390,844]]){
    await p.setViewportSize({width,height});
    for(const language of langs){
      await p.evaluate(lang=>BooplandI18n.setLanguage(lang),language);
      await layout();await click('#criteria');await layout();await click('#close-dialog');
      await click('#choose');await layout();await click('#close-dialog');
    }
  }
  await p.evaluate(()=>BooplandI18n.setLanguage('zh-CN'));
  await click('[data-mode=free]');await click('#reset');
  await click('[data-mode=order]');await click('[data-task=cyclist]');
  await click('#criteria');await capture(p,'advice');
  await click('[data-suggest=clearUmbrella]');
  assert.equal((await read()).outfit.prop,null);
  await click('#criteria');await click('[data-suggest=sageCardigan]');
  await click('#criteria');await click('[data-suggest=cocoaTrousers]');
  await click('#submit');assert.equal((await read()).scores.cyclist,100);
  console.log('PASS: short landscape album and help, narrow translated controls, daily trio, refresh, duplicate rejection, tips, '+p.context().browser().version());
}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome'});
    await studioAndTrips(browser);
    if(!process.argv.includes('--studio'))await check(browser);
  }
  finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e,errors);process.exitCode=1;});

async function studioAndTrips(browser){
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,locale:'zh-CN',reducedMotion:'reduce'});
  const faults=[];
  p.on('pageerror',err=>faults.push(err.message));
  p.on('response',res=>{if(res.status()>=400)faults.push(res.url());});
  p.setDefaultTimeout(5000);
  const tap=selector=>p.locator(selector).tap();
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('boopland-paper-wardrobe-v1')));
  const trips=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('boopland-paper-wardrobe-v1-trip')));
  const screen=async(width,height)=>p.setViewportSize({width,height});
  const openTrips=async()=>{await tap('[data-mode=challenge]');await tap('[data-trip]');};
  const route=i=>p.selectOption('#itinerary',String(i));
  const step=i=>tap(`[data-stop="${i}"]`);
  const piece=id=>tap(`[data-pack="${id}"]`);
  const waitArt=()=>p.waitForFunction(()=>!document.querySelector('image[data-layer],image[data-sprite],#stage[aria-busy]'));
  async function checkDialog(){
    for(const [width,height] of [[320,568],[568,320],[390,844],[1280,720]]){
      await screen(width,height);
      const problems=await p.evaluate(languages=>{
        const failures=[];
        for(const lang of languages){
          BooplandI18n.setLanguage(lang);
          const dialog=document.getElementById('dialog'),area=document.getElementById('dialog-content');
          if(!dialog.open||area.scrollWidth>area.clientWidth+1||area.clientHeight<140||
             /undefined|wardrobe\.|paper-wardrobePlus\.|\{\w+\}/.test(area.innerText))failures.push(lang);
          for(const button of dialog.querySelectorAll('button')){
            if(button.scrollWidth>button.clientWidth+2)failures.push(lang+' '+button.outerHTML.slice(0,90));
          }
        }
        BooplandI18n.setLanguage('zh-CN');
        return failures;
      },langs);
      assert.deepEqual(problems,[],width+'×'+height+' '+problems.join(' '));
    }
  }
  await p.goto('http://127.0.0.1:'+server.address().port+'/preview/'+pagePath+'?lang=zh-CN');
  await tap('[data-category=hair]');await tap('[data-item=chestnutWaves]');
  await waitArt();
  assert.equal(await p.getAttribute('#closeup','aria-pressed'),'true');
  await tap('#beauty');
  await tap('[data-hair="1"]');await tap('[data-hair="-1"]');
  for(const [key,value] of Object.entries({earring:2,eyeColor:3,lipColor:2,expression:2})){
    await tap(`[data-palette="${key}"][data-shade="${value}"]`);
    assert.equal((await read()).outfit[key],value);
  }
  await waitArt();await capture(p,'mirror-phone');
  await checkDialog();await waitArt();await capture(p,'mirror-desktop');
  await tap('#close-dialog');await capture(p,'studio-closeup');
  await tap('#export');await p.waitForSelector('.export-link');
  const [portrait]=await Promise.all([p.waitForEvent('download'),tap('.export-link')]);
  const square=fs.readFileSync(await portrait.path());
  assert.equal(square.readUInt32BE(16),1024);assert.equal(square.readUInt32BE(20),1024);
  if(process.env.WARDROBE_SHOTS)await portrait.saveAs(path.join(process.env.WARDROBE_SHOTS,'portrait.png'));
  await tap('[data-format]');
  await p.waitForFunction(()=>document.querySelector('.export-preview')?.naturalHeight===1440);
  await tap('#close-dialog');
  await tap('#undo');assert.equal((await read()).outfit.expression,0);
  await tap('#redo');await tap('#submit');const look=(await read()).outfit;
  await tap('#reset');await tap('#album');await tap('[data-restore]');await p.reload();await waitArt();
  assert.deepEqual((await read()).outfit,look);
  await tap('#inspire');assert.equal((await read()).outfit.earring,2);
  await tap('#undo');await tap('#closeup');await tap('[data-category=bottom]');
  assert.equal(await p.getAttribute('#closeup','aria-pressed'),'false');
  await screen(390,844);
  await openTrips();await tap('[data-depart]');
  await piece('sandCoat');await step(1);await piece('ankleBoots');await piece('sandCoat');
  await step(2);await piece('ankleBoots');await piece('woolCoat');
  assert.equal((await trips()).pages[0].best,300);
  await tap('.trip-goal summary');await waitArt();await capture(p,'award');
  await piece('teaDress');assert.equal(await p.locator('.trip-goal.gold').count(),0);
  await tap('[data-trip-undo]');assert.equal(await p.locator('.trip-goal.gold').count(),1);
  await checkDialog();await waitArt();await capture(p,'award-desktop');
  await route(1);await tap('[data-depart]');
  await piece('pinafore');await piece('maryJanes');await piece('creamSocks');
  await step(1);await piece('pinafore');
  await step(2);await piece('pinafore');await piece('creamSocks');await piece('woolCoat');
  await route(2);await piece('checkSkirt');await tap('[data-fill]');
  await checkDialog();await tap('[data-pack-category=coat]');await waitArt();await capture(p,'packing');
  await tap('[data-add=woolCoat]');await tap('[data-depart]');
  await piece('woolCoat');await step(2);await piece('violetGown');await piece('woolCoat');
  await route(3);await tap('[data-depart]');
  await piece('canvasShoes');await piece('cocoaTrousers');await step(1);await piece('denimCulottes');
  await piece('canvasShoes');await step(2);await piece('cocoaTrousers');
  await screen(568,320);await waitArt();await capture(p,'trip-landscape');
  const pages=(await trips()).pages;
  assert.deepEqual(pages.map(page=>page.best),[300,300,300,300]);
  await p.reload();await openTrips();
  assert.deepEqual((await trips()).pages,pages);
  assert.equal(await p.inputValue('#itinerary'),'3');
  assert.equal(await p.getAttribute('[data-stop="2"]','aria-pressed'),'true');
  assert.equal(await p.locator('#itinerary option').evaluateAll(list=>list.filter(el=>el.textContent.includes('★')).length),4);
  await screen(1280,800);await route(0);await piece('teaDress');
  await tap('[data-best-trip]');await p.waitForSelector('.trip-print');
  assert.match(await p.textContent('#dialog-title'),/300\/300/);
  await capture(p,'best-trip');
  const [download]=await Promise.all([p.waitForEvent('download'),tap('.export-link')]);
  const png=fs.readFileSync(await download.path());
  assert.equal(png.readUInt32BE(16),2340);assert.equal(png.readUInt32BE(20),1080);
  if(process.env.WARDROBE_SHOTS)await download.saveAs(path.join(process.env.WARDROBE_SHOTS,'trip.png'));
  await tap('[data-trip]');await tap('[data-print-trip]');await p.waitForSelector('.trip-print');
  assert.doesNotMatch(await p.textContent('#dialog-title'),/300\/300/);
  await tap('[data-trip]');p.once('dialog',d=>d.accept());await tap('[data-repack]');
  const reset=(await trips()).pages[0];
  assert.equal(reset.started,false);assert.deepEqual(reset.record,pages[0].record);
  assert.deepEqual((await read()).outfit,look);
  assert.deepEqual(faults,[]);await p.close();
  console.log('PASS: beauty, album, all 4 medals via touch, repack, restore, best and current trip prints, translated dialogs.');
}
