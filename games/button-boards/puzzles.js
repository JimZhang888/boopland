/* Each number marks a socket, clockwise from twelve o'clock.
   Rows run bottom to top. The first piece is the carved toy itself. */
const Workshop = (() => {
  'use strict';
  const plans = [
    '714 345',
    '062 67 12 45',
    '135 01 34 56',
    '0246 70 23 56 01',
    '7135 67 01 34 56',
    '025 701 23 56 12',
    '613 56 12 34 70 45 67',
    '724 67 12 45 70 23 56',

    '036 70 23 56 123',
    '157 01 45 67 23 56 70',
    '0246 70 12 345 67 23',
    '713 67 01 34 56 12 45',
    '1357 01 23 56 701 34',
    '024 70 12 34 56 67 01',
    '146 701 234 567 12 45 67',
    '0257 67 12 45 70 23 56 01',

    '247 01 34 67 123',
    '613 56 70 23 45 67 12',
    '135 01 34 56 70 23 45',
    '0267 670 12 45 70 34',
    '035 70 23 56 01 34 67',
    '137 01 345 67 70 23 56 01',
    '0246 70 12 34 56 01 45 67',
    '137 67 01 34 56 70 23 45 12 67',

    '025 70 23 56 123',
    '136 01 34 67 45 70 23',
    '724 67 12 45 01 34 56',
    '0257 01 23 56 670 12',
    '136 70 12 45 67 23 56',
    '614 67 123 45 01 34 56 70',
    '0357 70 23 56 01 34 67 12',
    '025 70 23 56 01 34 67 12 45 70',

    '714 67 01 34 56 70 23',
    '136 01 34 67 12 45 70',
    '036 670 12 45 56 70 23 12',
    '0246 70 23 56 01 34 67 45',
    '137 01 34 67 23 56 70 12 45 67',
    '714 67 01 45 70 23 56 12 34 67',
    '036 70 23 56 01 34 67 45 70 12',
    '1357 01 34 56 70 12 45 67 23 5',

    '136 70 12 45 67 23 56 01 34 67',
    '0246 67 01 23 45 70 12 34',
    '025 01 45 67 23 56 70 12 34 67',
    '7135 70 12 34 56 67 01 23',
    '035 67 123 45 56 70 23 12 345',
    '146 01 34 67 12 45 70 23 56 01',
    '025 70 23 56 01 34 67 12 45 70',
    '7135 67 01 34 56 70 23 45 12 5'
  ];
  // Colour order, assignment by socket, key/lock and tied pairs
  const recipes = [
    ["01","111000",-1,-1],
    ["102","121202001",-1,-1],
    ["120","021011202",-1,-1],
    ["0123","221101333020",-1,-1],
    ["0312","300113212302",-1,-1],
    ["3021","310220330211",-1,-1],
    ["45123","251424353142135",-1,-1],
    ["05241","125100412055442",-1,-1],
    ["0321","122310313200",10,8],
    ["24310","340324014232110",9,4],
    ["51340","053334401514051",2,11],
    ["24053","325043450345202",10,11],
    ["16342","432163423621416",12,13],
    ["53601","155066333065101",13,11],
    ["653014","161654160445503033",11,14],
    ["134026","066031212140443236",10,8],
    ["1253","321325253511",-1,-1,7],
    ["21653","525526213316631",-1,-1,11],
    ["65214","412565462541216",-1,-1,5],
    ["43126","211666323244134",-1,-1,11,9],
    ["01625","600656012112255",14,7,3,11],
    ["410236","623310004264231164",-1,-1,12,5],
    ["602531","153150623132600256",12,16,6,4],
    ["3014256","622145266340315005413",17,20,7,3],
    ["1023","022113203301",-1,-1],
    ["13640","600336614104341",-1,-1],
    ["56213","612653315132625",-1,-1],
    ["36125","215621266535331",-1,-1,8,10],
    ["04136","416610410364303",14,11],
    ["540136","331434001641055665",-1,-1,8,6],
    ["325014","410131405350222354",15,10],
    ["6520413","331140014626430265525",18,11,19,13],
    ["61304","464336006114103",13,12,5,3],
    ["15026","262016050611255",4,14,7,11],
    ["351042","233223404455101015",3,12,8,14],
    ["506341","644301643105135065",10,17,12,8],
    ["5301426","466236154013240053215",15,14,7,5,17],
    ["4516302","205103361162024546345",16,19,13,17,5],
    ["6241503","303502650135241644612",7,17,3,15,9],
    ["4635120","126051500621233356444",4,12,16,8,10],
    ["1405263","152360202661443310545",11,16,5,7,17],
    ["620431","143423602401326016",9,11,14,4,12],
    ["0421635","365236551143460021402",4,20,9,11,17],
    ["564321","321234665144155362",6,12,16,14,10],
    ["5041623","024626261355104413305",19,13,6,8,16],
    ["0142563","566235523420613101044",17,11,15,5,3],
    ["2310654","246464565203053011123",13,11,15,19,7],
    ["6034152","554012122403654301636",13,18,16,8,10],
  ];
  function make(n, recipe=recipes[n]) {
    let [queue,colors,key=-1,lock=-1,...pairs]=recipe;
    const pins=[], boards=[], masks=Array(7).fill(0);
    for(const row of plans[n].split(' ')) {
      const slots=Array.from(row,Number), b=boards.length;
      const ids=slots.map(s=>{
        const i=pins.length,c=+colors[i];
        pins.push({i,b,s,c,above:0,twin:-1});
        masks[c]|=1<<i;
        return i;
      });
      boards.push({slots,ids,mask:ids.reduce((m,i)=>m|1<<i,0)});
    }
    for(const p of pins) {
      boards.slice(p.b+1).forEach(board=>{ if(board.slots.includes(p.s)) p.above|=board.mask });
    }
    pairs.forEach(i=>{pins[i].twin=i+1; pins[i+1].twin=i});
    const open=n>=24 && (n<32||[33,35,38,41,43,45,47].includes(n)) ? 1 : 2;
    const cap=n<6 ? 4 : (n<16||open===1||n%4===0?3:2);
    const full=(1<<pins.length)-1, order=Array.from(queue,Number);
    function state(done) {
      const left=[];
      for(const c of order) if(left.length>=open || (masks[c]&~done)) left.push(c);
      const active=left.slice(0,open);
      let waiting=0;
      for(let k=open;k<left.length;k++) waiting |= done&masks[left[k]];
      let count=0;
      for(let m=waiting;m;m&=m-1) count++;
      return {done,active,waiting,count,next:left.slice(open)};
    }
    const free=(p,d)=>!(d&1<<p.i) && !(p.above&~d);
    function reason(p,st) {
      if(!free(p,st.done)) return 'cover';
      const t=p.twin;
      if(p.i===lock && !(st.done&1<<key)) return 'key';
      if(t>=0 && !free(pins[t],st.done)) return 'tie';
      const cost=+(!st.active.includes(p.c)) + +(t>=0&&!st.active.includes(pins[t].c));
      if(cost+st.count>cap) return 'full';
      return '';
    }
    const take=(i,d)=>d|1<<i|(pins[i].twin<0?0:1<<pins[i].twin);
    function moves(st) {
      return pins.filter(p=>(p.twin<0||p.i<p.twin)&&!reason(p,st)).map(p=>p.i);
    }
    // A thread can reach a lower pin only after its covering board drops.
    // Recompute tray changes, ties, locks and stash space after each pull.
    function thread(start, sequence) {
      if (!Array.isArray(sequence) || sequence.length>3) return {why:'threadTip'};
      let projected=start;
      for (const i of sequence) {
        if (!Number.isInteger(i) || !pins[i]) return {why:'cover'};
        const why=reason(pins[i],projected);
        if (why) return {why};
        projected=state(take(i,projected.done));
      }
      return {projected};
    }
    const memo=new Map([[full,-1]]);
    function solve(d) {
      if(memo.has(d)) return memo.get(d);
      const st=state(d);
      const score=i=>(st.active.includes(pins[i].c)?10:0)+
        (boards[pins[i].b].mask & ~take(i,d)?0:4)+(i===key?2:0)+(pins[i].twin>=0?1:0);
      for(const i of moves(st).sort((a,b)=>score(b)-score(a))) {
        if(solve(take(i,d))!==null) { memo.set(d,i); return i }
      }
      memo.set(d,null); return null;
    }
    return {n,pins,boards,order,open,cap,full,key,lock,free,state,reason,take,moves,solve,thread};
  }
  return {plans,make};
})();
if(typeof module!=='undefined') module.exports=Workshop;

