// Wearable layers are embedded in local classic scripts. Fetch one copy when
// several previews (or several pieces in one outfit) need the same pack.
(() => {
  'use strict';
  const inFlight = new Map();
  window.loadWardrobeLayer = file => {
    if (inFlight.has(file)) return inFlight.get(file);
    const script = document.createElement('script');
    const task = new Promise((resolve, reject) => {
      script.async = true;
      script.src = file;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Missing wardrobe layer: ' + file));
      document.head.append(script);
    }).finally(() => {
      inFlight.delete(file);
      script.remove();
    });
    inFlight.set(file, task);
    return task;
  };
  const messages = ['衣物加载失败，请再试一次', 'Could not load the outfit. Try again.',
    '衣装を読み込めません。もう一度お試しください。', '의상을 불러오지 못했어요. 다시 시도해 주세요.',
    'Tenue indisponible. Réessayez.', 'Outfit konnte nicht geladen werden. Bitte erneut versuchen.',
    'No se pudo cargar el atuendo. Inténtalo de nuevo.', 'Não foi possível carregar o look. Tente novamente.', "Không thể tải trang phục. Thử lại đi.", "Giysi yüklenemedi. Tekrar deneyelim.", "Tak bisa memuat pakaian. Coba lagi.", "衣物載入失敗，請再試一次", "Не удалось загрузить костюм. Попробуй еще раз.", "Impossibile caricare l'outfit. Riprova."];
  BooplandI18n.register('wardrobeLayers', Object.fromEntries(
    BooplandI18n.languages.map(({code}, i) => [code, { failed: messages[i] }])));
})();
