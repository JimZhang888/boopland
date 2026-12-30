/* A shift is a transaction. Only finish() commits the quote shown to the player. */
'use strict';
const Inn = (() => {
  // room, spring, meal, favourite (0 room, 1 spring, 2 meal).
  const wishes = [
    [0,0,0,0],[1,1,1,1],[0,1,1,2],[1,0,2,1],
    [1,1,2,0],[0,0,1,2],[0,1,2,1],[1,0,0,0]
  ];
  const lists = ['01','023','2314','0512','4302','5431','2650','3614',
    '1534','4620','5703','1274','6125','3470','7263','0167'];
  const rents = [13,18,23,25,27,28,29,30];
  const target = 126, reserve = 65;
  const day = s => 1+Math.floor(s.turn/2);
  const season = s => day(s)<=8 ? day(s)-1 : hash(day(s))%8;
  const costs = s => season(s)===1 ? [1,0,2] : [1,3,2];
  const credit = s => season(s)===6 ? 2 : 1;
  function hash(x) {
    let n=Math.imul(x^617,0x45d9f3b);
    n=Math.imul(n^(n>>>16),0x45d9f3b);
    return (n^(n>>>16))>>>0;
  }
  function guests(s) {
    const pool=wishes.map((_,i)=>i).filter(i=>i<6||s.stars>=(i-5)*4);
    if(s.turn>=16) return pool.sort((a,b)=>hash(8*s.turn+a)-hash(8*s.turn+b)).slice(0,4);
    const group=Array.from(lists[s.turn],Number);
    return group.map((n,i)=>{
      if(pool.includes(n))return n;
      const sub=pool.find(j=>!group.includes(j));
      group[i]=sub;
      return sub;
    });
  }
  function fresh(){
    return {turn:0,cash:24,hearts:0,stars:0,favors:0,rooms:[0,1,-1],baths:[0,1,-1]};
  }
  function plan(s){
    return {rooms:[...s.rooms],baths:[...s.baths],gift:false,meal:0,slots:[-1,-1,-1],chef:-1};
  }
  // Guests can change with the current shift's stars. Keep only real, open rooms.
  function reserved(s,prior){
    const draft=plan(s),ids=guests(s);
    if(!prior?.booking)return draft;
    const {slots,meal}=prior.booking;
    draft.slots=slots.map((id,i)=>s.rooms[i]>=0&&ids.includes(id)?id:-1);
    draft.meal=meal;
    return draft;
  }
  function reserveGuest(draft,id,room){
    const from=draft.slots.indexOf(id);
    if(from===room)draft.slots[room]=-1;
    else {
      if(from>=0)draft.slots[from]=draft.slots[room];
      draft.slots[room]=id;
    }
  }
  function quote(s,p){
    let build=0, income=0, food=0, love=0, stars=0;
    const ev=season(s), ids=guests(s), rent=rents[Math.min(7,s.turn>>1)]+(p.rooms[2]>=0?5:0);
    const visits=p.slots.map((id,i)=>{
      if(s.rooms[i]<0)build+=p.rooms[i]===-1?0:44;
      else {
        if(s.rooms[i]!==p.rooms[i])build+=ev===3?2:5;
        if(s.baths[i]!==p.baths[i])build+=ev===3?2:4;
      }
      if(id<0)return null;
      const wish=wishes[id],special=id===p.chef,meal=special?wish[2]:p.meal;
      const hits=[p.rooms[i],p.baths[i],meal].map((n,j)=>n===wish[j]);
      const score=hits.filter(Boolean).length+Number(hits[wish[3]]);
      const quiet=p.rooms[2]<0&&score>=3;
      const fee= (special?0:costs(s)[meal])+(p.gift?4:0);
      const tip=(ev===2&&hits[1]&&wish[1]===1 || ev===5&&hits[1]&&wish[1]===0)?4:0;
      // Each personality has one itinerary bonus. Crowds suit Pip, quiet suits Fluff.
      const count=p.slots.filter(n=>n>=0).length;
      const trait=[count<=2,s.turn%2===1,special,count===3,p.gift,meal===1,s.turn%2===0,s.turn%2===1][id];
      const money=[2,5,8,11,16][score]+tip+Number(trait)+(quiet?2:0)+(score===4?((ev===7?4:0)+(id>5?3:0)):0);
      const hearts=score+Number(p.gift)+(quiet?1:0)+(ev===4&&hits[2]?1:0);
      income+=money;food+=fee;love+=hearts;
      if(score===4)stars++;
      return {id,meal,fee,hits,score,quiet,trait,money,hearts};
    });
    const net=income-food-rent-build;
    return {visits,ids,rent,build,food,income,love,stars,net,after:s.cash+net,ok:build<=s.cash&&visits.some(Boolean)};
  }
  function finish(s,p){
    const q=quote(s,p);
    if(!q.ok)throw new Error('Invalid shift');
    return {turn:s.turn+1,cash:q.after,hearts:s.hearts+q.love,stars:s.stars+q.stars,
      favors:s.turn%2?0:s.favors+Number(p.chef>=0),rooms:[...p.rooms],baths:[...p.baths]};
  }
  const int=(x,l,h)=>Number.isInteger(x)&&x>=l&&x<=h;
  const three=x=>Array.isArray(x)&&x.length===3;
  function valid(s,p){
    if(!s||!p||typeof p.gift!=='boolean'||!int(s.turn,0,10000000)||!int(s.cash,0,24+s.turn*80)||!int(s.hearts,0,s.turn*18)||
       !int(s.stars,0,3*s.turn)||!int(s.favors,0,s.turn%2*credit(s)))return false;
    for(const a of [s,p]){
      if(!three(a.rooms)||!three(a.baths)||(a.rooms[2]<0)!==(a.baths[2]<0))return false;
      for(const v of [a.rooms,a.baths])if(!v.every((n,i)=>int(n,i===2?-1:0,1)))return false;
    }
    if(p.rooms[2]<0&&s.rooms[2]>=0||!int(p.meal,0,2)||!three(p.slots))return false;
    const ids=guests(s);
    if(p.booking!==undefined){
      const b=p.booking;
      if(!b||!int(b.meal,0,2)||!three(b.slots)||!b.slots.every((id,i)=>
        id===-1||(int(id,0,7)&&b.slots.indexOf(id)===i)))return false;
    }
    if(!p.slots.every((n,i)=>n===-1||ids.includes(n)&&p.slots.indexOf(n)===i&&p.rooms[i]!==-1))return false;
    if(p.chef!==-1&&(!int(p.chef,0,7)||!p.slots.includes(p.chef)||s.favors>=credit(s)))return false;
    return quote(s,p).build<=s.cash;
  }
  return {wishes,day,season,costs,credit,guests,fresh,plan,reserved,reserveGuest,quote,finish,valid,target,reserve};
})();
if(typeof module!=='undefined')module.exports=Inn;
