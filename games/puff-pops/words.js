(() => {
  const keys = ('title|help|sound|close|levels|level|score|clear|free|undo|hint|retry|next|new|best|big|win|end|stuck|board|tap|plan|bigger|hold|invalid|bad|try|preview|points|again|replace|yes|cancel|moves|all|saved').split('|');
  const rows = {
    'zh-CN': [
      '绒球碰碰消|怎么玩|音效|关闭|选关|第 {n} 关|得分|清空|自由局|撤销|提示|重玩|下一关|换一局|最高分|最大团|全消啦！|48 关全清！|只剩单只了|绒球棋盘，方向键选择，空格消除',
      '点掉横竖相连的同款绒球，清空棋盘！|上面的会落下，空列右边的会向左靠。|先聚大团，分数更高！|按住预览落点，移开可取消。|同款至少两只，斜着不算哦|这局面已无法清空，试试撤销|点亮的这团能通向最高分|松手消除，移开取消|一团 {n} 只得 {p} 分。清空才计星。|从头再来？|换一局会替换当前自由局。|确定|取消|{n} 步|清空 {n} / 48|继续'
    ],
    en: [
      'Puff Pops|How to play|Sound|Close|Levels|Level {n}|Score|Clear|Free play|Undo|Hint|Retry|Next level|New board|Best|Biggest group|All clear!|All 48 cleared!|No pairs left|Puff board. Arrow keys to select, Space to pop.',
      'Tap matching neighbors across or down. Clear the board!|Puffs drop and columns slide left to fill gaps.|Join bigger groups for more points!|Hold to preview. Slide away to cancel.|Match at least two, no diagonals.|No way to clear from here. Try Undo.|This group leads to the best score from here.|Release to pop or slide away to cancel.|{n} puffs score {p}. Clear the board to earn stars.|Start over?|Replace your current free play board?|OK|Cancel|{n} moves|{n} / 48 cleared|Resume'
    ],
    ja: [
      'もふもふポン|遊び方|効果音|閉じる|ステージ選択|ステージ {n}|スコア|全消し|フリー|戻す|ヒント|やり直す|次へ|新しい盤面|ベスト|最大の組|全消し成功！|全48面クリア！|ペアがないよ|方向キーで選択、スペースで消す',
      '縦横でつながる同じ子をタップして、全部消そう！|上の子は落ちて、空いた列には右の列が左に詰まるよ。|大きな組にしてから消すと高得点！|長押しで移動先を確認。指をずらすとキャンセル。|縦横に同じ子が2匹以上必要だよ|もう全消しできないよ。一手戻してみよう|光る組から消すとここからの最高点を狙えるよ|離すと消えるよ。ずらしてキャンセル|{n}匹で{p}点。全消しで星を獲得。|最初からやり直す？|フリーの盤面を入れ替える？|はい|キャンセル|{n}手|{n} / 48 クリア|続きから'
    ],
    ko: [
      '솜뭉치 팡팡|게임 방법|효과음|닫기|레벨 선택|레벨 {n}|점수|완료|자유 모드|되돌리기|힌트|다시 하기|다음 레벨|새 게임|최고 점수|최대 무리|모두 지웠어요!|48개 레벨 완료!|짝이 없어요|방향키로 선택하고 스페이스로 지우세요.',
      '가로나 세로로 붙은 같은 솜뭉치를 눌러 모두 지우세요!|위에서 떨어지고 빈 열은 왼쪽으로 채워져요.|크게 모아 지울수록 점수가 높아요!|길게 눌러 미리 보고 옆으로 밀어 취소해요.|가로나 세로로 두 개 이상 붙어야 해요|더는 다 지울 수 없어요. 한 수 물러 보세요.|빛나는 무리부터 지우면 현재 최고점을 노릴 수 있어요.|놓으면 지워져요. 밀어서 취소하세요.|{n}개를 지우면 {p}점. 모두 지워야 별을 얻어요.|처음부터 할까요?|자유 모드의 현재 판을 바꿀까요?|확인|취소|{n}회|{n} / 48 완료|이어서'
    ],
    fr: [
      'Pompons pop|Règles|Son|Fermer|Niveaux|Niveau {n}|Score|Vide|Jeu libre|Annuler|Indice|Rejouer|Suite|Autre grille|Record|Plus grand groupe|Grille vidée !|48 niveaux finis !|Plus de paires|Flèches pour choisir, espace pour éliminer.',
      'Touche les voisins identiques en ligne ou en colonne. Vide la grille !|Les pompons tombent et les colonnes se tassent à gauche.|Rassemble de grands groupes pour marquer plus !|Maintiens pour prévoir la chute. Glisse pour annuler.|Il en faut deux ou plus, sans diagonales.|Impossible de finir. Annule un coup.|Ce groupe permet le meilleur score encore possible.|Relâche pour jouer ou glisse pour annuler.|{n} pompons valent {p} points. Vide la grille pour gagner des étoiles.|Recommencer ?|Remplacer la grille du jeu libre ?|OK|Retour|{n} coups|{n} / 48 terminés|Reprendre'
    ],
    de: [
      'Wollknäuel|Spielregeln|Ton|Schließen|Levelwahl|Level {n}|Punkte|Leer|Freispiel|Zurück|Tipp|Neustart|Weiter|Neues Feld|Rekord|Größte Gruppe|Alles weg!|Alle 48 geschafft!|Keine Paare mehr|Mit Pfeiltasten wählen und mit Leertaste entfernen.',
      'Tippe gleiche Nachbarn waagerecht oder senkrecht an. Räume alles ab!|Die Knäuel fallen nach unten. Spalten rücken nach links auf.|Große Gruppen bringen mehr Punkte!|Für Vorschau gedrückt halten. Zum Abbrechen wegziehen.|Mindestens zwei, diagonal zählt nicht.|Nicht mehr lösbar. Nimm einen Zug zurück.|Diese Gruppe führt zur besten noch möglichen Punktzahl.|Loslassen zum Spielen, wegziehen zum Abbrechen.|{n} Knäuel geben {p} Punkte. Sterne gibt es nur für ein leeres Feld.|Neu starten?|Das aktuelle Freispiel ersetzen?|OK|Abbrechen|{n} Züge|{n} / 48 geschafft|Weiter'
    ],
    es: [
      'Bolas de lana|Cómo jugar|Sonido|Cerrar|Niveles|Nivel {n}|Puntos|Vacío|Libre|Deshacer|Pista|Reintentar|Siguiente|Otro tablero|Récord|Grupo mayor|¡Todo limpio!|¡48 superados!|No quedan pares|Flechas para elegir y espacio para eliminar.',
      'Toca vecinos iguales en horizontal o vertical. ¡Vacía el tablero!|Las bolas caen y las columnas se juntan a la izquierda.|¡Junta grupos grandes para ganar más puntos!|Mantén pulsado para prever la caída. Desliza para cancelar.|Al menos dos, sin diagonales.|Ya no puedes vaciarlo. Deshaz un paso.|Este grupo permite la mejor puntuación posible desde aquí.|Suelta para eliminar o desliza para cancelar.|{n} bolas dan {p} puntos. Vacía el tablero para ganar estrellas.|¿Reiniciar?|¿Reemplazar el tablero libre actual?|Aceptar|Cancelar|{n} jugadas|{n} / 48 superados|Continuar'
    ],
    'pt-BR': [
      'Pompom Pop|Como jogar|Som|Fechar|Fases|Fase {n}|Pontos|Limpar|Livre|Desfazer|Dica|Reiniciar|Próxima|Novo jogo|Recorde|Maior grupo|Tudo limpo!|48 fases completas!|Sem pares|Use as setas para escolher e espaço para remover.',
      'Toque nos vizinhos iguais na horizontal ou vertical. Limpe o tabuleiro!|Os pompons caem e as colunas deslizam para a esquerda.|Junte grupos maiores para ganhar mais pontos!|Segure para prever a queda. Arraste para cancelar.|Pelo menos dois, sem diagonais.|Não dá mais para limpar. Desfaça uma jogada.|Esse grupo leva à melhor pontuação possível a partir daqui.|Solte para remover ou arraste para cancelar.|{n} pompons valem {p} pontos. Limpe tudo para ganhar estrelas.|Recomeçar?|Trocar o tabuleiro do modo livre?|OK|Cancelar|{n} jogadas|{n} / 48 completas|Continuar'
    ],
    "vi": [
      "Chạm bóng bông|Cách chơi|Âm thanh|Đóng|Chọn màn|Màn {n}|Điểm|Xóa|Chơi tự do|Hoàn tác|Gợi ý|Thử lại|Màn tiếp|Bàn mới|Kỷ lục|Nhóm lớn nhất|Đã dọn sạch!|Hoàn thành 48 màn!|Chỉ còn các viên lẻ|Bàn bóng bông. Dùng mũi tên để chọn, phím cách để xóa.",
      "Chạm các bóng bông giống nhau nối ngang hoặc dọc để dọn sạch bàn!|Bóng phía trên rơi xuống, các cột trượt sang trái lấp chỗ trống.|Gom nhóm càng lớn, điểm càng cao!|Giữ để xem bóng sẽ rơi đâu. Kéo ra để hủy.|Tối thiểu hai bóng giống nhau, không tính đường chéo.|Không thể dọn sạch từ đây. Hãy hoàn tác.|Nhóm sáng dẫn đến điểm cao nhất từ đây.|Thả để xóa, trượt ra để hủy.|Nhóm {n} bóng được {p} điểm. Dọn sạch bàn mới nhận sao.|Bắt đầu lại?|Thay thế bàn chơi tự do hiện tại?|Đồng ý|Hủy|{n} bước|Đã dọn {n} / 48|Tiếp tục"
    ],
    "tr": [
      "Ponpon eşleştir|Nasıl oynanır|Ses|Kapat|Bölümler|Bölüm {n}|Puan|Temizle|Serbest oyun|Geri al|İpucu|Tekrar dene|Sonraki bölüm|Yeni tahta|Rekor|En büyük grup|Hepsi gitti!|48 bölüm de tamam!|Yalnız tekler kaldı|Ponpon tahtası. Yön tuşlarıyla seç, boşlukla patlat.",
      "Yatay veya dikey bitişik aynı ponponları patlat ve tahtayı temizle!|Ponponlar düşer, boş sütunların sağındakiler sola kayar.|Büyük gruplarla daha çok puan kazan!|Nereye düşeceklerini görmek için basılı tut. İptal için dışarı kaydır.|En az iki aynı ponpon gerekli. Çaprazlar sayılmaz.|Buradan tahta temizlenemez. Geri almayı dene.|Işıklı gruptan başlayarak en yüksek puana ulaşabilirsin.|Patlatmak için bırak, iptal için dışarı kaydır.|{n} ponpon {p} puan kazandırır. Yıldız için tahtayı temizle.|Baştan başlansın mı?|Serbest oyun tahtan değiştirilsin mi?|Tamam|İptal|{n} hamle|Tamamlanan {n} / 48|Devam et"
    ],
    "id": [
      "Cocokkan Pompon|Cara bermain|Suara|Tutup|Level|Level {n}|Skor|Bersihkan|Main bebas|Urung|Petunjuk|Coba lagi|Level berikut|Papan baru|Terbaik|Kelompok terbesar|Papan kosong!|Semua 48 level selesai!|Tinggal pompon tunggal|Papan pompon. Pilih dengan tombol panah, hapus dengan Spasi.",
      "Ketuk pompon sejenis yang bersambung mendatar atau tegak. Kosongkan papan!|Pompon di atas akan jatuh dan kolom bergeser ke kiri untuk mengisi celah.|Gabungkan kelompok besar untuk skor lebih tinggi!|Tahan untuk melihat tempat jatuhnya pompon. Geser keluar untuk batal.|Minimal dua yang sama. Diagonal tidak dihitung.|Papan ini tak bisa dikosongkan lagi. Coba urungkan.|Mulai dari kelompok yang menyala untuk meraih skor tertinggi.|Lepaskan untuk meletuskan, geser menjauh untuk batal.|Kelompok {n} pompon bernilai {p} poin. Bintang hanya dihitung jika papan kosong.|Mulai ulang?|Ganti papan permainan bebas saat ini?|Ya|Batal|{n} langkah|Tuntas {n} / 48|Lanjutkan"
    ],
    "zh-TW": [
      "絨球碰碰消|怎麼玩|音效|關閉|選關|第 {n} 關|得分|清空|自由局|復原|提示|重玩|下一關|換一局|最高分|最大團|全消啦！|48 關全清！|只剩單隻了|絨球棋盤，方向鍵選擇，空格消除", "點掉橫豎相連的同款絨球，清空棋盤！|上面的會落下，空列右邊的會向左靠。|先聚大團，分數更高！|按住預覽落點，移開可取消。|同款至少兩隻，斜著不算哦|這局面已無法清空，試試復原|點亮的這團能通向最高分|鬆手消除，移開取消|一團 {n} 只得 {p} 分。清空才計星。|從頭再來？|換一局會替換當前自由局。|確定|取消|{n} 步|清空 {n} / 48|繼續"
    ],
    "ru": [
      "Шарики из пуха|Как играть|Звук|Закрыть|Уровни|Уровень {n}|Счёт|Очистить|Свободная игра|Отменить ход|Подсказка|Ещё раз|Дальше|Новое поле|Рекорд|Самая большая группа|Всё убрано!|Все 48 уровней пройдены!|Остались только одиночки|Поле пушистиков. Выберите стрелками, уберите пробелом.",
      "Уберите всех одинаковых пушистиков, соединённых по горизонтали или вертикали!|Пушистики падают вниз, а столбцы сдвигаются влево на пустое место.|Чем больше группа, тем выше счёт!|Удерживай, чтобы увидеть, куда упадут пушистики. Для отмены отведи палец.|Нужно хотя бы два одинаковых. Диагональ не считается.|Сейчас поле уже не очистить. Отмените ход.|Выделенная группа ведёт к лучшему результату отсюда.|Отпустите, чтобы убрать. Отведите палец для отмены.|Пушистиков в группе · {n}, очков · {p}. Звёзды дают только за полную очистку.|Начать сначала?|Заменить текущее поле свободной игры?|Да|Отмена|Ходов — {n}|Пройдено {n} / 48|Продолжить"
    ],
    "it": [
      "Pompon in coppia|Come si gioca|Audio|Chiudi|Livelli|Livello {n}|Punti|Cancella|Gioco libero|Annulla mossa|Aiuto|Riprova|Livello dopo|Nuovo campo|Record|Gruppo più grande|Tutto pulito!|Completati tutti i 48 livelli!|Restano solo pompon isolati|Tabellone dei pompon. Scegli con le frecce, elimina con Spazio.",
      "Tocca i pompon uguali uniti in orizzontale o verticale. Svuota il tabellone!|I pompon cadono e le colonne scorrono a sinistra per riempire i vuoti.|Forma gruppi più grandi per più punti!|Tieni premuto per vedere dove cadranno i pompon. Sposta il dito per annullare.|Servono almeno due uguali, le diagonali non contano.|Da qui non si può finire. Annulla una mossa.|Il gruppo evidenziato può portarti al punteggio massimo.|Rilascia per eliminare o allontana il dito per annullare.|Un gruppo di {n} vale {p} punti. Svuota il tabellone per le stelle.|Ricominciare?|Sostituire il tabellone libero attuale?|Conferma|Annulla|{n} mosse|Completati {n} / 48|Riprendi"
    ]
  };
  const feedback = {
    'zh-CN': ['聚成 {n} 只，一次消掉 +{p}！','再得 {n} 分就能多一颗星'],
    en: ['{n} together! Pop them for +{p}.','{n} more points for the next star'],
    ja: ['{n}匹つながった！まとめて消すと +{p}点','次の星まであと{n}点'],
    ko: ['{n}개가 모였어요! 한 번에 지우면 +{p}점','다음 별까지 {n}점'],
    fr: ['{n} ensemble ! Touche-les pour +{p}.','Encore {n} points pour une étoile de plus'],
    de: ['{n} zusammen! Auf einmal gibt das +{p}.','Noch {n} Punkte bis zum nächsten Stern'],
    es: ['¡{n} juntas! Tócalas para sumar {p}.','Faltan {n} puntos para otra estrella'],
    'pt-BR': ['{n} juntos! Toque para ganhar {p} pontos.','Faltam {n} pontos para a próxima estrela'],
    "vi": ["Nhóm {n} bóng, xóa cả nhóm được +{p}!","Thêm {n} điểm để nhận sao tiếp theo"],
    "tr": ["{n} ponpon birleşti! Tek hamlede +{p} puan!","Bir sonraki yıldız için {n} puan daha"],
    "id": ["Grup {n} pompon! Hapus sekaligus untuk +{p} poin!","{n} poin lagi untuk bintang berikutnya"],
    "zh-TW": ["聚成 {n} 只，一次消掉 +{p}！","再得 {n} 分就能多一顆星"],
    "ru": ["Вместе {n}! Убери за один ход и получи +{p}!","До следующей звезды ещё {n} очк."],
    "it": ["Un gruppo di {n}! Eliminali insieme per +{p} punti!","Ancora {n} punti per la prossima stella"]
  };
  const seams = {
    "zh-CN": {
      "seam": "滑向虚线圈可连消，移出棋盘取消",
      "chain": "按住后，虚线圈标出落下后新拼成的团。滑过去松手就连消两团，也可留着继续拼大。键盘用 Shift + Enter 预览，方向键选第二团，回车确认，Esc 取消。"
    },
    "en": {
      "seam": "Slide to dashes to pop twice. Leave board to cancel.",
      "chain": "Hold to see newly joined groups in dashed rings. Slide to one and release to pop both, or save it for later. Shift + Enter previews, arrows aim, Enter confirms, Esc cancels."
    },
    "ja": {
      "seam": "点線へ滑らせて連消し。盤外で中止",
      "chain": "長押しで落下後につながる組を点線で表示。そこへ滑らせて離すと連消し。残して育ててもOK。Shift + Enter で予測、矢印で選び Enter で確定、Esc で中止。"
    },
    "ko": {
      "seam": "점선으로 밀어 연쇄 제거, 보드 밖으로 취소",
      "chain": "길게 누르면 새로 합쳐질 무리에 점선이 떠요. 그쪽으로 밀어 놓으면 두 무리를 터뜨려요. 남겨서 키워도 돼요. Shift + Enter 미리보기, 방향키 선택, Enter 확인, Esc 취소."
    },
    "fr": {
      "seam": "Glisse vers les pointillés pour enchaîner. Sors pour annuler.",
      "chain": "Maintiens pour voir en pointillés les groupes formés après la chute. Glisse sur un groupe et relâche pour l’éclater aussi, ou garde-le. Maj + Entrée pour prévoir, flèches pour viser, Entrée pour valider, Échap pour annuler."
    },
    "de": {
      "seam": "Zu den Strichen ziehen für zwei Züge. Außerhalb abbrechen.",
      "chain": "Halte gedrückt. Neue Gruppen sind gestrichelt markiert. Ziehe zu einer und lasse los, um beide zu entfernen, oder hebe sie auf. Umschalt + Enter zeigt die Vorschau, Pfeile wählen, Enter bestätigt, Esc bricht ab."
    },
    "es": {
      "seam": "Desliza al punteado para encadenar. Sal para cancelar.",
      "chain": "Mantén pulsado para ver en líneas de puntos los grupos que se formarán. Desliza hasta uno y suelta para eliminar ambos, o guárdalo. Mayús + Intro para prever, flechas para elegir, Intro para confirmar y Esc para cancelar."
    },
    "pt-BR": {
      "seam": "Arraste ao pontilhado para encadear. Saia para cancelar.",
      "chain": "Segure para ver os novos grupos pontilhados. Arraste até um e solte para estourar os dois, ou guarde-o. Shift + Enter mostra a prévia, setas escolhem, Enter confirma e Esc cancela."
    },
    "vi": {
      "seam": "Kéo đến nét đứt để nối, ra ngoài để hủy",
      "chain": "Giữ để xem nhóm mới nối có vòng nét đứt. Kéo đến đó và thả để xóa cả hai, hoặc giữ lại. Shift + Enter xem trước, phím mũi tên chọn, Enter xác nhận, Esc hủy."
    },
    "tr": {
      "seam": "İkinci grup için kesikli çizgiye sürükle. Dışarıda iptal.",
      "chain": "Yeni grupları kesikli halkalarda görmek için basılı tut. İkisini de patlatmak için birine sürükleyip bırak veya beklet. Shift + Enter önizleme, oklar seçim, Enter onay, Esc iptal."
    },
    "id": {
      "seam": "Geser ke garis putus untuk lanjut. Keluar untuk batal.",
      "chain": "Tahan untuk melihat kelompok baru dalam garis putus-putus. Geser lalu lepas di sana untuk meletuskan keduanya, atau simpan. Shift + Enter untuk pratinjau, panah memilih, Enter konfirmasi, Esc batal."
    },
    "zh-TW": {
      "seam": "滑向虛線圈可連消，移出棋盤取消",
      "chain": "按住後，虛線圈標出落下後新拼成的團。滑過去放開就連消兩團，也可留著繼續拼大。鍵盤用 Shift + Enter 預覽，方向鍵選第二團，Enter 確認，Esc 取消。"
    },
    "ru": {
      "seam": "К пунктиру — вторая группа. За поле — отмена.",
      "chain": "Удерживайте, чтобы увидеть новые группы в пунктирных кольцах. Переведите палец на одну и отпустите, чтобы убрать обе, или оставьте её. Shift + Enter — просмотр, стрелки — выбор, Enter — подтвердить, Esc — отменить."
    },
    "it": {
      "seam": "Scorri ai tratteggi per concatenare. Esci per annullare.",
      "chain": "Tieni premuto per vedere i gruppi nuovi tratteggiati. Scorri su uno e rilascia per eliminarli entrambi, oppure conservalo. Maiusc + Invio per l’anteprima, frecce per scegliere, Invio per confermare, Esc per annullare."
    }
  };
  const messages = {};
  for (const [lang, lines] of Object.entries(rows)) {
    const parts = lines.join('|').split('|');
    messages[lang] = Object.fromEntries(keys.map((k,i) => [k,parts[i]]));
    [messages[lang].joined,messages[lang].more] = feedback[lang];
    Object.assign(messages[lang],seams[lang]);
  }
  BooplandI18n.register('puff-pops',messages);
})();