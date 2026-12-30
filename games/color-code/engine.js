// Each code is a string of stamp numbers. Only public rows enter the deductions.
(() => {
  'use strict';
  const banks = new Map();
  function codes(n, repeat) {
    const key = n * 2 + Number(repeat);
    if (!banks.has(key)) {
      const list = [];
      function add(s) {
        if (s.length === n) return list.push(s);
        for (const ch of '123456') if (repeat || !s.includes(ch)) add(s + ch);
      }
      add('');
      banks.set(key, list);
    }
    return banks.get(key);
  }

  // Consume exact matches first. No mark can also be spent on a misplaced one.
  function score(secret, guess) {
    let exact = 0, near = 0;
    const spare = [0,0,0,0,0,0,0];
    for (let i = 0; i < secret.length; i++) {
      if (secret[i] === guess[i]) exact++;
      else spare[secret[i]]++;
    }
    for (let i = 0; i < secret.length; i++) {
      if (secret[i] !== guess[i] && spare[guess[i]] > 0) {
        near++;
        spare[guess[i]]--;
      }
    }
    return {exact, near};
  }
  function clue(secret, guess, type = 'both') {
    const {exact, near} = score(secret, guess);
    if (type === 'total') return {guess, total: exact + near};
    if (type === 'spot') return {guess, exact};
    return {guess, exact, near};
  }
  function fits(code, row) {
    const {exact, near} = score(code, row.guess);
    return row.total != null ? exact + near === row.total :
      exact === row.exact && (row.near == null || near === row.near);
  }
  function narrow(bank, rows) {
    return bank.filter(code => rows.every(row => fits(code, row)));
  }
  // Partition public candidates by all possible feedback, before the player
  // commits either probe. No current answer, pencil marks or private rows.
  function branches(bank, guess) {
    const outcomes=new Map();
    for(const candidate of bank) {
      const {exact,near}=score(candidate,guess);
      const key=exact*10+near;
      outcomes.set(key,(outcomes.get(key)||0)+1);
    }
    const counts=[...outcomes.values()];
    return {outcomes, worst:Math.max(0,...counts),
      mean:bank.length?counts.reduce((s,n)=>s+n*n,0)/bank.length:0};
  }
  function day(date = new Date()) {
    return [date.getFullYear(), date.getMonth()+1, date.getDate()].map(x => String(x).padStart(2,'0')).join('-');
  }
  function daily(date) {
    let h = 2166136261;
    for (const c of 'ink/' + date) h = Math.imul(h ^ c.charCodeAt(0),16777619);
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
    h = (h ^ (h >>> 16)) >>> 0;
    const n = 4 + (h & 1), repeat = !!(h & 2);
    const pool = codes(n, repeat);
    return {n, repeat, answer: pool[(h >>> 2) % pool.length]};
  }
  // Prove a single elimination from the shortest subset of public clues.
  function proof(bank, rows, slot, digit) {
    const possible = bank.filter(s => s[slot] === digit);
    const tested = rows.map(r => possible.map(s => fits(s, r)));
    function search(pick, start, size) {
      if (!size) return possible.some((_, i) => pick.every(j => tested[j][i])) ? null : pick;
      for (let j=start; j<=rows.length-size; j++) {
        const found = search([...pick,j], j+1, size-1);
        if (found) return found;
      }
      return null;
    }
    for (let size=1; size<=rows.length; size++) {
      const found = search([],0,size);
      if (found) return found;
    }
    return null;
  }
  // '!' reveals the exact count alone. '+' reveals only the sum.
  const files = [
    [false,"456","123","415","416"],
    [false,"564","456","512"],
    [true,"224","222","444","241"],
    [true,"515","555","111","533","335"],
    [false,"364","461","516","634"],
    [false,"1634","4516","2635","3624"],
    [false,"4263","4123","4153","6241"],
    [false,"3524","4521","6542","2461"],
    [false,"1642","1263","4156","1354","3516"],
    [false,"62135","61345","41632","54613","21653"],
    [true,"1366","6425","6556","2311","2614"],
    [true,"2441","3445","1364","4435","2462"],
    [true,"4644","1162","3165","6256","1331"],
    [true,"52531","35556","14163","11214","42513","12432"],
    [true,"61162","14224","46123","36666","35445","53552"],
    [true,"251","+532","+135","162","621","564"],
    [true,"6522","!3633","!3124","4463","5662","5241"],
    [true,"61534","+25164","!43251","+15314","35561","51424"],
    [true,"14313","+54321","!61316","+34563","12162","55313"],
    [true,"33662","+16611","!36634","+51441","54436","36363"],
  ];
  function puzzle(id) {
    const [repeat, answer, ...hints] = files[id];
    const rows = hints.map(item => {
      const kind = {'!':'spot','+':'total'}[item[0]];
      return clue(answer, kind ? item.slice(1) : item, kind);
    });
    return {n: answer.length, repeat, answer, rows};
  }
  globalThis.InkCode = {codes,score,clue,fits,narrow,branches,day,daily,proof,puzzle,count: files.length};
})();

