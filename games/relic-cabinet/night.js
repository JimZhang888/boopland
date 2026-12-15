// A fresh shipping manifest is independent of the relics' permanent traits.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./data.js'));
  else root.NightShift = factory(root.RelicData);
})(globalThis, function (D) {
  'use strict';
  const rows = [0,1,2,3,4], columns = [0,1,2,3];
  const pairs = ['01 02 03 04','01 12 23 34','01 02 03 34'];
  function permutations(ids) {
    return ids.length ? ids.flatMap(n => permutations(ids.filter(i => i !== n)).map(p => [n,...p])) : [[]];
  }
  const orders = permutations(rows);
  const rng = seed => () => {
    seed = (seed + 0x6D2B79F5) >>> 0;
    let n = Math.imul(seed ^ seed >>> 15, seed | 1);
    n ^= n + Math.imul(n ^ n >>> 7, n | 61);
    return ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
  function shuffle(array, random) {
    const a = array.slice();
    for (let i=a.length-1; i>0; --i) {
      const j=Math.floor(random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  const count = (line, clues) => clues.filter(([k,v]) => line[k]===v).length;
  const matches = board => rows.filter(i => count(board.tags[i],board.clues)===2);
  function make(seed, index, attempt=0) {
    const random = rng(seed ^ Math.imul(index+1,0x9e3779b1));
    const family = shuffle([0,1,2,3,4,5],rng(seed))[index];
    const ids = shuffle(rows,random).map(n=>family*5+n);
    // Each tool splits the manifest into a pair and a trio. No one reading
    // can identify a parcel. The four partitions form a star, path or fork.
    const tier = Math.floor(index/2);
    const groups = shuffle(pairs[Math.floor(random()*pairs.length)].split(' '),random);
    const palette = [D.marks,[40,90,160],D.glows,D.tones].map(a=>shuffle(a,random));
    const tags = shuffle(rows,random).map(n=>groups.map((pair,k)=>palette[k][Number(pair.includes(n))]));
    const options = [];
    for (let mask=0; mask<16; ++mask) {
      for (const subset of (tier===0 ? [3,5,6,9,10,12] : tier===1 ? [7,11,13,14] : [15])) {
        if (mask & ~subset) continue;
        const clues = columns.filter(k=>subset>>k&1).map(k=>[k,palette[k][mask>>k&1]]);
        if (matches({tags,clues}).length===1) options.push(clues);
      }
    }
    const clues = shuffle(options[Math.floor(random()*options.length)],random);
    const order = shuffle(orders,random)[attempt%120];
    return {family,ids,tags,clues,order,tier,budget:[6,5,6][tier],cap:tier===2?2:6};
  }
  function evidence(board, scans) {
    let pool=orders;
    for (const [bag,k] of scans) {
      const reading=board.tags[board.order[bag]][k];
      pool=pool.filter(p=>board.tags[p[bag]][k]===reading);
    }
    return pool;
  }
  function locations(pool, row) { return rows.filter(bag=>pool.some(p=>p[bag]===row)); }
  function candidates(pool, bag) { return rows.filter(row=>pool.some(p=>p[bag]===row)); }
  function capacity(board, scans, k) { return board.cap-scans.filter(scan=>scan[1]===k).length; }
  function useful(board, pool, bag, k) {
    const v = board.tags[pool[0][bag]][k];
    return pool.some(p=>board.tags[p[bag]][k]!==v);
  }
  // Hint search sees only the manifest and surviving permutations. Both
  // outcomes must work. Indistinguishable unprobed bags need one branch.
  function plan(board,scans,row) {
    const caps=columns.map(k=>capacity(board,scans,k));
    const tried=scans.reduce((mask,[bag])=>mask | (1<<bag),0);
    function solve(pool,left,used) {
      const possible=locations(pool,row);
      if (possible.length===1) return true;
      if (possible.length>2**left) return false;
      const moves=[];
      let fresh=false;
      for (const bag of rows) {
        if (!(used>>bag&1)) { if (fresh) continue; fresh=true; }
        for (const k of columns) {
          if (caps[k]<=0) continue;
          const yes=[], no=[];
          for (const p of pool) (board.tags[p[bag]][k]===board.tags[row][k]?yes:no).push(p);
          if (!yes.length || !no.length) continue;
          moves.push({bag,k,yes,no,rank:(possible.includes(bag)?0:500)+yes.length});
        }
      }
      for (const {bag,k,yes,no} of moves.sort((a,b)=>a.rank-b.rank)) {
        caps[k]--;
        const ok=solve(no,left-1,used | 1<<bag) && solve(yes,left-1,used | 1<<bag);
        caps[k]++;
        if (ok) return [bag,k];
      }
      return false;
    }
    return solve(evidence(board,scans),board.budget-scans.length,tried);
  }
  function round(attempt=0) { return {attempt,row:null,bag:0,scans:[],help:false,status:'open'}; }
  function create(seed) { return {version:1,seed:seed>>>0,history:[],current:round()}; }
  function inspect(board,r,bag,k) {
    return rows.includes(bag) && columns.includes(k) && r.scans.length<board.budget &&
      capacity(board,r.scans,k)>0 && useful(board,evidence(board,r.scans),bag,k);
  }
  function evaluate(board,r) {
    if (!rows.includes(r.row)) return 'pick';
    const slots=locations(evidence(board,r.scans),r.row);
    if (slots.length>1 && r.scans.length<board.budget && rows.some(bag=>columns.some(k=>inspect(board,r,bag,k)))) return 'more';
    if (count(board.tags[r.row],board.clues)!==2) return 'mismatch';
    if (slots.length!==1) return 'ambiguous';
    if (slots[0]!==r.bag) return 'conflict';
    return 'sealed';
  }
  function act(state, a) {
    const s=JSON.parse(JSON.stringify(state)), r=s.current;
    const board=make(s.seed,s.history.length,r.attempt);
    if (a.type==='next' && r.status==='sealed' && s.history.length<5) {
      s.history.push(r); s.current=round();
    } else if (a.type==='again' && r.status!=='open' && r.status!=='sealed') {
      s.current=round((r.attempt+1)%1000000);
    } else if (r.status==='open') {
      if (a.type==='row' && rows.includes(a.row)) r.row=a.row;
      if (a.type==='bag' && rows.includes(a.bag)) r.bag=a.bag;
      if (a.type==='help') r.help=true;
      if (a.type==='scan' && r.row!==null && inspect(board,r,r.bag,a.k)) r.scans.push([r.bag,a.k]);
      if (a.type==='submit') {
        const result=evaluate(board,r);
        if (!['pick','more'].includes(result)) r.status=result;
      }
    }
    return s;
  }
  function restore(raw) {
    try {
      if (!raw || raw.length>8000) return null;
      const x=JSON.parse(raw);
      if (x.version!==1 || x.seed!==(x.seed>>>0) || !Array.isArray(x.history) || x.history.length>5) return null;
      const s=create(x.seed);
      for (const item of [...x.history,x.current]) {
        if (!Number.isInteger(item.attempt) || item.attempt<0 || item.attempt>=1000000 ||
          !(item.row===null || rows.includes(item.row)) || !rows.includes(item.bag) ||
          typeof item.help!=='boolean' || !Array.isArray(item.scans) || item.scans.length>6 ||
          (item.row===null && item.scans.length)) return null;
        const board=make(x.seed,s.history.length,item.attempt), r=round(item.attempt);
        for (const a of item.scans) {
          if (!Array.isArray(a) || a.length!==2 || !inspect(board,r,...a)) return null;
          r.scans.push(a);
        }
        Object.assign(r,{row:item.row,bag:item.bag,help:item.help});
        if (item.status!=='open') {
          r.status=evaluate(board,r);
          if (r.status!==item.status || ['pick','more'].includes(r.status)) return null;
        }
        if (s.history.length<x.history.length) {
          if (r.status!=='sealed') return null;
          s.history.push(r);
        } else s.current=r;
      }
      return s;
    } catch { return null; }
  }
  return Object.freeze({rows,columns,make,create,count,matches,act,evidence,candidates,locations,inspect,evaluate,plan,capacity,restore});
});