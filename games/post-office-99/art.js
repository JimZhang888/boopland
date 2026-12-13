/* One plate for route markers, stamp collecting and the legend. */
window.PostArt = (() => {
  const path=(d,fill='none',extra='') => '<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
  const circ=(x,y,r,fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
  const order=['post','roof','paw','cross','tree','fountain','bell','flower',
    'mill','pier','well','bakery','book','lantern','hall','courier'];
  function icon(name,x=0,y=0,size=64){
    const i=order.indexOf(name);
    const view=[i%4*144,Math.floor(i/4)*144,144,144].join(' ');
    return '<svg x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" viewBox="'+view+'" aria-hidden="true" overflow="hidden">'+
      '<image href="town.webp" width="576" height="576" pointer-events="none"/></svg>';
  }
  const stamp = (name,number,shade='#dce4ce') => '<svg viewBox="0 0 92 104" aria-hidden="true" class="stamp-art"><path d="M4 4H88V100H4Z" fill="'+shade+'" stroke="#837e69" stroke-width="3" stroke-dasharray="2 4"/><path d="M10 10h72v84H10Z" fill="none" stroke="#797966"/><path d="M14 75q21-9 61-3m-61 5q36-5 62-2" fill="none" stroke="#787b67" opacity=".42"/>'+icon(name,15,13,62)+'<text x="15" y="88" font-family="Georgia,serif" font-size="12" fill="#4b574a">99</text><text x="77" y="88" text-anchor="end" font-family="Georgia,serif" font-size="12" fill="#4b574a">'+number+'</text></svg>';
  return {icon,stamp,path,circ};
})();
