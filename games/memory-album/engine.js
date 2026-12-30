/* Ordinary script, also loaded directly by the offline solver. Card identity
   travels with its sketch (including the ink impression) when two cards move. */
(() => {
  'use strict';
  const ids = ['sandals','teapot','ferry','fan','lantern','camera','parasol','fish','key','swallow','gourd','lute'];
  // Three spreads per outing. First item is the subject of the journal entry.
  const pages = [
    ['pair', [2,7,9,0], 12], ['pair', [0,2,7,5,9,10], 20], ['shade', [9,2,6,5,7,0], 20],
    ['shade', [1,3,6,8], 12], ['drift', [3,1,8,10,6,4], 20], ['both', [6,3,1,8,10,4,0,9], 28],
    ['trio', [7,10,2,5], 20], ['trio', [10,7,2,0,1,4], 32], ['etch', [5,7,10,4,2,9], 32],
    ['drift', [8,4,11,1,3,5,9,6], 26], ['etch', [11,8,4,3,1,10,0,2], 43],
    ['both', [4,8,11,5,2,0,6,1,3,7,9,10], 40]
  ];
  const sizes = [6,8,12];
  function day(d = new Date()) {
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  }
  const validDay = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) &&
    day(new Date(s+'T12:00:00')) === s;
  function shuffle(values, seed) {
    const a = values.slice();
    for (let i = a.length - 1; i; --i) {
      seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
      const j = Math.floor((seed >>> 0) * (i+1) / 4294967296);
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }
  function create(key) {
    if (typeof key !== 'string') throw Error('key');
    let rule, pool, par, seed;
    const free = /^f(6|8|12)-(\d{1,10})$/.exec(key);
    if (free && +free[2] > 0 && +free[2] <= 4294967295) {
      seed = +free[2];
      rule = 'pair';
      pool = shuffle(ids.map((_,i)=>i), seed ^ 0x54d56fa1).slice(0,+free[1]);
      par = pool.length * 3;
    } else if (/^p([0-9]|1[01])$/.test(key)) {
      [rule,pool,par] = pages[+key.slice(1)];
      seed = (Number(key.slice(1))+7) * 735913;
    } else if (key[0]==='d' && validDay(key.slice(1))) {
      const n = Date.parse(key.slice(1)) / 86400000;
      seed = Math.imul(n+180000, 2654435761);
      rule = ['drift','etch','shade','trio','both','pair','etch'][((n%7)+7)%7];
      const count = ['trio','etch'].includes(rule) ? 6 : (n%2 ? 8 : 12);
      pool = shuffle(ids.map((_,i)=>i), seed ^ 0x56ac15).slice(0,count);
      par = count === 6 ? 32 : count === 8 ? 26 : 40;
    } else throw Error('key');
    const size = ['trio','etch'].includes(rule) ? 3 : 2;
    const drift = ['drift','both'].includes(rule);
    const shade = ['shade','both','etch'].includes(rule);
    const count = pool.length;
    const deck = shuffle(Array.from({length: count*size}, (_,i) => ({
      id: ids[pool[i%count]], ink: shade && i<count
    })), seed);
    // Exhaust the actual deck by complete groups. A correct move never moves
    // another group. Failed moves are permutations and preserve this invariant.
    const solution = groups(deck, size);
    if (!solution || solution.length !== count || solution.length*size > par) throw Error('deck');
    return { key, rule, seed, count, size, par, drift, shade, deck, subject:ids[pool[0]],
      face:[], collected:[], log:[], turns:[], flips:0, streak:0, longest:0, misses:0, hints:0,
      hint:-1, peeked:false, done:false };
  }
  function groups(deck,size) {
    const map = new Map();
    deck.forEach(({id},i) => {
      if (!map.has(id)) map.set(id,[]);
      map.get(id).push(i);
    });
    const list = [...map.values()];
    return list.every(a => a.length===size) ? list : null;
  }
  function act(g,i) {
    if (g.done || !Number.isInteger(i)) return false;
    if (i===-1 && !g.peeked && !g.face.length) {
      g.peeked = true;
      g.flips += 4;
    } else if (i===-2 && g.hints<2 && g.face.length && g.hint<0) {
      g.hint = g.deck.findIndex((c,j)=> c.id === g.deck[g.face[0]].id && !g.face.includes(j));
      g.hints++;
      g.flips += 2;
    } else {
      if (!g.deck[i] || g.face.includes(i) || g.collected.includes(g.deck[i].id)) return false;
      g.flips++;
      g.face.push(i);
      g.hint = -1;
      const id = g.deck[i].id;
      const match = g.face.every(j=>g.deck[j].id===id);
      if (!match || g.face.length===g.size) {
        const slots = g.face;
        const turn = { slots, cards: slots.map(j=>g.deck[j]), match, cost:g.flips };
        g.turns.push(turn);
        g.face = [];
        if (match) {
          g.collected.push(id);
          g.longest = Math.max(g.longest, ++g.streak);
          g.done = g.collected.length === g.count;
        } else {
          g.misses++;
          g.streak = 0;
          if (g.drift) {
            const [a,b] = slots;
            [g.deck[a],g.deck[b]] = [g.deck[b],g.deck[a]];
          }
        }
      }
    }
    g.log.push(i);
    return true;
  }
  function restore(data) {
    if (!data || !Array.isArray(data.log) || data.log.length>4096) return null;
    try {
      const g = create(data.key);
      for (const i of data.log) if (!act(g,i)) return null;
      return g;
    } catch { return null; }
  }
  const stars = g => g.done ? 1 + Number(!g.peeked && !g.hints) + Number(g.flips<=g.par) : 0;
  // Four exposures in reading order. On a miss the player decides which
  // way the four prints travel, so even a miss can set up the next spread.
  function weaveMove(s,action) {
    if(s.left===0||!Number.isInteger(action))return false;
    if(s.picks.length<4){
      if(action<0||!s.deck[action]||s.picks.includes(action))return false;
      s.picks.push(action);
      if(s.picks.length===4){
        const [a,b,c,d]=s.picks.map(i=>s.deck[i]);
        s.match=a===c&&b===d;
      }
    }else{
      if(s.match){
        if(action!==-3)return false;
        for(const i of s.picks)s.deck[i]=null;
        s.left-=2;
      }else{
        if(action!==-1&&action!==-2)return false;
        const photos=s.picks.map(i=>s.deck[i]);
        const shift=action===-1?1:3;
        s.picks.forEach((i,j)=>s.deck[i]=photos[(j+shift)%4]);
      }
      s.picks=[];s.match=false;s.turns++;
    }
    s.log.push(action);
    return true;
  }
  function weave(key,log=[]) {
    if(typeof key!=='string'||!/^f6-\d{1,10}$/.test(key)||!Array.isArray(log)||log.length>4096)return null;
    try{
      const deck=create(key).deck.map(c=>c.id);
      const s={key,deck,picks:[],log:[],match:false,left:6,turns:0};
      for(const action of log)if(!weaveMove(s,action))return null;
      return s;
    }catch{return null;}
  }
  const api = { weave,weaveMove,ids,pages,sizes,day,validDay,create,act,groups,restore,stars };
  if (typeof module !== 'undefined') module.exports = api;
  else window.AlbumEngine = api;
})();