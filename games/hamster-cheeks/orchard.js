// Each entry contains the minimum cascade and the entire visible fruit string.
// The only pre-placed fruit is the first apple in the four-pair puzzle.
const Orchard = (() => {
  'use strict';
  const levels = [
    ["1AABBAACC","1ABBACCAA","1ABABCCAA"],
    ["1BACCAABA","1CCBAACBC","1ABABCACA"],
    ["1BAABCAAC","1CAACAABABA","1AABBCBBCBB"],
    ["1AABBACAC","1CCACCBBCCA","2CABCACCBCC"],
    ["1ABACCBAA","1BBCBCBAABB","2BCBCBABABB"],
    ["1AABBAACACA","1BBCBCBABBA","2BABBCABACBBA"],
    ["1ACBCBAABAB","2BABCACACAC","2BACAADBADDCD"],
    ["1CAABCAACCB","2AACABCABAA","2DDBDCABAADCA"],
    ["1BBABACBAAC","2BCBACABABA","2DCDBADDADBDC"],
    ["1BBCCABACBC","2BABAABBCAC","2DCABBABABDCA"],
    ["1ACABCABABB","2CBACABCDCDAA","3CACAACABCDBD"],
    ["1ABCACACBAC","2ABDBCBBAACAD","3ACAADAADABCB"],
    ["1ABACACBDDA","2DDADBDCDACDB","3BDBAACBBCCDC"],
    ["1DBDCAABACA","2ACBBCDCBCDBA","3ACCDDCABCAAB"],
    ["1ABDCCABDAA","2BAADDBDDAACC","3DACCDBDDBBAB"],
    ["2CCDDCBACBA","3BDBABBAADCCA","3CDDCADBADBDD"],
    ["2ADCDDABDBC","3ABDADCAADBCD","3DCDCDCBCDABA"],
    ["2DBDADCACBD","3CBADCBABAADB","3ADAADBDCBDCA"],
    ["2DACDBADCBDCC","3BCCACDACDCCB","3CCDADBABCBCB"],
    ["2DCBDADBDACDD","3BABADABBCDAC","3ADADCDBCCDBC"],
    ["4AABAACBC","1BACDCBCBABCD","3BDBBCACCDBCA"],
    ["1DBDCBABDCBDA","3BACDCDBADBDB","4AACDCADBABCC"],
    ["1ABDABCBADBAC","3DCDDACADBABA","4AABCCAABDCCD"],
    ["1BDABCDDBDABC","3DBCDCDABBDAB","4BBDDBADBACDC"],
    ["2CBBCCABDDBAC","3AADAACBACBDA","4DDAACBBAABCB"],
    ["2BBADDBBDCCDA","3DDADACCDBABA","4BBCDCACDCADD"],
    ["2ACBDBDDABDCB","3DBDCCDBCDCAA","4CCACCBABAADD"],
    ["2DBBDDACBBCAD","3CADADCBDDBDD","4AADDBAACBCDD"],
    ["3DACCDCDBCBAD","4BBCADCDBCACB","4BBACAACDCACD"],
    ["3CCBDAADBCCBB","4DABDCDADBACA","4DDBBCBCCABCA"],
    ["3CCBDCCADBACC","4DCDADABCDABA","4CCBDCCBACCDA"],
    ["3BCCBDABABBDB","4BCCAABADABDB","4BBADCCDBBCAC"],
    ["4DCADDACBDABA","4ACBABCCBDCBD","4CCABDDBCBCAB"],
    ["4CABABCBDBADA","4CBCDAADBCAAC","4AACBCDACBDAC"],
    ["4DBDABBCACDBD","4ABCDABDCDADA","4DDABDBCDCBAB"],
    ["4DBDCCDBACCDA","4DABABBDCAABC","4CCBDBADCDACD"],
  ].map(row => row.map(code => ({
    target: Number(code[0]), fruit: code.slice(1),
    start: code.slice(1) === 'AABAACBC' ? 'L' : ''
  })));

  function start() {
    return {cups:['',''], best:0, pairs:0, chain:0, path:''};
  }

  // The rightmost character of each stack touches the mouth.
  function put(row, s, move) {
    const side = move === 'L' ? 0 : 1;
    const fruit = row.fruit[s.path.length];
    if (!fruit || s.cups[side].length === 4) return null;
    const cups = s.cups.slice();
    cups[side] += fruit;
    let chain = 0;
    while (cups[0] && cups[0].at(-1) === cups[1].at(-1)) {
      cups[0] = cups[0].slice(0,-1);
      cups[1] = cups[1].slice(0,-1);
      chain++;
    }
    return {cups, best: Math.max(s.best, chain), pairs: s.pairs+chain, chain, path:s.path+move};
  }

  function status(row, s) {
    if (s.cups[0].length+s.cups[1].length === 8) return 'blocked';
    if (s.path.length < row.fruit.length) return 'play';
    if (s.cups[0] || s.cups[1]) return 'leftover';
    return s.best >= row.target ? 'clear' : 'short';
  }

  function replay(row, path=row.start) {
    if (typeof path !== 'string' || !path.startsWith(row.start) ||
        path.length > row.fruit.length || /[^LR]/.test(path)) return null;
    let s = start();
    for (const m of path) {
      s = put(row,s,m);
      if (!s) return null;
    }
    return s;
  }

  // Look ahead on demand. At most 12 fruits, no solutions stored in the page.
  function solve(row,s) {
    const state = status(row,s);
    if (state !== 'play') return state === 'clear' ? s.path : null;
    const options = ['L','R'].map(m => put(row,s,m)).filter(Boolean);
    if (s.best >= row.target || row.target === 1)
      options.sort((a,b) => b.chain-a.chain);
    for (const next of options) {
      const path = solve(row,next);
      if (path) return path;
    }
    return null;
  }

  function hint(row,s) {
    let path = s.path;
    while (path.length >= row.start.length) {
      const solution = solve(row,replay(row,path));
      if (solution) return {undo:s.path.length-path.length, move:solution[path.length]};
      path = path.slice(0,-1);
    }
  }

  // The three decks are unique up to renaming fruit. Each fruit string admits
  // both a minimum-goal solution and a solution exactly one chain longer.
  const decks = [
    // 1 → 2
    (
      'BADACCAABD DBACBBABCD BADDAACABC BCADACDBDD DABCCBBADB CDADDBBDCA' + ' ' +
      'CCBDCAADBC DACBCABBDB BADABBCCBD BDCCAACDBC ACBCDDADDB CDADCCBCBA' + ' ' +
      'AACABDBADC BADCABBCDB ACDBABDCAA DBBCCBABDA DCCDDABADB BDACAACDBA' + ' ' +
      'ACCDBCBDCA ADCBDDBDAC CDDADBDABC BBACDBDCBA CCBBCADACD DABCBADDCD' + ' ' +
      'CADAADBACB CDABDBCBBA DCBDADABCD ABBDCDBBAC BDCDADCDAB BDDADDCABC' + ' ' +
      'CBAADBAACD BDADBCDDCA CDDBABCADD BCDDCADABD CADBDBBACB CDCCBABCAD' + ' ' +
      'ACDCBDDBAD ABCCBCDCAD DCBCDBBAAB CBDAADABCA ABDBCAACAD BADCCACCBD' + ' ' +
      'DCBABCADCC CDADCABBAA ACDDBDDCAB AABDCCADBA CCABDBADCC BDADBCCBBA' + ' ' +
      'ADBACAACBD BDADAACABC ABCDBBDACB'
    ).split(' '),
    // 2 → 3
    (
      'DCDBDBACDA BADCABDCDD CDADBADCBD ADBCBACBDB BBAABACCAB DCDADCBDBA' + ' ' +
      'CDADBCDBDA ADCDBCACBC BDCBABBDAC ACAADBDCAB CBDACDABDD BBAACBBCBB' + ' ' +
      'DADBCAABAC CBABBDACBD ADCBCADAAB CBBCBAACCB CDABCBBDBA DBCACDAABA' + ' ' +
      'ADCDBCACCB BAACAACBAA BBCBACCABC CADBCACCDB DBCBADBBCA CDACBDACCB' + ' ' +
      'BCADCABADA DABDCBBABC DAACABADCB DABADDCDBC CBDBCADABB CBDADCBADD' + ' ' +
      'DBCBDCABBA DCBACBBDAB DBBCABDABC CABDCADBAA DADCBDCABD ADBDCADBDC' + ' ' +
      'DBACDABACA DCDABDABCD ACDBAABCDA AACBBAACAA BBDACBACDB CBACDAABDA' + ' ' +
      'CBDBABCABD CDCCBABCDA BAACAACAAB DABCADCDBD ACABADCDBA DADDBCDCAB' + ' ' +
      'BABCADBCBD AACAABBCBB DACBCACCBD BCABBDBADC DAABCACDBA BBCBBCBAAB' + ' ' +
      'ADCBBDBACB BBABDCBADC DACDBCACBC CBADCBCCDA CDDACBDBAD CCBCAACBCC' + ' ' +
      'BCDABCBABD BCACDCCDBA DACABDCDDB BDACABCDCC'
    ).split(' '),
    // 3 → 4
    (
      'DABCCABADBBA CDACBADBABBA DBCABDCDCACD CBDDBCAABDDB AABDADACBCAA BDAADBCDADCA' + ' ' +
      'DADACBBDDACA DDADBCBCDCAC DCDCBDAADCBC BAADCDBBDCDB CABABDCDBAAB CBCBADDBDBAD' + ' ' +
      'AACDBBDCABBA BDDBCCDDCACA CBCDDBADDBAB BAABBCCAADBD BAABDDCADACD BBCCDBDBDADA' + ' ' +
      'CADCBDACACBA BCDBABDBCBAB CBDDABCDCACD DCCABADDCCBD ACDACBADACBC DBCBDCCABCBA' + ' ' +
      'CCDCACAADABB ACBCBADACCDA AADADADBBCDC BDBCDADACBDB BBADADCDDACA ADBCACBDABBA' + ' ' +
      'BDACBADCACCA CCDBABADCBBC ACBDCBABCBDC CDDCBDADBADD BABADDCAABCB DCCDADBDBCAC' + ' ' +
      'CABADBBACDBA CBBABCBADBBD BCAACDDCBAAC BBDACACBABDA ABCABBDCABDA ABCDCDBBACCB' + ' ' +
      'ACCAADCDBCAB CDACCBACADBA DABACBADBCAB CDACCBCDCABC DCDBDABDBCAB CABADBCACADC' + ' ' +
      'ADCAABDCABCC DDCDAABDBBCB DBABBCBDBACB DCADACDAABDB ADCBADACBDAD BDABDCAACDAD' + ' ' +
      'DACDABDCDBAA DDBABCCAACCA AACDDBCAACBC DACABDBCDBBD ACABDBBCADBA BADDBCCAACCA' + ' ' +
      'DBCBDCABBCAC BABACDCCAADC ADDBABABBCAC DCDBACDCBADC'
    ).split(' '),
  ];

  function challenge(ids) {
    return ids.map((id,i)=>({fruit:decks[i][id],target:i+1,cap:i+2,start:''}));
  }

  // Reflection preserves a solution. Fix the first input to L to compare
  // the complete decision trees without needing to enumerate their mirrors.
  function routes(row) {
    const wins=[];
    function search(s) {
      const state=status(row,s);
      if (state==='clear')wins.push(s.path);
      if (state!=='play')return;
      for (const dir of ['L','R']) {
        const next=put(row,s,dir);
        if (next)search(next);
      }
    }
    search(replay(row,'L'));
    return wins;
  }

  function deal(recent=[],random=Math.random) {
    const prior=recent.length ? challenge(recent[0]) : null;
    return decks.map((deck,i)=>{
      const paths=prior ? routes(prior[i]) : [];
      const available=deck.map((_,id)=>id).filter(id=>!recent.slice(0,5).some(t=>t[i]===id));
      // Random sampling without replacement, with a bounded search. Even the
      // least connected row has six compatible successors before exclusions.
      while (available.length) {
        const n=Math.floor(random()*available.length);
        const id=available.splice(n,1)[0];
        const candidate={fruit:deck[id],target:i+1,start:''};
        if (!paths.some(path=>{
          const state=replay(candidate,path);
          return state && status(candidate,state)==='clear';
        })) return id;
      }
      throw Error('No compatible fruit string');
    });
  }
  // Four-fruit endgames. Fruit already in the cheeks carries no chain credit.
  const endings=[
    ["ABA","B","CCAA",2], ["B","A","AABA",2], ["CCBA","","ACBC",2], ["BA","","ACBC",2],
    ["A","B","ACBC",2], ["","BA","ACBC",2], ["","AA","BABA",2], ["ABC","A","CBAA",2],
    ["AB","AC","CBAA",2], ["","BA","BABB",2], ["","CA","CBBA",2], ["BAC","BBB","CBBA",2],
    ["BCB","A","CBBA",2], ["BC","BA","CBBA",2], ["","ACAC","ACAC",2], ["BC","DB","DDCD",2],
    ["ABA","B","CACA",3], ["","AA","CAAC",3], ["BBC","B","BCBB",3], ["B","BBC","BCBB",3],
    ["CCAB","","BCCA",3], ["CCAB","CC","BCCA",3], ["CCA","CCB","BCCA",3], ["CAB","CAC","CBCC",3],
    ["BACB","AA","CBBA",3], ["BAC","ABA","CBBA",3], ["BAC","DBA","DDCD",3], ["BAD","CBA","DDCD",3],
    ["A","ACD","DDCD",3], ["A","AAB","ACCB",3], ["DD","DC","ADCA",3], ["","DCAA","ADCA",3],
    ["BAA","B","CAAC",4], ["C","CBB","ABBA",4], ["BACD","BA","DDCD",4], ["ACBA","AC","BABB",4],
    ["A","ACB","CDBD",4], ["AC","ACBD","BDCC",4], ["CACB","","CACB",4], ["","CACB","CACB",4]
  ];
  function ending(index,path=''){
    if(!Number.isInteger(index)||!endings[index]||typeof path!=='string'||!/^[LR]{0,4}$/.test(path))return null;
    const [left,right,fruit,target]=endings[index],row={fruit,target,start:''};
    let state={...start(),cups:[left,right]};
    for(const side of path){
      state=put(row,state,side);
      if(!state)return null;
    }
    return {state,row,result:status(row,state)};
  }
  return { levels, put, replay, status, hint, challenge, deal, routes, decks, ending, endingCount:endings.length };
})();