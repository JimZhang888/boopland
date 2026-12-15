(() => {
  'use strict';
  const E = window.Tractor;
  // Hands use rank suffixes. The initial public plays also go through play().
  // The demonstrations stop when their explicit objective can be judged.
  const drills = [
    ['feed', 'h10 h3|h6 h4|h14 h2|h9 h8', 2, [1,1], ['h10'], t=>t.winner===2&&t.points===10],
    ['pair', 'h3 h3 h9 h9|h8 h8 c3 c4|h4 h4 c5 c6|h6 h6 d5 d6',1,[2,2,2],['h9 h9'], t=>t.winner===0],
    ['levelCut','d7 c14|h10 d4|h6 d3|h14 d6',1,[1,1,1],['d7'], t=>t.winner===0],
    ['pairCut','s4 s4 s14 j16|h13 h13 c14 c8|h3 h3 h5 h6|h8 h8 c4 c6',1,[2,2,2],['s4 s4'], t=>t.winner===0],
    ['bridge','h6 h6 h8 h8 h11 h11|h3 h3 h4 h4 c5 c6|h2 h2 h5 h5 c3 c3|h10 h10 h12 h12 s2 s2',1,[4,4,4],['h6 h6 h8 h8'], t=>t.winner===0],
    ['throw','h14 h13 h3|h12 h11 h5|h10 h8 h4|h9 h6 h2',0,[],['h14 h13'],t=>t.winner===0&&t.plays[0].cards.length===2],
    ['reserve','s3 j16|s14 s4|s2 s5|s13 s6',0,[],['s3','j16'],t=>t.winner===0,true],
    ['finish','j16 s8 s8 s9 s9|s5 s5 s6 s6 s3|s4 s4 s10 s10 s11|s12 s12 s14 s14 s2',0,[],['j16','s8 s8 s9 s9'],(t,s)=>s.result.bottomMultiplier===8&&t.winner===0,true],
    ['noSuit','h7 h7 j15 j15 s14 s14|d9 d9 d10 d10 c4 c4|d2 d2 d3 d3 d5 d5|d4 d4 d6 d6 c14 c14',1,[4,4,4],['h7 h7 j15 j15'],t=>t.winner===0]
  ];
  function load(index) {
    const [,encoded,leader,sizes] = drills[index];
    const cards = E.deck();
    function take(text) {
      return text.split(' ').map(key=>{
        const i = cards.findIndex(c=>E.face(c)===key);
        if (i<0) throw new Error(key);
        return cards.splice(i,1)[0];
      });
    }
    const s = E.create(1);
    Object.assign(s,{hands:encoded.split('|').map(take),dealer:index===7?1:0,
      level:7,levels:[7,7],trump:index===8?null:'s',turn:leader,phase:'play',
      bottom:take('d13 d11 d12 c2 c8 c9 c11 c12')});
    for (const n of sizes) {
      const error = E.play(s,s.turn,s.hands[s.turn].slice(0,n).map(c=>c.id));
      if (error) throw new Error(error);
    }
    return s;
  }
  function hint(index,s) {
    const faces = drills[index][4][s.trickNumber]?.split(' ') || [];
    const ids = [];
    for (const f of faces) {
      const c = s.hands[0].find(c=>E.face(c)===f&&!ids.includes(c.id));
      if (!c) return null;
      ids.push(c.id);
    }
    return ids.length && !E.validate(s.hands[0],s.hands[0].filter(c=>ids.includes(c.id)),s.trick[0]?.cards,s) ? ids : null;
  }
  function grade(index,s) {
    const drill = drills[index];
    return !s.lastTrick || (drill[6] && !s.result) ? null : drill[5](s.lastTrick,s);
  }
  window.TractorLessons = { names:drills.map(d=>d[0]),load,hint,grade };
})();
