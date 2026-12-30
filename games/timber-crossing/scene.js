'use strict';
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const mix=(a,b,v)=>a+(b-a)*v;
function ease(t){t=clamp(t); return t*t*(3-2*t);}

function layout(lv,w,h){
  const ratio=w/h;
  const portrait=ratio<1.03;
  const n=lv.rows.length;
  const compact=h<375&&!portrait;
  const step=portrait?[0,132,114,103,96][n]:[0,128,108,95,compact?103:88][n];
  const base=n*step;
  const height=base+(portrait?410:compact?256:286);
  const width=portrait?clamp(height*ratio,470,608):clamp(height*ratio,743,971);
  const scale=Math.min(w/width,h/height);
  const left=portrait?32+(width-470)*.14:40;
  const xs=portrait?63:342,xe=width-left-(portrait?109:142);
  const ys=base+(portrait?71:8),ye=base+(portrait?153:11);
  const top=portrait?154:compact?129:158;
  const ox=(w-width*scale)/2+left*scale,oy=(h-height*scale)/2+top*scale;
  const girder=clamp(step*.254,23,29);
  const slots=lv.planks.map(b=>({
    id:b.id,x:3*b.l,y:step*b.row+girder,w:(b.h-b.l)*3,h:step-girder-1
  }));
  return {height,width,base,step,girder,portrait,compact,scale,ox,oy,slots,xs,xe,ys,ye};
}

function drawBoard(ctx,geo,frame) {
  const I=Ink(ctx);
  const {lv, state, history, motion, clock:t, focus, hint, reduced}=frame;
  const {base,step,portrait,compact,scale,ox,oy,slots,xs,xe,ys,ye,girder}=geo;
  const {group,tint,stroke,path,box,oval,label,shade,star,post,timber,gauge,nail}=I;
  const info=Timber.measure(lv,state);
  const anim=motion?.kind==='move'?motion:null;
  const from=anim?.from??state, before=anim?Timber.measure(lv,from):info;
  const cartMove=anim?.id===-1;
  const auto=anim&&!cartMove&&from.cart!==state.cart;
  const ms=anim?.ms??2000;
  const flying=anim&&!cartMove&&ms<610;
  const fly=clamp(ms/610);
  const slide=ease((ms-(auto?660:0))/365);
  const advance=cartMove?slide:ease((ms-100)/176);
  const interim=auto?Timber.measure(lv,{mask:state.mask,cart:from.cart}):info;
  const fall=info.failure?clamp((ms-(auto?1150:cartMove?446:690))/765):0;
  const alarm=info.failure&&(auto?slide>.62:advance>.6);
  const cross=motion?.kind==='cross'?clamp(motion.ms/1850):info.won&&!anim?1:0;
  const jumpOut=cross>.095;
  const bad=motion?.kind==='wrong'?motion.id:null;
  const unitX=(xe-xs)/lv.total,unitY=(ye-ys)/lv.total;
  const font=clamp(16/scale,23,32),accent='#345e50',chili='#ad4028';
  ctx.lineCap='round';ctx.lineJoin='round';
  ctx.save();ctx.translate(ox,oy);ctx.scale(scale,scale);

  function highlight(id,x,y,w,h){
    if(id!==hint && id!==focus && id!==bad)return;
    const guide=hint===id;
    const color=guide?'#ca622c':id===bad?chili:'#305e5b';
    box(x-2,y-2,w+4,h+4,8,null,'#fff6d3',6.2);
    ctx.setLineDash(guide?[9,6]:[]);
    box(x-2,y-2,w+4,h+4,8,null,color,3.8);
    ctx.setLineDash([]);
    if(guide){
      const z=3*Math.sin(t*5);
      star(x+w-7,y+12+z,1.04);star(x+w-18,y+6,.62);
    }
  }
  function gaugeAt(r){
    const a=before.rows[r],b=interim.rows[r],d=info.rows[r];
    return {lo:mix(a.lo,b.lo,advance),hi:mix(a.hi,b.hi,advance),x:mix(mix(a.x,b.x,advance),d.x,auto?slide:0)};
  }

  const failRow=info.failure?.row;
  const reason=info.failure?.why;
  const breaking=reason==='heavy'||reason==='empty';
  const breakingRow=breaking&&failRow!=null;
  const sway=Math.sin(Math.PI*advance)*.008;
  const tilt=(reason==='left'?-1:1)*(ease(fall*1.26)*.285+.033*Math.sin(11*fall)*fall);
  const fallBy=step*.53*ease(fall*1.42);
  // Ease the whole camera out around the abutment when the top swings wide.
  if(fall&&!breaking){
    const margin=Math.abs(tilt)*(step*failRow+154);
    const gap=tilt<0?margin:portrait?Math.max(0,margin-72):0;
    const up=24*ease(fall);
    const zoom=Math.min(geo.width/(geo.width+gap),geo.height/(geo.height+up));
    ctx.translate(-32+(32+(tilt<0?gap:0))*zoom,-154+(154+up)*zoom);
    ctx.scale(zoom,zoom);
  }
  // Banks and the bridge, in a slightly steeper projection on narrow screens.
  if(!portrait)I.water(xs-50,ys+63,xe-xs+104,49,0,t);
  I.bank(-22,base+4,portrait?349:386,portrait?68:109,1);
  shade(153,base+6,189,13,.38);
  if(portrait){
    I.water(xs-34,ys+53,xe-xs+68,60,unitY/unitX*.92,t);
    I.bank(-13,ys-4,98,88,7);
  }
  I.bank(xe-20,ye-3,portrait?123:153,97,5);
  I.flag(xe+(portrait?34:42),ye-9,t,portrait?.8:1.12);
  const bridgeShoot=(x,y)=>'M'+x+' '+y;
  function pier(pos) {
    const px=xs+pos*unitX,py=ys+pos*unitY;
    group(px,py,()=>{
      shade(0,67,31,7);
      path('M-9 8l-5 56q12 5 29 0L10 6Z',I.grad(6,60,'#aa7d51','#d9af75','#b98351'),'#82613b',1.7);
      stroke('M-4 15l-3 48m13 -44l3 37','#966b43',1.5);
      box(-16,11,32,12,3,'#c99364','#8a623c',1.65);nail(6,16,2.25);nail(-6,16,2.25);
      stroke('M-23 66q7 -4 20 0t24 0 M-12 70q3 2 12 1','#6e9d91',2);
      if(lv.bell){
        const ringing=auto&&pos===info.sum&&ms>=575;
        stroke('M2 3v-30','#896035',3.25);
        I.bell(3,-31,ringing?.4*Math.sin(ms/37):-.05,1.15);
        if(ringing){
          stroke('M-17 -39l-7 -4m6 13h-10M21 -40l7 -5m-5 14l7 -1','#e18b27',3);
        }
      }
    });
  }
  let end=0;
  for(const g of lv.gaps){
    end+=g;
    if(end<lv.total)pier(end);
  }
  const shown=flying?before.sum:info.sum;
  if(shown<lv.total){
    ctx.setLineDash([6,6]);
    const gap=bridgeShoot(xs+unitX*shown,ys+unitY*shown)+'L'+xe+' '+ye;
    stroke(gap,'#fff9e1',4.75);
    stroke(gap,bad!==null?chili:'#907556',2.5);
    ctx.setLineDash([]);
    for(let k=shown;k<=lv.total;k++){
      const x=xs+k*unitX,y=ys+k*unitY;
      stroke(bridgeShoot(x,y-5)+'v10','#8e7254',2.15);
    }
  }
  function plank(pos,len){
    group(xs+unitX*pos,ys+unitY*pos,()=>{
      ctx.transform(1,unitY/unitX,0,1,0,0);
      timber(0,0,unitX*len,15,pos+83,true);
    });
  }
  let p=0;
  for(const id of history){
    if(id<0)continue;
    const l=lv.planks[id].length;
    if(p+l<=shown)plank(p,l);
    p+=l;
  }
  // Display the unfilled part of each span, not a suggested choice.
  end=0;
  if(!info.won||flying)lv.gaps.forEach((g,k)=>{
    const mid=end+g*.5;end+=g;
    if(shown>=end)return;
    const val=end-Math.max(shown,end-g);
    const active=k===(flying?before.next:info.next);
    const r=font*.75;
    const x=xs+mid*unitX+(portrait?-7:0),y=ys+mid*unitY+49;
    group(x,y,()=>{
      oval(0,1,r,r,'#fff9e8',active?accent:'#978266',active?2.7:1.8);
      label(val,0,0,font,active?(bad!==null?chili:accent):'#866f54');
      if(lv.paired){
        const one=active&&(flying?before:info).closing;
        for(const dx of one?[0]:[-5,5])oval(dx,-r-6,3.2,3.2,active?accent:'#866f54');
      }
    });
  });
  function drawPost(b){
    if(b.id===anim?.id&&flying)return;
    if(!Timber.has(state,b))return;
    const {x,y,w,h}=slots[b.id];
    const dy=breakingRow&&failRow===b.row?fallBy:0;
    const jig=bad===b.id?Math.sin(motion.ms*.06)*4:0;
    post(x+jig,y+dy,w,h-dy,b.length,dy>h*.35?-1:b.id,lv.rated&&b.row===lv.rows.length-1,b.id===focus||b.id===hint);
    if(dy>h*.35){
      const py=y+dy+4;
      stroke('M'+(x+5)+' '+py+'l10 5 7 -6 14 6 9 -4','#8a432a',2);
      for(const d of [-1,1]){
        const sx=d<0?x-3:x+w+4;
        stroke('M'+sx+' '+(py+7)+'l'+(7*d)+' -6m'+(-4*d)+' 12l'+(6*d)+' 1','#b16632',2.65);
      }
    }
    highlight(b.id,x+jig,y,w,h);
  }
  function beam(r){
    const m=gaugeAt(r);
    timber(-14,r*step,328,girder-1,r+308);
    gauge(r*step,girder,m.lo,m.hi,m.x,alarm&&failRow===r);
  }
  function atop(){
    const rx=lv.rabbit*3;
    if(state.cart){
      const ax=3*Timber.dock(lv,from.cart),bx=3*Timber.dock(lv,state.cart);
      const cx=mix(ax,bx,slide), tx=Timber.dock(lv,3-state.cart)*3,d=tx>bx?1:-1;
      const rail=3*Timber.dock(lv,1)-24;
      stroke('M'+rail+' -9h177','#72513c',4);
      stroke('M'+rail+' -10h177','#d0ab7a',1.4);
      if(!anim && !info.won && !info.failure){
        group(tx-d*22,-36,()=>{
          stroke('M-18 1Q-2 -3 20 0m-10 -10l11 10 -12 10',accent,3.6);
        },0,d,1);
      }
      shade(cx,-7,52,7);
      I.cart(cx,-8-Math.sin(slide*4*Math.PI)*1.5,(cx-ax)*.1);
      highlight(-1,cx-38,-80,76,73);
    }
    if(!jumpOut){
      shade(rx,-6,56,9,.38);
      const prep=cross>0?Math.sin(cross/.095*Math.PI/2):0;
      group(rx,-7,()=>{
        I.rabbit(0,0,compact?.76:.93,t,{fear:!!alarm, blink:Math.sin(t*1.8)>.994,look:Math.sin(advance*Math.PI)*.12});
      },0,1+.09*prep,1-.21*prep);
    }
  }
  if(info.load){
    const load=advance<.55?before.load:info.load;
    const over=load.count>load.limit;
    group(portrait?223:66,base+26,()=>{
      box(-69,-20,138,40,10,'#fffae9',over?chili:'#677966',2.4);
      for(let i=0;i<2;i++)box(-56,-10+11*i,27,9,2,'#e1ae64','#795238',1.6);
      label(load.count+' / '+load.limit,14,-1,26,over?chili:accent);
    });
  }
  function tower(){
    let first=lv.rows.length-1;
    if(failRow!=null){
      for(;first>=failRow;first--){
        lv.rows[first].forEach(drawPost);
        if(first>failRow)beam(first);
      }
      const inv=gaugeAt(failRow),pivot=(reason==='left'?inv.lo:inv.hi)*3;
      const py=step*failRow+girder;
      if(breakingRow)ctx.translate(3*Math.sin(fall*19),fallBy);
      else {
        ctx.translate(pivot,py);ctx.rotate(tilt);ctx.translate(-pivot,-py);
      }
      beam(failRow);
    }
    for(;first>=0;first--){
      lv.rows[first].forEach(drawPost);beam(first);
    }
    atop();
  }
  ctx.save();
  if(!reduced && !info.failure && anim){ctx.translate(150,base);ctx.rotate(sway);ctx.translate(-150,-base);}
  tower();ctx.restore();

  if(flying){
    const b=lv.planks[anim.id],a=slots[b.id];
    const u=ease(fly/.36),v=ease((fly-.29)/.71),bl=ease((fly-.34)/.4);
    const sx=a.x+a.w/2,sy=a.y+a.h/2;
    const target=before.sum+b.length/2;
    const x=mix(sx-13*u,xs+unitX*target,v);
    const y=mix(sy+13*u,ys+unitY*target+7,v)-Math.sin(Math.PI*v)*(reduced?0:103);
    const w=mix(a.w,unitX*b.length,bl),h=mix(a.h,15,bl);
    group(x,y,()=>{
      shade(0,h*.52,w*.72,13,.29);
      if(bl>0)timber(-w/2,-h/2,w,h,b.id+11,true);
      if(bl<1){
        const front=w*(1-bl);
        ctx.save();
        ctx.beginPath();ctx.rect(-w/2-2,-h/2-7,front+2+(1-bl)*10,h+10);ctx.clip();
        group(-w/2,-h/2,()=>post(0,0,a.w,a.h,b.length,b.id,false,true),0,front/a.w,h/a.h);
        ctx.restore();
      }
    },-.43*Math.sin(Math.PI*v)+v*Math.atan(unitY/unitX),1+u*(1-v)*.14);
  }
  if(anim&&!cartMove&&ms>=610&&ms<860){
    const puff=(ms-610)/250;
    tint(1-puff,()=>{
      for(let i=0;i<5;i++)oval(xs+unitX*info.sum+(i-2)*13*puff,ys+unitY*info.sum-15-puff*(i%2?18:29),3,2,'#bb7c42');
    });
  }
  if(jumpOut){
    // A sprung leap down to the abutment, then individual bounds on the planks.
    const a=clamp((cross-.095)/.303),v=clamp((cross-.398)/.51);
    const count=portrait?3:4;
    const stride=Math.abs(Math.sin(v*count*Math.PI));
    const spring=Math.sin(Math.PI*a),hop=spring+stride;
    const z=mix(compact?.76:.93,portrait?.63:.74,ease(a));
    const x=mix(lv.rabbit*3,xs-16,a)+v*(xe-xs+29);
    let y=mix(-7,ys-10,a*a)-spring*53+v*(ye-ys)-stride*32;
    const dance=clamp((cross-.908)/.092);
    y-=Math.sin(dance*Math.PI)*11;
    shade(x,mix(-6,ys-5,a)+v*(ye-ys),40-hop*10,6,.32);
    I.rabbit(x,y,z,t,{jump:hop,happy:cross>.903,look:hop*.12});
    if(cross>.9){
      star(x-52,y-73,1.3);star(x-32,y-98,.7);star(x+45,y-48,1);
    }
  }
  ctx.restore();
}
