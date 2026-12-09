exec((__import__('pathlib').Path(__file__).parent/'quality.py').read_text(encoding='utf-8').split('for slug,main in')[0])
for slug,main in [('slalom-sketch','game.js'),('elevator-dispatch','game.js'),('hillside-inn','desk.js'),('kite-on-the-wind','game.js'),('school-goalkeeper','game.js'),('memory-album','game.js'),('tightrope-walk','game.js')]:helper_for(slug,main)

# The best run has a visible ghost and a persistent, validated trajectory.
p='games/slalom-sketch/game.js'
patch(p,'  function record() {','''  function ghost(c){
    try{const data=JSON.parse(localStorage.getItem(storageKey(c)+'-trail'));
      if(Array.isArray(data)&&data.length<=1500&&data.every(p=>[p.x,p.y,p.angle,p.time].every(Number.isFinite)))return data;
    }catch{}return [];
  }
  function record() {''')
patch(p,'    memory.set(run.course.id,result);', '    memory.set(run.course.id,result);\n    try{localStorage.setItem(storageKey(run.course)+\'-trail\',JSON.stringify(run.trail));}catch{}')
patch(p,"run=createRun(c);}", "run=createRun(c);run.ghost=ghost(c);}")
patch('games/slalom-sketch/engine.js','trail:[{x:0,y:0,angle:0}]','trail:[{x:0,y:0,angle:0,time:0}]')
patch('games/slalom-sketch/engine.js','s.trail.push({ x:s.x, y:s.y, angle:s.angle })','s.trail.push({ x:s.x, y:s.y, angle:s.angle, time:s.elapsed })')
patch('games/slalom-sketch/scene.js','      tracks(ctx,s);','''      if(s.ghost?.length && mode!=='ready'){
        const previous=s.ghost.find(p=>p.time>=s.elapsed)||s.ghost.at(-1);
        ctx.save();ctx.globalAlpha=.32;skier(ctx,previous);ctx.restore();
      }
      tracks(ctx,s);''')

# Suggest a stop from visible demand, travel time and capacity; the player still dispatches it.
p='games/elevator-dispatch/dispatch.js'
patch(p,'    request(floor) {','''    recommend() {
      if(this.done)return null;
      const origin=this.trip?.to??this.floor;
      const candidates=[];
      for(let floor=1;floor<=5;floor++){
        if(this.pending.includes(floor)||this.trip?.to===floor)continue;
        const exits=this.riders.filter(p=>p.to===floor).length;
        const seats=capacity-this.riders.length+exits;
        const waiting=this.waiting[floor].slice(0,seats);
        const travel=.38+Math.abs(origin-floor)*1.05;
        const urgency=waiting.reduce((sum,p)=>sum+24/Math.max(1,p.deadline-this.now-travel),0);
        const score=exits*5+waiting.length*2+urgency-travel*.5;
        if(exits||waiting.length)candidates.push({floor,score});
      }
      candidates.sort((a,b)=>b.score-a.score||a.floor-b.floor);
      return candidates[0]?.floor??null;
    }

    request(floor) {''')
p='games/elevator-dispatch/game.js'
patch(p,"  $('action').addEventListener('click',act);",'''  GameQuality.button('quality-hint','hint',()=>{
    if(modal)return;const floor=shift.recommend();
    for(const button of $('keys').children)button.classList.toggle('quality-hint',Number(button.value)===floor);
    [...$('keys').children].find(b=>Number(b.value)===floor)?.focus({preventScroll:true});
  },$('help'));
  $('action').addEventListener('click',act);''')
patch(p,'shift.advance(Math.max(0,(now - lastFrame) / 1000))','shift.advance(Math.min(.12,Math.max(0,(now - lastFrame) / 1000)))')
patch(p,'    if (modal || shift.done) return;\n    if (!shift.request', "    if (modal || shift.done) return;\n    for(const button of $('keys').children)button.classList.remove('quality-hint');\n    if (!shift.request")

# Show tomorrow's known demand so multi-night placements involve planning.
p='games/hillside-inn/desk.js'
patch(p,"    if (sheet === 'help') {",'''    if (sheet === 'forecast') {
      title.textContent=GameQuality.t('tomorrow');body.replaceChildren();
      const future=inn.arrivals[state.day+1]||[];
      for(const g of future){const row=document.createElement('p');row.className='guestRow';row.textContent=describe(g);body.append(row);}
      actions.append(action('close',closeSheet));
    } else if (sheet === 'help') {''')
patch(p,"  $('help').addEventListener", "  const forecast=GameQuality.button('quality-forecast','tomorrow',()=>openSheet('forecast'),$('help'));\n  $('help').addEventListener")
patch(p,"    $('day').textContent =", "    if(typeof forecast!=='undefined')forecast.disabled=state.day>=inn.arrivals.length-1;\n    $('day').textContent =")
# A small score preview on a chosen room explains which wishes will be satisfied.
patch(p,"      b.title = description.join(' · ');",'''      b.title = description.join(' · ');
      if(selected&&!fixed&&isDesk()){
        const preview={...state,beds:state.beds.map(stay=>stay?{...stay}:null)};
        if(inn.place(preview,selected,i)){
          const wishes=inn.assessment(preview,i), count=wishes.filter(w=>w.ok).length;
          const badge=document.createElement('small');badge.textContent='✓ '+count+'/'+wishes.length;
          badge.style.cssText='position:absolute;right:5px;bottom:3px;background:#fffdf0;color:#526b4e;border-radius:3px;padding:1px 3px';b.append(badge);
          b.title+=' · '+wishes.map(w=>(w.ok?'✓ ':'× ')+t(w.reason,{name:w.friend?guestName(w.friend):''})).join(' · ');
        }
      }''')

# Every passed wind gate contributes a precision grade and a replayable personal best.
p='games/kite-on-the-wind/flight.js'
patch(p,"strain: 0, elapsed: 0", "precision: [], strain: 0, elapsed: 0")
patch(p,'      s.passed++;','      s.precision.push(Math.round(100*(1-Math.abs(s.altitude-gate.height)/gate.radius)));\n      s.passed++;')
p='games/kite-on-the-wind/game.js'
patch(p,'      body.append(report);','''      body.append(report);
      if(end==='finish'){
        const score=Math.round(state.precision.reduce((a,b)=>a+b,0)/Math.max(1,state.precision.length));
        const key='boopland-kite-precision-'+(state.practice??'route');let best=score;
        try{const old=Number(localStorage.getItem(key));if(Number.isFinite(old)&&old>=0&&old<=100)best=Math.max(score,old);localStorage.setItem(key,String(best));}catch{}
        const grade=document.createElement('p');grade.textContent='★'.repeat(score>=85?3:score>=55?2:1)+'  '+score+'/100 · '+GameQuality.t('best')+' '+best;body.append(grade);
      }''')

# Each new outing moves perches within a readable region. The first outing remains guided.
p='games/woodland-shutter/field.js'
patch(p,'  function outing(random = Math.random) {', '''  function outing(random = Math.random, remix = false) {
    for(const b of birds){b.baseX??=b.x;b.baseY??=b.y;
      b.x=b.baseX+(remix?(random()-.5)*.10:0);b.y=b.baseY+(remix?(random()-.5)*.08:0);
    }''')
patch(p,'order: [0,...shuffled([1,2,3,4,5], random)]','order: remix?shuffled([0,1,2,3,4,5],random):[0,...shuffled([1,2,3,4,5], random)]')
patch('games/woodland-shutter/game.js',"    state=F.outing();latest=null;", "    state=F.outing(Math.random,true);leafStamp='';latest=null;")

# Shot reviews include signed timing error; a practice replay retries the same shot without adding a result.
p='games/school-goalkeeper/game.js'
patch(p,"const details = [outcome.reason && t(outcome.reason),target].filter(Boolean).join(' · ');", "const details = [outcome.reason && t(outcome.reason),target,dive?(dive.time-kick.strike>0?'+':'')+Math.round(dive.time-kick.strike)+' ms':''].filter(Boolean).join(' · ');")
patch(p,"  $('action').addEventListener('click', startShot);",'''  const retry=GameQuality.button('quality-retry','retry',()=>{
    if(state!=='review'||$('dialog').open)return;
    records.pop();state='ready';startShot();
  },$('help'));
  $('action').addEventListener('click', startShot);''')
# Function paint is called only after retry is created by newMatch, except test harnesses using a stub.
patch(p,"    const kick = outcome ? outcome.kick : shot();", "    if(typeof retry!=='undefined')retry.disabled=state!=='review';\n    const kick = outcome ? outcome.kick : shot();")

# Memory uses all souvenir art, plus a single preview with a visible four-flip cost.
p='games/memory-album/game.js'
patch(p,'    const ids = art.ids.slice(0, count);', '''    const pool=art.ids.slice();
    for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
    const ids = pool.slice(0, count);''')
patch(p,'const seen = game.faceUp.includes(i);', "const seen = game.phase==='preview'||game.faceUp.includes(i);")
patch(p,"  $('new').addEventListener",'''  GameQuality.button('quality-preview','preview',()=>{
    if(game.phase!=='play'||game.faceUp.length||game.peeked)return;
    game.peeked=true;game.flips+=4;game.phase='preview';
    for(const card of board.children)card.classList.add('up');refresh();
    later(2200,()=>{for(const card of board.children)if(!card.classList.contains('mounted'))card.classList.remove('up');game.phase='play';refresh();});
  },$('help')).title=GameQuality.t('preview')+' (+4)';
  $('new').addEventListener''')
patch(p,"    $('flips').textContent = game.flips;", "    const preview=$('quality-preview');if(preview)preview.disabled=game.phase!=='play'||game.faceUp.length>0||!!game.peeked;\n    $('flips').textContent = game.flips;")

# A route can be practised again after success, with persistent per-stage records.
p='games/tightrope-walk/game.js'
patch(p,'    root.replaceChildren();','''    root.replaceChildren();
    let best=result.points;const key='boopland-tightrope-best-'+state.stage;
    try{const old=Number(localStorage.getItem(key));if(Number.isInteger(old)&&old>=0&&old<=1000)best=Math.max(best,old);localStorage.setItem(key,String(best));}catch{}
    root.title=GameQuality.t('best')+' '+best;
''')
patch(p,'  function render(focus=false) {', "  function render(focus=false) {\n    const retry=byId('quality-retry');if(retry)retry.hidden=!['crossed','fell','paused'].includes(mode);")
patch(p,"  function updateMode(next, focus=true) {",'''  GameQuality.button('quality-retry','retry',()=>{
    if(!['crossed','fell','paused'].includes(mode))return;
    state=RopeWalk.start(state.stage);updateMode('walking');
  },action);
  function updateMode(next, focus=true) {''')

# Tidepool burrows are remixed per trip; clue drawings and catch logic share the same data.
p='games/tidepool-journal/shore.js'
patch(p,'  const newTrip = (practice = false) => ({','''  const newTrip = (practice = false, remix = false, random = Math.random) => {
    const locations=flats.map(flat=>{
      const ids=flat.spots.map(p=>p[0]);
      if(remix&&!practice)for(let i=ids.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]];}
      return {...flat,spots:flat.spots.map((p,i)=>[ids[i],p[1],p[2]])};
    });
    return ({flats:locations,''')
patch(p,'  });\n  function end', '  });};\n  function end')
patch(p,'flats[trip.zone].spots','(trip.flats||flats)[trip.zone].spots')
p='games/tidepool-journal/journal.js'
patch(p,'Tidepool.newTrip()','Tidepool.newTrip(false,true)')
patch(p,'const zone=flats[trip.zone]', 'const zone=(trip.flats||flats)[trip.zone]')

# Fix generated level labels and reserve enough room for the eight peg choices.
patch('games/peg-solitaire/game.js',"/^name(\\d+)$/.test(key)&&Number(key.slice(4))>5 ? GameQuality.t('challenge',{n:Number(key.slice(4))-5})", "/^l(\\d+)$/.test(key)&&Number(key.slice(1))>=5 ? GameQuality.t('challenge',{n:Number(key.slice(1))-4})")
write('games/peg-solitaire/style.css',read('games/peg-solitaire/style.css')+'''\n@media(max-width:720px) and (min-height:521px){#levels{grid-template-columns:repeat(4,1fr)}.level{min-height:44px}.heading{padding:5px 0}}\n@media(min-width:521px) and (max-height:520px){.level{flex-basis:23%;min-height:44px}.sidebar{gap:3px}.actions{gap:2px}}\n''')
# Align older assertions with the explicitly changed combo rule and new chart fixtures.
patch('games/paper-flight/engine.test.cjs','assert.equal(flight.score, 60);','assert.equal(flight.score, 80);')
patch('games/mirror-lighthouse/optics.test.cjs',"  ['B2', 'B1', 'D1', 'B6']", "  ['B2', 'B1', 'D1', 'B6'],\n  ['C2','B3','C3','B4','C4','C5'],\n  ['D1','F1','B2','D2','B4'],\n  ['C2','D2','C3','E5','D6','E6'],\n  ['C3','B4','C4','A5','B5']")

# Newly added helpers follow deferred engines where applicable.
for g in json.loads(read('.artifacts/bottom30-2026-12-09/targets.json')):
    p=f"games/{g['slug']}/index.html";s=read(p)
    if 'src="./quality.js"' in s and re.search(r'<script\s+defer[^>]+(?:i18n|words|puzzles)',s):write(p,s.replace('<script src="./quality.js">','<script defer src="./quality.js">'))
