/* Small transit sketches shared by the punched tickets and the map. */
(function () {
  'use strict';
  const strokes = {
    back:'M11 5 4 12l7 7M5 12q8-.5 16 0',
    book:'M3 5q4-2 9 1 5-3 9-1l-.3 14q-4-1.5-8.7 1-4-2.3-9.2-1zM12 6v14M6 9l3 .6M15 10l3-1M6 13l3 .6M15 14l3-1',
    help:'M21 12A9 9 0 1 1 3 12a9 9 0 1 1 18 0M9 9c.5-4 8-2.7 5.8 1.2-.6 1-3 1.3-3 3.5M11.8 17h.3',
    pause:'M7.5 5h2v14h-2zM15 5h2v14h-2z',
    play:'M6 4l14 8-14 8z',
    reset:'M3 5v5h5M3.4 10A8.8 8.8 0 1 1 4 17',
    pin:'M12 21C9 17 4.5 14 4.5 9.6A7.4 7.4 0 1 1 19.5 10c-.2 4-5.1 9-7.5 11ZM9 9.5a3 3 0 1 0 6 0 3 3 0 1 0-6 0Z',
    cross:'M5.3 5.1Q10 10 19 19M5 19Q11 12 18.8 5',
    pen:'M3 21l1.7-6.1L16.9 2.7q2-1.4 4.5 3.8L9 19.3 3 21ZM5 15l4 4M14 6l4.1 4.2M4 18l2 1M7 17 16 8',
    undo:'M8 4L2 10l6 5M3 10q10-2.5 14 .3c4 2.8 3.5 9.5-5 10',
    bulb:'M9 16q0-2-2-4C-1 1 25 0 17 12q-2 2-2 4ZM9 19h6M11 21.6h2M9 8q0-1 2-1.8',
    right:'M5 12h14M13 5l7 7-7 7',
    tick:'M3 12l6 6L21 5',
    paw:'M6 16c-1 7 5 4 6 4s8 3 6-4c-3-7-9-7-12 0ZM3 8a1.6 2 0 1 0 .1 4A1.6 2 0 1 0 3 8M9 3a1.6 2.4 0 1 0 .1 5A1.6 2.4 0 1 0 9 3M15 3a1.6 2.4 0 1 0 .1 5A1.6 2.4 0 1 0 15 3M21 8a1.6 2 0 1 0 .1 4A1.6 2 0 1 0 21 8',
    shuffle:'M3 6c10-2 8 14 18 12l-3-3m3 3-3 3M3 18q4 0 6-3m6-7q2-2 6-2l-3-3m3 3-3 3'
  };
  function icon(id) {
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+strokes[id]+'"/></svg>';
  }
  for (const el of document.querySelectorAll('[data-icon]')) el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));

  const palette = {
    b:['#ce6448','#ed8663','#fae2cf','#9c4630'],
    t:['#648451','#90ae70','#e2ebce','#49643f'],
    s:['#4485a3','#77b5cb','#d9edf2','#315d78'],
    w:['#b18437','#edbd68','#ffefc2','#79592e']
  };
  const art = {
    b:'<path fill="#564942" d="M5 24h5v4H5zM20 24h5v4h-5z"/><path fill="#ed805a" d="M4 23 4.7 7Q5 2 15 2.4q10 .1 10.2 4.4L26 23q-.1 2-2 2H6q-2 0-2-2Z"/><path d="m9 5 12 .1" stroke="#ffe2a0"/><path fill="#fff6de" d="M7.4 8 22.8 8.2l.6 8L7 16z"/><path d="M15 8v8M12 21h6" /><path fill="#ffd575" d="M6.3 20a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0m14 0a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0"/><path stroke="#fff6e1" d="M5 24h20" />',
    t:'<path d="M6 28 10 22M23 28 19 22M8 26h13M15 6 10 3l10-1-4 4"/><path fill="#8da96c" d="M5 20V9q0-4 4-4h12q4 0 4 4v11q0 3-4 3H9q-4 0-4-3Z"/><path fill="#fff6de" d="M8 9h14v6H8Z"/><path d="M15 9v6M6 17h18" /><circle fill="#ffd578" cx="15" cy="19.8" r="2.6"/><path d="M10 7h9" stroke="#c6d6a5"/>',
    s:'<path fill="#f49c73" d="m12 4 5-.2.3 5h-5Z"/><path fill="#fff9e6" d="M6 16l3-8h12l2 8Z"/><path d="M12 11v1m4-1v1m3-1v1" stroke-width="2"/><path fill="#7ebed7" d="M1.6 15.5 28 14.4l-5 8H7Z"/><path d="m6 18 18-.5" stroke="#fff7d3"/><path d="M2 25q3 3 6.5-.6 3 3 6.5 0 3 3 6.5 0 3 3 6.5 0" stroke="#3a87ac" stroke-width="2.3"/>',
    w:'<g fill="#e9b65c" transform="rotate(20 15 15)"><path d="M5 21C-1 9 11 4 12 15l-.2 6ZM6 24h6q0 7-5 4zM18 13C14 0 28-4 26 10l-1 4zM18 16l6 1c0 7-7 5-6-1Z"/></g>'
  };
  function transport(k) {
    return '<g stroke="'+palette[k][3]+'" stroke-width="1.5" stroke-linejoin="round" fill="none" stroke-linecap="round">'+art[k]+'</g>';
  }
  const ride = k => '<svg viewBox="0 0 30 30" class="ride" aria-hidden="true">'+transport(k)+'</svg>';
  const scale = 112, pad = 46;
  function point(map,v) {
    return [pad+scale*((v-1)%map.width),pad+scale*Math.floor((v-1)/map.width)];
  }
  function draw(map, paths, review) {
    const [x,y] = point(map,map.width*map.height);
    const width=x+pad, height=y+pad;
    const svg = document.getElementById('lines');
    svg.setAttribute('viewBox','0 0 '+width+' '+height);
    const used = paths.some(p=>p.length>1);
    let links = '', signs = '';
    for (const {s,t,k} of map.edges) {
      const [a,b]=point(map,s), [c,d]=point(map,t);
      const mx=(a+c)/2, my=(b+d)/2;
      const l = 'M'+a+' '+b+' Q'+(mx+.85)+' '+(my-.85)+' '+c+' '+d;
      const match = paths.map(p=>p.some((v,i)=>i>0 && (p[i-1]===s && v===t || p[i-1]===t && v===s)));
      const seen=match.some(Boolean);
      const [ink, wash, , border]=palette[k];
      let opacity=used&&!seen?(review ? .28 : .72):1;
      let line = '<g opacity="'+opacity+'" stroke-linecap="round" fill="none">';
      if (seen) {
        const color = match.every(Boolean)&&match.length===2?'#84607b':match[0]?'#e9a032':'#4d80ba';
        line+='<path d="'+l+'" stroke="'+color+'" opacity=".54" stroke-width="20"/><path d="'+l+'" stroke="#fff8da" stroke-width="13"/>';
      }
      line+='<path d="'+l+'" stroke="'+ink+'" stroke-width="7.8"/><path d="'+l+'" stroke="'+wash+'" transform="translate(.5 -.55)" stroke-width="4.8"/>';
      if (seen) line+='<path class="trail" d="'+l+'" stroke="#fff9d4" stroke-dasharray="2 9" stroke-width="3.5"/>';
      links+= line+'</g>';
      signs+='<g transform="translate('+mx+' '+my+')" opacity="'+opacity+'"><path fill="#fffcf1" stroke="'+border+'" stroke-width=".9" d="M-18 0C-18-23 17-25 18 0C18 24-18 23-18 0Z"/><g transform="translate(-15 -15)">'+transport(k)+'</g></g>';
    }
    svg.innerHTML=links+signs;
    return {width,height};
  }
  window.LastSketch={icon,palette,ride,point,draw};
})();
