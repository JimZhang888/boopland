/* Model coordinates are in roof widths. Screen coordinates are in half-diagonals.
   The same rotation is used at every snap point and between them. */
const Village = (() => {
  'use strict';
  const start = () => ({at:0, view:0, raised:0, crossed:0, suns:0, gone:0});
  const key = s => [s.at,s.view,s.raised,s.crossed,s.suns,s.gone].join('/');
  function project([x,z,y,type], s, angle=s.view, raised=s.raised) {
    const a=angle*Math.PI/2, c=Math.cos(a), b=Math.sin(a);
    const u=x*c-z*b, v=x*b+z*c;
    const height=y+(type==='L'?raised:0);
    return {x:u-v, y:u+v-2*height, depth:u+v, height};
  }
  const collect = board => board.reduce((mask,t,i)=> t[3]==='*'?mask|(1<<i):mask,0);
  const won = (board,s) => s.at===board.length-1;
  function joins(board,s,i,j) {
    if (s.gone & ((1<<i)|(1<<j))) return false;
    const a=project(board[i],s), b=project(board[j],s);
    const dx=Math.round(b.x-a.x), dy=Math.round(b.y-a.y);
    // A cable can carry the traveller only when both anchors line up on screen.
    if(board[i][3]==='C'&&board[j][3]==='C'&&dy===0&&Math.abs(dx)>=2&&Math.abs(dx)<=6){
      return !board.some((p,k)=>{
        if(k===i||k===j||(s.gone&1<<k))return false;
        const q=project(p,s);
        return Math.round(q.y-a.y)===0&&(q.x-a.x)*(q.x-b.x)<0;
      })
    }
    if (Math.abs(dx)!==1 || Math.abs(dy)!==1) return false;
    // A turntable has only two open ends along its local plank axis.
    for(const k of [i,j]){
      const type=board[k][3];
      if(type==='X'||type==='Z'){
        const alongX=(type==='X')!==!!s.crossed;
        if((dx===dy)!==(alongX!==!!(s.view%2))) return false;
      }
    }
    return true;
  }
  function options(board,s) {
    if(won(board,s)) return [];
    const out=[], type=board[s.at][3];
    if(type==='L'||type==='S') out.push(s.at);
    for(let i=0;i<board.length;i++) {
      if(i===board.length-1 && s.suns!==collect(board)) continue;
      if(joins(board,s,s.at,i)) out.push(i);
    }
    return out.concat('left','right');
  }
  // Only called after validating the action against options().
  function step(board,s,a) {
    const t={...s};
    if(typeof a==='string') t.view=(t.view+(a==='left'?3:1))%4;
    else if(a===s.at) {
      if(board[a][3]==='L') t.raised ^= 1;
      else t.crossed ^= 1;
    } else {
      if(board[s.at][3]==='!') t.gone |= 1<<s.at;
      if(board[a][3]==='*') t.suns |= 1<<a;
      t.at=a;
    }
    return t;
  }
  function route(board,from) {
    const q=[[from,[]]], seen=new Set([key(from)]);
    for(let k=0;k<q.length;k++) {
      const [s,path]=q[k];
      if(won(board,s)) return path;
      for(const a of options(board,s)){
        const t=step(board,s,a), id=key(t);
        if(!seen.has(id)){ seen.add(id); q.push([t,path.concat(a)]); }
      }
    }
    return null;
  }
  return {start,key,project,collect,joins,options,step,route,won};
})();

