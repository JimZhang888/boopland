(function(root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine'),require('./session'));
  else root.CornerLessons = factory(root.CornerEngine,root.CornerSession);
})(globalThis, function(E,S) {
  'use strict';
  // Real positions after blue has passed. Each token records player, piece,
  // orientation and two hex coordinates. The goal is additional green area.
  const lessons = [
    [0, 5, "0Z4234 1Z5398 0T5356 1I21c7 0T4075 1F5169 0P5193 1L52c3 0W5260 1N5249 0U51c0 1Y579c 0L4742 1V3296 0N5616 1T531b 0L5502 1I10d9 0V322a 1L4791 0I210a 1T4336 0Y552c 1O4014 0I1007 1I306d 0O4010 0I306c"],
    [0, 5, "0L5041 1Z5388 0I2165 1Z418b 0W5247 1Y54a5 0L4024 1I20ad 0N5108 1L5174 0I1063 1V53b1 0Y5100 1I1097 0I4149 1L415b 0U5170 1V31a1 0Z4102 1T522b 0T407a 1F55ba 0V3006 1P570a 0Z5275"],
    [0, 9, "0Z5333 1L4489 0L4346 1I404a 0W5173 1Z5019 0L57a4 1T52aa 0I3002 1P534c 0I2138 1N52c7 0N5581 1U5287 0F5330 1T420c 0V5116 1I109d 0T50a6 1I2107 0I10c1 0I4109 0V3162"],
    [2, 8, "0V5144 1T4388 0T4274 1F5696 0Y5070 1N5269 0Z5217 1Z404c 0L5003 1I1086 0T51a3 1Y5047 0L42c0 1L40c9 0P52c6 1V31ac 0V300a 1I2155 0W5110 1P531c 0Z4090 1W5014 0O4041 1O4007 0I1092 0I20a9"],
    [1, 8, "0L4032 1Y5288 0T4325 1L4786 0V5101 1F54b8 0I2047 1I21bb 0Y5638 1N50c4 0P5440 1V32a2 0V311c 1T5370 0I5063 1P51b0 0I31b4 1I10d3 0I10c3 1I3084 0L533c"],
    [2, 10, "0I4143 1P5489 0Y5752 1L43ab 0T5074 1U525b 0N5780 1F5496 0T4127 1Z41c4 0L5209 1Y5047 0F5505 1I1087 0I20c2 1T422c 0P5602 1I30b9 0V3140 1I2155 0Z4000 0Z5177"],
    [0, 15, "0X5032 1P5488 0P5355 1Z4059 0I4147 1I30ab 0W5304 1L5294 0I2130 1L40b1 0F524b 1Y54c7 0N5551 1F517b 0Y5629 1T5063 0V5102 1I2090 0I107b 1I10b9 0V3392 1V33c4 0Z4384 0L500a"],
    [0, 12, "0Z5142 1W5188 0W5311 1F53b9 0V5055 1V509b 0O4085 1T405b 0T50a4 1L4438 0V30c7 1I302c 0Y5225 1I107d 0U5181 1U510b 0P5709 1V3168 0I3100 1I21dc 0L4004 0T42a1"],
    [3, 18, "0Z5333 1I3079 0I2012 1V335a 0I4103 1I5028 0Z4216 1T5065 0W5252 1T402a 0V3260 1L552c 0N5208 1Y56aa 0L5700 1P56a6 0L4381 1I1094 0V5393 1L42cb 0T40b0 1I20c6 0I10d2 0I5029"],
    [1, 21, "0U5043 1P5289 0F5015 1Y5685 0P5738 1T52a4 0I315a 1V32ac 0N5321 1T43c1 0T5370 1I10a8 0I20a0 1L44c9 0Y5000 1Z4082 0T400a 1I21d4 0I100c 0L403b"],
    [0, 21, "0F5332 1U5388 0T5154 1W52ab 0Z5361 1V336b 0P5236 1Z42a6 0V3280 1P5658 0V5106 1L42c3 0L4519 1T43a3 0L53a1 1I31d7 0I1050 1I104b 0W5067 1Y570c 0Y5010 1I2086 0I2087"],
    [1, 22, "0P5343 1W5388 0T4225 1F52b5 0W5121 1L4785 0N5707 1I2187 0Z5372 1I41d8 0V3304 1Y54c1 0U51a0 1T42ab 0I2180 1V308c 0Y5448 1I1076 0V531a 1I3047 0L4601"],
  ].map(([map,target,tokens]) => ({
    map,target,history:tokens.split(' ').map(s => ({
      player:+s[0],piece:s.slice(1,3),orientation:+s[3],x:parseInt(s[4],16),y:parseInt(s[5],16)
    }))
  }));
  function start(index, moves = []) {
    const {map,history} = lessons[index];
    const game = E.replay(history,{map});
    let session = {...S.create({rounds:1,map}),game};
    if (!Array.isArray(moves) || moves.length>21) throw Error('moves');
    for (const m of moves) {
      if (m.player !== 0) throw Error('turn');
      session = S.play(session,m);
    }
    return session;
  }
  const progress = (index,game) => game.history.slice(lessons[index].history.length);
  const gain = (index,game) => progress(index,game).reduce((n,m)=>n+E.BY_ID[m.piece].size,0);
  function empty() { return {current:null, lines:lessons.map(()=>[]), best:lessons.map(()=>[])}; }
  function restore(text) {
    const book = empty();
    if (!text || text.length > 60000) return book;
    try {
      const data = JSON.parse(text);
      if (Number.isInteger(data.current) && lessons[data.current]) book.current = data.current;
      lessons.forEach(({target},i) => {
        for (const field of ['lines','best']) {
          const moves = data[field]?.[i];
          if (!moves?.length) continue;
          try {
            const {game} = start(i,moves);
            if (field==='lines' || (game.status==='over' && gain(i,game)===target))
              book[field][i] = progress(i,game);
          } catch {} // Drop only the damaged line.
        }
      });
    } catch {}
    return book;
  }
  return Object.freeze({lessons,start,progress,gain,restore,empty});
});
