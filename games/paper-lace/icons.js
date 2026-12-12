'use strict';
const icon=key=>{
  const paths={
    back:'M10 5 3 12l7 7M3 12q12 -1 18 0',
    help:'M12 2C-2 2 -1 22 12 22S26 2 12 2ZM9 9c0 -5 8 -4 6 0-1 2-3 2-3 5M12 17v.5',
    album:'M5 2.7 19 2Q21 2 21 5L21 21 5 22Q2 22 2.5 18L3 6Q3 3 5 2.7ZM3 19Q3 17 6 17L21 16M7 3 6.7 17 M11 7h6M11 10h4',
    edit:'M3 6Q12 0 21 6L12 22ZM12 4V21M7 5 12 22 17 5',
    png:'M12 2 12 15M6 10 12 16 18 10M3 16V21H21V16',
    book:'M5 2.7 19 2Q21 2 21 5L21 21 5 22Q2 22 2.5 18L3 6Q3 3 5 2.7ZM3 19Q3 17 6 17L21 16M7 3 6.7 17 M11 7h6M11 10h4',
    grid:'M3 3 10 3.2 10 10 3 10.3ZM14 3 21 2.7 21 10 14 10ZM3 14 10 14 10 21 3 21ZM14 14 21 14 21 21 14 21Z',
    pen:'M3 21 5 15 17 3Q19 1 21 4Q22 5 20 7L9 19ZM5 15 9 19M15 5 19 9M13 21h9',
    down:'M5 9 12 16 19 9',
    arrow:'M2 12Q10 10 22 12L15 6M22 12 15 18',
    undo:'M9 4 3 10 10 15M4 10C22 5 27 20 13 21',
    redo:'M15 4 21 10 14 15M20 10C2 5 -3 20 11 21',
    reset:'M5 8A9 9 0 1 1 3 14M4 3v6h6',
    fold:'M3 6Q12 0 21 6L12 22ZM12 4V21M7 5 12 22 17 5',
    heart:'M12 21C9 18 1 13 2 7Q4 0 12 6Q20 0 22 7C23 13 15 19 12 21Z',
    saved:'M12 21C9 18 1 13 2 7Q4 0 12 6Q20 0 22 7C23 13 15 19 12 21Z',
    download:'M12 2 12 15M6 10 12 16 18 10M3 16V21H21V16',
    close:'M5 5 19 19M19 5 5 19',
    eye:'M2 12Q12 -2 22 12Q12 26 2 12ZM15 12A3 3 0 1 1 9 12A3 3 0 0 1 15 12',
    hide:'M2 12Q10 0 22 12M3 14L6 16M11 18Q17 19 22 12M3 3 21 21',
    remove:'M5 6 6 21 18 21 19 6 M3 6H21 M9 6V3H15V6M10 10V17 M14 10V17',
    confirm:'M3 12 9 19 21 5'
  };
  let body='<path d="'+paths[key]+'" fill="'+(key==='saved'?'#ce4839':'none')+'"/>';
  if(['flower','seal','award','blank'].includes(key)){
    body=Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+' 12 12)" d="M12 11C1 -2 23 -2 12 11Z" fill="'+(['seal','award'].includes(key)?'currentColor':'none')+'"/>').join('')+'<circle cx="12" cy="12" r="2.5" fill="#ffdc8e"/>';
  }
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="'+(key==='blank'?'#c6b599':'currentColor')+'" stroke-width="'+(['flower','seal','blank','award'].includes(key)?1.2:1.85)+'" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>';
};
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
