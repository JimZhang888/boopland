(function(root) {
  'use strict';
  const colors=['#c05733','#307563','#a3701d','#485b99','#9b4567','#267086'];
  const fur=['#ef9a52','#f6f4e9','#c58e55','#a1afb9','#bb7851','#eac586'];
  function face(i){
    const f=fur[i], ear=['M-24-6Q-30-38-25-36L-7-23','M-17-12C-36-43-18-52-8-20M4-19C11-51 31-44 16-10',
      'M-19-11C-47-21-14-46-9-22','M-20-6L-23-33L-5-21','M-19-10L-31-30Q-14-31-6-20',
      'M-18-12C-38-9-43-32-23-32Q-11-33-10-20'][i];
    const ears='<path d="'+ear+'" fill="'+f+'"/>'+(i===1?'':'<path d="'+ear+'" fill="'+f+'" transform="scale(-1,1)"/>');
    const head=i===0?'M-25-5Q-23-25 0-24Q21-25 25-4L31 0L26 3L29 7Q20 19 0 22Q-22 17-29 6L-25 3L-31 0Z':'M-26 1C-26-30 25-33 26 0Q30 21 0 22Q-26 22-26 1Z';
    const markings=[
      '<path fill="#fff1d0" d="M-26 2Q-9 2 0 10Q13 0 26 2Q16 16 0 20Q-17 16-26 2"/><path fill="#804021" d="M-25-18L-25-33L-16-22M25-18L25-33L16-22"/>',
      '<path d="M-17-23L-22-34M13-23L18-34" stroke="#e3a694" stroke-width="4"/>',
      '<ellipse cy="8" rx="13" ry="11" fill="#f9dcab"/><path stroke="#744934" d="M-26-22q1-6 7-6M26-22q-1-6-7-6"/>',
      '<path stroke="#626578" stroke-width="3" d="M-8-19l2 4M0-21v6M8-19l-2 4M-25 0l5 1M25 0l-5 1"/><path stroke="#4f4b46" d="M-17 6l-16-2M-16 10l-15 3M17 6l16-2M16 10l15 3"/>',
      '<path fill="#f9e6c4" d="M-24-9Q-9-18 0 5Q11-20 24-9Q18 19 0 20Q-20 15-24-9"/><path stroke="#684733" stroke-width="3.2" d="M-11-19l-7-17m4 10l-10-3M11-19l7-17m-4 10l10-3"/>',
      '<path fill="#fff2cf" d="M-24 2Q-14 4-7-8Q-3-14-4-20L5-20Q1-5 23 3Q23 20 0 20Q-21 18-24 2"/>'
    ][i];
    return '<g stroke="#563f30" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">'+ears+'<path d="'+head+'" fill="'+f+'"/>'+
      '<g stroke="none" fill="none">'+markings+'</g><g stroke="none" fill="#cb6b55" opacity=".56"><ellipse cx="-16" cy="6" rx="5" ry="2.7"/><ellipse cx="16" cy="6" rx="5" ry="2.7"/></g>'+
      '<path fill="#453326" d="M-3 4Q0 2 3 4Q0 10-3 4M-11-4q-3 3 0 6q3-2 0-6M11-4q-3 3 0 6q3-2 0-6"/><path fill="none" d="M0 7q-1 6-5 3M0 7q0 6 5 3"/>'+
      '<path stroke-width=".9" fill="none" opacity=".55" d="M-18-12l5-5m0 2l3-3M20 12l4-6m-4 2l3-5"/><path fill="'+colors[i]+'" d="M13 21L22 22L28 34L16 32Z"/>'+
      '<path fill="'+colors[i]+'" d="M-19 16Q0 26 19 16L20 23Q0 35-19 23Z"/><path stroke="#fcf3d4" fill="none" d="M-15 20l-1 3m5-2l-1 4m16-1l1 3m4-4l2 3m8 2l5-2"/></g>';
  }
  function stamp(i){
    const foot=i===4?'<path d="M-1-6Q-8-4-5 5Q1 6-1-6M1-6Q8-4 5 5Q-1 6 1-6"/>':i===1?
      '<ellipse cy="4" rx="3.9" ry="4.1"/><ellipse cx="-3" cy="-4" rx="1.8" ry="4.3"/><ellipse cx="3" cy="-4" rx="1.8" ry="4.3"/>':
      '<path d="M-5 4Q0-6 5 4Q7 8 0 6Q-7 9-5 4"/><ellipse cx="-2" cy="-5" rx="1.65" ry="2.3"/><ellipse cx="2" cy="-5" rx="1.65" ry="2.3"/><circle cx="-6" cy="-2" r="1.7"/><circle cx="6" cy="-2" r="1.7"/>';
    return '<g fill="'+colors[i]+'">'+foot+'</g>';
  }
  function svg(i){return '<svg aria-hidden="true" viewBox="-36 -44 72 80">'+face(i)+'</svg>'}
  function xy(k){return [k%7*70+35, Math.floor(k/7)*70+35]}
  function trail(route,id){
    const [x,y]=xy(route[0]), [tx,ty]=xy(route[6]),angle=Math.atan2(ty-y,tx-x)*180/Math.PI;
    const prints=Array.from({length:21},(_,i)=>'<g transform="translate('+(46+17*i)+' '+(i%2?5:-5)+') rotate('+(i%2?77:103)+')">'+stamp(id)+'</g>').join('');
    return '<g transform="translate('+x+' '+y+') rotate('+angle+')"><path d="M37-15L412-15M37 15L412 15" stroke="'+colors[id]+'" stroke-dasharray="2 6" opacity=".32" fill="none"/>'+prints+
      '<path d="M407 0h25m-9-9l11 9-11 9" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" stroke="'+colors[id]+'"/></g>';
  }
  const art={colors,face,stamp,svg,xy,trail};
  if(typeof module==='object'&&module.exports)module.exports=art;
  else root.TracksArt=art;
})(globalThis);
