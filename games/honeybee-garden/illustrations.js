/* Original pencil & wash shapes, shared between the garden and its cover. */
const BeeArt=(()=>{
 const tones=['#ed948a','#f6c263','#92b8cf','#c1a6cb','#efaa74','#95c7ae','#a8a1cd','#db92aa','#89bec3','#e4b684','#d36f79','#7baf90','#f1b733'];
 const ink='#745037';
 const circle=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
 function flower(i) {
   const n=[5,12,6,4,8,7,10,9,6,14,5,7,11][i],c=tones[i];
   let petals='';
   for(let j=0;j<n;j++){
    let w=1.13*7/n,rot=360*j/n+(j%3)*1.6;
    const shape=i%3===0?'M0 -4 C-23 -18 -9 -36 0 -29 C14 -36 19 -16 0 -4Z':
     i%3===1?'M0 -3 C-6 -5 -18 -23 0 -33 C13 -24 12 -13 0 -3Z':'M0 -4 C-15 -11 -14 -28 -2 -31 C13 -31 17 -12 0 -4Z';
    petals+='<g transform="rotate('+rot+') scale('+w+' '+(1-.03*(j%3))+')"><path d="'+shape+'" fill="'+c+'" stroke="#986b53" stroke-width=".85"/><path d="M-6 -22Q-5 -17 0 -11L-2 -21M3 -18L5 -24" stroke="#fffae9" stroke-width="1.5" opacity=".45" fill="none"/></g>';
   }
   return '<g id="flower'+i+'" stroke="#778353" stroke-linejoin="round" stroke-linecap="round"><path fill="#a7ba78" d="M1 23Q-17 11 -35 22Q-23 36 1 26Q27 34 34 11Q12 10 1 23Z"/><path d="M-26 23Q4 22 1 32M0 29L27 16" stroke="#718754" fill="none"/>'+petals+
    '<g stroke="#a07338" stroke-width="1.1">'+circle(0,0,10.6,i===12?'#bd843e':'#ffda79')+
    '<path d="M-9 3Q0 11 9 2Q2 15 -9 5" fill="#de9c54" stroke="none"/>'+
    Array.from({length:9},(_,k)=>'<path d="M0 -7l1 1" transform="rotate('+40*k+')" stroke="#ad7437" stroke-width="1.7"/>').join('')+
    '<path d="M-5 -3q4 -5 9 -2" stroke="#fff4bc" stroke-width="2" fill="none"/>'+circle(0,1,2,'#dea357')+'</g></g>';
 }
 function bee(i){
   const color=['#f8c04e','#ee9379','#89b9c4'][i];
   return `<g id="bee${i}" stroke="${ink}" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">
   <g fill="#fcf9e9" stroke="#a27550" stroke-width="1.2">
   <path d="M-5 -10C-26 -8 -36 -39 -19 -36C-9 -34 -5 -20 -5 -10Z" fill="#e3eef0"/>
   <path d="M-6 -10C-13 -31 -2 -47 7 -38C17 -25 -2 -11 -6 -10Z"/>
   <path d="M-6 -12Q-8 -23 2 -31M-9 -14L-22 -28" fill="none" stroke="#bfcecd"/>
   </g>
   <path d="M-24 10L-36 7L-25 4Z" fill="#6a4437"/>
   <path d="M-31 6C-31 -13 4 -24 15 -5C26 22 -23 30 -31 6" fill="${color}"/>
   <path d="M-17 -10Q-25 6 -11 19L-18 18Q-30 8 -24 -6ZM-5 -15Q-13 7 4 18L-3 19Q-19 4 -12 -13" fill="#805136" stroke="#805136"/>
   <path d="M-26 11Q-13 19 7 11Q-3 25 -23 15Z" fill="#985336" opacity=".22" stroke="none"/>
   <path d="M6 -14Q2 -23 -3 -25M18 -14Q16 -26 21 -27" stroke-width="1.8" fill="none"/>
   <g fill="#84563b"><circle cx="-4" cy="-25" r="2.3"/><circle cx="22" cy="-27" r="2.3"/></g>
   <path d="M-1 -6C5 -23 29 -22 33 -3Q39 16 14 17Q-4 17 -1 -6Z" fill="#ffdc92"/>
   <path d="M2 -3Q8 -9 17 -5Q33 -12 32 3C33 16 4 21 2 3Z" fill="#fff1ce" stroke="none"/>
   <path d="M5 -9Q9 -15 16 -15M-28 1l2 -3" stroke="#fff0be" stroke-width="2.7" fill="none"/>
   <g stroke="none" fill="#f2a28e"><ellipse cx="5" cy="6" rx="4.8" ry="2.6"/><ellipse cx="29" cy="5" rx="4" ry="2.4"/></g>
   <g fill="#593e32" stroke="none"><ellipse cx="10" cy=".2" rx="2.1" ry="3.25"/><ellipse cx="25" cy="-.3" rx="2" ry="3.2"/>
   ${circle(10.5,-1,.9,'#fff')}${circle(25.6,-1.4,.8,'#fff')}</g>
   <path d="M15 5Q18 9 21 5" fill="none"/>
   <path d="M-6 11Q-14 17 -18 23M9 16Q4 23 10 22L15 18" fill="#885038" stroke-width="2.5"/>
   <path d="M-26 20Q-23 14 -19 17Q-14 14 -13 19Q-8 24 -15 26Q-18 31 -22 27Q-29 26 -26 20Z" fill="#ffca57" stroke="#b87b34"/>
   <path d="M-23 20l3 -1M-17 21l1 1M-23 24h1" fill="none" stroke="#fff0a0"/>
   ${i===2?'<path d="M10 -17L8 -27L14 -22L18 -30L22 -22L29 -26L25 -16Z" fill="#ffd367"/>':''}</g>`;
 }
 const hive=`<g id="hive" stroke="#896139" stroke-width="1.15" stroke-linejoin="round" stroke-linecap="round">
 <ellipse cx="-2" cy="35" rx="50" ry="7" stroke="none" fill="#bf9254" opacity=".18"/>
 <path d="M-36 26l3 12h6l3 -12M22 28l2 10h7l3 -12" fill="#b9895b"/>
 <path d="M-45 24Q-48 28 -44 32L45 31Q48 26 43 24Z" fill="#d8ac77"/>
 <path d="M-8 -22Q-16 -44 -2 -45Q13 -46 7 -23Z" stroke-width="5" fill="none"/>
 ${[23,32,38,41,42].map((w,k)=>'<g transform="translate(0 '+(-26+k*11)+')"><path d="M-'+w+' 3Q-'+w+' -10 -1 -10 Q'+w+' -10 '+w+' 3Q'+w+' 12 0 9Q-'+w+' 12 -'+w+' 3Z" fill="'+(k%2?'#efb052':'#f7c462')+'"/><path d="M-'+(w-5)+' 3Q0 10 '+(w-5)+' 3" fill="none" stroke="#ce8b46" stroke-width="3"/><path d="M-'+(w-7)+' -2q3 -4 12 -4" stroke="#ffe195" fill="none" stroke-width="2.5"/><path d="M'+(w-7)+' 1l3 -4m-7 5l3 -5" stroke="#bd8448" fill="none" stroke-width=".8"/></g>').join('')}
 <path d="M-12 21V10C-12 -9 13 -9 13 10V22Z" fill="#7f5037" stroke="#a16b3a" stroke-width="3"/>
 <path d="M-16 21Q-19 24 -16 26H17Q20 23 16 21Z" fill="#e1b987"/>
 <path d="M-2 -27Q-16 -47 -25 -39Q-28 -26 -2 -27M-2 -27Q10 -46 21 -43Q23 -26 -2 -27" fill="#8ea876" stroke="#627a52"/>
 <path d="M-16 -36L-2 -27L14 -38" stroke="#61784b" fill="none"/>
 </g>`;
 const jar=`<g id="jar" stroke="#895a35" stroke-width="1.65" stroke-linejoin="round"><path d="M-11 -14V-9Q-17 -6 -16 11Q-16 18 0 18Q16 18 16 11Q17 -7 11 -9V-14Z" fill="#fff3c9"/><path d="M-13 -3Q0 0 13 -3V11Q12 15 0 15Q-13 15 -13 11Z" fill="#f1b343" stroke="none"/><path d="M-14 -13Q-16 -20 -11 -20H11Q16 -19 14 -13L10 -10L4 -13L0 -10L-6 -13L-11 -10Z" fill="#e58f72"/><path d="M-11 -10H11M-11 1V8" stroke="#ffefc7" stroke-width="2.7"/><path d="M0 9Q-11 2 0 2Q10 2 0 9Z" fill="#fff5c8"/></g>`;
 const drop='<path id="drop" d="M0 -10Q14 7 0 8Q-14 7 0 -10Z" fill="#f6bd46" stroke="#995e28" stroke-width="1.5"/>';
 const defs='<defs>'+tones.map((_,i)=>flower(i)).join('')+[0,1,2].map(bee).join('')+hive+jar+drop+'</defs>';
 const use=(icon,x=0,y=0,s=1,r=0)=>'<use href="#'+icon+'" transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')"/>';
 const icon=(name,size,box=40)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="-'+box+' -'+box+' '+box*2+' '+box*2+'">'+use(name)+'</svg>';
 return {defs,use,icon,tones};
})();
if(typeof module!=='undefined')module.exports=BeeArt;
