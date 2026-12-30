// A run owns its random stream, so an order can be replayed exactly.
const Orchard = (() => {
  "use strict";
  const FLOWER = 5, LOOP = 6;
  // Steps, fruit varieties, order (red / blue / gold / purple / green / flowers / loops), flower bed.
  const orders = [
    [4,3,[8]], [6,3,[0,8,5]], [7,3,[5,6,6]],
    [7,3,[15,0,10]], [7,4,[0,8,0,10]], [8,4,[9,8,0,8]],
    [7,4,[0,0,10,0,0,4],"core"], [8,4,[9,9,0,0,0,4],"petal"],
    [9,4,[0,0,0,16,0,6],"cross"], [9,4,[12,0,9,0,0,6],"rain"],
    [10,4,[0,13,0,10,0,8],"gate"], [10,4,[18,0,0,0,0,8],"ring"],
    [8,4,[0,16,0,0,0,0,2]], [9,4,[0,0,15,10,0,0,2]],
    [10,4,[11,10,10,0,0,0,2]], [11,4,[0,0,0,0,0,8,3],"rain"],
    [12,4,[0,0,18,0,0,9,3],"gate"], [12,4,[0,16,0,14,0,0,3]],
    [9,5,[9,0,0,0,12]], [11,5,[0,11,0,9,8]],
    [12,5,[8,8,8,0,8]], [11,5,[0,0,0,0,18,7],"cross"],
    [12,5,[0,0,11,12,0,8],"ring"], [13,5,[0,13,0,0,12,8],"rain"],
    [12,4,[21,0,0,17,0,0,3]], [12,4,[0,0,0,0,0,12,3],"diamond"],
    [13,5,[14,0,0,0,16,0,2]], [12,5,[0,10,12,0,11,0,2]],
    [13,5,[0,0,19,0,0,10,2],"gate"], [14,5,[0,0,0,15,12,10],"wing"],
    [13,4,[14,14,14,14]], [13,5,[0,0,0,0,0,12,2],"diamond"],
    [14,5,[13,0,0,12,0,11,2],"wing"], [14,5,[0,13,0,0,15,0,3]],
    [14,5,[0,0,14,0,12,8,3],"ring"], [15,5,[16,14,0,0,0,10,3],"heart"]
  ];
  const beds = {
    core:[14,15,20,21], petal:[7,10,25,28], cross:[3,8,16,18,21,26,33],
    rain:[1,6,10,14,21,25,29,34], gate:[7,8,9,10,13,16,19,22,25,28],
    ring:[8,9,13,16,19,22,26,27], diamond:[2,3,7,10,12,17,18,23,25,28,32,33],
    wing:[0,5,7,10,14,15,20,21,25,28,30,35], heart:[7,10,12,14,15,17,19,22,26,27]
  };
  function random(s) {
    s.seed = (Math.imul(1664525,s.seed) + 1013904223) >>> 0;
    return s.seed / 4294967296;
  }
  const index = (s,arr) => arr[Math.floor(random(s)*arr.length)];
  const near = (a,b,n) => Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1;
  const square = (a,n) => [a,a+1,a+n+1,a+n];
  function squares(n) {
    const list=[];
    for(let y=0;y<n-1;y++) for(let x=0;x<n-1;x++) list.push(square(y*n+x,n));
    return list;
  }
  const seeds=[1,48318,231379,85508,76692,168383,40786,114203,662744,644791,371002,115487,70123,152677,500204,372607,482572,464619,547173,72370,45280,18190,55059,228983,393770,202214,28932,29253,404191,797403,331737,852867,761818,387522,396980,899836];
  function create(level, seed) {
    const [steps,k,target,bed]=orders[level-1] || [20,4,[]];
    const n=level && level<5 ? 5 : 6;
    const s={level,seed:seed??(level?seeds[level-1]:Math.floor(Math.random()*2**32)), n,k,
      moves:steps,steps,board:[],target,counts:Array(7).fill(0), flowers:[...(beds[bed]||[])], water:1,score:0};
    for(let i=0;i<n*n;i++) s.board.push(Math.floor(random(s)*k));
    const need = [...Array(k).keys()].filter(i=>target[i]);
    const color = need.length ? index(s,need) : Math.floor(random(s)*k);
    for(const i of index(s,squares(n))) s.board[i]=color;
    if(level===1) s.board=[
      2,1,2,0,1,
      1,0,0,1,2,
      2,0,0,2,1,
      0,2,1,1,2,
      1,2,0,2,0
    ];
    return s;
  }

  const left=(s,i)=>Math.max(0,(s.target[i]||0)-s.counts[i]);
  const won=s=>s.level>0 && s.target.every((_,i)=>!left(s,i));
  const over=s=>won(s)||s.moves===0;
  // Prefer an unfinished order, then maximize the number of flowers harvested.
  function bloom(s) {
    const {n,k,board}=s;
    let color=0;
    for(let c=1;c<k;c++) if(left(s,c)>left(s,color)) color=c;
    if(!left(s,color)) color=index(s,s.flowers.length?s.flowers.map(i=>board[i]):board);
    let best=-1, patch;
    for(const q of squares(n)) {
      const value=q.reduce((a,i)=>a+(board[i]===color?1:s.flowers.includes(i)?4:0),0);
      if(value>best && !q.every(i=>board[i]===color)) {best=value;patch=q;}
    }
    patch ||= square(0,n);
    patch.forEach(i=>board[i]=color);
    return patch;
  }
  function possible(s) {
    const {board:b,n}=s;
    return b.some((v,i)=>v===b[i+n] || (i%n<n-1 && v===b[i+1]));
  }
  function suggest(s) {
    const {board:b,n}=s;
    let best=-1, line=[];
    function walk(path) {
      const i=path.at(-1),c=b[i], loop=path.indexOf(i)<path.length-1;
      const value=(loop?40:0)+path.length+Math.min(6,left(s,c))*2+path.filter(j=>s.flowers.includes(j)).length*3;
      if(path.length>1 && value>best){best=value;line=path;}
      if(loop||path.length>=7) return;
      for(const j of [i+1,i+n,i-1,i-n]){
        if(b[j]===c && near(i,j,n) && (path.indexOf(j)<0 || path.indexOf(j)<=path.length-4)) walk([...path,j]);
      }
    }
    b.forEach((v,i)=>walk([i]));
    return line;
  }
  // Only freshly aligned rows and columns cascade. Existing lines are left for the player.
  function aligned(b,n,moved) {
    const matches=new Set();
    for(let i=0;i<b.length;i++) for(const d of [1,n]){
      if(d===1 ? i%n>n-4 : i>=n*(n-3)) continue;
      if((d===1?i%n>0:i>=n) && b[i-d]===b[i])continue;
      const run=[i,i+d,i+d*2,i+d*3];
      for(let j=i+d*4;j<b.length && (d===n||j%n!==0) && b[i]===b[j];j+=d)run.push(j);
      if(run.every(j=>b[i]===b[j]) && run.some(j=>moved[j])) run.forEach(j=>matches.add(j));
    }
    return [...matches];
  }
  const closed=p=>p.length>3 && p.indexOf(p.at(-1))<p.length-1;
  // Grid Y increases downward. A counterclockwise circuit lifts fruit
  // from the bottom. Ignore the stem before the player closes the loop.
  function gravity(path,n){
    if(!closed(path))return 1;
    let area=0;
    for(let i=path.indexOf(path.at(-1));i<path.length-1;i++){
      const a=path[i],b=path[i+1];
      area+=a%n*Math.floor(b/n)-b%n*Math.floor(a/n);
    }
    return area<0?-1:1;
  }
  function harvest(s,path) {
    const {n,board:b}=s;
    const loop=closed(path),color=b[path[0]],g=gravity(path,n);
    let take=loop?b.flatMap((v,i)=>v===color?[i]:[]):path.slice();
    if(loop) s.counts[LOOP]++;
    s.moves--;
    const waves=[];
    do {
      const before=b.slice(), oldFlowers=s.flowers.slice();
      take.forEach(i=>{s.counts[b[i]]++;b[i]=-1;});
      s.flowers=s.flowers.filter(i=>b[i]!==-1);
      s.counts[FLOWER]+=oldFlowers.length-s.flowers.length;
      const points=take.length*10*(1+waves.length)*(loop?2:1);
      s.score+=points;
      const drop=[];
      for(let x=0;x<n;x++){
        let dest=g===1?(n-1)*n+x:x;
        for(let src=dest;src>=0&&src<n*n;src-=g*n) if(b[src]!==-1){
          drop[dest]=(dest-src)/n;
          b[dest]=b[src];
          dest-=g*n;
        }
        const depth=g===1?1+Math.floor(dest/n):Math.floor(dest/n)-n;
        for(;dest>=0&&dest<n*n;dest-=g*n){
          drop[dest]=depth;
          b[dest]=Math.floor(random(s)*s.k);
        }
      }
      waves.push({before,after:b.slice(),drop,take,oldFlowers,flowers:s.flowers,points,score:s.score,counts:s.counts.slice()});
      take=aligned(b,n,drop);
    } while(take.length);
    if(!over(s)&&!possible(s)) waves.at(-1).rescue=bloom(s);
    return waves;
  }
  return {gravity,orders,create,harvest,near,won,over,left,suggest,bloom,closed,possible};
})();
if(typeof module !== "undefined") module.exports=Orchard;





