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
  return { levels, put, replay, status, hint };
})();