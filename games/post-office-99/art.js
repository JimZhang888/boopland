/* One plate for route markers, stamp collecting and the legend. */
window.PostArt = (() => {
  const path=(d,fill='none',extra='') => '<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
  const circ=(x,y,r,fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
  const order=['post','roof','paw','cross','tree','fountain','bell','flower',
    'mill','pier','well','bakery','book','lantern','hall','courier'];
  function icon(name,x=0,y=0,size=64){
    const i=order.indexOf(name);
    const view=[i%4*144,Math.floor(i/4)*144,144,144].join(' ');
    return '<svg x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" viewBox="0 0 144 144" aria-hidden="true"><svg width="144" height="144" viewBox="'+view+'" overflow="hidden">'+
      '<image href="town.webp" width="576" height="576" pointer-events="none"/></svg></svg>';
  }

  const palettes=[
    ['#ede0bd','#a75943','#faebcb'],['#f0d59d','#936029','#f9e1aa'],
    ['#cde0dc','#376967','#c4ddd9'],['#ecd0c0','#965045','#f3c4aa']
  ];
  // Small woodcuts shared by the map heading, postage and chapter tabs.
  const motifs=[
    '<path d="M4 18 18 5l14 12-2 3-12-10L6 21Z" fill="#d58663"/><path d="M9 19v11h18V19l-9-8Z" fill="#fff1d3"/><path d="M14 30v-7q3-6 7 0v7" fill="#7d9271"/><path d="m24 10 1-5 4 1-.4 8M9 16l8-8"/>',
    '<path d="m9 32 15-25M16 23q-9-1-7-10 7 1 7 10Zm4-7q-9-3-5-11 6 4 5 11Zm3-6q-1-8 6-8 0 7-6 8Zm-8 15q6-8 12-4-3 6-12 4Zm5-8q5-8 12-5-4 6-12 5Z" fill="#e8b65c"/><path d="m7 30-3-8m7 9 12-2"/>',
    '<path d="M3 24Q19 1 33 23v4Q18 9 3 28Z" fill="#ceac79"/><path d="M4 21v-7m0 4Q17 1 32 18m0 4v-8M13 13V9m10 4V9"/><path d="M4 31q4-4 8-1t8 0 10 0m-19-4q5-3 11 0" stroke="#629d9e"/>',
    '<path d="M18 6V2m0 25v6m-3-3v3m6-3v3M5 11 2 8m3 12-3 1m27-11 3-3m-2 13 3 1"/><path d="M13 8q-13 9 0 17h10Q35 17 23 8Z" fill="#de8063"/><path d="M12 6h12v3H12Zm0 18h12v3H12Z" fill="#f0c477"/><path d="M15 10q-5 7 0 12m6-12q5 7 0 12" stroke="#ffe6aa"/>'
  ];
  const badge=(d,x=0,y=0,w=36)=>'<svg aria-hidden="true" x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'" viewBox="0 0 36 36" stroke="#77523c" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round">'+motifs[d]+'</svg>';
  function stamp(name,num,d=0,star=false,earned=false){
    const [paper,ink,pale]=palettes[d];
    const holes=Array.from({length:15},(_,i)=>circ(4,7+i*6.4,1.55,'#fffbef')+circ(88,7+i*6.4,1.55,'#fffbef')+
      (i<13?circ(7+i*6.5,4,1.55,'#fffbef')+circ(7+i*6.5,100,1.55,'#fffbef'):'')).join('');
    return '<svg viewBox="0 0 92 104" aria-hidden="true" class="stamp-art">'+
      path('M4 4H88V100H4Z',paper,'stroke="#aa9875" stroke-width="1.1"')+holes+
      path('M10 10h72v84H10Z',pale,'stroke="'+ink+'" stroke-width="1.2"')+
      '<circle cx="46" cy="45" r="31" fill="#fff8de" opacity=".75"/>'+
      path('M12 76Q42 70 80 74V92H12Z',paper)+icon(name,17,15,58)+
      path('M13 75q32-5 66-1m-66 3q35-4 66-1','none','stroke="'+ink+'" opacity=".6"')+
      badge(d,37,74,19)+'<g font-family="Georgia,serif" font-weight="bold" font-size="12" fill="'+ink+'"><text x="15" y="89">99</text><text x="77" y="89" text-anchor="end">'+num+'</text></g>'+
      (earned?'<g transform="rotate(-15 72 22)" stroke="'+ink+'" stroke-width="1.4" fill="none"><circle cx="72" cy="22" r="15"/><circle cx="72" cy="22" r="12" stroke-dasharray="2 2"/><path d="M43 15q7-4 16 0m-19 4q7-4 16 0m-18 5q7-4 18 0"/>'+
        (star?path('M72 12l3 7 7 .4-5.5 5 1 7-6-3.5-6.5 3.2 1.5-7L62 19l7-.5Z','#f4c555'):path('m65 22 5 5 9-10','none','stroke-width="3"'))+'</g>':'')+'</svg>';
  }
  return {icon,stamp,badge,path,circ};
})();
