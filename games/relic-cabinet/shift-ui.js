(function(root) {
  'use strict';
  const localStore = () => root.BooplandStorage ?? localStorage;
  root.RelicShiftUI=function({$,t,T,icon,value,escaped:esc,show,closeModal,save,render,actionButton,refreshStory,storage}) {
    const N=NightShift, A=RelicArt, D=RelicData, KEY='boopland-relic-night-v1';
    const letter=n=>String.fromCharCode(65+n), letters=list=>list.map(letter).join(' · ');
    const tool=k=>D.tools[k], trait=k=>D.property[tool(k)], val=(k,v)=>esc(value(trait(k),v));
    const name=(board,row)=>esc(t('item'+board.ids[row]));
    const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
    const action=(label,fn,primary=false)=>actionButton(label,fn,primary,true);
    let active=false,state=null,damaged=false;
    try {
      const raw=localStore().getItem(KEY);
      state=N.restore(raw); damaged=!!raw&&!state;
    } catch {}
    try {
      active=localStore().getItem(KEY+'-active')==='1' && !!state;
    } catch {}
    function persist(storeRun=true){
      if(storeRun && active && state)localStore().setItem(KEY,JSON.stringify(state));
      localStore().setItem(KEY+'-active',active?'1':'0');
    }
    function current(){return N.make(state.seed,state.history.length,state.current.attempt);}
    function update(a){state=N.act(state,a);save('night');render();}
    function enter(){
      if(storage()){
        try {
          const latest=localStore().getItem(KEY);
          state=N.restore(latest);damaged=!!latest&&!state;
        }catch{/* Continue with the in-memory case. */}
      }
      const first=!state;
      if(first)state=N.create(seed());
      closeModal();active=true;save('night');render();
      if(first)show('shift-help');
      else resume();
    }
    function leave(){closeModal();active=false;refreshStory();save('night');render();}
    function resume(){if(state.current.status!=='open') show('shift-result');}
    function label(k,v) {
      return `<span class="tag-value">${icon(tool(k))}${val(k,v)}</span>`;
    }
    function headings(){
      return '<div class="tag-row headings"><b>'+esc(T('pick'))+'</b>'+N.columns.map(k=>`<span>${icon(tool(k))}<i>${esc(t(trait(k)))}</i></span>`).join('')+'</div>';
    }
    function list(board,r,pool) {
      return N.rows.map(i=>{
        const art=A.item(board.ids[i]), selected=r.row===i;
        const readings=board.tags[i].map((v,k)=>`<span>${val(k,v)}</span>`).join('');
        return `<button class="tag-row" aria-label="${name(board,i)} · ${board.tags[i].map((v,k)=>val(k,v)).join(' · ')}" data-row="${i}" aria-pressed="${selected}" ${r.status==='open'?'':'disabled'}>
          <span>${art}<b>${name(board,i)}</b></span>${readings}</button>`;
      }).join('');
    }
    function paint(){
      const b=current(),r=state.current,index=state.history.length;
      const chosen=r.row!==null,pool=N.evidence(b,r.scans),left=b.budget-r.scans.length;
      const slots=chosen?N.locations(pool,r.row):N.rows,finished=r.status!=='open';
      const pinned=slots.length===1;
      const note=finished?T('review'):!chosen?T('pick'):pinned?T('dispatch',{b:letter(slots[0])}):left===1?T('last'):left?T('scan'):T('ambiguous');
      const bags=N.rows.map(i=>`<button data-bag="${i}" data-possible="${slots.includes(i)}" aria-label="${esc(T('bag',{b:letter(i)}))}" aria-pressed="${r.bag===i}" ${finished?'disabled':''}>
        ${A.pouch(i,pinned&&slots.includes(i))}<b>${slots.includes(i)?letter(i):'× '+letter(i)}</b></button>`).join('');
      const tools=N.columns.map(k=>{
        const scanned=r.scans.some(([bag,col])=>r.bag===bag&&k===col);
        const vals=[...new Set(pool.map(p=>b.tags[p[r.bag]][k]))];
        const disabled=finished||!chosen||!N.inspect(b,r,r.bag,k);
        return `<button data-scan="${k}" ${disabled?'disabled':''} class="${vals.length===1?'measured':''}">
          <span>${icon(tool(k))}${esc(t(tool(k)))}${b.tier===2?' · '+N.capacity(b,r.scans,k):''}</span>
          <b>${vals.length===1?(scanned?'✓ ':'⇒ ')+val(k,vals[0]):'—'}</b></button>`;
      }).join('');
      const last=r.scans.at(-1), info=last?letter(last[0])+' · '+label(last[1],b.tags[b.order[last[0]]][last[1]]):'';
      $('night-board').innerHTML=`
        <section class="manifest">
          <div class="night-title"><span>${A.portrait(b.family,finished?'good':'idle')}</span>
            <div><h1>${esc(T('night'))} · ${index+1} / 6</h1><div>${esc(t('role'+b.family))} · ${esc(t('family'+b.family))}</div></div>
            <small>№ ${state.seed}</small>
          </div>
          <div class="order"><strong data-progress="${index+1}/6 · ">${esc(T('order'))}</strong><div>${b.clues.map(([k,v])=>label(k,v)).join('')}</div></div>
          <div class="tags">${headings()}${list(b,r,pool)}</div>
        </section>
        <section class="packing">
          <div class="pack-intro"><h2>${esc(T('journal'))} · ${esc(T('possibilities',{n:pool.length}))}</h2>
            <p>${esc(T(index===0?'how':'intro'))}</p>
          </div>
          <div class="meter"><span>${esc(T('budget',{n:left}))}${b.tier===2?' · '+esc(T('per')):''}</span>
            <div>${Array.from({length:b.budget},(_,i)=>`<i class="${i<left?'full':''}"></i>`).join('')}</div></div>
          <div class="bags">${bags}</div>
          <div class="night-note" role="status"><span>${esc(note)}</span><strong>${info}</strong></div>
          <div class="night-tools">${tools}</div>
          <div class="night-actions"><button id="ledger">${esc(T('journal'))}</button><button id="advice" ${finished?'disabled':''}>${esc(t('hint'))}</button>
            <button id="deliver" class="primary">${esc(finished?T('review'):T('dispatch',{b:letter(r.bag)}))}</button></div>
        </section>`;
    }
    function route(board,row){
      const scans=[];
      while(scans.length<board.budget){
        const next=N.plan(board,scans,row);
        if(!Array.isArray(next))break;
        scans.push(next);
      }
      return trail(board,scans,row);
    }
    function trail(board,scans,row){
      return '<ol class="trail">'+scans.map(([bag,k],i)=>{
        const after=N.evidence(board,scans.slice(0,i+1));
        const same=board.tags[board.order[bag]][k]===board.tags[row][k];
        return `<li><span data-mark="${same?'✓':'×'}">${same?'✓':'×'} ${letter(bag)} · ${label(k,board.tags[board.order[bag]][k])}</span> → <b>${letters(N.locations(after,row))}</b></li>`;
      }).join('')+'</ol>';
    }
    function explanation(board,r) {
      const [answer]=N.matches(board), dest=board.order.indexOf(answer);
      const details=i=>`<div class="proof">${board.clues.map(([k,v])=>{
        const mark=board.tags[i][k]===v?'✓':'×';
        return `<div data-mark="${mark}">${mark} ${label(k,v)} ← ${val(k,board.tags[i][k])}</div>`;
      }).join('')}</div>`;
      return `<div class="receipt-art ending-art">${A.item(board.ids[answer])}${A.pouch(dest,true)}</div>
        <h3>${name(board,answer)} · ${letter(dest)} · ${esc(T('order'))}</h3>${details(answer)}
        <p>${esc(T('current'))} · ${name(board,r.row)} · ${letter(r.bag)} · ${r.scans.length}/${board.budget}${r.help?' · '+esc(t('hint')):''}</p>
        ${answer!==r.row?details(r.row):''}
        <h3>${esc(T('explain'))} · ${name(board,answer)}</h3>
        ${trail(board,r.scans,answer)}
        <details ${r.status!=='sealed'?'open':''}><summary>${esc(T('route'))}</summary>${route(board,answer)}</details>`;
    }
    function history(){
      return state.history.map((r,i)=>`<details><summary>${esc(t('caseNumber',{n:i+1}))} · ${r.scans.length} / ${i===2||i===3?5:6} · ${esc(T('review'))}</summary>
        ${explanation(N.make(state.seed,i,r.attempt),r)}</details>`).join('');
    }
    function dialog(type){
      const b=current(),r=state.current,pool=N.evidence(b,r.scans);
      let title='',body='';
      if(type==='shift-help'){
        title=T('night');
        body=(storage()?'':'<p class="error">'+esc(t('saveUnavailable'))+'</p>')+`<div class="ending-art">${A.item(b.ids[0])}${A.pouch(0)}</div>
          ${damaged?'<p>'+esc(t('recovered'))+'</p>':''}${['intro','how','rule'].map((s,i)=>`<div class="help-step"><span class="step-number">${i+1}</span><p>${esc(T(s))}</p></div>`).join('')}`;
        action(T('story'),leave);
        action(t('resume'),()=>{damaged=false;closeModal();},true);
      }else if(type==='shift-ledger'){
        title=T('journal')+' · '+T('possibilities',{n:pool.length});
        body=`<h3>${esc(T('possible'))}</h3>${N.rows.map(i=>
          `<button class="location" data-locate="${i}" aria-pressed="${r.row===i}" ${r.status==='open'?'':'disabled'}>${A.item(b.ids[i])}<span>${name(b,i)}</span><strong>${letters(N.locations(pool,i))}</strong></button>`
        ).join('')}`;
        if(r.row!==null)body+='<h3>'+esc(T('explain'))+' · '+name(b,r.row)+'</h3>'+trail(b,r.scans,r.row);
        body+=history();
        action(t('resume'),closeModal,true);
      }else if(type==='shift-hint'){
        title=t('hint');
        const step=r.row===null?null:N.plan(b,r.scans,r.row);
        body='<p>'+esc(T('advice'))+'</p><h3>'+(r.row===null?esc(T('pick')):name(b,r.row)+' · '+
          (step===true?esc(T('dispatch',{b:letter(N.locations(pool,r.row)[0])})):step?letter(step[0])+' → '+esc(t(tool(step[1]))):esc(T('uncertain'))))+'</h3><p>'+esc(T('how'))+'</p>';
        action(t('resume'),closeModal,true);
      }else if(type==='shift-check'){
        const result=N.evaluate(b,r);
        title=T('proof');
        const slots=r.row===null?[]:N.locations(pool,r.row);
        if(['pick','more'].includes(result))body='<p>'+esc(T(result))+'</p>';
        else{
          body=`<h3>${name(b,r.row)} → ${letter(r.bag)}</h3><p>${esc(T('possible'))} · ${letters(slots)}</p>
          <p>${esc(T('order'))} · ${b.clues.map(([k,v])=>label(k,v)).join(' ')}</p>`;
          action(t('cancel'),closeModal);
          action(T('dispatch',{b:letter(r.bag)}),()=>{update({type:'submit'});show('shift-result');},true);
          return {title,body};
        }
        action(t('resume'),closeModal,true);
      }else{
        const ok=r.status==='sealed', done=ok&&state.history.length===5;
        title=done?T('done'):ok?T('sealed'):T('review');
        body=(ok?'':'<p class="error">'+esc(T(r.status))+'</p>')+explanation(b,r);
        if(done){
          const rs=[...state.history,r];
          body='<p>'+rs.reduce((n,x)=>n+x.scans.length,0)+' / 34 · '+esc(t('hint'))+' '+rs.filter(x=>x.help).length+' · '+esc(T('again'))+' '+rs.reduce((n,x)=>n+x.attempt,0)+'</p>'+body+history();
        }
        action(T('story'),leave);
        action(T(done?'fresh':ok?'next':'again'),()=>{
          closeModal();
          if(done){state=N.create(seed());save('night');render();}
          else update({type:ok?'next':'again'});
        },true);
      }
      return {title,body};
    }
    $('modal-content').addEventListener('click',event=>{
      const row=event.target.closest('[data-locate]');
      if(row){closeModal();update({type:'row',row:Number(row.dataset.locate)});}
    });
    $('night-board').addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button || button.disabled)return;
      if(button.id==='advice'){update({type:'help'});show('shift-hint');return;}
      if(button.id==='ledger')return show('shift-ledger');
      if(button.id==='deliver')return show(state.current.status==='open'?'shift-check':'shift-result');
      for(const key of ['row','bag','scan'])if(key in button.dataset){
        const n=Number(button.dataset[key]);
        update({type:key,[key==='scan'?'k':key]:n});
        const next=$('night-board').querySelector('[data-'+key+'="'+n+'"]');
        (next.disabled?$('ledger'):next).focus({preventScroll:true});
        if(key==='scan'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
          const el=$('night-board').querySelector('[data-bag][aria-pressed=true] svg');
          el.animate([{transform:'rotate(-6deg)'},{transform:'rotate(5deg)'},{transform:'rotate(0)'}],{duration:290});
        }
        return;
      }
    });
    return {get active(){return active;},enter,leave,paint,dialog,resume,save:persist};
  };
})(globalThis);