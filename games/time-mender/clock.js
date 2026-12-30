/* One tick: change local clocks, carry the rider, then attempt one crossing.
   T tree, B bridge, W tide, L lift. A trailing digit denotes a gear on that floor.
   Bridge's third digit is its deck height instead. */
const Mender = (() => {
  const boards = [
    '2 T0 3',
    '2 B2 2',
    '0 W2 3',
    '3 L3 1',
    '1 T0 B3 3', // deck defaults to destination
    '2 B12 W0 0',
    '1 T03 2',
    '0 W33 L00 1',
    '3 L12 T21 0',
    '2 W4 B22 W2 3',
    '1 T2 L33 B31 1',
    '3 B33 T12 W4 0',
    '0 W23 T01 L0 2',
    '1 L33 T30 W40 2',
    '1 T33 W40 B32 L2 3',
    '0 L23 B02 L30 W33 1',
    '2 B32 W51 L33 B22 2',
    '0 W20 W33 T20 L11 3',
    '3 W10 B22 W20 B00 0',
    '3 T30 W20 B31 L11 1'
  ];
  const tide = [0,1,2,3,2,1];
  function parse(s) {
    let tokens = s.split(' '), start = +tokens.shift(), end = +tokens.pop();
    const pieces = tokens.map(([kind,phase,target]) => ({
      kind, phase:+phase, deck:kind==='B' ? +(target ?? end) : -1,
      gear:kind==='B' || !target ? -1 : +target
    }));
    return { start,end,pieces,n:pieces.length };
  }
  const initial = b => ({ p:0, t:b.pieces.map(o=>o.phase), got:0, status:'' });
  const key = s => s.p+':'+s.got+':'+s.t.join('');
  function shift(kind,t,d) {
    if (kind==='W') return (t+d+6)%6;
    if (kind==='L') return (t+d+4)%4;
    return Math.max(0,Math.min(3,t+d));
  }
  function height(o,t) {
    return o.kind==='W' ? tide[t] : o.kind==='B' ? o.deck : t;
  }
  function floor(b,s,p=s.p) {
    return !p ? b.start : p>b.n ? b.end : height(b.pieces[p-1],s.t[p-1]);
  }
  function danger(b,s,i) {
    let o=b.pieces[i];
    if (o?.kind !== 'B') return '';
    if (s.t[i]>=2) return 'snap';
    if ([i-1,i+1].some(j=>b.pieces[j]?.kind==='W' && tide[s.t[j]]>o.deck)) return 'flood';
    return '';
  }
  // 0 is a regular tick. Other action ids encode a column and -1 / 0 / +2.
  function action(a) {return a ? [Math.floor((a-1)/3),[-1,0,2][(a-1)%3]] : [-1,1]}
  function step(b,s,a) {
    if (s.status || !Number.isInteger(a) || a<0 || a>3*b.n) return null;
    const [i,d]=action(a);
    let p=s.p, next={p,got:s.got,status:'',t:b.pieces.map((o,j)=>shift(o.kind,s.t[j],i===j?d:1))};
    const collect = () => {
      if (b.pieces[next.p-1]?.gear===floor(b,next)) next.got |= 1<<(next.p-1);
    };
    next.status=danger(b,next,p-1);
    if (!next.status) {
      collect();
      if (!danger(b,next,p) && floor(b,next)===floor(b,next,p+1)) {
        if (p && b.pieces[p-1].gear>=0 && !(next.got & 1<<(p-1))) next.status='miss';
        next.p++;
        collect();
        if (!next.status && next.p>b.n) next.status='win';
      }
    }
    if (next.p===s.p && !next.status && next.got===s.got && next.t.every((v,j)=>v===s.t[j])) return null;
    return next;
  }
  // BFS from the actual position. On ties, prefer a plain tick or a local
  // adjustment near the landing over aging a clock far behind the rider.
  function solve(b,s) {
    let queue=[[s,[]]], seen=new Set([key(s)]);
    for(let h=0;h<queue.length;h++) {
      let [state,path]=queue[h];
      let options=[0];
      for(let i=Math.max(state.p-1,0);i<b.n;i++) options.push(3*i+1,3*i+2,3*i+3);
      // The previous tide can still flood the occupied bridge.
      if (state.p>=2 && b.pieces[state.p-1]?.kind==='B' && b.pieces[state.p-2].kind==='W')
        options.push(3*state.p-5,3*state.p-4,3*state.p-3);
      for (let id of options) {
        let n=step(b,state,id);
        if(!n) continue;
        if(n.status==='win') return path.concat(id);
        if(n.status) continue;
        let k=key(n);
        if(!seen.has(k)){seen.add(k);queue.push([n,path.concat(id)])}
      }
    }
    return null;
  }
  function replay(b,route) {
    let s=initial(b), history=[s];
    for(const a of route) {
      s=step(b,s,a);
      if(!s) return null;
      history.push(s);
    }
    return history;
  }
  // Rehearse up to four ticks without touching the live route.
  function rehearse(b,from,ids){
    if(!Array.isArray(ids)||ids.length>4)return null;
    const states=[from];
    for(const a of ids){
      const next=step(b,states.at(-1),a);
      if(!next)return null;
      states.push(next);
    }
    return states;
  }
  return {rehearse,boards:boards.map(parse),parse,initial,key,shift,height,floor,danger,action,step,solve,replay};
})();
if(typeof module!=='undefined') module.exports=Mender;

