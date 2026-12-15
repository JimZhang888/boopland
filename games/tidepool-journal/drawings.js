/* Map signs and guide samples share the same pencil drawings. */
const ShoreArt = (() => {
  // Each trace is also the specimen in the field guide.
  const signs=['razorSign','cockleSign','crabSign','shrimpSign','hermitSign','cuttleSign'];
  const icons = {
    spring:'<path d="M47 35Q26 -4 8 28Q0 42 26 48Q-5 63 21 81Q35 89 46 69Q52 99 76 81Q93 67 69 54Q103 50 88 27Q81 15 65 28Q69 1 47 11Q33 21 47 35" fill="#ebae9d"/><circle cx="47" cy="48" r="11" fill="#f8db80"/>',
    summer:'<circle cx="50" cy="50" r="26" fill="#efbe55"/>'+Array.from({length:9},(_,i)=>'<path transform="rotate('+40*i+' 50 50)" d="M50 6v10" stroke-width="4"/>').join(''),
    autumn:'<path d="M12 85Q-2 36 39 23L90 8Q89 87 12 85" fill="#e19258"/><path d="M9 91L72 28M37 62V41M51 49L73 50" stroke-width="4"/>',
    winter:Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+' 50 50)" d="M50 4V50M37 13L50 25L63 13" stroke="#578191" stroke-width="6"/>').join(''),
    clock:'<circle cx="50" cy="54" r="37" stroke-width="5"/><path d="M36 6H64M50 6V17M50 29V54L69 62" stroke-width="6"/>',
    used: '<path d="M25 50l17 17 34 -37" stroke="#387468" stroke-width="8"/>',
    wave: '<path d="M7 57Q24 59 41 31Q62 5 84 30C51 25 58 64 92 55Q76 69 51 55Q32 70 7 57Z" fill="#7dbcb6" stroke="#387772" stroke-width="4"/>'+
      '<path d="M10 74Q28 85 49 74Q74 84 89 74" stroke="#387772" stroke-width="5"/>',
    foot: '<path d="M18 56C21 9 64 17 42 54L36 65ZM16 65l16 8q-5 20 -19 9ZM61 42C51 0 92 -5 81 32L77 46ZM60 51l16 6q-4 20 -17 11Z" fill="#a0734e" stroke="none"/>',
    flag: '<path d="M23 88L34 12Q49 6 62 17Q70 23 87 14L81 49Q65 56 53 46Q42 39 29 46" stroke="currentColor" stroke-width="6"/>',
    pin: '<path d="M50 90C-49 -13 149 -13 50 90Z" fill="#d8875d"/><circle cx="50" cy="40" r="12" fill="#fff6da"/>',
    arrow: '<path d="M12 50H86M61 21L89 50L60 79" stroke="currentColor" stroke-width="7"/>',
    back: '<path d="M84 50H16M42 22L13 50L42 78" stroke="currentColor" stroke-width="7"/>'
  };
  function render(name) {
    const cell=signs.indexOf(name);
    if(cell!==-1){
      const view=[cell%3*166,Math.floor(cell/3)*166,166,166].join(' ');
      return '<svg aria-hidden="true" viewBox="'+view+'" overflow="hidden">'+
        '<image href="art/traces.webp" width="498" height="332"/></svg>';
    }
    if (!icons[name]) return '<img alt="" src="'+Sketches.src(name)+'">';
    return '<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#77502f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
  }
  // The foamy edge moves with every spent minute. Pools mark wet sand.
  function sand() {
    let seed=43425;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    return '<svg preserveAspectRatio="none" viewBox="0 0 760 440" aria-hidden="true">'+
      Array.from({length:90},()=>{
        const x=rand()*760,y=rand()*440;
        return '<g transform="translate('+x+' '+y+') rotate('+rand()*40+')">'+
          Array.from({length:4},()=>'<ellipse cx="'+rand()*18+'" cy="'+rand()*10+'" rx="'+(rand()*2+.6)+'" ry="1.15" fill="'+(rand()<.5?'#fff9d7':'#a978404f')+'"/>').join('')+'</g>';
      }).join('')+'</svg>';
  }
  function surf() {
    const rim='M-30 50Q30 110 129 65T291 73Q370 114 427 62T596 38Q690 86 786 18';
    return '<svg preserveAspectRatio="none" viewBox="0 0 760 600" aria-hidden="true"><defs><linearGradient id="pool" x2="0" y2="1"><stop stop-color="var(--foam)"/><stop offset=".4" stop-color="var(--pool)"/></linearGradient></defs>'+
      '<path d="'+rim+'V640H-30Z" fill="url(#pool)" stroke="#fffcebcc" stroke-width="7"/>'+
      '<path d="'+rim+'" fill="none" stroke="#fffef3" stroke-dasharray="34 12 10 6 44" stroke-width="2" transform="translate(0 10)"/>'+
      Array.from({length:76},(_,i)=>'<path d="M'+(i*89%755)+' '+(97+i*61%473)+'q10 5 '+(12+i%22)+' 0" fill="none" stroke="#fffbe890" stroke-width="2.5" stroke-linecap="round"/>').join('')+'</svg>';
  }
  function terrain(z,i) {
    const shore=[
      '<path d="M14 92Q-4 74 11 42T62 8M9 81Q1 70 4 51M122 29Q144 56 126 91M100 117Q130 99 134 75" stroke="#c4925c" opacity=".58" fill="none" stroke-width="1.3"/>',
      '<path d="M15 90C-15 86 8 24 40 17Q104 -7 124 46Q152 123 77 105Q42 119 15 90Z" fill="#a7c9ab85" stroke="#fff4dd" stroke-width="2"/><path d="M7 83Q20 61 4 49Q10 67 8 75Q12 44 21 41Q15 56 7 83 M12 83Q14 71 26 66" fill="#819971" stroke="#5f7b58" stroke-width="2"/>',
      '<path d="M12 92Q-4 47 26 23T104 17Q141 20 131 87T61 110Q21 118 12 92Z" fill="#93b3b8a8" stroke="#ffffec" stroke-width="2"/><path d="M5 72Q10 53 22 55L31 72L22 83L6 81ZM104 108L110 93L132 86L138 96L128 103Z" fill="#968c79" stroke="#6d6354"/><path d="M6 73L15 61L21 76L28 73M109 104L119 95L128 97L132 89" fill="#bfb89e" stroke="#d8d1b6" stroke-width="2"/>'
    ][z];
    const grains=Array.from({length:13},(_,n)=>{
      const angle=(i*2+.5*n),r=58+n%4*3;
      const x=70+Math.cos(angle)*r,y=65+Math.sin(angle)*r*.82;
      return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+(1+n%3)+'" ry="'+(1+n%2)+'" fill="'+(n%2?'#d1a670':'#fff3cd')+'" stroke="#ab805599" stroke-width=".6"/>';
    }).join('');
    return '<svg viewBox="0 0 140 130" aria-hidden="true"><g transform="rotate('+(i*53)+' 70 65)">'+shore+grains+'</g></svg>';
  }
  return {render,sand,surf,terrain};
})();
