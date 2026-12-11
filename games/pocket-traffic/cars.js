(function () {
  'use strict';

  const shortCars = ['sage-hatch', 'blue-wagon', 'lilac-van'];
  const longCars = ['bakery-truck', 'market-pickup'];

  function drawing(vehicle, number) {
    const models = vehicle.length === 3 ? longCars : shortCars;
    const model = vehicle.id === 'X' ? 'rose-compact' : models[number % models.length];
    const image = document.createElement('img');
    image.className = 'car-drawing';
    const paint = Math.floor(number / models.length) % 3;
    if (paint === 1) image.classList.add('alternate-paint');
    if (paint === 2) image.classList.add('warm-paint');
    image.src = `art/${model}.webp`;
    image.alt = '';
    image.draggable = false;
    return image;
  }

  window.PocketTrafficArt = { drawing };
})();
