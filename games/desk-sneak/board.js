/* Each move is simultaneous. The marks shown at turn t are exactly the
   test for the landing square at t+1, including the patrol's new position. */
const Desk = (() => {
  "use strict";
  const dir = [[0,-1],[1,0],[0,1],[-1,0],[0,0]];
  const lamp = (x,y,aim,r=6) => ({path:[[x,y]],aim,r});
  const patrol = (x,y,dx,dy,n,aim,r=5) => ({
    path:Array.from({length:2*n-2},(_,i)=>{
      const k = Math.min(i,2*n-2-i);
      return [x+k*dx,y+k*dy];
    }), aim,r
  });
  // Maps run from the back left corner. Numbers are book heights,
  // = is a ruler, ~ the gap under it, and D a drawer with a second exit.
  const plans = [
    [["11..E",".....",".C.*.","S...."], lamp(3,0,"WWEENS")],
    [["..*..","C.1.C",".....","..C..","S...E"], patrol(1,2,1,0,3,"NEES")],
    [["..C..E",".11.C.","..11..","C...1*","S..C.."], lamp(2,1,"EENWWWNN"), lamp(4,0,"ESSE")],
    [["S.~~.*",".1==1.","..~~..","C.~~.C","E1==1."], lamp(5,2,"SSNNWW")],
    [["..1@1E",".C1221","..1111",".1..C.","S..*.."], patrol(1,3,1,0,3,"EWWN"),lamp(5,2,"SSNNWW")],
    [["S.D~.*.","...~...","...~...","C.*~C.D","..E~..."],patrol(0,2,1,0,2,"SWNE"), lamp(6,1,"NWSEEN")],
    [[".C..1*","....11","D11...","..C..D","S..*CE"],patrol(0,1,1,0,4,"SSEENS"),lamp(4,2,"WWSNSS")],
    [["*.~1.C.","11=1..E","..~C...","C.~..11","S1=1.1@"],lamp(4,0,"ENNEWW"),patrol(4,2,1,0,3,"NEES")],
    [["...C..*",".C...1.","*..11.C",".1.11..",".C...C.","S..C..E"],patrol(2,0,0,1,5,"WWNNEENN"),patrol(4,4,0,-1,4,"NEEEWW")],
    [["S.~~D.*",".1==1.C","..~~...","CD~~C..",".1==1..","*.~~..E"],lamp(0,2,"WNNEEW"),patrol(4,2,1,0,3,"WEES"),lamp(5,4,"EENNSS")],
    [["..122#","C.1222","..1111","11.1.C","@1.C..","S...*E"],patrol(2,0,0,1,3,"ESWN"),patrol(1,3,1,0,3,"SESS"), lamp(4,2,"SNEEWW")],
    [["D..~..*","C.1=1.C","..C~...","*..~.C.","..1=1.D","S.C~.E."],patrol(1,1,0,1,4,"ESWWWW"),lamp(4,4,"EESS"),patrol(5,0,0,1,3,"SENS")],
    [["*.C..1@","..11.11","1.1...C","11..1..",".C.11.*","S..C..E"],patrol(1,1,1,0,4,"NSSNSW"),patrol(5,3,-1,0,4,"ENNESE"), lamp(0,2,"WWSSS")],
    [["..~*.~D.","C1=11=1*","..~11~.C","D.~.C~..","S1=11=1.","C.~*.~.E"],lamp(3,2,"NWEE"),patrol(4,0,0,1,3,"NNEE"),lamp(7,3,"SEEEES")],
    [["D.1@~..*",".C11=1.C","..11~...","*..C~.C.","C.11=11.","S...~D.E"],patrol(0,2,1,0,4,"WNNSSW"),lamp(2,4,"SSWNWW"),patrol(5,2,1,0,3,"NSSE"),lamp(6,4,"NNWN")]
  ];
  const gcd = (a,b)=> b ? gcd(b,a%b) : a;
  const lift = .44;
  const count = n=>n ? 1+count(n&(n-1)) : 0;
  // Intersect the open segment joining the lens and the robot's receiver
  // with the solid part of each intervening prop. Cups are cylinders,
  // books are boxes, and a ruler only has a thin deck.
  function clear(from,to,solids) {
    const dx=to.x-from.x, dy=to.y-from.y, ll=dx*dx+dy*dy;
    const h=from.z+.52, slope=to.z+.32-h;
    for (const s of solids) {
      if (s===from || s===to) continue;
      const x=s.x-from.x,y=s.y-from.y;
      let a,b;
      if (s.cup) {
        const q=(x*dx+y*dy)/ll;
        const d=(.43**2 - ((x-q*dx)**2+(y-q*dy)**2))/ll;
        if (d<0) continue;
        const r=Math.sqrt(d);
        a=q-r; b=q+r;
      } else {
        if ((!dx && x) || (!dy && y)) continue;
        const wx=s.bridge && s.vertical ? .39 : .5;
        const wy=s.bridge && !s.vertical ? .39 : .5;
        const tx=dx ? x/dx : 0, ty=dy ? y/dy : 0;
        const rx=dx ? wx/Math.abs(dx) : Infinity, ry=dy ? wy/Math.abs(dy) : Infinity;
        a=Math.max(tx-rx,ty-ry); b=Math.min(tx+rx,ty+ry);
      }
      a=Math.max(0,a); b=Math.min(1,b);
      if (a>=b-1e-7) continue;
      const low=h+slope*a, high=h+slope*b;
      if (Math.min(low,high)<= (s.cup ? 1.18 : s.z) &&
        (!s.bridge || Math.max(low,high)>=s.z-.085)) return false;
    }
    return true;
  }
  function board(index) {
    const [rows,...lights]=plans[index], w=rows[0].length,h=rows.length;
    const cells=[],drawers=[],stars=[];
    let spawn,exit;
    const at=(x,y)=> x>=0 && x<w && y>=0 && y<h ? cells[y*w+x] : null;
    rows.forEach((row,y)=>[...row].forEach((ch,x)=>{
      const floor='1@='.includes(ch) ? 1 : '2#'.includes(ch) ? 2 : 0;
      const c={x,y,id:cells.length,floor,z:floor*lift,cup:ch==='C',
        bridge:ch==='=',gap:ch==='~',drawer:ch==='D',walk:ch!=='C' && ch!=='~'};
      if (ch==='S') spawn=c;
      if (ch==='E') exit=c;
      if (c.drawer) drawers.push(c);
      if ('*@#'.includes(ch)) { c.bit=1<<stars.length; stars.push(c); }
      cells.push(c);
    }));
    const all=(1<<stars.length)-1;
    const solids=cells.filter(c=>c.cup||c.floor);
    for (const c of cells) {
      if (c.drawer) c.other=drawers.find(d=>d!==c);
      if (c.bridge) c.vertical=!at(c.x+1,c.y)?.floor && !at(c.x-1,c.y)?.floor;
      c.moves=dir.map(([x,y])=>{
        const d=at(c.x+x,c.y+y);
        return d?.walk && Math.abs(d.floor-c.floor)<=1 ? d : null;
      });
    }
    let period=1;
    for (const light of lights) for (const n of [light.path.length,light.aim.length]) period*=n/gcd(period,n);
    const slices=Array.from({length:period},(_,t)=>{
      const danger=new Set(),occupied=new Set();
      const guards=lights.map(({path,aim,r})=>{
        const pos=at(...path[t%path.length]), next=at(...path[(t+1)%path.length]);
        const face="NESW".indexOf(aim[t%aim.length]),[fx,fy]=dir[face];
        occupied.add(pos); danger.add(next);
        const beam=[];
        for (const target of cells) {
          if (!target.walk || target.drawer) continue;
          const x=target.x-next.x,y=target.y-next.y;
          const forward=fx*x+fy*y;
          if (forward<=0 || Math.abs(x*fy-y*fx)>.69*forward || x*x+y*y>r*r) continue;
          if (clear(next,target,solids)) { beam.push(target); danger.add(target); }
        }
        return {pos,next,face,beam};
      });
      return {guards,danger,occupied};
    });
    const initial={cell:spawn,t:0,mask:0};
    const view=s=>slices[s.t%period];
    function move(s,d) {
      const a=s.cell.moves[d], v=view(s);
      if (!a || v.occupied.has(a) || s.hit || s.win) return null;
      const cell=d===4 ? a : a.other || a;
      const hit=v.danger.has(cell);
      const mask=s.mask | (!hit && cell.bit || 0);
      return {cell,t:s.t+1,mask,hit,win:!hit && cell===exit && mask===all};
    }
    // Each column is a real sequence of waits followed by one move. Stop
    // advancing the clock at the first unsafe wait, even if the route later
    // clears. Moving through a drawer uses its actual exit.
    function departures(s,d) {
      if(!Number.isInteger(d)||d<0||d>3||!s.cell.moves[d]||s.win||s.hit)return [];
      const slots=[];
      let ready=s,blocked=false;
      for(let delay=0;delay<Math.min(6,period);delay++){
        const landing=blocked?null:move(ready,d);
        const safe=!!landing&&!landing.hit;
        slots.push({delay,safe,preview:safe?landing:ready});
        if(!blocked){
          const wait=move(ready,4);
          if(!wait||wait.hit)blocked=true;
          else ready=wait;
        }
      }
      return slots;
    }
    // Turn modulo the joint patrol period makes waiting loops finite.
    function solve(start=initial) {
      const seen=new Set();
      const queue=[[start,""]];
      for (let i=0;i<queue.length;i++) {
        const [s,path]=queue[i];
        const key=(s.mask*period+s.t%period)*cells.length+s.cell.id;
        if (seen.has(key)) continue;
        seen.add(key);
        if (s.win) return path;
        for (let d=0;d<5;d++) {
          const n=move(s,d);
          if (n && !n.hit) queue.push([n,path+d]);
        }
      }
      return null;
    }
    return {w,h,cells,at,stars,exit,all,initial,period,view,move,departures,solve,par:solve()?.length};
  }
  return {dir,count,clear,lift,board,total:plans.length};
})();
if (typeof module !== "undefined") module.exports=Desk;
