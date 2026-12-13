(function (root) {
  'use strict';
  const ink = '#454c43';
  const centers = [284, 392, 500, 608, 716];
  const deck = [260, 254, 252, 254, 260];
  const path = (d, fill, extra = '') => '<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
  const hand = 'stroke="'+ink+'" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"';
  const line = (d, color = ink, w = 1.4) => path(d, 'none', 'stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"');

  function bridge() {
    let stones='';
    for(let i=0;i<5;i++){
      const x=centers[i], y=deck[i];
      stones+=path('M'+(x-54)+' '+(y+1)+'l9-10 95 1 5 9-6 13-98-1Z',i%2?'#c3ccae':'#c6d8c5',hand)+
        line('M'+(x-51)+' '+(y+2)+'q49 2 101-1','#85755d',1.3)+
        '<g transform="translate('+x+' '+y+')" opacity=".79">'+
        line('M-41-4l10-1 9 1m-14 12 8 1m-13 1 7 1m57-16 14 .5m-5 11 10-1m-13 4 11-1m-61-16-4 3-5 .5m64 2 5 4 7 1','#967350',.74)+
        line('M-46-6l25-1m41 0 10 1m9 13 6-1m-90 3 9 .6','#fae5b8',.9)+'</g>'+
        '<g class="cell-mark" data-cell="'+i+'" transform="translate('+x+' '+(y+8)+')"><rect x="-17" y="-8" width="34" height="16" rx="6" fill="#faedcf"/><text y="4.3" text-anchor="middle" fill="#5c6053" font-family="Georgia,serif" font-size="13">'+['I','II','III','IV','V'][i]+'</text></g>';
    }
    return '<image href="./stonework.webp" x="-78" y="222" width="1156" height="158"/>' + stones;
  }

  function landscape() {
    return bridge()+line('M242 359q45 2 112 0m-48 5h56m97-5q28 1 73-1m-37 6h47m90-4q59-4 99 0','#67867d',1.4);
  }

  /* Each figure is drawn facing right, with its origin at the feet. */
  function fighter(style) {
    const hero=style==='hero', colors={hero:['#5e7774','#94a7a0','#384e50'],pine:['#a26f58','#c7a085','#644b40'],rain:['#7a7c90','#adacbb','#50515e'],swallow:['#85845d','#b7b08d','#535640']};
    const [robe, light, dark]=colors[style];
    const hat=style==='pine' || style==='swallow';
    const blade = '<g class="sword">'+path('M22-49L70-72L75-74L70-68L24-46Z','#e2e3d8',hand)+line('M28-49l39-18','#929b91',.9)+
      line('M26-50l21-10m5-3 14-7','#fff8df',.83)+line('M15-47l2 2m-4-1 2 2m-4-1 2 2','#b39668',.8)+
      line('M19-53l6 11',dark,3.4)+line('M10-43l12-7',dark,4)+line('M10-43q-6 10-13 10m12-9q-2 8-7 13',robe,1.9)+'</g>';
    const head = path('M-12-96q8-10 18-2l5 8-1 5 4 4-4 2-1 5-7 2-9-6-4-8Z','#debea0',hand)+
      line('M5-87l5 .8m-6 10 4-.6',dark,1.4)+
      line('M3-90q2-.8 5-.3m-4 8 2 1','#926a56',.85)+
      (hat ? path('M-31-88q11-6 24-18l6-5 4 1 24 17-2 3q-23-1-55 4Z',style==='pine'?'#a49876':'#aba98b',hand)+line('M-24-89l23-17-9 13m10-14 12 13m-26 3 13-14m18 13 6 .4','#6d6b56',1)+line('M-15-87q4 26 20 15','#6d6654',1.2)
      : path('M-13-85q-8-13 3-19 11-6 21 3l1 8-12 1-4 8-3 2-1-7-3 4Z','#404b45',hand)+path('M-13-99q-10-3-6-9 5-6 11-2 5 3 4 9Z','#414b45',hand)+line('M-21-106l20 3','#ba9a79',2.5)+line('M-12-100q7-5 16-2m-16 4q4-3 12-3','#8d9882',.85))+
      path('M-13-92q-6 13-16 15l-7 6q17-3 22-11l-6 17q9-7 12-21Z',dark,hand);
    // The settled silhouette follows the bridge deck, with a bent knee and the blade at rest.
    const fallen = '<g class="fallen" opacity="0">'+
      path('M-4-12L17-24Q20-26 23-22L34-6l8 2 1 4-13-1-13-13L5-3Z',dark,hand)+
      path('M0-8l20 1 14 3 10-1 3 5-17 1-16-4-16 4Z',dark,hand)+
      '<g transform="translate(-40 -14) scale(.86 .72) rotate(-64) translate(0 87)">'+head+'</g>'+
      path('M-34-8q3-12 15-13l27 7 10 3-4 4 7 4-17 1-8 3-8-2-21 2q-7-1-10-9Z',robe,hand)+
      path('M-30-15q9-7 15-2l15 8 5 3-9 1-15-3-11 1Z',light,hand)+
      path('M-6-17l5 1-5 15-5-1Z',dark,hand)+line('M0-11l11 6m-38 3 10-3','#515d50',1)+
      path('M-9-2L39 0l7 2-54-1Z','#e2e3d8',hand)+line('M-12-5l-1 7m-10-4 11 1',dark,2.6)+
      path('M-31-12q5-5 11 1l4 5 7 2-1 4-14-2-8-5Z',light,hand)+
      path('M-10-4l6 1 2 3-8-1Z','#d9b89a',hand)+'</g>';
    if (hero || style === 'pine') {
      const sprite = hero ? 'teal.webp' : 'straw.webp';
      const flip = hero ? '' : ' transform="scale(-1 1)"';
      return '<ellipse class="ground-shadow" cy="1" rx="30" ry="4" fill="#704820" opacity=".17"/>' +
        '<g class="upright"><g class="pose"><image href="' + sprite + '" x="-51" y="-102" width="104" height="104" preserveAspectRatio="xMidYMax meet"' + flip + '/></g></g>' + fallen +
        '<g class="landing-dust" opacity="0">' + line('M-53 0l-7-3m11-1-3-4m88 7 6-3','#877c67',1.4) + '</g>';
    }
    return '<ellipse class="ground-shadow" cy="1" rx="28" ry="3.7" fill="#6f7869" opacity=".25"/>'+
      '<g class="upright"><g class="pose">'+
      path('M-8-34l11 3-14 24-13 5-2-4 11-10Z',dark,hand)+path('M2-35l10-1 14 27 8 5-2 4-16-3-6-12-15-11Z',dark,hand)+
      path('M-28-4l12-4 4 4-2 4-17 1Z','#41483f',hand)+path('M18-5l11 1 8 2-1 3-20-2Z','#41483f',hand)+
      path('M-12-63q-12 6-18 21l-14 7q8 4 18 0l18-11 6-14Z',light,hand)+
      path('M-3-70q-11 1-14 13l-4 15q-7 12-17 18l12 2-6 8q13-2 22-8l8 6 13-6 8 4-7-30-3-21Z',robe,hand)+
      path('M1-67l7-1 7 24 9 18-11-4-4 5-9-17 6-13Z',light,hand)+
      line('M-5-61l-7 16-17 20m26-14-14 19m-11-8 12-10m22 1 7 10','#414c44',1.2)+
      path('M-16-45q12 3 27-2l1 6-28 3Z',dark,hand)+
      line('M-13-43l2 3m2-3 2 3m2-3 2 2m2-3 2 2m2-3 2 2m2-3 2 3',light,.62)+
      path('M-13-42q-12 0-21 8l-14-1 12 5q12-5 23-8',light,hand)+
      path('M-7-78l12-1 1 12-8 7-8-8Z','#d1b59a',hand)+
      head+
      path('M-9-69l6-3 9 5-6 7Z',light,hand)+
      path('M-10-64q6-7 14 3l6 9 9-4 5 8-15 10q-8-2-14-11l-5-8Z',light,hand)+
      blade+path('M16-51l4-4 6 1 2 3-4 3-6 1Z','#d9b89a',hand)+
      line('M-8-60l10 15m3 1 5 3m-23-8 5-10','#515d50',1)+
      line('M-24-30q5-2 8-6m-10 9q5-2 8-5m-10 9 6-4m28 4 4-2m-3 4 4-2m-16-36 4 4m17 9 1 3m2-4 1 3m2-4 1 3',dark,.66)+
      line('M-10-65q4-2 8 2m20 11-6 7m-31 7 8-3m-7 6 7-3m18 9 5 4','#e1d4b4',.85)+'</g></g>'+fallen+
      '<g class="landing-dust" opacity="0">'+line('M-53 0l-7-3m11-1-3-4m88 7 6-3','#877c67',1.4)+'</g>';
  }

  function actor(id, style, cell, mirrored) {
    const flash='<g class="impact" aria-hidden="true">'+
      line('M21-60l9-9m-6 17 13-1m-15 7 9 6','#9e5946',3.2)+
      line('M18-56l5-3m-2 9 5 1','#f8e7c8',2)+'</g>';
    return '<g id="'+id+'" transform="translate('+centers[cell]+' '+(deck[cell]-10)+')"><g transform="scale('+(mirrored?-1:1)+' 1)">'+fighter(style)+flash+'</g></g>';
  }
  const api={ landscape, fighter, actor, centers, deck };
  if(typeof module==='object' && module.exports) module.exports=api; else root.DuelArt=api;
})(globalThis);

