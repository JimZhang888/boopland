(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {begin,advance,forecast,trace,distance,clamp,step,cursor,editable,windows,pack,unpack,
    railLength,railAt,distanceAt}=window.GatherEngine;
  const story=48, dailyCount=5, ringsStart=window.GatherLevels.length;
  const levels=window.GatherLevels.concat(window.GatherRings);
  const selectable=n=>Number.isInteger(n)&&n>=0&&(n<story||n>=ringsStart&&n<levels.length);
  const board=$('board'), book=$('book'), list=$('list'), seek=$('seek');
  const view=window.GatherView(board,$('meter'));
  const feed=window.BooplandFeed, storeKey='boopland:sword-gather:v1';
  const t=(key,values)=>window.BooplandI18n.t('sword-gather.'+key,values);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let storage, seen, stored=true;
  try {storage=feed?.storage??window.BooplandStorage??localStorage;} catch {stored=false;}
  const score=d=>Number.isInteger(d)&&d>0&&d<=1e10;
  function calendarDay(n) {
    if(!Number.isInteger(n)||n<10000101||n>99991231)return false;
    const y=Math.floor(n/10000),m=Math.floor(n/100)%100-1,d=n%100;
    const date=new Date(Date.UTC(y,m,d));
    return date.getUTCFullYear()===y&&date.getUTCMonth()===m&&date.getUTCDate()===d;
  }
  function read() {
    let raw,memory;
    try {
      raw=storage?.getItem(storeKey);
      if(!raw || raw===seen)return;
      seen=raw;
      memory=JSON.parse(raw);
    } catch {stored=false;return;}
    if(!memory || typeof memory!=='object')return;
    const records={};
    for(let i=0;i<levels.length;i++) {
      const entry=memory.records?.[i];
      if(!score(entry?.d))continue;
      records[i]=entry.path&&unpack(levels[i],entry)?entry:{d:entry.d};
    }
    const daily=memory.daily;
    if(calendarDay(daily?.date) && Array.isArray(daily.best)) {
      daily.best=daily.best.slice(0,dailyCount).map(d=>score(d)?d:null);
    } else delete memory.daily;
    return {...memory,records};
  }
  const memory=read()||{}, progress=memory.records||{};
  let index=feed?.pick(story) ?? (selectable(memory.index)?memory.index:0);
  let plan=memory.plan===true, audible=memory.sound!==false;
  function localDay() {
    const today=new Date();
    return (today.getFullYear()*100+today.getMonth()+1)*100+today.getDate();
  }
  // A local calendar day shares one order of five independently solved trials.
  function dailyLevels(seed) {
    const order=[];
    for(let i=0;i<dailyCount;i++) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      order.push(story+i*6+(seed>>>16)%(i===dailyCount-1?8:6));
    }
    return order;
  }
  let date=localDay(), daily=dailyLevels(date), activeDate=date;
  let history=memory.daily?.date===date ? memory.daily : {date,best:[]};
  let day=-1, id, level;
  let v, past=null, playback=null, pointer=null, panel='', offset=[0,0], pressed=null;
  let now=0, lastFrame=0, lastPaint=-100, raf=0, dirty=true;
  let audio=null, noise=null;
  const keys=new Set(), brief=new Set();
  const grade=(d,par)=>d<=par?3:d<=par*1.5?2:1;
  const tapMode=()=>plan||!!v.repaired;
  const compareKey=foil=>id===8?(foil?'shortcut':'farther'):(foil?'headOn':'detour');
  const measure=d=>Math.ceil(d-1e-6);
  const dailyDone=()=>daily.every((_,i)=>history.best[i]>0);
  const storyDone=()=>Array.from({length:story},(_,i)=>progress[i]?.d>0).every(Boolean);
  const best=()=>progress[id];
  // A change of sound, input mode or map should only update that choice.
  // Other open tabs may hold better routes or a newer daily result.
  let latest={index,plan,sound:audible}, newerDay=memory.daily?.date>date?memory.daily:null;
  function syncCalendar() {
    const today=localDay();
    if(date===today)return;
    if(date>today && !newerDay)newerDay=history;
    date=today;
    daily=dailyLevels(date);
    history=newerDay?.date===date?newerDay:{date,best:[]};
    if(newerDay?.date<=date)newerDay=null;
  }
  function merge() {
    syncCalendar();
    const other=read();
    if(!other)return;
    for(const [i,entry] of Object.entries(other.records)) {
      const prev=progress[i];
      if(!prev || entry.d<prev.d || (entry.d===prev.d&&!prev.path&&entry.path))progress[i]=entry;
    }
    if(other.daily?.date===date) {
      other.daily.best.forEach((d,i)=>{
        if(d>0 && (!history.best[i] || d<history.best[i]))history.best[i]=d;
      });
    } else if(other.daily?.date>date)newerDay=other.daily;
    if(selectable(other.index))latest.index=other.index;
    if(typeof other.plan==='boolean')latest.plan=other.plan;
    if(typeof other.sound==='boolean')latest.sound=other.sound;
  }
  function save(field) {
    merge();
    if(field)latest[field]=field==='index'?index:field==='plan'?plan:audible;
    const write=records=>{
      const raw=JSON.stringify({records,...latest,daily:newerDay||history});
      if(raw!==seen)storage.setItem(storeKey,raw);
      seen=raw;
    };
    try {
      write(progress);
      stored=true;
    } catch (e) {
      stored=false;
      if(e.name!=='QuotaExceededError') return;
      // Retry with fewer visual samples. Every stored throw must still resolve
      // to precisely the original distance and last four blades.
      const lean={...progress};
      for(const k of Object.keys(lean)) {
        if(lean[k].path?.length>80) {
          const s=unpack(levels[k],lean[k]);
          if(s)lean[k]=pack(s,80);
        }
      }
      try {write(lean);stored=true;} catch { /* Retain the last successful save. */ }
    }
  }
  function saveRun() {
    merge();
    const d=measure(v.s.d), prev=best();
    v.newRecord=!prev || d<prev.d;
    if(v.newRecord || (d===prev.d&&!prev.path)) progress[id]=pack(v.s);
    // A throw begun before midnight still earns a route for that exact
    // puzzle, without claiming today's trial in the same slot.
    if(day>=0 && activeDate===date)history.best[day]=Math.min(history.best[day]||Infinity,d);
    save();
  }
  function startSound() {
    if(!audible || !window.AudioContext) return;
    try {
      if(!audio) {
        audio=new AudioContext();
        noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.5),audio.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
      }
      if(audio.state==='suspended') audio.resume().catch(()=>{});
    } catch { audio=null; }
  }
  // Short filtered rustles and wood taps. No loop or music stream.
  function fx(kind) {
    if(!audible || !audio || !noise || document.hidden || audio.state!=='running') return;
    const [start,end,life,gain,q]=({
      place:[2400,1600,.065,.068,2.2], gust:[390,4900,.245,.19,.9],
      wood:[1190,285,.11,.35,3.8], shatter:[3300,520,.26,.19,1.6],
      bump:[480,150,.18,.31,2.5], ready:[2950,5400,.13,.062,2.9]
    })[kind];
    const src=audio.createBufferSource(), filter=audio.createBiquadFilter(), gainNode=audio.createGain(), time=audio.currentTime;
    src.buffer=noise;filter.type='bandpass';filter.Q.value=q;
    filter.frequency.setValueAtTime(start,time);
    filter.frequency.exponentialRampToValueAtTime(end,time+life);
    gainNode.gain.setValueAtTime(.0001,time);
    gainNode.gain.exponentialRampToValueAtTime(gain,time+life*.1);
    gainNode.gain.exponentialRampToValueAtTime(.0001,time+life);
    src.connect(filter).connect(gainNode).connect(audio.destination);
    src.start(time);src.stop(time+life+.01);
  }
  function puff(p,color='#5b9588',count=9,life=410) {
    if(!reduced.matches) v.bursts.push({p,color,count,life,start:now});
  }
  function makeView(guide=false) {
    const s=begin(level);
    return {s,f:forecast(s),time:now,phase:'idle',last:-999,face:s.hero[0]>240?-1:1,
      guide,ask:0,bursts:[],shake:[],returning:0,preview:false,swapTime:-5000};
  }
  // Preview from the last confirmed bend, never from the previous
  // pointermove. Sliding a finger is one edit regardless of sample rate.
  let tentative=null;
  function previewBend(p,touch) {
    const base=tentative;
    const s=base.edit?editable(base.edit,base.s.d):
      {...base.s,path:base.s.path.slice(),swords:base.s.swords.slice()};
    if(inside(p))advance(s,p);
    v={...base,phase:'draw',keyboard:false,touch,ask:0,s,f:forecast(s),
      pending:inside(p),origin:base.s.hero,face:p[0]<base.s.hero[0]?-1:1};
    invalidate();
  }
  function inside([x,y]) {
    return x>=0 && y>=0 && x<=480 && y<=432;
  }
  function confirmBend(e) {
    const p=position(e);
    cancelPointer();
    if(inside(p)) {
      v.phase='draw';v.keyboard=false;
      walk(p,'tap');
      if(v.s.d<1)redraw();
    }
    invalidate();sync();
  }
  function cancelPointer() {
    if(tentative){v=tentative;tentative=null;}
    const id=pointer;pointer=null;pressed=null;
    if(v)v.touch=false;
    if(id!==null && board.hasPointerCapture(id)) board.releasePointerCapture(id);
    keys.clear();brief.clear();
  }
  function redraw(guide=v?.guide) {
    cancelPointer();
    playback=past=null;
    v=makeView(guide);
    invalidate();sync();
  }
  function interruptDrag() {
    if(pointer===null) return;
    if(tentative){cancelPointer();invalidate();sync();return;}
    cancelPointer();
    if(v.s.d<4) {redraw();return;}
    // A rotation, touch cancellation or app switch must not fire the blades.
    // Leave the route editable without changing the saved control preference.
    v.repaired=true;v.keyboard=false;
    invalidate();sync();
  }
  function pickLevel(num=index,trial=-1) {
    merge();
    index=num; day=trial;activeDate=date;
    id=day>=0?daily[day]:index;
    level=levels[id];
    redraw((id===0||id===8||id===ringsStart) && !best());
    save(day<0?'index':null);
  }
  function next() {
    if(day>=0) {
      if(day===dailyCount-1||activeDate!==localDay()) openPanel('daily');
      else pickLevel(index,day+1);
    } else if(index===story-1||index===levels.length-1) openPanel('levels');
    else pickLevel(index+1);
  }
  function walk(p,source) {
    if(v.s.crash>=0) return;
    if(v.edit) {
      v.s=editable(v.edit,v.s.d);
      v.branch=v.s.d;
      v.edit=null;
    }
    const s=v.s, prev=s.hero, oldest=s.swords[0], count=s.count, ready=!v.f.reason;
    advance(s,p);
    const dx=s.hero[0]-prev[0];
    if(Math.abs(dx)>1.1) v.face=dx<0?-1:1;
    if(distance(prev,s.hero)>.15) v.last=now;
    if(s.count!==count) {
      if(s.count>4) {
        puff(oldest,'#be8541',6,425);
        v.swapTime=now;
      }
      puff(s.swords.at(-1),'#5b9a86',7,305);
      fx('place');
    }
    v.f=forecast(s);
    if(!v.f.reason) v.lastReady=s.d;
    if(!ready && !v.f.reason && source!=='demo') fx('ready');
    v.ask=0;
    invalidate();
    if(s.crash>=0) {
      cancelPointer();
      if(source!=='demo') finish();
    }
  }
  function release() {
    cancelPointer();
    if(v.phase!=='draw' || v.s.crash>=0) return;
    if(v.s.d<4) {redraw();return;}
    if(v.edit) {v.s=editable(v.edit,v.s.d);v.edit=v.original=null;}
    const from=v.s.swords[0];
    v.face=from[0]<v.s.hero[0]?-1:1;
    v.phase='fly';v.since=now;v.returning=0;v.freeze=0;
    v.contacts=v.f.hits.map(()=>0);
    v.scorched=new Set();
    fx('gust');invalidate();sync();
  }
  function fly(dt) {
    if(v.freeze>0) {
      const hold=Math.min(dt,v.freeze);
      v.since+=hold;v.freeze-=hold;
    }
    const duration=reduced.matches?300:(v.preview?990:675);
    const fraction=clamp((now-v.since)/duration);
    const q=1-(1-fraction)**1.65;
    v.returning=q;
    v.f.hits.forEach((row,i)=>{
      const n=row.filter(h=>h.t<=q).length;
      if(n>v.contacts[i]) {
        const cracked=n>=(level.posts[i][2]||1);
        v.shake[i]=now;v.contacts[i]=n;
        if(!reduced.matches && cracked) v.freeze=v.f.pierce>1?54:32;
        puff(v.f.posts[i],cracked?'#be7739':'#448a80',cracked?15:8,470);
        fx('wood');
      }
    });
    v.f.burns.forEach((row,i)=>{
      if(!v.scorched.has(i) && row.some(h=>h.t<=q)) {
        puff(level.lamps[i],'#bd4c2e',16,580);
        v.scorched.add(i);fx('shatter');
      }
    });
    if(fraction>=1) finish();
  }
  function finish() {
    v.phase='end';v.since=now;
    if(v.s.crash>=0) { fx('bump');puff(v.s.hero,'#b9482e',12); }
    if(!v.f.reason) {
      if(!v.preview) saveRun();
      puff(v.s.hero,'#d19739',20,740);fx('ready');
    } else if(!v.preview) {
      v.original=v.s;
      v.spans=windows(v.s);
      if(v.lastReady && !v.spans.some(([a,b])=>v.lastReady>=a-1&&v.lastReady<=b+1)) {
        v.spans.push([v.lastReady,v.lastReady]);v.spans.sort((a,b)=>a[0]-b[0]);
      }
    }
    invalidate();sync();
  }
  function watch(type) {
    const source=v.preview?past:v;
    const s=type==='best'?unpack(level,best()):type==='replay'?source?.s:
      trace(level,type==='foil'?level.foil:level.route);
    if(!s || s.path.length<2)return;
    cancelPointer();
    if(!v.preview) past=v;
    v=makeView();v.preview=type;v.speed=1;
    playback={record:s,total:s.d,begin:now,crash:s.crash,duration:clamp(s.d*3.6,1100,5300)};
    v.spans=windows(s);
    v.phase='movie';
    invalidate();sync();
  }
  function movie() {
    const {record,total,begin,duration,crash}=playback;
    const d=distanceAt(clamp((now-begin)/duration)*railLength(total),total);
    const prev=v.s, next=cursor(record,d);
    if(next.count!==prev.count) {
      puff(next.swords.at(-1),'#5c947a',6,300);
      if(next.count>4) {puff(prev.swords[0],'#c58c42',6,380);v.swapTime=now;}
      fx('place');
    }
    if(Math.abs(next.hero[0]-prev.hero[0])>.2) v.face=next.hero[0]<prev.hero[0]?-1:1;
    if(next.d>prev.d) v.last=now;
    v.s=next;v.f=forecast(next);
    if(now-begin>=duration+460) {
      if(crash>=0) {v.s.crash=crash;v.f=forecast(v.s);finish();}
      else {v.phase='draw';release();}
    }
  }
  function restore() {
    if(!past) {redraw();return;}
    cancelPointer();v=past;
    v.time=now;v.bursts=[];past=playback=null;
    invalidate();sync();
  }
  function undo() {
    if(v.preview) {redraw(past.guide);return;}
    if((tapMode() || v.keyboard) && v.phase==='draw' && v.s.path.length>1) {
      const s=v.s;
      if(v.edit) {
        if(s.d<1)redraw();else repair(Math.max(0,s.d-24));
        return;
      }
      const d=v.keyboard?Math.max(0,s.d-24):s.path.at(-2)[2];
      if(v.original && d<=v.branch+.001) {repair(d);return;}
      v.s=editable(s,d);
      v.f=forecast(v.s);v.bursts=[];
      v.lastReady=null;
      if(v.s.d<1) redraw();
      else {invalidate();sync();}
    } else redraw();
  }
  function repair(at) {
    const {original,spans}=v;
    if(!original)return;
    const safe=Math.max(0,original.d-(original.crash>=0?1:0));
    if(at===undefined) {
      const range=spans.at(-1);
      // A near miss can be rewound to the last real opening. Otherwise keep
      // the player's placements intact, apart from backing out of a crash.
      at=range && safe-range[1]<=(v.f.reason==='lit'?24:110)
        ? (range[0]+range[1])/2 : original.crash>=0?Math.max(0,safe-32):safe;
    }
    if(!v.edit) {
      const old=v;
      v=makeView(old.guide);
      v.repaired=true;v.original=original;v.spans=spans;v.edit=original;v.phase='draw';
    }
    v.s=cursor(original,Math.min(at,safe));
    v.f=forecast(v.s);
    v.face=v.s.hero[0]>240?-1:1;
    invalidate();sync();
  }
  let rulerFor=null;
  function syncRail() {
    const record=v.preview?playback.record:v.edit||(v.phase==='end'&&v.f.reason?v.original:null);
    if(!record) {
      if(!$('review').hidden) $('review').hidden=true;
      rulerFor=null;return;
    }
    if(rulerFor!==record) {
      rulerFor=record;
      $('review').hidden=false;
      const full=Math.max(1,record.d);
      const length=railLength(full), xAt=d=>railAt(d,full)*$('ruler').width/length;
      seek.max=String(measure(length));
      const ruler=$('ruler').getContext('2d');
      const w=ruler.canvas.width;
      ruler.clearRect(0,0,w,44);
      ruler.fillStyle='#dfd5be';ruler.fillRect(0,15,w,14);
      const stride=Math.max(1,Math.ceil(full/(step*20)));
      const marks=new Set();
      for(let d=step*stride;d<full;d+=step*stride)marks.add(d);
      for(let d=step*Math.floor(full/step);d>0&&d>full-step*5;d-=step)marks.add(d);
      for(const d of marks) {
        const x=xAt(d);
        ruler.fillStyle='#b87c33';ruler.fillRect(x-3,7,6,30);
      }
      if(full>length) {
        ruler.fillStyle='#fff9e8';ruler.fillRect(w/2-10,5,20,34);
        ruler.fillStyle='#97896c';ruler.fillRect(w/2-8,8,5,28);ruler.fillRect(w/2+3,8,5,28);
      }
      for(const [a,b] of v.spans) {
        const center=xAt((a+b)*.5);
        const size=Math.max(12,xAt(b)-xAt(a));
        ruler.fillStyle='#37816d';ruler.fillRect(center-size/2,11,size,22);
      }
    }
    const pos=measure(v.s.d);
    const tick=measure(railAt(v.s.d,record.d));
    if(Number(seek.value)!==tick)seek.value=String(tick);
    if($('step').textContent!==String(pos))$('step').textContent=pos;
    const hint=t(v.preview?'seek':v.spans.length?'rewind':'redrawFrom');
    if($('reviewTip').textContent!==hint)$('reviewTip').textContent=hint;
    const label=pos+' / '+measure(record.d);
    if(seek.getAttribute('aria-valuetext')!==label)seek.setAttribute('aria-valuetext',label);
  }
  let scrubbing=false;
  seek.addEventListener('pointerdown',()=>{scrubbing=true;});
  for(const ev of ['pointerup','pointercancel','lostpointercapture','blur'])
    seek.addEventListener(ev,()=>{scrubbing=false;});
  function scrubTo(pos) {
    // At phone width a real opening may be only two pixels wide. A drag
    // near its tick selects the verified opening. Arrow keys stay step-exact.
    if(scrubbing && !v.preview && v.spans?.length) {
      const range=v.spans.find(([a,b])=>pos>=a&&pos<=b);
      if(!range) {
        let nearest=Math.min(14,5*v.original.d/Math.max(1,seek.clientWidth-19));
        const raw=pos;
        for(const [a,b] of v.spans) {
          const dist=Math.min(Math.abs(raw-a),Math.abs(raw-b));
          if(dist<nearest) {nearest=dist;pos=(a+b)/2;}
        }
      }
    }
    if(v.preview) {
      const {record,total,duration}=playback;
      v.phase='movie';v.paused=true;v.bursts=[];v.shake=[];v.returning=0;
      v.s=cursor(record,pos);v.f=forecast(v.s);
      playback.begin=now-railAt(v.s.d,total)/Math.max(1,railLength(total))*duration;
      invalidate();sync();
    } else repair(pos);
  }
  seek.addEventListener('input',()=>{
    if(rulerFor)scrubTo(distanceAt(Number(seek.value),rulerFor.d));
  });
  function button(name,key,icon,disabled=false) {
    const b=$(name), s=b.querySelector('span')||b;
    const next=t(key);
    if(s.textContent!==next) s.textContent=next;
    if(b.title!==next) {b.title=next;b.setAttribute('aria-label',next);}
    if(b.disabled!==disabled) b.disabled=disabled;
    if(icon) {
      const use=b.querySelector('use');
      if(use.getAttribute('href')!=='#'+icon) use.setAttribute('href','#'+icon);
    }
  }
  function advice() {
    if(v.ask>now) return t('start');
    if(level.rings) return t('ringHint');
    if(tapMode()) return t('tapHint');
    if(id===0 && v.guide)return t('firstHint');
    if(level.flip) return t('flipHint');
    if(level.posts.some(o=>o[3]||o[4])) return t('moveHint');
    if(level.posts.some(o=>o[2]===2)) return t('armorHint');
    if(level.lamps.length) return t(id===8?'swapHint':'lightHint');
    return t('dragHint');
  }
  function status() {
    const {phase,f,s,preview}=v;
    const n=f.pierce, goal=level.chain;
    const showGoal=goal && n<goal && s.crash<0;
    let message='',count=(s.crash>=0?0:f.caught)+' / '+f.posts.length,style='';
    if(v.pending) {
      message=t(s.crash>=0?'bendRisk':'bend');
      style=s.crash>=0 || f.reason==='lit'?'bad':f.reason?'':'good';
    } else if(preview && v.paused) {
      message=t('paused');
    } else if(phase==='end') {
      if(preview && f.reason) message=t(f.reason,{n:goal});
      else if(preview) {message=t('seen');style='good';}
      else if(!f.reason) {
        message=t(n>1?'combo':'won',{n})+' · '+(v.newRecord?t('record'):t('clear'));
        style='good';
      } else if(v.spans?.length && f.reason!=='bump' && f.reason!=='shield') {
        message=t(f.reason==='lit'?'litRange':'missRange');
      } else message=t(f.reason,{n:goal});
      if(f.reason) style='bad';
    } else if(phase==='fly') {
      count=v.contacts.filter((n,i)=>n>=(level.posts[i][2]||1)).length+' / '+f.posts.length;
      message=t(preview?'replaying':'flying');
    } else if(!f.reason) {
      message=t(preview?'replaying':tapMode()||v.keyboard?'fireHint':'releaseHint',{n});
      style='good';
    } else if(s.crash>=0) {
      message=t('bump');style='bad';
    } else if(f.reason==='lit' && s.d>0) {
      message=t('danger');style='bad';
    } else if(f.reason==='shield'){message=t('shield');style='bad';}
    else if(phase==='movie') message=t(preview==='foil'?'foil':'replaying');
    else if(phase==='idle') message=advice();
    else if(v.edit) message=t(v.spans.length?'rewind':'redrawFrom');
    else if(v.keyboard) message=t('keyHint');
    else if(v.lastReady && s.d-v.lastReady<70 && !tapMode())message=t('pastGreen');
    else if(id===0 && v.guide && !tapMode() && s.count<=4 && s.d<555) message=t('firstHint');
    else if(f.reason==='armor') message=t('armorHint');
    else if(now-v.swapTime<1050) message=t(level.flip?'flipHint':'swapped');
    else if(s.count>=4 && s.d%step>20) message=t('swap');
    else message=t(tapMode()?'tapHint':'aim');
    if(!v.pending && showGoal && phase!=='end' && phase!=='fly') {
      if(f.caught===f.posts.length && f.reason==='chain') message=t('chain',{n:goal});
      else if(phase==='idle'||f.reason!=='lit') message=t('pierceGoal',{n:goal})+' · '+message;
    }
    if($('status').className!==style) $('status').className=style;
    if($('hits').textContent!==count) $('hits').textContent=count;
    if($('message').textContent!==message) $('message').textContent=message;
  }
  function sync() {
    const {phase,s,f,preview}=v;
    const d=measure(s.d), idle=phase==='idle', end=phase==='end', locked=phase==='fly'||phase==='movie';
    const n=level.rings?index-ringsStart+1:day<0?index+1:day+1;
    const chapter=t(level.rings?'rings':day<0?'chapter'+Math.floor(index/8):'daily');
    const reducedStage=matchMedia('(orientation:landscape) and (max-height:580px) and (max-width:690px)').matches;
    const number=reducedStage?String(n):n+' / '+(level.rings?levels.length-ringsStart:day<0?story:dailyCount);
    const stars=end&&f.reason?'☆':'★'.repeat(end?grade(d,level.par):1);
    const dist=idle?'≤ '+level.par:d+' / '+level.par;
    const change=(name,value)=>{if($(name).textContent!==value)$(name).textContent=value;};
    change('number',number);change('chapter',chapter);change('stars',stars);change('distance',dist);
    const remaining=Math.ceil(step*s.count-s.d);
    change('take',end&&best()?t('record')+' · '+best().d:t(s.count>=4?'retireIn':'placeIn',{n:remaining}));
    $('take').classList.toggle('retiring',s.count>=4&&!end);
    const aria=t('levels')+' · '+chapter+' · '+number;
    if($('pick').getAttribute('aria-label')!==aria) $('pick').setAttribute('aria-label',aria);
    const ready=!f.reason?'yes':'no';
    if($('arena').dataset.ready!==ready)$('arena').dataset.ready=ready;
    const amend=!preview && end && !!f.reason;
    const guideKey=preview
      ? end?(level.foil?compareKey(preview!=='foil'):'hint'):v.paused?'play':'pause'
      : amend?'amend':'hint';
    button('guide',guideKey,preview&&!end?(v.paused?'playMark':'pauseMark'):amend?'undo':'trail',!preview&&locked);
    $('guide').setAttribute('aria-pressed',String(preview?!!v.paused:!amend&&v.guide));
    $('mode').setAttribute('aria-pressed',String(preview&&!end?v.speed!==1:!end&&tapMode()));
    const back=phase==='draw'&&(tapMode()||v.keyboard);
    button('redraw',back?'undo':'reset',back?'undo':'reset');
    if(preview && !end) {
      const rate=String(v.speed)+'×',text=$('mode').querySelector('span');
      if(text.textContent!==rate) {
        text.textContent=rate;$('mode').disabled=false;
        $('mode').querySelector('use').setAttribute('href','#replay');
      }
      const label=t('speed')+' · '+rate;
      if($('mode').title!==label){$('mode').title=label;$('mode').setAttribute('aria-label',label);}
    } else {
      button('mode',end?'replay':'tap',end?'replay':'plan',locked);
      if(!end&&tapMode()) $('mode').title=t('drag');
    }
    button('action',preview?'back':end?f.reason?'retry':day===4||day>=0&&activeDate!==date||day===-1&&(index===story-1||index===levels.length-1)?'levels':'next'
      :idle?'demo':phase==='fly'?'recall':tapMode()||v.keyboard?'recall':'letGo',null,!preview&&locked);
    const key=audible?'silence':'soundOn';
    if($('audio').title!==t(key)) {
      $('audio').title=t(key);$('audio').setAttribute('aria-label',t(key));
      $('audio').querySelector('use').setAttribute('href',audible?'#sound':'#mute');
    }
    syncRail();
    status();
  }
  function position(e,box=board.getBoundingClientRect()) {
    return [(e.clientX-box.left)*480/box.width,(e.clientY-box.top)*432/box.height];
  }
  function move(e,final=false,box=board.getBoundingClientRect()) {
    if(e.pointerId!==pointer||v.phase!=='draw') return;
    const p=position(e,box);
    if(pressed && distance(p,pressed)<4) return;
    pressed=null;
    const dest=[p[0]-offset[0],p[1]-offset[1]];
    const length=distance(dest,v.s.hero);
    // Some touch screens report a tiny displaced point on lift-off. Retain
    // the visible green line for that final sub-finger movement only.
    if(final && v.touch && !v.f.reason && length*box.width/480<3)return;
    if(final || length>1.75) walk(dest,'drag');
  }
  board.addEventListener('pointerdown',e=>{
    if(pointer!==null || e.button!==0 || v.preview || v.phase==='fly') return;
    startSound();e.preventDefault();
    if(v.phase==='end') redraw();
    const p=position(e), hero=v.s.hero;
    if(tapMode()) {
      pointer=e.pointerId;
      board.setPointerCapture(pointer);
      tentative=v;
      previewBend(p,e.pointerType==='touch');
    } else {
      const len=distance(p,hero);
      if(len>65) {v.ask=now+1700;invalidate();sync();return;}
      // Centre ordinary grabs under the pointer. Preserve an off-centre grip
      // when deliberately grabbing just below the scarf to see the hero.
      offset=len<=34?[0,0]:[p[0]-hero[0],p[1]-hero[1]];
      pointer=e.pointerId;pressed=p;board.setPointerCapture(pointer);
      v.touch=e.pointerType==='touch';
      v.phase='draw';v.keyboard=false;v.ask=0;invalidate();sync();
    }
  });
  board.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer) return;
    if(tentative){previewBend(position(e),e.pointerType==='touch');return;}
    const samples=e.getCoalescedEvents?.()||[],box=board.getBoundingClientRect();
    for(const sample of samples) move(sample,false,box);
    move(e,false,box);
  });
  board.addEventListener('pointerup',e=>{
    if(e.pointerId!==pointer) return;
    if(tentative){confirmBend(e);return;}
    move(e,true);
    if(e.pointerId===pointer) release();
  });
  for(const name of ['pointercancel','lostpointercapture']) {
    board.addEventListener(name,e=>{if(e.pointerId===pointer)interruptDrag();});
  }
  board.addEventListener('contextmenu',e=>e.preventDefault());
  $('controls').addEventListener('click',e=>{
    if(pointer!==null){e.preventDefault();e.stopPropagation();}
  },true);
  $('action').onclick=()=>{
    startSound();
    if(v.preview) restore();
    else if(v.phase==='end') v.f.reason?redraw():next();
    else if(v.phase==='idle') watch('demo');
    else if(v.phase==='draw') release();
  };
  $('redraw').onclick=undo;
  $('guide').onclick=()=>{
    if(v.preview && v.phase==='end') {
      if(level.foil) watch(v.preview==='foil'?'demo':'foil');
      else redraw(true);
      return;
    }
    if(v.preview) {v.paused=!v.paused;invalidate();sync();return;}
    if(v.phase==='end'&&v.f.reason) {repair();return;}
    const enabled=!v.guide;
    if(v.phase==='end') redraw(enabled);
    else {v.guide=enabled;invalidate();sync();}
  };
  $('mode').onclick=()=>{
    if(v.phase==='end') {watch(v.preview||'replay');return;}
    if(v.preview) {v.speed=v.speed===1?.5:v.speed===.5?2:1;invalidate();sync();return;}
    if(pointer!==null) return;
    plan=!tapMode();v.repaired=false;v.keyboard=false;save('plan');invalidate();sync();
  };
  $('audio').onclick=()=>{
    audible=!audible;
    if(audible) {startSound();fx('place');}
    else if(audio) audio.suspend().catch(()=>{});
    save('sound');sync();
  };
  function mapKeys(e) {
    if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
    const active=document.activeElement;
    if(panel==='help' || (active!==$('close')&&!active.matches('.levels button')))return;
    const trials=Array.from(list.querySelectorAll('.daily button'));
    const course=Array.from(list.querySelectorAll('.levels:not(.daily) button'));
    const cols=getComputedStyle(list.querySelector('.levels:not(.daily)')).gridTemplateColumns.split(/\s+/).length;
    const row=trials.includes(active)?trials:course;
    const i=row.indexOf(active);
    let button;
    if(i<0)button=list.querySelector('.current');
    else if(e.key==='Home')button=row[0];
    else if(e.key==='End')button=row.at(-1);
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')
      button=row[(i+row.length+(e.key==='ArrowRight'?1:-1))%row.length];
    else if(e.key==='ArrowDown')button=row===trials?course[Math.min(i,cols-1)]:course[i+cols];
    else button=row===trials?null:i<cols?trials[Math.min(i,trials.length-1)]:course[i-cols];
    if(button) {
      button.focus({preventScroll:true});
      button.scrollIntoView({block:'nearest'});
    }
    e.preventDefault();
  }
  function liftKey(e) {
    const k=e.key;
    if(!keys.delete(k) || !brief.delete(k) || book.open || pointer!==null || v.preview)return;
    if(v.phase!=='idle' && v.phase!=='draw')return;
    // A tap between animation frames is still an intentional step.
    const by=k==='ArrowLeft'||k==='ArrowUp'?-1:1;
    const amount=by*(e.shiftKey||keys.has('Shift')?1:4);
    const [x,y]=v.s.hero;
    v.phase='draw';v.keyboard=true;
    walk(/Left|Right/.test(k)?[x+amount,y]:[x,y+amount],'key');
    sync();
  }
  function handleKey(e) {
    if(e.isComposing || e.keyCode===229 || e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey)return;
    const k=e.key;
    if(e.repeat && ['Enter',' ','Backspace','Escape'].includes(k)){e.preventDefault();return;}
    if(book.open)return mapKeys(e);
    if(pointer!==null) {
      if(k==='Escape'){e.preventDefault();interruptDrag();}
      else if(['Enter',' ','Backspace'].includes(k))e.preventDefault();
      return;
    }
    if(e.target===seek&&rulerFor&&/^Arrow/.test(k)) {
      e.preventDefault();scrubbing=false;
      scrubTo(clamp(measure(v.s.d)+(/Left|Down/.test(k)?-1:1),0,rulerFor.d));
      return;
    }
    if(e.target===seek&&['Home','End','PageUp','PageDown'].includes(k))return;
    if((k==='Enter'||k===' ') && e.target.closest?.('button,a')) return;
    if(/^Arrow/.test(k)||k==='Shift') {
      if(k!=='Shift') e.preventDefault();
      if(!v.preview && pointer===null && v.phase!=='fly') {
        if(v.phase==='end'&&k!=='Shift') redraw();
        if(k!=='Shift' && !keys.has(k))brief.add(k);
        keys.add(k);
        if(k!=='Shift'){schedule();board.focus({preventScroll:true});}
      }
      return;
    }
    if(e.repeat) return;
    if(k==='Escape'||k==='Backspace') {e.preventDefault();undo();}
    else if(k===' '||k==='Enter') {e.preventDefault();$('action').click();}
    else if(k==='h'||k==='H') $('guide').click();
    else if(k==='r'||k==='R') redraw();
  }
  window.addEventListener('keydown',handleKey);
  window.addEventListener('keyup',liftKey);
  function keyboard(dt) {
    const x=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
    const y=Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
    if(dt>0 && (x||y)&&pointer===null&&!v.preview && (v.phase==='idle'||v.phase==='draw')) {
      brief.clear();
      const amount=dt*(keys.has('Shift')?.064:.227)/Math.hypot(x,y);
      v.phase='draw';v.keyboard=true;
      walk([v.s.hero[0]+x*amount,v.s.hero[1]+y*amount],'key');
    }
  }
  function element(tag,txt='',cls='',parent=list) {
    const el=document.createElement(tag);
    if(txt) el.textContent=txt;
    if(cls) el.className=cls;
    parent.append(el);
    return el;
  }
  function option(container,txt,fn,cls='') {
    const b=element('button',txt,cls,container);
    b.onclick=()=>{
      const keyboard=b.matches(':focus-visible');
      book.close();startSound();fn();
      if(keyboard)board.focus({preventScroll:true});
    };
    return b;
  }
  function drawPanel() {
    merge();
    list.replaceChildren();
    $('heading').textContent=t(panel);
    $('extra').hidden=panel==='help';
    $('extra').textContent=t(panel==='rings'?'levels':'rings');
    if(panel==='help') {
      const rules=[['hero.run','rule1'],['sword','rule2'],['lamp.on','rule3'],['post.armor','rule4'],['post.run','rule5']];
      for(const [pic,key] of rules) {
        const item=element('div','','rule');
        const icon=element('canvas','','',item);
        icon.width=icon.height=128;
        window.GatherArt.draw(icon.getContext('2d'),pic,pic==='sword'?78:65,64,pic.startsWith('hero')?.64:pic==='sword'?.86:1.12,pic==='sword'?-.82:0);
        element('p',t(key),'',item);
      }
      element('p',t('ringRule'),'note');
      element('p',t('parHint'),'note');
      element('p',t('railHelp'),'note');
      element('p',t('keys'),'note');
      const options=element('div','','options');
      if(level.foil) option(options,t(compareKey(true)),()=>watch('foil'));
      option(options,t(level.foil?compareKey(false):'demo'),()=>watch('demo'),'primary');
      if(best()?.path) option(options,t('myBest'),()=>watch('best'));
    } else if(panel==='rings') {
      element('p',t('ringRule'),'note');
      const earned=levels.slice(ringsStart).reduce((n,o,i)=>n+(progress[ringsStart+i]?grade(progress[ringsStart+i].d,o.par):0),0);
      element('p','★ '+earned+' / '+(levels.length-ringsStart)*3);
      if(level.rings&&best()?.path)option(element('div','','options'),t('myBest')+' · '+best().d,()=>watch('best'));
      const row=element('div','','levels rings');
      for(let i=ringsStart;i<levels.length;i++){
        const number=i-ringsStart+1;
        const b=option(row,String(number),()=>pickLevel(i),day<0&&i===index?'current':'');
        if(progress[i])element('small','★'.repeat(grade(progress[i].d,levels[i].par)),'',b);
        b.setAttribute('aria-label',t('rings')+' '+number+(progress[i]?' · '+t('record')+' '+progress[i].d:''));
      }
    } else {
      const earned=levels.slice(0,story).reduce((n,o,i)=>n+(progress[i]?grade(progress[i].d,o.par):0),0);
      element('p',t(storyDone()?'allClear':'levels')+'  ·  ★ '+earned+' / '+story*3);
      if(!level.rings&&best()?.path) {
        const bar=element('div','','options');
        option(bar,t('myBest')+' · '+best().d,()=>watch('best'));
      }
      element('h3',t('daily')+' · '+new Date().toLocaleDateString(BooplandI18n.language));
      element('p',t('dailyRule'),'note');
      if(dailyDone()) {
        const score=history.best.reduce((n,d,i)=>n+grade(d,levels[daily[i]].par),0);
        element('p',t('clear')+'  ·  ★ '+score+' / 15  ·  '+history.best.reduce((a,b)=>a+b,0));
      }
      const row=element('div','','levels daily');
      daily.forEach((k,i)=>{
        const b=option(row,String(i+1),()=>pickLevel(index,i),day===i&&activeDate===date?'current':'');
        const val=history.best[i];
        if(val) element('small','★'.repeat(grade(val,levels[k].par)),'',b);
        b.setAttribute('aria-label',t('daily')+' '+(i+1)+(val?' · '+val:''));
      });
      if(day>=0) option(element('div','','options'),t(index>=ringsStart?'rings':'returnStory'),()=>pickLevel(index));
      for(let c=0;c<6;c++) {
        element('h3',t('chapter'+c));
        const row=element('div','','levels');
        for(let i=c*8;i<c*8+8;i++) {
          const b=option(row,String(i+1),()=>pickLevel(i),day<0&&i===index?'current':'');
          if(progress[i]) {
            element('small','★'.repeat(grade(progress[i].d,levels[i].par)),'',b);
            b.setAttribute('aria-label',(i+1)+' · '+t('record')+' '+progress[i].d);
          }
        }
      }
    }
    list.querySelector('.current')?.setAttribute('aria-current','true');
    if(feed?.saveNote) element('p',feed.saveNote,'note');
    if(!stored) element('p',t('saveFail'),'note');
  }
  function openPanel(name) {
    interruptDrag();
    keys.clear();brief.clear();panel=name==='levels'&&level.rings?'rings':name;drawPanel();book.showModal();list.scrollTop=0;
    if(name==='levels'){
      const current=list.querySelector('.current');
      if(current && current.getBoundingClientRect().bottom>list.getBoundingClientRect().bottom)
        current.scrollIntoView({block:'center'});
    }
  }
  $('help').onclick=()=>openPanel('help');
  $('pick').onclick=()=>openPanel('levels');
  $('extra').onclick=()=>{
    panel=panel==='rings'?'levels':'rings';drawPanel();list.scrollTop=0;
    const choice=list.querySelector('.current')||list.querySelector('.levels button');
    choice?.focus({preventScroll:true});
    choice?.scrollIntoView({block:'nearest'});
  };
  $('close').onclick=()=>book.close();
  book.onclick=e=>{
    if(e.target!==book) return;
    const r=book.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) book.close();
  };
  function schedule(){
    if(!raf&&!document.hidden&&!book.open) raf=requestAnimationFrame(loop);
  }
  function invalidate(){
    dirty=true;
    schedule();
  }
  function wake(){
    lastFrame=0;
    schedule();
  }
  reduced.addEventListener?.('change',invalidate);
  book.onclose=()=>{panel='';dirty=true;sync();wake();};
  function loop(stamp) {
    raf=0;
    if(document.hidden||book.open) {lastFrame=0;return;}
    const dt=(lastFrame?clamp(stamp-lastFrame,0,48):0)*(v.speed||1);
    lastFrame=stamp;
    if(v.paused) {
      if(dirty) {sync();view.show(v);dirty=false;}
      lastFrame=0;
      return;
    }
    now+=dt;v.time=now;
    if(keys.size)keyboard(dt);
    if(v.phase==='movie') movie();
    if(v.phase==='fly') fly(dt);
    if(v.ask&&v.ask<=now) {v.ask=0;dirty=true;}
    if(v.swapTime>0 && now-v.swapTime>=1050) {v.swapTime=-5000;dirty=true;}
    const active=v.phase==='fly'||v.phase==='movie'||v.bursts.length>0 || now-v.last<160;
    if(dirty||active||(!reduced.matches&&now-lastPaint>=44)){
      if(dirty||v.phase==='fly'||v.phase==='movie') sync();
      v.bursts=v.bursts.filter(b=>now-b.start<b.life);
      view.show(v);
      dirty=false;lastPaint=now;
    }
    if(active||!reduced.matches||keys.size>Number(keys.has('Shift'))||v.ask||v.swapTime>0) schedule();
    else lastFrame=0;
  }
  function resize() {
    view.resize();invalidate();
    if(book.open&&!document.hidden) view.show(v);
  }
  new ResizeObserver(resize).observe(board);
  window.addEventListener('resize',()=>{
    resize();
    if(book.open && panel==='levels'){
      const marker=list.querySelector('button:focus')||list.querySelector('.current');
      marker?.scrollIntoView({block:'nearest'});
    }
  });
  function refreshView() {
    if(book.open) {
      const i=Array.from(list.querySelectorAll('button')).indexOf(document.activeElement);
      // A new personal best inserts a replay button before the level rows.
      const slot=Array.from(list.querySelectorAll('.levels button')).indexOf(document.activeElement);
      const top=list.scrollTop;
      const current=list.querySelector('.current')?.getBoundingClientRect();
      const bounds=list.getBoundingClientRect();
      const inView=current && current.bottom>bounds.top && current.top<bounds.bottom;
      drawPanel();
      list.scrollTop=top;
      const b=slot>=0?list.querySelectorAll('.levels button')[slot]:list.querySelectorAll('button')[i];
      b?.focus({preventScroll:true});
      if(b || inView)(b||list.querySelector('.current'))?.scrollIntoView({block:'nearest'});
    }
    sync();invalidate();
  }
  window.addEventListener('boopland:languagechange',refreshView);
  if(!feed)window.addEventListener('storage',event=>{
    if(event.key===storeKey && book.open && event.newValue!==seen)refreshView();
  });
  window.BooplandDay?.onChange(()=>{
    syncCalendar();
    if(book.open && panel!=='help')refreshView();
    else sync();
  });
  window.addEventListener('pagehide',interruptDrag);
  window.addEventListener('blur',()=>{keys.clear();brief.clear();interruptDrag();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {
      keys.clear();brief.clear();
      interruptDrag();
      if(raf) cancelAnimationFrame(raf);
      raf=0;lastFrame=0;audio?.suspend().catch(()=>{});
    } else {
      if(audible&&audio) audio.resume().catch(()=>{});
      wake();
    }
  });
  pickLevel();resize();view.show(v);
  schedule();
})();
