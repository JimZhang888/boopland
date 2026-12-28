/* Local, offline controls; each game owns its own copy. */
(() => {
  const I=window.BooplandI18n;
  I.register('quality', {"zh-CN": {"hint": "提示一步", "undo": "撤销", "preview": "预览", "new": "新挑战", "advanced": "进阶", "practice": "练习", "noHint": "暂无线索，请先检查标记", "assisted": "已使用辅助", "best": "最佳", "next": "下一步", "retry": "重试本关", "tomorrow": "明日预订", "challenge": "挑战 {n}", "hold": "按住观察，松手继续"}, "en": {"hint": "One hint", "undo": "Undo", "preview": "Preview", "new": "New challenge", "advanced": "Advanced", "practice": "Practice", "noHint": "No deduction; check your marks first", "assisted": "Assisted", "best": "Best", "next": "Next step", "retry": "Retry stage", "tomorrow": "Tomorrow’s bookings", "challenge": "Challenge {n}", "hold": "Hold to look; release to continue"}, "ja": {"hint": "ヒント", "undo": "元に戻す", "preview": "確認", "new": "新しい挑戦", "advanced": "上級", "practice": "練習", "noHint": "印を確認してください", "assisted": "補助あり", "best": "ベスト", "next": "次の一手", "retry": "再挑戦", "tomorrow": "明日の予約", "challenge": "挑戦 {n}", "hold": "長押しで確認、離して再開"}, "ko": {"hint": "힌트", "undo": "되돌리기", "preview": "미리 보기", "new": "새 도전", "advanced": "고급", "practice": "연습", "noHint": "표시를 먼저 확인하세요", "assisted": "도움 사용", "best": "최고", "next": "다음 수", "retry": "다시 도전", "tomorrow": "내일 예약", "challenge": "도전 {n}", "hold": "누르면 확인, 놓으면 계속"}, "fr": {"hint": "Indice", "undo": "Annuler", "preview": "Aperçu", "new": "Nouveau défi", "advanced": "Avancé", "practice": "Entraînement", "noHint": "Vérifiez vos marques", "assisted": "Avec aide", "best": "Record", "next": "Étape suivante", "retry": "Réessayer", "tomorrow": "Réservations de demain", "challenge": "Défi {n}", "hold": "Maintenez pour voir, relâchez pour jouer"}, "de": {"hint": "Hinweis", "undo": "Zurück", "preview": "Vorschau", "new": "Neue Aufgabe", "advanced": "Fortgeschritten", "practice": "Übung", "noHint": "Markierungen zuerst prüfen", "assisted": "Mit Hilfe", "best": "Bestwert", "next": "Nächster Zug", "retry": "Erneut versuchen", "tomorrow": "Buchungen für morgen", "challenge": "Aufgabe {n}", "hold": "Zum Ansehen halten, zum Spielen loslassen"}, "es": {"hint": "Pista", "undo": "Deshacer", "preview": "Vista previa", "new": "Nuevo reto", "advanced": "Avanzado", "practice": "Práctica", "noHint": "Revisa primero las marcas", "assisted": "Con ayuda", "best": "Récord", "next": "Siguiente paso", "retry": "Reintentar", "tomorrow": "Reservas de mañana", "challenge": "Reto {n}", "hold": "Mantén para ver; suelta para jugar"}, "pt-BR": {"hint": "Dica", "undo": "Desfazer", "preview": "Prévia", "new": "Novo desafio", "advanced": "Avançado", "practice": "Treino", "noHint": "Confira as marcações primeiro", "assisted": "Com ajuda", "best": "Recorde", "next": "Próximo passo", "retry": "Tentar de novo", "tomorrow": "Reservas de amanhã", "challenge": "Desafio {n}", "hold": "Segure para ver; solte para jogar"},
  "vi": {
      "hint": "Một gợi ý",
      "undo": "Hoàn tác",
      "preview": "Xem trước",
      "new": "Thách thức mới",
      "advanced": "Tối đa",
      "practice": "Luyện tập",
      "noHint": "Không trừ; kiểm tra điểm của bạn trước",
      "assisted": "Được trợ giúp",
      "best": "Kỷ lục",
      "next": "Bước tiếp theo",
      "retry": "Thử lại",
      "tomorrow": "Đặt ngày mai",
      "challenge": "Thử thách {n}",
      "hold": "Nhấn để xem; thả ra để tiếp tục"
    },
  "tr": {
      "hint": "Bir ipucu",
      "undo": "Geri al",
      "preview": "Ön izleme",
      "new": "Yeni bir zorluk",
      "advanced": "Gelişmiş",
      "practice": "Alıştırma",
      "noHint": "Kesintisi yok, önce notlarınızı kontrol edin",
      "assisted": "Yardımcı",
      "best": "Rekor",
      "next": "Bir sonraki adım",
      "retry": "Sahneyi tekrar dene",
      "tomorrow": "Yarınki rezervasyonlar",
      "challenge": "{n} Çalışması",
      "hold": "Bakmak için tutun, devam etmek için bırakın"
    },
  "id": {
      "hint": "Satu petunjuk",
      "undo": "Urung",
      "preview": "Pratinjau",
      "new": "Tantangan baru",
      "advanced": "Lanjutan",
      "practice": "Latihan",
      "noHint": "Tidak ada pengurangan; periksa nilaimu dulu",
      "assisted": "Dibantu",
      "best": "Terbaik",
      "next": "Langkah berikutnya",
      "retry": "Coba lagi",
      "tomorrow": "Pemesanan besok",
      "challenge": "Tantangan {n}",
      "hold": "Tahan untuk melihat; lepaskan untuk melanjutkan"
    },
  "zh-TW": {
      "hint": "提示一步",
      "undo": "復原",
      "preview": "預覽",
      "new": "新挑戰",
      "advanced": "進階",
      "practice": "練習",
      "noHint": "暫無線索，請先檢查標記",
      "assisted": "已使用輔助",
      "best": "最佳",
      "next": "下一步",
      "retry": "重試本關",
      "tomorrow": "明日預訂",
      "challenge": "挑戰 {n}",
      "hold": "按住觀察，鬆手繼續"
    },
  "ru": {
      "hint": "Один подсказ",
      "undo": "Отмена",
      "preview": "Просмотр",
      "new": "Новая задача",
      "advanced": "Продвинутый уровень",
      "practice": "Тренировка",
      "noHint": "Нет вычетов; сначала проверьте свои оценки",
      "assisted": "Помощь",
      "best": "Рекорд",
      "next": "Следующий шаг",
      "retry": "Этап повторных попыток",
      "tomorrow": "Завтрашние бронирования",
      "challenge": "Вызов {n}",
      "hold": "Удерживайте, чтобы посмотреть; отпустите, чтобы продолжить"
    },
  "it": {
      "hint": "Un suggerimento",
      "undo": "Annulla",
      "preview": "Anteprima",
      "new": "Una nuova sfida",
      "advanced": "Avanzate",
      "practice": "Allenamento",
      "noHint": "Nessuna deduzione; controlla prima i tuoi voti",
      "assisted": "Assistito",
      "best": "Record",
      "next": "Il prossimo passo",
      "retry": "Riprovare la fase",
      "tomorrow": "Le prenotazioni di domani",
      "challenge": "Sfida {n}",
      "hold": "Tenere premuto per guardare; rilasciare per continuare"
    }});
  const t=(key,values)=>I.t('quality.'+key,values);
  const style=document.createElement('style');
  style.textContent='.quality-button{min-width:44px;min-height:44px;padding:6px 10px;border:1px solid #a5b19c;border-radius:8px 5px 9px 6px;background:#fffdf2;color:#424c40;font:inherit;cursor:pointer;flex-shrink:0}.quality-button:focus-visible{outline:2px solid #5b7352;outline-offset:2px}.quality-hint{outline:3px dashed #6a8460!important;outline-offset:-4px}.quality-button:disabled{opacity:.5;cursor:default}';
  document.head.append(style);
  function button(id,key,action,anchor){
    const b=document.createElement('button');b.id=id;b.type='button';b.className='quality-button';b.dataset.i18n='quality.'+key;b.textContent=t(key);b.addEventListener('click',action);anchor.before(b);return b;
  }
  window.GameQuality={t,button};
})();
