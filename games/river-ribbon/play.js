(()=>{
  'use strict';
  const {P,G,C,E,at,svg,shine}=Ink;
  const {defs,rabbit,ship,carrot,house,buoy,bell,handle,channel,bridge,pos,line}=RibbonArt;
  const {check,rows,project}=RiverRules;
  const levelRows=l=>rows[l.start.length-1];
  const okCount=arr=>arr.filter(Boolean).length;
  let selected=0,drag,failed=false,keyboard=false,lastArrow=null;
  const pitch=pos([1,0])[0]-pos([0,0])[0];
  const anchor=(y,s,i)=>pos(s.at(-1)?[6-y,s[i]]:[y,6-s[i]]);
  const gap=([x,y],[a,b])=>Math.hypot(x-a,y-b);
  // A bridge bend is the very same handle after its quarter turn.
  function pin(on,shared){
    const c=on?'#9c461e':'#85512e';
    const badge=C(0,1,19.5,on?'#ffd267':'#ffe4a4',c,2.6)+
       P('M-5-4L0-9 5-4M-5 5L0 10 5 5','none',c,2.8);
    return (shared?'':badge)+(on||shared?P('M-7-32L0-39 7-32M-7 32L0 39 7 32','none',c,4):'');
  }
  function guide(l,q){
    const {water,road,blocked,buoys,bells}=q;
    const miss=(p,curve,key)=>{
      const [x,y]=pos(p),[u,v]=pos(project(p,curve).point);
      return P(`M${x} ${y}L${u} ${v}`,'none','#fff9e8',6)+
        P(`M${x} ${y}L${u} ${v}`,'none',key,3.3,'stroke-dasharray="5 8"')+
        C(u,v,7,'#fff6de',key,3)+C(x,y,33,'none',key,3,'stroke-dasharray="6 6"');
    };
    const danger=l.h.flatMap((p,i)=>blocked[i]?[water,road].flatMap(curve=>{
      const near=project(p,curve);
      return near.distance<.62?[C(...pos(near.point),22,'#ec693754','#b4452e',3)]:[];
    }):[]).join('');
    // Mark only one outstanding target at a time to keep later maps legible.
    if(danger)return danger;
    const b=buoys.indexOf(false),g=bells.indexOf(false);
    return b>=0?miss(l.b[b],water,'#237693'):g>=0?miss(l.g[g],road,'#af6028'):'';
  }
  const clamp=(v,l,r)=>Math.max(l,Math.min(v,r));
  const points=(arr,draw)=>arr.map((p,i)=>G(at(...pos(p)),draw(i))).join('');
  function draw(a){
    const {t,level:l,board,done,busy,mark}=a,s=drag?.draft||a.state;
    const q=check(l,s),{water,ok,blocked,buoys,bells}=q,flip=s.at(-1),ys=levelRows(l);
    const river=water.map(pos),edit=!busy&&!done;
    // A chain on the left marks the immediate follower, not the entire river.
    const chain=edit&&l.linked?ys.slice(0,-1).map((y,i)=>{
      const rowY=pos([0,y])[1],active=i===selected;
      const cy=rowY<300?Math.min(rowY,209):Math.max(rowY,378);
      const color=active?'#296957':'#98794e';
      return G(at(62,cy),
        C(0,0,17,active?'#e2f4dc':'#fff7df',color,2)+
        P('M-4 -1v-5a4 4 0 0 1 8 0v5M0-4v8M-4 1v5a4 4 0 0 0 8 0v-5','none',color,3)+
        P('M0 18v12m-6-6 6 6 6-6','none',color,3));
    }).join(''):'';
    const rail=edit?ys.map((y,i)=>{
      const on=(selected===i||l.linked&&selected+1===i)&&(keyboard||!!drag);
      return P(line([pos([.68,y]),pos([5.32,y])]),'none',on?'#5b897e':'#a0977d',on?3:1.8,'stroke-dasharray="2 9" opacity=".76"')+
        points([1,2,3,4,5].map(x=>[x,y]),()=>C(0,0,6.5,'#fffdfa','#a39b80',1.7)+C(0,0,2,'#baac89'));
    }).join(''):'';
    let grips='',pins='',ruler='';
    const engaged=edit&&(drag||keyboard);
    if(edit){
      const spots=[...l.h,...l.b,...l.g].map(pos);
      pins=ys.map((y,i)=>{
        const p=anchor(y,s,i),[x,z]=p;
        const on=!!engaged&&selected===i;
        const shared=ys.some((r,k)=>gap(p,pos([s[k],r]))<40);
        const covered=spots.some(v=>gap(v,p)<41);
        if(on){
          ruler=G(`translate(${x} 0)`,
            P('M0 113V487','none','#fff8e2',5)+P('M0 113V487','none','#b16d28',2.6,'stroke-dasharray="4 9"')+
            [1,2,3,4,5].map(v=>C(0,pos([v,0])[0],6,'#fff3ce','#ae642c',2.5)).join(''));
        }
        // When a landmark is right on the bend, slide its handle along a
        // short leader into free space, never over a neighbouring grip.
        let offset=0;
        if(covered&&!on&&!shared){
          const avoid=[...spots,...ys.map((r,k)=>pos([s[k],r])),
            ...ys.filter(r=>r!==y).map(r=>anchor(r,s,ys.indexOf(r))),[56,288],[540,295],[300,57],[300,540]];
          const score=dx=>Math.min(...avoid.map(point=>gap([x+dx,z],point)));
          offset=[-48,48].sort((a,b)=>score(b)-score(a))[0];
          if(score(offset)<43)return '';
        }
        return G(at(x,z),(offset?P(`M0 0H${offset}`,'none','#9c652e',3):'')+
          G(at(offset,0),C(0,0,25,'transparent')+pin(on,shared)),`data-pin="${i}"`);
      }).join('');
    }
    if(edit){
      grips=ys.map((y,i)=>{
        const [x,top]=pos([s[i],y]),focus=mark?.i===i;
        const near=[...l.h,...l.b,...l.g].some(p=>Math.hypot(p[0]-s[i],p[1]-y)<.59);
        const offset=near?[48,-48].sort((a,b)=>{
          const space=off=>Math.min(...[...l.h,...l.b,...l.g].map(pt=>{
            const [px,py]=pos(pt);return Math.hypot(px-x,py-top-off);
          }),...ys.filter(y2=>y2!==y).map(y2=>Math.abs(pos([0,y2])[1]-top-off)+14));
          return space(b)-space(a);
        })[0]:0;
        let hint='';
        if(focus){
          const [dest]=pos([mark.x,y]),sign=Math.sign(dest-x);
          hint=C(dest,top,37,'#ffdd7042','#b56425',3.5,'stroke-dasharray="7 6"')+
            P(`M${x} ${top-30}Q${(x+dest)/2} ${top-78} ${dest} ${top-39}l${-sign*14}-4m${sign*14} 4l${-sign*3}-15`,'none','#ad6126',4);
        }
        return hint+G(at(x,top),(near?P(`M0 0V${offset}`,'none','#245b67',3.5):'')+
          G(at(0,offset,keyboard&&selected===i?1.14:1),handle(i===selected,focus||!!engaged&&i===selected)),`data-grab="${i}"`);
      }).join('');
    }
    const marks=points(l.h,i=>house(blocked[i],i))+
      points(l.b,i=>G('',buoy(buoys[i]&&!busy),`id="buoy${i}"`))+
      points(l.g,i=>G('',bell(bells[i]&&!busy),`id="bell${i}"`));
    const carrotEnd=done&&!busy;
    const bank=G(at(62,310),E(0,11,48,14,'#91ae6973')+P('M-36 13l-6-9m8 10-1-7m15 15 11 1m23-4 13-2','none','#6e8659',2.2))+
      G(at(537,310),E(0,11,47,15,'#aad07d80')+P('M19 18l3-6m1 6 6-7m-48 13 11 1','none','#6e8659',2.2))+
      G('translate(300 541)',P('M-41-6Q-53 10-35 17Q-20 27 29 21Q52 18 40-5','none','#89b9b8',2)+P('M-25 30q15 6 36 0m7-1 9-2','none','#6ea9ae',2.2));
    board.innerHTML=svg('0 0 600 600',defs()+bank+channel(river)+G(at(300,carrotEnd?543:54,1.16),G('',ship(),edit?'class="boat-rock"':''),'id="ship"')+
      G(busy?'':`rotate(${flip?90:-90} 300 300)`,bridge(river),'id="bridge"')+
      rail+chain+ruler+(failed&&!drag&&!mark&&edit?guide(l,q):'')+marks+pins+G(at(543,299,1.13),carrot(),carrotEnd?'opacity="0" id="carrot"':'id="carrot"')+
      G(at(carrotEnd?529:55,294,1.23),rabbit(busy),'id="bunny"')+
      (carrotEnd?shine(493,231,1.15)+shine(573,256,.95)+shine(476,265,.67)+G(at(564,290,.64,-12),carrot()):'')+
      grips+(busy?G('','','id="sparks"'):''),'id="map"');
    const controls=[
        [l.b,buoy,okCount(buoys),'b'],[l.g,bell,okCount(bells),'g'],[l.h,house,l.h.length-okCount(blocked),'h']
      ].map(([arr,draw,n,key])=>arr.length?`<span class="route-count" data-ok="${n===arr.length}" aria-label="${t(key)} ${n} / ${arr.length}">${svg('-38 -40 76 76',draw(false))} ${n}/${arr.length}</span>`:'').join('')+
        (l.flip?`<button id="turn" class="${mark?.i===ys.length?'point':''}" title="${t('turn')}" aria-label="${t('turn')}"><strong>${flip?'↷':'↶'}</strong><span class="long">${t('turn')}</span></button>`:'');
    if(a.strip.rendered!==controls){
      a.strip.innerHTML=controls;a.strip.rendered=controls;
      if(l.flip)a.$('turn').onclick=()=>turn(a);
    }
    a.button('start','tear',t('test'),t('test'));
    if(busy)a.note('tearing');
    else if(drag?.mode==='outside')a.note('cancel','bad');
    else if(ok)a.note('ready','ok');
    else if(l.linked&&drag)a.note(selected===ys.length-1?'linkedFree':'linkedHint');
    else if(drag?.mode==='bridge')a.note('slide');
    else if(mark)a.note(mark.i===ys.length?'flipTip':'follow');
    else if(failed)a.note(blocked.some(Boolean)?'hit':buoys.includes(false)?'missB':'missG','bad');
    else if(l.linked&&(!a.steps||a.i<=2))a.note(selected===ys.length-1?'linkedFree':'linkedHint');
    else if(a.i<=2)a.note('teach'+a.i);
    else if(a.i===12||a.i===13)a.note('paired');
    else if(l.flip&&a.i===24)a.note('flipTip');
    else a.note(blocked.some(Boolean)?'hit':buoys.includes(false)?'missB':'missG',blocked.some(Boolean)?'bad':'');
  }
  function move(a,next,arrow=false){
    failed=false;
    if(next.some((v,i)=>v!==a.state[i])){
      a.fx(390,.085,.048,'sine',525);
      const merge=arrow&&lastArrow===a.state;
      const base=merge?a.p.history.at(-2).state:a.state;
      a.commit(next,1,merge);
      lastArrow=arrow&&a.state!==base?a.state:null;
    }else a.draw();
  }
  function turn(a){
    if(!a.level.flip||a.locked||drag)return;
    const s=a.state.slice();s[s.length-1]^=1;move(a,s);
  }
  function bind(a){
    const board=a.board;
    board.onpointerdown=e=>{
      if(a.locked||e.button!==0||drag)return;
      const p=a.point(e),ys=levelRows(a.level),xy=[p.x,p.y];
      const grip=e.target.closest('[data-grab]'),bolt=e.target.closest('[data-pin]');
      let row=grip?+grip.dataset.grab:ys.reduce((best,y,k)=>Math.abs(pos([0,y])[1]-p.y)<Math.abs(pos([0,ys[best]])[1]-p.y)?k:best,0);
      const pins=ys.map((y,i)=>gap(xy,anchor(y,a.state,i)));
      const pivot=bolt?+bolt.dataset.pin:Math.min(...pins)<40?pins.indexOf(Math.min(...pins)):-1;
      if(!grip&&(Math.abs(pos([0,ys[row]])[1]-p.y)>55||p.x<91||p.x>509))row=-1;
      if(row<0&&pivot<0)return;
      board.setPointerCapture(e.pointerId);board.focus({preventScroll:true});
      lastArrow=null;keyboard=false;
      selected=grip?row:pivot>=0?pivot:row;
      drag={pointer:e.pointerId,draft:a.state.slice(),row,pivot,origin:p,mark:a.mark,
        mode:pivot>=0?'pending':'river',delta:grip?p.x-pos([a.state[row],0])[0]:0};
      a.fx(245,.07,.028);preview(e,false,true);
    };
    function preview(e,released=false,initial=false){
      if(drag?.pointer!==e.pointerId)return;
      const p=a.point(e),d=drag;
      const dx=p.x-d.origin.x,dy=p.y-d.origin.y;
      const outside=p.x<-12||p.y<-12||p.x>612||p.y>612;
      if(outside){
        if(d.mode!=='outside'){d.resume=d.mode;d.mode='outside';d.draft=a.state.slice();draw(a)}
        return;
      }
      if(d.mode==='outside'){d.mode=d.resume;initial=true}
      if(d.mode==='pending'&&(released||Math.hypot(dx,dy)>12)){
        const vertical=Math.abs(dy)>Math.abs(dx)||d.row<0;
        d.mode=vertical?'bridge':'river';selected=vertical?d.pivot:d.row;initial=true;
      }
      if(d.mode==='pending'){if(initial)draw(a);return}
      const i=selected;
      const value=d.mode==='bridge'?a.state[i]+(a.state.at(-1)?dy:-dy)/pitch:(p.x-64-d.delta)/pitch;
      const x=clamp(Math.round(value),1,5);
      if(!initial&&x===d.draft[i])return;
      if(a.mark&&x!==a.state[i])a.mark=null;
      d.draft=RiverRules.slide(a.state,i,x,a.level.linked);draw(a);
    }
    board.onpointermove=e=>preview(e);
    board.onpointerup=e=>{
      if(e.pointerId!==drag?.pointer)return;
      preview(e,true);const next=drag.draft;
      if(next.every((x,i)=>x===a.state[i]))a.mark=drag.mark;
      drag=null;move(a,next);
    };
    a.cancelDrag=()=>{if(drag){a.mark=drag.mark;drag=null;a.draw()}};
    window.addEventListener('blur',a.cancelDrag);
    board.onlostpointercapture=board.onpointercancel=e=>{
      if(e.pointerId===drag?.pointer)a.cancelDrag();
    };
  }
  function key(a,k){
    if(drag)return;
    if(k==='r'){turn(a);return true}
    if(!k.startsWith('arrow')&&!/^[1-5]$/.test(k))return;
    const n=a.state.length-1;
    keyboard=true;
    if(k==='arrowup'||k==='arrowdown'){
      lastArrow=null;selected=(selected+(k==='arrowup'?-1:1)+n)%n;a.draw();
    }else{
      const x=Number(k)||clamp(a.state[selected]+(k==='arrowleft'?-1:1),1,5);
      move(a,RiverRules.slide(a.state,selected,x,a.level.linked),true);
    }
    return true;
  }
  async function animate(a){
    const {ok,water,road}=check(a.level,a.state),flip=a.state.at(-1),bridge=a.$('bridge');
    const shift=(id,value)=>a.$(id).setAttribute('transform',value);
    a.fx(170,.32,.032,'triangle',770);
    await a.tween(640,p=>{
      bridge.setAttribute('transform',`rotate(${(flip?90:-90)*a.ease(p)} 300 300) translate(0 ${-12*Math.sin(Math.PI*p)})`);
    });
    if(!ok){a.fx(156,.2,.05);failed=true;return false}
    a.note('cross','ok');
    const measure=ps=>{
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',line(ps.map(pos)));const len=path.getTotalLength();
      return p=>path.getPointAtLength(p*len);
    };
    const boat=measure(water),runner=measure(road);
    // Trigger the buoy and bell when the travelling character actually passes.
    const events=[
      ...a.level.b.map((p,i)=>({id:'buoy'+i,tag:'water',place:pos(p),at:project(p,water).fraction})),
      ...a.level.g.map((p,i)=>({id:'bell'+i,tag:'road',place:pos(p),at:project(p,road).fraction}))
    ];
    const sparks=a.$('sparks');
    let last=-1;
    const duration=Math.min(2580,1680+120*(water.length-2)+90*events.length);
    await a.tween(duration,p=>{
      const u=Math.min(1,p*1.14),v=Math.max(0,(p-.09)/.91),b=boat(u),r=runner(v);
      const phase=Math.PI*8*v,j=Math.abs(Math.sin(phase));
      let burst='';
      for(const event of events){
        const wet=event.tag==='water',age=((wet?u:v)-event.at)*duration;
        if(age<0)continue;
        const el=a.$(event.id);
        if(!event.hit){
          event.hit=true;el.innerHTML=wet?buoy(true):bell(true);
          if(!a.reduced){
            if(wet)a.fx(290,.16,.03,'sine',665);
            else a.fx(1180,.32,.032,'sine',1160);
          }
        }
        const k=Math.min(age/365,1);
        if(k<1){
          const swing=Math.sin(k*2*Math.PI)*(1-k);
          el.setAttribute('transform',wet?at(0,-8*swing):at(0,0,1+.2*Math.sin(k*Math.PI),23*swing));
          burst+=G(at(...event.place),wet?
            E(0,10,19+36*k,8+15*k,'none','#328f9f',3)+E(0,10,22+28*k,5+14*k,'none','#ebfffe',3):
            shine(-20-25*k,-16-25*k,1.2)+shine(18+27*k,-13-20*k,.88)+shine(30*k,24+24*k,.7),
            `opacity="${1-k}"`);
        }else el.removeAttribute('transform');
      }
      if(burst||sparks.childElementCount)sparks.innerHTML=burst;
      shift('ship',at(b.x,b.y,1.16,6*Math.sin(u*16)));
      shift('bunny',at(r.x-7,r.y-6-19*j,1.23,-6*j));
      shift('legL',`rotate(${24*Math.sin(phase)} -12 13)`);
      shift('legR',`rotate(${-19*Math.sin(phase)} 2 13)`);
      shift('tailScarf',`rotate(${12*j} -11 -5)`);
      if(v>.93)a.$('carrot').setAttribute('opacity',(1-v)/.07);
      if(!a.reduced&&Math.floor(v*8)>last&&v<1){last=Math.floor(v*8);a.fx(212,.073,.025,'sine',124)}
    });
    return true;
  }
  const help=a=>svg('0 0 460 144',G('translate(0 1) scale(.9)',channel([[94,24],[34,80],[94,135]])+G(at(34,80,.85),handle(true)))+
    P('M124 82Q151 33 191 79l-14-2m14 2-1-15','none','#8f7344',4)+
    G('translate(230 6) scale(.9)',bridge([[0,61],[103,125],[210,61]])+G(at(103,125,.9),bell(true))+G(at(0,50,.86),rabbit())+G(at(216,54,.85),carrot())),'class="page-art"')+
    ['guide1','guide2','guide3','keys'].map(key=>`<p>${a.t(key)}</p>`).join('');
  Journal.open({
    dragging:()=>!!drag,
    supplement:{id:'linked',levels:linkedLevels.map(l=>({...l,linked:true}))},
    levels:riverLevels,draw,bind,key,help,animate,
    initial:l=>l.start.slice(),valid:(l,s)=>Array.isArray(s)&&s.length===l.start.length&&s.every((v,i)=>Number.isInteger(v)&&(i===s.length-1?v>=0&&v<=+l.flip:v>=1&&v<=5)),
    cost:(l,from,to)=>(l.linked?RiverRules.linkedMoves:RiverRules.moves)(from,to)===1?1:null,
    solved:(l,s)=>check(l,s).ok,
    reset(){drag=null;lastArrow=null;failed=false;selected=0;keyboard=false},
    hint(a){
      const i=a.state.findIndex((x,i)=>x!==a.level.answer[i]);
      if(i<0)return null;
      if(i<a.state.length-1){selected=i;lastArrow=null}
      return {i,x:a.level.answer[i]};
    },
    start(a){lastArrow=null;if(!drag)a.run()}
  });
})();
