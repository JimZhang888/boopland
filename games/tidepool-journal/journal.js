(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const tr=(key,values)=>BooplandI18n.t('tidepool.'+key,values);
  const {calendar,flats,species,seasons,signs,jobs,limit,capacity,info}=Tidepool;
  const art=ShoreArt.render;
  const storage='boopland-tidepool-journal-v2', legacy='boopland-tidepool-journal-v1';
  const tools=['spade','net','tongs'];
  const oldIds=['razor','cockle','crab','shrimp','hermit','cuttle'];
  let temporary=false,modal='',tab=0,pending,suspended,notice='observe',fresh=[];
  function read(key) {
    let value;
    try {value=(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key);} catch {temporary=true;}
    if(value) try {return JSON.parse(value)||{};} catch {}
    return {};
  }
  const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
  const book={},seals=jobs.map(list=>list.map(()=>0));
  function merge(data) {
    const old=read(legacy);
    for (const id of Object.keys(species)) book[id]=Math.max(book[id]||0,count(data.book?.[id]),
      oldIds.includes(id)?count(old[id]):0);
    seals.forEach((row,s)=>row.forEach((v,j)=>{
      const earned=count(data.seals?.[s]?.[j]);
      if (earned<=2) row[j]=Math.max(v,earned);
    }));
  }
  const initial=read(storage);
  merge(initial);
  const start=(s=0,j=0)=>Tidepool.newTrip(false,true,Math.random,s,j);
  let trip=Tidepool.restore(initial.run)||start();
  let pinned=calendar[trip.season].includes(initial.pin)?initial.pin:null;
  const target=()=>jobs[trip.season][trip.job];
  const zone=()=>trip.flats[trip.zone];
  const selected=()=>zone().spots[trip.selected]?.[0];
  const kinds=()=>Object.values(book).filter(Boolean).length;
  const tally=(s)=>calendar[s].filter(id=>book[id]).length;
  const totalSeals=()=>seals.flat().filter(Boolean).length;
  const stars=()=>seals.flat().filter(n=>n===2).length;
  const needed=id=>!trip.practice && (target().includes(id)||id===pinned) && !trip.bucket.includes(id);
  function save() {
    const t=suspended?.trip||trip;
    if (t.practice) return;
    const run=t.result?Tidepool.snapshot(start(t.season,t.job)):Tidepool.snapshot(t);
    try {
      (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(storage,JSON.stringify({book,seals,run,pin:pinned}));
      temporary=false;
    } catch {temporary=true;}
  }
  function record() {
    const {season:s,job:j,result:r}=trip;
    fresh=[];
    if (trip.practice) return;
    merge(read(storage));
    for(const id of r.kept) {
      if (!book[id]) fresh.push(id);
      book[id]=Math.min(Number.MAX_SAFE_INTEGER,book[id]+1);
      if(id===pinned) pinned=null;
    }
    seals[s][j]=Math.max(seals[s][j],r.seal);
  }
  function el(tag,cls,value) {
    const node=document.createElement(tag);
    node.className=cls;
    if(value!==undefined) node.textContent=value;
    return node;
  }
  function label(b,text) {
    b.title=text;
    b.setAttribute('aria-label',text);
  }
  function press(b,state) { b.setAttribute('aria-pressed',String(state)); }
  function icon(name,cls='') {
    const node=el('i',cls);
    node.innerHTML=art(name);
    return node;
  }
  function button(cls,action) {
    const node=el('button',cls);
    node.type='button';
    node.onclick=action;
    return node;
  }
  const range=(s,id)=>{
    const {from,to}=info(s,id);
    return from===to?String(from):from+'–'+to;
  };
  const times=(s,id)=>tr('window',{n:range(s,id)});
  const title=(s,id)=>(info(s,id).rare?'★ ':'')+tr(id);
  const phase=id=>Tidepool.phase(trip,id);
  const awake=id=>phase(id)==='open';
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pulse(node) {
    if(!reduce()) node?.animate?.({translate:['0','-3px','3px','-2px','0']},{duration:225});
  }
  function showCatch(source) {
    if(reduce()) return;
    const tool=species[trip.bucket.at(-1)];
    const gesture=icon(tool,'gesture');
    source.append(gesture);
    const sweep=gesture.animate([
      {transform:'translate(85%,-75%) rotate(24deg)',opacity:0},
      {transform:'translate(25%,-24%) rotate(-12deg)',opacity:1,offset:.38},
      {transform:'translate(16%,-55%) rotate(7deg)',opacity:0}
    ],{duration:350});
    sweep.onfinish=()=>gesture.remove();
    const item=$('bucket-slots').children[trip.bucket.length-1].querySelector('img');
    const from=source.getBoundingClientRect(),to=item.getBoundingClientRect();
    if(!to.width||!to.height) return;
    const x=from.left+from.width/2-to.left-to.width/2;
    const y=from.top+from.height/2-to.top-to.height/2;
    const size=Math.min(from.width,92)/Math.min(to.width,to.height);
    const lift=Math.min(32,from.height*.4);
    item.animate?.([
      {transform:'translate('+x+'px,'+y+'px) scale(.55)',opacity:0},
      {transform:'translate('+x+'px,'+(y-lift)+'px) scale('+size+') rotate(-7deg)',opacity:1,offset:.22},
      {transform:'translate('+x+'px,'+(y-lift)+'px) scale('+size+')',offset:.44,easing:'ease-in-out'},
      {transform:'translate(0,0) scale(1)',opacity:1}
    ], {duration:610});
  }
  function update(message) {
    notice=message;
    if(trip.result) record();
    save();
    paint();
    if(trip.result) show('result');
  }
  function check(cost,destination,action) {
    if(!trip.practice && trip.left>=zone().walk && trip.left-cost<flats[destination].walk) {
      pending=action;
      show('risk');
    } else action();
  }
  document.querySelectorAll('[data-art]').forEach(node=>{node.innerHTML=art(node.dataset.art);});
  $('sand').innerHTML=ShoreArt.sand();
  $('surf').innerHTML=ShoreArt.surf();
  const spots=zone().spots.map((_,i)=>button('spot',()=>{
    const result=Tidepool.inspect(trip,i);
    update(result);
  }));
  $('spots').append(...spots);
  const flatButtons=flats.map((f,i)=>{
    const b=button('flat',()=>{
      if(trip.zone!==i) check(2*Math.abs(i-trip.zone),i,()=>{
        if(Tidepool.move(trip,i)) update('arrived');
      });
    });
    b.dataset.zone=f.name;
    b.append(el('i','landmark'),el('span',''),el('small',''),el('b','fare'));
    return b;
  });
  $('flats').append(...flatButtons);
  const toolButtons=tools.map(tool=>{
    const b=button('tool',()=>{
      const source=spots[trip.selected];
      const id=selected();
      const cost=!id||!awake(id)||trip.bucket.length===capacity?0:species[id]===tool?2:1;
      check(cost,trip.zone,()=>{
        const outcome=Tidepool.gather(trip,tool);
        update(outcome);
        if(trip.result) return;
        if(outcome==='caught') showCatch(source);
        else pulse(b);
      });
    });
    b.innerHTML=art(tool);
    const samples=el('div','samples');
    const signsByTool={spade:['razor','cockle'],net:['shrimp','cuttle'],tongs:['crab','hermit']};
    samples.append(...signsByTool[tool].map(sign=>icon(sign+'Sign')));
    b.append(el('span',''),samples);
    return b;
  });
  $('tools').append(...toolButtons);
  $('wait').onclick=()=>check(2,trip.zone,()=>{
    if(Tidepool.wait(trip)) update(selected()?'sign':'arrived');
  });
  let releasing=null;
  $('release').onclick=()=>{releasing=null;show('release')};
  $('return').onclick=()=>{
    if(trip.practice && trip.tutorialStep<2) {pulse(spots[0]);return;}
    if(!trip.result) {Tidepool.back(trip);update('home');}
  };
  function notes() {
    const id=selected(),last=trip.bucket.at(-1),s=trip.season;
    if(trip.practice) {
      const step=['teachSpot','teachDig','teachHome'][trip.tutorialStep];
      return [tr(notice==='wrong'?'wrong':step),tr(step+'Help'),['razorSign','spade','bucket'][trip.tutorialStep]];
    }
    if(trip.result) return [tr(trip.result.type),tr('guideCount',{n:kinds()}),'bucket'];
    if(trip.left<zone().walk) return [tr('warning'),tr('hurryHelp',{n:zone().walk}),'wave'];
    if(notice==='caught') return [tr('caught',{name:title(s,last)}),
      tr(trip.bucket.length===capacity?'fullHelp':trip.left<zone().walk+2?'hurryHelp':'catchHelp',{n:zone().walk}),last];
    if(trip.bucket.length>=capacity) return [tr('full'),tr('fullHelp'),'bucket'];
    if(notice==='empty') return [tr('empty'),tr('emptyHelp'),'used'];
    if(id) {
      if(notice==='wrong'&&awake(id)) return [tr('wrong'),tr('wrongHelp',{name:tr(species[id])}),signs[id]];
      return [title(s,id)+' · '+tr(phase(id)),tr(signs[id])+' · '+times(s,id),id];
    }
    if(trip.left<zone().walk+2) return [tr('hurry'),tr('hurryHelp',{n:zone().walk}),'flag'];
    if(notice==='arrived') return [tr('arrived',{name:tr(zone().name)}),tr('placeHelp',{n:zone().walk}),trip.zone?'pin':'lighthouse'];
    return [tr('observe'),tr(notice==='choose'?'chooseHelp':'observeHelp'),'cockle'];
  }
  function terrain(i) {
    const halo=el('i','habitat');
    halo.innerHTML=ShoreArt.terrain(trip.zone,i);
    return halo;
  }
  function paintMap() {
    const s=trip.season;
    $('map').dataset.zone=zone().name;
    $('map').dataset.season=seasons[s];
    $('map').setAttribute('aria-label',tr('map')+' · '+tr(zone().name));
    $('surf').style.top=(54-(limit-trip.left)*3.55-trip.zone*7)+'%';
    zone().spots.forEach(([id,x,y],i)=>{
      const b=spots[i],used=trip.holes[trip.zone].includes(i);
      const active=trip.selected===i,locked=!awake(id);
      const rare=!trip.practice && info(s,id).rare;
      const guided=trip.practice && i===0 && !used;
      b.style.left=x+'%'; b.style.top=y+'%';
      b.disabled=trip.practice && i!==0;
      b.className='spot'+(used?' used':'')+(guided?' guided':'')+(locked?' locked':'');
      press(b,active);
      const hint=tr('spot',{n:i+1,sign:tr(used?'empty':signs[id])});
      label(b,used?hint:[hint,title(s,id),tr(phase(id)),times(s,id)].join(' · '));
      const key=[id,active,used,needed(id),phase(id),rare,s,pinned===id,trip.practice].join('/');
      if(b.dataset.state===key) return;
      b.dataset.state=key;
      b.innerHTML=art(used?'used':signs[id]);
      if(!used) b.prepend(terrain(i));
      if(used) return;
      b.append(el('span','tag',i+1));
      if(needed(id)) b.append(icon(pinned===id?'pin':'flag','wanted'));
      if(active) b.append(icon(id,'peek'));
      if(!trip.practice) {
        const time=el('small','window',(rare?'★ ':'')+(phase(id)==='late'?'× ':locked?'◷ ':'')+range(s,id));
        if(rare) time.classList.add('rare');
        b.append(time);
      }
    });
    flatButtons.forEach((b,i)=>{
      const f=flats[i],cost=Math.abs(i-trip.zone)*2;
      const goal=trip.flats[i].spots.some(([id])=>needed(id));
      b.children[1].textContent=tr(f.name);
      b.children[2].textContent=tr(f.depth);
      b.lastChild.textContent=(goal?'⚑ ':'')+(cost?'−'+cost:'✓');
      b.lastChild.classList.toggle('goal',goal);
      b.disabled=trip.practice && i!==trip.zone;
      press(b,i===trip.zone);
      label(b,tr(f.name)+' · '+tr(f.depth)+' · '+tr('cross',{n:cost})+' · '+tr('home',{n:f.walk}));
    });
  }
  function paint() {
    const s=trip.season,practice=trip.practice,left=trip.left;
    const level=practice?'practice':left<=6?'high':left<=12?'rising':'low';
    $('season').replaceChildren(icon(seasons[s]),el('span','',tr(seasons[s])+' ▾'));
    label($('season'),tr('season')+' · '+tr(seasons[s]));
    const requests=$('requests');
    requests.replaceChildren(el('span','',practice?tr('learn'):tr('jobs')+' '+(trip.job+1)));
    if(!practice) {
      for(const id of target()) requests.append(icon(id,'mini'+(trip.bucket.includes(id)?' done':'')));
      requests.append(el('b','chevron','›'));
      label(requests,tr('route'+trip.job)+' · '+target().map(id=>tr(id)).join(' · '));
    } else requests.removeAttribute('aria-label');
    $('wait').replaceChildren(icon('clock'),el('span','',tr('wait')+' −2'));
    for(const b of [$('season'),requests,$('wait')]) b.disabled=practice;
    $('tide-name').textContent=tr(level);
    $('tide-fill').style.width=(practice?0:((limit-left+1)/(limit+1))*100)+'%';
    $('remaining').textContent=practice?tr('unlimited'):tr('remaining',{n:left});
    document.querySelector('.meters').classList.toggle('danger',!practice && left<=zone().walk+2);
    $('walk-time').textContent=tr('time',{n:zone().walk});
    $('return').title=tr('home',{n:zone().walk});
    $('bank').textContent=temporary?tr('temporary'):'';
    $('teach-name').textContent=tr(practice?'leave':'learn');
    label($('teach'),$('teach-name').textContent);
    press($('teach'),practice);
    $('book-count').textContent=kinds()+'/50';
    label($('journal'),tr('journal')+' · '+tr('guideCount',{n:kinds()}));
    paintMap();
    toolButtons.forEach((b,i)=>{
      const tool=tools[i];
      b.children[1].textContent=tr(tool);
      b.classList.toggle('guided',(practice && trip.tutorialStep===1 && i===0) ||
        (!!selected() && awake(selected()) && species[selected()]===tool && (notice==='wrong'||!kinds()&&!trip.bucket.length)));
      label(b,tr(tool)+' · '+tr('time',{n:2}));
    });
    $('return').classList.toggle('guided',practice?trip.tutorialStep===2:trip.bucket.length>=capacity||left<=zone().walk+1);
    document.querySelector('.tools-box h2').dataset.cost=practice?'':' −2';
    const releasable=!practice&&!trip.result&&trip.bucket.length>0;
    $('release').hidden=!releasable;
    label($('release'),tr('bucket')+' · '+tr('release'));
    document.querySelector('.bucket-box h2').textContent=releasable?tr('release')+' ↗':tr('bucket');
    $('bucket-count').textContent=trip.bucket.length+' / '+capacity;
    $('bucket-slots').replaceChildren(...Array.from({length:capacity},(_,i)=>{
      const id=trip.bucket[i],slot=el('div',id?'slot filled':'slot');
      if(id) {slot.innerHTML=art(id);slot.setAttribute('role','img');label(slot,tr(id));}
      else slot.setAttribute('aria-hidden','true');
      return slot;
    }));
    const [heading,detail,graphic]=notes();
    $('note-icon').parentElement.dataset.state=notice;
    $('note-title').textContent=heading;
    $('note-detail').textContent=detail;
    $('note-icon').innerHTML=art(graphic);
    if(modal) drawSheet();
  }

  function dismiss() {
    modal='';
    $('sheet').close();
  }
  function launch(s,j,id=null) {
    dismiss();
    trip=start(s,j);
    pinned=id;
    update('observe');
  }
  function switchTrip(s,j,id=null) {
    pending=()=>launch(s,j,id);
    if(trip.left<limit && !trip.result) show('restart');
    else pending();
  }
  function chooseJob(s,j) {
    if(s!==trip.season) return switchTrip(s,j);
    trip.job=j;
    dismiss();
    update(selected()?'sign':'observe');
  }
  function tabs(body) {
    const bar=el('div','tabs');
    seasons.forEach((name,s)=>{
      const b=button('tab',()=>{tab=s;drawSheet();$('sheet-body').scrollTop=0;});
      b.append(icon(name),el('span','',tr(name)),el('small','',modal==='guide'?tally(s)+'/15':seals[s].filter(Boolean).length+'/6'));
      press(b,s===tab);
      bar.append(b);
    });
    body.append(bar);
  }
  function guide(body) {
    tabs(body);
    body.append(el('p','sheet-copy',tr('guideHelp')+' '+tr('timeHelp')));
    if(kinds()===50) body.append(el('strong','award',tr('allFound')));
    for(const [z,f] of flats.entries()) {
      body.append(el('h3','subhead',tr(f.name)+' · '+tr('home',{n:f.walk})));
      const list=el('div','guide-list');
      for(const id of calendar[tab].slice(z*5,z*5+5)) {
        const mark=pinned===id&&trip.season===tab;
        const b=button('specimen'+(book[id]?' collected':''),()=>{
          if(tab!==trip.season) return switchTrip(tab,0,id);
          pinned=mark?null:id;
          dismiss();
          update('observe');
        });
        b.disabled=trip.practice;
        b.dataset.id=id;
        b.innerHTML=art(id);
        b.append(el('b','',title(tab,id)),el('small','record',book[id]?tr('recorded',{n:book[id]}):tr('unrecorded')));
        if(book[id]) b.append(el('small','field-note',tr(id+'Look')));
        for(const key of [signs[id],species[id],'clock']) {
          const row=el('small','sample');
          row.append(icon(key),el('span','',key==='clock'?times(tab,id):tr(key)));
          b.append(row);
        }
        if(!trip.practice) b.append(el('small','pin',tr(mark?'unpin':'pin')));
        if(mark || (tab===trip.season && selected()===id)) b.classList.add('marked');
        list.append(b);
      }
      body.append(list);
    }
    body.append(el('p','result-line',tr('rules')));
  }
  function stamp(s) {
    const lit=tally(s)===15;
    const gold=lit && seals[s].every(v=>v===2);
    const plate=el('div','plate season'+s+(lit?' lit':'')+(gold?' gilded':''));
    plate.append(icon(calendar[s][9]),icon(calendar[s][14]),icon(calendar[s][4]),icon(seasons[s]));
    if(lit) plate.append(el('b','',gold?'★':'✓'));
    return plate;
  }
  function album(body) {
    body.append(el('p','sheet-copy',tr('stampHelp')));
    const list=el('div','album');
    seasons.forEach((season,s)=>{
      const b=button('season-card',()=>{
        if(s===trip.season) return dismiss();
        const next=seals[s].indexOf(0);
        switchTrip(s,Math.max(next,0));
      });
      press(b,s===trip.season);
      b.append(stamp(s),el('b','',tr(season)),el('small','',tr('journal')+' '+tally(s)+'/15'),
        el('small','',tr('jobs')+' '+seals[s].filter(Boolean).length+'/6 · ★ '+seals[s].filter(v=>v===2).length));
      list.append(b);
    });
    body.append(list);
  }
  function directory(body) {
    tabs(body);
    body.append(el('p','sheet-copy',tr('delivery')));
    const list=el('div','directory');
    jobs[tab].forEach((ids,j)=>{
      const b=button('job',()=>chooseJob(tab,j));
      press(b,tab===trip.season && j===trip.job);
      const seal=seals[tab][j];
      const heading=el('div','job-title');
      heading.append(el('b','',(j+1)+' · '+tr('route'+j)),el('small','stamp grade'+seal,
        seal===2?'★ '+tr('gold'):seal?'✓ '+tr('seal'):'›'));
      b.append(heading);
      for(const id of ids) {
        const {zone:z}=info(tab,id);
        const item=el('div','find');
        item.append(icon(id),el('span','',(trip.season===tab && trip.bucket.includes(id)?'✓ ':'')+title(tab,id)),
          el('small','',tr(flats[z].name)),el('b','',range(tab,id)));
        b.append(item);
      }
      list.append(b);
    });
    body.append(list,el('p','sheet-copy',tr('timeHelp')));
  }
  function roster(ids) {return ids.map(id=>tr(id)).join(' · ')||tr('none');}
  function summary(body) {
    const r=trip.result;
    const pictures=el('div','result-art');
    pictures.append(icon(r.type==='rescued'?'wave':'bucket'),...trip.bucket.map(id=>icon(id)));
    body.append(pictures,el('p','sheet-copy',tr(r.type+'Copy',{n:trip.bucket.length})));
    const line=(key,ids)=>body.append(el('p','result-line',tr(key)+' · '+roster(ids)));
    if(r.kept.length) line('kept',r.kept);
    if(r.lost.length) line('released',r.lost);
    if(fresh.length) line('fresh',fresh);
    if(!trip.practice) {
      if(r.seal) body.append(el('strong','award grade'+r.seal,(r.seal===2?'★ '+tr('gold')+' · ':'✓ ')+tr('seal')+' · '+tr('route'+trip.job)));
      else line('missing',target().filter(id=>!r.kept.includes(id)));
      body.append(el('p','result-line',(kinds()===50?tr('allFound'):tr('guideCount',{n:kinds()}))+
        ' · '+tr('jobs')+' '+totalSeals()+'/24 · ★ '+stars()));
    }
    if(r.seal && !trip.practice && tally(trip.season)===15 && (fresh.length || trip.job===5)) {
      const award=el('div','medal');
      award.append(stamp(trip.season),el('b','',tr('album')+' · '+tr(seasons[trip.season])));
      body.append(award);
    }
    if(temporary) body.append(el('p','result-line',tr('temporary')));
  }
  function drawSheet() {
    const body=$('sheet-body');
    const main=$('sheet-action'),secondary=$('secondary');
    body.replaceChildren();
    secondary.hidden=true;
    main.textContent=tr('backToMap');
    main.onclick=finish;
    function other(key,action) {
      secondary.hidden=false;
      secondary.textContent=tr(key);
      secondary.onclick=action;
    }
    let heading=modal;
    if(modal==='season') {
      heading=tr('album');
      album(body);
    } else if(modal==='guide') {
      heading=tr('journal')+' · '+kinds()+'/50';
      guide(body);
    } else if(modal==='jobs') {
      heading=tr('jobs')+' · '+totalSeals()+'/24 · ★ '+stars();
      directory(body);
    } else if(modal==='release') {
      heading=tr('release')+' · '+tr('time',{n:1});
      body.append(el('p','sheet-copy',tr('freeTip')));
      for(const id of trip.bucket){
        const row=button('free-choice',()=>{
          releasing=id;
          drawSheet();
          $('secondary').focus({preventScroll:true});
        });
        row.append(icon(id),el('b','',title(trip.season,id)));
        if(target().includes(id))row.append(el('small','',tr('jobs')+' '+(trip.job+1)));
        press(row,releasing===id);
        body.append(row);
      }
      if(releasing)other('release',()=>{
        dismiss();
        check(1,trip.zone,()=>{
          if(Tidepool.release(trip,releasing))update(selected()?'sign':'observe');
        });
      });
    } else if(modal==='pause') {
      heading=tr('pause');
      const row=el('div','key');
      for(const [i,tool] of tools.entries()) {
        const cell=el('div','');
        cell.innerHTML=toolButtons[i].innerHTML;
        row.append(cell);
      }
      body.append(row,...['rules','timeHelp','delivery'].map(k=>el('p','result-line',tr(k))));
      if(!trip.practice) other('retry',()=>switchTrip(trip.season,trip.job,pinned));
      main.textContent=tr('resume');
    } else if(['restart','risk'].includes(modal)) {
      heading=tr(modal==='risk'?'warning':'retry');
      body.append(el('p','sheet-copy',tr(modal)));
      other('continue',()=>{dismiss();pending();});
    } else {
      heading=tr(trip.result.type);
      summary(body);
      main.textContent=tr(trip.practice?'resume':trip.result.seal?'next':'retry');
      if(!trip.practice && trip.result.seal) other('retry',()=>launch(trip.season,trip.job,pinned));
    }
    $('sheet-heading').textContent=heading;
  }
  function show(kind) {
    modal=kind;
    tab=trip.season;
    drawSheet();
    if(!$('sheet').open) $('sheet').showModal();
    $('sheet-body').scrollTop=0;
    if(kind==='guide' && selected()) $('sheet-body').querySelector('[data-id="'+selected()+'"]')?.scrollIntoView({block:'nearest'});
    if(kind==='jobs' && trip.job>0) $('sheet-body').querySelector('.job[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
  }
  function resumeTrip() {
    trip=suspended.trip;
    notice=suspended.notice;
    suspended=null;
    paint();
  }
  function finish() {
    const kind=modal;
    dismiss();
    if(kind!=='result') return;
    if(suspended) return resumeTrip();
    const s=trip.season,j=trip.job;
    if(!trip.result.seal) return launch(s,j,pinned);
    const nextJob=(s*6+j+1)%24;
    const nextSeason=Math.floor(nextJob/6);
    launch(nextSeason,nextJob%6,nextSeason===s?pinned:null);
  }
  $('close').onclick=finish;
  $('sheet').oncancel=e=>{e.preventDefault();finish();};
  $('journal').onclick=()=>show('guide');
  $('season').onclick=()=>show('season');
  $('requests').onclick=()=>show('jobs');
  $('pause').onclick=()=>show('pause');
  $('teach').onclick=()=>{
    if(suspended) return resumeTrip();
    suspended={trip,notice};
    trip=Tidepool.newTrip(true);
    notice='teachSpot';
    paint();
  };
  window.addEventListener('boopland:languagechange',paint);
  window.addEventListener('storage',e=>{
    if(e.key===storage || e.key===legacy) {merge(read(storage));paint();}
  });
  document.addEventListener('visibilitychange',()=>{
    document.body.classList.toggle('inactive',document.hidden);
    if(document.hidden && !modal && (trip.left<limit||trip.practice)) show('pause');
  });
  document.addEventListener('keydown',e=>{
    if(!modal && e.key==='Escape'&&!e.altKey&&!e.ctrlKey&&!e.metaKey) {e.preventDefault();show('pause');}
  });
  save();
  paint();
})();
