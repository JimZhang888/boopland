(()=>{
  'use strict';
  const {P,C,G,R,E,at,T,svg,many,shine,tick}=Ink;
  const {defs,sun,parasol,cart,flower,quilt,pup,books,roof,floor,roofs}=StreetArt;
  const {satisfied,possible,steps,shadow,futures}=StreetRules;
  const allowed=(l,from,to)=>!l.adjacent||Math.abs(from-to)===1;
  const residents=n=>n===3?[cart,flower,quilt,pup]:[cart,flower,books,quilt,pup];
  let time=0,peek=0,reader=-1,src=-1,hover=-1,focus=-1,drag=null,note='',plans,last=-1;
  const names=new Map([[cart,'ice'],[flower,'sunflower'],[books,'cat'],[quilt,'laundry'],[pup,'dog']]);
  const base=463;
  function layout(h){
    const gap=666/(h.length*2),scale=gap/100;
    const lot=j=>52+(2*j+1)*gap;
    return {gap,scale,lot,res:i=>52+2*i*gap,y:j=>base-h[j]*scale*76};
  }
  const match=(s,d)=>s.h.every((v,i)=>v===d[i]);
  const canMove=s=>s.day===0||match(s,s.base);
  const ready=(s,l)=>possible(s.h,l.days[s.day])&&(!s.day||!canMove(s));
  // The wish card for a past day must be shown with the street at that time.
  function dayLayout(a,day){
    if(day>=a.state.day)return a.state.h;
    for(let i=a.p.history.length-1;i>=0;i--){
      const s=a.p.history[i].state;
      if(s.day===day)return s.h;
    }
    return a.state.base;
  }
  function transfer(h,from,to){
    const next=h.slice();next[from]--;next[to]++;return next;
  }
  function destination(a){
    if(a.locked||peek!==a.state.day||src<0||!canMove(a.state))return -1;
    return hover!==src&&hover>=0&&allowed(a.level,src,hover)&&a.state.h[hover]<a.level.max?hover:-1;
  }
  function heights(a){
    const to=destination(a);
    return to<0?dayLayout(a,peek):transfer(a.state.h,src,to);
  }
  const noon=x=>`translate(${x} ${67+Math.pow((385-x)/335,2)*42}) scale(1.17)`;
  const label=(t,p)=>t(p?'pm':'am');
  const wish=(t,spec,ok,lit,small=false)=>{
    const shade=spec%2;
    return R(-63,-65,126,130,24,lit?'#fff4d6':'#fffdf4',ok?'#65835c':'#b58465',lit?3.7:2.25)+
      (lit?R(-54,-56,108,112,17,'none','#d39749',1.6,'stroke-dasharray="4 7"'):'')+
      T(0,-22,small?26:28,label(t,spec>>1),lit?'#8f5528':'#5a5045')+
      G(at(-5,20,shade?.84:.72),shade?parasol():sun())+(ok?tick(46,48,1.45):G(at(46,48),C(0,0,18,'#b95b3e','#fffaf2',3)+P('M0-10v10m0 7v1','none','#fff8e9',5)));
  };
  function reaction(item,shaded,active,happy){
    // Small actions show the actual light. The sign below remains the request.
    if(item===cart&&!shaded)return G(at(3,-42),P('M-4-3Q0 9 3 2Q6-5 10-1','none','#ffe8ca',3)+
      P('M6 3C6 9 0 13 5 15C12 15 7 6 6 3Z','#fbebcc','#a57550',1.05),'class="drip"');
    if(item===pup&&shaded)return G(at(13,-54),C(0,0,2.5,'#fff9eb','#816e5d',1.3)+
      C(6,-8,3.8,'#fff9eb','#816e5d',1.35)+E(16,-19,8,6,'#fff9eb','#816e5d',1.6),'class="dream"');
    if(item===quilt&&shaded)return P('M-18-15q-6 11 0 11t0-11m27-1q-6 9 0 9t0-9','#a1d5e3','#608398',1.45,'class="drip"');
    if(active&&happy&&item===books)return shine(34,-55,.9);
    return '';
  }
  // Keep every shadow tip on the ground while the sun traverses the page.
  function solarArc(a,sunEl,from,to,p){
    const x=684-598*(from+(to-from)*p),svg=sunEl.ownerSVGElement;
    if(!svg||!sunEl.isConnected)return;
    sunEl.setAttribute('transform',noon(x));
    svg.querySelector('#met').setAttribute('opacity',Math.min(1,Math.max(0,(Math.abs(x-385)-85)/50)));
    const h=heights(a),{gap,lot,scale}=layout(h);
    const slopes=a.level.days[peek].sun;
    const factor=(385-x)/299*(1+slopes[x>385?0:1]);
    for(const e of svg.querySelectorAll('[data-shadow]')){
      const j=+e.dataset.shadow,b=lot(j),dest=Math.max(17,Math.min(753,b+gap*factor*h[j]));
      e.children[0].setAttribute('d',`M${b} ${base-h[j]*scale*76}L${dest} ${base}H${b}Z`);
      e.children[1].setAttribute('d',`M${b} ${base}H${dest}`);
      e.children[2].setAttribute('d',`M${dest} ${base-17}v28`);
    }
  }
  function draw(a){
    const {board,level:l,t,state:s,mark,done,busy}=a;
    const h=heights(a),to=destination(a),preview=to!==-1,n=h.length,{gap,scale,lot,res,y}=layout(h),list=residents(n);
    const day=l.days[peek],results=satisfied(h,day),future=s.day!==peek;
    const previous=preview?satisfied(s.h,day):results;
    const group=results.filter(Boolean).length;
    board.dataset.heights=h.join(',');
    board.dataset.sceneDay=String(peek+1);
    board.dataset.preview=preview?'true':'false';
    const all=group===results.length;
    const long=day.sun[time],sx=time?86:684;
    const edit=!done&&!busy&&!future;
    const looking=reader!==-1&&!busy;
    const causes=looking?StreetRules.blockers(h,reader,time,long):[];
    const request=i=>t(day.w[i]%2?'needsShade':'needsSun',{who:t(names.get(list[i])),when:label(t,day.w[i]>>1)});
    const arrow=(j,dest)=>G(at(lot(j),dest?y(j)-85*scale:y(j)-97*scale,1,dest?0:180),
      P('M0-17V17M-14 3L0 19 14 3','none','#fff6dc',14)+P('M0-17V17M-14 3L0 19 14 3','none','#b45f2e',7));
    let towers='',people='',wishes='',shadows='',hits='',signs='';
    for(let j=0;j<n;j++){
      const height=h[j],x=lot(j),k=scale,grab=src===j,marked=!preview&&(mark?.from===j||mark?.to===j);
      const legal=edit&&src!==-1&&!grab&&allowed(l,src,j)&&s.h[j]<l.max;
      const atBase=G(at(x,base),E(0,5,46*k,8,'#6b4e272c')+P(`M${-42*k} 0h${84*k}`,'none','#987a4b',4));
      const length=gap*(long?2:1)*height*(time?1:-1);
      const dx=Math.min(753,Math.max(17,x+length));
      if(height){
        shadows+=G('',P(`M${x} ${base-height*k*76}L${dx} ${base}H${x}Z`,'#60778b34','none')+
          P(`M${x} ${base}L${dx} ${base}`,'none','#506b8996',18)+
          P(`M${dx} ${base-17}v28`,'none','#546c83',3.7),`data-shadow="${j}"`);
      }
      towers+=atBase;
      if(causes.includes(j)){
        towers+=R(x-gap*.49,y(j)-61*k,gap*.98,base-y(j)+72*k,14,'#91c4d450','#326e89',3.4,'data-shades="'+j+'"');
        // Follow the light back to every contributing roof, even behind a nearer one.
        const px=res(reader),py=base-137,tip=y(j)-64*k;
        const d=`M${x} ${tip}Q${(x+px)/2} ${Math.min(tip,py)-92} ${px} ${py-16}`;
        signs+=P(d,'none','#fffbed',6)+P(d,'none','#347695',3.3,'stroke-dasharray="5 8"')+
          C(x,tip,6,'#467c91','#fffcef',2);
      }
      if((grab||marked||hover===j||focus===j||last===j||legal)&&edit){
        const high=to===j?'#447946':hover===j&&!legal&&!grab?'#b94536':grab?'#497657':marked?'#ad6127':legal?'#73935d':'#9b8155';
        towers+=R(x-gap*.49,y(j)-62*k,gap*.98,base-y(j)+75*k,14,to===j?'#e2f0ae6b':'#fff1b633',high,grab||marked||to===j?4:2.5,'stroke-dasharray="8 8"');
      }
      if(legal&&!preview&&!marked){
        signs+=G(at(x,y(j)-80*k,k),C(0,0,17,'#fffbed','#6f8b52',2.4)+P('M-7 0H7M0-7V7','none','#568050',3.6));
      }
      if(preview&&grab){
        // The fine line is the former roof height. The rest of the street already
        // shows the heights and light that will be committed on release.
        signs+=P(`M${x-37*k} ${y(j)-76*k}h${74*k}`,'none','#826f54',3,'stroke-dasharray="6 6"');
      }
      const isDragged=drag?.moving&&grab&&!preview;
      if(height){
        towers+=G(at(x,base,k),many(height,i=>G(`translate(0 ${-76*i})`,floor(j,i),
           `data-floor="${i}"${i===height-1&&isDragged?' opacity=".4"':''}`))+
          G(`translate(0 ${-76*height})`,roof(j),isDragged?'opacity=".45"':''),`data-tower="${j}"${to===j?' opacity=".83"':''}`);
      }else{
        towers+=G(at(x,base-28,k),R(-40,-33,80,61,9,'#ffe9b549','#987748',2.5,'stroke-dasharray="7 6"')+
          P('M-12 0H12M0-12V12','none','#957341',4));
      }
      towers+=G(at(x,base+34),C(0,0,22,grab?'#56784d':'#fff4dc',grab?'#375b37':'#b38c55',2.4)+T(0,10,29,height,grab?'#fff9de':'#5d4833'));
      if(marked)signs+=arrow(j,mark.to===j);
      const grabTop=src<0?Math.min(y(j)-69*k,base-105*k):132;
      if(edit)hits+=R(x-gap*.58,grabTop,gap*1.16,base-grabTop+57*k,0,'transparent','none',0,`data-grab="${j}"`);
    }
    list.forEach((item,i)=>{
      const x=res(i),shaded=shadow(h,i,time,long),lit=(day.w[i]>>1)===time;
      const k=Math.min(1.23,scale*1.1);
      const mode=item===pup&&shaded?'snore':(item===quilt||item===flower)&&!shaded?'sway':'';
      const art=G(at(x,base,k),E(0,2,41,6,shaded?'#57658180':'#9e784634')+
        G('',item(results[i]),`class="${mode}"`)+reaction(item,shaded,lit,results[i]));
      people+=(!shaded?C(x,base-50,74,'url(#glint)'):'')+art+
        (shaded?G(at(x,base-137,.64),parasol()):
        G('',shine(x-26,base-136,.88)+shine(x+14,base-126,1.05),'class="warm"'));
      const cx=79+i*612/n,cy=604;
      if(looking&&reader===i){
        const tint=causes.length?'#347695':'#ba6c22';
        wishes+=R(cx-69,cy-70,138,141,26,'none',tint,4.4)+
          P(`M${x} 475Q${x} 512 ${cx} 533`,'none',tint,4);
        if(!causes.length)signs+=G(at(x,base-181,.67),sun());
      }
      if(previous[i]!==results[i]){
        const col=results[i]?'#40814c':'#b84c33';
        wishes+=R(cx-69,cy-70,138,141,28,'none',col,4.2,'stroke-dasharray="8 7" data-change="true"');
      }
      wishes+=P(`M${x} 479Q${x} 510 ${cx} 537`,'none','#a68b64',2.7,'stroke-dasharray="3 8"')+
        G(at(cx,cy,n===3?1.04:.98),wish(t,day.w[i],results[i],lit),`data-tap="${i}" role="button" aria-label="${request(i)}" aria-pressed="${looking&&reader===i}" tabindex="${busy?-1:0}"`);
    });
    const sky=P('M86 109Q376 14 684 109','none','#bc9758',2.3,'stroke-dasharray="3 12" opacity=".48"')+
      G(noon(sx),sun(true,time),'id="sun"')+
      G(at(385,67),R(-75,-32,150,64,28,'#fffaf0','#caba91',2.2)+T(0,11,32,`${group} / ${n+1}`,all?'#4a794b':'#86613a')+(all?tick(71,-20,1.25):''),'id="met"');
    const ground=P('M12 462Q220 458 390 464T758 462','none','#9f8e65',3.3)+
      P('M11 473Q120 480 215 473T510 472T760 474','none','#c2b078',2.1,'opacity=".65"');
    const lift=drag?.moving&&!preview?G(at(drag.x,drag.y,scale),
      floor(src,s.h[src]-1)+G('translate(0 -76)',roof(src)),'id="lift" pointer-events="none" opacity=".82"'):'';
    board.innerHTML=svg('0 0 770 700',defs()+sky+ground+shadows+towers+people+wishes+signs+hits+lift);
    const bar=(l.days.length>1?many(l.days.length,i=>`<button class="mini ${i===peek?'sel':''}" data-day="${i}" aria-pressed="${i===peek}" aria-label="${t('day',{n:i+1})}">${i<s.day?a.icon('done'):''}${t('d',{n:i+1})}</button>`):'')+
       many(2,i=>`<button data-time="${i}" aria-pressed="${i===time}">${label(t,i)}${day.sun[i]?' ×2':''}</button>`);
    if(a.strip.rendered!==bar){a.strip.innerHTML=bar;a.strip.rendered=bar}
    const back=mark?.back&&!future;
    const retry=!future&&(back||(!canMove(s)&&!ready(s,l)));
    const start=future?'backDay':retry?(back&&mark.days>0?(mark.days===1?'yesterday':'earlier'):'retry'):s.day===l.days.length-1?'finish':'advance';
    const text=t(start,{n:back?s.day+1-mark.days:s.day+1});
    a.button('start',future||retry?'undo':start==='advance'?'next':'done',text,text);
    if(busy)a.note(l.days.length>1?'watchDay':'pass','',{n:peek+1});
    else if(looking)a.note('explain',results[reader]?'ok':'bad',{
      wish:request(reader),light:causes.length?t('blockers',{n:causes.length}):t('openSky')
    });
    else if(peek<s.day)a.note('review','ok',{n:peek+1});
    else if(drag?.outside)a.note('cancel');
    else if(preview)a.note('preview',all?'ok':'',{from:src+1,to:to+1,count:group,total:n+1});
    else if(hover>=0&&hover!==src&&src!==-1&&!allowed(l,src,hover))a.note('nearby','bad');
    else if(hover>=0&&hover!==src&&src!==-1&&s.h[hover]>=l.max)a.note('full','bad',{n:l.max});
    else if(future)a.note('looking','',{n:peek+1});
    else if(note)a.note(note,'bad',{n:l.max});
    else if(mark?.back)a.note(mark.days?'dead':'again','bad',{n:s.day+1-mark.days});
    else if(mark)a.note('follow');
    else if(ready(s,l))a.note('good','ok');
    else if(src>=0)a.note(l.adjacent?'nearby':'drop','',{n:l.max});
    else if(!canMove(s))a.note('one','bad');
    else if(s.day)a.note('later');
    else if(l.adjacent)a.note('nearby');
    else if(a.i===0&&match(s,l.start))a.note('teach');
    else if(a.i===1)a.note('teach2');
    else if(day.sun.includes(1))a.note('doubled');
    else a.note(l.days.length>1?'plan':'move','',{n:l.max});
  }
  function inspect(a,which){
    if(a.busy||drag)return;
    peek=which;reader=src=hover=focus=-1;note='';last=-1;a.fx(260,.11,.03);a.draw();
  }
  function sunset(a,to,who=-1){
    reader=reader===who?-1:who;
    if(reader>=0){src=hover=focus=last=-1}
    const before=time;time=to;
    note='';a.draw();
    if(before!==time){
      const current=a.$('sun');
      a.tween(450,p=>solarArc(a,current,before,to,a.ease(p)));
    }
  }
  function select(a,j){
    reader=-1;
    if(j===src){src=-1;note='';a.draw();return}
    if(!canMove(a.state)){note='one';a.draw();return}
    if(!a.state.h[j]){note='empty';a.draw();return}
    src=j;note='';last=-1;a.fx(470,.1,.035,'triangle',630);a.draw();
  }
  function place(a,j){
    const s=a.state;last=hover=-1;
    if(src===j||j<0){src=-1;note='';a.draw();return}
    if(src<0||!canMove(s))return;
    if(!allowed(a.level,src,j)){note='nearby';a.fx(160,.14);a.draw();return}
    if(s.h[j]>=a.level.max){note='full';a.fx(160,.14);a.draw();return}
    const from=src,h=transfer(s.h,from,j);src=-1;note='';last=j;
    a.fx(320,.19,.07,'triangle',83);a.commit({...s,h});
    const el=a.board.querySelector(`[data-tower="${j}"]`);
    if(!a.reduced&&el){
      // Settle just the newly placed storey and roof. The lower floors stay put.
      for(const part of [el.lastElementChild,el.lastElementChild.previousElementSibling]){
        part.animate([{translate:'0 -23px'},{translate:'0 3px',offset:.74},{translate:'0 0'}],
          {duration:223,easing:'ease-out'});
      }
    }
  }
  function bind(a){
    a.strip.onclick=e=>{
      const b=e.target.closest('button');if(!b||a.busy||drag)return;
      if(b.hasAttribute('data-day'))inspect(a,+b.dataset.day);
      else sunset(a,+b.dataset.time);
    };
    const board=a.board;
    function trace(i){
      const t=a.level.days[peek].w[i]>>1;
      sunset(a,t,i);
    }
    board.addEventListener('keydown',e=>{
      const sign=e.target.closest('[data-tap]');
      if(sign&&(e.key===' '||e.key==='Enter')&&!a.busy&&!drag&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.isComposing&&e.keyCode!==229){
        e.preventDefault();e.stopPropagation();
        if(e.repeat)return;
        const i=+sign.dataset.tap;trace(i);
        board.querySelector(`[data-tap="${i}"]`).focus({preventScroll:true});
      }
    });
    const outside=p=>p.x<0||p.x>770||p.y<0||p.y>524;
    function target(p){
      if(outside(p))return -1;
      const h=a.state.h,{gap,lot}=layout(h);
      const j=Math.round((p.x-52-gap)/(gap*2));
      return j>=0&&j<h.length&&Math.abs(p.x-lot(j))<.91*gap?j:-1;
    }
    function cancel(){drag=null;src=hover=-1;note='';a.draw()}
    board.onpointerdown=e=>{
      if(a.busy||e.button||drag)return;
      const button=e.target.closest('[data-tap]');
      if(button){trace(+button.dataset.tap);return}
      if(a.locked||peek!==a.state.day)return;
      const el=e.target.closest('[data-grab]');
      if(!el){if(src>=0)cancel();return}
      const j=+el.dataset.grab,p=a.point(e),fresh=src<0;
      reader=focus=-1;board.setPointerCapture(e.pointerId);board.focus({preventScroll:true});
      if(fresh)select(a,j);
      if(src<0)return;
      drag={id:e.pointerId,j,fresh,start:p,x:p.x,y:p.y};
      if(!fresh&&src!==j){hover=j;draw(a)}
    };
    board.onpointermove=e=>{
      if(!drag){
        if(src>=0&&!a.locked&&e.pointerType==='mouse'){
          const el=e.target.closest('[data-grab]'),j=el?+el.dataset.grab:-1;
          if(hover!==j){hover=j;draw(a)}
        }
        return;
      }
      if(drag.id!==e.pointerId)return;
      const p=a.point(e);if(!drag.moving&&Math.hypot(p.x-drag.start.x,p.y-drag.start.y)<15)return;
      const j=target(p),away=outside(p);
      const changed=!drag.moving||j!==hover||away!==drag.outside;
      hover=j;drag.moving=true;drag.outside=away;
      drag.x=Math.min(710,Math.max(60,p.x));drag.y=Math.min(474,Math.max(178,p.y-23));
      if(changed)draw(a);
      else a.$('lift')?.setAttribute('transform',at(drag.x,drag.y,layout(a.state.h).scale));
    };
    board.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      const {j,moving,fresh,start}=drag,p=a.point(e),over=target(p);drag=null;hover=-1;
      if(outside(p))cancel();
      // Very quick transfers can arrive as just down and up, without a move.
      else if(moving||Math.hypot(p.x-start.x,p.y-start.y)>=15)place(a,over);
      else if(!fresh)place(a,j);
    };
    board.onpointerleave=()=>{if(!drag&&hover>=0&&src>=0){hover=-1;draw(a)}};
    board.onlostpointercapture=board.onpointercancel=e=>{if(e.pointerId===drag?.id)cancel()};
    a.cancelDrag=()=>{if(drag)cancel()};
    window.addEventListener('blur',a.cancelDrag);
  }
  function key(a,k){
    if(drag)return;
    if(k==='arrowup'||k==='arrowdown'){sunset(a,1-time);return true}
    if(k==='escape'){inspect(a,a.state.day);return true}
    if(/^[123]$/.test(k)&&+k<=a.level.days.length){inspect(a,+k-1);return true}
    if(a.done||peek!==a.state.day)return;
    const n=a.state.h.length;
    if(k==='arrowleft'||k==='arrowright'){
      reader=-1;focus=focus<0?0:(focus+n+(k==='arrowright'?1:-1))%n;
      hover=src>=0?focus:-1;a.draw();return true;
    }
    if(k===' '){
      focus=Math.max(0,focus);if(src<0)select(a,focus);else place(a,focus);return true;
    }
  }
  function hint(a){
    const s=a.state;peek=s.day;reader=src=hover=focus=-1;note='';
    if(ready(s,a.level)&&plans[s.day].some(v=>match(s,v)))return null;
    const distance=(a1,b1)=>StreetRules.distance(a.level,a1,b1);
    const options=state=>plans[state.day].filter(v=>!state.day||distance(v,state.base)===1);
    const pool=options(s).sort((x,y)=>distance(x,s.h)-distance(y,s.h));
    if(!pool.length||!canMove(s)){
      // Walk back to the latest morning from which a complete schedule exists.
      // This also handles an unwinnable day 3 that was caused on day 1.
      const log=a.p.history;
      for(let i=log.length-2;i>=0;i--){
        const old=log[i].state;
        if(canMove(old)&&options(old).length)return {back:true,steps:log.length-1-i,days:s.day-old.day};
      }
      return null;
    }
    return StreetRules.nextLift(a.level,s.h,pool[0]);
  }
  function start(a){
    if(drag)return;
    const s=a.state;
    if(s.day!==peek){inspect(a,s.day);return}
    reader=-1;
    if(a.mark?.back){
      a.rewind(a.mark.steps);a.mark=hint(a);a.draw();return;
    }
    if(!canMove(s)&&!ready(s,a.level)){a.$('undo').click();return}
    if(!ready(s,a.level)){note='notYet';a.fx(171,.23);a.draw();return}
    reader=src=focus=hover=last=-1;note='';a.run();
  }
  async function animate(a){
    const s=a.state,l=a.level;reader=-1;
    a.fx(416,.23,.022,'sine',800);
    for(let day=a.done?0:s.day;day<=s.day;day++){
      peek=day;
      for(let i=0;i<2;i++){
        time=i;a.draw();
        const el=a.$('sun');
        await a.tween(660,p=>solarArc(a,el,i/2,(i+1)/2,a.ease(p)));
      }
    }
    if(s.day===l.days.length-1)return true;
    time=0;peek=s.day+1;
    return {day:peek,h:s.h.slice(),base:s.h.slice()};
  }
  function help(a){
    return svg('0 0 460 151',G(at(138,141,.72),floor(1,0)+G('translate(0 -76)',roof(1)))+
      P('M134 86L42 140H134Z','#55658140','none')+G(at(42,138,.92),cart(true))+G(at(386,56,.95),sun(true))+
      P('M325 48H206m20-16-20 16 20 14','none','#b68c4b',3.5,'stroke-dasharray="8 6"')+
      G(at(263,94,.78),parasol())+G(at(385,138,.66),flower(true)),'class="page-art"')+
     ['guide1','guide2','guide3','keys'].map(k=>`<p>${a.t(k)}</p>`).join('');
  }
  Journal.open({
    dragging:()=>!!drag,review:true,reviewing:a=>reader>=0||peek<a.state.day,
    supplement:{id:'adjacent',levels:adjacentLevels},
    levels:streetLevels,bind,draw,key,help,animate,start,hint,
    initial:l=>({day:0,h:l.start.slice(),base:l.start.slice()}),
    valid(l,s){
      if(!s||!Number.isInteger(s.day)||!l.days[s.day])return false;
      if(![s.h,s.base].every(h=>Array.isArray(h)&&h.length===l.start.length&&h.every(n=>Number.isInteger(n)&&n>=0&&n<=l.max)&&StreetRules.total(h)===StreetRules.total(l.start)))return false;
      return s.day?possible(s.base,l.days[s.day-1])&&StreetRules.distance(l,s.base,s.h)<=1:steps(s.base,l.start)===0;
    },
    cost(l,from,to){
      if(from.day===to.day)
        return canMove(from)&&steps(from.base,to.base)===0&&StreetRules.distance(l,from.h,to.h)===1?1:null;
      return to.day===from.day+1&&ready(from,l)&&match(to,from.h)&&canMove(to)?0:null;
    },
    solved:(l,s)=>s.day===l.days.length-1&&ready(s,l),
    reset(a,undo=false){if(!undo)time=0;peek=a.state.day;reader=src=focus=hover=last=-1;drag=null;note='';plans=futures(a.level)}
  });
})();
