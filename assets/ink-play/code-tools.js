'use strict';

// A pending clipboard permission can outlive the editor or a newer draft.
window.BooplandCodes = Object.freeze({
  label: key => BooplandI18n.t('inkCode.' + key),
  async copy(code, field, current) {
    try {
      await navigator.clipboard.writeText(code);
      if (current()) return 'copied';
    } catch {
      if (!current()) return;
      field.focus();
      field.select();
      return 'manual';
    }
  },
});

BooplandI18n.register("inkCode", {
  "zh-CN": {
    "copy": "复制题码",
    "copied": "题码已复制",
    "manual": "已选中题码，请手动复制",
    "draft": "请先读题或撤销输入",
    "bad": "题码有误，画板未改动"
  },
  "en": {
    "copy": "Copy code",
    "copied": "Code copied",
    "manual": "Code selected. Copy it manually.",
    "draft": "Load the code or undo your edit",
    "bad": "Invalid code. Board unchanged."
  },
  "ja": {
    "copy": "コードをコピー",
    "copied": "コピーしました",
    "manual": "選択したコードをコピーしてください",
    "draft": "コードを読み込むか、入力を元に戻そう",
    "bad": "コードを確認してください。盤面は変わりません"
  },
  "ko": {
    "copy": "코드 복사",
    "copied": "복사 완료",
    "manual": "선택한 코드를 직접 복사하세요",
    "draft": "코드를 불러오거나 입력을 취소하세요",
    "bad": "잘못된 코드예요. 보드는 그대로예요"
  },
  "fr": {
    "copy": "Copier le code",
    "copied": "Code copié",
    "manual": "Copiez le code sélectionné.",
    "draft": "Chargez le code ou annulez la saisie",
    "bad": "Code invalide. Plateau inchangé."
  },
  "de": {
    "copy": "Code kopieren",
    "copied": "Code kopiert",
    "manual": "Markierten Code selbst kopieren",
    "draft": "Code laden oder Eingabe zurücknehmen",
    "bad": "Ungültiger Code. Brett unverändert."
  },
  "es": {
    "copy": "Copiar código",
    "copied": "Código copiado",
    "manual": "Copia el código seleccionado.",
    "draft": "Carga el código o deshaz la edición",
    "bad": "Código no válido. Tablero sin cambios."
  },
  "pt-BR": {
    "copy": "Copiar código",
    "copied": "Código copiado",
    "manual": "Copie o código selecionado.",
    "draft": "Carregue o código ou desfaça a edição",
    "bad": "Código inválido. Tabuleiro inalterado."
  },
  "vi": {
    "copy": "Chép mã",
    "copied": "Đã chép mã",
    "manual": "Hãy sao chép mã đã chọn.",
    "draft": "Đọc mã hoặc hoàn tác",
    "bad": "Mã sai. Bàn chơi vẫn giữ nguyên."
  },
  "tr": {
    "copy": "Kodu kopyala",
    "copied": "Kod kopyalandı",
    "manual": "Seçili kodu elle kopyala.",
    "draft": "Kodu yükle ya da girişi geri al",
    "bad": "Kod geçersiz. Tahta değişmedi."
  },
  "id": {
    "copy": "Salin kode",
    "copied": "Kode disalin",
    "manual": "Salin kode yang dipilih secara manual.",
    "draft": "Muat kode atau batalkan perubahan",
    "bad": "Kode salah. Papan tetap sama."
  },
  "zh-TW": {
    "copy": "複製題碼",
    "copied": "題碼已複製",
    "manual": "已選取題碼，請手動複製",
    "draft": "請先讀題或復原輸入",
    "bad": "題碼有誤，畫板未變動"
  },
  "ru": {
    "copy": "Копировать код",
    "copied": "Код скопирован",
    "manual": "Скопируйте выделенный код вручную",
    "draft": "Загрузите код или отмените ввод",
    "bad": "Код неверен. Поле не изменено"
  },
  "it": {
    "copy": "Copia codice",
    "copied": "Codice copiato",
    "manual": "Copia il codice selezionato.",
    "draft": "Carica il codice o annulla la modifica",
    "bad": "Codice non valido. Schema invariato."
  }
});
