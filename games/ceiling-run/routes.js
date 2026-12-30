/* Horizontal distances are in street units. Height is independent of the viewport:
   0 at the lower track, 1 at the upper track. */
const Streets = (() => {
  'use strict';
  // b/t: lower/upper works. Capitals: long works. +/-: detour.
  // *: airborne parcel. |: pass through the central opening.
  // Each optional number sets the distance from the previous landmark.
  const routes = [
    'b t450 b430 t420',
    'b b320 t390 t320 b380',
    'b t b b270 t b',
    'B t410 B t390 b310 t',
    'b T b375 t310 t260 B t400',
    'B B390 t410 b300 T t305 B380 t',
    'b -350 b355 t b T b370',
    'b t +320 t330 b B t365 b',
    'B t370 b -310 T b380 b250 t',
    'b *320 b300 T t310 b360 t *300 t320',
    'b t B *365 b285 t250 T b380 *310',
    'B t390 +300 t300 b t255 *300 B t350 b265',
    'b |385 t390 b t |375 b365',
    'B t370 |360 b350 b230 t270 |355 t360 b280',
    'b *290 b |355 t340 B t355 +280 T b360',
    'b t245 b240 |360 t360 b240 t235 |360 b340 t260',
    'B t350 *295 t290 b255 -275 T |405 B t350',
    'b |335 t325 +260 t260 b235 T b350 |345 b335 t240 B',
    'B t345 b230 t230 *290 t265 B |380 T b345 t235 b240',
    'b -265 b260 T b340 |340 t330 +255 t270 B t330 b230 t225',
    'B t350 |335 b340 |330 t330 B b245 *315 b280 t225 b230 T',
    'b t225 b225 T b335 -260 b260 *295 b260 t220 |320 b335 T b345',
    'B |375 t335 b220 t225 *280 B t345 +250 t250 b225 |315 t335 b220 T',
    'b T b340 t225 b220 |325 t325 +250 t245 B *350 b265 t225 |325 b320 t220 B t345'
  ];
  function make(index, endless=false) {
    const items=[];
    let cursor=0, total=0, serial=0, last='';
    const speed=188+index*5;
    function place(token,gap){
      const c=token[0], lane=c.toLowerCase()==='b'?0:1;
      cursor += Number(token.slice(1)) || (last ? gap : 208);
      const box=(x,y)=>{ items.push({kind:'box',x,y,id:total++}); };
      if(c==='*'||c==='|'){
        if(c==='|') items.push({kind:'gate',x:cursor});
        box(cursor,.5);
      } else if(c==='+' || c==='-') box(cursor,c==='+'?1:0);
      else {
        const long=c===c.toUpperCase();
        items.push({kind:'block',x:cursor,y:lane,w:long?142:64});
        box(cursor-(long?42:5),1-lane);
        if(long) box(cursor+51,1-lane);
      }
      last=c;
      serial++;
    }
    if(!endless){
      const gap=[425,390,345,330,320,310,305,300,290,290,285,280,295,280,275,265,260,255,250,250,235,230,230,225][index];
      for(const token of routes[index].split(' '))place(token,gap);
    }
    function extend(x) {
      if(!endless) return;
      while(items.length && items[0].x < x-500)items.shift();
      while(cursor<x+1800){
        const chance=Math.random();
        const next=serial===0?'b':serial>9&&chance<.16?'|':serial>5&&chance<.29?'*':
          chance<.48?(Math.random()<.5?'B':'T'):(Math.random()<.5?'b':'t');
        const d=last==='|'||next==='|'?360:/[BT]/.test(last)?345:Math.max(223,335-serial*3);
        place(next, d+Math.round(Math.random()*60));
      }
    }
    extend(0);
    return {index,endless,speed,items,total,end:endless?Infinity:cursor+215,extend};
  }
  const flight=.49, reserve=.31;
  function run(level,practice=false){
    const r={level,practice,x:0,y:0,to:0,age:1,from:0,duration:0,count:0,streak:0,maxStreak:0,
      time:0,bumps:0,speed:level.speed,done:'',flips:0,hold:null,float:reserve,hover:false};
    r.flip=(hold=null)=>{
      r.hold=hold;
      r.hover=false;
      r.to=1-r.to;
      r.from=r.y;
      r.duration=flight*Math.sqrt(Math.abs(r.to-r.y));
      r.age=0;
      r.flips++;
    };
    r.release=id=>{if(id===r.hold){r.hold=null;r.hover=false}};
    r.step=(dt,emit)=>{
      level.extend(r.x);
      r.speed=level.endless?Math.min(340,214+r.x/58):level.speed;
      const next=level.items.find(i=>i.kind!=='box' && !i.hit && i.x>=r.x);
      let pace=1;
      if(next){
        const eta=(next.x-r.x)/r.speed;
        if(next.kind==='gate' && eta<.68)pace=.59;
        else if(!level.endless && level.index<3 && next.y===r.to && eta<.85)pace=.62+level.index*.1;
      }
      r.time+=dt;
      dt*=pace*(practice?.68:1);
      r.x+=r.speed*dt;
      const airborne=r.age<r.duration;
      r.hover=false;
      // Spend only the part of the step beyond the center line.
      if(airborne&&r.hold!=null&&r.float>0&&Math.abs(r.to-r.from)>=.5){
        const mid=r.duration*(Math.sqrt(.64+.4/Math.abs(r.to-r.from))-.8)/.4;
        if(r.age<=mid+1e-8&&r.age+dt>mid){
          const used=Math.min(r.float,r.age+dt-mid);
          dt-=used;r.float-=used;r.hover=true;
        }
      }
      r.age+=dt;
      if(r.age>=r.duration){
        r.y=r.to;
        if(airborne){r.float=reserve;r.hold=null;emit('land',r);}
      } else {
        const u=r.age/r.duration;
        r.y=r.from+(r.to-r.from)*u*(.8+.2*u);
      }
      for(const item of level.items){
        if(item.hit)continue;
        const dx=item.x-r.x;
        if(dx>105)break;
        if(item.kind==='box'){
          if(Math.abs(dx)<33 && Math.abs(r.y-item.y)<(item.y===.5?.24:.21)){
            item.hit=true; r.count++; r.streak++;
            r.maxStreak=Math.max(r.streak,r.maxStreak);
            emit('take',item);
          }else if(dx < -33){item.hit=true;r.streak=0;emit('miss',item);}
        } else {
          // Thin gates judge the instant the courier crosses their center line.
          const gate=item.kind==='gate';
          if(gate && dx>0)continue;
          if(!gate && Math.abs(dx)>item.w/2+9)continue;
          if(gate?r.y<.19||r.y>.81:Math.abs(r.y-item.y)<.265){
            item.hit=true;
            r.streak=0; r.bumps++;
            if(!practice)r.done='crash';
            emit('bump',item);
            if(r.done)return;
          }else if(gate)item.hit=true;
        }
      }
      if(r.x>=level.end)r.done='win';
    };
    return r;
  }
  return {make,run,flight,reserve,count:routes.length};
})();
