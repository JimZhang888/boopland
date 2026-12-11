/* Hand-drawn vector artwork made for this game. */
(function(){
 'use strict';
 const colors={m:'#b4c8b5',n:'#dfc998',e:'#d9b6b2'};
 const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const line='fill="none" stroke="#58614f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
 function umbrella(x,y,small=false){return `<g transform="translate(${x} ${y}) scale(${small?.52:1})"><path d="M-34 4 Q-31-26 0-28 Q31-24 34 4 Q22-3 12 4 Q0-3-12 4 Q-24-3-34 4Z" fill="#b8c8b0" stroke="#58614f" stroke-width="1.5"/><path d="M0-28V28q0 12-10 8M-12 4q0-23 12-32M12 4q0-23-12-32 M-29 0q4-11 16-17m19-4 4 9m12-3 4 6" ${line}/></g>`;}
 function lantern(x,y,lit){return `<g transform="translate(${x} ${y})"><path d="M-8-9Q-11 0-7 12H8Q12 1 8-9Z" fill="${lit?'#e9cd89':'#e5d8bb'}" stroke="#58614f" stroke-width="1.5"/><path d="M-9-9H9M-9 12H9M-4-10q0-10 8 0M0-6v15" ${line}/>${lit?'<path d="M-15-4l-5-2M15-4l5-2M0-20v-5M-13 15l-3 4M13 15l3 4" stroke="#baa15f" fill="none"/>':''}</g>`;}
 function person(p,x,s){
  const wet=s?.people[p]?.wet,known=s?.people[p]?.knows;
  let hair=p==='m'?'<path d="M-13-28q-8-26 12-27q23-1 16 29l-8-3v-16q-9 7-16 3v13Z" fill="#7a8170"/>':p==='n'?'<path d="M-13-43q-3-14 10-14q5-8 11 0q14 0 9 17l-7-8q-13 8-23 5" fill="#8d826f"/>':'<path d="M-17-43q0-17 16-15q18-3 19 14Z" fill="#bd8e89"/><path d="M-19-42q19-5 39 0" stroke="#735e58" fill="none"/>';
  return `<g transform="translate(${x} 112)"><ellipse cy="25" rx="23" ry="3.2" fill="#a79b762d"/><path d="M-15-14Q-2-23 14-14l6 27-40 0Z" fill="${colors[p]}" stroke="#58614f" stroke-width="1.5"/><path d="M-8 12l-2 10-6 1M8 12l2 10 7 1M-15-8l-9 15M14-7l9 13" ${line}/>
    <path d="M-11-14q6 8 11 1 7 5 11-1m1 7 3 15M-11 9l9-1m5 0 8-.2" fill="none" stroke="#646653" stroke-width=".75" stroke-linecap="round" opacity=".57"/><ellipse cy="-35" rx="13" ry="16" fill="#f0ddc5" stroke="#58614f" stroke-width="1.4"/>${hair}<path d="M-10-47q5-5 10-5m2 2q5-.5 8 2m-13 12v2m9-2v2m-3 0 1 3-2 .4M-3-28q4 3 7-1" ${line}/>
    <path d="M-9-30h2m13 0h2" stroke="#c68778" stroke-width="2.5" stroke-linecap="round" opacity=".38"/>${p==='n'?'<path d="M-11-38h9v7h-9zm13 0h9v7H2zM-2-35h4" fill="none" stroke="#58614f" stroke-width="1.2"/>':''}${wet?'<path d="M-25-32l-2 6M25-28l-2 6M-6 1l-2 6M9-3l-2 6" stroke="#7e9eac" stroke-width="2"/>':''}${known?'<g transform="translate(22 -51)"><path d="M-4-5h8v9h-8zM-2-2h4M-2 1h3" fill="#f2ebd3" stroke="#8e9278" stroke-width="1"/></g>':''}${s?.lantern.owner===p?lantern(27,7,s.lantern.lit):''}${s?.umbrella===p?umbrella(-24,-16,true):''}</g>`;
 }
 const backgrounds={
 umbrella:'<path d="M45 62V26h58v36M41 27l33-20 33 20" fill="#e7ddc5" stroke="#8c917b"/><path d="M60 60V38h22v22M55 31h36" fill="none" stroke="#8c917b"/><path d="M151 64v-28h34v28M146 35h43M155 43h25M156 50h22" fill="#d6dfcc" stroke="#8c917b"/>',
 rain:'<path d="M30 28q-10-15 8-19q10-15 25-3q21-3 23 14q-1 12-24 10Z M137 24q-3-15 12-16q9-12 23-1q18-3 22 13q-3 12-23 7Z" fill="#dbe3e3" stroke="#a3afb0"/><path d="M29 41l-6 12M49 36l-6 12M73 41l-5 11M96 35l-5 12M134 39l-5 12M157 38l-5 12M183 40l-5 12M201 47l-4 9" stroke="#9db2b9"/>',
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
  if(!f)return `<svg viewBox="0 0 220 145" aria-hidden="true"><path d="M43 115q67-9 135 0M51 111q59-8 121 0" ${line} opacity=".25"/><g transform="translate(110 65) rotate(-9)"><path d="M-17-22h31l10 10v35h-41Z" fill="#eeeee2" stroke="#bdc7af"/><path d="M14-22v12h10M-9-5h22M-9 3h18M-9 11h13" stroke="#b1bea4" fill="none"/></g><path d="M94 87q11 5 24 0" ${line} opacity=".4"/></svg>`;
  const cast=f.cast||[],one=cast.length===1,top=backgrounds[f.scene]||'';
  let special=f.scene==='festival'?[22,64,110,156,198].map((x,i)=>lantern(x,i===2?54:i===1||i===3?49:36,!!s?.lantern.lit)).join(''):'';
  const relation=cast.length===2&&s&&StoryEngine.friends(s,...cast);
  return `<svg viewBox="0 0 220 155" aria-hidden="true"><path d="M9 131q102-9 203 0M14 134q97-8 192-1" fill="none" stroke="#c0c7b3"/><path d="M5 70q105-9 210 0" fill="none" stroke="#e3e4d5"/>${top}${special}${cast.map((p,i)=>person(p,one?110:i?150:70,s)).join('')}${relation?'<path d="M106 76q-8-8-3-11q6-2 8 3q4-6 9-2q4 5-9 13Z" fill="#cfb0a3" stroke="#ae9384"/>':''}${cast.map((p,i)=>`<text x="${one?110:i?150:70}" y="153" text-anchor="middle" fill="#4e5a47" font-family="Segoe UI,Microsoft YaHei,sans-serif" font-size="10">${esc(names[p])}</text>`).join('')}</svg>`;
 }
 window.StoryArt={draw,esc};
})();
