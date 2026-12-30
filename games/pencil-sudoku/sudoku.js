(() => {
  'use strict';

  const sheets = {
    "intro": [
      "1030040220400301",
      "4300200404030201",
      "1403020020340010",
      "0403000000022010",
      "2000000310300001",
      "0000301000001402"
    ],
    "easy": [
      "006240000002810936050000400603000805210580040090004210000432781004170009701000324",
      "493001000108700300605904000081502470004019600006300198310628004500090206860000000",
      "904007002080059700700280954800000049003000807040068503001802435035000008200034690",
      "540008007000907026067003000080200750279030640053004902006001035030890061104300009",
      "080705190302190000719683450231006580674009000008002070120007005805001000047500216",
      "400200810030169047000840203120703900800050102090612408370508604000090000009401320",
      "500902600010000900900108000632015809045009001108000435060504003421700090359200706",
      "900806035780542006000309000802400307067000500000761804304108650628004100095037080",
      "050610040003029500094080630060000100001048076028001490376204801800006300902005700"
    ],
    "medium": [
      "000040092910030860004921000000500009840000000506800210400007638060019020005000900",
      "005036802000900060010287009000000620104000708206800405060000130500410000301000900",
      "090000602500002980004003075600009030003706020042001000400290307829000500000060200",
      "134206950960000200000090060352069804049502637010430090670000000000980076090607300",
      "000400009600000400451200370090001702014628503562937801005890204280054000000070050",
      "004793005002400070000000834007000016008039000060271048700160003080000000090050600",
      "200401780030067024401200006000870090700006000100005400000084079004000010080010005",
      "580001042210500093700062810000006000000007156160009070002040000091000000007025000",
      "020106000600070050300508000009307010000080037470200009700820001058000300206001008"
    ],
    "hard": [
      "000007003950000000041000800004090038190860020000002000000700149400030080007900006",
      "030094801000007040590000000028403000403000007010700500042005000000300600900001400",
      "005061000000520600018009000003047106006000000400600080501000004000400020730100800",
      "058130004002704005700052300030000600000200007007003040003040082480020006200560000",
      "400002000005001200060097054000008047506004100074030900600040780090003005040700002",
      "650000001941530760000000005000000000025000094164050370002300050080000020507024080",
      "003000000040096003020000496050000000700140030902007000000420500000080007000050900",
      "019060003000709000607000040800005600400100032000000800902000060000000500000097010",
      "000000006302000000080003000000060003900005080560100007070002305000438900400000000"
    ],
    "expert": [
      "000408000009027000370050100000802000008000007010000600700904060054000900000200004",
      "005000002300018090007603000070906300003000069000000100009080000000005008050060074",
      "900005800804001000301090000000008000006500007000140050000002001000000003020080549",
      "000006000040800000760030000872000003100082004000500007230400006000000000007600105",
      "901000080076000050000302007609100030008000009100400000000000000003704800090580070",
      "753000000060400003400080001610000490004072060000060000000000580000000000028501000",
      "000000006030002080000360000002005070800070054900003000009410003048000002000000700",
      "000006030065080700003200000100000204070000805094000010000300000000052070021609000",
      "000987040000304050000000008040000600007036082000000003014000000000200506058001000"
    ]
  };
  const days = [
    ["easy","105920087000054069076831025030670508000005040001002070800200704060017090752408630"],
    ["medium","008010670200407801160030500000054208905000000002708000000100020021570080090000300"],
    ["hard","300000940000057000069000000056008000000765000721040000000004189070000500000200074"],
    ["expert","000207000040100500003050000800000900000308007060900050200001000097030000650080003"],
    ["easy","805700906004060053617030080009000000200096305583201600400020090106087230072410060"],
    ["medium","059041070000060000060800590020407309700130000000900020086700130210000000005600042"],
    ["hard","000000000050070190271004030806005004000601000000000000020000050000043000380900007"],
    ["expert","000200001900000035000800000100940003030006020000001004028060090010080000350000000"],
    ["easy","786910005001300200005048690059823004400071900007090050090080370008267040000409010"],
    ["medium","810090000340601000200087040008000900900430002700005380001003500070100029000079030"],
    ["hard","000604207600000050020300900051003000037000002060001009000050080000000000700018000"],
    ["expert","000680010530001000002900070060090700070040509900000003000000800000015642040000000"],
    ["easy","870643205409000000200091008008305100000900006526078030600032010180000623730806409"],
    ["medium","000050900000040067600173000096007000503209070008000020002010000057090200931000758"],
    ["hard","500600000300080000400270500000400008030506400602000000090050020800010000000000709"],
    ["expert","000000874005000000300004000400060020000100005063590000009007208000800006020001300"],
    ["easy","081246030200805000006010502000500010003020856005178309050400260372050008904380070"],
    ["medium","049800000270000600000010900000700008007000200080005460005039840304528090000407053"],
    ["hard","000906000307000080000020900000090050010007200060402000100000090008740100050360008"],
    ["expert","000000700203000050068070000004010230005008000820700040000600510000301000302000090"],
    ["easy","902006000000270396130400002003704019600050043020900650218305067360107820009620401"],
    ["medium","500700900000905030739004520040003805850140000000500074100097600200000300003020000"],
    ["hard","070300090000706401000500073004009016003004800600801000002007000000000000000060104"],
    ["expert","030090008002001430500400000000300800800709000010000002005060701000207049000004005"],
    ["easy","410039672900200800000006000000014920600702308250308007500020700807005269162900043"],
    ["medium","367200509800000000501009600000002000000080095050100708083050046000800932090003050"],
    ["hard","002000080000701000006040002210080030600470050000000000003009800001000009060300100"],
    ["expert","050000030093020000260900000100000600002004100004003000000600974000050000000002360"],
    ["easy","056437000374891025001060040020000010800002003107000069702009036018300702693000100"],
    ["medium","040010000000630000000000670050080061060102807010004325008006732500800006006300900"],
    ["hard","400900100000070005009000040000000070090002008000180004007200000000805000005400213"],
    ["expert","846100050000005086000004900002050000630070005000600000000208310700000008000700000"],
    ["easy","801009605000046080640000070100284360400531020200090450510873200080005710009400508"],
    ["medium","003007002802000400000085070051300200430700095200500004020950000005000600964023000"],
    ["hard","020006001806001000709000300500002800000000000000800076000600004007038650000070039"],
    ["expert","000007000030000691600800000000206540000090160000000008900071000070500000001600902"],
    ["easy","607009080104007050080041703860092005051070246000510398010000029046900000798100630"],
    ["medium","053700096006010000040030001000800000760053080582000900007001009000000013010302657"],
    ["hard","003000640800000009000026000070500096006000005190080030007050000002000700000840050"],
    ["expert","003040000800091200000000007170050040000082506000700000090028000006000050008009000"],
    ["easy","208305100500002908740690002005800600439206781080900035872060019000080023300500076"],
    ["medium","570419060096002000043000500000000078000100906000780000300004100010007605089300720"],
    ["hard","000000070070050060024600850000010000005093002002000040700500000001030000090002080"],
    ["expert","000030000050094010600700020500000000001026009002300080960400800003950060000000300"],
    ["easy","970260038120070605000000070504030000600000321312096054056410783000658010800327590"],
    ["medium","495702000070008403300000020000005904000004036600090150107800009040000305930050000"],
    ["hard","050280000004000207209400010000801005001000030540030061000060740008000003000005000"],
    ["expert","301000000000400950060800701600000102002090006004080007100003000003700800000200010"],
    ["easy","003091006008200007005040902000436021702500030030012850040170290000004165920653478"],
    ["medium","510070320300902001020000090836000000040000700795006800100800030960030400400010006"],
    ["hard","007045060000300008000006090000200000040000010305860000003000051080030002600100030"],
    ["expert","003000010700010000900340705570008004030400007000130506050020000000000021006000009"],
    ["easy","081020040023009786064378215000500027602730850070080630200460000140000000807201064"],
    ["medium","512000048000080300000600009000840000004701500031500870800490700406000980000028400"],
    ["hard","010408500703000000080000003004093000007000010000000025100260000940080002000000740"],
    ["expert","048007900900080000001240008009600000070000040050100209006000300000060020007030004"],
    ["easy","003000086007238400020065137002000000070600000050374000201759803845123700709040510"],
    ["medium","134000900000000200902704003605040302400070618000600400010500030000217800000008020"],
    ["hard","000000560087500901690000800300900078002080000000020050204090600010000009000700000"],
    ["expert","200806050003000209000400000710000000905000300030070086000301070000502003000080000"],
    ["easy","703094080802170960010000370006387090437962058008450030004000000021700840500240703"],
    ["medium","000300000032080701806005200160890402000500000200010390020608004010400000480200005"],
    ["hard","020000600060027800703000000270100000000000060004208500410300000000000056000400308"],
    ["expert","038200905000050060000690340010000030080300000020007000070100080300008026000000700"],
    ["easy","735026090090000400000900700012360978050000100060700005541607300070290014329054080"],
    ["medium","800900003700800900300000020050100060000007040071400009107004832030710004000068091"],
    ["hard","000504006000090005008300020902408000705002080600000900401000200500000030076000000"],
    ["expert","050000000008750004204100030000006090130004007800009300040800010003000000500000800"],
    ["easy","643000200780100004001000063020001300170932048409085000060008902390507086000096475"],
    ["medium","040900000863470005000060000396001208100320400000697001004056000009000300501000600"],
    ["hard","500039000090800000600100300000000051070005000205000764000600010700000026040200070"],
    ["expert","800000021000090070001000060500700200108050003036900100000602005000047000000000030"],
    ["easy","600007214000610307007345809094500706006420100050090402500079648000800500000004023"],
    ["medium","180009200409010500007000900010800390008000001063020008030090102042060003000502040"],
    ["hard","050002009800500000403007000007900050000000030002100060108000090000000700006035002"],
    ["expert","080090050002008700000000003040501000700000100030060002008009001090046000000300070"],
    ["easy","063105704578249063000003590026800010059000046740092800102008000000501400080026301"],
    ["medium","209000000145823600000001008400000005020090004000000986010087532000405700067000800"],
    ["hard","900000001000000506050703000709001002006000000040200000600000083018900000590840010"],
    ["expert","506800900800070030000000000100096040000003700002000050380500270020000093000000406"],
    ["easy","807094506402000010906200004608132457700480031100705902000500063374006290501000008"],
    ["medium","000400000000800402020130000870540000249003085600080040087000201903702800000000690"],
    ["hard","950000006000000000000780009007800600500429001001005000100004000020000040040090083"],
    ["expert","320070001006200050009650400003001090190700040008030000000000000060000210000080069"]
  ];
  const drills = {
    "single": [
      "4000030000200204",
      "3100000300024000",
      "0020000420003400",
      "0000201001044000"
    ],
    "hidden": [
      "560170390071938205803200400710406003000710000900002047000621080658040010009507600",
      "409170503002400007001690000006000005020703910043509002164827009830040270097350006",
      "020600950169005302500900000091000203052801600000230190604020510085100736907056820",
      "047859001809300405500070608005001027080097300974032010000700500400020760050968042"
    ],
    "lock": [
      "035704000040023700002000904090362580500400020320075049050649001700000050614850090",
      "010072300008391004973000800105020680000008000030064105280600050406107039091240708",
      "300001000500020063000006400008072000731694208452300070907203001083000690105907082",
      "021040903034500812970032065102098300809700100367020008090004601003065084000007200"
    ],
    "pair": [
      "300281065501040872208700903409806507053002090070350000004000300680104709900027140",
      "001640879009003601400018305004300008005406007063250194057060000948002706610800400",
      "096070328102609004004520000620095400403010060018006052045002080081904236000000000",
      "000030040000007803100040706617302504090500307050076190001009230002803470039704001"
    ],
    "wing": [
      "005410070001090003089000000972630015500000030410200006056329007007106500024758069",
      "504000076670800104090070000700983045030200097020500801047600509000090700962705403",
      "905063024060040039348000010000005040402600350000430298189306072653024900004000503",
      "049601802305049006016300045020035000003907420008162050800596714070000060600013080"
    ]
  };
  const puzzles = Object.entries(sheets).flatMap(([group, entries]) =>
    entries.map((clues, index) => ({
      id: group + '-' + (index + 1), group, number: index + 1,
      size: Math.sqrt(clues.length), givens: Array.from(clues, Number)
    }))
  );

  function buildUnits(n) {
    const side = Math.sqrt(n);
    return Array.from({ length: n * 3 }, (_, u) => Array.from({ length: n }, (_, k) => {
      if (u < n) return u * n + k;
      if (u < 2 * n) return k * n + u - n;
      const box = u - 2 * n;
      return (Math.floor(box / side) * side + Math.floor(k / side)) * n
        + (box % side) * side + k % side;
    }));
  }

  const units = { 4: buildUnits(4), 9: buildUnits(9) };

  function newGame(puzzle) {
    return {
      puzzle, values: puzzle.givens.slice(), notes: Array(puzzle.givens.length).fill(0),
      history: [], peers: puzzle.givens.map((_, i) =>
        new Set(units[puzzle.size].filter(unit => unit.includes(i)).flat().filter(j => j !== i)))
    };
  }

  function inspect(game) {
    const conflicts = new Set();
    for (const unit of units[game.puzzle.size]) {
      const seen = new Map();
      for (const i of unit) {
        const digit = game.values[i];
        if (digit === 0) continue;
        if (seen.has(digit)) {
          conflicts.add(seen.get(digit));
          conflicts.add(i);
        } else seen.set(digit, i);
      }
    }
    const empty = game.values.filter(v => !v).length;
    return { conflicts, empty, solved: empty === 0 && conflicts.size === 0 };
  }

  function edit(game, index, digit, asNote = false) {
    const { puzzle, values, notes } = game;
    if (!Number.isInteger(index) || index < 0 || index >= values.length || puzzle.givens[index]) return false;
    if (!Number.isInteger(digit) || digit < 0 || digit > puzzle.size) return false;
    if (digit && asNote && values[index]) return false;
    const changes = [];
    function write(i, value, mask) {
      if (values[i] === value && notes[i] === mask) return;
      changes.push([i, values[i], notes[i]]);
      values[i] = value;
      notes[i] = mask;
    }
    const bit = 1 << digit;
    // Only propagate newly legal digits when the notes were a full, unedited
    // candidate grid. Never reinsert guesses removed by hand or by a proof.
    const refresh = values[index] && values[index] !== digit && notes.some(Boolean) &&
      candidates(game).every((mask,i) => notes[i] === mask);
    if (asNote && digit) {
      write(index, 0, notes[index] ^ bit);
    } else {
      write(index, digit, 0);
      if (refresh) {
        const masks = candidates(game);
        notes[index] = masks[index];
        for (const peer of game.peers[index]) write(peer,values[peer],masks[peer]);
      } else if (digit) for (const peer of game.peers[index]) {
        if (notes[peer] & bit) write(peer, 0, notes[peer] & ~bit);
      }
    }
    if (!changes.length) return false;
    game.history.push(changes);
    return true;
  }

  function undo(game) {
    const changes = game.history.pop();
    if (!changes) return null;
    for (const [i, value, mask] of changes) {
      game.values[i] = value;
      game.notes[i] = mask;
    }
    return changes[0][0];
  }

  // Exact cover. Choose the least populated of the cell, row/digit,
  // column/digit and box/digit constraints, stopping at the second solution.
  const digits = mask => {
    const out = [];
    for (let k = mask; k; k &= k - 1) out.push(Math.log2(k & -k));
    return out;
  };
  const tables = {};
  function solve(values, limit = 2, budget = 180000) {
    const n = Math.sqrt(values.length), len = values.length, s = Math.sqrt(n);
    if (!units[n] || !values.every(v => Number.isInteger(v) && v >= 0 && v <= n)) return [];
    const columns = tables[n] ||= Array.from({length:len*n}, (_, k) => {
      const i = Math.floor(k/n), r = Math.floor(i/n), c = i%n, d = k%n;
      return [i, len+r*n+d, 2*len+c*n+d, 3*len+(Math.floor(r/s)*s+Math.floor(c/s))*n+d];
    });
    const grid = values.slice(), results = [], count = new Uint8Array(4*len), used = count.slice();
    const options = Array.from(count, () => new Uint16Array(n));
    for (let i=0; i<len; i++) if (grid[i]) {
      for (const u of columns[i*n+grid[i]-1]) {
        if (used[u]) return [];
        used[u] = 1;
      }
    }
    function visit() {
      if (--budget < 0) return;
      count.fill(0);
      for (let i=0; i<len; i++) if (!grid[i]) {
        for (let k=i*n; k<i*n+n; k++) {
          const a = columns[k];
          if (used[a[1]] || used[a[2]] || used[a[3]]) continue;
          for (const u of a) options[u][count[u]++] = k;
        }
      }
      let best = -1;
      for (let i=0; i<count.length; i++) if (!used[i]) {
        if (!count[i]) return;
        if (best < 0 || count[i]<count[best]) best = i;
      }
      if (best < 0) { results.push(grid.slice()); return; }
      const choices = options[best].slice(0,count[best]);
      for (const k of choices) {
        const a = columns[k];
        for (const u of a) used[u] = 1;
        grid[a[0]] = k%n+1;
        visit();
        grid[a[0]] = 0;
        for (const u of a) used[u] = 0;
        if (results.length >= limit || budget < 0) break;
      }
    }
    visit();
    return budget < 0 ? null : results;
  }

  function candidates(game) {
    const full = (2 << game.puzzle.size) - 2;
    return game.values.map((v,i) => {
      if (v) return 0;
      let mask = full;
      for (const j of game.peers[i]) mask &= ~(1 << game.values[j]);
      return mask;
    });
  }

  // Only certified candidates are used for deductions. Personal notes may be incomplete.
  function step(game, masks, only) {
    const n = game.puzzle.size, rows = units[n];
    const at = (u,b) => rows[u].filter(i => masks[i] & b);
    if (!only || only === 'single') {
      for (let i=0; i<masks.length; i++) if (masks[i] && !(masks[i] & (masks[i]-1))) {
        const seen = new Set();
        const source = [...game.peers[i]].filter(j => {
          const v = game.values[j];
          if (!v || seen.has(v)) return false;
          seen.add(v);
          return true;
        });
        return {kind:'single', source, targets:[i], bit:masks[i], put:Math.log2(masks[i])};
      }
    }
    if (!only || only === 'hidden') {
      for (let u=0; u<rows.length; u++) for (let bit=2; bit<=1<<n; bit*=2) {
        const cells = at(u,bit);
        if (cells.length === 1 && masks[cells[0]] !== bit) {
          return {kind:'hidden', source:rows[u], targets:cells, bit, put:Math.log2(bit), u};
        }
      }
    }
    if (!only || only === 'lock') {
      for (let u=0; u<rows.length; u++) for (let bit=2; bit<=1<<n; bit*=2) {
        const source = at(u,bit);
        if (source.length < 2 || source.length > Math.sqrt(n)) continue;
        for (let v=0; v<rows.length; v++) {
          if (u === v || !source.every(i => rows[v].includes(i))) continue;
          const targets = at(v,bit).filter(i => !source.includes(i));
          if (targets.length) return {kind:'lock', u,v, source, targets, bit};
        }
      }
    }
    if (!only || only === 'pair') {
      for (let u=0; u<rows.length; u++) for (const i of rows[u]) {
        const bit = masks[i];
        if (!bit || digits(bit).length !== 2) continue;
        const source = rows[u].filter(j => masks[j] === bit);
        if (source.length !== 2) continue;
        const targets = at(u,bit).filter(j => !source.includes(j));
        if (targets.length) return {kind:'pair', u, source, targets, bit};
      }
    }
    if (!only || only === 'wing') {
      for (let u=0; u<2*n; u++) for (let bit=2; bit<=1<<n; bit*=2) {
        const a = at(u,bit);
        if (a.length !== 2) continue;
        const cross = i => u<n ? n+i%n : Math.floor(i/n);
        for (let v=u+1; v<(u<n?n:2*n); v++) {
          const b = at(v,bit);
          if (b.length !== 2 || b.some((i,j) => cross(i)!==cross(a[j]))) continue;
          const source = a.concat(b);
          const targets = a.flatMap(i => at(cross(i),bit)).filter(j => !source.includes(j));
          if (targets.length) return {kind:'wing', u,v, source, targets, bit};
        }
      }
    }
    return null;
  }

  // A group of k blanks confined to k digits reserves those digits in all
  // shared units. Verify against the board, never an incomplete pencil mark.
  function subset(game, cells) {
    const n = game.puzzle.size;
    if (!Array.isArray(cells) || cells.length < 2 || cells.length > Math.min(n-1,4) ||
        new Set(cells).size !== cells.length) return null;
    const shared = units[n].filter(unit => cells.every(i => unit.includes(i)));
    if (!shared.length) return null;
    const masks = candidates(game);
    if (cells.some(i => !masks[i] || game.notes[i] !== masks[i])) return null;
    const bits = cells.reduce((m,i) => m | masks[i],0);
    if (digits(bits).length !== cells.length || inspect(game).conflicts.size) return null;
    function fits(index, left) {
      if (index === cells.length) return true;
      for (let m = masks[cells[index]] & left; m; m &= m-1) {
        if (fits(index+1, left ^ (m & -m))) return true;
      }
      return false;
    }
    if (!fits(0,bits)) return null;
    const other = [...new Set(shared.flat())].filter(i => !game.values[i] && !cells.includes(i));
    if (other.some(i => !(masks[i] & ~bits))) return null;
    const targets = other.filter(i => masks[i] & bits & game.notes[i]);
    if (!targets.length) return null;
    const notes = game.notes.slice();
    for (const i of targets) notes[i] &= ~(bits & masks[i]);
    return {bits, targets, notes};
  }

  function writeNotes(game, masks) {
    const changes = [];
    masks.forEach((mask,i) => {
      if (mask !== game.notes[i] && !game.values[i]) {
        changes.push([i,0,game.notes[i]]);
        game.notes[i] = mask;
      }
    });
    if (changes.length) game.history.push(changes);
    return !!changes.length;
  }

  function explain(game, answer) {
    const masks = candidates(game);
    const steps = [];
    while (masks.some(Boolean)) {
      let move = step(game,masks);
      if (!move) {
        const i = masks.reduce((a,m,j) => m && (a<0 || digits(m).length<digits(masks[a]).length) ? j : a,-1);
        move = {kind:'trial', source:[], targets:[i], bit:1<<answer[i], put:answer[i]};
      }
      steps.push({...move, before:masks.slice()});
      if (move.put) break;
      for (const i of move.targets) masks[i] &= ~move.bit;
      steps.at(-1).after = masks.slice();
    }
    return steps;
  }

  // A civil date, independent of DST. Cycle the symbols on later passes
  // through the 84 templates so the difficulty and all proofs stay intact.
  function daily(day) {
    const [group, code] = days[((day % days.length)+days.length)%days.length];
    const shift = ((Math.floor(day/days.length)%9)+9)%9;
    const givens = Array.from(code, d => +d ? (+d+shift-1)%9+1 : 0);
    return {group, day, id:'day-'+day, number:day, size:9, givens};
  }
  const validTime = v => Number.isFinite(v) && v >= 0 && v < 864000000;
  function completedTime(puzzle, draft) {
    if (draft?.completed !== true || draft.started !== true || !validTime(draft.elapsed) || draft.elapsed <= 0 ||
      !Array.isArray(draft.values) || draft.values.length !== puzzle.givens.length ||
      !draft.values.every((n,i)=>Number.isInteger(n) && n>0 && n<=puzzle.size && (!puzzle.givens[i] || puzzle.givens[i]===n)) ||
      !inspect({puzzle,values:draft.values}).solved) return null;
    return draft.elapsed;
  }
  const api = { validTime, completedTime, puzzles, days, drills, daily, units, newGame, inspect, edit, undo, solve, candidates, digits, step, explain, writeNotes, subset };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.PencilSudoku = api;
})();
