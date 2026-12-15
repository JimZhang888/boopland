/* Public-information analysis, practice and match formats. */
(function (root) {
  'use strict';
  const E = root.NantongEngine || (typeof require === 'function' && require('./engine'));
  if (!E) return;
  const {type,groups,distance,counts,baseScore,winningScore,waits} = E;
  const faces = hand => [...new Set(hand.map(type))];

  function inspect(v, card) {
    const uid = v.hand.find(u => type(u) === card);
    const hand = v.hand.filter(u => u !== uid);
    const d = distance(hand,v.open);
    const outs = [];
    const candidates = d === 0 ? waits(hand,v.open) : Array.from({length:30},(_,i)=>i);
    for (const t of candidates) {
      const n = 4 - v.known[t];
      if (!n) continue;
      const draw = hand.concat(t*4);
      if (d && distance(draw,v.open) >= d) continue;
      const win = d === 0 ? winningScore({hand:draw,melds:v.melds},v.indicators,{card:t}) : null;
      outs.push({t,n,win});
    }
    const live = outs.reduce((s,x)=>s+x.n,0);
    const peak = Math.max(0,...outs.map(x=>x.win?.total||0));
    const base = baseScore({hand,melds:v.melds},v.indicators).total;
    return {uid,card,d,outs,live,peak,base};
  }
  function bySpeed(a,b) { return a.d-b.d || b.live-a.live || b.base-a.base || b.peak-a.peak; }
  function analyze(v) {
    return faces(v.hand).map(t=>inspect(v,t)).sort(bySpeed);
  }

  // 二候 presses for a quick finish, 美侯 protects scoring groups. The pace
  // responds only to past results and visible calls. Never inspect the wall.
  function pace(records) {
    const trend = records.slice(-2).reduce((n,r)=>n+Math.sign(r[0]),0);
    return trend>0 ? 'sharp' : trend<0 ? 'gentle' : 'steady';
  }
  function publicView(s,i) {
    const v = E.view(s,i);
    v.left = s.deck.length;
    v.rivals = s.players.filter((_,j)=>i!==j).map(p=>groups(p));
    v.river = s.discards.filter(x=>!x.claimed && x.player!==i).map(x=>type(x.uid));
    return v;
  }
  function policy(v,seat,level) {
    if (v.phase !== 'discard' || v.options.some(x=>x.kind!=='discard')) return E.decide(v);
    const choices = faces(v.hand).map(card=>{
      const uid = v.hand.find(u=>type(u)===card);
      const hand = v.hand.filter(u=>u!==uid);
      const base = baseScore({hand,melds:v.melds},v.indicators).total;
      return {card,uid,base,d:distance(hand,v.open)};
    }).sort((a,b)=>a.d-b.d);
    const nearest = choices.filter(x=>x.d===choices[0].d);
    if (level === 'gentle') {
      // No lookahead. Preserve immediate bonuses or discard isolated cards.
      const c = counts(v.hand);
      const keep = t=>c[t]*2 + (t>=27?0:(t%9>0?c[t-1]:0)+(t%9<8?c[t+1]:0));
      nearest.sort((a,b)=> (seat===2 && b.base-a.base) || keep(a.card)-keep(b.card));
      return {kind:'discard',uid:nearest[0].uid};
    }
    const danger = Math.max(...v.rivals)>=3 || v.left<15;
    const ranked = nearest.map(x=>{
      const a = inspect(v,x.card);
      const recent = v.river.slice(-9).includes(x.card);
      const risk = recent ? 0 : 4-v.known[x.card];
      const value = seat===2 ? .48 : .14;
      const defense = level==='sharp' && danger ? (seat===2?1.6:.9) : 0;
      let utility = a.live + value*a.base - defense*risk;
      if (level==='sharp' && !a.d) utility = a.outs.reduce((sum,o)=>sum+o.win.total*o.n,0)/60 - defense*risk;
      if (!a.live) utility -= 1000;
      return {uid:x.uid,utility};
    }).sort((a,b)=>b.utility-a.utility);
    return {kind:'discard',uid:ranked[0].uid};
  }

  // A study hand shows every locked set. Each physical card is allocated once,
  // including indicators and the unclaimed public river.
  function problem(tail, river=[], goal='breadth', gen=[10,23], locks=[27,15,8,20,12,0]) {
    const used = Array(30).fill(0);
    function tile(t) {
      if (used[t] >= 4) throw Error('Fifth copy in exercise: '+t);
      return t*4+used[t]++;
    }
    const hand = tail.map(tile), indicators = gen.map(tile), discards = river.map(tile);
    const open = (23-hand.length)/3;
    const melds = locks.slice(0,open).map(card=>({kind:'peng',groups:1,card,tiles:[tile(card),tile(card),tile(card)]}));
    return {goal,discards,v:{hand,indicators,open,melds,known:used}};
  }
  const problems = [
    problem([2,3,11,11,29]),
    problem([1,2,3,5,5],[1,1,1,4,4,4,4]),
    problem([11,12,13,14,28],[10,10,13,28]),
    problem([18,19,20,21,21],[21,21],'peak',[5,14],[27,15,8,11,12,0]),
    problem([1,1,2,3,4,4,5,28],[28,28,28]),
    problem([6,6,7,7,8,8,26,26],[],'peak',[7,18],[27,15,11,20,12]),
    problem([15,16,17,17,24,25,26,29],[29,29],'breadth',[10,23],[27,4,8,20,12]),
    problem([0,1,2,3,4,5,6,7,8,8,8],[2,5,5,7,7],'breadth',[8,22],[27,15,10,20]),
    problem([0,1,2,3,4,5,5,6,7,8,29],[29,29,29,0,2,5,8],'breadth',[8,22],[27,15,11,20]),
    problem([17,17,17,18,18,19,19,20,20,28,28],[],'peak',[27,29],[5,15,8,12]),
    problem([1,2,3,4,5,6,7,7,7,8,8,8,9,9],[0,0,0,3,3,6,6],'breadth',[10,23],[27,15,20]),
    problem([13,13,13,16,16,16,18,18,19,19,20,20,24,24],[24,24],'peak',[13,16],[27,15,8])
  ];
  const lessons = [
    {goal:'read',tiles:[5,14,23],choices:[5,14,23],answer:23},
    {goal:'run',tiles:[10,12],choices:[2,11,13],answer:11},
    {goal:'declare',tiles:[7,7],gen:[7,7],choices:[0,1,2],answer:2},
    {goal:'makePeng',tiles:[4,4],offer:4,choices:['pass','peng','minggang'],answer:'peng'},
    {goal:'makeKong',tiles:[27,27,27],offer:27,choices:['peng','minggang','pass'],answer:'minggang'},
    {goal:'finish',tiles:[18,19,28,28],offer:20,choices:['peng','pass','hu'],answer:'hu',locked:6}
  ];
  function solve(p) {
    const rows = analyze(p.v);
    const best = Math.max(...rows.map(r=>!r.d?r[p.goal==='peak'?'peak':'live']:0));
    return rows.filter(r=>!r.d && r[p.goal==='peak'?'peak':'live']===best);
  }

  const api = {inspect,analyze,pace,policy,publicView,lessons,problems,solve};
  if (typeof module !== 'undefined' && module.exports) module.exports=api;
  root.NantongStudy=api;
})(typeof window !== 'undefined' ? window : globalThis);

