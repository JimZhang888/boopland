/* One 20 ms tick is the only unit in the kitchen. Storage contains input, never
   the animation state. Replaying to a tick also restores the queue and locks. */
(function (root) {
  'use strict';
  const HZ = 50, END = 10 * HZ, MAX = 5;
  const names = ['toast','egg','coffee','tray','pack','serve'];
  const plans = [
    [0,1,2,3,4,5], [2,3,0,1,5,4], [3,1,4,0,2,5], [4,0,5,2,3,1]
  ];
  // Ingredients, portions, kitchen, crew target for a gold stamp.
  const menu = [
    ['01',1,0,2], ['02',1,1,2], ['012',1,0,3],
    ['11',1,2,1], ['0',2,1,2], ['12',2,0,3],
    ['001',1,3,2], ['02',2,2,3], ['1',3,1,3],
    ['012',2,3,4], ['011',2,2,4], ['002',2,0,4]
  ];
  const duration = [77,81,87,13,39,19];
  function order(level, free) {
    const [items,goal,layout,par] = level < 0 ? [free.items, Infinity, free.layout, 0] : menu[level];
    const slots = plans[layout];
    const places = names.map((_,i) => [slots.indexOf(i)%3,Math.floor(slots.indexOf(i)/3)]);
    const need = [0,1,2].map(i=>items.split(i).length-1);
    return {items,goal,layout,par,places,slots,need};
  }
  function open(recipe, tracks) {
    const team = tracks.map((commands,i) => ({
      id:i+1, commands, read:0, queue:[], x:1, y:.5, dx:1, dy:.5, face:1,
      state:'idle', target:-1, since:0, until:0, hand:-1, notice:null, behind:0
    }));
    return {recipe,team,tick:0,stock:[0,0,0],taken:[[],[],[]],locks:Array(6).fill(null),
      boxes:[],served:0,events:[],done:0};
  }
  function event(w,c,key,item,by=0) {
    const e = {tick:w.tick,id:c.id,key,item,by};
    w.events.push(e);
    if (['busy','taken','empty','full','missing','extra','unused'].includes(key)) c.notice=e;
  }
  function walk(w,c,target) {
    c.target=target;
    [c.dx,c.dy]=w.recipe.places[target];
    c.ox=c.x; c.oy=c.y;
    if(c.dx!==c.x) c.face=Math.sign(c.dx-c.x);
    c.state='walk'; c.since=w.tick; c.behind=0;
    c.until = w.tick + Math.round(13 + 12*Math.abs(c.dx-c.x) + 18*Math.abs(c.dy-c.y));
  }
  function idle(c) {
    c.state='idle'; c.target=-1; c.behind=0;
  }
  function finish(w,c) {
    const i=c.target;
    w.locks[i]=null;
    if(i<3) {
      c.hand=i;
      event(w,c,'cooked',i);
      walk(w,c,3);
      return;
    }
    if(i===3) {
      w.stock[c.hand]++;
      event(w,c,'plated',c.hand);
      c.hand=-1;
    } else if(i===4) {
      c.hand=4;
      event(w,c,'packed',i);
    } else {
      w.served++;
      c.hand=-1;
      event(w,c,'served',i);
      if(w.served===w.recipe.goal) w.done=w.tick;
    }
    idle(c);
  }
  function arrive(w,c) {
    const i=c.target, {goal,need}=w.recipe;
    const reject=(key,item=i,by)=>{event(w,c,key,item,by); idle(c)};
    if(c.hand===4 && i!==5) return reject('full');
    if(i<3) {
      if(!need[i]) return reject('unused');
      if(w.taken[i].length>=need[i]*goal) return reject('taken',i,w.taken[i].at(-1));
    }
    if(i===5 && c.hand!==4) return reject('empty');
    if(i===4 && w.boxes.length>=goal) return reject('extra',4,w.boxes.at(-1));
    const lock=w.locks[i];
    if(lock) {
      if(c.behind!==lock.id) event(w,c,'busy',i,lock.id);
      c.behind=lock.id;
      return;
    }
    if(i===4) {
      const lack=need.findIndex((n,j)=>w.stock[j]<n);
      if(lack!==-1) {
        if(c.notice?.key!=='missing'||c.notice.item!==lack) event(w,c,'missing',lack);
        return;
      }
      need.forEach((n,j)=>w.stock[j]-=n);
      w.boxes.push(c.id);
    }
    if(i<3) w.taken[i].push(c.id);
    c.state='work'; c.behind=0; c.since=w.tick; c.until=w.tick+duration[i];
    c.notice=null;
    w.locks[i]=c;
    event(w,c,'start',i);
  }
  function step(w) {
    if(w.tick>=END || w.done) return;
    // Release every finished job before any requests at this instant.
    for(const c of w.team) if(c.state==='work' && c.until===w.tick) finish(w,c);
    if(!w.done) {
      for(const c of w.team) {
        while(c.commands[c.read]?.[0]===w.tick) c.queue.push(c.commands[c.read++][1]);
        if(c.state==='idle' && c.queue.length) {
          c.notice=null;
          walk(w,c,c.queue.shift());
        }
        if(c.state==='walk') {
          const t=(w.tick-c.since)/(c.until-c.since);
          c.x=c.ox+(c.dx-c.ox)*t; c.y=c.oy+(c.dy-c.oy)*t;
          if(w.tick===c.until) { c.state='wait'; c.since=w.tick; }
        }
      }
      // FIFO by arrival tick, then by original chef number (also on retake).
      w.team.filter(c=>c.state==='wait').sort((a,b)=>a.since-b.since || a.id-b.id)
        .forEach(c=>arrive(w,c));
    }
    w.tick++;
    // Work finishing exactly on the 10.00 second boundary counts.
    if(w.tick===END && !w.done) {
      for(const c of w.team) if(c.state==='work' && c.until===END) finish(w,c);
    }
  }
  function simulate(recipe,tracks,limit=END) {
    const w=open(recipe,tracks);
    while(w.tick<limit && w.tick<END && !w.done) step(w);
    return w;
  }
  function validTracks(tracks) {
    return Array.isArray(tracks) && tracks.length<=MAX && tracks.every(commands =>
      Array.isArray(commands) && commands.length<=24 &&
      commands.every((entry,j)=>Array.isArray(entry) && entry.length===2 &&
        Number.isInteger(entry[0]) && entry[0]>=0 && entry[0]<END &&
        (!j||commands[j-1][0]<=entry[0]) && [0,1,2,4,5].includes(entry[1])));
  }
  // Reorder stops without changing the clock, or slide a suffix of the
  // recording as a unit. A preview never mutates a live chef's command queue.
  function tune(commands,index,op) {
    if(!validTracks([commands])||!Number.isInteger(index)||index<0||index>=commands.length)return null;
    const list=commands.map(entry=>entry.slice());
    if(op==='swap'){
      if(!index||list[index-1][1]===list[index][1])return null;
      [list[index-1][1],list[index][1]]=[list[index][1],list[index-1][1]];
    }else{
      const gap=list[index][0]-(list[index-1]?.[0]||0);
      const delta=op==='later'?Math.min(10,END-1-list.at(-1)[0]):op==='earlier'?-Math.min(10,gap):0;
      if(!delta)return null;
      for(let i=index;i<list.length;i++)list[i][0]+=delta;
    }
    return list;
  }
  root.Breakfast={tune,HZ,END,MAX,names,menu,plans,order,open,step,simulate,validTracks};
})(typeof window==='undefined'?module.exports:window);
