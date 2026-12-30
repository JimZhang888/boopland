'use strict';
// Coordinates use the radius of the broth. All players share the same clock and claim queue.
const RECIPES = [
  {cook:1.85, window:2.15, points:5},
  {cook:2.7, window:2.85, points:7},
  {cook:1.15, window:1.65, points:4},
  {cook:0, window:4.6, points:-6}
];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const limit=(x,min,max)=>Math.min(max,Math.max(min,x));
const texture=f=>f.type===3?'hot':f.age<f.cook?'raw':f.age<f.end?'ready':'burnt';
const leaders=values=>values.flatMap((v,i)=>v===Math.max(...values)?[i]:[]);

class Kitchen {
  constructor(humans,round,series,seed,priority=0){
    this.seed=this.rand=seed>>>0;
    this.humans=humans;
    this.round=round;
    this.series=series;
    this.time=0;
    this.left=series?20:30;
    this.priority=priority;
    this.guests=[0,1,2,3].map(i=>({
      i,fav:([0,2,1,0][i]+round)%3,score:0,streak:0,good:0,bad:0,likes:0,
      wait:i*.21+.42,aim:null,press:false,dip:null,plan:null,flight:null,notice:null,cool:0
    }));
    this.id=0;
    this.food=[];
    this.queue=[];
    this.bag=[];
    for(let i=0;i<9;i++){
      const a=i*Math.PI/4+.18,r=i===8?0:.67;
      this.add(i===7?3:[0,1,2,0,1,2,1,3,2][i],r*Math.cos(a),r*Math.sin(a),
        [1.12,.73,1.36,.32,1.07,.48,.26,0,.91][i]);
    }
  }
  random(){
    this.rand=(Math.imul(this.rand,1664525)+1013904223)>>>0;
    return this.rand/4294967296;
  }
  get double(){return (!this.series||this.round===2)&&this.left<=6}
  get bonus(){return this.round===1?6:3}
  add(type,x,y,progress){
    const rec=RECIPES[type],heat=this.round===1?1.36:1;
    this.food.push({id:++this.id,type,x,y,age:rec.cook*progress/heat,cook:rec.cook/heat,
      end:(rec.cook+rec.window)/heat,spin:this.random()*6.28,dx:0,dy:0,birth:this.time===0?-.5:this.time});
  }
  replace(){
    if(!this.bag.length){
      this.bag=[0,0,1,1,2,2,3];
      for(let i=this.bag.length-1;i>0;i--){
        const j=Math.floor(this.random()*(i+1));
        [this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]];
      }
    }
    let type=this.bag.pop();
    if(type===3&&this.food.filter(f=>f.type===3).length>=2){
      this.bag.unshift(3);
      type=this.bag.pop();
      if(type===3){type=Math.floor(this.random()*3);this.bag=[]}
    }
    let best=-1,x=0,y=0;
    for(let i=0;i<35;i++){
      const a=this.random()*6.28,r=Math.sqrt(this.random())*.79,p={x:r*Math.cos(a),y:r*Math.sin(a)};
      const gap=Math.min(...this.food.map(f=>dist(f,p)));
      if(gap>best){best=gap;x=p.x;y=p.y}
    }
    this.add(type,x,y,0);
  }
  simmer(dt){
    for(const food of this.food)food.dipping=false;
    for(let i=0;i<this.humans;i++){
      const g=this.guests[i];
      const f=g.press&&g.aim&&!g.cool?this.nearest(g.aim):null;
      if(!f||f.type===3||this.queue.some(c=>c.f===f)){g.dip=null;continue}
      if(g.dip?.id!==f.id)g.dip={id:f.id,start:this.time};
      if(this.time-g.dip.start<.12||f.dipping)continue;
      // A submerged bite cooks faster for everyone. Even two chopsticks
      // together cannot double the heat or reserve it against a rival.
      f.dipping=true;f.age+=dt*1.8;
    }
  }
  move(dt){
    const flow=(this.round===2?-.62:.295)*(this.double?1.32:1);
    for(const f of this.food){
      f.age+=dt;
      const t=this.time*2+f.spin;
      f.dx+=dt*(-f.dx*4+Math.sin(t)*.81);
      f.dy+=dt*(-f.dy*4+Math.cos(t*1.22)*.85);
      const x=f.x;
      f.x+=dt*(f.dx-f.y*flow);
      f.y+=dt*(f.dy+x*flow);
    }
    // Pressure keeps floating food apart even when the current changes direction.
    for(let pass=0;pass<2;pass++)for(const f of this.food){
      for(const b of this.food){
        if(f.id>=b.id)continue;
        const d=dist(f,b);
        if(d>=.435)continue;
        const push=(.435-d)*.5/(d||1),x=(f.x-b.x)*push,y=(f.y-b.y)*push;
        f.x+=x;f.y+=y;b.x-=x;b.y-=y;
        f.dx+=x*.65;f.dy+=y*.65;b.dx-=x*.65;b.dy-=y*.65;
      }
      const r=Math.hypot(f.x,f.y);
      if(r>.787){f.x*=.787/r;f.y*=.787/r;f.dx-=f.x*dt;f.dy-=f.y*dt}
    }
  }
  nearest(p){
    let hit=null,d=.25;
    for(const f of this.food){
      const gap=dist(f,p);
      if(gap<d&&this.time-f.birth>=.12){hit=f;d=gap}
    }
    return hit;
  }
  tryGrab(i,point){
    const g=this.guests[i];
    if(g.cool>0||!this.left||this.queue.some(c=>c.i===i))return;
    const f=this.nearest(point);
    if(!f){
      g.notice={key:'miss',at:this.time};
      g.cool=.12;return;
    }
    this.queue.push({i,f,d:dist(point,f),status:texture(f),at:this.time,double:this.double});
  }
  resolve(force=false){
    while(this.queue.length&&(force||this.time-this.queue[0].at>=.05)){
      const first=this.queue[0];
      const group=this.queue.filter(c=>c.f===first.f&&c.at-first.at<=.05+1e-8);
      // A very late claim against an already reserved bite cannot roll over to another one.
      const other=this.queue.filter(c=>c.f===first.f&&!group.includes(c));
      this.queue=this.queue.filter(c=>c.f!==first.f);
      const min=Math.min(...group.map(c=>c.d));
      const equal=group.filter(c=>c.d-min<.008);
      const win=equal.reduce((a,b)=>(a.i+4-this.priority)%4<(b.i+4-this.priority)%4?a:b);
      if(equal.length>1)this.priority=(win.i+1)%4;
      for(const c of [...group,...other]){
        if(c===win)continue;
        this.guests[c.i].notice={key:'taken',at:this.time};
        this.guests[c.i].cool=.12;
      }
      const {i,f,status}=win,g=this.guests[i];
      this.food.splice(this.food.indexOf(f),1);
      const good=status==='ready',like=good&&g.fav===f.type;
      g.streak=good?g.streak+1:0;
      const combo=good&&g.streak%3===0;
      const value=good?(RECIPES[f.type].points+(like?this.bonus:0)+(combo?4:0))*(win.double?2:1)
        :({raw:-2,burnt:-3,hot:-6})[status];
      g.score+=value;
      g.good+=Number(good);g.bad+=Number(!good);g.likes+=Number(like);
      g.notice={key:combo?'combo':like?'like':status,at:this.time,value,like};
      g.flight={...f,at:this.time,good};
      g.cool=.54;
    }
  }
  think(g,dt){
    // Rabbit predicts the next tender leaf, bear waits for high value,
    // duck rushes the nearest bite before it goes dark.
    const i=g.i;
    if(g.plan){
      const a=g.plan,f=this.food.find(f=>f.id===a.id);
      if(!f){
        g.plan=g.aim=null;g.wait=.2+this.random()*.24;return;
      }
      const u=Math.min(1,(this.time-a.start)/a.span);
      const x=i===1||i===3?1:-1,y=i===1?1:-1;
      g.aim={x:x*1.08*(1-u)+(f.x+a.ex)*u,y:y*.83*(1-u)+(f.y+a.ey)*u};
      if(u>=1){
        this.tryGrab(i,g.aim);
        g.aim=g.plan=null;
        g.wait=[0,.94,1.14,.78][i]+this.random()*.53-this.round*.115;
      }
      return;
    }
    g.wait-=dt;
    if(g.wait>0||g.cool>0)return;
    const span=[0,.53,.61,.42][i]+this.random()*.24;
    let target=null,best=-Infinity;
    for(const f of this.food){
      const eta=f.age+span,like=f.type===g.fav;
      if(f.type===3||eta<f.cook-(i===3?.15:0)||eta>f.end+(i===3?.18:0))continue;
      const utility=(i===1?(like?10:0)-Math.abs(f.cook-eta)*2:
        i===2?RECIPES[f.type].points+(like?5:0):eta-f.end-dist(f,{x:1,y:-1})) +this.random()*1.7;
      if(utility>best){best=utility;target=f}
    }
    if(!target){g.wait=.18;return}
    g.plan={id:target.id,start:this.time,span,ex:(this.random()-.5)*.23,ey:(this.random()-.5)*.23};
  }
  step(dt){
    if(!this.left)return;
    dt=Math.min(this.left,dt);
    this.time+=dt;
    this.left=Math.max(0,(this.series?20:30)-this.time);
    if(this.left<1e-7)this.left=0;
    this.simmer(dt);this.move(dt);
    for(const g of this.guests){
      g.cool=Math.max(0,g.cool-dt);
      if(g.i>=this.humans)this.think(g,dt);
    }
    this.resolve(!this.left);
    this.food=this.food.filter(f=>f.age<f.end+(f.type===3?0:1.08)||this.queue.some(c=>c.f===f));
    while(this.food.length<9)this.replace();
  }
}

