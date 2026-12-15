const FleetArt = (() => {
  'use strict';
  // A little paper gull keeps the tally. Change the eyes, crown and pencil as the turn resolves.
  function gull(mood) {
    const happy = ['win','sunk','hit'].includes(mood);
    const sad = mood==='loss' || mood==='error';
    return `<svg viewBox="0 0 160 128" fill="none" stroke="#705439" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="78" cy="112" rx="67" ry="6" fill="#c7a474" stroke="none" opacity=".24"/>
      <path fill="#f6d597" d="M13 108l24-20 110 7-24 20Z"/>
      <path fill="#fff8df" d="M17 104l18-20 105 6-25 22Z"/>
      <path stroke="#aa9876" stroke-width=".9" d="M33 98l76 6m-71-11 78 6m-79 6 12-14m0 15 13-15m-1 16 14-16m-2 16 14-16m0 16 14-16"/>
      <path fill="#e5a653" d="M51 89q-15 9-10 11l15-1 4-9M65 91q-11 11-6 11l13-2 3-9"/>
      <path fill="#e9e5cd" d="M46 89Q19 92 7 72l21 1-10-9 29 2Z"/>
      <g class="head">
      <path fill="#fffdf0" d="M33 66Q27 60 37 56Q25 38 48 26Q59 17 80 28Q90 33 90 47Q88 56 82 61Q104 90 76 96Q32 101 24 74Z"/>
      <path stroke="none" fill="#e7e1cb" d="M34 49Q46 65 71 59Q60 75 82 91Q61 104 26 81L35 61Z"/>
      <path fill="#e39b42" d="M84 43Q98 41 106 50L85 53Z"/><path d="M87 49h13M95 45h1"/>
      <ellipse cx="65" cy="52" rx="7" ry="3.5" fill="#eba180" opacity=".63" stroke="none"/>
      ${happy?'<path d="M67 44q5-8 10 0" stroke-width="2.7"/>':`<g class="blink"><ellipse cx="73" cy="${sad?46:43}" rx="3" ry="4" fill="#493e32"/><circle cx="74" cy="${sad?45:42}" r="1.15" fill="white" stroke="none"/></g>`}
      ${sad?'<path d="M66 40l8-4"/>':''}
      <path fill="#639487" d="M38 30Q23 20 43 13Q62 6 76 19L75 25Z"/>
      <path fill="#416e69" d="M36 27Q57 18 78 21L85 26Q54 27 38 35Z"/>
      <path fill="#edcc82" d="M56 13l2-5 3 4 6 1-4 3v5l-5-3-4 3 1-5-4-3Z"/>
      <path fill="#b85437" d="M37 58q29 9 46-1l3 6q-18 10-48 1Z"/>
      <path fill="#d66e49" d="M38 60Q17 53 11 59l8 3-2 5 21-4Z"/>
      <path fill="#a6bbb8" d="M48 61Q25 62 16 84Q37 97 53 80Q61 68 48 61Z"/>
      <path d="M23 85l8-7m-1 9 7-7m1 7 8-9m-9-8 6-2" stroke="#527373"/>
      <path d="M41 16l7-2M34 65l-8 6m-1 5 7-4" stroke="#fff5d7"/>
      <g class="quill" transform="rotate(${happy?-17:sad?13:0} 92 75)">
      <path d="M71 104l6-15 40-49 10 8-41 49Z" fill="#ffcf6a"/><path d="M71 104l6-15 9 8Z" fill="#fce9c1"/>
      <path d="M71 104l3-7 3 3Z" fill="#604330"/><path d="M111 48l9 8 7-8-10-8Z" fill="#dc7b60"/>
      <path d="M81 92l31-39m-27 42 31-39" stroke="#bc7436"/>
      </g>
      <path d="M74 71q8 9 20-3 7-2 5 5-8 18-22 10" fill="#fffdf0"/>
      </g>
      ${happy?'<path fill="#edbb56" d="M126 15l4 10 9 4-10 3-4 9-3-10-9-4 9-3ZM141 49l2 5 6 3-6 1-2 5-1-5-5-2 5-2Z"/>':''}
      </svg>`;
  }

  function ship(board,index,r,x,y,highlight=false) {
    const name=board.names[index], offsets=board.offsets(index,r);
    const base = offsets.map(([a,b])=>[x+a*40,y+b*40]);
    let art='';
    if (highlight && ['jade','blue','olive'].includes(name)) {
      art+=`<rect x="${x+1}" y="${y+1}" width="${r?38:offsets.length*40-2}" height="${r?offsets.length*40-2:38}" rx="9" stroke="#ba502e" stroke-width="1.8" stroke-dasharray="6 3" fill="#ffdfa6" fill-opacity=".62"/>`;
    } else if (highlight) art+=base.map(([a,b])=>`<rect x="${a+1}" y="${b+1}" width="38" height="38" rx="6" fill="#ffdfa6" fill-opacity=".62" stroke="#ba502e" stroke-dasharray="5 2" stroke-width="1.6"/>`).join('');
    if (['jade','blue','olive'].includes(name)) {
      return art+`<image transform="translate(${x+20} ${y+20}) rotate(${r*90})" href="./${name}.webp" x="-19" y="-17" width="${offsets.length*40-2}" height="34" preserveAspectRatio="none"/>`;
    }
    // Rounded deck sections joined by planks. The pennant tile is the rotation anchor.
    const colour = {elbow:'#e79c6a',hook:'#7caaa4',tee:'#b59cbb',step:'#ddad48'}[name];
    let wood='',trim='';
    base.forEach(([a,b],i)=>{
      wood+=`<rect x="${a+4}" y="${b+4}" width="32" height="32" rx="8"/>`;
      for (const [xx,yy] of base) if (xx===a+40&&yy===b || yy===b+40&&xx===a)
        wood+=`<rect x="${a+8}" y="${b+8}" width="${xx-a+24}" height="${yy-b+24}" rx="5"/>`;
      const detail = i===0 ? '<path fill="#fff1bf" d="M11 32l3-5h11l3 5Z"/><path d="M16 28V8" stroke-width="2"/><path fill="#c8533d" d="M16 9q6-4 15 1l-3 4 3 4q-9-3-15 1Z"/>':
        i===1 ? '<rect x="10" y="9" width="20" height="22" rx="4" fill="#ffe9bf"/><path d="M10 23h20M14 13h12m-12 4h12"/><path d="M14 27h2m5 0h3" stroke-width="2"/>':
        '<circle cx="20" cy="20" r="9" fill="none" stroke-width="5.8" stroke="#9d5036"/><circle cx="20" cy="20" r="9" fill="none" stroke-width="5.8" stroke="#fff2c7" stroke-dasharray="7 7.14"/>';
      trim+=`<g transform="translate(${a} ${b})" stroke="#795536" stroke-width="1.2"><rect x="6" y="6" width="28" height="28" rx="6" fill="none" stroke="#fff1ba"/><path d="M7 30l3 3M31 8l2 2" opacity=".6"/>${detail}</g>`;
    });
    return art+`<g fill="#b28b5e" stroke="#6f523a" stroke-width="3.2">${wood}</g><g fill="${colour}">${wood}</g>`+trim;
  }

  function icon(board,i,r) {
    const xs=board.offsets(i,r).map(p=>p[0]), ys=board.offsets(i,r).map(p=>p[1]);
    const left=Math.min(...xs);
    return `<svg aria-hidden="true" viewBox="${left*40} 0 ${(Math.max(...xs)-left+1)*40} ${(Math.max(...ys)+1)*40}">${ship(board,i,r,0,0)}</svg>`;
  }

  function marker(cell,n,kind,animate) {
    const color={miss:'#46757d',hit:'#b0462f',sunk:'#344d52',note:'#72522f'}[kind];
    const shape=kind==='miss'
      ? '<ellipse cx="20" cy="21" rx="13" ry="10" stroke="#61898c" fill="#fffcf0" fill-opacity=".8" stroke-dasharray="8 3 4 2"/>'
      : '<circle cx="20" cy="20" r="13" fill="#ffefd3" stroke="currentColor" stroke-width="1.4"/><circle cx="20" cy="20" r="11" fill="none" stroke="currentColor" opacity=".5"/>';
    const detail=kind==='note'?'<path d="M13 11q11-9 15 0t-7 11v2m0 6v1" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>':
      shape+`<use href="#${kind}-icon" x="8" y="8" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<g transform="translate(${cell%n*40} ${Math.floor(cell/n)*40})" color="${color}"><g class="${animate?'stamp':''}">${detail}</g></g>`;
  }
  return {gull,ship,icon,marker};
})();
