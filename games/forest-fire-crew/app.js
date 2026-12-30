(() => {
  'use strict';
  const $=id=>document.getElementById(id), F=Forest, t=(name,values)=>BooplandI18n.t('forest-fire-crew.'+name,values);
  const board=$('board'), dialog=document.querySelector('dialog'), tools=[...document.querySelectorAll('[data-tool]')];
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other){
      if(valid(other.randomBest,1500))next.randomBest=Math.max(next.randomBest,other.randomBest);
      next.scores.forEach((row,i)=>{
        const score=other.scores?.[i];
        if(Array.isArray(score)&&valid(score[0],4)&&valid(score[1],1500)){
          row[0]=Math.max(row[0],score[0]);
          row[1]=Math.max(row[1],score[1]);
        }
      });
    }
  });
  const key='boopland-forest-fire-crew-v1', signs=['→','↓','←','↑'];
  const glyph=id=>'<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#'+id+'"/></svg>';
  const pos=p=>'ABCDEFGH'[p%8]+((p>>3)+1);
  const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
  const scores=Array.from({length:24},()=>[0,0]);
  let mistAt=null;
  let field, variation=0, path=[], stack=[], tool='truck', message='', target=null, popup='', destination, randomBest=0;
  const cells=Array.from({length:64},(_,i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.dataset.cell=i;
    b.tabIndex=i===0?0:-1;
    b.addEventListener('click',()=>play(tool,i));
    b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')aim(i);});
    b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))aim(i);});
    b.addEventListener('blur',clearAim);
    b.addEventListener('keydown',event=>{
      const d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(event.key);
      if(d<0||event.altKey||event.ctrlKey||event.metaKey)return;
      event.preventDefault();
      const [dx,dy]=F.directions[d],x=i%8+dx,y=(i>>3)+dy;
      if(valid(x,8)&&valid(y,8))cells[y*8+x].focus();
    });
    b.addEventListener('focusin',()=>cells.forEach(c=>c.tabIndex=c===b?0:-1));
    board.append(b);
    return b;
  });
  const grain=document.createElement('div');
  grain.className='tint';board.append(grain);
  board.addEventListener('pointerleave',clearAim);
  function clearAim(){board.querySelectorAll('.aim').forEach(el=>el.classList.remove('aim'));}
  function aim(i){
    clearAim();
    F.affected(field,tool,i).forEach(j=>cells[j].classList.add('aim'));
  }
  const apply=(s,a,p)=>a==='end'?F.next(s):F.act(s,a,p);
  function save(){
    try{(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify({id:field.index,variation,path,scores,randomBest}));}catch{}
  }
  function load(){
    let data;
    try{data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key));}catch{}
    if(Array.isArray(data?.scores))scores.forEach((_,i)=>{
      const row=data.scores[i];
      if(Array.isArray(row)&&valid(row[0],4)&&valid(row[1],1500))scores[i]=row.slice(0,2);
    });
    if(valid(data?.randomBest,1500))randomBest=data.randomBest;
    if(!valid(data?.id,24)||!valid(data?.variation,8)){field=F.mission(window.BooplandFeed?.pick(scores.length) ?? 0);return;}
    variation=data.variation;
    field=F.mission(data.id,variation);
    // Saved commands are replayed through the rules. Ignore any invalid tail.
    if(Array.isArray(data.path))for(const pair of data.path.slice(0,27)){
      if(field.over||!Array.isArray(pair)||!valid(pair[1],64))break;
      const next=apply(field,pair[0],pair[1]);
      if(!next)break;
      stack.push(field);path.push(pair);field=next;
    }
  }
  function remember(){
    if(field.over!=='win')return;
    const r=F.result(field);
    if(variation)randomBest=Math.max(randomBest,r.score);
    else{
      const row=scores[field.index];
      row[0]=Math.max(row[0],r.stars);
      row[1]=Math.max(row[1],r.score);
    }
  }
  function allowed(name){
    return !field.over && field.used<2 && ({
      truck:field.water>0,mist:field.water>0&&!field.used,plane:field.planes>0&&!field.used,
      rescue:field.map.includes('deer'),line:true
    })[name];
  }
  function choose(){if(field.used<2&&!allowed(tool))tool=allowed('truck')?'truck':'line';}
  function start(i,v){
    dialog.close();field=F.mission(i,v);variation=v;
    mistAt=null;tool='truck';path=[];stack=[];target=null;message='';
    save();render();
  }
  function switchTo(i,v=0){
    if(!field.over&&path.length){
      destination=[i,v];open(i===field.index&&v===variation?'restart':'change');
    }else start(i,v);
  }
  function shuffle(){
    const i=Math.floor(Math.random()*24);
    let v=1+Math.floor(Math.random()*7);
    if(field.index===i&&variation===v)v=v%7+1;
    switchTo(i,v);
  }
  function undo(){
    if(!stack.length)return;
    dialog.close();
    mistAt=null;field=stack.pop();
    const prev=path.pop()[0];
    tool=prev==='end'?'truck':prev;
    message='';target=null;
    choose();save();render();
  }
  function play(a,p){
    if(field.over){open('report');return;}
    if(a==='mist'&&mistAt!==p&&F.affected(field,a,p).length){
      mistAt=p;target=null;message='confirmMist';render();return
    }
    mistAt=null;
    const next=apply(field,a,p);
    if(!next){target=null;message=field.used===2?'advance':'invalid';render();return;}
    const touched=a==='end'?F.forecast(field):F.affected(field,a,p);
    message=next.lost>field.lost?'lost':a==='rescue'?'moved':'';
    target=null;
    stack.push(field);path.push([a,p]);field=next;
    choose();remember();save();render(touched,a);
    if(field.over)open('report');
  }
  function hint(){
    mistAt=null;
    if(field.over)return;
    const guide=F.guide(field.index,variation);
    // Accept either order when two moves within one turn commute.
    let matched=0;
    for(let i=0;i<path.length;i++){
      const same=j=>guide[j]&&path[i][0]===guide[j][0]&&path[i][1]===guide[j][1];
      if(!same(i)){
        if(stack[i].used===0&&path[i][0]!=='end'&&guide[i]?.[0]!=='end'&&same(i+1))
          [guide[i],guide[i+1]]=[guide[i+1],guide[i]];
        else break;
      }
      matched++;
    }
    if(matched<path.length||!guide[matched]){
      target=null;message={back:path.length-matched};
    }else{
      target=guide[matched];
      if(target[0]!=='end')tool=target[0];
      message='guide';
    }
    render();
  }
  function advice(){
    if(field.over)return t(field.over);
    if(target)return t('guide',{tool:t(target[0]),pos:target[0]==='end'?'':pos(target[1])});
    if(message?.back)return t('offtrack',{n:message.back});
    if(field.used===2)return (message==='moved'?'✓ '+t('moved')+' · ':'')+
      (field.weather[field.turn].rain?t('rainy'):F.forecast(field).length?t('advance'):t('end')+' →');
    if(message)return t(message);
    const w=field.weather[field.turn];
    if(!path.length){
      if(field.index===0)return t('start');
      if(field.index===1)return t('short');
      if(field.index===3)return t('air');
    }
    if(!field.used&&w.strong)return t('strong');
    if(!field.used&&(w.rain||field.weather[field.turn+1]?.rain))return t('rainy');
    return t('how'+tool);
  }
  function render(active=[],action=''){
    const r=F.result(field);
    const icon=w=>!w?'—':w.rain?'☂ '+t('rain'):signs[w.dir]+(w.strong?' ×2':'');
    const now=field.weather[field.turn],future=field.weather[field.turn+1],limit=field.weather.length;
    $('levels').textContent='☷ '+(variation?'✦ ': '')+String(field.index+1).padStart(2,'0');
    const wind='<svg aria-hidden="true" viewBox="0 0 34 23" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M2 7H18Q25 7 21 3Q18 0 15 4M5 12H28Q34 12 31 8Q29 6 27 8M2 17H16Q21 17 19 20Q17 23 14 20"/></svg>';
    $('record').textContent=t('best')+' '+(variation?randomBest:scores[field.index][1]);
    $('weather').innerHTML='<span>'+t('turn')+' '+Math.min(limit,field.turn+1)+'/'+limit+'</span>'+
      '<span class="gust" title="'+t('wind')+'">'+(now?.rain?'':wind)+icon(now)+'</span>'+
      '<span class="next" title="'+t('next')+'">› '+icon(future)+'</span>'+
      '<span>'+t('actions')+' '+(2-field.used)+'/2</span>';
    const homes=field.map.reduce((n,k,i)=>n+(k==='home'&&!field.hot[i]),0), total=field.map.filter(k=>k==='home').length;
    const item=(id,n,low=false)=>'<span title="'+t(id)+'" aria-label="'+t(id)+' '+n+'" class="'+(low?'danger':'')+'">'+glyph(id)+n+'</span>';
    $('totals').innerHTML=item('tree',Math.floor(r.ratio*100)+'%',r.ratio<.78)+item('deer',r.rescued+'/2',r.rescued<2)+item('home',homes+'/'+total,homes<total)+item('fire',field.hot.filter(Boolean).length);
    const forecast=F.forecast(field),mist=F.affected(field,'mist',mistAt);
    const skins={water:'river',rock:'stone',ash:'burnt',home:'sanctuary',deer:'sanctuary',gap:'cleared'};
    cells.forEach((b,i)=>{
      const k=field.map[i], lit=!!field.hot[i], wet=field.wet[i],marked=target&&target[0]!=='end'&&target[1]===i;
      const risk=forecast.includes(i);
      const spray=mist.includes(i);
      const pic=lit?'fire':k==='tree'&&((i*31+field.index*17)%11)<3?'oak':k;
      const scale=k==='tree'&&!lit ? .75+(i*31%17)/98 : 1;
      const dx=(1-scale)*50,dy=(1-scale)*72;
      const art=['ash','gap'].includes(pic)?'':'<use href="#'+pic+'" transform="translate('+dx+' '+dy+') scale('+scale+')"/>';
      const over=wet?'<use href="#drop" transform="translate(0 1) scale(.47)"/>':'';
      b.className=[skins[k]||'',lit?'lit':'',wet?'wet':'',risk?'threat':'',marked||mistAt===i?'marked':'',spray?'fan':''].join(' ').trim();
      b.innerHTML='<svg class="tile '+(active.includes(i)?'pop':lit?'burn':'')+'" viewBox="0 0 100 100" aria-hidden="true">'+art+over+'</svg>'+
        (marked?'<i>✓</i>':risk?'<i>!</i>':wet?'<i class="blue">'+wet+'</i>':'');
      if(wet&&active.includes(i)&&(action==='truck'||action==='plane'||action==='mist')){
        b.insertAdjacentHTML('beforeend','<svg class="spray" aria-hidden="true" viewBox="0 0 100 100"><use href="#drop" transform="translate(10 20) scale(.28)"/><use href="#drop" transform="translate(50 4) scale(.32)"/><use href="#drop" transform="translate(39 41) scale(.4)"/></svg>');
      }
      const label=[pos(i),t(k),lit?t('fire')+' '+field.hot[i]:'',risk?t('danger'):'',wet?t('wet')+' '+wet:''].filter(Boolean).join(' · ');
      b.setAttribute('aria-label',label);b.title=label;
    });
    $('note').textContent=advice();
    $('note').className=message==='invalid'||message==='lost'||field.over==='loss'?'warn':'';
    for(const b of tools){
      const name=b.dataset.tool;
      b.disabled=!allowed(name);
      b.setAttribute('aria-pressed',String(!b.disabled&&tool===name));
      const left={truck:field.water,mist:field.water,plane:field.planes,rescue:field.map.filter(k=>k==='deer').length}[name];
      b.querySelector('b').textContent=left??'';
      b.title=t('how'+name)+(left!==undefined?' · '+t('times')+' '+left:'');
    }
    $('undo').disabled=!path.length;
    $('hint').disabled=!!field.over;
    $('end').textContent=t(field.over?'report':'end');
    $('end').className=target?.[0]==='end'?'marked':field.used===2?'ready':'';
  }
  function open(kind){
    popup=kind;
    const heading=$('subject'),content=$('content'),scroll=dialog.open&&kind==='help'?content.scrollTop:0;
    heading.textContent=t(kind);
    const actions=document.createElement('div');actions.className='actions';
    const button=(label,fn,primary=false)=>{
      const b=document.createElement('button');
      b.textContent=t(label);b.dataset.cmd=label;b.onclick=fn;
      if(primary)b.className='primary';actions.append(b);
    };
    const line=k=>'<p>'+t(k)+'</p>';
    if(kind==='help'){
      content.innerHTML=line('mission')+line('spread')+
        [['truck','howtruck'],['line','howline'],['rescue','howrescue'],['plane','air'],['mist','howmist']].map(([id,k])=>'<div class="row">'+glyph(id)+'<span><b>'+t(id)+'</b> · '+t(k)+'</span></div>').join('')+
        line('stars')+line('point');
    }else if(kind==='level'){
      heading.textContent+=' · ★ '+scores.reduce((n,row)=>n+row[0],0)+'/72';
      content.innerHTML='<div class="grid"></div>';
      const grid=content.firstElementChild;
      scores.forEach(([stars,score],i)=>{
        const b=document.createElement('button');b.dataset.level=i;
        b.innerHTML=(i+1)+'<small>'+rating(stars)+'</small>';
        b.title=t('best')+' '+score;
        if(i===field.index&&!variation)b.className='current';
        b.onclick=()=>!variation&&i===field.index?dialog.close():switchTo(i);
        grid.append(b);
      });
      button('random',shuffle,true);
      if(randomBest)actions.firstChild.textContent+=' · '+t('best')+' '+randomBest;
    }else if(kind==='report'){
      const r=F.result(field),win=field.over==='win';
      heading.textContent=t(field.over)+' · '+(field.index+1);
      const reason=r.ratio<.60?'tree':field.lost>=2?'deer':'home';
      content.innerHTML='<div class="result">'+glyph(win?'deer':reason)+'<div class="rating">'+rating(r.stars)+'</div>'+
        '<p>'+t('score')+' '+(win?r.score:0)+' · '+t('best')+' '+(variation?randomBest:scores[field.index][1])+'</p>'+
        '<p>'+t('tree')+' '+r.remaining+'/'+field.initial+' · '+t('deer')+' '+r.rescued+'/2</p></div>'+
        (win?line('stars'):line('loss'+reason)+line('mission'));
      if(win){
        if(variation)button('random',shuffle,true);
        else if(field.index<23)button('continue',()=>start(field.index+1,0),true);
        else button('level',()=>open('level'),true);
      }else button('undo',undo,true);
      button('retry',()=>start(field.index,variation));
      button('inspect',()=>dialog.close());
    }else{
      content.innerHTML=line('confirm');
      button('cancel',()=>dialog.close());
      button('yes',()=>start(...destination),true);
    }
    if(actions.childElementCount)content.append(actions);
    if(!dialog.open)dialog.showModal();
    content.scrollTop=scroll;
  }
  function rating(stars){return '★'.repeat(stars)+'☆'.repeat(3-stars);}
  for(const b of tools)b.onclick=()=>{mistAt=null;tool=b.dataset.tool;message='how'+tool;target=null;render();};
  $('levels').onclick=()=>open('level');
  $('help').onclick=()=>open('help');
  $('undo').onclick=undo;
  $('retry').onclick=()=>switchTo(field.index,variation);
  $('end').onclick=()=>play('end',0);
  $('hint').onclick=hint;
  $('close').onclick=()=>dialog.close();
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
    if(e.key.toLowerCase()==='z')undo();
    if(e.key.toLowerCase()==='h')hint();
    if('12345'.includes(e.key))tools[+e.key-1]?.click();
  });
  addEventListener('boopland:languagechange',()=>{render();if(dialog.open)open(popup);});
  load();choose();render();
  if(field.over)open('report');
})();
