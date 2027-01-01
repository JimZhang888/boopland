/* Map layout is independent of the distance table used for fares and travel times. */
(function () {
  'use strict';
  const towns = {
    willow: [16, 69], harvest: [21, 25], pine: [51, 21],
    dune: [83, 26], silkport: [80, 70], mist: [47, 76]
  };

  function symbol(name) {
    const image = document.createElement('img');
    image.className = 'journal-icon';
    image.src = './assets/journal/' + name + '.webp?art=3cd9ab8b1aec';
    image.alt = '';
    return image;
  }

  function drawRoute(from, to) {
    const [x, y] = towns[from], [endX, endY] = towns[to];
    const midX = (x + endX) / 2, midY = (y + endY) / 2;
    // Bend east-west trips towards the open center, clear of the middle town.
    const across = Math.abs(y - endY) < 20;
    const longTrip = Math.abs(x - endX) > 45;
    const cx = across ? midX : midX + (midX < 50 ? 17 : -17);
    const roadY = across && !longTrip && midY > 50 ? 60 : 52;
    const cy = 2 * roadY - midY;
    document.getElementById('route-line').setAttribute('d', `M${x} ${y} Q${cx} ${cy} ${endX} ${endY}`);

    // The wagon marks the midpoint of the same quadratic curve.
    const wagon = document.getElementById('route-wagon');
    wagon.style.left = (midX + cx) / 2 + '%';
    wagon.style.top = roadY + '%';
    wagon.classList.toggle('westbound', endX < x);
  }

  window.CaravanArt = { symbol, towns, drawRoute };
})();
