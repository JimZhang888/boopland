/* One unit is one tooth module. Pitch radius is half the tooth count. */
(() => {
  'use strict';
  const fixed = (id, x, y, teeth, plane = 0) => ({
    id, x, y, fixed: true, initial: plane ? [0, teeth] : [teeth]
  });
  const socket = (id, x, y, choices, initial = []) => ({id, x, y, choices, initial});
  const ticket = (nodes, inputTurns, handTurns) => ({nodes, inputTurns, handTurns});

  // Intersection of the two pitch-distance circles, used for the two routes in order III.
  function elbow(a, b, fromA, fromB, side) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    const along = (fromA ** 2 - fromB ** 2 + d ** 2) / (2 * d);
    const across = side * Math.sqrt(fromA ** 2 - along ** 2);
    return [(a.x * d + along * dx - across * dy) / d,
            (a.y * d + along * dy + across * dx) / d];
  }
  const left = fixed('D', -17, 0, 18), right = fixed('H', 17, 0, 24);
  const lower = {x: -8, y: 12};
  const singles = [[12], [18], [24]];
  const pairs = [[20, 16], [12, 24], [20, 12]];
  const orders = [
    ticket([fixed('D', -12, 0, 16), socket('H', 12, 0, [[24], [32], [36]], [24])], 2, -1),
    ticket([fixed('D', -19, 0, 16), socket('A', -1, 0, [[16], [20], [24]]),
      fixed('H', 19.8, -15.6, 32)], 2, 1),
    ticket([left, socket('A', ...elbow(left, right, 21, 24, -1), singles),
      socket('B', lower.x, lower.y, singles), socket('C', ...elbow(lower, right, 15, 21, 1), singles), right], 4, -3),
    ticket([fixed('D', -19, 6, 16), socket('A', 1, 6, [[24], [24, 12], [12, 24]]),
      fixed('H', 18.6, -7.2, 32, 1)], 4, 1),
    ticket([fixed('D', -20, 7, 16), socket('A', 0, 7, [[24, 15], [24, 16]], [24, 15]),
      socket('H', 19.2, -7.4, [[0, 32], [0, 33]], [0, 33])], 3, 1),
    ticket([fixed('D', -23, 7, 12), socket('A', -13.4, -5.8, pairs),
      socket('B', 6.6, -5.8, pairs), socket('H', 21, 5, [[20], [24], [28]], [20])], 5, -1)
  ];


  // 20-module centres, laid out on a jeweller's jig. The two layers of
  // each compound pinion can be chosen only as a single rigid part.
  const lower16 = [[12],[16],[20]], lower24 = [[20],[24],[28]];
  const upper24 = [[0,20],[0,24],[0,28]], upper16 = [[0,12],[0,16],[0,20]];
  const lift = [[24,12],[24,16],[24,24]];
  const drop = [[16,28],[20,24],[16,16]];
  const flip = [[16,24],[16,16],[16,12]];
  const Z = (id,x,y,kit,start) => socket(id,x*20,y*20,kit,start===undefined?[]:kit[start]);
  const F = (id,x,y,z,p=0) => fixed(id,x*20,y*20,z,p);
  const D = (z=16,p=0) => F('D',0,0,z,p);
  const H = (x,y,z=16,p=0) => F('H',x,y,z,p);
  const add = (input,output,nodes,targets={}) => orders.push({...ticket(nodes,input,output),targets});
  // II. The return path changes layers. Start with a plausible but slow train.
  add(-3,-3,[D(),Z('A',1,0,lift,0),Z('H',1.6,.8,[[0,28],[0,16],[0,24]],0)]);
  add(2,2,[D(24,1),Z('A',.6,-.8,[[12,16],[16,16],[24,16]]),Z('H',1.6,-.8,lower24)]);
  add(2,-3,[D(24),Z('A',.8,.6,flip,0),Z('B',1.8,.6,drop,1),Z('H',2.6,0,lower24,0)]);
  add(-2,3,[D(24),Z('A',.6,-.8,flip),Z('B',1.6,-.8,upper16),Z('H',2.2,0,upper24)]);
  add(3,2,[D(),Z('A',.8,-.6,lift),Z('B',1.6,0,upper24),Z('C',2.4,.6,[[16,24],[24,16],[20,16]]),H(3.2,0,20)]);
  add(2,2,[D(24,1),Z('A',0,1,[[24,16],[16,16],[20,16]],1),Z('B',1,1,flip),Z('C',2,1,drop),Z('H',2,0,lower24)]);
  // III. Mutually exclusive routes and equal-length branches with different ratios.
  // Distance between endpoints 1.6, the longer path has two vertical-ish elbows.
  const arch = (a,b,c,end,first=D()) => [first,Z('A',.8,-.6,...a),
    Z('B',.3,Math.sqrt(.91),...b),Z('C',1.3,Math.sqrt(.91),...c),end];
  add(-3,-3,arch([lower24],[lower24,1],[lower16,1],Z('H',1.6,0,[[16],[20],[24]],2)));
  add(2,-3,arch([flip,1],[flip],[drop],H(1.6,0,24),D(24)));
  add(3,3,arch([lift],[lower24,1],[flip,0],Z('H',1.6,0,[[0,24],[0,16],[0,28]],0)));
  add(3,-3,arch([flip,0],[flip],[drop],Z('H',1.6,0,lower24,1),D(24)));
  const diamond = (a,b,end,first=D()) => [first,Z('A',.6,-.8,...a),Z('B',.6,.8,...b),end];
  add(3,3,diamond([[[24,12],[24,16],[20,24]],1],[[[20,20],[24,24],[28,24]]],Z('H',1.2,0,upper16,2)));
  const k=Math.sqrt(3)/2;
  add(2,-3,[D(24),Z('A',1,0,lower16,1),Z('B',.5,-k,flip),Z('C',1.5,-k,drop),Z('H',2,0,lower24,1)]);
  // IV. A second indicator. Its exact signed displacement matters independently of H.
  const S = (x,y,z=16,p=0) => F('S',x,y,z,p);
  add(3,3,[D(),Z('A',1,0,lift,0),S(1,-1,24,1),H(2,0)],{S:4/3});
  add(-2, -2,[D(24),Z('A',1,0,flip),Z('S',1,1,upper16),H(2,0,24)],{S:-9/2});
  add(3,-3,[D(24),Z('A',.8,-.6,flip),Z('B',1.8,-.6,drop),Z('S',.8,-1.6,upper24),Z('H',2.6,0,lower24)],{S:3});
  add(3,3,diamond([lift],[lower24],Z('H',1.2,0,upper16)),{B:-2});
  add(-2,3,arch([lift,2],[lower24],[flip],Z('H',1.6,0,upper16)),{A:0});
  add(3,-2,[D(),Z('A',1,0,[[24],[20],[16]]),Z('B',1,1,lower16),Z('C',1,-1,lower16),S(2,1,24),H(2,-1,24)],{S:-2});
  // V. Isolation, competing branches, compound return trains.
  add(3,3,[D(),Z('A',1,0,lift,2),S(1,1,16,1),Z('B',2,0,lower16),Z('C',2,-1,lower24),H(3,-1)],{S:0});
  add(-2,3,[D(24),Z('A',1,0,flip),Z('B',1,1,[[12,16],[16,24],[20,16]]),Z('C',1,-1,drop),S(1.8,1.6,20),H(2,-1,24)],{S:9/2});
  add(3,-3,[D(24),Z('A',1,0,flip),Z('B',2,0,[[12,24],[16,16],[12,28]]),Z('C',1,-1,drop),Z('S',2.6,.8,lower24),Z('H',1.8,-1.6,lower24)],{S:-9/7});
  add(4,9,[D(24),Z('A',0,1,flip),Z('B',1,1,drop),Z('C',2,1,lift),Z('S',1,2,lower24),Z('H',2,0,upper16)],{S:-6});
  add(-3,-3,[D(24),Z('A',1,0,flip),Z('B',1,1,drop),Z('C',1,-1,drop),Z('S',2,1,lower24),Z('E',2,-1,lower24),H(2.8,-.4,20)],{S:3});
  add(3,3,[D(24),Z('A',1,0,flip),Z('B',2,0,drop),Z('C',2,-1,[[20],[24,12],[16,12]]),
    Z('S',.4,1.8,lower24),Z('E',1,1,[[12,24],[16,16],[12,28]]),Z('H',1.2,-1.6,[[0,28],[20],[0,20]])],{S:-9/7});

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function fraction(n, d = 1) {
    const g = gcd(Math.abs(n), d);
    return {n: n / g, d: d / g};
  }
  const multiply = (f, n, d = 1) => fraction(f.n * n, f.d * d);
  const equal = (a, b) => a.n === b.n && a.d === b.d;
  const initial = order => order.nodes.map(node => node.initial.slice());

  function inspect(order, fitted) {
    const {nodes, inputTurns, handTurns} = order;
    const edges = nodes.map(() => []);
    let clash = null, conflict = false;
    const contacts = [];
    for (let a = 0; a < nodes.length; a++) {
      for (let b = a + 1; b < nodes.length; b++) {
        const dx = nodes[b].x - nodes[a].x, dy = nodes[b].y - nodes[a].y;
        const distance = Math.hypot(dx, dy);
        for (let plane = 0; plane < 2; plane++) {
          const za = fitted[a][plane], zb = fitted[b][plane];
          if (!za || !zb) continue;
          // Tolerance only absorbs floating-point coordinate error, never a tooth.
          const gap = distance - (za + zb) / 2;
          if (gap < -1e-6) clash ??= [a, b];
          if (Math.abs(gap) > 1e-6) continue;
          const angle = Math.atan2(dy, dx);
          contacts.push({a,b,za,zb,plane,angle});
          edges[a].push({to: b, za, zb, angle});
          edges[b].push({to: a, za: zb, zb: za, angle: angle + Math.PI});
        }
      }
    }
    // Each node is one rigid shaft. Only external meshes reverse rotation.
    const rates = nodes.map(() => null), phase = nodes.map(() => 0);
    const queue = [0];
    rates[0] = fraction(1);
    for (let k = 0; k < queue.length; k++) {
      const from = queue[k];
      for (const {to, za, zb, angle} of edges[from]) {
        const rate = multiply(rates[from], -za, zb);
        if (rates[to]) {
          if (!equal(rates[to], rate) && !clash) {
            clash = [from, to]; conflict = true;
          }
          continue;
        }
        rates[to] = rate;
        phase[to] = angle + Math.PI - Math.PI / zb + (angle - phase[from]) * za / zb;
        queue.push(to);
      }
    }
    const hand = rates[nodes.length - 1];
    const measured = hand && multiply(hand, inputTurns);
    let result = 'ok';
    if (clash) result = 'jam';
    else if (!measured) result = 'gap';
    else if (Math.sign(measured.n) !== Math.sign(handTurns)) result = 'direction';
    else if (!equal(measured, asFraction(handTurns))) result = 'ratio';
    const readings = rates.map(rate=>rate && multiply(rate,inputTurns));
    const missed = nodes.findIndex((node,i)=>{
      const goal=order.targets?.[node.id];
      if(goal===undefined) return false;
      return goal===0 ? !!readings[i] : !readings[i] || !equal(readings[i],asFraction(goal));
    });
    if(result==='ok' && missed>=0) result='secondary';
    return {result, rates, phase, measured, clash, contacts, conflict, readings, missed};
  }

  const same = (a,b) => a.length===b.length && a.every((n,i)=>n===b[i]);
  const valid = (order,fit) => Array.isArray(fit) && fit.length===order.nodes.length &&
    order.nodes.every((n,i)=>Array.isArray(fit[i]) && (n.fixed ? same(n.initial,fit[i]) :
      !fit[i].length || n.choices.some(p=>same(p,fit[i]))));
  function enumerate(order,accept) {
    const trial=[];
    function visit(i){
      if(i===order.nodes.length) {
        accept(trial, inspect(order,trial));
        return;
      }
      const node=order.nodes[i];
      for(const part of node.fixed?[node.initial]:[[],...node.choices]){trial[i]=part;visit(i+1);}
    }
    visit(0);
  }
  const cache=new WeakMap();
  function nearest(order,fitted) {
    if(!cache.has(order)){
      const list=[];
      enumerate(order,(parts,state)=>{if(state.result==='ok')list.push(parts.slice())});
      cache.set(order,list);
    }
    let changed, best;
    for(const solution of cache.get(order)) {
      const edits=solution.map((p,i)=>same(p,fitted[i])?-1:i).filter(i=>i>=0);
      if(!changed || edits.length<changed.length){changed=edits;best=solution;}
    }
    if(!best)throw Error('Unsolvable train');
    return {changed,best};
  }
  function hint(order,fitted){
    const {changed,best}=nearest(order,fitted);
    if(!changed.length)return null;
    const index=changed.find(i=>!best[i].length)??changed[0];
    return {index,part:best[index].slice()};
  }
  function asFraction(n){
    for(let d=1;d<=1000;d++)if(Math.round(n*d)/d===n)return fraction(Math.round(n*d),d);
    throw RangeError('Unsupported turn count');
  }

  // A dated commission uses one of the later jigs. Swap layers and reverse
  // the spring as a unit. Retain an exact working witness for a second dial.
  function daily(date) {
    const day=Math.floor(Date.parse(date+'T00:00Z')/86400000);
    let seed=day>>>0;
    const roll=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
    const base=orders[6+(day%24+24)%24], flip=roll(2), sign=roll(2)?-1:1;
    const layer=p=>!flip || !p.length?p.slice():p[0]?[p[1]||0,p[0]]:[p[1]];
    const witness=nearest(base,initial(base)).best;
    const targets={...base.targets};
    if(!Object.keys(targets).length){
      const available=inspect(base,witness).readings.map((f,i)=>f && i>0 && i<witness.length-1?i:0).filter(Boolean);
      const i=available[roll(available.length)], f=inspect(base,witness).readings[i];
      targets[base.nodes[i].id]=f.n/f.d;
    }
    for(const key in targets)targets[key]=targets[key]*sign || 0;
    const angle=(roll(9)-4)*.15, mirror=roll(2)?-1:1;
    const nodes=base.nodes.map((n,i)=>{
      const node={...n,x:n.x*Math.cos(angle)-n.y*Math.sin(angle),y:mirror*(n.x*Math.sin(angle)+n.y*Math.cos(angle)),initial:layer(n.initial)};
      if(!node.fixed) {
        const choices=n.choices.map(layer);
        const split=roll(choices.length);
        node.choices=choices.slice(split).concat(choices.slice(0,split));
        const wrong=choices.filter(p=>!same(p,layer(witness[i])));
        node.initial=roll(3)===0 ? wrong[roll(wrong.length)] : [];
      }
      return node;
    });
    const order={nodes,targets,inputTurns:base.inputTurns*sign,handTurns:base.handTurns*sign,date};
    if(inspect(order,initial(order)).result==='ok')nodes.forEach(n=>{if(!n.fixed)n.initial=[]});
    return order;
  }
  // Two settings of the same clock. The last column of each setting
  // specifies its second hand, including an explicit stop at zero.
  const shifts=[
    [20,1,[-2,0],[-2,-9/2]],
    [3,2,[-3],[3]],
    [13,2,[2],[-3]],
    [18,2,[-2],[2]],
    [14,2,[-6/7],[2]],
    [15,2,[-9/2],[6/7]],
    [16,3,[-9/2],[-3]],
    [21,3,[-3,3],[-9/7,0]],
    [23,2,[3,0],[-2,4/3]],
    [26,2,[3,9/2],[6/7,0]],
    [27,2,[-9/2,-9/2],[-9/7,0]],
    [30,1,[3,0],[3,-9/7]]
  ].map(([number,limit,...goals])=>{
    const base=orders[number-1],id=Object.keys(base.targets||{})[0];
    const plans=goals.map(([handTurns,other])=>({
      ...base,handTurns,targets:id?{[id]:other}:{}
    }));
    return {number,limit,plans};
  });
  function differences(a,b) {
    return a.map((part,i)=>same(part,b[i])?-1:i).filter(i=>i>=0);
  }
  window.ClockBench={orders,shifts,differences,daily,asFraction,initial,inspect,enumerate,hint,nearest,valid,same};
})();
