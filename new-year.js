// One New Year, using the visitor's local midnight on both pages.
(() => {
  'use strict';
  const start = new Date('2026-12-30T00:00:00').getTime();
  const end = new Date('2027-01-04T00:00:00').getTime();
  if (Date.now() >= end) return;

  const i18n = window.BooplandI18n;
  i18n.register('newYear', {
    'zh-CN': { greeting: '新年快乐', footnote: '新年快乐！愿你口袋里装满小欢喜。' },
    en: { greeting: 'Happy New Year!', footnote: 'Happy New Year! Here’s a pocketful of joy for you.' },
    ja: { greeting: 'あけましておめでとう', footnote: 'あけましておめでとう！ポケットいっぱいの幸せを。' },
    ko: { greeting: '새해 복 많이 받으세요', footnote: '새해 복 많이 받으세요! 주머니 가득 작은 기쁨을 담아 드려요.' },
    fr: { greeting: 'Bonne année !', footnote: 'Bonne année ! Des petits bonheurs plein les poches !' },
    de: { greeting: 'Frohes neues Jahr!', footnote: 'Frohes neues Jahr! Für dich eine Tasche voller Glück.' },
    es: { greeting: '¡Feliz Año Nuevo!', footnote: '¡Feliz Año Nuevo! Que se te llenen los bolsillos de alegría.' },
    'pt-BR': { greeting: 'Feliz Ano Novo!', footnote: 'Feliz Ano Novo! Que seu bolso se encha de pequenas alegrias.' },
    vi: { greeting: 'Chúc mừng năm mới!', footnote: 'Chúc mừng năm mới! Chúc bạn có cả túi đầy niềm vui.' },
    tr: { greeting: 'Mutlu yıllar!', footnote: 'Mutlu yıllar! Cebin küçük mutluluklarla dolsun.' },
    id: { greeting: 'Selamat Tahun Baru!', footnote: 'Selamat Tahun Baru! Semoga sakumu penuh kebahagiaan kecil.' },
    'zh-TW': { greeting: '新年快樂', footnote: '新年快樂！願你口袋裡裝滿小歡喜。' },
    ru: { greeting: 'С Новым годом!', footnote: 'С Новым годом! Желаем вам полный карман маленьких радостей.' },
    it: { greeting: 'Buon anno!', footnote: 'Buon anno! Ti auguriamo tasche piene di piccole gioie.' }
  });

  window.BooplandNewYear = function observe(render) {
    let timer, previous;
    function refresh() {
      clearTimeout(timer);
      const now = Date.now();
      const active = now >= start && now < end;
      if (previous !== active) render(active);
      previous = active;
      if (now < end) {
        const next = active ? end : start;
        timer = setTimeout(refresh, Math.min(next - now, 2147483647));
      }
    }
    refresh();
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  };
})();
