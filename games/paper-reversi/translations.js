(() => {
const dict={
  "zh-CN": {
    "title": "纸间黑白棋",
    "help": "玩法",
    "close": "关闭玩法",
    "blackPlayer": "你 · 黑方",
    "whitePlayer": "电脑 · 白方",
    "board": "八行八列的黑白棋盘",
    "legend": "可落子",
    "difficulty": "电脑难度",
    "easy": "入门",
    "advanced": "进阶",
    "restart": "重开一局",
    "rulesMove": "你执黑先行。点一个铅笔点落子，把白子夹在两枚黑子之间。同一手可以沿横、竖、斜线同时翻转多排棋子。",
    "rulesPass": "无处落子的一方自动跳过。双方都不能走时立即数子，即使还有空格也会结算。子多者胜，子数相同为和棋。",
    "rulesKeys": "用键盘时，按 Tab 进入棋盘，方向键选格，回车或空格落子。",
    "yourTurn": "该你落子",
    "thinking": "白方思考中",
    "win": "你赢了",
    "lose": "白方获胜",
    "draw": "和棋",
    "options": "可选落点 · {n}",
    "computerHelp": "电脑正在选择落点。",
    "passWhite": "白方无处落子，你继续。",
    "passBlack": "黑方无处落子，白方继续。",
    "result": "终局 · 黑 {black}，白 {white}",
    "lastMove": "上一手 · {pos}",
    "black": "黑子",
    "white": "白子",
    "empty": "空格",
    "legal": "可落子"
  },
  "en": {
    "title": "Paper Reversi",
    "help": "How to play",
    "close": "Close rules",
    "blackPlayer": "You · Black",
    "whitePlayer": "CPU · White",
    "board": "Eight by eight Reversi board",
    "legend": "Legal move",
    "difficulty": "Difficulty",
    "easy": "Beginner",
    "advanced": "Advanced",
    "restart": "New game",
    "rulesMove": "You play black and move first. Place a disc on a pencil dot to trap a run of white discs between two black ones. Every trapped line flips, horizontally, vertically or diagonally.",
    "rulesPass": "A side with no legal move passes automatically. When neither side can move, count the discs, even if squares are still empty. The larger count wins. An equal count is a draw.",
    "rulesKeys": "For keyboard play, Tab to the board, move with the arrow keys and press Enter or Space to place a disc.",
    "yourTurn": "Your move",
    "thinking": "White is thinking",
    "win": "You win",
    "lose": "White wins",
    "draw": "A draw",
    "options": "Available moves · {n}",
    "computerHelp": "Choosing a square…",
    "passWhite": "White passes. Play again.",
    "passBlack": "Black passes. White plays again.",
    "result": "Final count · Black {black}, White {white}",
    "lastMove": "Last move · {pos}",
    "black": "Black disc",
    "white": "White disc",
    "empty": "Empty square",
    "legal": "Legal move"
  },
  "ja": {
    "title": "紙のリバーシ",
    "help": "遊び方",
    "close": "遊び方を閉じる",
    "blackPlayer": "あなた · 黒",
    "whitePlayer": "コンピューター · 白",
    "board": "縦横8マスのリバーシ盤",
    "legend": "置けるマス",
    "difficulty": "相手の強さ",
    "easy": "入門",
    "advanced": "上級",
    "restart": "最初から",
    "rulesMove": "あなたは黒で先手です。鉛筆の点に石を置いて白石を挟みましょう。縦・横・斜めに挟んだ石は、一手ですべて黒に返ります。",
    "rulesPass": "置ける場所がない側は自動でパスします。両者とも置けなくなったら空きマスがあっても終局です。石の多い側が勝ち、同数なら引き分けです。",
    "rulesKeys": "キーボードでは Tab で盤に移り、矢印キーでマスを選び、Enter またはスペースで石を置きます。",
    "yourTurn": "あなたの番",
    "thinking": "白の手番",
    "win": "あなたの勝ち",
    "lose": "白の勝ち",
    "draw": "引き分け",
    "options": "置けるマス · {n}",
    "computerHelp": "白が次の一手を選んでいます。",
    "passWhite": "白はパス。続けて置けます。",
    "passBlack": "黒はパス。白が続けて置きます。",
    "result": "終局 · 黒 {black}、白 {white}",
    "lastMove": "直前の手 · {pos}",
    "black": "黒石",
    "white": "白石",
    "empty": "空きマス",
    "legal": "置けるマス"
  },
  "ko": {
    "title": "종이 리버시",
    "help": "게임 방법",
    "close": "게임 방법 닫기",
    "blackPlayer": "나 · 흑",
    "whitePlayer": "컴퓨터 · 백",
    "board": "가로세로 여덟 칸의 리버시 판",
    "legend": "둘 수 있는 곳",
    "difficulty": "난이도",
    "easy": "입문",
    "advanced": "고급",
    "restart": "새 게임",
    "rulesMove": "흑돌을 잡고 먼저 시작합니다. 연필 점에 돌을 놓아 두 흑돌 사이에 백돌을 가두세요. 가로, 세로, 대각선으로 가둔 돌이 한 번에 모두 뒤집힙니다.",
    "rulesPass": "놓을 자리가 없는 쪽은 자동으로 차례를 넘깁니다. 빈칸이 남아 있어도 양쪽 모두 둘 수 없으면 끝납니다. 돌이 더 많은 쪽이 이기고 같으면 무승부입니다.",
    "rulesKeys": "키보드에서는 Tab으로 판에 들어간 뒤 방향키로 칸을 고르고 Enter 또는 스페이스바로 돌을 놓으세요.",
    "yourTurn": "내 차례",
    "thinking": "백의 차례",
    "win": "이겼어요",
    "lose": "백의 승리",
    "draw": "무승부",
    "options": "둘 수 있는 곳 · {n}",
    "computerHelp": "컴퓨터가 놓을 곳을 고르는 중입니다.",
    "passWhite": "백이 차례를 넘겼어요. 한 번 더 두세요.",
    "passBlack": "흑이 차례를 넘깁니다. 백이 한 번 더 둡니다.",
    "result": "최종 결과 · 흑 {black}, 백 {white}",
    "lastMove": "마지막 수 · {pos}",
    "black": "흑돌",
    "white": "백돌",
    "empty": "빈칸",
    "legal": "둘 수 있는 곳"
  },
  "fr": {
    "title": "Reversi sur papier",
    "help": "Règles",
    "close": "Fermer les règles",
    "blackPlayer": "Vous · Noirs",
    "whitePlayer": "Ordi · Blancs",
    "board": "Plateau de Reversi de huit cases sur huit",
    "legend": "Coup possible",
    "difficulty": "Difficulté",
    "easy": "Débutant",
    "advanced": "Avancé",
    "restart": "Rejouer",
    "rulesMove": "Vous avez les noirs et commencez. Posez un pion sur un point de crayon pour encadrer des pions blancs. Toutes les lignes encadrées se retournent, à l’horizontale, à la verticale et en diagonale.",
    "rulesPass": "Si un camp ne peut pas jouer, il passe automatiquement. Quand les deux camps sont bloqués, on compte les pions, même s’il reste des cases vides. Le camp majoritaire gagne. À égalité, c’est un match nul.",
    "rulesKeys": "Au clavier, utilisez Tab pour accéder au plateau, les flèches pour choisir une case et Entrée ou Espace pour jouer.",
    "yourTurn": "À vous de jouer",
    "thinking": "Les blancs réfléchissent",
    "win": "Vous gagnez",
    "lose": "Les blancs gagnent",
    "draw": "Match nul",
    "options": "Coups possibles · {n}",
    "computerHelp": "L’ordinateur choisit son coup.",
    "passWhite": "Les blancs passent. Rejouez.",
    "passBlack": "Les noirs passent. Les blancs rejouent.",
    "result": "Score final · Noirs {black}, blancs {white}",
    "lastMove": "Dernier coup · {pos}",
    "black": "Pion noir",
    "white": "Pion blanc",
    "empty": "Case vide",
    "legal": "Coup possible"
  },
  "de": {
    "title": "Reversi auf Papier",
    "help": "Spielregeln",
    "close": "Spielregeln schließen",
    "blackPlayer": "Du · Schwarz",
    "whitePlayer": "CPU · Weiß",
    "board": "Reversibrett mit acht mal acht Feldern",
    "legend": "Möglicher Zug",
    "difficulty": "Spielstärke",
    "easy": "Einstieg",
    "advanced": "Fortgeschritten",
    "restart": "Neue Partie",
    "rulesMove": "Du hast Schwarz und beginnst. Setze auf einen Bleistiftpunkt und schließe weiße Steine zwischen zwei schwarzen ein. Alle eingeschlossenen Reihen werden waagerecht, senkrecht und diagonal umgedreht.",
    "rulesPass": "Wer keinen Zug hat, setzt automatisch aus. Können beide Seiten nicht mehr ziehen, werden die Steine gezählt, auch wenn noch Felder frei sind. Wer mehr Steine hat, gewinnt. Bei Gleichstand endet die Partie unentschieden.",
    "rulesKeys": "Mit Tab gelangst du aufs Brett. Wähle ein Feld mit den Pfeiltasten und setze mit der Eingabe- oder Leertaste.",
    "yourTurn": "Du bist am Zug",
    "thinking": "Weiß überlegt",
    "win": "Du gewinnst",
    "lose": "Weiß gewinnt",
    "draw": "Unentschieden",
    "options": "Mögliche Züge · {n}",
    "computerHelp": "Der Computer wählt ein Feld.",
    "passWhite": "Weiß passt. Du ziehst erneut.",
    "passBlack": "Schwarz passt. Weiß zieht erneut.",
    "result": "Endstand · Schwarz {black}, Weiß {white}",
    "lastMove": "Letzter Zug · {pos}",
    "black": "Schwarzer Stein",
    "white": "Weißer Stein",
    "empty": "Freies Feld",
    "legal": "Möglicher Zug"
  },
  "es": {
    "title": "Reversi de papel",
    "help": "Cómo jugar",
    "close": "Cerrar las reglas",
    "blackPlayer": "Tú · Negras",
    "whitePlayer": "CPU · Blancas",
    "board": "Tablero de Reversi de ocho por ocho",
    "legend": "Jugada legal",
    "difficulty": "Dificultad",
    "easy": "Inicial",
    "advanced": "Avanzada",
    "restart": "Nueva partida",
    "rulesMove": "Juegas con negras y empiezas tú. Coloca una ficha en un punto a lápiz para encerrar fichas blancas entre dos negras. Se voltean todas las filas que encierres en horizontal, vertical y diagonal.",
    "rulesPass": "Si un bando no puede jugar, pasa automáticamente. Cuando ninguno puede mover, se cuentan las fichas aunque queden casillas vacías. Gana quien tenga más. Si ambos tienen el mismo número, hay tablas.",
    "rulesKeys": "Con el teclado, entra al tablero con Tab, elige una casilla con las flechas y juega con Intro o Espacio.",
    "yourTurn": "Tu turno",
    "thinking": "Juegan blancas",
    "win": "Has ganado",
    "lose": "Ganan blancas",
    "draw": "Tablas",
    "options": "Jugadas posibles · {n}",
    "computerHelp": "El ordenador está eligiendo casilla.",
    "passWhite": "Pasan las blancas. Juega otra vez.",
    "passBlack": "Pasan las negras. Repiten las blancas.",
    "result": "Final · Negras {black}, blancas {white}",
    "lastMove": "Última jugada · {pos}",
    "black": "Ficha negra",
    "white": "Ficha blanca",
    "empty": "Casilla vacía",
    "legal": "Jugada legal"
  },
  "pt-BR": {
    "title": "Reversi de papel",
    "help": "Como jogar",
    "close": "Fechar as regras",
    "blackPlayer": "Você · Pretas",
    "whitePlayer": "CPU · Brancas",
    "board": "Tabuleiro de Reversi de oito por oito",
    "legend": "Jogada válida",
    "difficulty": "Dificuldade",
    "easy": "Iniciante",
    "advanced": "Avançado",
    "restart": "Nova partida",
    "rulesMove": "Você joga com as pretas e começa. Coloque uma peça em um ponto a lápis para cercar peças brancas entre duas pretas. Todas as fileiras cercadas viram na horizontal, na vertical e na diagonal.",
    "rulesPass": "Quem não tiver jogadas passa a vez automaticamente. Quando ninguém puder jogar, as peças são contadas, mesmo com casas vazias. Quem tiver mais peças vence. Se as quantidades forem iguais, é empate.",
    "rulesKeys": "No teclado, use Tab para chegar ao tabuleiro, as setas para escolher a casa e Enter ou Espaço para jogar.",
    "yourTurn": "Sua vez",
    "thinking": "Vez das brancas",
    "win": "Você venceu",
    "lose": "As brancas venceram",
    "draw": "Empate",
    "options": "Jogadas possíveis · {n}",
    "computerHelp": "O computador está escolhendo a casa.",
    "passWhite": "As brancas passam. Jogue de novo.",
    "passBlack": "As pretas passam. As brancas jogam de novo.",
    "result": "Placar final · Pretas {black}, brancas {white}",
    "lastMove": "Última jogada · {pos}",
    "black": "Peça preta",
    "white": "Peça branca",
    "empty": "Casa vazia",
    "legal": "Jogada válida"
  },
  "vi": {
    "title": "Cờ lật",
    "help": "Cách chơi",
    "close": "Đóng quy tắc",
    "blackPlayer": "Bạn · Đen",
    "whitePlayer": "CPU · Trắng",
    "board": "Bảng Reversi 8x8",
    "legend": "Ô có thể đi",
    "difficulty": "Độ khó",
    "easy": "Nhập môn",
    "advanced": "Nâng cao",
    "restart": "Ván mới",
    "rulesMove": "Anh chơi đen và đi trước. Đặt một đĩa trên một chấm bút chì để bắt một chuỗi đĩa trắng giữa hai đĩa đen. Mỗi đường bị nhốt sẽ lật ngược, ngang, dọc hoặc chéo.",
    "rulesPass": "Bên hết nước đi hợp lệ sẽ tự động bỏ lượt. Khi cả hai hết nước đi, ván đấu kết thúc dù còn ô trống. Thông thường, bên có nhiều quân hơn thắng. Số quân bằng nhau thì hòa.",
    "rulesKeys": "Để chơi trên bàn phím, Tab đến bảng, di chuyển bằng phím mũi tên và nhấn Enter hoặc Space để đặt đĩa.",
    "yourTurn": "Lượt bạn",
    "thinking": "Trắng đang suy nghĩ",
    "win": "Bạn thắng",
    "lose": "Trắng thắng",
    "draw": "Hòa",
    "options": "Có thể đi · {n}",
    "computerHelp": "Đang chọn một hình vuông...",
    "passWhite": "Trắng hết nước, bạn đi tiếp.",
    "passBlack": "Đen hết nước, trắng đi tiếp.",
    "result": "Đếm cuối · Đen {black}, Trắng {white}",
    "lastMove": "Nước trước · {pos}",
    "black": "Đĩa đen",
    "white": "Đĩa trắng",
    "empty": "Ô trống",
    "legal": "Ô có thể đi"
  },
  "tr": {
    "title": "Kâğıt reversi",
    "help": "Nasıl oynanır",
    "close": "Kuralları kapatın",
    "blackPlayer": "Sen · Siyah",
    "whitePlayer": "CPU · Beyaz",
    "board": "Sekiz sekiz Reversi tahtası",
    "legend": "Geçerli hamle",
    "difficulty": "Zorluk",
    "easy": "Başlangıç",
    "advanced": "İleri",
    "restart": "Yeni oyun",
    "rulesMove": "Siyah oyna ve ilk hareket et. İki siyah disk arasında beyaz disklerin bir dizisini yakalamak için bir diski bir kalem noktasına koyun. Her tuzağa düşen çizgi yatay, dikey veya dikey olarak çevrilir.",
    "rulesPass": "Yasal bir hareketi olmayan taraf otomatik olarak geçer. Hiçbir taraf hareket edemezse, kareler hala boş olsa bile diskleri say. Daha fazla sayı kazanır. Eşit sayıda ise beraberlik olur.",
    "rulesKeys": "Klavye ile oynamak için, Tab tuşuna basarak tahtaya gidin, ok tuşlarıyla hareket edin ve disk koymak için Enter veya Space tuşuna basın.",
    "yourTurn": "Sıra sende",
    "thinking": "Beyaz düşünüyor",
    "win": "Kazandın",
    "lose": "Beyaz kazanır",
    "draw": "Berabere",
    "options": "Olası hamleler · {n}",
    "computerHelp": "Bir kare seçiyor...",
    "passWhite": "Beyaz pas geçiyor, yine sen oyna.",
    "passBlack": "Siyah pas geçiyor, beyaz devam.",
    "result": "Son sayım · Siyah {black}, beyaz {white}",
    "lastMove": "Son hamle · {pos}",
    "black": "Siyah disk",
    "white": "Beyaz disk",
    "empty": "Boş kare",
    "legal": "Geçerli hamle"
  },
  "id": {
    "title": "Reversi Kertas",
    "help": "Cara bermain",
    "close": "Tutup aturan",
    "blackPlayer": "Kamu · Hitam",
    "whitePlayer": "CPU · Putih",
    "board": "Delapan dengan delapan Reversi board",
    "legend": "Langkah sah",
    "difficulty": "Kesulitan",
    "easy": "Pemula",
    "advanced": "Mahir",
    "restart": "Gim baru",
    "rulesMove": "Kau bermain hitam dan bergerak pertama. Letakkan sebuah disk pada titik pensil untuk menangkap sebuah disk putih di antara dua disk hitam. Setiap garis terperangkap berbalik, secara horizontal, vertikal atau diagonal.",
    "rulesPass": "Sebuah sisi dengan tidak ada gerakan legal melewati secara otomatis. Ketika kedua belah pihak tidak bisa bergerak, hitung disk, bahkan jika kotak masih kosong. Yang lebih besar menang. Satu hitung sama adalah draw.",
    "rulesKeys": "Untuk bermain keyboard, Tab ke papan, bergerak dengan tombol panah dan tekan Enter atau Space untuk meletakkan disk.",
    "yourTurn": "Giliranmu",
    "thinking": "Putih berpikir",
    "win": "Kau menang",
    "lose": "Putih menang",
    "draw": "Berakhir seri",
    "options": "Pilihan · {n}",
    "computerHelp": "Memilih kotak...",
    "passWhite": "Putih lewat, kamu lanjut.",
    "passBlack": "Hitam lewat, putih lanjut.",
    "result": "Hitung akhir · Hitam {black}, Putih {white}",
    "lastMove": "Langkah lalu · {pos}",
    "black": "Disk hitam",
    "white": "Diska Putih",
    "empty": "Kotak kosong",
    "legal": "Langkah sah"
  },
  "zh-TW": {
    "title": "紙間黑白棋",
    "help": "玩法",
    "close": "關閉玩法",
    "blackPlayer": "你 · 黑方",
    "whitePlayer": "電腦 · 白方",
    "board": "八行八列的黑白棋盤",
    "legend": "可落子",
    "difficulty": "電腦難度",
    "easy": "入門",
    "advanced": "進階",
    "restart": "重開一局",
    "rulesMove": "你執黑先行。點一個鉛筆點落子，把白子夾在兩枚黑子之間。同一手可以沿橫、豎、斜線同時翻轉多排棋子。",
    "rulesPass": "無處落子的一方自動跳過。雙方都不能走時立即數子，即使還有空格也會結算。子多者勝，子數相同為和棋。",
    "rulesKeys": "用鍵盤時，按 Tab 進入棋盤，方向鍵選格，回車或空格落子。",
    "yourTurn": "該你落子",
    "thinking": "白方思考中",
    "win": "你贏了",
    "lose": "白方獲勝",
    "draw": "和棋",
    "options": "可選落點 · {n}",
    "computerHelp": "電腦正在選擇落點。",
    "passWhite": "白方無處落子，你繼續。",
    "passBlack": "黑方無處落子，白方繼續。",
    "result": "終局 · 黑 {black}，白 {white}",
    "lastMove": "上一手 · {pos}",
    "black": "黑子",
    "white": "白子",
    "empty": "空格",
    "legal": "可落子"
  },
  "ru": {
    "title": "Реверси на бумаге",
    "help": "Как играть",
    "close": "Закрытые правила",
    "blackPlayer": "Вы · Чёрный",
    "whitePlayer": "CPU · Белый",
    "board": "Восемь на восемь Реверси доска",
    "legend": "Доступный ход",
    "difficulty": "Сложность",
    "easy": "Новичок",
    "advanced": "Сильный",
    "restart": "Новая игра",
    "rulesMove": "Вы играете черными и ходите первым. Поместите диск на точку карандаша, чтобы зацепить ряд белых дисков между двумя черными дисками. Каждая зацепленная линия переворачивается горизонтально, вертикально или диагонально.",
    "rulesPass": "Сторона, не имеющая законного хода, автоматически пропускает. Когда ни одна из сторон не может двигаться, считайте диски, даже если квадраты все еще пустые. Больше счет выигрывает. Равный счет - ничья.",
    "rulesKeys": "Для игры на клавиатуре, Tab на доске, переместить с помощью клавиш со стрелками и нажмите Enter или пробел, чтобы поместить диск.",
    "yourTurn": "Ваш ход",
    "thinking": "Белые думают",
    "win": "Вы выиграли",
    "lose": "Белые выигрывают",
    "draw": "Ничья",
    "options": "Вариантов · {n}",
    "computerHelp": "Выбор квадрата…",
    "passWhite": "Белые пропускают, ходите ещё.",
    "passBlack": "Чёрные пропускают, белые ходят снова.",
    "result": "Окончательная оценка · Черные {black}, Белые {white}",
    "lastMove": "Последний ход · {pos}",
    "black": "Чёрный диск",
    "white": "Белый диск",
    "empty": "Пустой квадрат",
    "legal": "Доступный ход"
  },
  "it": {
    "title": "Reversi di carta",
    "help": "Come si gioca",
    "close": "Regole di chiusura",
    "blackPlayer": "Tu · Nero",
    "whitePlayer": "CPU · Bianco",
    "board": "Otto per otto Reversi board",
    "legend": "Mossa valida",
    "difficulty": "Difficoltà",
    "easy": "Base",
    "advanced": "Avanzato",
    "restart": "Nuova",
    "rulesMove": "Giochi nero e muovi per primo. Posiziona un disco su un punto della matita per intrappolare una serie di dischi bianchi tra due neri. Ogni linea intrappolata si capovolge, orizzontalmente, verticalmente o diagonalmente.",
    "rulesPass": "Una squadra senza mosse legali passa automaticamente. Quando nessuno dei due lati può muoversi, conta i dischi, anche se le caselle sono ancora vuote. Il conteggio più grande vince. Un conteggio uguale è un pareggio.",
    "rulesKeys": "Per il gioco della tastiera, Tab alla scheda, spostare con i tasti freccia e premere Invio o Spazio per posizionare un disco.",
    "yourTurn": "Tocca a te",
    "thinking": "Il bianco sta pensando",
    "win": "Tu vinci",
    "lose": "Il bianco vince",
    "draw": "Un pareggio",
    "options": "Mosse possibili · {n}",
    "computerHelp": "Scegliere un quadrato…",
    "passWhite": "Il bianco passa. Tocca ancora a te.",
    "passBlack": "Il nero passa. Il bianco continua.",
    "result": "Conteggio finale · Nero {black}, bianco {white}",
    "lastMove": "Ultima mossa · {pos}",
    "black": "Disco nero",
    "white": "Disco bianco",
    "empty": "Piazza vuota",
    "legal": "Mossa valida"
  }
};
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
const rows=`corners|角位|Corners|角|귀|Coins|Ecken|Esquinas|Cantos|Góc|Köşeler|Sudut|角位|Углы|Angoli
few|少子|Fewer|少数勝|적게|Moins|Wenig|Menos|Menos|Ít quân|Az taş|Sedikit|少子|Меньше|Meno
fewGoal|少子局 · 终局子少者胜。让对手多翻，别困在角上。|Fewer discs win. Let your rival flip more. Avoid corners.|最後に石が少ない方が勝ち。隅を避けて返させよう。|마지막에 돌이 적으면 승리. 귀를 피해 상대가 많이 뒤집게 해요.|Moins de pions pour gagner. Évitez les coins.|Weniger Steine gewinnen. Meide die Ecken.|Gana quien tenga menos fichas. Evita las esquinas.|Vence quem tiver menos peças. Evite os cantos.|Ít quân hơn sẽ thắng. Tránh góc, để đối thủ lật nhiều.|Az taş kazanır. Köşelerden kaçın.|Keping lebih sedikit menang. Hindari sudut.|少子局 · 終局子少者勝。讓對手多翻，別困在角上。|Победа за меньшим числом фишек. Избегайте углов.|Vince chi ha meno pezzi. Evita gli angoli.
fewGreedy|惜子|Frugal|節約|절약|Sobre|Sparsam|Ahorro|Cautela|Dè sẻn|Tutumlu|Hemat|惜子|Эконом|Parsimonia
fewDesc|避开角位，尽量少翻|Avoids corners and flips as few as possible|隅を避け、なるべく少なく返す|귀를 피해 적게 뒤집기|Évite les coins et les grandes prises|Meidet Ecken und dreht möglichst wenig um|Evita esquinas y gira pocas|Evita cantos e vira poucas peças|Tránh góc, lật ít nhất có thể|Köşelerden kaçınır, az çevirir|Hindari sudut dan balik sesedikit mungkin|避開角位，盡量少翻|Избегает углов и больших захватов|Evita gli angoli e le grandi prese
fewHelp|少子局单独存盘。夹子、停着不变，少子方赢，同数和棋。提示与复盘也按少子推演，子差越小越有利。|Fewer has its own save. Flips and passes stay the same. Fewest discs wins, equal counts draw. Hints and review favor smaller margins.|少数勝は別保存。返し方とパスは同じです。石が少ない方が勝ち、同数は引き分け。ヒントと棋譜では石差が小さいほど有利です。|적게 모드는 따로 저장합니다. 뒤집기와 패스는 같아요. 돌이 적으면 승리, 같으면 무승부예요. 힌트와 복기도 작은 돌 차이를 목표로 해요.|Moins a sa propre sauvegarde. Mêmes prises et passes. Le plus petit nombre de pions gagne, sinon égalité. Conseils et analyse visent un écart plus faible.|Wenig speichert getrennt. Wenden und Passen wie gewohnt. Weniger Steine gewinnen, Gleichstand ist remis. Tipps und Analyse bevorzugen die kleinere Bilanz.|Menos guarda aparte. Mismas capturas y pases. Gana quien tenga menos fichas. Si hay igualdad, es empate. Pistas y análisis buscan el menor margen.|Menos salva à parte. Mesmas viradas e passes. Vence quem tiver menos peças. Quantidades iguais empatam. Dicas e análise favorecem o menor saldo.|Ít quân lưu riêng. Cách lật và bỏ lượt giữ nguyên. Ít quân thắng, bằng nhau hòa. Gợi ý và xem lại ưu tiên chênh lệch nhỏ hơn.|Az taş ayrı kaydedilir. Çevirme ve pas aynıdır. Taşı az olan kazanır. Eşitlik beraberedir. İpuçları ve analiz daha küçük farkı seçer.|Sedikit disimpan terpisah. Membalik dan melewati giliran tetap sama. Paling sedikit menang, jumlah sama seri. Petunjuk dan tinjauan mengutamakan selisih kecil.|少子局單獨存盤。夾子、停著不變，少子方贏，同數和棋。提示與覆盤也按少子推演，子差越小越有利。|У режима «Меньше» своя партия. Захваты и пропуск хода прежние. Побеждает тот, у кого меньше фишек. При равенстве ничья. Подсказки и разбор ищут меньшую разницу.|Meno si salva a parte. Prese e passaggi restano uguali. Vince chi ha meno pezzi, a parità si pareggia. Suggerimenti e analisi favoriscono il margine minore.
solo|人机|Solo|対局|혼자|Solo|Solo|Solo|Solo|Đấu máy|Tek kişi|Solo|人機|С ИИ|Solo
local|双人|Duo|二人|둘이|Duo|Duo|Dúo|Dupla|Hai người|İki kişi|Berdua|雙人|Вдвоём|In due
lesson|棋课|Lessons|練習|연습|Cours|Kurs|Clases|Aulas|Bài học|Dersler|Pelajaran|棋課|Уроки|Lezioni
tour|巡回赛|Tour|ツアー|투어|Circuit|Tour|Gira|Circuito|Giải đấu|Turnuva|Turnamen|巡迴賽|Турнир|Torneo
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa|Tạm dừng|Duraklat|Jeda|暫停|Пауза|Pausa
dismiss|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar|Đóng|Kapat|Tutup|關閉|Закрыть|Chiudi
prev|上一手|Previous move|一手戻る|이전 수|Coup précédent|Zurück|Anterior|Anterior|Trước|Önceki|Sebelumnya|上一手|Назад|Indietro
next|下一步|Next|次へ|다음|Suite|Weiter|Seguir|Avançar|Tiếp|İleri|Lanjut|下一步|Далее|Avanti
review|复盘|Review|棋譜|복기|Revoir|Analyse|Repasar|Rever|Xem lại|İncele|Tinjau|覆盤|Разбор|Rivedi
undo|悔棋|Undo|待った|무르기|Annuler|Zurück|Deshacer|Desfazer|Hoàn tác|Geri al|Urung|悔棋|Отмена|Annulla
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica|Gợi ý|İpucu|Tips|提示|Совет|Aiuto
errors|错手|Slips|疑問手|실수|Erreurs|Fehler|Errores|Erros|Sai lầm|Hatalar|Kesalahan|錯手|Ошибки|Errori
exit|退出复盘|Exit|戻る|나가기|Sortir|Ende|Salir|Sair|Thoát|Çıkış|Keluar|退出覆盤|Выход|Esci
original|原谱|Original|本譜|원본|Original|Original|Original|Original|Ván gốc|Ana oyun|Asli|原譜|Партия|Originale
play|落子|Play|打つ|두기|Jouer|Setzen|Jugar|Jogar|Chơi|Oyna|Main|落子|Играть|Gioca
cancel|取消|Cancel|取消|취소|Annuler|Abbruch|Cancelar|Cancelar|Hủy|İptal|Batal|取消|Отмена|Annulla
restart|重开|Restart|やり直す|새 판|Rejouer|Neustart|Reiniciar|Reiniciar|Chơi lại|Baştan|Ulang|重開|Заново|Riavvia
againBtn|再来|Retry|もう一度|다시|Rejouer|Nochmal|Repetir|Repetir|Thử lại|Tekrar dene|Coba lagi|再來|Ещё раз|Riprova
swap|换色|Swap colors|石を交換|색 바꾸기|Changer de couleur|Farbe wechseln|Cambiar color|Trocar cor|Đổi màu|Renk değiştir|Tukar warna|換色|Сменить цвет|Cambia colore
confirm|重新开始当前一局？其他对局与通关记录会保留。|Restart this board? Other games and awards stay saved.|この局を最初からやり直しますか？他の対局や達成記録は残ります。|이 판을 다시 시작할까요? 다른 판과 기록은 유지됩니다.|Recommencer cette partie ? Les autres parties et les succès sont conservés.|Diese Partie neu beginnen? Andere Partien und Erfolge bleiben erhalten.|¿Reiniciar la partida? Se conservan las demás partidas y logros.|Recomeçar esta partida? As outras partidas e conquistas serão mantidas.|Chơi lại ván này? Các ván và huy hiệu khác vẫn được giữ.|Bu oyun baştan başlasın mı? Diğer oyunlar ve ödüller saklanır.|Ulangi permainan ini? Permainan lain dan penghargaan tetap disimpan.|重新開始當前一局？其他對局與通關記錄會保留。|Начать партию заново? Остальные партии и награды сохранятся.|Ricominciare la partita? Le altre partite e i premi restano salvati.
unsaved|存储不可用，本次仅临时保存|Storage unavailable · session only|保存不可・今回のみ有効|저장 불가 · 이번에만 유지|Stockage indisponible · session seule|Speicher gesperrt · nur diese Sitzung|Sin almacenamiento · solo esta sesión|Sem armazenamento · só nesta sessão|Không có bộ nhớ lưu · Chỉ phiên này|Depolama mevcut değil · Bu oturumda|Penyimpanan tidak tersedia · Hanya sesi ini|儲存不可用，本次僅臨時儲存|Хранение недоступно · Только сейчас|Archiviazione non disponibile · Solo per ora
saved|当前实战棋谱已保存，复盘试走不会改写它。|Game saved. Review variations stay separate.|対局は保存済みです。検討で本譜は変わりません。|대국이 저장됐어요. 복기는 원본에 영향을 주지 않아요.|Partie enregistrée. Les variantes restent à part.|Partie gespeichert. Varianten ändern das Original nicht.|Partida guardada. Las variantes no la cambian.|Partida salva. As variantes ficam à parte.|Trò chơi đã được lưu. Các biến thể xem xét được tách biệt.|Oyun kaydedildi. Değişiklik ayrı kalsın.|Permainan disimpan. Variasi review tetap terpisah.|當前實戰棋譜已儲存，覆盤試走不會改寫它。|Игра сохранена. Вариации обзора остаются отдельными.|Gioco salvato. Le varianti di recensione rimangono separate.
resume|继续|Resume|再開|계속|Reprendre|Weiter|Continuar|Continuar|Tiếp tục|Devam et|Lanjutkan|繼續|Продолжить|Riprendi
greedy|快攻|Attacker|速攻|속공|Attaque|Angriff|Ataque|Ataque|Tấn công|Saldırgan|Penyerang|快攻|Атакующий|Attaccante
expert|棋师|Expert|名人|명인|Expert|Profi|Experto|Mestre|Chuyên gia|Uzman|Pakar|棋師|Эксперт|Esperto
desc0|随机选择合法点|Random legal moves|打てる場所から無作為に選択|가능한 곳 중 무작위|Coups possibles au hasard|Zufällige legale Züge|Elige jugadas legales al azar|Escolhe lances válidos ao acaso|Chọn ngẫu nhiên một nước hợp lệ|Geçerli hamlelerden rastgele seçer|Acak dari langkah yang sah|隨機選擇合法點|Случайный допустимый ход|Una mossa valida a caso
desc1|爱抢角，偏好多翻|Takes corners and flips many discs|角と枚数を優先|귀와 많이 뒤집는 수를 선호|Préfère les coins et les grosses prises|Bevorzugt Ecken und viele Steine|Prefiere esquinas y muchas capturas|Prefere cantos e muitas capturas|Ưu tiên góc và lật nhiều quân|Köşeleri ve çok taş çevirmeyi sever|Mengejar sudut dan banyak keping|愛搶角，偏好多翻|Любит углы и большие захваты|Preferisce gli angoli e le grandi catture
desc2|读两手，剩 6 空精算|Two plies, exact at 6 empties|2手読み、残り6マスで完全読み|2수, 남은 6칸 완전 탐색|Deux coups, calcul exact à 6 cases vides|Zwei Züge, exakt ab 6 freien Feldern|Dos turnos, cálculo exacto con 6 huecos|Dois lances, cálculo exato com 6 casas|Tính 2 nước, giải chính xác khi còn 6 ô trống|2 hamle ileri bakar, 6 boşlukta kesin hesaplar|Baca 2 langkah, hitung pasti saat tersisa 6 petak|讀兩手，剩 6 空精算|На 2 хода вперёд, точный расчёт при 6 пустых клетках|Calcola 2 mosse, risultato esatto con 6 caselle libere
desc3|读四手，重视边线，剩 10 空精算|Four plies, edge control, exact at 10 empties|4手読み、辺を重視、残り10マスで完全読み|4수와 변 장악, 남은 10칸 완전 탐색|Quatre coups, bords, calcul exact à 10 cases vides|Vier Züge, Randkontrolle, exakt ab 10 freien Feldern|Cuatro turnos, bordes y cálculo exacto con 10 huecos|Quatro lances, bordas e cálculo exato com 10 casas|Tính 4 nước, ưu tiên biên, giải chính xác khi còn 10 ô trống|4 hamle ileri bakar, kenarları önemser, 10 boşlukta kesin hesaplar|Baca 4 langkah, utamakan tepi, hitung pasti saat tersisa 10 petak|讀四手，重視邊線，剩 10 空精算|На 4 хода вперёд, ценит края, точный расчёт при 10 пустых клетках|Calcola 4 mosse, preferisce i bordi, risultato esatto con 10 caselle libere
you|你|You|自分|나|Vous|Du|Tú|Você|Bạn|Sen|Kamu|你|Вы|Tu
cpu|电脑|CPU|相手|컴퓨터|Ordi|CPU|CPU|CPU|CPU|CPU|CPU|電腦|CPU|CPU
dark|黑方|Black|黒|흑|Noirs|Schwarz|Negras|Pretas|Đen|Siyah|Hitam|黑方|Чёрный|Nero
light|白方|White|白|백|Blancs|Weiß|Blancas|Brancas|Trắng|Beyaz|Putih|白方|Белый|Bianco
turn|{c}落子|{c} to play|{c}の番|{c} 차례|Au tour des {c}|{c} am Zug|Turno · {c}|Vez · {c}|Lượt {c}|Sıra · {c}|Giliran {c}|{c}落子|Ход · {c}|Turno · {c}
thinkingFor|{c}思考中|{c} thinking…|{c}が考え中|{c} 생각 중|{c}…|{c} denkt…|{c}…|{c}…|{c} đang nghĩ…|{c} düşünüyor…|{c} berpikir…|{c}思考中|{c} · раздумье…|{c} riflette…
skip|{c}无处落子，停一手|{c} passes|{c}はパス|{c} 건너뜀|{c} passent|{c} setzt aus|Pasan · {c}|Passam · {c}|{c} bỏ lượt|{c} pas geçer|{c} lewat|{c}無處落子，停一手|{c} пропускает ход|{c} passa
ending|双方均无棋可下 · 剩 {n} 空|No moves left · {n} empty|両者打てず・空き{n}|둘 다 둘 곳 없음 · 빈칸 {n}|Fin · {n} cases vides|Ende · {n} frei|Final · {n} huecos|Fim · {n} vazias|Cả hai hết nước · còn {n} ô trống|İki taraf da oynayamıyor · {n} boş kare|Keduanya tak bisa melangkah · {n} petak kosong|雙方均無棋可下 · 剩 {n} 空|У обоих нет ходов · свободно {n}|Nessuno può muovere · {n} caselle libere
victory|{c}获胜|{c} wins|{c}の勝ち|{c} 승리|Victoire · {c}|{c} gewinnt|Ganan · {c}|Vencem · {c}|{c} thắng|{c} kazandı|{c} menang|{c}獲勝|Победа · {c}|Vince {c}
solved|过关！|Solved!|正解！|성공!|Réussi !|Gelöst!|¡Logrado!|Acertou!|Đã giải quyết!|Çözümlendi!|Terpecahkan!|過關！|Решено!|Risolto!
retry|再试一次|Try again|もう一度|다시 도전|Réessayez|Versuch es erneut|Otro intento|Tente de novo|Thử lại|Tekrar dene|Coba lagi|再試一次|Ещё раз|Riprova
margin|{c}子差 {n}|{c} margin {n}|{c}の石差 {n}|{c} 차이 {n}|Écart · {c} {n}|Bilanz · {c} {n}|Diferencia · {c} {n}|Saldo · {c} {n}|{c} · chênh {n} quân|{c} · fark {n} taş|{c} · selisih {n}|{c}子差 {n}|{c} · разница {n}|{c} · scarto {n}
flip|{r} 向翻 {n} 子|Flips {n} / lines {r}|{r}方向・{n}枚|{r}방향 {n}개|Prises {n} / axes {r}|{n} gedreht / {r} Linien|Giros {n} / líneas {r}|Vira {n} / linhas {r}|Lật {n} quân · {r} hướng|{n} taş · {r} yön|Balik {n} · {r} arah|{r} 向翻 {n} 子|Фишек {n} · линий {r}|Gira {n} · linee {r}
stable|角子不会被翻|Corner stays yours|角は返らない|귀는 안전|Coin définitif|Sichere Ecke|Esquina fija|Canto seguro|Quân ở góc không thể bị lật|Köşe taşı çevrilemez|Keping di sudut tak bisa dibalik|角子不會被翻|Угловую фишку не перевернуть|Le pedine negli angoli sono sicure
gift|对手可取 {p} 角|Rival can take {p}|相手は角{p}へ|상대 귀 {p} 가능|Coin offert {p}|Gegner kann {p} nehmen|Cedes {p}|Rival pode tomar {p}|Đối thủ có thể lấy góc {p}|Rakip {p} köşesini alabilir|Lawan bisa mengambil sudut {p}|對手可取 {p} 角|Соперник может взять угол {p}|L’avversario può prendere l’angolo {p}
again|对手停着，可连走|Rival passes. Play again.|相手パスで連続手番|상대 패스, 한 번 더|Passe adverse, rejouez|Gegner passt. Noch mal!|Pasa el rival. Repite.|Rival passa. Jogue de novo.|Đối thủ bỏ lượt. Bạn đi tiếp.|Rakip pas geçti. Tekrar oyna.|Lawan lewat. Kamu main lagi.|對手停著，可連走|Соперник пропускает. Ходите ещё.|L’avversario passa. Tocca ancora a te.
replies|对手可走 {n} 处|Replies {n}|相手の手 {n}|상대 수 {n}|Réponses {n}|Antworten {n}|Respuestas {n}|Respostas {n}|Đối thủ có {n} nước|Rakibin {n} hamlesi var|Lawan punya {n} langkah|對手可走 {n} 處|Ходов у соперника · {n}|Mosse avversarie · {n}
exact|终局子差 {n}|Final margin {n}|最終石差 {n}|최종 차이 {n}|Écart final {n}|Endbilanz {n}|Margen final {n}|Saldo final {n}|Chênh cuối ván {n}|Son fark {n}|Selisih akhir {n}|終局子差 {n}|Итоговая разница {n}|Scarto finale {n}
optimal|最优 {p}|Best {p}|最善 {p}|최선 {p}|Optimal {p}|Optimal {p}|Óptima {p}|Melhor {p}|Tốt nhất {p}|En iyi {p}|Terbaik {p}|最優 {p}|Лучший ход {p}|Ottima {p}
suggest|建议 {p}（估）|Idea {p} (est.)|候補 {p}（推定）|추천 {p} (추정)|Idée {p} (est.)|Tipp {p} (ca.)|Idea {p} (est.)|Dica {p} (est.)|Gợi ý {p} (ước tính)|Öneri {p} (tahmin)|Saran {p} (perkiraan)|建議 {p}（估）|Совет {p} (оценка)|Prova {p} (stima)
pick|点其他落点作比较|Tap a dot to compare|他の点で比較|다른 점을 눌러 비교|Touchez pour comparer|Zug zum Vergleich wählen|Toca para comparar|Toque para comparar|Chạm điểm khác để so sánh|Karşılaştırmak için başka noktaya dokun|Ketuk titik lain untuk membandingkan|點其他落點作比較|Выберите другой ход для сравнения|Tocca un’altra mossa per confrontare
first|点绿点，夹住并翻转对方棋子。终局子多者胜。|Tap a dot to trap and flip discs. Most discs at the end wins.|点に置いて挟んで返そう。最後に石が多い方の勝ち。|점을 눌러 사이에 낀 돌을 뒤집어요. 끝에 돌이 많으면 승리!|Touchez un point et encadrez les pions. La majorité gagne.|Auf einen Punkt tippen und Steine einschließen. Am Ende zählt die Mehrheit.|Toca un punto para encerrar y voltear fichas. Gana la mayoría.|Toque num ponto para cercar e virar peças. A maioria vence.|Chạm chấm xanh, kẹp và lật quân đối thủ. Cuối ván ai nhiều quân hơn sẽ thắng.|Yeşil noktaya dokunup rakip taşlarını araya al ve çevir. Sonda daha çok taşı olan kazanır.|Ketuk titik hijau untuk mengapit dan membalik keping lawan. Keping terbanyak di akhir menang.|點綠點，夾住並翻轉對方棋子。終局子多者勝。|Нажмите зелёную точку, чтобы зажать и перевернуть фишки соперника. Победит тот, у кого в конце больше фишек.|Tocca un punto verde per bloccare e girare le pedine avversarie. Vince chi ne ha di più alla fine.
take|有角可拿！角子无法被夹住，直到终局都很安全。|A corner is open! It can never be flanked.|角が取れる！一度取った角は返らない。|귀를 잡을 기회! 귀는 뒤집히지 않아요.|Un coin est libre ! Il est impossible à retourner.|Eine Ecke ist frei! Sie lässt sich nie umdrehen.|¡Esquina libre! Ya no podrán voltearla.|Canto livre! Não dá para virá-lo.|Có thể lấy góc! Quân ở góc không thể bị kẹp và sẽ an toàn đến hết ván.|Köşe boş! Köşedeki taş çevrilemez, sona kadar güvende.|Ada sudut bebas! Keping di sudut tidak bisa diapit hingga akhir.|有角可拿！角子無法被夾住，直到終局都很安全。|Есть свободный угол! Угловая фишка останется вашей до конца.|Puoi prendere un angolo! La pedina rimarrà tua fino alla fine.
occupied|这里已有棋子，请点空格上的绿点。|Occupied. Pick a dot.|石があります。点を選んでください。|돌이 있어요. 점을 누르세요.|Case occupée. Visez un point.|Besetzt. Wähle einen Punkt.|Ocupada. Elige un punto.|Ocupada. Escolha um ponto.|Ô đã có quân. Chọn một chấm.|Kare dolu. Noktalı kareyi seç.|Petak terisi. Pilih titik.|這裡已有棋子，請點空格上的綠點。|Клетка занята. Выберите точку.|Casella occupata. Scegli un punto.
illegal|这里夹不住棋子，试试绿点。|No discs trapped. Try a dot.|挟めません。点を選んでね。|가둘 수 없어요. 점을 눌러 보세요.|Aucune prise. Visez un point.|Kein Stein eingeschlossen. Wähle einen Punkt.|No encierra fichas. Prueba un punto.|Não cerca peças. Tente um ponto.|Ô này không kẹp được quân. Thử một chấm xanh.|Burada taş çevrilmiyor. Yeşil noktayı dene.|Tidak ada keping yang terjepit di sini. Coba titik hijau.|這裡夾不住棋子，試試綠點。|Здесь нечего зажать. Попробуйте зелёную точку.|Qui non puoi chiudere pedine. Prova un punto verde.
replayTip|进入复盘查看错手，换个落点试走。|Review your slips and try another line.|棋譜で疑問手を探し、別の手を試そう。|복기에서 실수를 찾고 다른 수를 둬 보세요.|Revoyez vos erreurs et testez une variante.|Prüfe Fehler und spiele eine Variante durch.|Repasa errores y prueba otra línea.|Reveja os erros e teste uma variante.|Xem lại để tìm nước sai và thử điểm khác.|İncelemede hatalara bak, başka bir hamleyi dene.|Tinjau langkah keliru dan coba petak lain.|進入覆盤檢視錯手，換個落點試走。|Откройте разбор, найдите ошибки и попробуйте другой ход.|Rivedi gli errori e prova un’altra mossa.
sandbox|拖动棋谱，点绿点试走分支，不改原局。|Scrub the line. Play a dot to explore without changing the game.|手順を選び、点で分岐。本譜は変わりません。|시점을 고르고 점을 눌러 다른 수를 시험해요. 원본은 유지돼요.|Parcourez les coups. Jouez une variante sans modifier la partie.|Zug wählen und Varianten testen. Das Original bleibt erhalten.|Recorre la partida y prueba variantes sin cambiarla.|Percorra os lances e teste sem alterar a partida.|Kéo để xem lại. Thử nước đi ở chấm xanh mà không đổi ván gốc.|Çizgiyi sürükle. Ana oyunu değiştirmeden bir noktada hamle dene.|Geser rekaman, lalu ketuk titik untuk mencoba tanpa mengubah permainan asli.|拖曳棋譜，點綠點試走分支，不改原局。|Перемотайте партию и нажмите на точку для пробы. Исходная запись сохранится.|Scorri le mosse e tocca un punto per provare senza cambiare la partita.
branch|第 {n} 手后分支 · 点原谱返回|Branch after {n} · Original to return|{n}手目から分岐・本譜で戻る|{n}수 후 분기 · 원본으로 복귀|Variante après {n} · Retour via Original|Variante ab {n} · Zurück mit Original|Variante tras {n} · Vuelve con Original|Variante após {n} · Volte em Original|Nhánh sau nước {n} · chạm Ván gốc để về|{n}. hamleden sonraki dal · dönmek için Ana oyun|Cabang setelah langkah {n} · ketuk Asli untuk kembali|第 {n} 手後分支 · 點原譜返回|Ветка после хода {n} · «Партия» для возврата|Variante dopo la mossa {n} · tocca Originale per tornare
scanning|正在读棋…|Reading the board…|読み込み中…|분석 중…|Analyse…|Analyse…|Analizando…|Analisando…|Đang phân tích…|İnceleniyor…|Menganalisis…|正在讀棋…|Анализ…|Analisi…
scanInfo|点一手试走。中盘为两手估算，剩 8 空起比较双方最优时的终局子差。|Pick a turn to explore. Two-ply estimates until 8 empties, then exact margins with perfect play.|手を選んで検討。通常は2手の推定、残り8マスからは最善時の石差。|수를 선택해 보세요. 2수 추정, 빈칸 8개부터 최선의 최종 차이입니다.|Choisissez un coup. Estimation sur deux coups, puis écart exact à jeu parfait dès 8 cases libres.|Zug wählen. Schätzung über zwei Züge, ab 8 freien Feldern exakter Abstand bei bestem Spiel.|Elige una jugada. Estimación a dos turnos y margen exacto con juego perfecto desde 8 huecos.|Escolha o lance. Estimativa de dois lances e saldo exato com jogo perfeito a partir de 8 casas vazias.|Chạm một nước để thử. Giữa ván ước tính hai nước. Từ 8 ô trống trở xuống, so chênh lệch cuối ván khi hai bên đều đi tối ưu.|Denemek için bir hamleye dokun. Oyun ortasında 2 hamle tahmin edilir. 8 boşluktan itibaren iki tarafın da en iyi oyunuyla son fark karşılaştırılır.|Ketuk langkah untuk mencoba. Di tengah permainan, perkiraan memakai dua langkah. Saat tersisa 8 petak atau kurang, bandingkan selisih akhir jika kedua pihak bermain optimal.|點一手試走。中盤為兩手估算，剩 8 空起比較雙方最優時的終局子差。|Нажмите ход, чтобы его проверить. В середине партии оценка на два хода. При 8 пустых клетках и меньше сравнивается итоговая разница при лучшей игре обеих сторон.|Tocca una mossa per provarla. A metà partita la stima è a due mosse. Da 8 caselle libere in poi si confronta lo scarto finale con gioco ottimale di entrambi.
none|暂未发现明显错手。可在棋盘上试走其他路线。|No clear slips found. Try another line on the board.|明らかな疑問手はありません。盤で別の手を試せます。|뚜렷한 실수가 없어요. 다른 수를 시험해 보세요.|Aucune erreur nette. Essayez une variante.|Keine klaren Fehler gefunden. Probiere eine Variante.|No hay errores claros. Prueba otra línea.|Sem erros claros. Tente outra linha.|Chưa thấy nước sai rõ rệt. Hãy thử hướng khác trên bàn.|Belirgin hata yok. Tahtada başka yollar dene.|Belum ada kesalahan jelas. Coba jalur lain di papan.|暫未發現明顯錯手。可在棋盤上試走其他路線。|Явных ошибок пока нет. Проверьте другие варианты на доске.|Nessun errore evidente. Prova altre linee sulla scacchiera.
diff|终局子差 {a} 为 {x}，改走 {b} 可达 {y}。|Final margin {a} {x} → {b} {y}.|最終石差 {a} {x} → {b} {y}。|최종 차이 {a} {x} → {b} {y}.|Écart final {a} {x} → {b} {y}.|Endbilanz {a} {x} → {b} {y}.|Margen final {a} {x} → {b} {y}.|Saldo final {a} {x} → {b} {y}.|Đi {a} chênh {x} quân cuối ván, đổi sang {b} có thể đạt {y}.|{a} ile son fark {x}, {b} ile {y} olabilir.|Selisih akhir {a} adalah {x}. Dengan {b} bisa menjadi {y}.|終局子差 {a} 為 {x}，改走 {b} 可達 {y}。|После {a} итоговая разница {x}. Ход {b} даёт {y}.|Scarto finale con {a} pari a {x}. Con {b} puoi arrivare a {y}.
risk|{a} 让出 {p} 角，{b} 可避开。|{a} offers corner {p}. Try {b}.|{a}は角{p}を許す。{b}なら防げる。|{a}는 {p} 귀를 내줘요. {b}로 막아요.|{a} offre le coin {p}. Essayez {b}.|{a} gibt Ecke {p} frei. Versuche {b}.|{a} cede la esquina {p}. Prueba {b}.|{a} cede o canto {p}. Tente {b}.|{a} nhường góc {p}, còn {b} tránh được.|{a} hamlesi {p} köşesini verir. {b} bunu önler.|{a} memberi sudut {p}. {b} bisa mencegahnya.|{a} 讓出 {p} 角，{b} 可避開。|Ход {a} отдаёт угол {p}. Ход {b} этого избегает.|{a} concede l’angolo {p}. {b} lo evita.
secure|{a} 错过稳固角位 {b}。|{a} misses the secure corner {b}.|{a}より安全な角{b}へ。|{a} 대신 안전한 귀 {b}.|{a} rate le coin sûr {b}.|{a} verpasst die sichere Ecke {b}.|{a} pierde la esquina segura {b}.|{a} perde o canto seguro {b}.|{a} bỏ lỡ góc an toàn {b}.|{a} ile güvenli {b} köşesi kaçıyor.|{a} melewatkan sudut aman {b}.|{a} 錯過穩固角位 {b}。|Ход {a} упускает надёжный угол {b}.|{a} perde l’occasione di prendere l’angolo sicuro {b}.
restrict|对手落点 {a} 后有 {x} 处，{b} 后仅 {y} 处。|Rival moves after {a} · {x}, after {b} · {y}.|相手の手 {a}で{x}、{b}で{y}。|상대 수 {a} 뒤 {x}개, {b} 뒤 {y}개.|Réponses après {a} · {x}, après {b} · {y}.|Antworten nach {a} · {x}, nach {b} · {y}.|Respuestas tras {a} · {x}, tras {b} · {y}.|Respostas após {a} · {x}, após {b} · {y}.|Sau {a} đối thủ có {x} nước, sau {b} chỉ còn {y}.|Rakibin {a} sonrası {x}, {b} sonrası sadece {y} seçeneği var.|Lawan punya {x} pilihan setelah {a}, hanya {y} setelah {b}.|對手落點 {a} 後有 {x} 處，{b} 後僅 {y} 處。|После {a} у соперника {x} вариантов, после {b} всего {y}.|Dopo {a} l’avversario ha {x} scelte, dopo {b} solo {y}.
alternative|试走 {b}，比较它与 {a} 两手后的局面。|Try {b} and compare with {a} after one reply.|{b}を試して、応手後に{a}と比べよう。|{b}를 두고 상대 응수 후 {a}와 비교해요.|Testez {b} et comparez avec {a} après la réponse.|Vergleiche {b} mit {a} nach der Antwort.|Compara {b} con {a} tras la respuesta.|Compare {b} com {a} após a resposta.|Thử {b} rồi so với thế cờ sau hai nước nếu đi {a}.|{b} hamlesini dene. İki hamle sonrasını {a} ile karşılaştır.|Coba {b}, bandingkan posisinya dengan {a} setelah dua langkah.|試走 {b}，比較它與 {a} 兩手後的局面。|Попробуйте {b} и сравните с {a} спустя два хода.|Prova {b} e confronta la posizione con {a} dopo due mosse.
move|黑方先行。点绿点，用己方两子夹住连续的对方棋子。横、竖、斜方向都能同时翻子。|Black starts. Tap a dot to trap opposing discs between two of yours. All enclosed rows, columns and diagonals flip.|黒が先手。点に置き、自分の石で相手の石を挟みます。縦・横・斜めに挟んだ石をすべて返します。|흑부터 시작합니다. 점에 두어 상대 돌을 가로, 세로, 대각선으로 가두면 사이의 돌이 전부 뒤집혀요.|Les noirs commencent. Touchez un point pour encadrer et retourner les pions adverses dans toutes les directions.|Schwarz beginnt. Tippe auf einen Punkt und schließe gegnerische Reihen waagerecht, senkrecht oder diagonal ein. Alle drehen sich um.|Empiezan las negras. Toca un punto y encierra fichas rivales para voltearlas en horizontal, vertical y diagonal.|As pretas começam. Toque num ponto e cerque peças adversárias para virá-las na horizontal, vertical e diagonal.|Đen đi trước. Chạm chấm xanh, dùng hai quân của mình kẹp một dãy quân đối thủ. Một nước có thể lật theo hàng ngang, dọc và chéo cùng lúc.|Siyah başlar. Yeşil noktaya dokunarak rakibin kesintisiz taş dizisini iki taşın arasına al. Aynı hamlede yatay, dikey ve çapraz taşlar çevrilebilir.|Hitam mulai. Ketuk titik hijau untuk mengapit deretan keping lawan dengan dua kepingmu. Satu langkah bisa membalik keping secara mendatar, tegak, dan diagonal sekaligus.|黑方先行。點綠點，用己方兩子夾住連續的對方棋子。橫、豎、斜方向都能同時翻子。|Чёрные начинают. Нажмите зелёную точку, чтобы зажать непрерывный ряд фишек соперника между двумя своими. Можно перевернуть ряды по горизонтали, вертикали и диагонали за один ход.|Il nero inizia. Tocca un punto verde per chiudere una fila continua di pedine avversarie tra due tue. In una mossa puoi girare file orizzontali, verticali e diagonali insieme.
strategy|角位永远不会被翻。行动力就是能走的格数，留给对手的选择越少，越容易迫使对手停着。|A corner cannot flip. Mobility is the number of legal moves. Limit replies to force a pass.|角は返りません。相手の打てる場所を減らし、パスに追い込みましょう。|귀는 뒤집히지 않아요. 상대가 둘 수 있는 칸을 줄여 패스를 유도하세요.|Un coin ne se retourne jamais. La mobilité mesure les coups possibles. Limitez les réponses pour forcer une passe.|Ecken sind sicher. Mobilität zählt die möglichen Züge. Schränke die Antworten ein, um eine Pause zu erzwingen.|Las esquinas son seguras. La movilidad mide las jugadas disponibles. Limita las respuestas para forzar un pase.|Os cantos são seguros. A mobilidade é o número de lances possíveis. Limite as respostas para forçar um passe.|Quân ở góc không bao giờ bị lật. Độ cơ động là số ô có thể đi. Càng ít lựa chọn, đối thủ càng dễ phải bỏ lượt.|Köşe taşları asla çevrilmez. Hareketlilik oynanabilen kare sayısıdır. Rakibe ne kadar az seçenek bırakırsan pas geçmeye o kadar kolay zorlarsın.|Keping sudut tak bisa dibalik. Mobilitas adalah jumlah petak yang bisa dimainkan. Makin sedikit pilihan lawan, makin mudah memaksanya melewatkan giliran.|角位永遠不會被翻。行動力就是能走的格數，留給對手的選擇越少，越容易迫使對手停著。|В углу фишку не перевернуть. Подвижность — число доступных ходов. Чем их меньше у соперника, тем легче вынудить его пропустить ход.|Una pedina nell’angolo non si gira mai. La mobilità è il numero di mosse possibili. Meno scelte lasci all’avversario, più è facile costringerlo a passare.
notes|提示中点绿点预览，虚线圈表示将翻子，叉号表示对手可占的角。再点一次落子。剩 8 空起精算双方最优的子差。各模式自动续局，复盘分支仅供试走。|With Hint, tap a dot to preview flips (rings) and exposed corners (×). Tap again to play. From 8 empty squares, margins assume perfect play. Modes resume separately. Review branches are temporary.|ヒント中は点で返る石（輪）と相手に渡す角（×）を確認。再タップで着手。残り8マスからは最善の石差。各モードは自動保存、分岐は一時的です。|힌트에서 점을 눌러 뒤집힐 돌(원)과 상대 귀(×)를 보고 다시 눌러 두세요. 8칸부터 최선의 차이를 계산해요. 모드별 저장, 복기 분기는 임시예요.|Avec Indice, touchez un point pour voir les prises (cercles) et le coin offert (×). Retouchez pour jouer. Calcul exact à 8 cases libres. Chaque mode reprend sa partie. Variantes temporaires.|Mit Tipp einmal tippen für Drehungen (Ringe) und freie Ecken (×), erneut zum Setzen. Ab 8 freien Feldern exakte Bilanz bei bestem Spiel. Modi speichern getrennt. Varianten sind temporär.|Con Pista toca para ver giros (aros) y esquinas cedidas (×). Toca de nuevo para jugar. Margen exacto desde 8 huecos. Cada modo guarda su partida. Variantes temporales.|Com Dica, toque para ver viradas (aros) e cantos cedidos (×). Toque de novo para jogar. Saldo exato com 8 casas livres. Cada modo salva sua partida. Variantes temporárias.|Khi bật gợi ý, chạm chấm xanh để xem trước. Vòng nét đứt là quân sẽ lật, dấu × là góc đối thủ có thể lấy. Chạm lại để đi. Khi còn tối đa 8 ô trống, máy tính chênh lệch tối ưu. Mỗi chế độ tự tiếp tục. Nhánh xem lại chỉ để thử.|İpucunda önizleme için yeşil noktaya dokun. Kesik halkalar dönecek taşları, × rakibin alabileceği köşeleri gösterir. Oynamak için tekrar dokun. 8 boşluktan itibaren en iyi oyunla son fark hesaplanır. Her mod kaldığı yerden sürer. İnceleme dalları deneme içindir.|Dengan bantuan, ketuk titik hijau untuk pratinjau. Lingkaran putus-putus menandai keping yang akan dibalik. × menandai sudut yang bisa diambil lawan. Ketuk lagi untuk bermain. Sejak 8 petak tersisa, selisih optimal dihitung tepat. Tiap mode dilanjutkan otomatis. Cabang tinjauan hanya untuk mencoba.|提示中點綠點預覽，虛線圈表示將翻子，叉號表示對手可佔的角。再點一次落子。剩 8 空起精算雙方最優的子差。各模式自動續局，覆盤分支僅供試走。|С подсказкой нажмите зелёную точку для просмотра. Пунктир отмечает захват, крестики — углы, доступные сопернику. Нажмите ещё раз для хода. При 8 пустых клетках и меньше разница рассчитывается точно при лучшей игре обеих сторон. Каждый режим продолжает партию. Ветки разбора её не меняют.|Con l’aiuto tocca un punto verde per l’anteprima. I cerchi tratteggiati indicano le pedine girate, le × gli angoli a disposizione dell’avversario. Tocca ancora per giocare. Da 8 caselle libere si calcola lo scarto esatto con gioco ottimale. Ogni modalità riprende la partita. Le varianti sono solo prove.
list|目录|List|一覧|목록|Liste|Liste|Lista|Lista|Danh mục|Liste|Daftar|目錄|Список|Elenco
lessonRules|前 8 题一手达标，后 4 题下到终局。✓ 过关　★ 未用提示或悔棋。|One move for 1–8. Play 9–12 to the end. ✓ solved, ★ without hints or undo.|1〜8は一手、9〜12は終局まで。✓ クリア、★ ヒント・待ったなし。|1~8은 한 수, 9~12는 끝까지. ✓ 성공, ★ 힌트나 무르기 없이 성공.|1–8 en un coup, 9–12 jusqu’à la fin. ✓ réussi, ★ sans indice ni annulation.|1–8 ein Zug, 9–12 bis zum Ende. ✓ gelöst, ★ ohne Tipp oder Zurück.|1–8 en un turno, 9–12 hasta el final. ✓ resuelto, ★ sin pistas ni deshacer.|1–8 em um lance, 9–12 até o fim. ✓ resolvido, ★ sem dicas nem desfazer.|Bài 1–8 cần một nước. Bài 9–12 chơi tới cuối. ✓ đạt, ★ không gợi ý hay đi lại.|1–8 tek hamlede, 9–12 oyun sonuna kadar. ✓ çözüldü, ★ ipucu veya geri alma olmadan.|Soal 1–8 satu langkah, 9–12 sampai akhir. ✓ selesai, ★ tanpa petunjuk atau urung.|前 8 題一手達標，後 4 題下到終局。✓ 過關　★ 未用提示或悔棋。|Уроки 1–8 решаются за ход, 9–12 нужно доиграть. ✓ пройдено, ★ без подсказок и отмен.|Lezioni 1–8 in una mossa, 9–12 fino alla fine. ✓ superata, ★ senza aiuti né annullamenti.
tourRules|四站轮换执色，指定局面开赛。胜或和晋级，记录最佳净胜子。|Alternate colors across four set positions. Win or draw to advance. Best margin shown.|4つの局面で白黒交代。勝ちか引き分けで進出。最高石差を記録。|네 국면에서 색을 번갈아 맡아요. 승리 또는 무승부로 진출. 최고 차이를 기록해요.|Quatre positions, couleurs alternées. Victoire ou nul pour avancer. Meilleur écart affiché.|Vier Stellungen mit Farbwechsel. Sieg oder Remis zum Weiterkommen. Bester Abstand zählt.|Cuatro posiciones alternando color. Avanza al ganar o empatar. Se muestra el mejor margen.|Quatro posições alternando cores. Avance com vitória ou empate. Melhor saldo registrado.|Đổi màu qua 4 thế cờ. Thắng hoặc hòa để đi tiếp. Lưu chênh lệch quân tốt nhất.|Dört konumda renk değiştir. Galibiyet veya beraberlikle ilerle. En iyi taş farkı kaydedilir.|Berganti warna pada empat posisi. Menang atau seri untuk maju. Selisih terbaik disimpan.|四站輪換執色，指定局面開賽。勝或和晉級，記錄最佳淨勝子。|Четыре позиции со сменой цвета. Для перехода нужна победа или ничья. Указана лучшая разница фишек.|Alterna i colori in quattro posizioni. Vinci o pareggia per avanzare. Viene salvato il miglior margine.
advance|晋级！可进入下一站，也可复盘研究。|Qualified! Advance or review this game.|通過！次の局へ進むか棋譜を見よう。|진출! 다음 판으로 가거나 복기하세요.|Qualifié ! Continuez ou revoyez la partie.|Geschafft! Weiter oder Partie prüfen.|¡Pasaste! Avanza o repasa la partida.|Passou! Avance ou reveja a partida.|Qua vòng! Đi tiếp hoặc xem lại để học.|Tur geçildi! İlerle veya oyunu incele.|Lolos! Lanjut atau tinjau pertandingan.|晉級！可進入下一站，也可覆盤研究。|Этап пройден! Продолжите или разберите партию.|Tappa superata! Prosegui o rivedi la partita.
champion|四站全部完成！在目录重赛，挑战个人最佳子差。|All four stops clear! Replay to improve your margins.|全4局達成！一覧から再戦して石差を伸ばそう。|네 판 모두 성공! 목록에서 최고 기록에 도전하세요.|Circuit terminé ! Rejouez pour améliorer vos écarts.|Tour geschafft! Spiele erneut für bessere Ergebnisse.|¡Gira completa! Repite para mejorar tus márgenes.|Circuito completo! Repita para melhorar seu saldo.|Đã qua cả bốn chặng! Chơi lại từ danh mục để cải thiện chênh lệch.|Dört aşama da tamam! En iyi farkını geliştirmek için listeden tekrar oyna.|Keempat tahap selesai! Main lagi lewat daftar untuk memperbaiki selisih terbaik.|四站全部完成！在目錄重賽，挑戰個人最佳子差。|Все четыре этапа пройдены! Выберите этап в списке и улучшите разницу.|Tutte e quattro le tappe completate! Rigioca dall’elenco per migliorare il tuo scarto.
bud|初芽|Sprout|芽吹き|새싹|Pousse|Keim|Brote|Broto|Chồi non|Filiz|Tunas|初芽|Росток|Germoglio
leaf|青叶|Leaf|若葉|잎새|Feuille|Blatt|Hoja|Folha|Lá xanh|Yaprak|Daun|青葉|Лист|Foglia
bloom|花信|Bloom|開花|꽃망울|Fleur|Blüte|Flor|Flor|Mùa hoa|Çiçek|Mekar|花信|Цветение|Fioritura
crown|金冠|Crown|王冠|왕관|Couronne|Krone|Corona|Coroa|Vương miện|Taç|Mahkota|金冠|Корона|Corona
task_bud|执黑对入门。胜或和晋级，先练控制中心。|Black vs Beginner. Hold the center. Win or draw.|黒で入門戦。中央を守り、引き分け以上。|흑으로 입문전. 중앙을 지켜 비기거나 이기세요.|Noirs contre débutant. Tenez le centre. Nul ou victoire.|Schwarz gegen Einstieg. Halte die Mitte. Remis oder Sieg.|Negras contra inicial. Domina el centro. Empata o gana.|Pretas contra iniciante. Segure o centro. Empate ou vença.|Cầm đen gặp Nhập môn. Kiểm soát trung tâm. Thắng hoặc hòa để đi tiếp.|Başlangıca karşı siyah oyna. Merkezi tut. Galibiyet veya beraberlikle ilerle.|Hitam melawan Pemula. Kuasai tengah. Menang atau seri untuk lolos.|執黑對入門。勝或和晉級，先練控制中心。|Чёрные против новичка. Удержите центр. Для прохода нужна победа или ничья.|Nero contro Base. Controlla il centro. Vinci o pareggia per avanzare.
task_leaf|执白对快攻。让它贪吃，压缩它的落点。胜或和晋级。|White vs Attacker. Limit replies. Win or draw.|白で速攻戦。相手の手を減らし、引き分け以上。|백으로 속공전. 상대 수를 줄여 비기거나 이기세요.|Blancs contre Attaque. Limitez les réponses. Nul ou victoire.|Weiß gegen Angriff. Begrenze Antworten. Remis oder Sieg.|Blancas contra Ataque. Limita respuestas. Empata o gana.|Brancas contra Ataque. Limite respostas. Empate ou vença.|Cầm trắng gặp Tấn công. Để máy ham lật quân, hạn chế ô đi của nó. Thắng hoặc hòa để đi tiếp.|Saldırgana karşı beyaz oyna. Taş çevirirken alanını daralt. Kazan veya berabere kal.|Putih melawan Penyerang. Biarkan lawan mengambil banyak keping, batasi pilihannya. Menang atau seri.|執白對快攻。讓它貪吃，壓縮它的落點。勝或和晉級。|Белые против атакующего. Пусть берёт фишки, а вы ограничьте его ходы. Победите или сыграйте вничью.|Bianco contro Attaccante. Lasciagli prendere pedine e limita le sue mosse. Vinci o pareggia.
task_bloom|执黑对进阶。把角位优势延伸到边线。胜或和晋级。|Black vs Advanced. Build from a corner. Win or draw.|黒で上級戦。角から辺へ。引き分け以上。|흑으로 고급전. 귀부터 변까지. 무승부 이상.|Noirs contre avancé. Partez du coin. Nul ou victoire.|Schwarz gegen Fortgeschritten. Baue ab der Ecke auf. Remis oder Sieg.|Negras contra avanzado. Crece desde la esquina. Empata o gana.|Pretas contra avançado. Cresça pelo canto. Empate ou vença.|Cầm đen gặp Nâng cao. Từ góc mở rộng ra biên. Thắng hoặc hòa để đi tiếp.|İleri düzeye karşı siyah oyna. Köşeden kenara yayıl. Kazan veya berabere kal.|Hitam melawan Mahir. Perluas kendali sudut ke tepi. Menang atau seri.|執黑對進階。把角位優勢延伸到邊線。勝或和晉級。|Чёрные против сильного. От угла закрепитесь на краю. Победите или сыграйте вничью.|Nero contro Avanzato. Estendi il vantaggio dall’angolo ai bordi. Vinci o pareggia.
task_crown|执白对棋师。剩 17 空，守住和棋或争胜。|White vs Expert. 17 empties. Win or draw.|白で名人戦。残り17マス。引き分け以上。|백으로 명인전. 빈칸 17개. 무승부 이상.|Blancs contre expert. 17 cases libres. Nul ou victoire.|Weiß gegen Profi. 17 freie Felder. Remis oder Sieg.|Blancas contra experto. 17 huecos. Empata o gana.|Brancas contra mestre. 17 casas. Empate ou vença.|Cầm trắng gặp Chuyên gia. Còn 17 ô trống. Giữ hòa hoặc thắng.|Uzmana karşı beyaz oyna. 17 boş kare kaldı. Kazan veya berabere kal.|Putih melawan Pakar. Tersisa 17 petak kosong. Pertahankan seri atau menang.|執白對棋師。剩 17 空，守住和棋或爭勝。|Белые против эксперта. Осталось 17 клеток. Удержите ничью или победите.|Bianco contro Esperto. Restano 17 caselle libere. Tieni il pareggio o vinci.
two|双线|Two lines|二方向|두 방향|Deux lignes|Zwei Linien|Dos líneas|Duas linhas|Hai hướng|İki yön|Dua arah|雙線|Две линии|Due linee
three|三线|Three lines|三方向|세 방향|Trois lignes|Drei Linien|Tres líneas|Três linhas|Ba hướng|Üç yön|Tiga arah|三線|Три линии|Tre linee
corner|抢角|Corner|角取り|귀 잡기|Coin|Ecke|Esquina|Canto|Góc|Köşe|Sudut|搶角|Угол|Angolo
safe|封角|Guard|角を守る|귀 지키기|Défense|Schutz|Defensa|Defesa|Giữ góc|Köşe savunması|Jaga sudut|封角|Защита угла|Difesa
mobility|行动力|Mobility|手数|기동성|Mobilité|Mobilität|Movilidad|Mobilidade|Di chuyển|Hareketlilik|Mobilitas|行動力|Мобильность|Mobilità
one|独路|Only reply|一本道|외길|Réponse unique|Einzige Antwort|Única respuesta|Resposta única|Một nước đáp|Tek yanıt|Satu balasan|獨路|Один ответ|Una risposta
four|四向|Four lines|四方向|네 방향|Quatre lignes|Vier Linien|Cuatro líneas|Quatro linhas|Bốn hướng|Dört yön|Empat arah|四向|Четыре линии|Quattro linee
pass|停着|Pass|パス|패스|Passe|Passen|Pase|Passe|Ép bỏ lượt|Pasa zorla|Paksa lewat|停著|Пропуск хода|Forza il passo
finish|四空争胜|Last four|残り4マス|마지막 네 칸|Quatre cases|Letzte vier|Cuatro huecos|Quatro casas|Bốn ô cuối|Son dört kare|Empat petak|四空爭勝|Четыре поля|Quattro caselle
hold|保和|Hold the draw|引き分け|무승부|Sauver le nul|Remis retten|Tablas|Empate|Giữ hòa|Beraberliği koru|Pertahankan seri|保和|Удержите ничью|Salva la patta
sacrifice|弃角|Give up a corner|角を譲る|귀 양보|Sacrifice|Eckopfer|Sacrificio|Sacrifício|Nhường góc|Köşeyi ver|Relakan sudut|棄角|Отдайте угол|Cedi un angolo
master|十子之约|Win by ten|10石差|열 돌 차이|Dix pions|Zehn Steine|Diez fichas|Dez peças|Chiến thắng 10 điểm|Onla kazan|Menang dengan sepuluh|十子之約|Выиграть на десять|Vinci di dieci
task_two|一手沿两个方向翻子，找找交点。|Flip in two directions at once.|一手で2方向に返そう。|한 수로 두 방향을 뒤집어요.|Retournez dans deux directions à la fois.|Drehe in zwei Richtungen zugleich.|Voltea en dos direcciones a la vez.|Vire em duas direções de uma vez.|Lật quân theo hai hướng cùng lúc. Tìm giao điểm.|Tek hamlede iki yönde taş çevir. Kesişimi bul.|Balik keping ke dua arah sekaligus. Cari perpotongannya.|一手沿兩個方向翻子，找找交點。|Найдите пересечение и переверните фишки сразу в двух направлениях.|Gira pedine in due direzioni insieme. Cerca l’incrocio.
task_three|一手翻三个方向，别漏看斜线。|Flip in three directions. Check diagonals.|斜めも見て3方向に返そう。|대각선을 포함해 세 방향을 뒤집어요.|Visez trois directions. Pensez aux diagonales.|Drehe in drei Richtungen. Beachte Diagonalen.|Voltea en tres direcciones. Mira diagonales.|Vire em três direções. Veja as diagonais.|Lật theo ba hướng. Chú ý đường chéo.|Üç yönde taş çevir. Çaprazı unutma.|Balik ke tiga arah. Periksa diagonal.|一手翻三個方向，別漏看斜線。|Переверните фишки в трёх направлениях. Проверьте диагональ.|Gira in tre direzioni. Guarda le diagonali.
task_corner|拿下一个永远不会被翻的角。|Take a corner that can never flip.|返されない角を取ろう。|뒤집히지 않는 귀를 잡아요.|Prenez un coin impossible à retourner.|Nimm eine sichere Ecke.|Toma una esquina segura.|Tome um canto seguro.|Chiếm góc không thể bị lật.|Çevrilemeyen bir köşeyi al.|Ambil sudut yang tak bisa dibalik.|拿下一個永遠不會被翻的角。|Займите угол, который нельзя перевернуть.|Prendi un angolo che non potrà essere girato.
task_safe|别让对手下一手拿到任何角。|Leave no corner for the next reply.|次に相手が角を取れない手を。|상대가 바로 귀를 잡지 못하게 하세요.|Ne laissez aucun coin au coup suivant.|Gib im nächsten Zug keine Ecke frei.|No cedas esquinas en la respuesta.|Não ceda cantos na próxima resposta.|Không cho đối thủ lấy góc ở lượt sau.|Sonraki hamlede rakibe köşe bırakma.|Jangan beri lawan sudut pada langkah berikutnya.|別讓對手下一手拿到任何角。|Не дайте сопернику занять угол следующим ходом.|Non concedere angoli alla prossima mossa.
task_mobility|限制对手的行动力，只给两个落点。|Limit your rival to two replies.|相手の打てる場所を2つに絞ろう。|상대가 둘 곳을 두 칸만 남겨요.|Limitez l’adversaire à deux réponses.|Lass genau zwei Antworten zu.|Deja solo dos respuestas.|Deixe só duas respostas.|Giới hạn đối thủ chỉ còn hai nước.|Rakibe yalnızca iki hamle bırak.|Batasi pilihan lawan jadi dua langkah.|限制對手的行動力，只給兩個落點。|Оставьте сопернику всего два хода на выбор.|Lascia all’avversario solo due scelte.
task_one|让对手只剩一个合法落点。|Leave exactly one legal reply.|相手の手を1つに絞ろう。|상대가 둘 곳을 한 칸만 남겨요.|Ne laissez qu’une réponse.|Lass nur eine Antwort zu.|Deja una única respuesta.|Deixe uma única resposta.|Chỉ chừa cho đối thủ một nước đi.|Rakibe tek geçerli hamle bırak.|Sisakan satu langkah sah untuk lawan.|讓對手只剩一個合法落點。|Оставьте сопернику ровно один ход.|Lascia all’avversario una sola mossa.
task_four|一手同时翻四个方向。|Flip in four directions at once.|一手で4方向に返そう。|한 번에 네 방향을 뒤집어요.|Retournez dans quatre directions.|Drehe in vier Richtungen zugleich.|Voltea en cuatro direcciones.|Vire em quatro direções.|Lật theo bốn hướng cùng lúc.|Tek hamlede dört yönde taş çevir.|Balik ke empat arah sekaligus.|一手同時翻四個方向。|Переверните фишки в четырёх направлениях за ход.|Gira pedine in quattro direzioni insieme.
task_pass|迫使对手停着，让自己连走。|Force a pass to move twice.|相手をパスさせ連続で打とう。|상대가 패스하게 해서 연속으로 두세요.|Forcez une passe pour rejouer.|Erzwinge einen Pass für einen zweiten Zug.|Fuerza un pase para repetir.|Force um passe para jogar de novo.|Buộc đối thủ bỏ lượt để đi hai lần.|İki kez oynamak için rakibi pasa zorla.|Paksa lawan lewat agar bisa main dua kali.|迫使對手停著，讓自己連走。|Вынудите соперника пропустить ход.|Forza il passo e gioca due volte.
task_finish|执黑下完 4 空，赢下对局。|Play Black to a win. Four empty squares.|黒で残り4マスを勝ち切ろう。|흑으로 마지막 네 칸을 이기세요.|Gagnez avec les noirs. Quatre cases libres.|Gewinne mit Schwarz. Vier freie Felder.|Gana con negras. Cuatro huecos.|Vença de pretas. Quatro casas.|Còn bốn ô trống. Cầm đen và thắng.|Dört boş kare. Siyahla kazan.|Empat petak kosong. Menangkan dengan hitam.|執黑下完 4 空，贏下對局。|Четыре пустые клетки. Выиграйте чёрными.|Restano quattro caselle. Vinci con il nero.
task_hold|执黑下完 6 空，至少和棋。|Black, six empties. Secure at least a draw.|黒で残り6マス。引き分け以上。|흑, 빈칸 여섯. 무승부 이상.|Noirs, six cases libres. Visez au moins le nul.|Schwarz, sechs freie Felder. Mindestens Remis.|Negras, seis huecos. Al menos tablas.|Pretas, seis casas. Pelo menos empate.|Còn sáu ô trống. Cầm đen, ít nhất phải hòa.|Altı boş kare. Siyahla en az beraberlik al.|Enam petak kosong. Minimal seri dengan hitam.|執黑下完 6 空，至少和棋。|Шесть пустых клеток. Чёрным нужна хотя бы ничья.|Sei caselle vuote. Con il nero ottieni almeno la patta.
task_sacrifice|执白下完 7 空取胜。眼前的角值得拿吗？|Win as White in seven empties. Is the corner worth it?|白で残り7マスを勝とう。角を取るべき？|백으로 일곱 칸에서 승리하세요. 귀가 최선일까요?|Gagnez en blanc. Sept cases. Le coin vaut-il le coup ?|Weiß, sieben freie Felder. Gewinne. Lohnt die Ecke?|Gana con blancas. Siete huecos. ¿Conviene la esquina?|Vença de brancas. Sete casas. Vale pegar o canto?|Còn bảy ô. Cầm trắng và thắng. Có nên lấy góc?|Yedi boş kare. Beyazla kazan. Köşeyi almak değer mi?|Tujuh petak kosong. Menangkan dengan putih. Perlukah mengambil sudut?|執白下完 7 空取勝。眼前的角值得拿嗎？|Семь пустых клеток. Выиграйте белыми. Стоит ли брать угол?|Sette caselle vuote. Vinci con il bianco. Conviene prendere l’angolo?
task_master|执黑下到终局，至少净胜 10 子。|Finish as Black with a margin of at least 10.|黒で終局までに10石差以上で勝とう。|흑으로 끝까지 열 돌 차 이상으로 이기세요.|Finissez en noir avec au moins 10 pions d’avance.|Gewinne mit Schwarz mit mindestens 10 Steinen Vorsprung.|Termina con negras con ventaja de al menos 10.|Termine de pretas com vantagem de pelo menos 10.|Cầm đen, thắng cách biệt ít nhất 10 quân.|Siyahla en az 10 taş farkla kazan.|Menang dengan hitam, unggul minimal 10 bidak.|執黑下到終局，至少淨勝 10 子。|Выиграйте чёрными с перевесом не менее 10 фишек.|Vinci con il nero con almeno 10 pedine di vantaggio.
why_two|斜向 D5，竖向 E5。|D5 diagonally, E5 vertically.|斜めD5、縦E5。|대각선 D5, 세로 E5.|Diagonale D5, verticale E5.|Diagonal D5, senkrecht E5.|Diagonal D5, vertical E5.|Diagonal D5, vertical E5.|D5 theo chiều chéo, E5 theo chiều dọc.|D5 diagonal, E5 dikey.|D5 diagonal, E5 vertikal.|斜向 D5，豎向 E5。|D5 по диагонали, E5 по вертикали.|D5 diagonalmente, E5 verticalmente.
why_three|还挡住了 H1 角。|H1 is also protected.|H1も守れた。|H1도 지켰어요.|H1 est aussi protégé.|Auch H1 ist geschützt.|También protege H1.|Também protege H1.|H1 cũng được bảo vệ.|H1 de korunmuştur.|H1 juga dilindungi.|還擋住了 H1 角。|H1 также защищается.|Anche H1 è protetto.
why_corner|沿边延伸更稳。|Build along the edge.|辺へ伸ばそう。|변을 따라 넓혀요.|Prolongez sur le bord.|Baue am Rand weiter.|Crece por el borde.|Avance pela borda.|Xây dựng dọc theo rìa.|Kenar boyunca inşa et.|Bangun di sepanjang tepi.|沿邊延伸更穩。|Строить вдоль края.|Costruisci lungo il bordo.
why_safe|其他点都会送出 H1。|All other moves offer H1.|他はすべてH1を許す。|다른 수는 H1을 내줘요.|Tout autre coup offre H1.|Sonst geht H1 auf.|Las demás ceden H1.|As outras cedem H1.|Tất cả các nước đi khác đều có H1.|Diğer tüm hamleler H1'i sunmaktadır.|Semua gerakan lainnya menawarkan H1.|其他點都會送出 H1。|Все остальные ход предлагают H1.|Tutte le altre mosse offrono H1.
why_mobility|另两手都给 7 处。|Both alternatives leave 7.|他はどちらも7手。|다른 두 수는 7개.|Sinon 7 réponses.|Sonst je 7 Antworten.|Las otras dejan 7.|As outras deixam 7.|Cả hai lựa chọn đều để lại 7.|Her iki alternatif de 7'yi bırakır.|Kedua alternatif meninggalkan 7.|另兩手都給 7 處。|Оба варианта оставляют 7.|Entrambe le alternative lasciano 7.
why_one|还保住了 H8。|H8 stays safe too.|H8も守れた。|H8도 지켰어요.|H8 reste protégé.|H8 bleibt sicher.|H8 queda segura.|H8 fica seguro.|H8 cũng an toàn.|H8 de güvenli.|H8 tetap aman juga.|還保住了 H8。|H8 остается безопасным тоже.|H8 rimane sicuro troppo.
why_four|但对手能取 H1。|But H1 is exposed.|ただしH1は危険。|하지만 H1은 위험해요.|Mais H1 est exposé.|Aber H1 ist offen.|Pero H1 queda libre.|Mas H1 fica livre.|Nhưng H1 đã bị lộ.|Ama H1 açık.|Tapi H1 terdeteksi.|但對手能取 H1。|Но H1 открыт.|Ma H1 è esposto.
why_pass|棋盘未满也能停着。|A pass before the board fills.|空きがあってもパス。|빈칸이 있어도 패스.|Passe malgré les cases libres.|Pass trotz freier Felder.|Pase aunque quedan huecos.|Passe mesmo com casas livres.|Vẫn có thể phải bỏ lượt khi bàn chưa đầy.|Tahta dolmadan da pas gerekebilir.|Giliran bisa terlewat meski papan belum penuh.|棋盤未滿也能停著。|Пропуск возможен и на неполной доске.|Si può passare anche con caselle libere.
why_finish|A3 可连走，先占 A8 反倒会输 8 子。|A3 forces a pass. A8 first loses by 8.|A3は連打。先にA8だと8石負け。|A3는 연속 수. A8 먼저면 8돌 차 패배.|A3 force une passe. A8 en premier perd de 8.|A3 erzwingt Passen. A8 zuerst verliert mit 8.|A3 fuerza un pase. A8 primero pierde por 8.|A3 força passe. A8 primeiro perde por 8.|A3 cho phép đi tiếp. Lấy A8 trước lại thua 8 quân.|A3 ile art arda oynarsın. Önce A8 alırsan 8 taşla kaybedersin.|A3 memberi giliran lagi. Ambil A8 dulu dan kamu kalah 8 keping.|A3 可連走，先佔 A8 反倒會輸 8 子。|После A3 вы ходите снова. Сразу заняв A8, проиграете 8 фишек.|A3 ti fa giocare ancora. Prendere subito A8 fa perdere di 8 pedine.
why_hold|只有 H1 能保和，F8 起手会输 26 子。|Only H1 draws. F8 loses by 26.|引き分けはH1だけ。F8は26石負け。|H1만 무승부. F8은 26돌 차 패배.|Seul H1 sauve le nul. F8 perd de 26.|Nur H1 hält remis. F8 verliert mit 26.|Solo H1 empata. F8 pierde por 26.|Só H1 empata. F8 perde por 26.|Chỉ H1 giữ hòa. Đi F8 trước thua 26 quân.|Yalnız H1 beraberliği korur. F8 ile başlarsan 26 taşla kaybedersin.|Hanya H1 yang menjaga hasil seri. Mulai dengan F8 berarti kalah 26 keping.|只有 H1 能保和，F8 起手會輸 26 子。|Только H1 сохраняет ничью. Первый ход F8 ведёт к проигрышу в 26 фишек.|Solo H1 salva il pareggio. Aprire con F8 fa perdere di 26 pedine.
why_sacrifice|先走 A6 赢 2 子，急取 H8 却输 8 子。|A6 wins by 2. H8 first loses by 8.|A6は2石勝ち。先にH8だと8石負け。|A6은 2돌 차 승리. H8은 8돌 차 패배.|A6 gagne de 2. H8 perd de 8.|A6 gewinnt mit 2. H8 verliert mit 8.|A6 gana por 2. H8 pierde por 8.|A6 vence por 2. H8 perde por 8.|A6 thắng 2 quân. Lấy H8 trước thua 8 quân.|Önce A6 ile 2 taşla kazanırsın. H8 ile 8 taşla kaybedersin.|A6 menang 2 keping. Mulai dengan H8 kalah 8 keping.|先走 A6 贏 2 子，急取 H8 卻輸 8 子。|Первый ход A6 даёт победу в 2 фишки, H8 — поражение в 8.|Con A6 vinci di 2 pedine. Prendere subito H8 fa perdere di 8.
why_master|C8 可赢 10 子，多翻一子的 A2 却会输 20 子。|C8 wins by 10. A2 flips more but loses by 20.|C8は10石勝ち。多く返すA2は20石負け。|C8은 10돌 차 승리. 더 뒤집는 A2는 20돌 차 패배.|C8 gagne de 10. A2 prend plus mais perd de 20.|C8 gewinnt mit 10. A2 dreht mehr, verliert aber mit 20.|C8 gana por 10. A2 gira más pero pierde por 20.|C8 vence por 10. A2 vira mais mas perde por 20.|C8 thắng 10 quân. A2 lật thêm một quân nhưng lại thua 20.|C8 ile 10 taş farkla kazanırsın. A2 bir fazla taş çevirir ama 20 farkla kaybettirir.|C8 menang 10 keping. A2 membalik satu lebih banyak, tetapi kalah 20.|C8 可贏 10 子，多翻一子的 A2 卻會輸 20 子。|C8 приносит победу в 10 фишек. A2 захватит на одну больше, но проиграет 20.|C8 vince di 10 pedine. A2 ne gira una in più ma fa perdere di 20.`;
for(const row of rows.split('\n')){
  const [key,...values]=row.split('|');
  languages.forEach((lang,i)=>dict[lang][key]=values[i]);
}
BooplandI18n.register('paper-reversi',dict);
})();
