(() => {
  'use strict';
  const E=KeeperEngine;
  const {clamp,ease,side,point}=E;
  const $=id=>document.getElementById(id);
  const motion=matchMedia('(prefers-reduced-motion:reduce)');
  const set=(id,attrs)=>{
    const el=typeof id==='string'?$(id):id;
    for(const key in attrs) el.setAttribute(key,attrs[key]);
  };
  function node(tag,attrs,parent) {
    const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
    set(n,attrs);
    $(parent).append(n);
    return n;
  }
  // Short, irregular pencil marks stay still between frames.
  let seed=80;
  function random(n) {seed=seed*16807%2147483647;return Math.round(seed/2147483647*n);}
  for(const id of ['grassLight','grassDark']) {
    let marks='';
    for(let i=0;i<180;i++) {
      const x=random(640), y=144+random(281);
      marks+='M'+x+' '+y+'l'+random(6)+' -'+random(3)+(i%4?'':'m-4 2l-2 -3');
    }
    set(id,{d:marks});
  }
  const zones=Array.from({length:6},(_,i)=>{
    const x=32+i%3*192, y=i<3?26:134;
    const n=node('rect',{x,y,width:192,height:108,class:'zone',role:'button'},'targets');
    node('path',{d:'M'+(x+50)+' '+(y+24)+'h-16v14m0 33v14h16m92 0h16v-14m0-33v-14h-16',
      class:'bracket','pointer-events':'none'},'targets');
    node('text',{x:x+10,y:y+21,class:'letter','pointer-events':'none'},'targets').textContent='QWEASD'[i];
    return n;
  });
  const steps=Array.from({length:4},(_,i)=>node('use',{href:'#bootprint',
    transform:'translate('+(184+i*26)+' '+(418-i*10+(i%2?5:-4))+') rotate(61) scale(.65 .6)'},'footsteps'));
  for(let i=0;i<9;i++) node('path',{d:'M26 0l'+(7+i%4*3)+' 0',transform:'rotate('+(i*40+6)+')','stroke-width':i%2?2:3},'impact');

  let kit=-1;
  function dress(player) {
    if(kit===player)return;
    kit=player;
    const p=E.profiles[player];
    set('jerseyA',{'stop-color':p.shirt});
    set('jerseyB',{'stop-color':p.shirt});
    set('jerseyC',{'stop-color':p.shade});
    $('shooter').style.setProperty('--hair',p.hair);
    $('number').textContent=p.number;
    $('tie').style.display=player===1?'':'none';
    $('bandana').style.display=player>=2?'':'none';
  }
  function shoot(k,t) {
    dress(k.player);
    const run=clamp((t+k.strike)/(k.strike-1060)), plant=ease((t+1220)/200);
    const change=k.fake?ease((t-k.reveal+80)/145):1;
    const check=k.fake?Math.sin(Math.PI*clamp((t+800)/420)):0;
    const swing=ease((t+115)/115), follow=ease(t/210);
    const stride=motion.matches?0:Math.sin(run*Math.PI*5)*(1-plant);
    const d=(side(k.decoy)*(1-change)+side(k.aim)*change)*plant;
    const lift=((k.decoy<3?1:0)*(1-change)+(k.aim<3?1:0)*change);
    // Different approaches telegraph the kicker even before the plant.
    const wind=Math.sin(Math.PI*run);
    const drift=[0,-19,26,8][k.player]*wind;
    const x=194+107*ease(run)-check*10-follow*18+drift;
    const y=376-43*ease(run)-4*Math.abs(stride)+4*check+follow*14-[0,4,18,7][k.player]*wind;
    set('shooter',{transform:'translate('+x+' '+y+') scale(1.39)'});
    steps.forEach((n,i)=>set(n,{opacity:run*5>i+1?.18:0}));
    set('chest',{transform:'rotate('+(d*12-stride*5+d*follow*6)+' 0 4)'});
    set('head',{transform:'rotate('+(-d*7+stride*4)+' 0 -49)'});
    set('armR',{transform:'rotate('+(stride*26-plant*21+follow*39)+' 14 -37)'});
    set('armL',{transform:'scale(-1 1) rotate('+(-stride*26+plant*9-follow*51)+' 14 -37)'});
    const footX=-8-stride*7;
    set('plant-leg',{d:'M-8 4Q'+(-11+stride*4)+' 14 '+footX+' 25'});
    set('boot',{transform:'translate('+footX+' 25) rotate('+(d*68+stride*31)+')'});
    const ankleX=10+stride*10+plant*(1-swing)*(12+d*6)+swing*(3+follow*d*9);
    const ankleY=20-plant*(7+lift*23)*(1-swing)-follow*(18+lift*10);
    set('swing-shoe',{transform:'translate('+ankleX+' '+ankleY+') rotate('+(d*23-follow*45)+')'});
    set('swing-leg',{d:'M7 5Q'+(18+lift*9)+' '+(18-14*follow)+' '+ankleX+' '+ankleY});
    const cue=E.cue(k,t);
    $('read').style.display=cue==null?'none':'';
    if(cue==null)return;
    set('read',{transform:'translate(450 342)',opacity:t<k.reveal?.78:1});
    set('toe',{transform:'translate(-22 -3) rotate('+(side(cue)*66)+') scale(.96)'});
    set('footArrow',{d:'M0 0V-26m-9 9 9-9 9 9',transform:'translate(17 '+(cue<3?9:-16)+') rotate('+([ -42,0,42,-138,180,138 ][cue])+')',
      'stroke-dasharray':t<k.reveal?'5 5':'none'});
    set('spinArrow',{d:'M-28 0Q-1-18 29 0m-4-11 4 11-12 2',transform:'translate(0 27) scale('+k.spin+' 1)',opacity:k.spin && t>=k.reveal?1:0});
  }
  function paint(k,move,t,review,replay) {
    const reduced=motion.matches;
    shoot(k,t);
    const skin=E.keeperAt(k,move,t);
    const {pose,x,y,angle,face}=skin;
    if($('keeper').dataset.pose!==pose) {
      for(const id of ['stance','dive','jump','block']) set(id,{visibility:id===pose?'visible':'hidden'});
      $('keeper').dataset.pose=pose;
    }
    set('keeper',{transform:'translate('+x+' '+y+') rotate('+angle+') scale('+face+' 1)'});
    set('keeper-shadow',{cx:x,opacity:pose==='jump'?.13:.28,rx:pose==='dive'?79:46});
    const p=clamp(t/k.flight), ball=E.ballAt(k,t), end=t>=k.flight;
    const result=E.judge(k,move);
    const delta=clamp((t-k.flight)/220);
    // A tip contacts the outside of the gloves and spins into the net.
    if(end && result.type==='tip') {
      ball.x+=(side(k.zone)||1)*ease(delta)*22;
      ball.y-=(k.zone<3?1:-1)*ease(delta)*10;
    }
    set('ball',{transform:'translate('+ball.x+' '+ball.y+') scale('+ball.r/18+') rotate('+(reduced?0:ball.spin)+')'});
    set('motion',{transform:'translate('+ball.x+' '+ball.y+') rotate('+ball.spin+')',opacity:k.spin&&p>0&&!end?1:0});
    set('ball-shadow',{cx:ball.x,cy:377-135*p,opacity:.29-p*.18,rx:19-6*p});
    let path='';
    if(p>0 && (!end||replay||review)) {
      const from=(replay||review)?0:Math.max(0,p-.36);
      for(let i=0;i<=24;i++) {
        const pos=E.ballAt(k,(from+(p-from)*i/24)*k.flight);
        path+=(i?'L':'M')+pos.x+' '+pos.y;
      }
    }
    set('trail',{d:path,stroke:k.spin?'#a95032':'#fffdf0','stroke-width':replay||review?3:5,
      'stroke-dasharray':review||replay?'5 9':'none',opacity:review?.73:.9});
    const hit=point(k.zone);
    set('impact',{transform:'translate('+hit.x+' '+hit.y+') scale('+(1+delta*.19)+')',
      stroke:result.type==='save'?'#547044':'#ab5f43',opacity:end?1-delta*.45:0});
    const actual=move.dive&&move.dive.delta<=t?move.dive:null;
    const stepped=move.lean!=null&&t>=move.step;
    const hint=k.practice && t>=k.reveal && !actual;
    zones.forEach((z,i)=>{
      z.classList.toggle('selected',actual?.zone===i);
      z.classList.toggle('lean',!actual&&stepped&&side(move.lean)===side(i));
      z.classList.toggle('hint',hint&&i===k.zone);
      z.classList.toggle('target-result',end&&i===k.zone);
      z.classList.toggle('good-result',end&&i===k.zone&&result.type==='save');
    });
    const pct=value=>100*(value+k.strike)/(k.strike+k.flight)+'%';
    const band=E.band(k,stepped?move.lean:null);
    $('stepBand').style.width=pct(-650);
    $('strike').style.left=pct(0);
    $('window').style.left=pct(band.open);
    $('window').style.width=(band.close-band.open)/(k.strike+k.flight)*100+'%';
    $('needle').style.left=pct(Math.min(t,k.flight));
    $('attempt').hidden=!actual;
    if(actual)$('attempt').style.left=pct(actual.delta);
    $('meter').classList.toggle('now',!actual&&t>=band.open&&t<=band.close);
  }
  window.KeeperPitch={paint,zones};
})();
