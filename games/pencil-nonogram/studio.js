(() => {
  'use strict';
  const colors = Object.freeze({r:'#cd6347',o:'#e59848',y:'#eec456',f:'#de8e94',p:'#9880b0',
    b:'#648cb0',t:'#559b94',g:'#7c9b52',w:'#eddabc',k:'#564840'});
  const sizes = [5,8,10,12,15];
  const valid = (s,n) => typeof s === 'string' && s.length === n*n && !/[^.royfpbtgwk]/.test(s);
  function draft(size,pigment) {
    return {id:'draft-'+size, name:'studio', draft:true, size, pigment,
      solution:Array.from(pigment,c=>+(c!=='.'))};
  }
  function create({$,t,saved,save,open,play,redraw}) {
    const canvas=$('drawing'), ctx=canvas.getContext('2d');
    let target, n, ink='r', data, original, before, past, future, cursor, drag, mirror=false;
    function draw(exporting=false) {
      const unit=canvas.width/n;
      ctx.fillStyle='#fffaea';
      ctx.fillRect(0,0,720,720);
      for(let i=0;i<n*n;i++) {
        const x=i%n*unit, y=Math.floor(i/n)*unit;
        if(!exporting){
          ctx.strokeStyle='#cbb998';
          ctx.lineWidth=1.35;
          ctx.strokeRect(x,y,unit,unit);
        }
        if(colors[data[i]]){
          ctx.fillStyle=colors[data[i]];
          ctx.fillRect(x+1,y+1,unit-2,unit-2);
          ctx.save();
          ctx.beginPath(); ctx.rect(x+1,y+1,unit-2,unit-2); ctx.clip();
          for(let k=0;k<2*unit;k+=7){
            ctx.strokeStyle=k%3?'#fff6c530':'#60331817';
            ctx.lineWidth=1+(i+k)%3;
            ctx.beginPath(); ctx.moveTo(x+k,y); ctx.lineTo(x+k-unit,y+unit); ctx.stroke();
          }
          ctx.restore();
        }
        if(!exporting && cursor===i && canvas.matches(':focus-visible')){
          ctx.lineWidth=5; ctx.strokeStyle='#45362a'; ctx.strokeRect(x+4,y+4,unit-8,unit-8);
        }
      }
    }
    function snapshot() {
      if(target) saved.album[target.id].paint=data.join('');
      else {
        const next=data.join('');

        saved.sketches[n]=next;
      }
      sync();
    }
    function sync() {
      const trial=draft(n,data.join(''));
      const empty=!trial.solution.includes(1);
      const playable=!target && !empty && PencilEngine.deduce(trial).complete;
      $('trial').disabled=!playable;
      $('reset-paint').disabled=data.join('')===original;
      $('png').disabled=empty;
      $('back-step').disabled=!past.length;
      $('forward-step').disabled=!future.length;
      $('info').textContent=t(!save()?'noSave':target?'repaint':empty?'drawInfo':playable?'logical':'ambiguous');
      draw();
    }
    function start(picture,size=saved.lastSize) {
      finish();
      target=picture;
      n=picture?.size || size;
      original=picture?.pigment || '.'.repeat(n*n);
      const restored=picture?saved.album[picture.id]?.paint:saved.sketches[n];
      data=Array.from(restored||original);
      cursor=0; past=[]; future=[]; mirror=false; ink='r';
      if(!target) saved.lastSize=n;
      refresh();
      open('art-dialog');
      $('art-dialog').scrollTop=0;
      draw();
    }
    function refresh(){
      $('art-title').textContent=target?t(target.name)+' · '+t('paint'):t('studio');
      $('sizes').hidden=!!target;
      $('revisit').hidden=!target;
      $('trial').hidden=!!target;
      $('mirror').hidden=!!target;
      $('mirror').setAttribute('aria-pressed',String(mirror));
      $('sizes').replaceChildren();
      for(const size of sizes){
        const b=document.createElement('button');
        b.textContent=size+'×'+size;
        b.setAttribute('aria-pressed',String(n===size));
        b.onclick=()=>start(null,size);
        $('sizes').append(b);
      }
      $('colors').replaceChildren();
      for(const c of Object.keys(colors).concat(target?[]:['.'])){
        const b=document.createElement('button');
        b.style.setProperty('--pigment',colors[c]||'#fff5df');
        b.title=t(c==='.'?'erase':'pigment'+c);
        b.setAttribute('aria-label',b.title);
        b.setAttribute('aria-pressed',String(c===ink));
        if(c==='.') b.textContent='×';
        b.onclick=()=>{
          ink=c;
          for(const btn of $('colors').children) btn.setAttribute('aria-pressed',String(btn===b));
        };
        $('colors').append(b);
      }
      sync();
    }
    function mark(i,c) {
      if(target && !target.solution[i])return;
      data[i]=c;
      if(mirror && !target)data[i+n-1-2*(i%n)]=c;
    }
    function commit(){
      if(before.join('')!==data.join('')){
        past.push(before);
        if(past.length>200) past.shift();
        future=[];
        snapshot();
      }
    }
    function point(e){
      const rect=canvas.getBoundingClientRect();
      return ['X','Y'].map((a,i)=>Math.min(n-1,Math.max(0,Math.floor(n*(e['client'+a]-(i?rect.top:rect.left))/rect.width))));
    }
    function move(e){
      if(!drag || e.pointerId!==drag.id)return;
      const [x,y]=point(e), dx=x-drag.x, dy=y-drag.y;
      const steps=Math.max(Math.abs(dx),Math.abs(dy),1);
      for(let k=0;k<=steps;k++)
        mark(Math.round(drag.x+dx*k/steps)+n*Math.round(drag.y+dy*k/steps),drag.color);
      drag.x=x; drag.y=y;
      draw();
    }
    function finish(e){
      if(!drag || e && e.pointerId!==drag.id)return;
      if (e?.type === 'pointerup') move(e);
      drag=null; commit();
    }
    canvas.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();},{passive:false});
    canvas.onpointerdown=e=>{
      if(drag || !e.isPrimary || ![0,2].includes(e.button))return;
      e.preventDefault();
      const [x,y]=point(e);
      before=data.slice();
      drag={x,y,id:e.pointerId,color:!target && e.button===2?'.':ink};
      canvas.setPointerCapture(e.pointerId); move(e);
    };
    canvas.oncontextmenu=e=>e.preventDefault();
    canvas.onpointermove=move;
    canvas.onpointerup=canvas.onlostpointercapture=finish;
    canvas.onpointercancel=e=>{ if(drag?.id===e.pointerId){drag=null;data=before;draw();} };
    canvas.onfocus=canvas.onblur=()=>draw();
    canvas.onkeydown=e=>{
      if(drag || e.altKey || e.ctrlKey || e.metaKey)return;
      const x=cursor%n,y=Math.floor(cursor/n);
      const next={ArrowLeft:x?cursor-1:cursor,ArrowRight:x<n-1?cursor+1:cursor,
        ArrowUp:y?cursor-n:cursor,ArrowDown:y<n-1?cursor+n:cursor,Home:0,End:n*n-1};
      if(Object.hasOwn(next,e.key))cursor=next[e.key];
      else if([' ','Enter','Delete'].includes(e.key)){
        before=data.slice(); mark(cursor,e.key==='Delete'?original[cursor]:ink); commit();
      } else return;
      e.preventDefault(); draw();
    };
    function swap(a,b){
      if(drag || !a.length)return;
      b.push(data); data=a.pop(); snapshot();
    }
    $('back-step').onclick=()=>swap(past,future);
    $('forward-step').onclick=()=>swap(future,past);
    $('mirror').onclick=()=>{mirror=!mirror;$('mirror').setAttribute('aria-pressed',String(mirror));};
    $('reset-paint').onclick=()=>{if(!drag){before=data;data=Array.from(original);commit();}};
    $('png').onclick=()=>{
      draw(true);
      const link=document.createElement('a');
      link.download='pencil-'+(target?.id || n)+'.png';
      link.href=canvas.toDataURL();
      link.click(); draw();
    };
    $('trial').onclick=()=>{
      finish();
      if($('trial').disabled)return;
      $('art-dialog').close();
      play(draft(n,data.join('')));
    };
    $('revisit').onclick=()=>{ $('art-dialog').close(); play(target); };
    $('art-dialog').addEventListener('close',()=>{finish();redraw();});
    $('art-dialog').addEventListener('keydown',e=>{
      const key=e.key.toLowerCase();
      if((e.ctrlKey||e.metaKey)&&!e.altKey&&(key==='z'||key==='y')){
        e.preventDefault(); $(e.shiftKey||key==='y'?'forward-step':'back-step').click();
      }
    });
    $('studio').onclick=()=>start(null);
    return {start,refresh};
  }
  window.PencilStudio={create,colors,valid,draft,sizes};
})();
