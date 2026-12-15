window.PostMap = (() => {
  const {icon,path,circ} = PostArt;
  function positions(level,w,h) {
    const coords = Object.keys(level.nodes).map(id => [id,...PostRoutes.grid(id)]);
    const xs = coords.map(p=>p[1]), ys = coords.map(p=>p[2]);
    const minX=Math.min(...xs), maxX=Math.max(...xs), minY=Math.min(...ys), maxY=Math.max(...ys);
    const margin=Math.max(46,w*(maxX-minX===2?.16:.12));
    const top=Math.max(66,h*(maxY-minY>1?.19:.33));
    const bottom=h*(maxY-minY>1?.87:.81);
    return Object.fromEntries(coords.map(([id,x,y])=>[id,[
      margin+(x-minX)*(w-2*margin)/(maxX-minX), top+(y-minY)*(bottom-top)/(maxY-minY)
    ]]));
  }
  function curve(p,q) {
    const [x,y]=p,[u,v]=q;
    // Travelling back along a street must trace the same bend.
    const bendX=Math.abs(v-y)*.062, bendY=-Math.abs(u-x)*.062;
    return 'M'+x+' '+y+' Q'+((x+u)/2+bendX)+' '+((y+v)/2+bendY)+' '+u+' '+v;
  }
  function river(level, xy, index, h) {
    let seed=99+index*27;
    function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
    let art='';
    const riverX=level.river?(xy.F[0]+xy.G[0])/2:null;
    if(riverX!==null){
      const d='M'+(riverX+4)+' -15 Q'+(riverX-12)+' '+h*.20+' '+riverX+' '+h*.37+' T'+(riverX+1)+' '+h*.67+' T'+(riverX-4)+' '+(h+18);
      art+=path(d,'none','stroke="#a4b7a6" stroke-width="52"')+path(d,'none','stroke="#bdcfc9" stroke-width="47"');
      art+='<g stroke="#8aa69e" fill="none" opacity=".75">';
      for(let n=0;n<17;n++){
        const x=riverX+(rnd()-.5)*15,y=(n+.5)*h/17;
        art+=path('M'+x+' '+y+'q5-4 9-1t6 0');
      }
      art+='</g>';
    }
    return art;
  }
  function roadArt(level,xy){
    let art='';
    for(const edge of level.roads){
      const p=xy[edge.from],q=xy[edge.to],d=curve(p,q);
      art+=path(d,'none','stroke="#aaa994" stroke-width="14"')+path(d,'none','stroke="#fffaea" stroke-width="11"')+path(d,'none','stroke="#c6bea7" stroke-dasharray="2 7" stroke-width="1.5"');
      const [a]=PostRoutes.grid(edge.from),[b]=PostRoutes.grid(edge.to);
      if(level.river && Math.min(a,b)===1 && Math.max(a,b)===2){
        const x=(p[0]+q[0])/2,y=(p[1]+q[1])/2-(q[0]-p[0])*.031;
        art+='<g transform="translate('+x+' '+y+')" class="bridge" stroke="#706d58" fill="#d9c7a4"><path d="M-29-8 29-9 29 9-29 8Z"/><path d="m-24-8 1 16m9-17v17m11-17v17m10-17v17m10-17v17m7-17v16" stroke-width="1"/><path d="M-30-10q25-5 59 0m-59 20q26-4 59 0" fill="none" stroke-width="2.5"/></g>';
        if(edge.closed)art+='<g transform="translate('+x+' '+y+')" stroke-linecap="round"><circle r="13" fill="#fbf3df" stroke="#a56353" stroke-width="2"/><path d="m-6-6 12 12m-12 0L6-6" stroke="#a45e50" stroke-width="3"/></g>';
      }
    }
    return art;
  }
  function build(svg,level,index,t) {
    const frame=svg.parentElement.getBoundingClientRect();
    // Leave room for three rows of icons and their clickable captions.
    const aspect=frame.width/Math.max(1,frame.height);
    const w=Math.min(725,Math.max(396,Math.round(frame.width*.9),Math.round(310*aspect)));
    const h=Math.max(310,Math.min(640,Math.round(w/aspect)));
    const labelSize=Math.min(22,Math.max(14,Math.round(12*Math.max(w/Math.max(1,frame.width),h/Math.max(1,frame.height)))));
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    const xy=positions(level,w,h);
    const compass=frame.width<430&&level.nodes.D?'':'<g transform="translate('+(w-26)+' 31) scale(.8)" stroke="#707962" stroke-linejoin="round"><circle r="18" fill="none" opacity=".5"/><path d="m0-24 5 23-5-3-5 3Z" fill="#60765d"/><path d="m0 16 5-17-5 3-5-3Z" fill="#f5f0de"/><path d="M-14 0h9m10 0h9" fill="none"/></g>';
    svg.innerHTML='<defs><pattern id="mapgrain" width="6" height="6" patternUnits="userSpaceOnUse"><path d="m1 2 1-.4m2 3 1-.5" stroke="#695e42" stroke-width=".55" opacity=".17"/></pattern></defs><rect width="100%" height="100%" class="wash" fill="#fcf2da"/>'+river(level,xy,index,h)+roadArt(level,xy)+'<g class="trail" pointer-events="none" fill="none" stroke-linecap="round"></g>'+compass+
    '<g transform="translate(14 '+(h-13)+')" stroke="#738169"><path d="M0-3v5h43v-5m-21 0v5" fill="none"/></g><rect width="100%" height="100%" fill="url(#mapgrain)" pointer-events="none"/>';
    for(const [id,kind] of Object.entries(level.nodes)){
      const [x,y]=xy[id];
      // A clipped sprite still contributes the entire atlas to an SVG group's
      // bounds. Keep it outside the button so focus and taps use the same box.
      const art=document.createElementNS(svg.namespaceURI,'g');
      art.setAttribute('transform','translate('+x+' '+y+')');
      art.setAttribute('pointer-events','none');
      art.setAttribute('aria-hidden','true');
      const pin=(kind==='cross'?44:60)*(level.steps===3?1.26:Math.min(1.12,h/340));
      art.innerHTML=
        (id===level.stop?'<ellipse cx="0" cy="-23" rx="39" ry="40" fill="#f4e7c9" stroke="#aa6e5a" stroke-dasharray="3 4" stroke-width="1.8"/>':'')+
        '<ellipse cy="-1" rx="22" ry="5" fill="#8e9a7e" opacity=".2"/>'+icon(kind,-pin/2,-pin+1,pin)+circ(0,3,4.5,'#f8f2dc').replace('/>',' stroke="#616b58" stroke-width="2"/>');
      if(id===level.start)art.innerHTML+=circ(0,3,2,'#51705f');
      if(!level.rules && index===0 && kind==='roof'){
        art.innerHTML+='<g transform="translate(-30 -10) rotate(-24)" fill="#9c7462" opacity=".85"><path d="M0 0q3-6 6 0t-6 0Zm-7 7q2-5 5 0t-5 0Z"/><circle cx="-1" cy="-4" r="1"/><circle cx="2" cy="-6" r="1"/><circle cx="5" cy="-5" r="1"/><circle cx="-8" cy="4" r="1"/><circle cx="-5" cy="2" r="1"/><circle cx="-2" cy="3" r="1"/></g>';
      }
      const g=document.createElementNS(svg.namespaceURI,'g');
      g.setAttribute('transform',art.getAttribute('transform'));
      g.setAttribute('class','pin'+(id===level.stop?' destination':''));
      g.setAttribute('role','button');g.setAttribute('tabindex','0');g.dataset.land=kind;g.dataset.id=id;
      g.setAttribute('aria-label',t('mark',{name:t(kind)}));
      const width=Math.min(134,w*.215);
      g.innerHTML='<title></title><rect x="'+(-width/2)+'" y="-63" width="'+width+'" height="95" rx="9" fill="transparent"/>';
      g.firstChild.textContent=t(kind);
      svg.append(art,g);
      const label=document.createElementNS('http://www.w3.org/2000/svg','text');
      label.setAttribute('class','place-name');
      label.setAttribute('text-anchor','middle');
      label.setAttribute('y','25');
      label.style.fontSize=labelSize+'px';
      label.textContent=t(kind);
      g.append(label);
      const limit=width-4;
      if(label.getComputedTextLength()>limit){
        label.setAttribute('textLength',String(limit));
        label.setAttribute('lengthAdjust','spacingAndGlyphs');
      }
    }
    const carrier=document.createElementNS('http://www.w3.org/2000/svg','g');
    carrier.setAttribute('class','carrier');
    carrier.setAttribute('pointer-events','none');
    carrier.innerHTML='<ellipse cx="12" cy="7" rx="13" ry="3.5" fill="#5e6958" opacity=".22"/>'+'<g class="walker">'+icon('courier',-5,-38,44)+'</g>';
    svg.appendChild(carrier);
    return xy;
  }
  function trace(svg,xy,trail,bad,preview) {
    svg.querySelector('.trail').classList.toggle('preview',preview);
    const lines=trail.slice(1).map((node,i)=>path(curve(xy[trail[i]],xy[node]),'none','stroke="#56776a" stroke-width="4" stroke-dasharray="6 7"'));
    if(bad && xy[bad])lines.push(path(curve(xy[trail[trail.length-1]],xy[bad]),'none','stroke="#a25b4d" stroke-width="4" stroke-dasharray="2 7"'));
    svg.querySelector('.trail').innerHTML=lines.join('');
    const [x,y]=xy[trail[trail.length-1]];
    const carrier=svg.querySelector('.carrier');
    carrier.classList.toggle('west',trail.length>1&&x<xy[trail.at(-2)][0]);
    carrier.style.transform='translate('+x+'px,'+(y+4)+'px)';
  }
  return {build,trace};
})();
