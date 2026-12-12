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
    'pt-BR': ['{n} juntos! Toque para ganhar {p} pontos.','Faltam {n} pontos para a próxima estrela']
  };
  const messages = {};
  for (const [lang, lines] of Object.entries(rows)) {
    const parts = lines.join('|').split('|');
    messages[lang] = Object.fromEntries(keys.map((k,i) => [k,parts[i]]));
    [messages[lang].joined,messages[lang].more] = feedback[lang];
  }
  BooplandI18n.register('puff-pops',messages);
})();