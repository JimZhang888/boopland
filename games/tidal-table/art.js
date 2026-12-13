(function(){
  'use strict';
  const ink='#52645a',paper='#fbf5df';
  const buildings = [
    ['table', 76, 20], ['kitchen', 119, 19], ['garden', 76, 22],
    ['dock', 110, 16], ['lantern', 109, 16], ['tea', 119, 24]
  ];
  const buildingSymbols = buildings.map(([name, height, baseline]) =>
    `<symbol id="a-${name}" viewBox="-55 -110 110 135"><image href="./buildings/${name}.webp" x="-47" y="${baseline - height}" width="94" height="${height}" preserveAspectRatio="xMidYMax meet" /></symbol>`
  ).join('');
  const defs=`<defs><pattern id="dock-grain" width="1" height="1" patternContentUnits="objectBoundingBox"><image href="../../assets/paper-play/oak.webp" width="1" height="1" preserveAspectRatio="none"/></pattern>
  <pattern id="grain" width="71" height="63" patternUnits="userSpaceOnUse"><path d="M3 6h2m13 22h1m23-16h2m8 34h1M9 52h2m48-48h1M35 59h2" stroke="#6a7b66" stroke-opacity=".16" stroke-width=".8"/></pattern>
  <pattern id="planks" width="30" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width="30" height="14" fill="#e4d3ac"/><path d="M0 13h30m-24-8q5-.8 10 0m5 4q4 1 8 0M7 7q3-1 6-.1m5-6 10 .4" fill="none" stroke="#8e7651" stroke-width=".75" opacity=".66"/></pattern>
  ${buildingSymbols}
  <symbol id="a-fish" viewBox="0 0 40 36"><path d="M6 18Q19 2 31 18 19 33 6 18Zm1 0L1 10v16Z" fill="#9cbcb5" stroke="${ink}" stroke-width="1.5"/><circle cx="26" cy="16" r="1.7" fill="${ink}"/><path d="m18 8-4-5m5 25-4 4M21 11q-6 6 0 14" fill="none" stroke="${ink}" stroke-width="1.2"/></symbol>
  <symbol id="a-veg" viewBox="0 0 40 36"><path d="M20 32Q-4 20 7 11q0-13 13-4 15-13 16 3 10 14-16 22Z" fill="#9eB183" stroke="#647b58" stroke-width="1.4"/><path d="M20 31V11m0 13-9-9m9 7 9-9" fill="none" stroke="#647b58" stroke-width="1.4"/></symbol>
  <symbol id="a-rice" viewBox="0 0 60 50"><path d="M8 26h44Q48 49 30 48 12 47 8 26Z" fill="#cca777" stroke="${ink}" stroke-width="1.5"/><ellipse cx="30" cy="26" rx="22" ry="9" fill="#fbf4dd" stroke="${ink}" stroke-width="1.5"/><path d="M16 26q0-19 17-12 15-4 14 12" fill="#f5f0df" stroke="#c5c4a9"/><path d="m20 23 5 1m5-7 4 1m-4 9 4-1m4-6 3 2" stroke="#bcb896"/><path d="M10 25q-5-14 8-10 6-10 11 0-10 0-19 10Z" fill="#84a178" stroke="#657e5e"/></symbol>
  <symbol id="a-fishmeal" viewBox="0 0 60 50"><ellipse cx="30" cy="31" rx="27" ry="14" fill="#e6e7d3" stroke="${ink}" stroke-width="1.4"/><ellipse cx="30" cy="29" rx="22" ry="10" fill="#f8f4de" stroke="#a7ad91"/><path d="M13 28Q28 12 45 28 29 42 13 28Zm2 0-8-6v12Z" fill="#d6aa77" stroke="${ink}" stroke-width="1.5"/><path d="m26 21-4 12m11-14-4 14" stroke="#976f4f" stroke-width="2"/><circle cx="39" cy="26" r="1.5" fill="${ink}"/><path d="M38 19q8-14 14-3-8 8-14 3Z" fill="#a1b78c" stroke="#728562"/></symbol>
  <symbol id="a-soup" viewBox="0 0 60 50"><path d="M7 26h46Q48 48 30 47 12 48 7 26Z" fill="#a0b9af" stroke="${ink}" stroke-width="1.5"/><ellipse cx="30" cy="26" rx="23" ry="10" fill="#e4bd7e" stroke="${ink}" stroke-width="1.5"/><path d="m17 25 10-5 8 7-12 4Zm19-6 6-2 5 8-6 3Z" fill="#f4e6bc" stroke="#a48e5d"/><path d="m16 29 4-1m14 3 5-2m-8-10 4-2" stroke="#78926c" stroke-width="3"/><path d="M21 14q-7-6 0-12m17 12q-7-6 0-12" fill="none" stroke="#9caa91" stroke-width="1.4"/></symbol>
  </defs>`;
  function icon(type,cls=''){const id=type==='fishmeal'?'fishmeal':type;return `<svg class="${cls}" viewBox="${['fish','veg'].includes(type)?'0 0 40 36':['rice','fishmeal','soup'].includes(type)?'0 0 60 50':'0 0 110 135'}" aria-hidden="true"><use href="#a-${id}"/></svg>`;}
  function point(i){return {x:447+(i%5-Math.floor(i/5))*63,y:274+(i%5+Math.floor(i/5))*34};}
  const boat=`<g stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"><path d="m0 0 54 5-13 19-29-4Z" fill="#c7a17d"/><path d="m0 0 39-13 15 18-39 11Z" fill="#f0dfb9"/><path d="m12 2 25-9m-17 16 26-9" stroke="#b69b76"/><path d="M33-6v-46l27 32-27 3" fill="#fbf4dc"/><path d="m33-52-17 35 17 0" fill="#a3bcb0"/></g>`;
  function backdrop(){return `<rect width="1000" height="750" fill="#d8e4d8"/>
  <defs>
    <linearGradient id="mist-x"><stop stop-color="#d8e4d8"/><stop offset=".09" stop-color="#d8e4d8" stop-opacity="0"/><stop offset=".91" stop-color="#d8e4d8" stop-opacity="0"/><stop offset="1" stop-color="#d8e4d8"/></linearGradient>
    <linearGradient id="mist-y" x2="0" y2="1"><stop stop-color="#d8e4d8"/><stop offset=".075" stop-color="#d8e4d8" stop-opacity="0"/><stop offset=".92" stop-color="#d8e4d8" stop-opacity="0"/><stop offset="1" stop-color="#d8e4d8"/></linearGradient>
  </defs>
  <image href="./harbor-boop.webp" x="60" y="68" width="870" height="590" preserveAspectRatio="none" pointer-events="none"/>
  <rect x="60" y="68" width="870" height="590" fill="url(#mist-x)"/>
  <rect x="60" y="68" width="870" height="590" fill="url(#mist-y)"/>
  <g fill="none" stroke="#9bbeb8" stroke-width="1.3" stroke-linecap="round" opacity=".7" class="water-line"><path d="M22 406q25 7 51 0m13 55q38 8 69 0m-135 95q30 7 55 0m65 53q25 6 51 0m585-269q25 7 51 0m-4 87q40 7 69 0m-95 56q20 6 43 0m-153 96q40 9 72 0M443 666q25 7 51 0m40 33q19 5 39 0m-383 14q21 6 41 0m585-57q28 7 59 0m-1-112q25 7 51 0"/></g>
  <g class="bird" fill="none" stroke="#84938b" stroke-width="1.6" stroke-linecap="round"><path d="M355 111q8-9 16 0 8-9 16 0m40 24q5-6 11 0 5-6 11 0M625 85q8-9 16 0 8-9 16 0"/></g>
  <g transform="translate(112 500)"><g class="boat">${boat}</g></g><g transform="translate(819 464) scale(.7)"><g class="boat">${boat}</g></g>
  <!-- The rim follows the four outside corners of the 5 × 4 grid. -->
  <g stroke-linejoin="round" stroke-linecap="round" pointer-events="none">
    <path d="M194 404 449 268 765 438 511 580Z" fill="#395d5740"/>
    <path d="M211 395v30m76 11v35m129 32v38m89 8v39m155-108v37m85-89v39" stroke="#78644f" stroke-width="10"/>
    <path d="M207 395v28m76 10v36m129 30v40m89 9v38m155-110v38m85-88v38" stroke="#c4a27a" stroke-width="4"/>
    <path d="M187 376 447 235 770 410v18L510 568 187 394Z" stroke="#735e45" stroke-width="2" fill="#a9855e"/>
    <path d="M187 376 447 235 770 410 510 551Z" stroke="#826448" stroke-width="2" fill="url(#planks)"/>
    <path d="M188 380 510 555 769 414M192 390 509 562 767 421" fill="none" stroke="#f6d69c" stroke-width="2"/>
    <path d="M206 430q11 3 22-1m47 48q13 4 28-1m95 71q20 3 31-2m215-21 33-2m58-46q13 3 23-3" stroke="#f7f3d6" fill="none" stroke-width="2"/>
    <!-- Guests arrive over a short gangway on the near side. -->
    <path d="M519 551 589 513 669 561v8l-71 39-79-49Z" fill="#9a7e5d" stroke="#715f46" stroke-width="2"/>
    <path d="M519 551 589 513 669 561 598 600Z" fill="url(#planks)" stroke="#725f48" stroke-width="2"/>
    <path d="M527 555l69-37m-53 47 69-38m-53 48 69-38m-53 48 69-38m-53 48 69-38" fill="none" stroke="#937556" stroke-width="2"/>
    <path d="M530 553v-28l59 38v29m12-77v-27l57 37v30" fill="none" stroke="#80684c" stroke-width="5"/>
    <path d="M530 524q28 27 59 38m12-74q26 26 57 37" fill="none" stroke="#efd6a2" stroke-width="3"/>
  </g>
  <g transform="translate(698 540)"><path d="M-27 1q24-27 58-9L12 17Z" fill="#c2a37c" stroke="${ink}" stroke-width="1.6"/><path d="m-27 1 4 13 36 16L31-8 12 17Z" fill="#b38d68" stroke="${ink}" stroke-width="1.4"/><path d="m-13 6 24 10m-10-22 19 12" stroke="#e7d8b4" stroke-width="5"/><path d="m-17-3 30 46m-5-8 6 9" stroke="#6f7e68" stroke-width="2"/></g>
  <g stroke="${ink}" stroke-width="1.5"><path d="M330 304v-69m67 32v-69"/><path d="m322 240 69-39 13 24-69 38Z" fill="#fbf1d5"/><path d="m326 244 70-39" stroke="#b6c5a5"/></g>`;}
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function scene(s,t,selected,tool,moveFrom){let tiles='';
    for(let sum=0;sum<=7;sum++)for(let i=0;i<20;i++){if(i%5+Math.floor(i/5)!==sum)continue;const p=point(i),b=s.board[i];const buildType=moveFrom!==null?s.board[moveFrom]?.type:tool;const available=!b&&(buildType!=='dock'||i>=15);const cls=[selected===i?'cell-selected':'',buildType&&available?'valid':'',buildType&&!available?'invalid':''].join(' ');let label=t('cell',{n:i+1})+' · '+(b?t(b.type)+' '+t('level',{n:b.level}):t('empty'));
      tiles+=`<g data-cell="${i}" class="${cls}" role="button" tabindex="${i===0?0:-1}" aria-label="${escape(label)}" transform="translate(${p.x} ${p.y})"><path class="tile" d="M0-32 60 0 0 33-60 0Z" fill="${b?'#e6d9b9':'#ecdfc3'}" stroke="#95774d" stroke-width="1"/>
        <g pointer-events="none"><path d="M0-31 59 0 0 32-59 0Z" fill="url(#dock-grain)" opacity=".34"/>
        <path d="M-39-11L20 21M-20-21L40 11M-49 0l5 2m38 24 6 2" fill="none" stroke="#7a572d" opacity=".48"/></g>${!b?'<path d="M-6 0H6M0-6V6" stroke="#896f4a" stroke-width="2" opacity=".68"/>':''}${b?`<use class="building" href="#a-${b.type}" x="-53" y="-104" width="106" height="132"/>${b.level>1?`<g transform="translate(29 13)"><ellipse rx="15" ry="8" fill="#f9efd2" stroke="#b8a274"/><text text-anchor="middle" y="4" font-size="11" fill="#7c6843">${'★'.repeat(b.level-1)}</text></g>`:''}`:''}</g>`;
    }
    const w=window.TidalEngine.weather(s).id;
    const atmosphere=w==='rain'?`<g pointer-events="none"><rect width="1000" height="750" fill="#658b9a" opacity=".08"/><g stroke="#819f9f" stroke-width="1.2" opacity=".4">${Array.from({length:45},(_,i)=>`<path class="rain-drop" style="animation-delay:${i%7*.2}s" d="m${80+(i*137)%850} ${95+(i*83)%480}-6 15"/>`).join('')}</g></g>`:w==='golden'?'<rect width="1000" height="750" fill="#edc888" opacity=".13" pointer-events="none"/>':w==='festival'?`<g transform="translate(299 210)" pointer-events="none"><path d="M0 0Q190 110 380 0" fill="none" stroke="#728a73" stroke-width="2"/>${Array.from({length:12},(_,i)=>{const x=10+i*31,y=110*(x/380)*(1-x/380);return `<path d="m${x} ${y*2} 20 7-17 17Z" fill="${['#c89f88','#b1bf90','#ebd29d'][i%3]}" stroke="#889778" stroke-width=".8"/>`;}).join('')}</g>`:'';
    return `<svg viewBox="60 68 870 590" xmlns="http://www.w3.org/2000/svg" aria-label="${escape(t('sceneLabel'))}">${defs}${backdrop()}<text x="362" y="240" text-anchor="middle" transform="rotate(-29 362 240)" font-family="KaiTi,serif" font-size="15" fill="${ink}">${escape(t('shortTitle'))}</text>${tiles}<g id="guests-art" pointer-events="none"></g><g id="smoke-art" pointer-events="none"></g>${atmosphere}<rect x="60" y="68" width="870" height="590" fill="url(#grain)" pointer-events="none"/></svg>`;
  }
  function guests(s,progress){const tables=s.board.map((b,i)=>b?.type==='table'?i:-1).filter(i=>i>=0);let out='';const colors=['#b77f69','#7e9e91','#b6a16f','#a5a4b6','#859c6e','#c49e88'];tables.forEach((i,k)=>{const p=point(i);for(let n=0;n<2;n++){const delay=(k*2+n)*.035;if(progress<delay||progress>.96)return;const arrive=Math.min(1,(progress-delay)*9);const px=p.x+(n?34:-34),py=p.y+(n?-4:6);const x=600+(px-600)*arrive,y=570+(py-570)*arrive;out+=`<g transform="translate(${x} ${y})"><g class="guest-body" style="animation-delay:${k*.3}s"><ellipse cy="11" rx="10" ry="5" fill="#4b685b25"/><path d="M-8 7v-14q8-7 16 0V7" fill="${colors[(k*2+n)%colors.length]}" stroke="${ink}" stroke-width="1.2"/><circle cy="-15" r="7" fill="#eed7b3" stroke="${ink}" stroke-width="1.1"/><path d="M-7-18q7-11 14 0v2q-6-.3-8-2-1.5 2.7-5.5 3Z" fill="#655f50"/><path d="m-3-19 2-2m1 1 3 1m-5 7h.7m3.5-.5h.7m-2.2 2h.5" fill="none" stroke="#78664e" stroke-width=".8" stroke-linecap="round"/><path d="M-5-7q5 4 10 0m-3 3 2 8" fill="none" stroke="#e9d6b38a" stroke-width=".8"/><path d="m-5 8-2 5m12-5 2 5" stroke="${ink}" stroke-width="1.7"/></g></g>`;}
      if(progress>.2+k*.03&&progress<.89)out+=`<use href="#a-${['rice','fishmeal','soup'][s.recipe]}" x="${p.x-15}" y="${p.y-43}" width="30" height="25"/>`;
    });return out;}
  function smoke(s){return s.board.map((b,i)=>{if(b?.type!=='kitchen')return '';const p=point(i);return `<g transform="translate(${p.x-16} ${p.y-80})"><path class="smoke" d="M0 0q-11-10 0-18t0-18m14 38q-10-9 0-18" fill="none" stroke="#fffdf4" stroke-width="4" opacity=".7"/></g>`;}).join('');}
  window.TidalArt={defs,icon,scene,point,guests,smoke,escape};
})();
