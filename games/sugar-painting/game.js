(() => {
  'use strict';
  const $=id=>document.getElementById(id), B=BooplandI18n, t=(k,v)=>B.t('sugar.'+k,v);
  const stone=$('stone'), c=stone.getContext('2d'), bg=Glaze.slate(), modal=$('modal'), content=$('content');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const models=sugarRecipes.map(Syrup.recipe);
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other,before){
      for(const [k,v] of Object.entries(other.best||{})){
        if(/^[nm](?:[0-9]|1[01])$/.test(k)&&Number.isInteger(v)&&v<=100)next.best[k]=Math.max(next.best[k]||0,v);
      }
      for(const [k,lines] of Object.entries(other.drafts||{})){
        if((k==='free'||/^[nm](?:[0-9]|1[01])$/.test(k))&&validDrawing(lines)&&
           JSON.stringify(next.drafts[k])===JSON.stringify(before.drafts?.[k]))next.drafts[k]=lines;
      }
      if(!Number.isSafeInteger(other.balance)||!Array.isArray(other.owns))return;
      let coins=other.balance+next.balance-(before.balance||0);
      for(let i=1;i<costs.length;i++){
        if(other.owns[i]===true){
          if(next.owns[i]&&!before.owns?.[i])coins+=costs[i];
          next.owns[i]=true;
        }
      }
      if(Number.isSafeInteger(coins)&&coins>=0)next.balance=coins;
      for(const k of ['sales','express'])if(Number.isSafeInteger(other[k]))next[k]=other[k]+Math.max(0,next[k]-(before[k]||0));
      if(other.special===calendar())next.special=other.special;
      if(Array.isArray(other.archive)&&other.archive.every(v=>v&&validDrawing(v.lines)&&validXY(v.stick)&&Glaze.tones[v.tone])){
        const item=next.archive[0];
        const made=item&&JSON.stringify(item)!==JSON.stringify(before.archive?.[0]);
        next.archive=made?[item,...other.archive].slice(0,12):other.archive.slice(0,12);
      }
    }
  });
  const costs=[0,22,35,26,40];
  const key='boopland-sugar-painting-1';
  let unable=false;
  const state={id:0,master:false,tone:0,balance:0,sales:0,express:0,best:{},owns:[true,false,false,false,false],archive:[],drafts:{},special:''};
  const validXY=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&p[0]>=0&&p[0]<=400&&p[1]>=0&&p[1]<=400;
  const validDrawing=list=>Array.isArray(list)&&list.length<=90&&list.every(l=>Array.isArray(l)&&l.length&&l.length<=1301&&
    l.every(p=>validXY(p)&&Number.isFinite(p[2])&&p[2]>=5&&p[2]<=16));
  try {
    const data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key));
    if(data && typeof data==='object' && !Array.isArray(data)){
      if(Number.isInteger(data.id)&&data.id>=-1&&data.id<models.length)state.id=data.id;
      state.master=data.master===true;
      for(const k of ['balance','sales','express','special'])
        if(Number.isSafeInteger(data[k])&&data[k]>=0)state[k]=data[k];
      if(Array.isArray(data.owns))state.owns=state.owns.map((v,i)=>v||data.owns[i]===true);
      if(Number.isInteger(data.tone)&&Glaze.tones[data.tone]&&state.owns[data.tone])state.tone=data.tone;
      const orderKey=k=>/^[nm](?:[0-9]|1[01])$/.test(k);
      for(const [k,n] of Object.entries(data.best||{}))
        if(orderKey(k)&&Number.isInteger(n)&&n>=0&&n<=100)state.best[k]=n;
      for(const [k,lines] of Object.entries(data.drafts||{}))
        if((k==='free'||orderKey(k))&&validDrawing(lines))state.drafts[k]=lines;
      if(Array.isArray(data.archive))state.archive=data.archive.filter(item=>item&&validDrawing(item.lines)&&
        validXY(item.stick)&&Number.isInteger(item.tone)&&Glaze.tones[item.tone]&&Number.isInteger(item.id)&&
        item.id>=-1&&item.id<models.length).slice(0,12);
    }
  } catch { unable=true; }
  if (window.BooplandFeed) state.id = window.BooplandFeed.pick(models.length);
  const draftId=()=>state.id===-1?'free':(state.master?'m':'n')+state.id;
  const model=()=>models[state.id], name=id=>id<0?t('free'):t('r'+id);
  const calendar=()=>{
    const d=new Date();
    return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
  };
  const expressId=()=>((state.express||0)*5+3)%models.length;
  const strokeLimit=()=>sugarRecipes[expressId()].length;
  const special=id=>calendar()%models.length===id && state.special!==calendar();
  let lines=state.drafts[draftId()]||[],redo=[],stick=null,pointer=null,pen=null,strokes=null;
  let fragment=null,shifts=[];
  let warning='',flagged=[],poured=0,lastTime=0,cooling=0,peel=null,frame=0,modalPage=null,assessment=null;
  const cache=document.createElement('canvas');
  cache.width=cache.height=800;
  const ink=cache.getContext('2d');
  ink.scale(2,2);
  c.scale(2,2);

  function persist(){
    if(lines.length)state.drafts[draftId()]=lines;else delete state.drafts[draftId()];
    try{(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify(state));unable=false;}catch{unable=true;}
  }
  function degrees(score){return score>=96?3:score>=88?2:score?1:0;}
  function stars(score){const n=degrees(score);return '★'.repeat(n)+'☆'.repeat(3-n);}
  const goal=expert=>t('limit',{a:expert?94:80,b:expert?88:69});
  function status(){
    const id=state.id, free=id<0, express=id===expressId();
    $('orders').setAttribute('aria-pressed',String(!free));$('free').setAttribute('aria-pressed',String(free));
    $('balance').textContent=state.balance;
    $('serial').textContent=free?t('album')+' · '+state.archive.length+'/12':(special(id)?t('bonus'):t(state.master?'master':'normal'))+' · '+(id+1)+'/12';
    $('name').textContent=name(id);
    $('best').textContent=free?'':express?'✎ '+lines.length+'/'+strokeLimit():stars(state.best[draftId()]);
    $('meter').hidden=free;
    const progress=assessment?.cover||0;
    $('percent').textContent=progress+'%';$('fill').style.width=progress+'%';
    $('act').textContent=t(stick?'lift':'insert');
    $('lift').disabled=!lines.length||!!peel;
    $('undo').disabled=!lines.length||!!peel;
    $('again').disabled=!redo.length||!!stick||!!peel;
    $('clean').disabled=!lines.length||!!peel;
    for(const button of document.querySelectorAll('nav button, .topbar button'))button.disabled=!!peel;
    $('tips').className=warning?'warn':'';
    $('tips').textContent=warning?t(warning):stick?t(flagged.length?'fuse':'place'):free?t('pour'):!lines.length?t('draw'):(
      t('outline')+' '+progress+'/'+(state.master?94:80)+'% · '+t('tidy')+' '+assessment.clean+'/'+(state.master?88:69)+'%');
    stone.setAttribute('aria-label',$('tips').textContent);
    Glaze.portrait($('sketch'),sugarRecipes[id],state.tone);
  }
  function refresh(write=true){
    if(write)persist();
    assessment=Syrup.assess(lines,model(),null,state.master);
    strokes=Syrup.mesh(lines);
    ink.clearRect(0,0,400,400);
    lines.forEach(line=>Glaze.thread(ink,line,state.tone));
    status();render();
  }
  function render(){
    if(!frame)frame=requestAnimationFrame(paint);
  }
  function paint(now){
    frame=0;
    c.drawImage(bg,0,0,400,400);
    if(!peel)Glaze.trace(c,state.id,state.master);
    if(peel){
      const fraction=reduced.matches?1:Math.min(1,(now-peel.time)/920);
      const rise=Math.sin(fraction*Math.PI/2);
      lines.forEach((line,i)=>{if(!peel.check.held.has(i))Glaze.thread(c,line,state.tone);});
      c.save();c.translate(200,200-19*rise);c.rotate(-.06*rise);c.scale(1+.025*rise,1+.025*rise);c.translate(-200,-200);
      c.shadowColor='#6b45273a'; c.shadowBlur=15*rise;c.shadowOffsetY=24*rise;
      Glaze.bamboo(c,stick);
      if(!peel.check.loose)c.drawImage(cache,0,0,400,400);
      else {c.shadowColor='transparent';lines.forEach((l,i)=>{if(peel.check.held.has(i))Glaze.thread(c,l,state.tone);});}
      c.restore();
      if(fraction>=1)settle(peel.check);else render();
      return;
    }
    if(stick)Glaze.bamboo(c,stick);
    if(fragment?.moved){
      c.save();c.globalAlpha=.18;c.drawImage(cache,0,0,400,400);c.restore();
      const {moved,group}=fragment;
      moved.forEach((line,i)=>Glaze.thread(c,line,state.tone,group.has(i)));
      const linked=Syrup.touching(moved,group,fragment.pinned);
      for(const i of group){
        const line=moved[i],[x,y]=line[Math.floor(line.length/2)];
        c.beginPath();c.arc(x,y,14,0,Math.PI*2);
        c.strokeStyle=linked?'#277550':'#af3d28';c.lineWidth=2.5;c.stroke();
      }
      return;
    }
    c.drawImage(cache,0,0,400,400);
    if(flagged.length){
      c.save();c.strokeStyle='#af3d28';c.lineWidth=2;
      for(const i of flagged){
        const line=lines[i], [x,y]=line[Math.floor(line.length/2)];
        c.beginPath();c.arc(x,y,14,0,Math.PI*2);c.stroke();
      } c.restore();
    }
    const tone=state.tone;
    if(pen){
      Glaze.thread(c,pen,tone,true);
      const [x,y,w]=pen.at(-1);
      Glaze.oval(c,x,y,w/2+2,w/2+2,Glaze.tones[tone][1]);
      Glaze.oval(c,x,y-1,w/2,w/2,Glaze.tones[tone][3]);
      Glaze.spoon(c,x,y,.72,tone,x<285);
    } else if(!lines.length) {
      const [x,y]=model()?sugarRecipes[state.id][0][0]:[161,235];
      // Keep the ladle on the outside of the guide.
      Glaze.oval(c,x,y,9,9,'#fffcf2');
      Glaze.oval(c,x,y,6.4,6.4,Glaze.tones[tone][2]);
      Glaze.spoon(c,x,y,Math.min(.91,(y-12)/118),tone,x<130||x>275?x<130:state.id!==0);
    } else if(cooling>now && !stick && !reduced.matches){
      c.save();c.globalAlpha=Math.min(1,(cooling-now)/430);Glaze.thread(c,lines.at(-1),tone,true);c.restore();render();
    }
  }

  function point(e){
    const box=stone.getBoundingClientRect(),clamp=x=>Math.max(15,Math.min(385,Math.round(x)));
    return [clamp((e.clientX-box.left)*400/box.width),clamp((e.clientY-box.top)*400/box.height)];
  }
  function add(e,first=false){
    let p=point(e);
    const previous=pen.at(-1), assistance=state.owns[3]?21:14;
    const match=model()?.near(p,state.master ? assistance*.55 : assistance);
    if(match) {
      const weight=state.owns[3] ? .83 : .66;
      p=p.map((v,i)=>Math.round(v+(match.p[i]-v)*weight));
    }
    // A short pull towards existing edges helps fingers join tiny endpoints.
    const joint=strokes.near(p,first?10:5);
    if(first&&joint)p=joint.p.slice(0,2).map(Math.round);
    const distance=first?0:Syrup.dist(p,previous);
    if(!first&&(distance<1.8||pen.length>=1300))return;
    const speed=distance/Math.max(3,e.timeStamp-lastTime);
    poured+=distance;
    if(poured>10000)return;
    const width=first?10:Math.round(previous[2]*.4+(6+9/(1+speed*3.2))*.6);
    pen.push([...p,width]);lastTime=e.timeStamp;
    render();
  }
  function markLoose(){
    const held=Syrup.attached(strokes,stick);
    flagged=Array.from(lines.keys()).filter(i=>!held.has(i));
    status();render();
  }
  function positionFragment(e){
    const p=point(e),dx=p[0]-fragment.at[0],dy=p[1]-fragment.at[1];
    fragment.moved=Math.hypot(dx,dy)<5?null:Syrup.slide(lines,fragment.group,dx,dy);
    render();
  }
  function down(e){
    if(pointer!==null||peel||e.button!==0||modal.open)return;
    e.preventDefault();
    if(stick){
      const near=strokes.near(point(e),28);
      if(!near)return;
      if(!flagged.includes(near.i)){
        stick=near.p.slice(0,2);markLoose();return;
      }
      pointer=e.pointerId;stone.setPointerCapture(pointer);
      fragment={at:point(e),root:near.p.slice(0,2),group:Syrup.attached(strokes,near.p),
        pinned:Syrup.mesh(lines.filter((_,i)=>!flagged.includes(i)))};
      render();return;
    }
    poured=lines.reduce((n,l)=>n+Syrup.length(l),0);
    if(lines.length>=90||lines.reduce((n,l)=>n+l.length,0)>5000||poured>=10000){
      warning='cap';status();return;
    }
    pointer=e.pointerId;stone.setPointerCapture(pointer);
    pen=[];flagged=[];warning='';add(e,true);
  }
  function move(e){
    if(e.pointerId!==pointer)return;
    if(fragment){positionFragment(e);return}
    const events=e.getCoalescedEvents?.();
    if(events?.length)events.forEach(ev=>add(ev));else add(e);
  }
  function release(e){
    if(pointer===null||(e && e.pointerId!==pointer))return;
    if(fragment){
      const id=pointer;pointer=null;
      if(e?.type==='pointerup'){
        positionFragment(e);
        if(!fragment.moved)stick=fragment.root;
        else if(fragment.moved!==lines){
          shifts.push({before:lines.slice(),after:fragment.moved.slice()});
          if(shifts.length>32)shifts.shift();
          lines=fragment.moved;redo=[];
        }
      }
      fragment=null;
      if(stone.hasPointerCapture(id))stone.releasePointerCapture(id);
      refresh();markLoose();return;
    }
    if(e?.type==='pointerup')add(e);
    const id=pointer;pointer=null;
    if(stone.hasPointerCapture(id))stone.releasePointerCapture(id);
    const last=pen.at(-1);
    let edge=strokes.near(last,11)?.p;
    if(pen.length>6&&Syrup.dist(pen[0],last)<=13)edge=pen[0];
    if(edge)pen.push([Math.round(edge[0]),Math.round(edge[1]),last[2]]);
    lines.push(pen);redo=[];pen=null;cooling=performance.now()+450;refresh();
  }
  stone.onpointerdown=down;stone.onpointermove=move;
  stone.onpointerup=stone.onpointercancel=stone.onlostpointercapture=release;
  stone.oncontextmenu=e=>e.preventDefault();
  window.addEventListener('pagehide',()=>{release();persist();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)release();});
  function reset(clearRedo=true){
    shifts=[];lines=[];warning='';flagged=[];stick=null;peel=null;cooling=0;if(clearRedo)redo=[];
  }
  function select(id,master=false){
    release();persist();reset();state.id=id;state.master=master;
    lines=state.drafts[draftId()]||[];modal.close();refresh();
  }
  $('undo').onclick=()=>{
    if(pen||peel||fragment)return;
    if(stick)stick=null;
    else if(shifts.at(-1)?.after.length===lines.length){
      const change=shifts.pop();lines=change.before.slice();redo.push(change);
    }else if(lines.length)redo.push(lines.pop());
    flagged=[];warning='';cooling=0;refresh();
  };
  $('again').onclick=()=>{
    if(!pen&&!stick&&!peel&&redo.length){
      const edit=redo.pop();
      if(edit.after){lines=edit.after.slice();shifts.push(edit)}
      else lines.push(edit);
      flagged=[];warning='';refresh();
    }
  };
  $('clean').onclick=()=>{if(!pen&&!peel)show('clear');};
  $('lift').onclick=()=>{
    if(pen||peel||fragment||!lines.length)return;
    if(!stick){
      const bottom=strokes.pts.reduce((current,{p})=>p[1]-.18*Math.abs(p[0]-200)>current[1]-.18*Math.abs(current[0]-200)?p:current,strokes.pts[0].p);
      stick=bottom.slice(0,2);warning='';markLoose();
    } else {
      const check=Syrup.assess(lines,model(),stick,state.master);
      peel={time:performance.now(),check};
    }
    status();render();
  };
  function settle(check){
    peel=null;
    if(!check.win){
      flagged=Array.from(lines.keys()).filter(i=>!check.held.has(i));
      warning=check.loose?'fix':!model()?'little':check.clean<(state.master?88:69)?'mess':'miss';
      stick=null;status();render();return;
    }
    const id=state.id,daily=special(id);
    let money=0;
    const rush=id===expressId()&&lines.length<=strokeLimit();
    if(id>=0){
      const amount=6+Math.floor(id/3)*2+degrees(check.score)*2+(state.owns[4]?3:0);
      money=amount*(state.master?2:1)*(daily?2:1)+(rush?9:0);
      if(rush)state.express=(state.express||0)+1;
      if(daily)state.special=calendar();
      state.balance+=money;state.sales++;
      state.best[draftId()]=Math.max(state.best[draftId()]||0,check.score);
    }
    const item={id,lines,stick,tone:state.tone,score:check.score,cover:check.cover,clean:check.clean,money,daily,rush};
    state.archive.unshift(item);state.archive=state.archive.slice(0,12);
    reset();refresh();show('sold',item);
  }

  // Each panel is rebuilt when the shared language changes, without replaying payouts.
  function el(type,parent,cls='',text=''){
    const node=document.createElement(type);node.className=cls;node.textContent=text;parent.append(node);return node;
  }
  const action=(parent,title,fn,cls='')=>{const btn=el('button',parent,cls,title);btn.onclick=fn;return btn;};
  function picture(parent,lines,tone,size,stick){
    const can=el('canvas',parent);
    can.width=can.height=size;
    Glaze.portrait(can,lines,tone,stick);return can;
  }
  function show(which,data){
    release();modalPage=[which,data];content.replaceChildren();
    const title=k=>$('modalName').textContent=t(k);
    title(which);
    const text=(s,cls)=>el('p',content,cls,s),row=()=>el('div',content,'actions');
    if(which==='help'){
      text(t('guide'));text(t('pieces'));text(t('rules'));
      for(const level of [false,true])text(t(level?'master':'normal')+' · '+goal(level));
    }else if(which==='clear'){
      const group=row();
      action(group,t('close'),()=>modal.close());
      action(group,t('clear'),()=>{reset();modal.close();refresh();},'primary');
    }else if(which==='orders'){
      const master=data??state.master;
      const tabs=row();
      for(const k of [false,true])action(tabs,t(k?'master':'normal'),()=>show('orders',k),master===k?'primary':'');
      text(goal(master));
      const cards=el('div',content,'cards');
      sugarRecipes.forEach((template,i)=>{
        const k=(master?'m':'n')+i;
        const btn=action(cards,'',()=>select(i,master),draftId()===k?'selected':'');
        picture(btn,template,state.tone,160);
        el('span',btn,'',name(i)+(state.drafts[k]?' ✎':''));
        el('em',btn,'',stars(state.best[k]));
        if(special(i))el('small',btn,'dailyBonus',t('bonus'));
        if(i===expressId())el('small',btn,'',t('rush')+' +9');
      });
    }else if(which==='album'){
      text(t(state.archive.length?'kept':'empty'));
      const cards=el('div',content,'cards');
      for(const item of state.archive){
        const btn=action(cards,'',()=>show('save',item));
        picture(btn,item.lines,item.tone,160,item.stick);
        el('span',btn,'',name(item.id));
      }
    }else if(which==='stall'){
      text(t('sales',{n:state.sales})+'　◉ '+state.balance,'earn');
      text(t('offer',{n:strokeLimit()}),'pro');
      action(content,t('rush')+' · '+name(expressId())+' ✎ '+strokeLimit()+' →',()=>select(expressId(),state.master),'primary');
      ['gold','rose','jade','steady','package'].forEach((k,i)=>{
        const owns=state.owns[i],active=i===state.tone||i>=3&&owns;
        const btn=action(content,'',()=>{
          if(!state.owns[i]){
            if(state.balance<costs[i])return;
            state.balance-=costs[i];state.owns[i]=true;
          }
          if(i<3)state.tone=i;
          refresh();show('stall');
        },active?'option selected':'option');
        if(i<3)el('i',btn).style.background=Glaze.tones[i][2];
        else el('b',btn,'',i===3?'◎':'✿');
        el('span',btn,'',t(k));const price=el('b',btn,'',owns?(active?'✓':'○'):costs[i]);
        if(!owns)el('i',price,'coin');
        btn.disabled=(!owns&&state.balance<costs[i])||(i>=3&&owns);
      });
    }else if(which==='sold'||which==='save'){
      const item=data;
      if(which==='save')$('modalName').textContent=name(item.id);
      else if(item.id<0)title('save');
      const canvas=picture(content,item.lines,item.tone,800,item.stick);
      canvas.className='preview';
      if(item.id>=0){
        text(stars(item.score)+'　'+item.score+'/100','earn');
        text(t('outline')+' '+item.cover+'% · '+t('tidy')+' '+item.clean+'%','result');
        text((item.daily?t('bonus')+'　':'')+'◉ +'+item.money,'earn');
        if(item.rush)text('✓ '+t('rush')+' +9','pro');
      }
      const group=row();
      if(which==='save'){
        action(group,t('album'),()=>show('album'));
        action(group,'↓ PNG',()=>{
          const png=document.createElement('canvas');png.width=png.height=1000;
          const g=png.getContext('2d');g.fillStyle='#fcf2df';g.fillRect(0,0,1000,1000);g.drawImage(canvas,55,55,890,890);
          const link=document.createElement('a');link.href=png.toDataURL();link.download='sugar-'+Date.now()+'.png';link.click();
        },'primary');
      }else{
        action(group,t('retry'),()=>modal.close());
        if(item.id>=0){
          const next=(item.id+1)%models.length;
          action(group,next?t('next'):'↻ '+t(state.master?'master':'normal')+' 1',()=>select(next,state.master),'primary');
        }
        else action(group,t('album'),()=>show('album'),'primary');
      }
    }
    if(unable)text(t('lost'));
    if(!modal.open)modal.showModal();modal.scrollTop=0;
  }
  for(const id of ['orders','album','stall','help'])$(id).onclick=()=>show(id);
  $('funds').onclick=()=>show('stall');
  $('free').onclick=()=>select(-1);
  $('close').onclick=()=>modal.close();
  modal.onclick=e=>{
    if(e.target!==modal)return;
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  };
  window.BooplandDay?.onChange(()=>{
    status();
    if(!modal.open||modalPage?.[0]!=='orders')return;
    content.querySelector('.dailyBonus')?.remove();
    const i=calendar()%models.length;
    const card=content.querySelectorAll('.cards button')[i];
    if(card&&special(i))el('small',card,'dailyBonus',t('bonus'));
  });
  window.addEventListener('boopland:languagechange',()=>{status();if(modal.open)show(...modalPage);});
  window.addEventListener('keydown',e=>{
    if(modal.open||pen||peel)return;
    if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){e.preventDefault();$(e.shiftKey||e.key.toLowerCase()==='y'?'again':'undo').click();}
    if(e.key==='Escape'&&stick)$('undo').click();
  });
  refresh(false);
})();