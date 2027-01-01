/* Pure wardrobe rules and original catalogue. No network or build step. */
(() => {
  'use strict';
  const items = [];
  function add(id, category, slot, kind, fill, color, tags, warmth = 0, extra = {}) {
    items.push({ id, category, slot, kind, fill, color, tags: tags.split(' '), warmth, ...extra });
  }
  add('honeyBob','hair','hair','bob','#82604d','brown','gentle retro');
  add('inkBraid','hair','hair','braid','#49423c','black','natural cozy');
  add('chestnutWaves','hair','hair','waves','#765344','brown','romantic elegant');
  add('cloudBun','hair','hair','bun','#54463e','brown','minimal elegant');
  add('shortAsh','hair','hair','pixie','#777266','brown','fresh artistic');
  add('rosePony','hair','hair','pony','#9a766b','rose','fresh romantic');
  add('ribbonBraid','hair','hair','ribbonBraid','#675142','brown','romantic retro');
  add('oatKnit','top','top','cable','#e8dcc0','cream','cozy gentle',3);
  add('sageCardigan','top','top','cardigan','#a7b69a','green','retro natural',2);
  add('sailorShirt','top','top','sailor','#e9e9df','blue','fresh minimal',1);
  add('roseBlouse','top','top','blouse','#d8b6ac','rose','romantic elegant',1);
  add('blueStripe','top','top','stripe','#a6bac0','blue','minimal fresh',1);
  add('linenShirt','top','top','shirt','#e5dfc9','cream','natural artistic',1);
  add('cocoaVest','top','top','vest','#ac8871','brown','retro cozy',2);
  add('lilacKnit','top','top','cable','#bbb0c5','purple','gentle romantic',3);
  add('fernBlouse','top','top','embroidered','#7e987e','green','natural elegant',1);
  add('sagePleats','bottom','bottom','pleats','#acb79b','green','gentle natural',1,{mobility:1});
  add('denimCulottes','bottom','bottom','culottes','#8da5ae','blue','fresh minimal',1,{mobility:2});
  add('cocoaTrousers','bottom','bottom','trousers','#ad9480','brown','retro minimal',2,{mobility:2});
  add('creamShorts','bottom','bottom','shorts','#dfd6bd','cream','natural fresh',0,{mobility:2});
  add('roseSkirt','bottom','bottom','scallop','#cba59d','rose','romantic gentle',1,{mobility:1});
  add('inkSkirt','bottom','bottom','midi','#656c73','blue','elegant minimal',1,{mobility:1});
  add('checkSkirt','bottom','bottom','check','#b6a28b','brown','retro cozy',2,{mobility:1});
  add('gardenSkirt','bottom','bottom','floralSkirt','#d5dac3','green','natural romantic',1,{mobility:1});
  add('pinafore','dress','dress','pinafore','#a7b39c','green','natural retro',2,{mobility:1});
  add('teaDress','dress','dress','tea','#d8b9aa','rose','romantic elegant',1,{mobility:1});
  add('blueDress','dress','dress','shirtDress','#a4b7c0','blue','minimal fresh',1,{mobility:2});
  add('nightDress','dress','dress','velvet','#606575','blue','elegant romantic',2,{mobility:0});
  add('linenDress','dress','dress','linenDress','#e7dfc7','cream','natural gentle',1,{mobility:1});
  add('starDress','dress','dress','stars','#a5a4bf','purple','elegant artistic',2,{mobility:0});
  add('petalDress','dress','dress','petal','#c2a4a6','rose','romantic gentle',1,{mobility:1});
  add('sandCoat','coat','coat','trench','#cfbea0','cream','retro minimal',2,{rain:1});
  add('forestJacket','coat','coat','jacket','#9caa8b','green','natural fresh',2,{rain:1});
  add('woolCoat','coat','coat','wool','#ae9185','brown','cozy elegant',4);
  add('blueBolero','coat','coat','bolero','#8b9faa','blue','elegant gentle',2);
  add('rainCape','coat','coat','cape','#c7ccaa','green','natural gentle',2,{rain:1});
  add('lilacCoat','coat','coat','wool','#b8a8bc','purple','elegant romantic',4);
  add('rainBoots','feet','shoes','boots','#a89591','brown','retro gentle',0,{rain:1,comfort:2,formal:1});
  add('canvasShoes','feet','shoes','sneakers','#e5dfcb','cream','fresh minimal',0,{comfort:2});
  add('maryJanes','feet','shoes','mary','#796358','brown','retro romantic',0,{comfort:2,formal:1});
  add('ankleBoots','feet','shoes','ankle','#6c6460','brown','elegant minimal',0,{rain:1,comfort:2,formal:1});
  add('sandals','feet','shoes','sandals','#c4ac8a','cream','natural fresh',0,{comfort:2});
  add('balletShoes','feet','shoes','ballet','#c9aaa6','rose','romantic elegant',0,{comfort:1,formal:1});
  add('forestBoots','feet','shoes','boots','#7f967e','green','natural retro',0,{rain:1,comfort:2,formal:1});
  add('creamSocks','feet','socks','socks','#ede4ce','cream','cozy gentle',1);
  add('laceSocks','feet','socks','laceSocks','#f0e6da','cream','romantic retro',1);
  add('darkTights','feet','socks','tights','#77727a','blue','elegant cozy',2);
  add('beret','accessory','hat','beret','#a08773','brown','retro artistic');
  add('strawHat','accessory','hat','straw','#dac8a4','cream','natural fresh');
  add('roseBow','accessory','hat','bow','#c5a09c','rose','romantic gentle');
  add('leafClip','accessory','hat','leafClip','#8ca286','green','natural minimal');
  add('starClip','accessory','hat','starClip','#c5b77f','cream','elegant artistic');
  add('softScarf','accessory','neck','scarf','#b99f90','brown','cozy retro',1);
  add('pearlCollar','accessory','neck','pearl','#efe8d7','cream','elegant romantic');
  add('ribbonScarf','accessory','neck','ribbon','#a1ad97','green','retro gentle');
  add('bookBag','accessory','bag','satchel','#b09377','brown','retro gentle');
  add('canvasTote','accessory','bag','tote','#e6dfc6','cream','natural minimal');
  add('bluePurse','accessory','bag','purse','#92a9b3','blue','elegant romantic');
  add('leafSatchel','accessory','bag','satchel','#8ca184','green','retro natural');
  add('clearUmbrella','accessory','prop','umbrella','#d6e3df','cream','gentle fresh',0,{rain:1});
  add('smallBook','accessory','prop','book','#a29682','brown','artistic cozy');
  add('daisies','accessory','prop','bouquet','#e9e0ba','cream','natural romantic');
  add('moonUmbrella','accessory','prop','umbrella','#aebbc9','blue','elegant artistic',0,{rain:1});
  for (const [id,fill] of [['bookshop','#e4e9dc'],['meadow','#e4e8d1'],['concert','#d8dce6'],['gallery','#eee5d9'],['seaside','#e1ebe5'],['night','#d6dce2']]) add(id,'scene','background','background',fill,'','');
  for (const [id,fill] of [['pressedFlowers','#b8c6a2'],['postage','#a1b6b2'],['littleCat','#bfaa8e'],['sparkles','#c9b989']]) add(id,'scene','sticker',id,fill,'','');
  add('straightLob','hair','hair','hair','#99664b','brown','gentle fresh');
  add('collarWaves','hair','hair','hair','#99664b','brown','romantic natural');
  add('pearlLob','hair','hair','hair','#99664b','brown','elegant minimal');
  add('sportPony','hair','hair','hair','#99664b','brown','fresh minimal');
  add('doubleBun','hair','hair','hair','#99664b','brown','fresh artistic');
  add('braidedUpdo','hair','hair','hair','#99664b','brown','elegant romantic');
  add('laceCami','top','top','cami','#f6e2bd','cream','gentle romantic');
  add('coralCami','top','top','cami','#d48477','rose','romantic elegant');
  add('daisyTank','top','top','cami','#92a787','green','natural fresh');
  add('courtPolo','top','top','top','#7887aa','blue','fresh retro');
  add('yogaTee','top','top','top','#b896c3','purple','gentle minimal');
  add('trackZip','top','top','top','#d48477','rose','fresh retro',1);
  add('sailorSwim','dress','dress','swim','#7887aa','blue','retro fresh',0,{mobility:2});
  add('dotSwim','dress','dress','swim','#d48477','rose','romantic fresh',0,{mobility:2});
  add('surfSuit','dress','dress','swim','#7887aa','blue','minimal fresh',0,{mobility:2});
  add('denimMini','bottom','bottom','bottom','#7887aa','blue','retro natural',1,{mobility:1});
  add('tierMini','bottom','bottom','bottom','#f6e2bd','cream','gentle romantic',0,{mobility:1});
  add('roseMini','bottom','bottom','bottom','#d48477','rose','retro gentle',1,{mobility:1});
  add('graphiteYoga','bottom','bottom','pants','#393742','black','minimal natural',1,{mobility:2});
  add('lilacYoga','bottom','bottom','pants','#b896c3','purple','gentle fresh',1,{mobility:2});
  add('trackPants','bottom','bottom','pants','#7887aa','blue','fresh cozy',2,{mobility:2});
  add('courtSkirt','bottom','bottom','bottom','#f6e2bd','cream','fresh minimal',0,{mobility:2});
  add('runShorts','bottom','bottom','bottom','#7887aa','blue','minimal fresh',0,{mobility:2});
  add('latteMini','bottom','bottom','bottom','#99664b','brown','retro cozy',1,{mobility:1});
  add('rubyGown','dress','dress','gown','#d48477','rose','elegant romantic');
  add('ivyGown','dress','dress','gown','#92a787','green','elegant natural');
  add('champagneGown','dress','dress','gown','#f6e2bd','cream','romantic elegant');
  add('iceGown','dress','dress','gown','#7887aa','blue','artistic elegant');
  add('violetGown','dress','dress','gown','#b896c3','purple','romantic elegant');
  add('noirGown','dress','dress','gown','#393742','black','elegant retro');
  add('rubyHeart','accessory','neck','neck','#d48477','rose','romantic retro');
  add('jadeDrop','accessory','neck','neck','#92a787','green','natural elegant');
  add('moonChain','accessory','neck','neck','#7887aa','blue','artistic elegant');
  add('daisyChain','accessory','neck','neck','#f6e2bd','cream','natural gentle');
  add('pearlBangle','accessory','bracelet','bracelet','#f6e2bd','cream','elegant gentle');
  add('goldCuff','accessory','bracelet','bracelet','#99664b','brown','retro elegant');
  add('jadeBangle','accessory','bracelet','bracelet','#92a787','green','gentle natural');
  add('silkBand','accessory','bracelet','bracelet','#d48477','rose','romantic gentle');
  add('leatherWatch','accessory','watch','watch','#99664b','brown','retro minimal');
  add('petalWatch','accessory','watch','watch','#d48477','rose','natural romantic');
  add('sportWatch','accessory','watch','watch','#7887aa','blue','fresh minimal');
  add('goldWatch','accessory','watch','watch','#92a787','green','elegant retro');
  add('crystalCrown','accessory','hat','hat','#7887aa','blue','elegant romantic');
  add('daisyCrown','accessory','hat','hat','#f6e2bd','cream','natural gentle');
  add('roundSpecs','accessory','glasses','glasses','#99664b','brown','artistic retro');
  add('sunSpecs','accessory','glasses','glasses','#99664b','brown','minimal fresh');
  add('mintCrop','top','top','crop','#92a787','green','natural fresh');
  add('navyCrop','top','top','crop','#7887aa','blue','minimal fresh');
  add('peachCrop','top','top','crop','#d48477','rose','gentle fresh');
  add('himeBlack','hair','hair','hair','#29272b','black','elegant minimal');
  add('pixieBlack','hair','hair','hair','#302e32','black','fresh artistic');
  add('twinBlack','hair','hair','hair','#29262a','black','retro gentle');
  add('cherryTee','top','top','tee','#f7e3c3','cream','retro fresh');
  add('moonTee','top','top','tee','#49474a','black','artistic minimal');
  add('marinerTee','top','top','tee','#62799c','blue','fresh minimal');
  add('catTee','top','top','tee','#efb69f','rose','cozy gentle');
  add('pocketTee','top','top','tee','#a9b888','green','gentle natural');
  add('sunTee','top','top','tee','#f4cc7e','cream','retro fresh');
  add('cuffJeans','bottom','bottom','pants','#657b93','blue','retro fresh',1,{mobility:2});
  add('cargoJeans','bottom','bottom','pants','#aec1d0','blue','fresh cozy',2,{mobility:2});
  add('slimJeans','bottom','bottom','pants','#403e41','black','minimal elegant',1,{mobility:2});
  add('flareJeans','bottom','bottom','pants','#384968','blue','retro artistic',1,{mobility:1});
  add('denimShorts','bottom','bottom','shorts','#94acc7','blue','fresh natural',0,{mobility:2});
  add('blackSheer','feet','socks','sheer','#222028','black','minimal elegant',0,{opacity:.69});
  add('nudeSheer','feet','socks','sheer','#bf8358','brown','natural gentle',0,{opacity:.38});
  add('whiteSheer','feet','socks','sheer','#fffbf2','cream','romantic retro',0,{opacity:.78});
  const byId = Object.fromEntries(items.map(item => [item.id, item]));
  const tasks = [
    {id:'rain',type:'challenge',background:'bookshop',weather:'rain',style:['gentle','retro'],activity:'walk',reward:'rainCape'},
    {id:'picnic',type:'challenge',background:'meadow',weather:'mild',style:['natural','cozy'],activity:'picnic',reward:'gardenSkirt'},
    {id:'concert',type:'challenge',background:'concert',weather:'cold',style:['elegant'],activity:'formal',reward:'starDress'},
    {id:'gallery',type:'challenge',background:'gallery',weather:'mild',style:['artistic','minimal'],activity:'walk',reward:'fernBlouse'},
    {id:'seaside',type:'challenge',background:'seaside',weather:'sun',style:['fresh','natural'],activity:'walk',reward:'petalDress'},
    {id:'stars',type:'challenge',background:'night',weather:'cold',style:['cozy','gentle'],activity:'walk',reward:'moonUmbrella'},
    {id:'cyclist',type:'order',background:'meadow',color:'green',style:['retro'],activity:'cycle',reward:'leafSatchel'},
    {id:'curator',type:'order',background:'gallery',color:'blue',style:['minimal'],activity:'walk',reward:'starClip'},
    {id:'florist',type:'order',background:'bookshop',color:'rose',style:['romantic'],activity:'walk',reward:'ribbonBraid'},
    {id:'reader',type:'order',background:'bookshop',color:'cream',style:['cozy'],activity:'walk',reward:'ribbonScarf'},
    {id:'collector',type:'order',background:'gallery',color:'brown',style:['retro'],activity:'picnic',reward:'forestBoots'},
    {id:'violinist',type:'order',background:'concert',color:'purple',style:['elegant'],activity:'formal',reward:'lilacCoat'}
  ];
  const rewards = new Set(tasks.map(task => task.reward));
  const categories = ['hair','top','bottom','dress','coat','feet','accessory','scene'];
  const slots = ['hair','top','bottom','dress','coat','shoes','socks','hat','neck','bracelet','watch','glasses','bag','prop','background','sticker'];
  const beautyLimits={hairColor:5,lipColor:5,eyeColor:5,expression:3,earring:3};
  const defaultOutfit = {hair:'honeyBob',top:'oatKnit',bottom:'sagePleats',dress:null,coat:null,shoes:'rainBoots',socks:'creamSocks',hat:null,neck:null,bracelet:null,watch:null,glasses:null,bag:'bookBag',prop:'clearUmbrella',background:'bookshop',sticker:'pressedFlowers',skin:0,hairColor:0,lipColor:0,eyeColor:0,expression:0,earring:0};
  const unlocked = state => items.filter(item => !rewards.has(item.id) || state.unlocked.includes(item.id));
  // Convert local calendar dates to day numbers without daylight-saving offsets.
  const localDay=(date=new Date())=>Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
  const seriesTops=items.filter(item=>item.slot==='top'&&!rewards.has(item.id)&&item.warmth<=1);
  function seriesPlan(day){
    // Pick one daytime outing, one outdoor scene and one cold evening.
    const variant=day%8;
    return {
      top:seriesTops[day%seriesTops.length].id,
      ids:[variant&1?'gallery':'rain',variant&2?'seaside':'picnic',variant&4?'stars':'concert']
    };
  }
  function freshState(){return {version:1,outfit:{...defaultOutfit},unlocked:[],scores:{},album:[],mode:'free',task:'rain',series:{day:localDay(),looks:{}}};}
  function cleanOutfit(raw, state) {
    const result = {...defaultOutfit};
    if (!raw || typeof raw !== 'object') return result;
    const available = new Set(unlocked(state).map(item=>item.id));
    for(const slot of slots){
      if(raw[slot] === null && !['hair','shoes','background'].includes(slot)) result[slot] = null;
      else if(available.has(raw[slot]) && byId[raw[slot]]?.slot === slot) result[slot] = raw[slot];
    }
    if(result.dress){result.top=null;result.bottom=null;}
    else {if(!result.top) result.top=defaultOutfit.top;if(!result.bottom)result.bottom=defaultOutfit.bottom;}
    result.skin=[0,1,2].includes(raw.skin)?raw.skin:0;
    for(const [key,max] of Object.entries(beautyLimits))result[key]=Number.isInteger(raw[key])&&raw[key]>=0&&raw[key]<=max?raw[key]:0;
    return result;
  }
  function sanitize(raw) {
    const state = freshState();
    if(!raw || typeof raw !== 'object' || raw.version !== 1)return state;
    state.unlocked = Array.isArray(raw.unlocked)?[...new Set(raw.unlocked.filter(id=>rewards.has(id)))]:[];
    for(const task of tasks){const score=raw.scores?.[task.id];if(Number.isFinite(score))state.scores[task.id]=Math.max(0,Math.min(100,Math.round(score)));}
    state.outfit=cleanOutfit(raw.outfit,state);
    state.mode=['free','challenge','order'].includes(raw.mode)?raw.mode:'free';
    state.task=tasks.some(t=>t.id===raw.task)?raw.task:'rain';
    if(state.mode!=='free'&&!tasks.some(t=>t.id===state.task&&t.type===state.mode))state.task=tasks.find(t=>t.type===state.mode).id;
    if(raw.series?.day===state.series.day){
      const plan=seriesPlan(state.series.day);
      for(const id of plan.ids){
        const look=raw.series.looks?.[id];
        if(!look?.bottom||look.top!==plan.top)continue;
        const outfit=cleanOutfit(look,state);
        if(seriesResult(state.series,outfit,tasks.find(task=>task.id===id)).pass)state.series.looks[id]=outfit;
      }
      if(raw.mode==='series'&&plan.ids.includes(state.task))state.mode='series';
    }
    if(Array.isArray(raw.album)) state.album=raw.album.slice(0,24).filter(x=>x&&typeof x==='object'&&typeof x.date==='string'&&!Number.isNaN(Date.parse(x.date))).map((x,i)=>({id:typeof x.id==='string'?x.id:'restored-'+i,date:x.date,outfit:cleanOutfit(x.outfit,state),task:tasks.some(t=>t.id===x.task)?x.task:null}));
    return state;
  }
  function equip(outfit,id,state) {
    const item = byId[id];
    if(!item || (rewards.has(id)&&!state.unlocked.includes(id)))return null;
    const next={...outfit};
    if(next[item.slot]===id && !['hair','top','bottom','shoes','background'].includes(item.slot)){
      next[item.slot]=null;
      if(item.slot==='dress'){next.top=defaultOutfit.top;next.bottom=defaultOutfit.bottom;}
    }else{
      next[item.slot]=id;
      if(item.slot==='dress'){next.top=null;next.bottom=null;}
      if(item.slot==='top'||item.slot==='bottom'){
        next.dress=null;
        if(!next.top)next.top=defaultOutfit.top;
        if(!next.bottom)next.bottom=defaultOutfit.bottom;
      }
    }
    return next;
  }
  function cycleChecks(outfit){
    const lower=byId[outfit.dress||outfit.bottom];
    return {
      bottom:lower?.mobility>=2&&lower.kind!=='swim',
      feet:byId[outfit.shoes]?.comfort>=2,
      hands:!outfit.prop
    };
  }
  function evaluate(outfit,task) {
    const worn = slots.filter(s=>!['hair','background','sticker'].includes(s)).map(s=>byId[outfit[s]]).filter(Boolean);
    const major = ['top','bottom','dress','coat'].map(s=>byId[outfit[s]]).filter(Boolean);
    const shoe=byId[outfit.shoes], lower=byId[outfit.dress||outfit.bottom];
    const warmth=worn.reduce((sum,item)=>sum+item.warmth,0);
    const matchesStyle=item=>item.tags.some(tag=>task.style.includes(tag));
    const styleCount=worn.filter(matchesStyle).length;
    const rows=[];
    if(task.color){
      const matches=major.some(item=>item.color===task.color);
      const accent=worn.some(item=>item.color===task.color);
      rows.push({key:'color',points:matches?40:accent?10:0,max:40,message:matches?'colorGood':'colorNeed',values:{color:task.color}});
    }else{
      let points=0;
      if(task.weather==='rain'){
        const cover=byId[outfit.prop]?.rain||byId[outfit.coat]?.rain;
        points=shoe?.rain&&cover?40:shoe?.rain||cover?10:0;
      }
      if(task.weather==='cold')points=warmth>=6?40:warmth>=4?10:0;
      if(task.weather==='mild')points=warmth>=2&&warmth<=4?40:warmth===1||warmth===5?25:10;
      if(task.weather==='sun')points=warmth<=3?40:warmth<=5?10:0;
      rows.push({key:'weather',points,max:40,message:task.weather+(points===40?'Good':'Need'),values:{warmth}});
    }
    const stylePoints=major.some(matchesStyle)?(styleCount>=2?30:20):0;
    rows.push({key:'style',points:stylePoints,max:30,message:stylePoints===30?'styleGood':'styleNeed',values:{style:task.style}});
    let activityPoints=0;
    if(task.activity==='walk')activityPoints=shoe?.comfort>=2?30:15;
    if(task.activity==='picnic')activityPoints=(shoe?.comfort>=2?15:0)+(lower?.mobility>=1?15:0);
    // A cycling outfit must actually leave both hands free and allow pedaling.
    // Otherwise color and decorative accessories alone could clear the request.
    if(task.activity==='cycle')activityPoints=Object.values(cycleChecks(outfit)).every(Boolean)?30:0;
    if(task.activity==='formal')activityPoints=(shoe?.formal?15:0)+(major.some(item=>item.tags.includes('elegant'))?15:0);
    rows.push({key:'activity',points:activityPoints,max:30,message:task.activity+(activityPoints===30?'Good':'Need'),values:{}});
    const score=rows.reduce((s,r)=>s+r.points,0);
    return {score,pass:score>=75,rows};
  }
  // Suggest a single change that helps the selected criterion without losing
  // points elsewhere. Cycling has three prerequisites with no partial score.
  function suggest(state,task,rowIndex){
    const {outfit,series}=state,base=evaluate(outfit,task);
    const row=base.rows[rowIndex];
    if(row.points===row.max)return null;
    if(row.key==='activity'&&task.activity==='cycle'){
      const checks=cycleChecks(outfit);
      if(!checks.hands)return outfit.prop;
      if(!checks.feet)return 'maryJanes';
      // Keep the requested green when the current skirt is its only source.
      const trousers=equip(outfit,'cocoaTrousers',state);
      if(evaluate(trousers,task).rows[0].points<base.rows[0].points)return 'forestJacket';
      return 'cocoaTrousers';
    }
    const candidates=[];
    for(const item of unlocked(state)){
      if(['hair','scene'].includes(item.category))continue;
      const next=equip(outfit,item.id,state);
      const result=state.mode==='series'?seriesResult(series,next,task):evaluate(next,task);
      if(result.issue||result.rows[rowIndex].points<=row.points)continue;
      if(result.rows.some((r,i)=>r.points<base.rows[i].points))continue;
      candidates.push({id:item.id,gain:result.rows[rowIndex].points-row.points});
    }
    return candidates.sort((a,b)=>b.gain-a.gain)[0]?.id||null;
  }
  function complete(state,task) {
    const result=evaluate(state.outfit,task);
    state.scores[task.id]=Math.max(state.scores[task.id]||0,result.score);
    result.newReward=result.pass&&!state.unlocked.includes(task.reward)?task.reward:null;
    if(result.newReward)state.unlocked.push(result.newReward);
    return result;
  }
  function seriesResult(series,outfit,task){
    const plan=seriesPlan(series.day);
    const result=evaluate(outfit,task);
    const used=plan.ids.find(id=>id!==task.id&&series.looks[id]?.bottom===outfit.bottom);
    result.issue=outfit.top!==plan.top?'seriesTop':used?'seriesUsed':null;
    result.pass=plan.ids.includes(task.id)&&!result.issue&&result.score>=90;
    return result;
  }
  function completeSeries(state,task){
    const {series,outfit}=state;
    const result=seriesResult(series,outfit,task);
    const previous=series.looks[task.id];
    if(result.pass&&(!previous||result.score>=evaluate(previous,task).score))series.looks[task.id]={...outfit};
    return result;
  }
  const inspirations = [
    {top:'sageCardigan',bottom:'cocoaTrousers',shoes:'maryJanes',hair:'inkBraid',hat:'beret',bag:'canvasTote',background:'meadow'},
    {top:'yogaTee',bottom:'lilacYoga',shoes:'canvasShoes',hair:'inkBraid',background:'meadow'},
    {top:'roseBlouse',bottom:'tierMini',shoes:'maryJanes',hair:'chestnutWaves',prop:'daisies',background:'gallery'},
    {top:'cherryTee',bottom:'cuffJeans',shoes:'canvasShoes',hair:'twinBlack',background:'seaside'},
    {top:'moonTee',bottom:'latteMini',shoes:'ankleBoots',socks:'blackSheer',hair:'himeBlack',bag:'bluePurse',background:'gallery'},
    {top:'marinerTee',bottom:'cargoJeans',shoes:'canvasShoes',hair:'pixieBlack',watch:'sportWatch',background:'bookshop'},
    {top:'mintCrop',bottom:'graphiteYoga',shoes:'canvasShoes',hair:'sportPony',watch:'sportWatch',background:'meadow'},
    {dress:'ivyGown',shoes:'balletShoes',hair:'braidedUpdo',neck:'jadeDrop',bracelet:'goldCuff',background:'concert'},
    {top:'laceCami',bottom:'denimMini',shoes:'sandals',hair:'straightLob',bracelet:'silkBand',watch:'petalWatch',background:'gallery'},
    {dress:'sailorSwim',shoes:'sandals',hair:'collarWaves',glasses:'sunSpecs',background:'seaside'},
    {dress:'teaDress',shoes:'balletShoes',hair:'chestnutWaves',hat:'roseBow',neck:'pearlCollar',background:'gallery',prop:'daisies'},
    {top:'sailorShirt',bottom:'denimCulottes',shoes:'canvasShoes',hair:'shortAsh',background:'seaside',bag:'canvasTote'},
    {dress:'nightDress',shoes:'ankleBoots',socks:'darkTights',coat:'woolCoat',hair:'cloudBun',neck:'pearlCollar',background:'concert'},
    {top:'oatKnit',bottom:'checkSkirt',shoes:'maryJanes',hair:'rosePony',neck:'softScarf',background:'bookshop',prop:'smallBook'},
    {dress:'linenDress',shoes:'sandals',hair:'chestnutWaves',hat:'strawHat',background:'meadow',prop:'daisies'}
  ];
  function inspiration(index,skin=0){const look={...defaultOutfit,coat:null,socks:null,hat:null,neck:null,bag:null,prop:null,...inspirations[index%inspirations.length],skin};if(look.dress){look.top=null;look.bottom=null;}return look;}
  function mixSources(state) {
    return state.album.map(item => cleanOutfit(item.outfit, state))
      .concat(inspirations.map((_, i) => cleanOutfit(inspiration(i, state.outfit.skin), state)));
  }
  function mixPiece(state, outfit, id) {
    const item = byId[id];
    if (!item || !slots.includes(item.slot) || item.category === 'scene') return null;
    if (state.mode === 'series') {
      const top = seriesPlan(state.series.day).top;
      if (item.slot === 'dress' || (item.slot === 'top' && id !== top)) return null;
    }
    return equip(outfit, id, state);
  }
  function saveLook(state, replaceIndex = null) {
    if (state.album.some(look => Object.keys(defaultOutfit).every(slot => look.outfit[slot] === state.outfit[slot]))) return 'duplicateLook';
    if (replaceIndex === null && state.album.length >= 24) return 'albumFull';
    const previous = replaceIndex === null ? null : state.album[replaceIndex];
    if (replaceIndex !== null && !previous) return 'albumFull';
    const id = previous ? previous.id : Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
    if (previous) state.album.splice(replaceIndex, 1);
    state.album.unshift({id, date:new Date().toISOString(), outfit:{...state.outfit}, task:state.mode==='free'?null:state.task});
    return 'saved';
  }
  const routes=[
    ['rain','gallery','concert'],
    ['picnic','seaside','stars'],
    ['reader','florist','violinist'],
    ['cyclist','curator','collector']
  ].map(ids=>ids.map(id=>tasks.find(task=>task.id===id)));
  const tripTasks=routes[0];
  const starterBags=[
    ['pinafore','rainBoots','clearUmbrella','teaDress','ankleBoots','sandCoat','nightDress','woolCoat'],
    ['linenShirt','sagePleats','canvasShoes','creamShorts','pinafore','maryJanes','woolCoat','creamSocks'],
    ['oatKnit','checkSkirt','roseSkirt','teaDress','maryJanes','violetGown','ankleBoots','laceSocks'],
    ['sageCardigan','checkSkirt','denimCulottes','cocoaTrousers','blueDress','rainBoots','canvasShoes','bookBag']
  ];
  const travelSlots = slots.filter(slot=>!['hair','sticker','background'].includes(slot));
  function travelItems(state) {
    return unlocked(state).filter(item=>travelSlots.includes(item.slot));
  }
  function canPack(ids) {
    const has=slot=>ids.some(id=>byId[id]?.slot===slot);
    return ids.length===8 && ids.every(id=>travelSlots.includes(byId[id]?.slot)) &&
      new Set(ids).size===8 && has('shoes') && (has('dress') || (has('top') && has('bottom')));
  }
  function tripLook(ids, chosen, task, base) {
    if(!canPack(ids))return null;
    const outfit={...base,background:task.background};
    for(const slot of travelSlots)outfit[slot]=null;
    const take=slot=>ids.find(id=>byId[id].slot===slot);
    for(const id of chosen)if(ids.includes(id))outfit[byId[id].slot]=id;
    if(!outfit.dress && !(take('top') && take('bottom')))outfit.dress=take('dress');
    if(!outfit.shoes)outfit.shoes=take('shoes');
    if(outfit.dress)outfit.top=outfit.bottom=null;
    else {outfit.top ||= take('top');outfit.bottom ||= take('bottom');}
    return outfit;
  }
  // A click replaces a piece in the same slot. Dresses and separates are
  // mutually exclusive. Required shoes and separates cannot be taken off.
  function tryPacked(ids,worn,id,task){
    const slot=byId[id]?.slot;
    if(!ids.includes(id)||!slot)return null;
    const chosen=ids.filter(i=>i!==id && worn[byId[i].slot]===i &&
      !(byId[i].slot==='dress' && ['top','bottom'].includes(slot)));
    if(worn[slot]!==id || ['shoes','top','bottom'].includes(slot))chosen.push(id);
    const next=tripLook(ids,chosen,task,worn);
    return next&&travelSlots.some(s=>next[s]!==worn[s])?next:null;
  }
  function tripScore(looks,route){
    const scores=looks.map((look,i)=>evaluate(look,route[i]).score);
    const total=scores.reduce((s,n)=>s+n,0);
    const outfits=looks.map(look=>travelSlots.map(slot=>look[slot]).filter(Boolean));
    const count=new Set(outfits.flat()).size;
    const distinct=new Set(outfits.map(ids=>ids.join('/'))).size;
    return {scores,total,count,distinct,light:total===300&&count<=5&&distinct===3};
  }
  // Compare complete sets. Three independent personal bests could require
  // more than eight pieces and would make an impossible postcard.
  function recordTrip(trip,route){
    const current=tripScore(trip.looks,route);
    if(current.total<trip.best)return;
    if(current.total===trip.best&&trip.record){
      const previous=tripScore(trip.record.looks,route);
      if(previous.light&&!current.light)return;
      if(previous.light===current.light&&current.count>previous.count)return;
    }
    trip.best=current.total;
    trip.record={ids:[...trip.ids],looks:trip.looks.map(look=>({...look}))};
  }
  function suitcase(state,raw,index=0) {
    const route=routes[index];
    const allowed=new Set(travelItems(state).map(item=>item.id));
    const cleanIds=ids=>[...new Set(ids.filter(id=>allowed.has(id)))].slice(0,8);
    const ids=Array.isArray(raw?.ids)?cleanIds(raw.ids):[...starterBags[index]];
    const started=!!raw?.started && canPack(ids);
    const restore=(pieces,looks)=>route.map((task,i)=>{
      const previous=looks?.[i];
      const model=previous?cleanOutfit(previous,state):state.outfit;
      return tripLook(pieces,travelSlots.map(slot=>previous?.[slot]),task,model);
    });
    const looks=started?restore(ids,raw.looks):route.map(()=>null);
    const best=Number.isInteger(raw?.best)&&raw.best>=0&&raw.best<=300?raw.best:0;
    const stop=[0,1,2].includes(raw?.stop)?raw.stop:0;
    const trip={ids,started,looks,best,stop,record:null};
    const pieces=Array.isArray(raw?.record?.ids)?cleanIds(raw.record.ids):[];
    if(canPack(pieces)&&Array.isArray(raw.record.looks)&&raw.record.looks.length===3){
      const saved=restore(pieces,raw.record.looks);
      if(tripScore(saved,route).total===best)trip.record={ids:pieces,looks:saved};
    }
    if(started)recordTrip(trip,route);
    return trip;
  }
  function tripBook(state,raw){
    // The original single-route save lives on as the first itinerary.
    const pages=Array.isArray(raw?.pages)?raw.pages:[raw];
    const active=Number.isInteger(raw?.active)&&routes[raw.active]?raw.active:0;
    return {active,pages:routes.map((_,i)=>suitcase(state,pages[i],i))};
  }
  window.PaperWardrobe = {beautyLimits,mixSources,mixPiece,tripTasks,routes,travelItems,canPack,tripLook,tryPacked,tripScore,recordTrip,tripBook,suitcase,items,byId,tasks,categories,slots,defaultOutfit,freshState,sanitize,cleanOutfit,equip,evaluate,complete,unlocked,inspiration,saveLook,localDay,seriesPlan,seriesResult,completeSeries,suggest,cycleChecks};
})();
