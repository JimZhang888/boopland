/* Hand-drawn vector artwork made for this game. */
(function(){
 'use strict';

 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const line='fill="none" stroke="#58614f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
 function umbrella(x,y,small=false){return `<g transform="translate(${x} ${y}) scale(${small?.52:1})"><image href="./piece.webp" x="-43" y="-44" width="86" height="90" pointer-events="none"/></g>`;}
 function lantern(x,y,lit){return `<g transform="translate(${x} ${y})"><path d="M-8-9Q-11 0-7 12H8Q12 1 8-9Z" fill="${lit?'#e9cd89':'#e5d8bb'}" stroke="#58614f" stroke-width="1.5"/><path d="M-9-9H9M-9 12H9M-4-10q0-10 8 0M0-6v15" ${line}/>${lit?'<path d="M-15-4l-5-2M15-4l5-2M0-20v-5M-13 15l-3 4M13 15l3 4" stroke="#baa15f" fill="none"/>':''}</g>`;}
 function person(p,x,s,sheltered){
  const wet=s?.people[p]?.wet,known=s?.people[p]?.knows;
  const portrait='./actor-'+p+(wet?'-wet':'')+'.webp';
  return `<g transform="translate(${x} 112)">
    <ellipse cy="25" rx="23" ry="3" fill="#97704e33"/>
    <image href="${portrait}" x="-32" y="-61" width="64" height="86" preserveAspectRatio="xMidYMax meet"/>
    ${wet?'<path d="M-25-32l-2 6M25-28l-2 6M-6 1l-2 6M9-3l-2 6" stroke="#7e9eac" stroke-width="2"/>':''}${known?'<g transform="translate(22 -51)"><path d="M-4-5h8v9h-8zM-2-2h4M-2 1h3" fill="#f2ebd3" stroke="#8e9278" stroke-width="1"/></g>':''}${s?.lantern.owner===p?lantern(27,7,s.lantern.lit):''}${!sheltered&&s?.umbrella===p?umbrella(-24,-16,true):''}</g>`;
 }
 const backgrounds={
 umbrella:`<g stroke="#876b51" stroke-width=".95" stroke-linejoin="round">
   <path fill="#f1dfba" d="M22 81V35L56 18L92 35V81Z"/><path fill="#c88260" d="M15 39Q35 27 56 12L100 38L93 42L56 23L22 43Z"/>
   <path fill="#afc4ab" d="M30 79V47H55V79M64 46H83V64H64Z"/><path fill="none" d="M73 46v17M64 54h19M26 81h61M30 41h20M32 72v-7M51 50v9M17 39l39-23 41 22"/>
   <circle cx="50" cy="64" r="1.5" fill="#d3a253"/>
   <path fill="#dfad72" d="M154 53l15-9 30 3 2 33-45 3Z"/><path fill="#fcdb98" d="M153 53l32 3 14-9-30-3Z"/><path fill="#b98c5e" d="M185 56l14-9 2 33-15 3Z"/>
   <path fill="#fff4d1" d="M162 60l15 1-1 9-14-1Z"/><path d="M157 76l20 1m-14-12h9m17-4 7-4m-4 16 5-3" fill="none"/>
 </g>`,
 rain:`<path fill="#bfd1d8" opacity=".36" d="M0 0H220V128Q100 137 0 127Z"/>
   <path fill="#a8c6cc" opacity=".54" d="M13 129q14-6 45 0t54-1q34-6 90 2-28 8-70 5t-82 1q-36 1-37-7"/>
   <path stroke="#eff8f4" d="M17 129h28m108 4h36M29 124l-4-4m7 4 4-5m153-5 4-4m-6 3-2-3"/>
   <path d="M19 20l-6 13m24-24-8 16m-2 27-6 14m25-31-6 14m-1 25-8 16m-9 3-6 14M184 9l-6 12m29 0-7 16m-13 7-8 17m25-1-5 11m-11 5-9 20m31 0-7 14M61 7l-4 9m95-12-3 9" stroke="#7194a1" stroke-linecap="round" stroke-width="1.4"/>`,
 gift:'<path d="M26 65q13-14 26 0M170 62q18-11 33 1" fill="#dce4d1"/><path d="M93 53h31m-8-7 8 7-8 7" fill="none" stroke="#8a987b" stroke-dasharray="3 3"/>',
 tea:'<path d="M21 68V17h58v51M17 17h66M28 24h44v25H28Z" fill="#e9dfc7" stroke="#a7a28a"/><path d="M29 23l22 26M51 23 29 49M31 59h35M152 49h28v14q-13 7-28 0Zm28 1q17-1 8 11h-8M158 40q-7-6 0-13M171 40q-7-6 0-13" fill="none" stroke="#9e9b81"/>',
 bench:'<path d="M45 61h127v7H45zM52 41h113v14H52zM57 67v10M160 67v10" fill="#d6c8ad" stroke="#8d927d"/><path d="M183 59V20M183 39q-20-9-12-17q16-5 12 17M185 29q22-17 26-5q-1 13-26 5" fill="#cbd9bf" stroke="#93a184"/>',
 rumor:'<path d="M77 29q5-18 27-11h33q18 3 13 20q-2 14-25 9l-12 8 1-10H91q-16 0-14-16Z" fill="#e6d5ca" stroke="#b5a598"/><path d="m106 23-5 12 12-2-4 10M125 23v10m0 7v1" fill="none" stroke="#a17e6d" stroke-width="2"/>',
 archive:'<path d="M22 64V14h62v50M28 36h49M28 57h49M30 19v13h7V19zm13 0v13h9V19zm17 0v13h10V19zM30 42v11h9V42zm17 0v11h13V42z" fill="#e3dcc5" stroke="#a1a18b"/><path d="M139 47V20q19-7 35 0q19-7 33 0v28q-17-6-33 0q-17-7-35-1ZM174 20v28" fill="#f4efdb" stroke="#9ea58b"/><path d="M144 27h21M144 32h20M181 27h17M181 32h17" stroke="#b1b49f"/>',
 apology:'<path d="M105 43Q88 29 99 23q9-4 12 4q6-10 14-5q13 9-20 28" fill="#d9bcad" stroke="#aa9783"/><path d="M53 50q10-15 23-4M147 44q10-8 20 4" fill="none" stroke="#b3bca0"/>',
 workshop:'<path d="M28 65V22h53v43M24 22l31-15 30 15M34 28h11v12H34zM61 28h11v12H61zM145 51h57v9h-57zM151 60v17M197 60v17M158 40l12-14m-4-2 7 7M181 35l13 7" fill="#dce3d0" stroke="#929d80"/>',
 handoff:'<path d="M90 43h37m-7-7 7 7-7 7" fill="none" stroke="#989b7c" stroke-width="2"/><path d="M32 66q8-21 21 0M169 64q16-15 29 1" fill="#dce4d1"/>',
 festival:'<path d="M0 16q110 35 220 0M0 19q110 36 220 0" fill="none" stroke="#a0a78d"/><path d="M19 23v13m43 0v12m48-7v13m48-18v12m43-25v13" fill="none" stroke="#a0a78d"/>'
 };
 function draw(f,s,names){
  if(!f)return `<svg viewBox="0 0 220 145" aria-hidden="true"><image href="../../assets/paper-play/botany.webp" width="220" height="145" preserveAspectRatio="xMidYMid slice" opacity=".34"/><path d="M43 115q67-9 135 0M51 111q59-8 121 0" ${line} opacity=".25"/><g transform="translate(106 68) rotate(-9) scale(1.25)"><g transform="translate(29 14) rotate(35)" stroke="#99754e" stroke-linejoin="round"><path fill="#ecc581" d="M0 0v-36h5V0L2.5 8Z"/><path fill="#c17b5b" d="M0-36v-4h5v4Z"/><path fill="#74523a" d="M1.4 5h2L2.5 8Z"/></g><path d="M-17-22h31l10 10v35h-41Z" fill="#eeeee2" stroke="#bdc7af"/><path d="M14-22v12h10M-9-5h22M-9 3h18M-9 11h13" stroke="#b1bea4" fill="none"/></g><path d="M94 87q11 5 24 0" ${line} opacity=".4"/></svg>`;
  const cast=f.cast||[],one=cast.length===1,top=backgrounds[f.scene]||'';
  let special=f.scene==='festival'?[22,64,110,156,198].map((x,i)=>lantern(x,i===2?54:i===1||i===3?49:36,!!s?.lantern.lit)).join(''):'';
  // Only the owner in this frame can shelter the pair.
  const sheltered=f.scene==='rain'&&cast.includes(s?.umbrella);
  if(sheltered)special=`<g stroke="#864d39" stroke-linecap="round" stroke-linejoin="round">
    <path d="M110 8v10" stroke-width="2.4"/>
    <path transform="${s.umbrella===cast[1]?'translate(220 0) scale(-1 1)':''}" d="M110 42L78 101q-6 11 3 12" fill="none" stroke-width="2.5"/>
    <path d="M34 52Q53 15 109 12Q163 13 186 52Q170 44 156 52Q136 44 110 52Q85 44 64 52Q50 45 34 52Z" fill="#de7655" stroke-width="1.4"/>
    <path d="M64 52Q73 20 109 12Q84 21 84 48Q74 48 64 52" fill="#ed9772" stroke="none"/>
    <path d="M110 52L109 12Q145 19 156 52Q136 44 110 52" fill="#cb634b"/>
    <path d="M64 52Q73 20 109 12M180 48Q154 17 109 12" fill="none"/>
    <path d="M52 39Q63 26 86 21m-12 19 4-6m7-4 4-4m56 2 7 9m5 0 4 6" stroke="#ffcca0" fill="none"/>
  </g>`;
  const relation=cast.length===2&&s&&StoryEngine.friends(s,...cast);
  return `<svg viewBox="0 0 220 155" aria-hidden="true"><path d="M9 131q102-9 203 0M14 134q97-8 192-1" fill="none" stroke="#c0c7b3"/><path d="M5 70q105-9 210 0" fill="none" stroke="#e3e4d5"/><image href="../../assets/paper-play/vale.webp" width="220" height="155" preserveAspectRatio="none" opacity=".35"/>${top}${special}${cast.map((p,i)=>person(p,one?110:i?150:70,s,sheltered)).join('')}${relation?'<path transform="translate(0 5)" d="M106 76q-8-8-3-11q6-2 8 3q4-6 9-2q4 5-9 13Z" fill="#cfb0a3" stroke="#ae9384"/>':''}${cast.map((p,i)=>`<text x="${one?110:i?150:70}" y="153" text-anchor="middle" fill="#4e5a47" font-family="Segoe UI,Microsoft YaHei,sans-serif" font-size="10">${esc(names[p])}</text>`).join('')}</svg>`;
 }
 window.StoryArt={draw,esc};
})();
