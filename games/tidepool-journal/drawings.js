/* Map signs and guide samples share the same pencil drawings. */
const ShoreArt = (() => {
  // Each trace is also the specimen in the field guide.
  const signs=['razorSign','cockleSign','crabSign','shrimpSign','hermitSign','cuttleSign'];
  const icons = {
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
    if (!icons[name]) return '<img alt="" src="art/'+name+'.webp">';
    return '<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#77502f" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>';
  }
  return {render};
})();
