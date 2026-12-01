(function(){
  const wrap=(body,box='0 0 100 100')=>`<svg viewBox="${box}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const paths={
    attack:'<path d="m24 76 38-55 16 12-41 53z" fill="#d8bc91"/><path d="m62 21 16 12 4-22z" fill="#eee5cd"/><path d="m77 17 5-6-1 8" fill="currentColor"/><path d="m28 70 15 11m-12-17 15 10M59 29 34 66"/><path d="m16 84 17-4m22-1 13-8" opacity=".4"/>',
    skill:'<path d="m50 14 29 13-6 42-23 17-24-17-6-42z" fill="#bbcdbb"/><path d="M50 14v72m-30-59 30 16 29-16M26 69l24-26 23 26"/><path d="m32 38 8 4m22-4 7-3m-33 29 6 4" stroke-width="1"/>',
    power:'<path d="M30 31h40l-5 47H35z" fill="#e7d5a1"/><path d="m25 31 25-14 25 14M50 17V8m-15 70 15 8 15-8"/><path d="M50 41q-16 18-1 26 17-6 1-26z" fill="#bc9868"/><path d="m22 49-9-3m67 3 8-3m-67 19-7 3m66-3 7 3"/>',
    ink:'<path d="M28 37h44l-4 44H32z" fill="#90afad"/><path d="M36 25h28v13H36z" fill="#c9b38c"/><path d="m36 55 28 17m-28 0 28-17" stroke="#edf1df"/><path d="m27 88 42-1M48 14q8-9 10-11" opacity=".5"/>',
    camp:'<path d="m16 76 34-58 35 58z" fill="#d8c5a0"/><path d="m50 18 3 58m0-34-18 34h34z" fill="#9aab96"/><path d="m11 78 76 1M31 22l4-8m39 7 4-6"/>',
    shop:'<path d="M21 43h59v41H21z" fill="#e2d6b8"/><path d="m17 43 9-23 50 1 9 22z" fill="#b6c9b2"/><path d="m33 21-3 22m20-22v22m17-22 6 22M42 84V59h18v25"/><path d="M25 52h10v13H25z" fill="#a7beb4"/>',
    event:'<path d="m16 28 66-2 4 49-67 3z" fill="#eee3c7"/><path d="m16 28 35 29 31-31m-63 52 25-27m42 24L59 51"/><circle cx="51" cy="56" r="7" fill="#c89e8b"/>',
    elite:'<path d="m18 62 4-37 19 17 10-28 11 28 18-19 2 40z" fill="#c7b39a"/><path d="m21 68 59-2-4 16-51 1z" fill="#a2b59d"/><path d="m34 57 5-4m25 3-5-3"/>',
    boss:'<path d="m21 82 4-46 25-22 26 22 4 46z" fill="#c4c4ae"/><path d="m18 36 32-25 32 25M41 82V59q9-12 18 0v23"/><path d="M34 38h7v10h-7zm25 0h7v10h-7z" fill="#e5c993"/>',
    relic:'<circle cx="50" cy="50" r="30" fill="#d9c595"/><circle cx="50" cy="50" r="24"/><path d="m41 58 18-29-3 34-15-5z" fill="#9bb4a5"/><path d="m50 15 1-7m34 42h8M50 85v7M15 50H8"/>',
    heal:'<path d="M50 82S12 58 18 35q9-22 32-1 23-21 32 1 7 23-32 47z" fill="#cfaa98"/><path d="M37 52h26M50 39v26" stroke="#f8eed7" stroke-width="5"/>'
  };
  function icon(kind){return wrap(typeof kind==='string'&&Object.hasOwn(paths,kind)?paths[kind]:paths.skill);}
  function card(id,type){
    if(['ink','blot','storm','wash','bind'].includes(id))return icon('ink');
    if(['mend','stitch'].includes(id))return icon('heal');
    if(['spark','lantern','focus','chorus'].includes(id))return icon('power');
    return icon(type);
  }
  const base='<ellipse cx="60" cy="113" rx="37" ry="5" fill="#7f917b" opacity=".12" stroke="none"/>';
  function actor(key){
    let p='';
    if(key==='player')p='<path d="m37 98 5-39 20-9 23 45-27 9z" fill="#98b6ab"/><path d="m46 67 12 12 12-15m-12 15-4 25"/><path d="m44 101-4 11 13 1 7-12m9 0 6 11 11-3-9-11" fill="#9a8c75"/><path d="m38 55 3-31 23 10 18-13 2 33-23 18z" fill="#eee3c8"/><path d="m41 24 20 48 21-51m-44 34 23-12 23 11m-37-2 3 1m22-1 3-1"/><path d="m77 77 13-8 5 5-14 15" fill="#98b6ab"/><path d="m90 70 20-44 5 2-19 46z" fill="#d7b47d"/><path d="m110 26 5 2 2-10z" fill="#eee3c8"/><path d="m26 78 16-9 1 26-15 5z" fill="#c4a589"/>';
    else if(key==='moth'||key==='wisp')p='<path d="M59 52Q17 7 12 38 9 61 47 69 20 73 27 93q19 13 32-21 13 33 37 18 3-21-23-21 37-17 32-41-16-24-46 24z" fill="#a4beb8"/><path d="m22 35 32 26-17 25m58-50L65 61l21 23"/><ellipse cx="60" cy="67" rx="5" ry="21" fill="#7e9d94"/><path d="M57 48 45 32m19 16 13-18"/>';
    else if(key==='crab')p='<path d="m30 65 13-24 35 2 15 26-14 22-35-2z" fill="#b7c2b1"/><path d="m37 60 45-1m-39 9 37 1m-45 5-15 18m23-9-6 20m50-27 18 15m-24-6 6 18"/><path d="m32 66-17-5-8-20 13 10 10-15 6 24m55 7 15-11 5-20-14 12-7-11-4 23" fill="#cbb89a"/><path d="m48 41-3-11m25 13 5-11"/><circle cx="45" cy="29" r="3" fill="currentColor"/><circle cx="76" cy="30" r="3" fill="currentColor"/>';
    else if(key==='weaver')p='<path d="m38 55-18-18-7 15m25 14L12 63l-7 17m34-6-18 17 4 16m56-53 18-18 8 17M80 65l26-2 7 17M80 75l18 14-3 18"/><path d="m36 52 24-19 25 20-5 29-20 16-23-17z" fill="#b5baa0"/><path d="m38 52 22 19 25-18M60 33v64"/><circle cx="50" cy="66" r="3" fill="currentColor"/><circle cx="69" cy="66" r="3" fill="currentColor"/>';
    else if(key==='rook')p='<path d="m37 100 5-41-8-21 40-4 14 30-11 33z" fill="#c9b4a8"/><path d="m42 59 34-2 12-17-4-24-41 5-9 17z" fill="#d8cabb"/><path d="m41 63 17 16-17 21m37-38-20 17 19 20M45 105l-4 8m28-9 5 8"/><path d="m69 39 18 5-10 8z" fill="#ab927a"/><circle cx="62" cy="39" r="3" fill="currentColor"/>';
    else if(key==='boss1')p='<path d="M13 65q9-31 48-33 27-1 39 19l12-9-2 29-15 8q-9 24-44 21-39-2-38-35z" fill="#9bb6b1"/><path d="m25 79 54 2m-52 7 44 2m-27-52 15 20-23-1m11 41 24-26 5 28"/><circle cx="78" cy="54" r="3" fill="currentColor"/><path d="M45 29q-9-19 4-21m-1 21Q63 2 69 17"/>';
    else if(key==='boss2')p='<path d="m22 100 12-64 26-21 27 20 13 65-41 8z" fill="#d8d1bb"/><path d="m34 36 26 26 27-27M60 62v46m-32-13 22 4m18 0 24-3"/><path d="m41 45 19 8 18-8-3 24-15 7-16-7z" fill="#b8c9bc"/><path d="m29 31 6-18 14 11 11-16 13 16 13-12 5 19z" fill="#dac393"/><path d="m46 58 4 1m20-1-4 1" stroke-width="3"/><path d="m13 77 28 5v20l-29-6zm29 5 18-5v18l-18 7z" fill="#f1e8ce"/>';
    else p='<path d="m35 99 3-42 23-14 25 14 4 42-29 10z" fill="#aebeb0"/><path d="m31 53 5-27 26-16 28 16 2 27-30 13z" fill="#cfc8ad"/><path d="M36 26 62 40 90 26M62 40v26m-19-19 9 4m20 0 9-4"/><path d="m43 67 18 16 21-16m-21 16v24m-33-40-9 25 18 8m50-35 12 24-17 10"/><path d="m44 107-6 6m39-6 7 6"/>';
    return wrap(base+p,'0 0 120 120');
  }
  function scene(kind){return wrap(`<path d="M5 108q57-18 110 0" stroke="#bec8b3"/>${kind==='camp'?'<path d="M19 101 56 30l46 72z" fill="#dfcfad"/><path d="m56 30 3 72m0-44-19 44h39z" fill="#93aa96"/><path d="m20 102-7 9m88-8 8 8"/>'+ '<path d="m89 40 14-6 6 21-13 6z" fill="#e8d19a"/><path d="m95 38-2-8"/>':kind==='shop'?'<path d="M22 55h78v52H22z" fill="#e5d5b5"/><path d="m16 55 13-29 65 1 12 29z" fill="#acc3b0"/><path d="m41 27-4 28m25-28v28m19-28 9 28M50 107V73h23v34"/><path d="M29 68h13v17H29z" fill="#b4c8bb"/><path d="M29 96h13m39-21h10m-10 7h11"/>': '<path d="m13 47 89-8 7 58-92 8z" fill="#ede2c6"/><path d="m13 47 48 27 41-35m-85 66 32-38m60 30L74 65"/><circle cx="62" cy="75" r="10" fill="#c6a28b"/><path d="m48 23 10-8m6 9 11-7m5 10 10-4"/>'}`,'0 0 120 120');}
  window.PaperArt={icon,card,actor,scene};
})();
