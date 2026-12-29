'use strict';
(() => {
  const $=s=>document.querySelector(s), t=(key,vars)=>BooplandI18n.t('ink-bloom.'+key,vars);
  const {at,star,flower,ink,bee,stamp}=Art;
  const date=new Date(),today=10000*date.getFullYear()+100*(date.getMonth()+1)+date.getDate();
  const daily=gardens.length, plots=gardens.concat([butterflyGarden(today)]);
  const dailyText=k=>BooplandI18n.t('inkButterfly.'+k);
  const dialog=$('dialog'), panel=$('#panel'), palette=$('#stamps');
  const key='boopland-ink-bloom-v1', count=bits=>bits.toString(2).replaceAll('0','').length;
  document.documentElement.style.setProperty('--paper','url('+Art.paper()+')');
  if(!window.BooplandProgress)return;
  const progress=window.BooplandFeed?.storage ?? window.BooplandProgress({merge(next,other,before){
    next.records.forEach((entry,i)=>{
      if(i===daily&&other.today!==today)return;
      const theirs=other.records?.[i];
      if(!theirs)return;
      if(Number.isInteger(theirs.best)&&theirs.best>0&&theirs.best<70)entry.best=Math.min(entry.best??Infinity,theirs.best);
      if(entry.path===(before.records?.[i]?.path??'')&&typeof theirs.path==='string'&&/^[0-4]{0,64}$/.test(theirs.path))entry.path=theirs.path;
    });
  }});
  let saved,unsaved=false;
  try {saved=JSON.parse(progress.getItem(key))} catch {unsaved=true}
  let index=Number.isInteger(saved?.index)&&plots[saved.index]?saved.index:0;
  let muted=saved?.muted===true, audio;
  function parseRecords(source){return plots.map((_,i)=>{
    const data=i===daily&&source?.today!==today?null:source?.records?.[i];
    return {best:Number.isInteger(data?.best)&&data.best>0&&data.best<70?data.best:null,
      path:typeof data?.path==='string'&&/^[0-4]{0,64}$/.test(data.path)?data.path:''};
  });}
  let records=parseRecords(saved);
  function readGardens(){
    if(unsaved||window.BooplandFeed)return;
    try{records=parseRecords(JSON.parse(progress.getItem(key)))}catch{unsaved=true}
  }
  function save(setting) {
    try {progress.setItem(key,JSON.stringify({index,muted,records,today}),setting);unsaved=false}catch{unsaved=true}
  }
  const fields=new Map();
  function field(i) {
    if(!fields.has(i))fields.set(i,makeField(plots[i]));
    return fields.get(i);
  }
  const target=i=>field(i).solve(field(i).initial).length;
  const grade=(i,n=records[i].best)=>n?Math.max(1,3-Math.max(0,n-target(i))):0;
  const stars=()=>records.slice(0,daily).reduce((a,_,i)=>a+grade(i),0);
  let game,history,state,options,mode,page,winTimer,preview=-1,advice=-1,tutorial=false,notice='',record=false;
  const cleared=()=>state.mask===game.full;
  const steps=()=>history.length-1;
  function node(parent,tag,cls='',text='') {
    const el=document.createElement(tag);
    el.className=cls;el.textContent=text;parent.append(el);return el;
  }
  function pic(parent,w,h) {
    const c=node(parent,'canvas');
    c.width=w*3;c.height=h*3;c.style.aspectRatio=w+'/'+h;
    c.setAttribute('aria-hidden','true');
    const g=c.getContext('2d');g.scale(3,3);g.lineCap=g.lineJoin='round';
    g.imageSmoothingQuality='medium';return g;
  }
  function label(el,text) {
    el.setAttribute('aria-label',text);el.title=text;
  }
  function button(parent,cls,text,action) {
    const b=node(parent,'button',cls,text);b.onclick=action;return b;
  }
  function chime(k,finish=false) {
    if(muted||!window.AudioContext||document.hidden)return;
    try {
      audio ||= new AudioContext();
      if(audio.state==='suspended')audio.resume();
      const base=[392,440,523.25,587.33,659.25][k];
      (finish?[523.25,659.25,784,1046.5]:[base,base*1.5]).forEach((hz,i)=>{
        const oscillator=audio.createOscillator(), gain=audio.createGain();
        const start=audio.currentTime+.08*i;
        oscillator.frequency.value=hz;
        gain.gain.setValueAtTime(0,start);
        gain.gain.linearRampToValueAtTime(.048/(i+1),start+.012);
        gain.gain.exponentialRampToValueAtTime(.0001,start+.58);
        oscillator.connect(gain).connect(audio.destination);
        oscillator.start(start);oscillator.stop(start+.6);
      });
    }catch{}
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&audio) {audio.close().catch(()=>{});audio=null}
  });
  function soundLabel() {
    label($('#audio'),t(muted?'on':'off'));
    $('#audio use').setAttribute('href',muted?'#mute':'#sound');
  }
  $('#audio').onclick=()=>{
    muted=!muted;save('muted');soundLabel();
    if(muted&&audio){audio.close().catch(()=>{});audio=null}
    else chime(0);
  };

  function details(k) {
    return {flower:t('f'+k),n:count(options[k])};
  }
  function showMessage() {
    const info=$('#info');
    const k=advice>=0?advice:preview;
    if(cleared()) {
      info.replaceChildren();
      button(info,'primary',t(index>=gardens.length-1?'map':'next'),advance);
    } else if(tutorial&&k<0){
      info.textContent=t('start');
    } else if(k>=0) {
      info.textContent=t(options[k]?(advice>=0?'suggest':'gain'):k===state.color?'same':'far',details(k));
    } else if(notice) {
      info.textContent=t(notice,{n:steps()?count(state.mask^history.at(-2).mask):0});
    } else if(!steps()) {
      if(index===daily){info.textContent=dailyText('link');return}
      const twin=gardens[index][1].length===2;
      info.textContent=t(twin?'twin':index===16?'island':index===0?'start':'tip');
    } else if(steps()>=target(index)) info.textContent=t('extra');
    else info.textContent=t('left',{n:count(game.full^state.mask)});
  }
  function guide(k=-1,hint=false) {
    if(cleared())return;
    if(hint) {advice=k;preview=-1;tutorial=false}
    else preview=k;
    const active=advice>=0?advice:preview;
    Array.from(palette.children).forEach((b,i)=>{
      const prompt=tutorial&&active<0&&i===Number(game.solve(game.initial)[0]);
      b.classList.toggle('lit',prompt||(active===i&&!!options[i]));
      b.classList.toggle('guide',prompt||advice===i);
    });
    painter.highlight(options[active]||0n);
    showMessage();
  }
  function update() {
    const n=count(state.mask), total=game.cells.length, par=target(index),moves=steps();
    $('#growth span').textContent=n+'/'+total;
    $('#growth b').style.width=(n/total*100)+'%';
    $('.bloom').style.backgroundPosition=['0 0','50% 0','100% 0','0 50%','50% 50%'][state.color];
    $('#choose span').textContent=index===daily?'☀ '+date.getDate():t('level',{n:index+1});
    label($('#choose'),t('map')+' · '+(index===daily?dailyText('daily'):t('level',{n:index+1})));
    $('#score strong').textContent=moves;
    $('#score b').textContent=par;
    $('#score').classList.toggle('over',moves>par);
    const summary=t('summary',{n,total,moves,par});
    $('#score').title=summary;
    $('#field').setAttribute('aria-label',summary);
    $('#hint').disabled=cleared();
    $('#reset').disabled=$('#undo').disabled=!moves;
    Array.from(palette.children).forEach((b,k)=>{
      b.classList.remove('guide','lit');
      b.setAttribute('aria-disabled',String(state.color===k||cleared()));
      label(b,t('gain',details(k))+' ('+(k+1)+')');
    });
    soundLabel();showMessage();
  }
  function sync(old,initial=false) {
    clearTimeout(winTimer);
    preview=advice=-1;tutorial=false;
    state=history.at(-1);
    options=game.gains(state.mask);
    const entry=records[index];
    entry.path=history.slice(1).map(s=>s.color).join('');
    record=false;
    if(cleared()){
      record=entry.best!==null&&steps()<entry.best;
      if(!entry.best||record)entry.best=steps();
      winTimer=setTimeout(()=>{if(!dialog.open)open('win')},old?850:0);
    }
    if(!initial)save();update();painter.display(game,state,old);
  }
  function move(k) {
    if(dialog.open||cleared()||k<0||k>=game.colors)return;
    notice='';
    if(!options[k]) {
      notice=k===state.color?'same':'far';
      guide(-1,true);return;
    }
    history.push({mask:state.mask|options[k],color:k});
    if(history.length-1<target(index))notice='added';
    sync(state);chime(k,cleared());
  }
  function begin(i,reset=false,replayFinished=false,initial=false) {
    if(!initial&&!reset)readGardens();
    if(dialog.open)dialog.close();
    $('#field').style.cursor='default';
    index=i;game=field(i);notice='';
    history=[{color:game.color,mask:game.initial}];
    if(!reset)for(const v of records[i].path) {
      const mask=history.at(-1).mask,add=game.gains(mask)[v];
      if(!add)break;
      history.push({mask:mask|add,color:Number(v)});
    }
    if(replayFinished&&history.at(-1).mask===game.full)history.length=1;
    palette.replaceChildren();
    for(let k=0;k<game.colors;k++) {
      let down,held=false;
      const b=button(palette,'stamp','',e=>{
        if(held&&e.detail){held=false;return}
        move(k);
      });
      pic(b,100,100);
      b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!e.buttons)guide(k)};
      b.onpointerdown=e=>{
        if(!e.isPrimary)return;
        down=e.timeStamp;held=false;
        advice=-1;guide(k);
      };
      b.onpointerup=e=>{held=e.timeStamp-down>=360};
      b.onpointerleave=b.onpointercancel=()=>guide();
      b.oncontextmenu=e=>e.preventDefault();
      b.onfocus=()=>{if(b.matches(':focus-visible'))guide(k)};
      b.onblur=()=>guide();
    }
    paintStamps();
    sync(undefined,initial);
    if(!steps()&&index===0&&!records[0].best){tutorial=true;guide()}
  }
  function paintStamps() {
    palette.querySelectorAll('canvas').forEach((c,k)=>{
      const ctx=c.getContext('2d');
      ctx.clearRect(0,0,100,100);
      at(ctx,50,50,1,0,g=>stamp(g,k));
    });
  }
  function undo() {
    if(!steps())return;
    history.pop();notice='';sync();
  }
  function hint(){
    if(!cleared())guide(Number(game.solve(state.mask)[0]),true);
  }
  function advance() {
    if(index>=gardens.length-1)open('map');
    else select(index+1);
  }
  $('#undo').onclick=undo;
  $('#reset').onclick=()=>begin(index,true);
  $('#hint').onclick=hint;
  $('#help').onclick=()=>open('help');
  $('#choose').onclick=()=>open('map');
  $('#field').onclick=e=>{
    const c=painter.pick(e);
    if(c)move(state.mask&c.bit?state.color:c.color);
  };
  $('#field').onpointermove=e=>{
    if(e.pointerType!=='mouse'||e.buttons||cleared())return;
    const c=painter.pick(e),k=c&&!(c.bit&state.mask)?c.color:-1;
    $('#field').style.cursor=k>=0?'pointer':'default';
    if(k!==preview)guide(k);
  };
  $('#field').onpointerleave=()=>guide();
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
    const k=e.key.toLowerCase();
    if(/^[1-5]$/.test(k))move(Number(k)-1);
    if(k==='z')undo();
    if(k==='h')hint();
  });

  function miniature(el,i) {
    const g=pic(el,78,56), f=field(i);
    const xs=f.cells.map(c=>c.x), x0=Math.min(...xs), w=Math.max(...xs)-x0,h=f.cells.at(-1).y;
    const s=Math.min(70/(w+1),51/(h+1));
    for(const c of f.cells) {
      const x=39+s*(c.x-x0-w/2),y=28+s*(c.y-h/2);
      at(g,x,y,s/96,0,g=>flower(g,c.color));
      if(c.mark)star(g,x,y,s*.35,'#fffbdf');
    }
  }
  function album() {
    const bar=node(panel,'div','row book');
    for(const d of [-1,1]) {
      const b=button(bar,'','',()=>{page+=d;renderPanel();$('.book button:'+(d===1?'last':'first')+'-of-type').focus()});
      b.append($('#home svg').cloneNode(true));b.disabled=page+d<0||page+d>5;
      label(b,t('p'+Math.min(5,Math.max(0,page+d))));
      if(d===-1)node(bar,'span','',t('p'+page)+' · '+(page+1)+'/6');
    }
    const list=node(panel,'div','pages');
    for(let i=page*8;i<page*8+8;i++) {
      const {path,best}=records[i];
      const b=button(list,'plot','',()=>select(i));
      b.setAttribute('aria-current',String(i===index));
      label(b,t('level',{n:i+1})+(best?' · '+t('best',{n:best}):''));
      miniature(b,i);
      node(b,'span','',String(i+1)+(path&&!best?' ·':''));
      const ctx=pic(b,78,17);
      for(let j=0;j<3;j++)star(ctx,21+j*18,8,7,j<grade(i)?null:'#efece1','#c8bfaa');
    }
    node(panel,'p','', '★ '+stars()+' / '+gardens.length*3);
    const result=records[daily].best?' · '+t('best',{n:records[daily].best}):'';
    button(panel,'secondary',dailyText('daily')+result,()=>select(daily));
  }
  function select(i) { begin(i,false,true); }
  function rules() {
    const ctx=pic(panel,300,76);ctx.canvas.style.width='min(100%,300px)';
    for(const [x,k] of [[28,0],[225,2]]) {
      at(ctx,x,42,.52,0,g=>flower(g,k));
      at(ctx,x+46,42,.49,.16,g=>flower(g,2));
      at(ctx,x+15,19,.64,-.14,bee);
    }
    Art.shape(ctx,'M101 45Q147 60 197 43m-9 -4 9 4-6 8',null,ink,1.7);
    at(ctx,150,26,.51,.05,g=>stamp(g,2));
    for(const key of ['rule','rule2','rule3'])node(panel,'p','rule',t(key));
    if(index===daily)node(panel,'p','rule',dailyText('link'));
    button(panel,'primary',t('play'),()=>dialog.close());
  }
  function results() {
    const score=grade(index,steps()), ctx=pic(panel,276,91);
    ctx.canvas.style.width='min(100%,276px)';
    for(const side of [-1,1]) {
      at(ctx,138+side*106,62,1.1,side*1.15,Art.sprig);
      at(ctx,138+side*92,68,.4,side*.22,g=>flower(g,state.color));
    }
    for(let j=0;j<3;j++) {
      at(ctx,138+(j-1)*61,j===1?35:48,1,(j-1)*.18,g=>{
        star(g,0,0,j===1?34:26,j<score?null:'#eae4d4','#bcae97');
      });
    }
    node(panel,'p','',t('result',{n:steps(),par:target(index)}));
    node(panel,'b','',(record?t('record')+' · ':'')+t('best',{n:records[index].best}));
    const buttons=node(panel,'div','row');
    button(buttons,'secondary',t('retry'),()=>begin(index,true));
    button(buttons,'primary',t(index>=gardens.length-1?'map':'next'),advance);
  }
  function renderPanel() {
    panel.replaceChildren();
    const heading=mode==='win'?(index!==daily&&records.slice(0,daily).every(r=>r.best)?'all':grade(index,steps())===3?'perfect':'win'):mode;
    $('#heading').textContent=t(heading);
    if(mode==='map')album();
    if(mode==='help')rules();
    if(mode==='win')results();
  }
  function open(type) {
    if(type==='map')readGardens();
    clearTimeout(winTimer);mode=type;page=index===daily?0:Math.floor(index/8);
    renderPanel();
    if(!dialog.open)dialog.showModal();
    if(mode!=='map')$('#panel .primary').focus({preventScroll:true});
  }
  $('#close').onclick=()=>dialog.close();
  dialog.onclick=e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
  };
  window.addEventListener('boopland:languagechange',()=>{
    update();guide(preview);
    if(dialog.open)renderPanel();
  });
  begin(window.BooplandFeed?.pick(gardens.length) ?? index,false,false,true);
  if(!$('#petals').complete)$('#petals').addEventListener('load',()=>{
    paintStamps();
    painter.resize();
    if(dialog.open)renderPanel();
  },{once:true});
})();
