(() => {
  'use strict';
  const E=window.ManorEngine, I=window.BooplandI18n, $=id=>document.getElementById(id);
  const t=(k,v)=>I.t('manor.'+k,v), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const RUN='boopland-room-drafts-run-v1', NOTES='boopland-room-drafts-notes-v1';
  let saved=null,notebook=[],saveBlocked=false,recovered=false;
  try{saved=localStorage.getItem(RUN);notebook=E.restoreNotes(localStorage.getItem(NOTES));}catch{saveBlocked=true;}
  let state=E.restore(saved),modalType=null,lastMessage='',puzzleMessage='',lastFocus=null,selectedDraft=0;
  const resumed=!!state;
  if(!state){recovered=!!saved;const seed=Number(new URL(location.href).searchParams.get('seed'))>>>0;state=E.newGame(seed||crypto.getRandomValues(new Uint32Array(1))[0],notebook);}
  else state.notes=[...new Set([...state.notes,...notebook])];
  const colors={hall:'#e9e4d4',food:'#ead9be',bed:'#dcded3',plant:'#d8e3cd',key:'#e9dfbd',coat:'#e1d8cf',book:'#d9dfcf',art:'#e4d8ca',tree:'#d1dfc8',music:'#e0d6cf',map:'#d6dfe0',tool:'#dfd7c4',chest:'#e5d9be',tea:'#dfddc5',bench:'#dce2d4',leaf:'#d2dfc6',clock:'#ebe0c1',moon:'#d6dbe3',seeds:'#dbe2c5',water:'#d2e0e3',pipe:'#d5e2df',bath:'#d8e2e1',valve:'#d6e1dd',loom:'#e5d7cc',print:'#dddcca',lamp:'#ece0bb',stars:'#d8dce4'};
  function furniture(kind){
    const art={
      hall:'<path d="M24 31 75 30 76 69 25 70Z" fill="#c9b999"/><path d="M29 35h42v30H29zM35 40h30v20H35z" fill="none"/><path d="M23 23h15v5H23zm39 49h15v5H62z" fill="#a6b69a"/><path d="M36 44q12 2 26-1m-25 6q11 2 25 0m-26 6h20" stroke="#a3916d" stroke-width=".7" fill="none"/>',
      food:'<path d="M20 23h60v15H20zm0 39h60v15H20z" fill="#bba98c"/><path d="M25 22v-8h10v8m13 0v-8h10v8m12 0v-8h6v8M26 61v-9h10v9m10 0v-9h12v9m12 0v-9h6v9" fill="#b6c39e"/><path d="M43 42h19v9H43z" fill="#e4ca97"/>',
      bed:'<path d="M28 23h43v54H28z" fill="#abbaa3"/><path d="M28 36h43v41H28z" fill="#c4cbb5"/><path d="M33 26h33v11H33z" fill="#faf4df"/><path d="M29 43h40m-35 7h30M23 25v53m53-53v53"/><path d="M32 54q10-4 18 3t17-3M32 60q9-2 18 3t17-3M32 68q7-3 17 2t18-4" stroke="#8d9b80" stroke-width=".8" fill="none"/>',
      plant:'<path d="M21 25h58v50H21z" fill="#e5ebda"/><path d="M40 25v50m20-50v50M21 50h58"/><path d="M29 43v-7m0 4q-12-9-4-12 9 0 4 12 7-15 12-8 0 8-12 9M50 65v-9m0 5q-13-8-4-13 9 0 4 13 7-15 12-8 0 8-12 9M70 43v-7m0 4q-12-9-4-12 9 0 4 12 7-15 12-8 0 8-12 9" fill="#9eb88e"/>',
      key:'<path d="M22 26h57v48H22z" fill="#d2c29f"/><path d="M24 34h53M31 39v27m17-27v27m17-27v27"/><circle cx="38" cy="48" r="7" fill="#e9d28f"/><path d="M43 53l16 16m-7-6 5-5m-1 9 5-5" stroke-width="4"/>',
      coat:'<path d="M23 24h54v9H23zM29 33v40m42-40v40" fill="#b4a486"/><path d="m34 39-9 10 9 2-4 20h21l-4-20 8-2-11-10z" fill="#b9b8a5"/><path d="m62 39-9 10 7 2-3 19h18l-3-19 7-2-10-10z" fill="#cebaa8"/>',
      book:'<path d="M18 22h21v56H18zm43 0h21v56H61z" fill="#b3ad92"/><path d="M22 26v14m5-14v14m6-14v14m-11 8v20m5-20v20m6-20v20m32-42v14m5-14v14m5-14v14m-10 8v20m5-20v20m5-20v20"/><path d="m43 44 8-3 8 3v19l-8-3-8 3z" fill="#f4ecd7"/><path d="M51 42v18"/>',
      art:'<path d="M23 21h52v37H23z" fill="#c3ad8a"/><path d="M28 26h42v26H28z" fill="#eae7cc"/><path d="m30 48 9-12 9 8 9-13 10 17z" fill="#a6bb9a"/><circle cx="60" cy="33" r="4" fill="#d7c38a"/><path d="M33 70h35v6H33zm3 6v5m29-5v5" fill="#b6a284"/>',
      tree:'<path d="M24 22h52v57H24z" fill="#c4d1b4"/><path d="M32 62h36v10H32z" fill="#cbbfa0"/><path d="M50 62V43" stroke-width="4"/><path d="M29 43q-5-14 10-14 5-18 17-8 18-4 17 13 10 16-9 21-17 9-27-3-13 1-8-9z" fill="#9fb58e"/>',
      music:'<path d="M25 24h38q20 0 16 19l-15 17v15H25z" fill="#9b9f92"/><path d="M27 55h35v17H27z" fill="#fff8df"/><path d="M33 56v16m6-16v16m6-16v16m6-16v16m6-16v16M34 56v9m11-9v9m12-9v9"/><path d="M37 79h19v6H37z" fill="#b8a98c"/>',
      map:'<path d="M20 27h60v46H20z" fill="#bbab8d"/><path d="m26 33 17-3 15 3 15-3v35l-15 3-15-3-17 3z" fill="#f2edd6"/><path d="M43 31v34m15-32v34m-28-21 9-6 12 13 15-13" fill="none" stroke-dasharray="3 3"/>',
      tool:'<path d="M20 25h60v50H20z" fill="#c9b292"/><path d="M25 68h50M32 33l34 29m-1-28L33 61" stroke-width="5"/><path d="m25 34 12-9 11 10-12 8zm34-7 12 11-7 8-12-11z" fill="#9baba6"/>',
      chest:'<path d="M25 38q24-28 50 0v35H25z" fill="#bea37d"/><path d="M25 47h50m-41-16v42m32-42v42"/><path d="M44 43h12v13H44z" fill="#e1cc8e"/><circle cx="50" cy="48" r="2"/>',
      tea:'<ellipse cx="50" cy="51" rx="29" ry="24" fill="#c2b294"/><circle cx="39" cy="49" r="8" fill="#eee8cf"/><path d="M47 46q11-3 7 5h-8M56 35h12v12H56z" fill="#e5dcca"/><path d="M39 34q-7-6 0-10m3 11q6-4 1-8" fill="none"/><path d="M25 76h15m21 0h15" stroke-width="5"/>',
      bench:'<path d="M24 32h52v11H24zm0 18h52v12H24z" fill="#b6a283"/><path d="M31 24v53m38-53v53" stroke-width="3"/><path d="M79 70h11v10H79zM8 20h11v10H8z" fill="#b4bf98"/>',
      leaf:'<path d="M22 22h57v56H22z" fill="#eae4ca"/><path d="M29 70 69 32m-30 26q-25-30 10-29 20-11 20 3-1 30-30 26" fill="#adc294"/><path d="m40 58 7-18m2 9 11-2m-21 10-9-13" fill="none"/>',
      clock:'<circle cx="50" cy="50" r="29" fill="#e6d7ad"/><circle cx="50" cy="50" r="23" fill="none"/><path d="M50 24v6m26 20h-6M50 76v-6M24 50h6m20 0 14-15m-14 15-5-12" stroke-width="2"/><path d="m44 52 6-17 7 18z" fill="#a4aa91"/>',
      moon:'<path d="M24 23h53v51H24z" fill="#c7d1d4"/><path d="M53 29q-19 5-8 22 8 9 21 0-5 21-23 12-25-12-8-30 8-7 18-4z" fill="#eee4bc"/><path d="m63 31 2 4 4 1-4 1-2 4-1-4-4-1 4-1z" fill="#efe7c7"/>',
      seeds:'<path d="M21 27h58v47H21z" fill="#bcae8a"/><path d="M27 34h46v31H27z" fill="#cbd7b2"/><circle cx="36" cy="49" r="6" fill="#e4d5a7"/><circle cx="51" cy="49" r="6" fill="#9cb389"/><circle cx="66" cy="49" r="6" fill="#d5bf93"/><path d="M27 75v7m47-7v7"/>',
      water:'<ellipse cx="50" cy="30" rx="27" ry="12" fill="#bec9c3"/><path d="M23 30v36c0 16 54 16 54 0V30" fill="#b5ced0"/><ellipse cx="50" cy="30" rx="27" ry="12" fill="#dbe7e1"/><path d="M29 49q20 9 41 0m-41 9q20 9 41 0" fill="none"/>',
      pipe:'<path d="M21 25h17v31h41v17H21z" fill="#a9c2c3"/><path d="M29 27v37h48M21 44h17m19 12v17" fill="none"/><circle cx="29" cy="35" r="7" fill="#e5d5af"/><path d="M24 35h10m-5-5v10"/>',
      bath:'<path d="M23 23h54v54H23z" fill="#ceddd9"/><path d="M23 41h54M41 23v54m18-54v54M23 59h54" stroke="#9baea5"/><rect x="29" y="32" width="42" height="30" rx="12" fill="#edf0df"/><path d="M33 45q16-7 34 0v8H33z" fill="#a8c8cd"/><path d="M63 36v-9h-8" fill="none" stroke-width="3"/>',
      valve:'<path d="M22 31h56v42H22z" fill="#c7cfbc"/><path d="M24 58h52M34 58V36m16 22V36m16 22V36" stroke-width="5"/><circle cx="34" cy="37" r="8" fill="#b9c9bc"/><circle cx="50" cy="37" r="8" fill="#ddcf9c"/><circle cx="66" cy="37" r="8" fill="#b9c9bc"/><path d="M29 37h10m6 0h10m6 0h10"/>',
      loom:'<path d="M25 23h51v54H25z" fill="#c4ad8b"/><path d="M32 28h37v43H32z" fill="#e4d9bd"/><path d="M36 28v43m6-43v43m6-43v43m6-43v43m6-43v43m6-43v43M32 42h37m-37 8h37m-37 8h37" stroke="#9d9e85"/><path d="m28 48 47-8 1 7-47 8z" fill="#b4bf9a"/>',
      print:'<path d="M25 24h50v53H25z" fill="#c7b898"/><path d="M32 29h36v25H32z" fill="#ece7ce"/><path d="M40 21v42m21-42v42M28 60h44v10H28z" fill="#a4ad9c"/><path d="M35 77h30v8H35zM44 34h10m-10 6h15m-15 5h10"/>',
      lamp:'<path d="M34 33h33l-3 40H37z" fill="#e6d7a6"/><path d="m30 33 20-14 21 14zM35 73h31v5H35z" fill="#b0b699"/><path d="M41 35v36m19-36v36"/><path d="M46 60q-8-10 5-21 0 11 6 15 1 11-11 6z" fill="#d5b56d"/>',
      stars:'<circle cx="50" cy="50" r="29" fill="#cad5d8"/><path d="m50 22 4 20 19 8-20 4-3 23-5-21-21-6 20-5z" fill="#eee2b9"/><path d="m35 29 3 3m29 31 4 4M29 65l3-3" stroke-width="2"/>',
      foyer:'<path d="M21 28h58v46H21z" fill="#d5c7a4"/><path d="M30 33h40v35H30z" fill="#e9e1c9"/><path d="M45 42h25v17H45z" fill="#b9cba9"/><path d="M30 22h40v8H30z" fill="#9fae91"/><path d="M32 49h10m-5-5v10"/>',
      exit:'<path d="M23 76V35q27-34 54 0v41" fill="#d4dec2"/><path d="M30 77V38q20-26 40 0v39M50 24v53m-20-25h40M35 36v39m30-39v39" fill="none"/><path d="M19 50q-15-14-8-20 14 2 8 20m61 10q-2-20 11-23 7 9-11 23" fill="#a8bd91"/>'
    };
    return `<g stroke="#69715c" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">${art[kind]||art.hall}</g>`;
  }
  function roomSvg(type,mask,{active=false,number=null}={}){
    const def=E.BY_ID[type],kind=def?.art||type,color=colors[kind]||'#dce3cd';
    let walls='';
    const sides=['M8 8H92','M92 8V92','M92 92H8','M8 92V8'];
    for(let d=0;d<4;d++){
      walls+=`<path d="${sides[d]}"/>`;
      if(mask&(1<<d))walls+=`<g transform="rotate(${d*90} 50 50)"><path d="M38 8H62" stroke="${color}" stroke-width="6"/><path d="M37 9v13m0 0q15 0 24-13" stroke="#8d987d" stroke-width="1" fill="none"/><path d="M39 6h21" stroke="#b8aa7b" stroke-width="2"/></g>`;
    }
    const note=E.NOTE_IDS.includes(type)?'<path d="M72 14h13v17H72z" fill="#fff6cf" stroke="#9c9e76" stroke-width="1"/><path d="M75 19h7m-7 4h6m-6 4h4" stroke="#9c9e76" stroke-width="1"/>':'';
    const puzzle=E.CHAPTERS.some(c=>c.puzzle===type)?'<circle cx="81" cy="19" r="7" fill="#eee0b7" stroke="#929b79"/><path d="M77 19h8m-4-4v8" stroke="#64744f"/>':'';
    const paperEdge = '<path d="M7 16 7 6l81 1m4 12-1 71-62 1" fill="none" stroke="#fffaf0" opacity=".6" stroke-width="1.5"/>';
    const grain = '<path d="M12 15h20m-20 4h12m60 23 2-3m-2 10 2-3m-72 9 8-1m-3 16 6-2m39 14h22m-20 4 9-1" stroke="#727e64" stroke-width=".75" opacity=".27"/>';
    return `<rect class="tile-fill" x="5" y="5" width="90" height="90" rx="4" fill="${color}" stroke="${active?'#617c4c':'#b9c0a9'}" stroke-width="${active?4:1}"/>${paperEdge}${grain}${furniture(kind)}<g stroke="#626e58" fill="none" stroke-width="2.1" stroke-linecap="round">${walls}</g>${note}${puzzle}${number!==null?`<text x="14" y="87" font-size="10" fill="#637059" font-family="Georgia">${number}</text>`:''}${active?'<circle cx="50" cy="82" r="8" fill="#4f704e" stroke="#fffef7" stroke-width="2"/><path d="m47 83 3-6 3 6" fill="#fffef7"/>':''}`;
  }
  function roomName(type){return t(type==='foyer'?'foyer':type==='exit'?'gate':'room_'+type);}
  function save(){try{localStorage.setItem(RUN,E.serialize(state));localStorage.setItem(NOTES,JSON.stringify({version:1,notes:state.notes}));saveBlocked=false;}catch{saveBlocked=true;}}
  function render(){
    document.title=t('title');$('board').setAttribute('aria-label',t('title'));document.querySelector('.directions').setAttribute('aria-label',t('inspect'));
    $('chapter-stat').textContent=t('chapter',{n:state.chapter+1});$('steps').textContent=state.steps;$('steps').classList.toggle('low',state.steps<12);$('keys').textContent=state.keys;$('survey').textContent=Math.min(state.drafted,12)+'/12';
    for(const id of ['steps','keys','survey']){$(id).parentElement.setAttribute('aria-label',t(id)+': '+$(id).textContent);$(id).parentElement.title=t(id);}
    $('chapter-name').textContent=t('chapter'+state.chapter);$('objective').textContent=t('objective',{n:Math.min(state.drafted,12),c:E.CHAPTERS[state.chapter].clues.filter(n=>state.notes.includes(n)).length,s:state.solved?'✓':'○'});
    let board='<defs><pattern id="board-paper" width="17" height="17" patternUnits="userSpaceOnUse"><path d="M2 2h1m10 8h1" stroke="#a4aa93" stroke-width=".7" opacity=".4"/></pattern></defs><rect width="710" height="710" rx="6" fill="#eeecdf"/><rect x="3" y="3" width="704" height="704" fill="url(#board-paper)" stroke="#c7ccb7"/>';
    const available=E.frontier(state),byTo={};for(const f of available){(byTo[f.to]||=[]).push(f);}
    for(let y=0;y<7;y++)for(let x=0;x<7;x++){
      const k=`${x},${y}`,r=state.map[k],tx=x*100+5,ty=y*100+5;
      if(r)board+=`<g class="room-tile" role="button" tabindex="0" data-cell="${k}" aria-label="${esc(roomName(r.type))}" transform="translate(${tx} ${ty})"><title>${esc(roomName(r.type))}</title>${roomSvg(r.type,r.mask,{active:state.pos===k,number:Object.keys(state.map).indexOf(k)})}</g>`;
      else if(k===E.GOAL)board+=`<g class="frontier" role="button" tabindex="0" data-cell="${k}" aria-label="${esc(t('gate'))}" transform="translate(${tx} ${ty})"><title>${esc(t('gate'))}</title><rect x="6" y="6" width="88" height="88" rx="4" stroke="#a3ad8b" fill="${E.gateReady(state)?'#e9ddaf':'#e4e4d3'}" stroke-dasharray="5 4"/>${furniture('exit')}<text x="50" y="91" text-anchor="middle" fill="#647350" font-size="12">${E.gateReady(state)?'✓':'○'}</text></g>`;
      else if(byTo[k]){
        const adjacent=byTo[k].some(f=>f.from===state.pos);
        board+=`<g class="frontier" role="button" tabindex="0" data-cell="${k}" aria-label="${esc(t('draftTitle'))}" transform="translate(${tx} ${ty})"><title>${esc(t('draftTitle'))}</title><rect x="18" y="18" width="64" height="64" rx="4" stroke="${adjacent?'#71895d':'#a8b199'}" stroke-width="${adjacent?2:1}" stroke-dasharray="5 5" fill="${adjacent?'#e4ead7':'#efeee2'}"/><path d="M39 50h22m-11-11v22" stroke="#8b9b77" stroke-width="2"/>${adjacent?'<circle cx="76" cy="24" r="4" fill="#8ca273"/>':''}</g>`;
      } else board+=`<path d="M${tx+47} ${ty+50}h6m-3-3v6" stroke="#c5c9b8" stroke-width="1"/>`;
    }
    $('board').innerHTML=board;
    const r=state.map[state.pos],def=E.BY_ID[r.type];$('room-name').textContent=roomName(r.type);$('room-preview').innerHTML=roomSvg(r.type,r.mask);
    $('room-detail').textContent=def?t('reward',{s:def.steps,k:def.keys}):t('inspect');
    const isPuzzle=r.type===E.CHAPTERS[state.chapter].puzzle;
    $('inspect').textContent=t(isPuzzle?'puzzle':'notebook');$('inspect').onclick=()=>show(isPuzzle?'puzzle':'notebook');
    $('inspect').hidden=!!state.pending;
    $('resume-draft').hidden=!state.pending;
    for(const b of document.querySelectorAll('[data-dir]')){
      const d=Number(b.dataset.dir),to=E.neighbor(state.pos,d);b.disabled=state.status!=='playing'||!!state.pending||!(r.mask&(1<<d));
      b.classList.toggle('draft-door',!state.map[to]);b.classList.toggle('gate-door',to===E.GOAL);b.title=t('door'+['N','E','S','W'][d]);
    }
    $('message').textContent=lastMessage||t('inspect');$('save-status').textContent=t(saveBlocked?'saveBlocked':recovered?'saveRecovered':'saveOK');I.apply();
  }
  function dispatch(a){
    const out=E.action(state,a);
    if(!out.ok){lastMessage=t(out.error in window.ManorLocales.en?out.error:'genericError');if(modalType==='puzzle'){puzzleMessage=lastMessage;show('puzzle');}render();return out;}
    state=out.state;save();
    if(['note','solved','lost'].includes(out.event))lastMessage=t(out.event==='note'?'noteFound':out.event);
    else if(!['rotate','hint','edit'].includes(out.event))lastMessage='';
    render();
    if(out.event==='draft'||out.event==='rotate'){selectedDraft=out.event==='rotate'?a.index:0;show('draft');}
    else if(out.event==='hint'||out.event==='edit'){puzzleMessage='';show('puzzle');}
    else if(out.event==='solved'){puzzleMessage=t('solved');show('puzzle');}
    else if(['chapter','won','lost'].includes(out.event))show('ending');
    else if(['restart','next'].includes(out.event)){close();show('chapterIntro');}
    else if(a.type==='choose'){close();if(out.event==='note')show('newNote');}
    return out;
  }
  function tapCell(k){
    if(state.pending){show('draft');return;}
    if(state.status!=='playing'){show('ending');return;}
    if(state.map[k]){if(k===state.pos)show(state.map[k].type===E.CHAPTERS[state.chapter].puzzle?'puzzle':'notebook');else dispatch({type:'walk',to:k});return;}
    const choices=E.frontier(state).filter(f=>f.to===k).map(f=>({...f,route:E.path(state,state.pos,f.from)})).filter(f=>f.route!==null).sort((a,b)=>a.route.length-b.route.length);
    if(!choices.length){lastMessage=k===E.GOAL?t('gateLocked'):t('inspect');render();return;}
    const f=choices[0];if(f.from!==state.pos){const moved=dispatch({type:'walk',to:f.from});if(!moved.ok||state.status!=='playing')return;}
    dispatch({type:'door',dir:f.dir});
  }
  $('board').addEventListener('click',e=>{const g=e.target.closest('[data-cell]');if(g)tapCell(g.dataset.cell);});
  $('board').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){const g=e.target.closest('[data-cell]');if(g){e.preventDefault();tapCell(g.dataset.cell);}}});
  for(const b of document.querySelectorAll('[data-dir]'))b.onclick=()=>dispatch({type:'door',dir:Number(b.dataset.dir)});
  $('book').onclick=()=>show('notebook');$('help').onclick=()=>show('help');$('restart').onclick=()=>show('restart');$('resume-draft').onclick=()=>show('draft');
  function noteHtml(id){const found=state.notes.includes(id);return `<div class="note ${found?'':'missing'}"><b>${esc(roomName(id))}</b><p>${esc(t(found?'note_'+id:'missingNote'))}</p></div>`;}
  function close(){if($('modal').open)$('modal').close();modalType=null;lastFocus?.focus?.();}
  $('modal').addEventListener('cancel',e=>{e.preventDefault();close();});
  function symbol(n){
    const drawings=[furniture('leaf'),'<path d="M50 17q-2 12-19 34c-21 33 58 45 42 1Q54 27 50 17z" fill="#bdd5d7" stroke="#64766a" stroke-width="2"/><path d="M39 57q-7 13 7 16" fill="none" stroke="#edf2e7" stroke-width="3"/>','<circle cx="50" cy="50" r="23" fill="#e4cc91" stroke="#91855f" stroke-width="2"/><path d="M50 13v8m0 58v8M13 50h8m58 0h8M24 24l6 6m40 40 6 6M24 76l6-6m40-40 6-6" stroke="#91855f" stroke-width="2"/>',furniture('moon')];
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${drawings[n]}</svg>`;
  }
  function show(type){
    const wasOpen=$('modal').open,oldScroll=modalType===type?$('modal-body').scrollTop:0;
    if(!wasOpen)lastFocus=document.activeElement;modalType=type;
    let title='',body='',actionLabel='',onAction=null;
    if(type==='help'||type==='intro'||type==='chapterIntro'){
      title=type==='chapterIntro'?t('chapter'+state.chapter):t('title');
      body=`<img class="intro-art" src="cover-boop.webp" alt=""><ol class="help-list">${[1,2,3,4,5].map(n=>`<li>${esc(t('help'+n))}</li>`).join('')}</ol><p class="seed-line">${esc(t('seedLabel',{n:state.seed}))}</p><p class="save-line">${esc(t(saveBlocked?'saveBlocked':recovered?'saveRecovered':'saveOK'))}</p>`;
      if(type!=='help'){actionLabel=t(resumed&&type==='intro'?'continue':'start');onAction=()=>{close();if(state.status!=='playing')show('ending');else if(state.pending)show('draft');};}
    }else if(type==='draft'){
      if(!state.pending)return;title=t('draftTitle');
      body=`<p class="draft-copy"><span class="draft-copy-full">${esc(t('draftIntro'))}</span><span class="draft-copy-short">${esc(t('draftShort'))}</span></p><div class="drafts">${state.pending.cards.map((c,i)=>{
        const r=E.BY_ID[c.type],mask=E.rotate(c.mask,c.rotation),fit=E.canPlace(state,state.pending.to,mask,c.type),afford=state.keys>=r.cost;
        return `<article class="draft-card ${selectedDraft===i?'selected':''}" data-card="${i}"><h3><button data-select="${i}" aria-pressed="${selectedDraft===i}">${esc(roomName(c.type))}</button></h3><svg viewBox="0 0 100 100" aria-label="${esc(roomName(c.type))}">${roomSvg(c.type,mask)}</svg><p class="card-label" title="${esc(t('cost',{n:r.cost}))}" aria-label="${esc(t('cost',{n:r.cost}))}">${E.NOTE_IDS.includes(c.type)?'<span class="badge">▤</span>':''}${E.CHAPTERS[state.chapter].puzzle===c.type?'<span class="badge">✦</span>':''}⚿ −${r.cost}</p><p class="card-reward" title="${esc(t('reward',{s:r.steps,k:r.keys}))}" aria-label="${esc(t('reward',{s:r.steps,k:r.keys}))}">♧ +${r.steps} · ⚿ +${r.keys}</p><p class="fit ${fit?'':'bad'}" title="${esc(t(fit?'doorsFit':'badDoors'))}"><span aria-hidden="true">${fit?'✓':'×'}</span><span class="fit-text">${esc(t(fit?'doorsFit':'badDoors'))}</span></p><button data-rotate="${i}">↻ ${esc(t('rotate'))}</button></article>`;
      }).join('')}</div>`;
      actionLabel=t('choose');onAction=()=>dispatch({type:'choose',index:selectedDraft});
    }else if(type==='notebook'){
      title=t('notebook');body=`<p>${esc(t('notesEmpty'))}</p>`+E.CHAPTERS.map((c,i)=>`<section class="notebook-chapter"><h3>${esc(t('chapter',{n:i+1}))} · ${esc(t('chapter'+i))}</h3>${c.clues.map(noteHtml).join('')}</section>`).join('');
    }else if(type==='newNote'){
      title=t('noteFound');body=noteHtml(state.map[state.pos].type);actionLabel=t('notebook');onAction=()=>show('notebook');
    }else if(type==='puzzle'){
      title=roomName(E.CHAPTERS[state.chapter].puzzle);const c=state.chapter,a=state.answer;
      let controls='';
      if(c===0)controls=`<div class="dials">${a.map((n,i)=>`<button class="dial" data-edit="${i}" ${state.solved?'disabled':''} aria-label="${i+1}: ${esc(t(['leaf','drop','sun','moon'][n]))}">${symbol(n)}<span>${esc(t(['leaf','drop','sun','moon'][n]))}</span></button>`).join('')}</div>`;
      else if(c===1)controls=`<div class="dials">${a.map((n,i)=>`<button class="dial" data-edit="${i}" ${state.solved?'disabled':''}><span>${esc(t(['reed','lily','moss'][i]))}</span><b>${n}</b><i class="water-level" style="--fill:${n*25}%"></i></button>`).join('')}</div>`;
      else {
        const rows=state.notes.includes('loom'),cols=state.notes.includes('printroom');controls='<div class="nonogram"><span></span>'+[0,1,2,3].map(i=>`<span class="run">${cols?(i===0||i===3?'1 1':'2'):'?'}</span>`).join('');
        for(let r=0;r<4;r++){controls+=`<span class="run">${rows?(r===0||r===3?'1 1':'2'):'?'}</span>`;for(let col=0;col<4;col++){const j=r*4+col;controls+=`<button class="${a[j]?'lit':''}" data-edit="${j}" aria-pressed="${!!a[j]}" aria-label="${esc(t('tileLabel',{r:r+1,c:col+1}))}" ${state.solved?'disabled':''}></button>`;}}controls+='</div>';
      }
      body=`<p class="puzzle-instruction">${esc(t('instruction'+c))}</p><div class="puzzle-layout"><div class="puzzle-visual">${controls}<p class="puzzle-message">${esc(state.solved?t('solved'):puzzleMessage)}</p></div><div class="puzzle-notes"><p class="puzzle-instruction-side">${esc(t('instruction'+c))}</p>${E.CHAPTERS[c].clues.map(noteHtml).join('')}</div></div><div class="hint-box"><small>${esc(t('hintCount',{n:state.hints[c]}))}</small>${Array.from({length:state.hints[c]},(_,i)=>`<p>${esc(t('hint'+(c*3+i)))}</p>`).join('')}<button id="next-hint" ${state.hints[c]>=3?'disabled':''}>${esc(t('hint'))}</button></div>`;
      if(!state.solved){actionLabel=t('check');onAction=()=>dispatch({type:'solve',answer:state.answer});}
    }else if(type==='restart'){
      title=t('restart');body=`<p>${esc(t('restartBody'))}</p>`;actionLabel=t('retry');onAction=()=>dispatch({type:'restart'});
    }else if(type==='ending'){
      const won=state.status==='won',lost=state.status==='lost';title=t(won?'won':lost?'lost':'chapterClear');
      body=`<div class="success-seal">${lost?'↻':won?'✦':'✓'}</div><p>${esc(t(won?'winBody':lost?'lostBody':'chapterBody'))}</p><img class="ending-art" src="cover-boop.webp" alt=""><p class="seed-line">${esc(t('seedLabel',{n:state.seed}))}</p>`;
      actionLabel=t(won?'newTrip':lost?'retry':'next');onAction=()=>dispatch(won?{type:'restart',all:true}:lost?{type:'restart'}:{type:'next'});
    }
    $('modal-title').textContent=title;$('modal-body').innerHTML=body;$('modal-action').hidden=!actionLabel;$('modal-action').textContent=actionLabel;$('modal-action').onclick=onAction;$('modal-close').onclick=close;
    $('modal-action').disabled=false;$('modal').classList.toggle('draft-modal',type==='draft');$('modal').classList.toggle('puzzle-modal',type==='puzzle');
    if(type==='draft'){
      const c=state.pending.cards[selectedDraft],r=E.BY_ID[c.type],fit=E.canPlace(state,state.pending.to,E.rotate(c.mask,c.rotation),c.type);
      $('modal-action').disabled=!fit||state.keys<r.cost;$('modal-action').title=!fit?t('badDoors'):state.keys<r.cost?t('needKeys'):t('choose');
      for(const card of document.querySelectorAll('[data-card]'))card.onclick=e=>{if(e.target.closest('[data-rotate]'))return;selectedDraft=Number(card.dataset.card);show('draft');};
    }
    for(const b of document.querySelectorAll('[data-rotate]'))b.onclick=()=>{const i=Number(b.dataset.rotate);dispatch({type:'rotate',index:i});document.querySelector(`[data-rotate="${i}"]`)?.focus();};
    for(const b of document.querySelectorAll('[data-choose]'))b.onclick=()=>dispatch({type:'choose',index:Number(b.dataset.choose)});
    for(const b of document.querySelectorAll('[data-edit]'))b.onclick=()=>{const i=Number(b.dataset.edit);dispatch({type:'edit',index:i});document.querySelector(`[data-edit="${i}"]`)?.focus({preventScroll:true});};
    if($('next-hint'))$('next-hint').onclick=()=>dispatch({type:'hint'});
    if(!wasOpen){$('modal').showModal();(actionLabel&&!$('modal-action').disabled?$('modal-action'):$('modal-close')).focus({preventScroll:true});}$('modal-body').scrollTop=oldScroll;
  }
  window.addEventListener('boopland:languagechange',()=>{lastMessage='';puzzleMessage='';render();if(modalType)show(modalType);});
  window.addEventListener('keydown',e=>{if($('modal').open)return;const d={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key];if(d!==undefined){e.preventDefault();dispatch({type:'door',dir:d});}});
  window.ManorGame=Object.freeze({get state(){return E.restore(E.serialize(state));},dispatch,show,roomSvg});
  save();render();show('intro');
})();
