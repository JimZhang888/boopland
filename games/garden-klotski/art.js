(function(root){
'use strict';
const svg=(w,h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><g stroke="#626951" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
function leaf(x,y,r=0,color='#a3b49a'){return `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0Q-17-20-6-29Q10-20 0 0Z" fill="${color}"/><path d="M0-2-5-23" fill="none" stroke-width=".7"/></g>`;}
function flower(x,y,color='#d5a8a6',scale=1){return `<g transform="translate(${x} ${y}) scale(${scale})" stroke-width="1"><path d="M0 4q-3 12 1 22" fill="none"/>${leaf(0,22,70,'#a6b396')}<g fill="${color}"><ellipse rx="5" ry="8" cy="-5"/><ellipse rx="5" ry="8" cy="-5" transform="rotate(72)"/><ellipse rx="5" ry="8" cy="-5" transform="rotate(144)"/><ellipse rx="5" ry="8" cy="-5" transform="rotate(216)"/><ellipse rx="5" ry="8" cy="-5" transform="rotate(288)"/></g><circle r="3.4" fill="#e0c17d"/></g>`;}
function panda(){return `<ellipse cx="101" cy="162" rx="62" ry="12" fill="#b4b797" opacity=".28" stroke="none"/><g class="tail"><path d="M128 116C184 94 185 165 149 163C130 162 128 146 140 141" fill="#b87b59" stroke="#765d48" stroke-width="2"/><path d="M153 115q14 6 18 16m-28-7q16 8 19 23m-25-12q6 13 14 22" fill="none" stroke="#e5b78d" stroke-width="9"/></g><ellipse cx="96" cy="128" rx="43" ry="37" fill="#825f4f" stroke="#765d48" stroke-width="2"/><path d="M62 142q-15 18 4 23q20 0 18-17M105 146q-3 18 14 18q17-4 8-20" fill="#69564b"/><path d="M64 68Q40 38 45 31Q66 26 80 47M121 47q24-24 35-14q7 17-13 38" fill="#b67c5f" stroke="#765d48" stroke-width="2"/><path d="M57 42l14 14-15 8M141 43l-13 14 15 6" fill="#eee0ca" stroke="none"/><path d="M50 65Q58 44 99 43Q137 43 146 69L149 91Q141 122 100 125Q60 124 48 96Z" fill="#c28b69" stroke="#765d48" stroke-width="2"/><path d="M49 82q16-21 36-1l15 15 17-16q19-19 32 3l-1 16q-15 24-49 24Q65 123 49 98Z" fill="#f1e6d3" stroke="none"/><path d="M73 79q8-6 14 0M116 79q8-6 14 0" stroke="#6f5646" stroke-width="7" fill="none"/><g class="eyes" fill="#494b40" stroke="none"><ellipse cx="80" cy="88" rx="3.4" ry="4.8"/><ellipse cx="121" cy="88" rx="3.4" ry="4.8"/></g><path d="M94 99q6-5 13 0q-6 9-13 0" fill="#65574b" stroke="none"/><path d="M101 104v5m-9-1q8 8 16 0" fill="none"/><ellipse cx="68" cy="101" rx="8" ry="4" fill="#dbb09b" stroke="none"/><ellipse cx="134" cy="101" rx="8" ry="4" fill="#dbb09b" stroke="none"/><path d="M74 129q-11 14 4 15m36-14q14 12-3 15" fill="none" stroke="#65574b" stroke-width="8"/>${leaf(99,150,28,'#a8b898')}${leaf(98,148,-48,'#bac7a5')}<path d="m97 151 5-24" fill="none"/><path d="M69 65q6-6 13-5m38 0q6 0 11 5" fill="none" stroke="#e9c4a1" stroke-width="3"/><path d="m55 89 5-4m-3 9 7-5m70-4 6 4m-7 0 6 5M92 55l7-4m-4 9 10-6m43 86 7 2" fill="none" stroke="#8d654e" stroke-width=".8" opacity=".6"/>`;}
function pandaSprite(){return `<ellipse cx="101" cy="164" rx="65" ry="9" fill="#79694f" opacity=".17" stroke="none"/><image href="red-panda.webp" x="21" y="20" width="158" height="148"/>`;}
const woods=[['#b1b89b','#858e71','#e7c58c'],['#d4a789','#b17e64','#e8b8aa'],['#d6be94','#a58c67','#c8d9d4']];
function piece(w,h,id,painted=false){
  const W=w*100,H=h*100,[wood,edge,bloom]=woods[id%woods.length];
  let art=`<rect x="6" y="10" width="${W-12}" height="${H-14}" rx="10" fill="#675840" opacity=".18" stroke="none"/>
    <path d="M14 6Q${W/2} 4 ${W-14} 6Q${W-5} 7 ${W-5} 16L${W-7} ${H-14}Q${W-8} ${H-7} ${W-17} ${H-7}L15 ${H-7}Q7 ${H-7} 6 ${H-17}L5 17Q4 8 14 6Z" fill="${id===0?'#ead7aa':wood}" stroke="#73674f" stroke-width="1.45"/>
    <path d="M12 ${H-19}Q${W/2} ${H-17} ${W-10} ${H-20}L${W-13} ${H-10} 16 ${H-9}Z" fill="${id===0?'#c7ac78':edge}" stroke="none"/>
    <path d="M15 12Q${W/2} 9 ${W-15} 12M11 17l1 ${H-40}" fill="none" stroke="#fff5dc" opacity=".7" stroke-width="1.15"/>`;
  if(id===0){
    art+=`<path d="M21 33Q99 25 179 33M22 173Q99 181 178 174" fill="none" stroke="#9f8158" stroke-dasharray="3 5" opacity=".63"/>${painted?pandaSprite():panda()}`;
  }else if(w===1&&h===1){
    art+=`<ellipse cx="50" cy="75" rx="29" ry="7" fill="#665743" opacity=".16" stroke="none"/>
      <path d="M28 52Q50 49 73 52l-7 24q-15 5-31 0Z" fill="#b88265" stroke="#755e49"/><path d="M27 49q24-5 46 0l-1 8q-23 3-44 0Z" fill="#d8a486" stroke="#755e49"/>
      <path d="m36 62 3 11m4-12 1 11m17-10-1 8" stroke="#f1c8ab" stroke-width=".75" opacity=".8"/>${flower(49,29,bloom,.79)}${leaf(47,49,-54)}${leaf(53,50,47)}`;
  }else{
    art+=`<path d="M22 21Q${W/2} 17 ${W-22} 21L${W-20} ${H-30}Q${W/2} ${H-25} 21 ${H-30}Z" fill="#a4a17c" stroke="#786d53" stroke-width="1.2"/>
      <path d="M24 24Q${W/2} 20 ${W-24} 24M24 ${H-30}Q${W/2} ${H-27} ${W-23} ${H-31}" fill="none" stroke="#ece6bd" opacity=".58"/>`;
    const count=Math.max(w,h);
    for(let i=0;i<count;i++){
      const x=w===1?50:46+i*(W-92)/(count-1);
      const y=w===1?42+i*(H-88)/(count-1):H/2-7;
      art+=`<path d="M${x-24} ${y+10}l7-4m28 15 8-4m-35 3 5-2" fill="none" stroke="#e9d9ab" stroke-width=".9" opacity=".75"/>${leaf(x-4,y+21,-52,'#a8b69a')}${leaf(x+4,y+19,50,'#bdc6a2')}${flower(x,y,bloom,.89)}`;
    }
  }
  art+=`<path d="M17 ${H-13}q12-3 25-1m${W-92} 0q15 2 29-1M17 17l-1 6m${W-33}-7 1 7" stroke="#f9ecd1" fill="none" stroke-width=".75" opacity=".62"/>`;
  return svg(W,H,art);
}
function gate(){return svg(200,76,`<path d="M20 69V39Q20 5 99 6Q180 5 180 39V69M29 67V40Q30 15 99 15Q170 14 171 40V67" fill="none" stroke="#9a7c58" stroke-width="5"/><path d="M22 61h6m-7-11h8m-8-12 9 1m-4-11 8 3m2-13 5 5m9-12 4 6m59-10-1 9m33-5-4 7m21 1-5 5m17 4-7 4m12 5-8 1m8 11-9 1m9 10h-8" fill="none" stroke="#78664c" stroke-width="1.2"/><path d="M39 62h121M51 69h99" fill="none" stroke="#bdbaa1" stroke-dasharray="3 5"/>${leaf(29,55,-42)}${leaf(176,55,62)}${flower(37,23,'#d1aaa8',.65)}${flower(166,23,'#d1aaa8',.65)}<path d="M99 34v18m-7-6 7 7 7-7" fill="none" stroke="#5d7254" stroke-width="2.5"/>`);}
root.GardenArt={svg,leaf,flower,panda,pandaSprite,piece,gate};if(typeof module==='object')module.exports=root.GardenArt;
})(globalThis);
