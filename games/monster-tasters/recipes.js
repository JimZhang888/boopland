/* Each tray is a set of experiments. Only the letters in a recipe name
   matter. Trays and recipes use the same permutation of the ingredients. */
(() => {
  'use strict';
  const types = ['one', 'both', 'either', 'odd', 'except', 'twins', 'split'];
  const singles = ['a','b','c'], pairs = ['ab','ac','bc'];
  const all = [...pairs,'ad','bd','cd'];
  const orders = [...pairs,'ba','ca','cb'];
  const fork = ['ab','ba','ac','ca','bd','db'];
  const definitions = [
    // First two lessons: isolate a trait, then remove one at a time.
    [singles, [1,2,4]],
    [singles, [3,5,6]],
    [[...singles,'d'], [1,2,4,8,3,5]],
    [[...singles,'d'], [5,10,1,14,9,6,11,4]],
    // Require both. Three-ingredient samples test three pairs at once.
    [pairs, [3,5,6]],
    [['ab','ad','bc','cd'], [3,9,6,12,7,14]],
    [all, [3,5,6,9,10,12,7,11]],
    [all, [7,13,11,14,1,3,10,5]],
    // Inclusive or. A refusal now rules out two ingredients at once.
    [pairs, [1,2,4,3,5,6]],
    [['ab','bc','cd','ad'], [1,2,4,8,9,6]],
    [all, [1,2,3,6,9,5,10,12]],
    [all, [1,2,4,5,11,10,9,8]],
    // Exactly one. Complementary samples return identical results.
    [pairs, [1,2,4,3,5,6]],
    [['ab','ac','bd','cd'], [3,10,1,14,2,13]],
    [all, [1,2,4,7,8,11,13,14]],
    [all, [3,5,9,14,12,6,10,8]],
    // Order matters. The same feature can be wanted or forbidden.
    [['ab','bc','ca'], [1,2,4,3,5,6]],
    [orders, [1,2,4,3,5,6]],
    [fork, [1,13,11,2,6,3,9,12]],
    [['ab','ac','bc','bd','ca','dc'], [7,13,10,2,3,4,5,9]],
    // Guests taste together. Identify two preferences from a shared bite.
    [['ab','bc','ca'], [1,2,4,3,5,6]],
    [orders, [1,2,4,3,5,6]],
    [fork, [1,2,4,8,14,13,11,7]],
    [['ab','cb','ca','da','dc','bd'], [3,12,1,5,10,8,6,9]],
    // A takes both. B takes the first only, vetoing the second.
    [orders, [1,2,4,3,5,6]],
    [fork, [1,2,4,8,3,5,10,12]],
    [['ab','ac','ad','ba','bc','bd'], [3,9,10,1,2,7,11,13]],
    // No reply to a single sample can identify this final pair.
    [['ab','ac','ba','bc','da','dc'], [1,2,7,8,10,11]]
  ];
  function taste(type, [a,b], food) {
    const x = !!(food & a), y = !!(food & b);
    switch(type) {
      case 'one': return +x;
      case 'both': return +(x && y);
      case 'either': return +(x || y);
      case 'odd': return +(x !== y);
      case 'except': return +(x && !y);
      case 'twins': return +x + 2*y;
      case 'split': return x ? (y ? 1 : 2) : 0;
    }
  }
  function permutations(list) {
    if (!list.length) return [[]];
    return list.flatMap(v => permutations(list.filter(b => b !== v)).map(p => [v,...p]));
  }
  const masks = [[1,2,4],[1,2,4,8]].map(permutations);
  const count = definitions.length;
  const variants = i => masks[+definitions[i][0].some(key => key.includes('d'))];
  const distance = (a,b) => [1,2,4,8].filter(bit => (a^b) & bit).length;
  // Search the public decision tree. A move is safe if every reply can
  // still be resolved within the budget. No secret is available here.
  function planner(tray, read) {
    const cache = new Map();
    function plan(ids) {
      if (ids.length < 2) return {depth:0, moves:[]};
      const key = ids.join();
      if (cache.has(key)) return cache.get(key);
      const moves = [];
      for (const food of tray) {
        const buckets = new Map();
        for (const i of ids) {
          const value = read(i,food);
          if (!buckets.has(value)) buckets.set(value,[]);
          buckets.get(value).push(i);
        }
        if (buckets.size < 2) continue;
        const parts = Array.from(buckets.values());
        const depth = 1 + Math.max(...parts.map(group => plan(group).depth));
        const worst = Math.max(...parts.map(group => group.length));
        moves.push({food,depth,worst,buckets});
      }
      moves.sort((a,b) => a.depth-b.depth || a.worst-b.worst);
      const result = {depth:moves[0]?.depth ?? Infinity,moves};
      cache.set(key,result);
      return result;
    }
    return plan;
  }
  // A whole tray has to separate every pair before we see any responses.
  // At most eight treats, so enumerate all shortest sets once per table.
  function sampler(tray, ids, read) {
    const pairs = ids.flatMap((a,i)=>ids.slice(i+1).map(b=>[a,b]));
    const collision = tests => pairs.find(([a,b])=>tests.every(v=>read(a,v)===read(b,v)));
    let size=Infinity, sets=[];
    for(let mask=1;mask<(1<<tray.length);mask++){
      const tests=tray.filter((_,i)=>mask & (1<<i));
      if(tests.length>size || collision(tests)) continue;
      if(tests.length<size){ size=tests.length;sets=[]; }
      sets.push(tests);
    }
    const next = tests => sets.find(set=>tests.every(v=>set.includes(v)))?.find(v=>!tests.includes(v));
    return {size,collision,next};
  }
  function table(i, variant=0, whole=false) {
    const type = types[Math.floor(i/4)];
    const [names, samples] = definitions[i];
    const bits = variants(i)[variant];
    const rules = names.map(s => [...s].map(c => bits[c.charCodeAt(0)-97]));
    const tray = samples.map(n => bits.reduce((m,v,k) => m + ((n>>k & 1) ? v : 0),0));
    const ids = rules.map((_,k) => k);
    const read = (k,v) => taste(type,rules[k],v);
    const plan = planner(tray,read);
    const batch = whole ? sampler(tray,ids,read) : null;
    const limit = batch ? batch.size : plan(ids).depth;
    const twin = type === 'twins' || type === 'split';
    const starters = [bits.length === 3 ? 7 : 15,0];
    // Free records never favor any one of the hypotheses.
    const remaining = (secret,tests) => ids.filter(k => tests.every(v => read(secret,v) === read(k,v)));
    function hint(active, tests) {
      const cost = v => Math.min(...[...tests,...starters].map(w => distance(w,v)));
      return [...plan(active).moves].sort((a,b) =>
        a.depth-b.depth || a.worst-b.worst || cost(a.food)-cost(b.food))[0];
    }
    return {type, bits, tray, rules, ids, limit, batch, twin, starters, read, plan, remaining, hint};
  }
  const api = {count, types, table, variants};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.TasterRecipes = api;
})();