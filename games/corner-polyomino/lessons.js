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
  // These positions retain both players. Their targets are final margins
  // against an exact reply, not additional green squares.
  const duels = [
    [1, 5, "0L5231 1N5498 0Z4014 1F56ab 0Y5245 1Y5196 0L4100 1I21c9 0F5029 1V3184 0N5006 1V50a1 0P510c 1T4070 0I305a 1I10d2 0I100a 1Z4253 0V304c 1L5315 0T4387 1Z5312"],
    [2, 4, "0L5644 1I4198 0L4517 1F5785 0T5162 1V327c 0N5521 1T5058 0Y5003 1Z5039 0V3009 1U52b7 0I4091 1O402c 0I1010 1N50c9 0O4060 1L460b 0T41c2 1I3055 0Z50a4 1P53ac"],
    [1, 3, "0W5124 1N5188 0Y5753 1Z5285 0N5312 1I1076 0I3104 1T5346 0V5100 1P5429 0I2137 1V51b2 0L4549 1L47ba 0F5091 1V314c 0I1017 1T400c 0Z4308 1F558b 0T4070 1L54c4"],
    [3, 7, "0W5332 1N5589 0L4363 1I4175 0Z5105 1T53b6 0P5620 1L4349 0T4302 1I213b 0T5227 1L561a 0V3060 1W516b 0Z4092 1F55ab 0N52c0 1Z4294 0I2058 1I10c3"],
    [2, 1, "0L5441 1F5089 0L4260 1L515c 0F5314 1N57ac 0I5183 1Z50b8 0T4207 1I3149 0Z4168 1Y5245 0P5001 1Z41a5 0V3220 1V3093 0I207b 1I10c4 0V5190 1I21d6 0I10c1 1V501a"],
    [0, 8, "0Z5234 1Y5799 0I2057 1N54ca 0T5203 1V3377 0L5073 1F5148 0F5181 1W5216 0P5150 1L5595 0Y5101 1P563a 0I10b4 1T407b 0I30a0 1I3009 0U5297 1I106c 0V33c2 1V5133 0L42c5 1I2183 0Z4079 1L4454"],
    [3, 9, "0U5224 1V3289 0F5301 1F5058 0V3242 1L51a7 0L5264 1W532a 0L4130 1I2138 0Z5382 1T400a 0Z40b2 1P5306 0Y5790 1I10b9 0I1004 1U51ca 0T42a5 1Z416b"],
    [1, 8, "0V5144 1F5797 0V3222 1I31b4 0L4720 1V32aa 0W5015 1P5291 0T4108 1V508a 0P5048 1L4474 0I1052 1I10c3 0U515b 1T4246 0T510b 1W52b0 0I2001 1Y5428 0Y5070 1I21cc 0N5677 1I51d7"],
    [2, 2, "0Y5642 1I3197 0T5361 1F5469 0F5164 1T4194 0P5636 1N5681 0I1059 1V30b7 0L4510 1U508c 0Z5104 1L42c5 0L5407 1V504a 0I2102 1Y52c9 0I3070 1I103d 0T42a0 1Z420c"],
    [1, 7, "0P5333 1Y5788 0V3115 1F55a9 0Z5261 1T439b 0W5102 1L5349 0L4391 1T51a5 0U5027 1I31db 0I2100 1Z4383 0I10c3 1N50c1 0T5319 1V31a0 0F513b 1I10b3 0Z4340 1L462b 0O40a4 1I2029"],
    [0, 5, "0F5234 1I5079 0N5215 1Z51aa 0Y5050 1Y56c5 0T5163 1T5094 0T4291 1L5658 0W52b0 1X5065 0I5120 1I21dc 0I21c3 1P552c 0Z4009 1T427c 0I1072 1O400b 0U5339 1I10d9 0I31b5 1V3137 0L415c 1Z4124 0P517a 1N5030"],
    [3, 5, "0T4033 1O4089 0L5414 1V3168 0Y5454 1V535b 0I3038 1L47ab 0W5301 1P573a 0I4030 1I201c 0N5372 1T53a6 0T5109 1Y52a2 0X50b0 1T4274 0I103c 1L5770 0V3100 1I103d"],
    [0, 8, "0P5724 1I3198 0Y5454 1F5395 0U5106 1P556b 0N5328 1L513a 0T5351 1V30ab 0V3078 1N521a 0I3020 1V53b8 0O4001 1T5092 0I2180 1I2183 0L4085 1I10c3 0T40a8 1T41c4"],
    [0, 4, "0Z5224 1P5178 0P5747 1L42a7 0L4119 1F50ba 0T5274 1V30ac 0F5771 1W515a 0I1065 1Z41c4 0V3204 1Y531c 0Z43a0 1I107c 0W53a3 1I21d7 0T402b 1L5008 0L5530 1Z5316 0I3002 1N5643"],
    [3, 7, "0F5032 1P5297 0L4362 1Z516a 0I3124 1L4248 0Z4293 1Y50ba 0T4011 1N5625 0W50b5 1F532a 0V3103 1V3066 0X50b0 1I307d 0I4070 1I204d 0I2075 1I1055"],
    [2, 1, "0L5434 1L5179 0Z5105 1L44b6 0F5148 1Y556b 0W533b 1V31b4 0I4118 1T5385 0P5441 1I4171 0Y5100 1I1060 0V3003 1I31d9 0I102c 1N52c0 0I210c 1I5190"],
  ].map(([map,target,tokens]) => ({
    map,target,duel:true,history:tokens.split(' ').map(s => ({
      player:+s[0],piece:s.slice(1,3),orientation:+s[3],x:parseInt(s[4],16),y:parseInt(s[5],16)
    }))
  }));
  const courses = [...lessons,...duels];
  function reply(game) {
    if(game.status!=='playing'||game.turn!==1)return null;
    return E.solve(game,600)?.line[0]||null;
  }
  function start(index, moves = []) {
    const {map,history,duel} = courses[index];
    const game = E.replay(history,{map});
    let session = {...S.create({rounds:1,map}),game};
    if (!Array.isArray(moves) || moves.length>21) throw Error('moves');
    for (const m of moves) {
      if (m.player !== session.game.turn || (m.player !== 0 && !duel)) throw Error('turn');
      if(m.player===1){
        const exact=reply(session.game);
        if(!exact || ['piece','x','y','orientation'].some(k=>m[k]!==exact[k]))throw Error('reply');
      }
      session = S.play(session,m);
    }
    return session;
  }
  const progress = (index,game) => game.history.slice(courses[index].history.length);
  function measure(index,line) {
    const {duel,history}=courses[index];
    return (duel?[...history,...line]:line).reduce((n,m)=>n+(m.player===0?1:-1)*E.BY_ID[m.piece].size,0);
  }
  const gain = (index,game) => measure(index,progress(index,game));
  function empty() { return {current:null, activeDuel:false, lines:courses.map(()=>[]), best:courses.map(()=>[])}; }
  function restore(text) {
    const book = empty();
    if (!text || text.length > 60000) return book;
    try {
      const data = JSON.parse(text);
      if (Number.isInteger(data.current) && (lessons[data.current] || data.activeDuel===true && courses[data.current])) {
        book.current=data.current;
        book.activeDuel=!!courses[data.current].duel;
      }
      courses.forEach(({target},i) => {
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
  return Object.freeze({lessons,courses,reply,start,progress,measure,gain,restore,empty});
});
