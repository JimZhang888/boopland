/* Local-only UI. Shared i18n owns language; the pure engine owns every move. */
(() => {
  'use strict';
  const E=window.PaperChess,S=window.ChessSession,I=window.BooplandI18n;
  const $=id=>document.getElementById(id),t=(key,values)=>I.t('chess.'+key,values);
  const board=$('board'),modal=$('modal'),content=$('modal-content');
  if (!window.BooplandProgress) return;
  const storage=window.BooplandProgress();
  const loaded=S.load(storage);let match=loaded.match,saveMessage=loaded.message;
  let selected=-1,focusSquare=E.index(match.human==='w'?'e2':'e7'),flipped=match.human==='b',busy=false,aiTimer=null,worker=null,workerUrl=null,epoch=0,toastTimer=null,toastKey=null,dialogKind=null,dialogData=null;
  const buttons=new Map();
  const shapes={
    p:'<circle cx="30" cy="15" r="7"/><path d="M25 23h10l-2 8 6 12H21l6-12Z"/><path d="M19 44h22l3 7H16Z"/><path class="detail" d="M25 26h10M22 46h16"/>',
    r:'<path d="M18 9h7v7h5V9h6v7h5V9h5v15l-7 4 2 16H20l3-16-5-4Z"/><path d="M18 44h25l3 7H15Z"/><path class="detail" d="M21 24h22M25 30l-1 10m12-10 1 10M20 47h20"/>',
    n:'<path d="m18 42 7-11-10 2-3-7 12-15 1-6 7 4c13 0 16 11 14 22l-3 13H18Z"/><path d="M17 44h27l3 7H14Z"/><path class="detail" d="m25 17-5 8m13-12c8 5 8 15 4 24M23 47h17"/><circle cx="28" cy="18" r="1.5"/><path class="hatch" d="m39 21 5-2m-5 6 5-2m-6 6 5-2m-7 6 6-2"/>',
    b:'<circle cx="30" cy="7" r="3"/><path d="M30 11c-17 12-13 19-5 22l-6 11h23l-7-11c8-4 12-10-5-22Z"/><path d="M17 44h26l3 7H14Z"/><path class="detail" d="m32 15-6 11m-3 8h14M21 47h18"/>',
    q:'<path d="m15 15 9 8 6-13 6 13 9-8-6 21H21Z"/><circle cx="14" cy="12" r="3"/><circle cx="30" cy="7" r="3"/><circle cx="46" cy="12" r="3"/><path d="M22 36h16l3 8H19Z"/><path d="M17 44h26l3 7H14Z"/><path class="detail" d="M23 30h14M22 39h16M21 47h18"/>',
    k:'<path d="M27 5h6v5h5v5h-5v6h-6v-6h-5v-5h5Z"/><path d="M30 24c-9-12-20-3-15 6l8 9h14l8-9c5-9-6-18-15-6Z"/><path d="M22 38h16l4 7H18Z"/><path d="M17 45h26l3 6H14Z"/><path class="detail" d="M30 25v10M22 47h16"/>'
  };
  function pieceSvg(p){return `<svg class="piece ${E.color(p)==='w'?'white':'black'}" viewBox="0 0 60 58" aria-hidden="true">${shapes[p.toLowerCase()]}<path class="hatch" d="m18 49 5-2m0 3 5-3m0 3 5-3m1 3 4-2m0 2 3-1"/></svg>`;}
  function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
  function button(key,fn,cls){const b=el('button',t(key),cls);b.type='button';b.addEventListener('click',fn);return b;}
  function paragraph(key,cls,values){content.append(el('p',t(key,values),cls));}
  function notify(key){toastKey=key;$('toast').textContent=t(key);$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{$('toast').hidden=true;},3200);}
  function persist(){saveMessage=S.save(storage,match)?'saved':'unavailable';$('save-state').textContent=t(saveMessage);}
  function stopAI(){epoch++;clearTimeout(aiTimer);aiTimer=null;if(worker)worker.terminate();worker=null;if(workerUrl)URL.revokeObjectURL(workerUrl);workerUrl=null;busy=false;}
  function fit(){const rect=$('board-space').getBoundingClientRect();$('board-frame').style.setProperty('--board-size',Math.floor(Math.min(rect.width,rect.height))+'px');}
  function drawCoordinates(){
    const files=flipped?'hgfedcba':'abcdefgh',ranks=flipped?'12345678':'87654321';
    document.querySelectorAll('.files').forEach(n=>{n.replaceChildren(...[...files].map(x=>el('span',x)));});
    document.querySelector('.ranks').replaceChildren(...[...ranks].map(x=>el('span',x)));
  }
  for(let i=0;i<64;i++){
    const b=el('button',undefined,'square');b.type='button';b.dataset.square=E.square(i);b.dataset.index=String(i);
    b.addEventListener('click',()=>{focusSquare=i;select(i);});
    b.addEventListener('keydown',event=>{
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.key)){
        event.preventDefault();const visual=flipped?63-i:i,r=visual>>3,f=visual&7;
        let y=r,x=f;if(event.key==='ArrowUp')y--;if(event.key==='ArrowDown')y++;if(event.key==='ArrowLeft')x--;if(event.key==='ArrowRight')x++;
        if(y>=0&&y<8&&x>=0&&x<8){focusSquare=flipped?63-(y*8+x):y*8+x;for(const [sq,node] of buttons)node.tabIndex=sq===focusSquare?0:-1;buttons.get(focusSquare).focus();}
      }else if(event.key==='Enter'||event.key===' '){event.preventDefault();if(!event.repeat)select(i);}
      else if(event.key==='Escape'){event.preventDefault();selected=-1;render();}
    });buttons.set(i,b);
  }
  function orient(){board.replaceChildren(...[...buttons.entries()].sort((a,b)=>flipped?b[0]-a[0]:a[0]-b[0]).map(x=>x[1]));drawCoordinates();}
  function render(){
    const s=match.game.state,status=match.status(),legal=!status.over&&s.turn===match.human?match.game.moves():[],dest=new Set(legal.filter(m=>m.from===selected).map(m=>m.to)),last=match.game.history.at(-1)?.move;
    const exposed = new Set();
    for (const move of legal) {
      if (move.from !== selected) continue;
      const next = E.apply(s, move);
      if (E.legalMoves(next).some(reply => reply.to === move.to ||
          (reply.ep && reply.to + (next.turn === 'w' ? 8 : -8) === move.to))) exposed.add(move.to);
    }
    for(const [i,b] of buttons){
      const p=s.board[i],checked=p?.toLowerCase()==='k'&&E.color(p)===s.turn&&status.check;
      b.className=['square',((i>>3)+(i&7))%2?'dark':'',p?'occupied':'',selected===i?'selected':'',dest.has(i)?'legal':'',last&&(last.from===i||last.to===i)?'last':'',checked?'check':''].filter(Boolean).join(' ');
      b.classList.toggle('at-risk', exposed.has(i));
      b.title = exposed.has(i) ? t('risk') : '';
      b.innerHTML=p?pieceSvg(p):'';b.tabIndex=i===focusSquare?0:-1;
      b.setAttribute('aria-pressed',String(selected===i));b.setAttribute('aria-label',t('squareLabel',{square:E.square(i),color:p?t(E.color(p)==='w'?'white':'black'):'',piece:p?t(p.toLowerCase()):t('empty'),extra:(selected===i?t('selected'):'')+(dest.has(i)?t('target'):'')+(exposed.has(i)?' · '+t('risk'):'')}));
    }
    $('side-info').textContent=t('sideInfo',{color:t(match.human==='w'?'white':'black'),level:t(match.level)});
    document.querySelector('.notebook').classList.toggle('finished',status.over);
    $('round').textContent=t('round',{n:match.round});$('move-number').textContent=t('ply',{n:s.fullmove});
    const scores=match.scores(),scoreText=n=>Number.isInteger(n)?String(n):(Math.floor(n)||'')+'½';$('human-score').textContent=scoreText(scores.human);$('computer-score').textContent=scoreText(scores.computer);
    if(status.over){
      $('status').textContent=t(!status.winner?'draw':status.winner===match.human?'win':'loss');$('detail').textContent=t(status.reason);
    }else{
      $('status').textContent=(status.check?t('check')+' ':'')+t(busy?'thinking':s.turn===match.human?'turnHuman':'turnAI');
      $('detail').textContent=t('turnDetail',{color:t(s.turn==='w'?'white':'black'),n:Math.floor(s.halfmove/2)});
    }
    $('undo').disabled=!match.canUndo();$('resign').disabled=status.over;
    $('result-actions').hidden=!status.over;$('next').textContent=t(match.round>=3?'newMatch':'next');
    $('board-hint').textContent=selected<0?t('selectHint'):t('selectedHint',{piece:t(s.board[selected]?.toLowerCase()||'p')});
    $('save-state').textContent=t(saveMessage);
    const list=$('move-list');list.replaceChildren();
    if(!match.game.history.length)list.append(el('span',t('noMoves')));
    for(let i=0;i<match.game.history.length;i+=2){const row=el('div',undefined,'move-row');row.append(el('span',`${i/2+1}.`),el('span',match.game.history[i].san),el('span',match.game.history[i+1]?.san||''));list.append(row);}
    list.scrollTop=list.scrollHeight;requestAnimationFrame(fit);
  }
  function closeDialog(resume=true){if(modal.open)modal.close();dialogKind=null;dialogData=null;if(resume)scheduleAI();}
  function openDialog(kind,data=null){
    stopAI();dialogKind=kind;dialogData=data;buildDialog();render();if(!modal.open)modal.showModal();requestAnimationFrame(fit);
  }
  const drills=window.BooplandProgress({scores:{done:'flags'}});
  const drillKey='paper-chess-studies-v1';
  const done=E.studies.map(()=>0);
  try {
    const data=JSON.parse(drills.getItem(drillKey));
    done.forEach((_,n)=>{if (data?.done?.[n]===1) done[n]=1;});
  } catch { /* The current session still tracks solved positions. */ }
  function reviewBoard(study=-1) {
    const training=study>=0;
    const states=training?[E.fromFEN(E.studies[study])]:
      [...match.game.history.map(row=>row.state),match.game.state];
    const lines=new WeakMap(), main=new Map(states.map((p,n)=>[p,n]));
    let note='';
    const keys=p=>lines.get(p) || (training?[E.positionKey(p)]:match.game.keys.slice(0,main.get(p)+1));
    PaperReview.open({
      cols:8,flip:training?states[0].turn==='b':flipped,
      states, moves:training?[]:match.game.history.map(row=>row.move), coord:E.square,
      name:p=>p?t(p.toLowerCase()):t('empty'), side:()=>note,
      legal:p=>{
        const {moves,result,balance}=E.review(p,keys(p));
        const side=t(p.turn==='w'?'white':'black');
        if (training) {
          note=side+' · '+t('mateInOne')+' '+(study+1);
          if(p!==states[0]) {
            note=result.reason==='checkmate'?'✓ '+t('mateInOne'):'↶ '+t('retryStudy');
            return [];
          }
        } else {
          note=result.over ? (result.winner?t(result.winner==='w'?'white':'black')+' #':t('draw')) :
            side+' · '+t('estimate')+' '+(balance>0?'+':'')+balance.toFixed(2)+(result.check?'  +':'');
        }
        return moves;
      },
      apply:(p,m)=>{
        const next=E.apply(p,m);
        lines.set(next,keys(p).concat(E.positionKey(next)));
        if (training && E.outcome(next).reason==='checkmate') {
          done[study]=1;
          try { drills.setItem(drillKey,JSON.stringify({done})); } catch { /* Session only. */ }
          const b=content.querySelector('[data-study="'+study+'"]');
          if(b)b.textContent=(study+1)+' ✓';
        }
        return next;
      },
      mark:p=>p?pieceSvg(p):''
    });
  }
  function buildDialog(){
    content.replaceChildren();
    const titleKey={help:'help',new:'newTitle',promotion:'promote',resign:'resignTitle',result:match.round===3?'matchOver':'result'}[dialogKind];
    $('modal-title').textContent=t(titleKey||'help');
    if(dialogKind==='help'){
      const review=el('button');
      review.dataset.review='';
      review.onclick=()=>reviewBoard();
      content.append(review);
      PaperReview.label();
      paragraph('reviewHelp','review-info');
      const drills=el('div',undefined,'mate-studies');
      drills.append(el('strong',t('mateInOne')));
      E.studies.forEach((_,n)=>{
        const b=el('button',(n+1)+(done[n]?' ✓':''));
        b.type='button';
        b.dataset.study=n;
        b.onclick=()=>reviewBoard(n);
        drills.append(b);
      });
      content.append(drills);
      for(const key of ['helpIntro','riskGuide','helpPieces','helpSpecial','helpDraw','helpInput','helpMatch','helpTips'])paragraph(key,key==='helpTips'?'rules-note':undefined);
      const actions=el('div',undefined,'dialog-actions');actions.append(button('continue',()=>closeDialog(),'primary'));content.append(actions);
    }else if(dialogKind==='new'){
      paragraph('newBody');const fields=el('div',undefined,'settings');
      for(const [id,key,options,value] of [['choose-level','difficulty',[['easy','easy'],['hard','hard']],dialogData?.level||match.level],['choose-side','side',[['w','white'],['b','black']],dialogData?.side||match.firstSide]]){
        const label=el('label',t(key)),select=el('select');select.id=id;
        for(const [v,name] of options){const o=el('option',t(name));o.value=v;select.append(o);}select.value=value;label.append(select);fields.append(label);
      }
      content.append(fields);const actions=el('div',undefined,'dialog-actions');actions.append(button('cancel',()=>closeDialog()),button('start',()=>{
        const level=$('choose-level').value,side=$('choose-side').value;stopAI();match=new S.Match(level,side);flipped=side==='b';selected=-1;focusSquare=E.index(side==='w'?'e2':'e7');orient();closeDialog(false);persist();render();scheduleAI();
      },'primary'));content.append(actions);
    }else if(dialogKind==='promotion'){
      paragraph('promoteHelp');const choices=el('div',undefined,'promotion-grid');
      for(const piece of ['q','r','b','n']){const b=button(piece,()=>{const move=dialogData.find(m=>m.promotion===piece);closeDialog(false);commit(move);});b.innerHTML=pieceSvg(match.human==='w'?piece.toUpperCase():piece);b.append(el('span',t(piece)));b.setAttribute('aria-label',t(piece));b.dataset.promotion=piece;choices.append(b);}content.append(choices);
    }else if(dialogKind==='resign'){
      paragraph('resignBody');const actions=el('div',undefined,'dialog-actions');actions.append(button('cancel',()=>closeDialog()),button('confirmResign',()=>{stopAI();match.resign();selected=-1;persist();closeDialog(false);render();openDialog('result');},'primary'));content.append(actions);
    }else if(dialogKind==='result'){
      const result=match.status();paragraph(!result.winner?'draw':result.winner===match.human?'win':'loss');paragraph(result.reason);
      const scores=match.scores();if(match.round===3)paragraph(scores.human===scores.computer?'matchDraw':scores.human>scores.computer?'matchWin':'matchLoss');
      paragraph('matchScore',undefined,scores);const actions=el('div',undefined,'dialog-actions');actions.append(button('close',()=>closeDialog()),button(match.round===3?'newMatch':'next',nextGame,'primary'));content.append(actions);
    }
    // Keep primary actions in view; only the notes and settings scroll.
    const scroll=el('div',undefined,'dialog-scroll');
    for(const node of [...content.children])if(!node.classList.contains('dialog-actions'))scroll.append(node);
    content.prepend(scroll);
  }
  function afterMove(){selected=-1;persist();render();if(match.status().over)openDialog('result');else scheduleAI();}
  function commit(m){if(match.move(m))afterMove();else notify('invalid');}
  function select(i){
    if(modal.open||match.status().over||match.game.state.turn!==match.human)return;
    const candidates=match.game.moves().filter(m=>m.from===selected&&m.to===i);
    if(candidates.length){if(candidates.some(m=>m.promotion))openDialog('promotion',candidates);else commit(candidates[0]);return;}
    if(E.color(match.game.state.board[i])===match.human){selected=selected===i?-1:i;render();}
    else {selected=-1;render();notify('invalid');}
  }
  function scheduleAI(){
    if(busy||modal.open||document.hidden||match.status().over||match.game.state.turn===match.human)return;
    busy=true;const ticket=++epoch;render();
    const seed=(match.round*7349+match.game.history.length*9173+Date.now())>>>0;
    function finish(move){
      if(ticket!==epoch)return;
      stopAI();const legal=match.game.moves(),found=legal.find(m=>E.uci(m)===move)||legal[0];
      if(found)commit(found);else render();
    }
    function fallback(){
      if(ticket!==epoch)return;
      if(worker)worker.terminate();worker=null;if(workerUrl)URL.revokeObjectURL(workerUrl);workerUrl=null;
      aiTimer=setTimeout(()=>{if(ticket!==epoch)return;const m=E.chooseMove(match.game,match.level,{seed,maxNodes:match.level==='hard'?10000:2200});finish(m?E.uci(m):null);},0);
    }
    aiTimer=setTimeout(()=>{
      if(ticket!==epoch)return;
      try{
        workerUrl=URL.createObjectURL(new Blob([E.workerSource()],{type:'text/javascript'}));worker=new Worker(workerUrl);
        worker.onmessage=e=>e.data.error?fallback():finish(e.data.move);worker.onerror=e=>{e.preventDefault();fallback();};
        worker.postMessage({game:match.game.serialize(),level:match.level,seed});
      }catch{fallback();}
    },30);
  }
  function nextGame(){
    if(match.round>=3){openDialog('new');return;}
    stopAI();if(match.next()){selected=-1;flipped=match.human==='b';focusSquare=E.index(match.human==='w'?'e2':'e7');orient();closeDialog(false);persist();render();scheduleAI();}
  }
  $('help').addEventListener('click',()=>openDialog('help'));
  $('new').addEventListener('click',()=>openDialog('new'));
  $('flip').addEventListener('click',()=>{flipped=!flipped;orient();render();});
  $('resign').addEventListener('click',()=>openDialog('resign'));
  $('undo').addEventListener('click',()=>{stopAI();if(match.undo()){selected=-1;closeDialog(false);persist();render();}scheduleAI();});
  $('next').addEventListener('click',nextGame);$('result-detail').addEventListener('click',()=>openDialog('result'));
  $('close-modal').addEventListener('click',()=>{selected=-1;closeDialog();render();});
  modal.addEventListener('cancel',event=>{event.preventDefault();selected=-1;closeDialog();render();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAI();persist();}else scheduleAI();});
  window.addEventListener('pagehide',()=>{stopAI();persist();});
  window.addEventListener('pageshow',()=>scheduleAI());
  window.addEventListener('boopland:languagechange',()=>{
    if(dialogKind==='new')dialogData={level:$('choose-level').value,side:$('choose-side').value};
    I.apply();render();if(modal.open)buildDialog();
    if(toastKey&&!$('toast').hidden)$('toast').textContent=t(toastKey);
  });
  window.addEventListener('resize',fit);if(window.ResizeObserver)new ResizeObserver(fit).observe($('board-space'));
  orient();render();
  if(loaded.message==='ready'||loaded.message==='corrupt'){
    openDialog('new');
    content.querySelector('.dialog-actions .primary').focus({preventScroll:true});
  }
  else if(match.status().over)openDialog('result');else scheduleAI();
  fit();
  if(loaded.message==='corrupt')notify('corrupt');
})();
