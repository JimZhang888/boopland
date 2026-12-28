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
    "legend": "Đi hợp pháp",
    "difficulty": "Tình trạng khó",
    "easy": "Tự động",
    "advanced": "Tối đa",
    "restart": "Ván mới",
    "rulesMove": "Anh chơi đen và đi trước. Đặt một đĩa trên một chấm bút chì để bắt một chuỗi đĩa trắng giữa hai đĩa đen. Mỗi đường bị nhốt sẽ lật ngược, ngang, dọc hoặc chéo.",
    "rulesPass": "Một bên không có động tác hợp lệ sẽ tự động đi tiếp. Khi không bên nào có thể di chuyển, đếm các đĩa, ngay cả khi các ô vẫn trống. Người có số điểm cao thắng. Một con số bằng nhau là hòa.",
    "rulesKeys": "Để chơi trên bàn phím, Tab đến bảng, di chuyển bằng phím mũi tên và nhấn Enter hoặc Space để đặt đĩa.",
    "yourTurn": "Đi của anh",
    "thinking": "Trắng đang suy nghĩ",
    "win": "Anh thắng rồi",
    "lose": "Trắng thắng",
    "draw": "Bỏ cuộc",
    "options": "Các bước có sẵn · {n}",
    "computerHelp": "Đang chọn một hình vuông...",
    "passWhite": "Trắng đi qua. Chơi lại đi.",
    "passBlack": "Đen đi qua. Trắng lại chơi.",
    "result": "Đếm cuối · Đen {black}, Trắng {white}",
    "lastMove": "Di chuyển cuối · {pos}",
    "black": "Đĩa đen",
    "white": "Đĩa trắng",
    "empty": "Đường vuông rỗng",
    "legal": "Đi hợp pháp"
  },
  "tr": {
    "title": "Kâğıt reversi",
    "help": "Nasıl oynanır",
    "close": "Kuralları kapatın",
    "blackPlayer": "Sen · Siyah",
    "whitePlayer": "CPU · Beyaz",
    "board": "Sekiz sekiz Reversi tahtası",
    "legend": "Yasal hareket",
    "difficulty": "Zorluk",
    "easy": "Başlangıç",
    "advanced": "Gelişmiş",
    "restart": "Yeni oyun",
    "rulesMove": "Siyah oyna ve ilk hareket et. İki siyah disk arasında beyaz disklerin bir dizisini yakalamak için bir diski bir kalem noktasına koyun. Her tuzağa düşen çizgi yatay, dikey veya dikey olarak çevrilir.",
    "rulesPass": "Yasal bir hareketi olmayan taraf otomatik olarak geçer. Hiçbir taraf hareket edemezse, kareler hala boş olsa bile diskleri say. Daha fazla sayı kazanır. Eşit sayıda ise beraberlik olur.",
    "rulesKeys": "Klavye ile oynamak için, Tab tuşuna basarak tahtaya gidin, ok tuşlarıyla hareket edin ve disk koymak için Enter veya Space tuşuna basın.",
    "yourTurn": "Sende",
    "thinking": "Beyaz düşünüyor",
    "win": "Kazandın",
    "lose": "Beyaz kazanır",
    "draw": "Tahmin et",
    "options": "Var olan hareketler · {n}",
    "computerHelp": "Bir kare seçiyor...",
    "passWhite": "Beyaz paslar. Tekrar oyna.",
    "passBlack": "Siyahlar geçiyor. Beyaz tekrar oynar.",
    "result": "Son sayım · Siyah {black}, beyaz {white}",
    "lastMove": "Son hareket · {pos}",
    "black": "Siyah disk",
    "white": "Beyaz disk",
    "empty": "Boş kare",
    "legal": "Yasal hareket"
  },
  "id": {
    "title": "Reversi Kertas",
    "help": "Cara bermain",
    "close": "Tutup aturan",
    "blackPlayer": "Kamu · Hitam",
    "whitePlayer": "CPU · Putih",
    "board": "Delapan dengan delapan Reversi board",
    "legend": "Gerakan legal",
    "difficulty": "Kesulitan",
    "easy": "Pemula",
    "advanced": "Lanjutan",
    "restart": "Gim baru",
    "rulesMove": "Kau bermain hitam dan bergerak pertama. Letakkan sebuah disk pada titik pensil untuk menangkap sebuah disk putih di antara dua disk hitam. Setiap garis terperangkap berbalik, secara horizontal, vertikal atau diagonal.",
    "rulesPass": "Sebuah sisi dengan tidak ada gerakan legal melewati secara otomatis. Ketika kedua belah pihak tidak bisa bergerak, hitung disk, bahkan jika kotak masih kosong. Yang lebih besar menang. Satu hitung sama adalah draw.",
    "rulesKeys": "Untuk bermain keyboard, Tab ke papan, bergerak dengan tombol panah dan tekan Enter atau Space untuk meletakkan disk.",
    "yourTurn": "Kau yang ambil alih",
    "thinking": "Putih berpikir",
    "win": "Kau menang",
    "lose": "Putih menang",
    "draw": "Berakhir seri",
    "options": "Gerakan yang tersedia · {n}",
    "computerHelp": "Memilih kotak...",
    "passWhite": "White melewati. Mainkan lagi.",
    "passBlack": "Hitam melewati. Putih bermain lagi.",
    "result": "Hitung akhir · Hitam {black}, Putih {white}",
    "lastMove": "Gerakan terakhir · {pos}",
    "black": "Disk hitam",
    "white": "Diska Putih",
    "empty": "Kotak kosong",
    "legal": "Gerakan legal"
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
    "legend": "Юридический шаг",
    "difficulty": "Сложность",
    "easy": "Начинающий",
    "advanced": "Продвинутый уровень",
    "restart": "Новая игра",
    "rulesMove": "Вы играете черными и ходите первым. Поместите диск на точку карандаша, чтобы зацепить ряд белых дисков между двумя черными дисками. Каждая зацепленная линия переворачивается горизонтально, вертикально или диагонально.",
    "rulesPass": "Сторона, не имеющая законного хода, автоматически пропускает. Когда ни одна из сторон не может двигаться, считайте диски, даже если квадраты все еще пустые. Больше счет выигрывает. Равный счет - ничья.",
    "rulesKeys": "Для игры на клавиатуре, Tab на доске, переместить с помощью клавиш со стрелками и нажмите Enter или пробел, чтобы поместить диск.",
    "yourTurn": "Ваш ход",
    "thinking": "Белые думают",
    "win": "Вы выиграли",
    "lose": "Белые выигрывают",
    "draw": "Ничья",
    "options": "Доступные ходы · {n}",
    "computerHelp": "Выбор квадрата…",
    "passWhite": "Белые пропускают. Играй еще раз.",
    "passBlack": "Черные пропуска. Белые снова играют.",
    "result": "Окончательная оценка · Черные {black}, Белые {white}",
    "lastMove": "Последний ход · {pos}",
    "black": "Чёрный диск",
    "white": "Белый диск",
    "empty": "Пустой квадрат",
    "legal": "Юридический шаг"
  },
  "it": {
    "title": "Reversi di carta",
    "help": "Come si gioca",
    "close": "Regole di chiusura",
    "blackPlayer": "Tu · Nero",
    "whitePlayer": "CPU · Bianco",
    "board": "Otto per otto Reversi board",
    "legend": "Mossa legale",
    "difficulty": "Difficoltà",
    "easy": "Principiante",
    "advanced": "Avanzate",
    "restart": "Nuova",
    "rulesMove": "Giochi nero e muovi per primo. Posiziona un disco su un punto della matita per intrappolare una serie di dischi bianchi tra due neri. Ogni linea intrappolata si capovolge, orizzontalmente, verticalmente o diagonalmente.",
    "rulesPass": "Una squadra senza mosse legali passa automaticamente. Quando nessuno dei due lati può muoversi, conta i dischi, anche se le caselle sono ancora vuote. Il conteggio più grande vince. Un conteggio uguale è un pareggio.",
    "rulesKeys": "Per il gioco della tastiera, Tab alla scheda, spostare con i tasti freccia e premere Invio o Spazio per posizionare un disco.",
    "yourTurn": "La tua mossa",
    "thinking": "Il bianco sta pensando",
    "win": "Tu vinci",
    "lose": "Il bianco vince",
    "draw": "Un pareggio",
    "options": "Mosse disponibili · {n}",
    "computerHelp": "Scegliere un quadrato…",
    "passWhite": "Passi bianchi. Gioca di nuovo.",
    "passBlack": "Il nero passa. Il bianco gioca di nuovo.",
    "result": "Conteggio finale · Nero {black}, bianco {white}",
    "lastMove": "Ultima mossa · {pos}",
    "black": "Disco nero",
    "white": "Disco bianco",
    "empty": "Piazza vuota",
    "legal": "Mossa legale"
  }
};
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
const rows=`corners|角位|Corners|角|귀|Coins|Ecken|Esquinas|Cantos|Góc|Köşeler|Posisi|角位|Уголки|Angoli
solo|人机|Solo|対局|혼자|Solo|Solo|Solo|Solo|Đơn|Tek|Solo|人機|Соло|Solo
local|双人|Duo|二人|둘이|Duo|Duo|Dúo|Dupla|Hai|İkili|Dua|雙人|Дуэт|Doppia pioggia
lesson|棋课|Lessons|練習|연습|Cours|Kurs|Clases|Aulas|Bài học|Dersler|Pelajaran|棋課|Уроки|Lezioni
tour|巡回赛|Tour|ツアー|투어|Circuit|Tour|Gira|Circuito|Tour|Tur|Tour|巡迴賽|Тур|Tour de France
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa|Tạm dừng|Duraklat|Jeda|暫停|Пауза|Pausa
dismiss|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar|Đóng|Kapat|Tutup|關閉|Закрыть|Chiudi
prev|上一手|Previous move|一手戻る|이전 수|Coup précédent|Zurück|Anterior|Anterior|Di chuyển trước|Önceki hareket|Gerakan sebelumnya|上一手|Предыдущий ход|Mossa precedente
next|下一步|Next|次へ|다음|Suite|Weiter|Seguir|Avançar|Tiếp|İleri|Lanjut|下一步|Далее|Avanti
review|复盘|Review|棋譜|복기|Revoir|Analyse|Repasar|Rever|Xem lại|İncele|Tinjau|覆盤|Разбор|Rivedi
undo|悔棋|Undo|待った|무르기|Annuler|Zurück|Deshacer|Desfazer|Hoàn tác|Geri al|Urung|悔棋|Отмена|Annulla
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica|Gợi ý|İpucu|Tips|提示|Совет|Aiuto
errors|错手|Slips|疑問手|실수|Erreurs|Fehler|Errores|Erros|Băng|Slip|Slip|錯手|Слипы|Slip
exit|退出复盘|Exit|戻る|나가기|Sortir|Ende|Salir|Sair|Thoát|Çıkış|Keluar|退出覆盤|Выход|Esci
original|原谱|Original|本譜|원본|Original|Original|Original|Original|Nguyên thủy|Orijinal|Asli|原譜|Оригинал|La colonna sonora
play|落子|Play|打つ|두기|Jouer|Setzen|Jugar|Jogar|Chơi|Oyna|Main|落子|Играть|Gioca
cancel|取消|Cancel|取消|취소|Annuler|Abbruch|Cancelar|Cancelar|Hủy|İptal|Batal|取消|Отмена|Annulla
restart|重开|Restart|やり直す|새 판|Rejouer|Neustart|Reiniciar|Reiniciar|Chơi lại|Baştan|Ulang|重開|Заново|Riavvia
againBtn|再来|Retry|もう一度|다시|Rejouer|Nochmal|Repetir|Repetir|Thử lại|Tekrar dene|Coba lagi|再來|Ещё раз|Riprova
swap|换色|Swap colors|石を交換|색 바꾸기|Changer de couleur|Farbe wechseln|Cambiar color|Trocar cor|Thay đổi màu|Renkleri değiştir|Tukar warna|換色|Смена цветов|Scambia i colori
confirm|重新开始当前一局？其他对局与通关记录会保留。|Restart this board? Other games and awards stay saved.|この局を最初からやり直しますか？他の対局や達成記録は残ります。|이 판을 다시 시작할까요? 다른 판과 기록은 유지됩니다.|Recommencer cette partie ? Les autres parties et les succès sont conservés.|Diese Partie neu beginnen? Andere Partien und Erfolge bleiben erhalten.|¿Reiniciar la partida? Se conservan las demás partidas y logros.|Recomeçar esta partida? As outras partidas e conquistas serão mantidas.|Đặt lại bảng này? Các trò chơi và giải thưởng khác vẫn được lưu trữ.|Bu tabloyu yeniden başlat? Diğer oyunlar ve ödüller kaydedilmiştir.|Mulai ulang papan ini? Permainan dan penghargaan lainnya tetap tersimpan.|重新開始當前一局？其他對局與通關記錄會保留。|Перезагрузить форум? Другие игры и награды остаются сохранены.|Riavvia questa board? Altri giochi e premi rimangono salvati.
unsaved|存储不可用，本次仅临时保存|Storage unavailable · session only|保存不可・今回のみ有効|저장 불가 · 이번에만 유지|Stockage indisponible · session seule|Speicher gesperrt · nur diese Sitzung|Sin almacenamiento · solo esta sesión|Sem armazenamento · só nesta sessão|Không có bộ nhớ lưu · Chỉ phiên này|Depolama mevcut değil · Bu oturumda|Penyimpanan tidak tersedia · Hanya sesi ini|儲存不可用，本次僅臨時儲存|Хранение недоступно · Только сейчас|Archiviazione non disponibile · Solo per ora
saved|当前实战棋谱已保存，复盘试走不会改写它。|Game saved. Review variations stay separate.|対局は保存済みです。検討で本譜は変わりません。|대국이 저장됐어요. 복기는 원본에 영향을 주지 않아요.|Partie enregistrée. Les variantes restent à part.|Partie gespeichert. Varianten ändern das Original nicht.|Partida guardada. Las variantes no la cambian.|Partida salva. As variantes ficam à parte.|Trò chơi đã được lưu. Các biến thể xem xét được tách biệt.|Oyun kaydedildi. Değişiklik ayrı kalsın.|Permainan disimpan. Variasi review tetap terpisah.|當前實戰棋譜已儲存，覆盤試走不會改寫它。|Игра сохранена. Вариации обзора остаются отдельными.|Gioco salvato. Le varianti di recensione rimangono separate.
resume|继续|Resume|再開|계속|Reprendre|Weiter|Continuar|Continuar|Tiếp tục|Devam et|Lanjutkan|繼續|Продолжить|Riprendi
greedy|快攻|Attacker|速攻|속공|Attaque|Angriff|Ataque|Ataque|Tấn công|Saldırgan|Penyerang|快攻|Атакующий|Attaccante
expert|棋师|Expert|名人|명인|Expert|Profi|Experto|Mestre|Chuyên gia|Uzman|Pakar|棋師|Эксперт|Esperto
desc0|随机选择合法点|Random legal moves|打てる場所から無作為に選択|가능한 곳 중 무작위|Coups possibles au hasard|Zufällige legale Züge|Elige jugadas legales al azar|Escolhe lances válidos ao acaso|Chuyển động hợp pháp ngẫu nhiên|Rastgele yasal hareketler|Gerakan legal acak|隨機選擇合法點|Случайные законные ход|Mosse legali casuali
desc1|爱抢角，偏好多翻|Takes corners and flips many discs|角と枚数を優先|귀와 많이 뒤집는 수를 선호|Préfère les coins et les grosses prises|Bevorzugt Ecken und viele Steine|Prefiere esquinas y muchas capturas|Prefere cantos e muitas capturas|Đánh góc và lật nhiều đĩa|Köşeleri alır ve birçok disk çevirir|Melakukan sudut dan melipat banyak disk|愛搶角，偏好多翻|Принимает углы и переворачивает многие диски|Prende angoli e capovolge molti dischi
desc2|读两手，剩 6 空精算|Two plies, exact at 6 empties|2手読み、残り6マスで完全読み|2수, 남은 6칸 완전 탐색|Deux coups, calcul exact à 6 cases vides|Zwei Züge, exakt ab 6 freien Feldern|Dos turnos, cálculo exacto con 6 huecos|Dois lances, cálculo exato com 6 casas|Hai lớp, chính xác là 6 lớp rỗng|İki kat, tam olarak 6 boşlukta|Dua lapisan, tepat pada 6 kosong|讀兩手，剩 6 空精算|Два слоя, точно 6 пустых|Due strati, esatto a 6 vuoti
desc3|读四手，重视边线，剩 10 空精算|Four plies, edge control, exact at 10 empties|4手読み、辺を重視、残り10マスで完全読み|4수와 변 장악, 남은 10칸 완전 탐색|Quatre coups, bords, calcul exact à 10 cases vides|Vier Züge, Randkontrolle, exakt ab 10 freien Feldern|Cuatro turnos, bordes y cálculo exacto con 10 huecos|Quatro lances, bordas e cálculo exato com 10 casas|Bốn lớp, kiểm soát cạnh, chính xác ở 10 chỗ trống|Dört kat, kenar kontrolü, 10 boşlukta tam|Empat lapisan, kontrol tepi, tepat pada 10 kosong|讀四手，重視邊線，剩 10 空精算|Четыре слоя, контроль края, точность 10 пустых|Quattro strati, controllo dei bordi, esatto a 10 vuoti
you|你|You|自分|나|Vous|Du|Tú|Você|Bạn|Sen|Kamu|你|Вы|Tu
cpu|电脑|CPU|相手|컴퓨터|Ordi|CPU|CPU|CPU|CPU|CPU|CPU|電腦|CPU|CPU
dark|黑方|Black|黒|흑|Noirs|Schwarz|Negras|Pretas|Đen|Siyah|Hitam|黑方|Чёрный|Nero
light|白方|White|白|백|Blancs|Weiß|Blancas|Brancas|Trắng|Beyaz|Putih|白方|Белый|Bianco
turn|{c}落子|{c} to play|{c}の番|{c} 차례|Au tour des {c}|{c} am Zug|Turno · {c}|Vez · {c}|{c} để chơi|{c} oyun var|{c} untuk dimainkan|{c}落子|{c} играть|{c} per giocare
thinkingFor|{c}思考中|{c} thinking…|{c}が考え中|{c} 생각 중|{c}…|{c} denkt…|{c}…|{c}…|{c} nghĩ...|{c} düşünüyor...|{c} berpikir...|{c}思考中|{c} мыслить…|{c} pensando…
skip|{c}无处落子，停一手|{c} passes|{c}はパス|{c} 건너뜀|{c} passent|{c} setzt aus|Pasan · {c}|Passam · {c}|{c} lượt đi|{c} geçiş|{c} melewati|{c}無處落子，停一手|{c} пропуска|{c} passaggi
ending|双方均无棋可下 · 剩 {n} 空|No moves left · {n} empty|両者打てず・空き{n}|둘 다 둘 곳 없음 · 빈칸 {n}|Fin · {n} cases vides|Ende · {n} frei|Final · {n} huecos|Fim · {n} vazias|Không còn di chuyển nào nữa · {n} trống|Geriye hareket kalmaz · {n} boş|Tak ada jalan keluar · {n} kosong|雙方均無棋可下 · 剩 {n} 空|Нет оставшихся ходов · {n} пустой|Nessuna mossa rimasta · {n} vuoto
victory|{c}获胜|{c} wins|{c}の勝ち|{c} 승리|Victoire · {c}|{c} gewinnt|Ganan · {c}|Vencem · {c}|{c} thắng|{c} galibiyet|{c} menang|{c}獲勝|Победы в {c} году|{c} vittorie
solved|过关！|Solved!|正解！|성공!|Réussi !|Gelöst!|¡Logrado!|Acertou!|Đã giải quyết!|Çözümlendi!|Terpecahkan!|過關！|Решено!|Risolto!
retry|再试一次|Try again|もう一度|다시 도전|Réessayez|Versuch es erneut|Otro intento|Tente de novo|Thử lại|Tekrar dene|Coba lagi|再試一次|Ещё раз|Riprova
margin|{c}子差 {n}|{c} margin {n}|{c}の石差 {n}|{c} 차이 {n}|Écart · {c} {n}|Bilanz · {c} {n}|Diferencia · {c} {n}|Saldo · {c} {n}|{c}, lề {n}|{c}'ye {n}|{c} margin {n}|{c}子差 {n}|{c}, маргинальный номер {n}|{c} margine {n}
flip|{r} 向翻 {n} 子|Flips {n} / lines {r}|{r}方向・{n}枚|{r}방향 {n}개|Prises {n} / axes {r}|{n} gedreht / {r} Linien|Giros {n} / líneas {r}|Vira {n} / linhas {r}|Lật {n} / dòng {r}|{n} flip / {r} satır|Flip {n} / baris {r}|{r} 向翻 {n} 子|Перевороты {n} / линии {r}|Flip {n} / linee {r}
stable|角子不会被翻|Corner stays yours|角は返らない|귀는 안전|Coin définitif|Sichere Ecke|Esquina fija|Canto seguro|Mặt góc vẫn là của anh|Köşe senin|Corner tetap milikmu|角子不會被翻|Угол остается вашим|L'angolo rimane tuo
gift|对手可取 {p} 角|Rival can take {p}|相手は角{p}へ|상대 귀 {p} 가능|Coin offert {p}|Gegner kann {p} nehmen|Cedes {p}|Rival pode tomar {p}|Kẻ thù có thể lấy {p}|Rakip {p}'yi alabilir|Rivals bisa mengambil {p}|對手可取 {p} 角|Соперник может взять {p}|Rival può prendere {p}
again|对手停着，可连走|Rival passes. Play again.|相手パスで連続手番|상대 패스, 한 번 더|Passe adverse, rejouez|Gegner passt. Noch mal!|Pasa el rival. Repite.|Rival passa. Jogue de novo.|Rival đi qua. Chơi lại đi.|Rival paslar. Tekrar oyna.|Rival melewati. Mainkan lagi.|對手停著，可連走|Ривал пропускает. Играй еще раз.|Rival fa un passaggio. Gioca di nuovo.
replies|对手可走 {n} 处|Replies {n}|相手の手 {n}|상대 수 {n}|Réponses {n}|Antworten {n}|Respuestas {n}|Respostas {n}|Trả lời {n}|Cevaplar {n}|Balasan {n}|對手可走 {n} 處|Ответы {n}|Risposte {n}
exact|终局子差 {n}|Final margin {n}|最終石差 {n}|최종 차이 {n}|Écart final {n}|Endbilanz {n}|Margen final {n}|Saldo final {n}|Lề cuối {n}|Son sınır {n}|Margin akhir {n}|終局子差 {n}|Окончательная разница {n}|Margine finale {n}
optimal|最优 {p}|Best {p}|最善 {p}|최선 {p}|Optimal {p}|Optimal {p}|Óptima {p}|Melhor {p}|Kỷ lục {p}|Rekor {p}|Terbaik {p}|最優 {p}|Рекорд {p}|Record {p}
suggest|建议 {p}（估）|Idea {p} (est.)|候補 {p}（推定）|추천 {p} (추정)|Idée {p} (est.)|Tipp {p} (ca.)|Idea {p} (est.)|Dica {p} (est.)|{p}) và Trần (s.|NGC {p}|{p} SM) (skt.|建議 {p}（估）|Идея {p} (оценка)|{p} (stima)
pick|点其他落点作比较|Tap a dot to compare|他の点で比較|다른 점을 눌러 비교|Touchez pour comparer|Zug zum Vergleich wählen|Toca para comparar|Toque para comparar|Nhấn vào một chấm để so sánh|Karşılaştırmak için bir noktaya dokun|Tap titik untuk membandingkan|點其他落點作比較|Нажмите на точку, чтобы сравнить|Tocca un punto per confrontare
first|点绿点，夹住并翻转对方棋子。终局子多者胜。|Tap a dot to trap and flip discs. Most discs at the end wins.|点に置いて挟んで返そう。最後に石が多い方の勝ち。|점을 눌러 사이에 낀 돌을 뒤집어요. 끝에 돌이 많으면 승리!|Touchez un point et encadrez les pions. La majorité gagne.|Auf einen Punkt tippen und Steine einschließen. Am Ende zählt die Mehrheit.|Toca un punto para encerrar y voltear fichas. Gana la mayoría.|Toque num ponto para cercar e virar peças. A maioria vence.|Nhấn vào một chấm để bắt và lật đĩa. Người có nhiều đĩa nhất ở cuối sẽ thắng.|Diskleri yakalamak ve çevirmek için bir noktaya dokun. Sonunda en çok disk kazanan kazanır.|Tekan titik untuk menangkap dan memutar disk. Yang paling banyak cakram di akhir menang.|點綠點，夾住並翻轉對方棋子。終局子多者勝。|Нажмите на точку, чтобы ловушки и перевернуть диски. Большинство дисков в конце выигрывает.|Toccare un punto per intrappolare e capovolgere i dischi. La maggior parte dei dischi alla fine vince.
take|有角可拿！角子无法被夹住，直到终局都很安全。|A corner is open! It can never be flanked.|角が取れる！一度取った角は返らない。|귀를 잡을 기회! 귀는 뒤집히지 않아요.|Un coin est libre ! Il est impossible à retourner.|Eine Ecke ist frei! Sie lässt sich nie umdrehen.|¡Esquina libre! Ya no podrán voltearla.|Canto livre! Não dá para virá-lo.|Một góc mở ra! Nó không bao giờ có thể bị bao vây.|Bir köşe açık! Asla yan yana gelemez.|Sebuah sudut terbuka! Tak akan pernah bisa dihindari.|有角可拿！角子無法被夾住，直到終局都很安全。|Угловой открыт! Его никогда нельзя обойти.|Un angolo è aperto! Non può mai essere affiancato.
occupied|这里已有棋子，请点空格上的绿点。|Occupied. Pick a dot.|石があります。点を選んでください。|돌이 있어요. 점을 누르세요.|Case occupée. Visez un point.|Besetzt. Wähle einen Punkt.|Ocupada. Elige un punto.|Ocupada. Escolha um ponto.|Bận. Chọn một chấm.|Meşgul. Bir nokta seçin.|Sibuk. Pilih titik.|這裡已有棋子，請點空格上的綠點。|Занят. Выбери точку.|Occupato. Scegli un punto.
illegal|这里夹不住棋子，试试绿点。|No discs trapped. Try a dot.|挟めません。点を選んでね。|가둘 수 없어요. 점을 눌러 보세요.|Aucune prise. Visez un point.|Kein Stein eingeschlossen. Wähle einen Punkt.|No encierra fichas. Prueba un punto.|Não cerca peças. Tente um ponto.|Không có đĩa bị kẹt. Thử một chấm.|Diskler kapalı değil. Noktayı dene.|Tidak ada cakram terperangkap. Coba titik.|這裡夾不住棋子，試試綠點。|Дисков нет. Попробуй точку.|Nessun disco intrappolato. Prova un punto.
replayTip|进入复盘查看错手，换个落点试走。|Review your slips and try another line.|棋譜で疑問手を探し、別の手を試そう。|복기에서 실수를 찾고 다른 수를 둬 보세요.|Revoyez vos erreurs et testez une variante.|Prüfe Fehler und spiele eine Variante durch.|Repasa errores y prueba otra línea.|Reveja os erros e teste uma variante.|Xem lại bảng của anh và thử một dòng khác.|Kağıtlarınızı inceleyin ve başka bir satır deneyin.|Lihat kembali slipmu dan coba baris lain.|進入覆盤檢視錯手，換個落點試走。|Проверьте свои счёты и попробуйте другую строку.|Rivedi i tuoi slip e prova un'altra riga.
sandbox|拖动棋谱，点绿点试走分支，不改原局。|Scrub the line. Play a dot to explore without changing the game.|手順を選び、点で分岐。本譜は変わりません。|시점을 고르고 점을 눌러 다른 수를 시험해요. 원본은 유지돼요.|Parcourez les coups. Jouez une variante sans modifier la partie.|Zug wählen und Varianten testen. Das Original bleibt erhalten.|Recorre la partida y prueba variantes sin cambiarla.|Percorra os lances e teste sem alterar a partida.|Để lại đường. Đánh dấu để khám phá mà không thay đổi trò chơi.|Çizgiyi temizle. Oyunu değiştirmeden keşfetmek için bir nokta oyna.|Bersihkan garisnya. Mainkan titik untuk menjelajahi tanpa mengubah permainan.|拖曳棋譜，點綠點試走分支，不改原局。|Прочистить линию. Играть точку, чтобы исследовать без изменения игры.|Strofina la linea. Gioca un punto per esplorare senza cambiare il gioco.
branch|第 {n} 手后分支 · 点原谱返回|Branch after {n} · Original to return|{n}手目から分岐・本譜で戻る|{n}수 후 분기 · 원본으로 복귀|Variante après {n} · Retour via Original|Variante ab {n} · Zurück mit Original|Variante tras {n} · Vuelve con Original|Variante após {n} · Volte em Original|Chi nhánh sau {n} · Nguyên bản sẽ được trả lại|{n}'den sonraki dal · Orijinal geri dönecek|Branch setelah {n} · Asli untuk dikembalikan|第 {n} 手後分支 · 點原譜返回|Ветвь после {n} года · Оригинал для возвращения|Ramo dopo il {n} · Originale da restituire
scanning|正在读棋…|Reading the board…|読み込み中…|분석 중…|Analyse…|Analyse…|Analizando…|Analisando…|Đọc bảng...|Tahtayı oku...|Membaca papan...|正在讀棋…|Чтение доски…|Leggendo la scheda…
scanInfo|点一手试走。中盘为两手估算，剩 8 空起比较双方最优时的终局子差。|Pick a turn to explore. Two-ply estimates until 8 empties, then exact margins with perfect play.|手を選んで検討。通常は2手の推定、残り8マスからは最善時の石差。|수를 선택해 보세요. 2수 추정, 빈칸 8개부터 최선의 최종 차이입니다.|Choisissez un coup. Estimation sur deux coups, puis écart exact à jeu parfait dès 8 cases libres.|Zug wählen. Schätzung über zwei Züge, ab 8 freien Feldern exakter Abstand bei bestem Spiel.|Elige una jugada. Estimación a dos turnos y margen exacto con juego perfecto desde 8 huecos.|Escolha o lance. Estimativa de dois lances e saldo exato com jogo perfeito a partir de 8 casas vazias.|Chọn một lối đi để khám phá. Hai lớp ước tính cho đến khi 8 rỗng, sau đó là lỗ chính xác với lối chơi hoàn hảo.|Keşfetmek için bir yön seç. İki katlı tahminler 8 boşlukta, sonra kesin marjlar mükemmel oyunla.|Pilih jalan untuk menjelajahi. Perkiraan dua lapisan sampai 8 kosong, kemudian margin tepat dengan permainan sempurna.|點一手試走。中盤為兩手估算，剩 8 空起比較雙方最優時的終局子差。|Выберите поворот, чтобы исследовать. Двухслойные оценки до 8 пустых, затем точные границы с идеальным игрой.|Scegli un giro per esplorare. Stime a due strati fino a 8 vuoti, poi margini esatti con gioco perfetto.
none|暂未发现明显错手。可在棋盘上试走其他路线。|No clear slips found. Try another line on the board.|明らかな疑問手はありません。盤で別の手を試せます。|뚜렷한 실수가 없어요. 다른 수를 시험해 보세요.|Aucune erreur nette. Essayez une variante.|Keine klaren Fehler gefunden. Probiere eine Variante.|No hay errores claros. Prueba otra línea.|Sem erros claros. Tente outra linha.|Không tìm thấy giấy tờ rõ ràng. Thử một dòng khác trên bảng.|Hiçbir şey bulamadık. Tahta üzerinde başka bir satır dene.|Tidak ada slip yang jelas ditemukan. Coba baris lain di papan.|暫未發現明顯錯手。可在棋盤上試走其他路線。|Нет чистых листов. Попробуйте еще одну линию на доске.|Nessun slip chiaro trovato. Prova un'altra linea sulla tavola.
diff|终局子差 {a} 为 {x}，改走 {b} 可达 {y}。|Final margin {a} {x} → {b} {y}.|最終石差 {a} {x} → {b} {y}。|최종 차이 {a} {x} → {b} {y}.|Écart final {a} {x} → {b} {y}.|Endbilanz {a} {x} → {b} {y}.|Margen final {a} {x} → {b} {y}.|Saldo final {a} {x} → {b} {y}.|Lỗ cuối cùng {a} {x} → {b} {y}.|Son marj {a} {x} → {b} {y}.|Margin akhir {a} {x} → {b} {y}.|終局子差 {a} 為 {x}，改走 {b} 可達 {y}。|Окончательная разница {a} {x} → {b} {y}.|Margine finale {a} {x} → {b} {y}.
risk|{a} 让出 {p} 角，{b} 可避开。|{a} offers corner {p}. Try {b}.|{a}は角{p}を許す。{b}なら防げる。|{a}는 {p} 귀를 내줘요. {b}로 막아요.|{a} offre le coin {p}. Essayez {b}.|{a} gibt Ecke {p} frei. Versuche {b}.|{a} cede la esquina {p}. Prueba {b}.|{a} cede o canto {p}. Tente {b}.|{a} cung cấp góc {p}. Thử {b} đi.|{a}, {p}'e doğru konumlanıyor. {b}'yi dene.|{a} menawarkan sudut {p}. Coba {b}.|{a} 讓出 {p} 角，{b} 可避開。|{a} предлагает угол {p}. Попробуйте {b}.|{a} offre angolo {p}. Prova il {b}.
secure|{a} 错过稳固角位 {b}。|{a} misses the secure corner {b}.|{a}より安全な角{b}へ。|{a} 대신 안전한 귀 {b}.|{a} rate le coin sûr {b}.|{a} verpasst die sichere Ecke {b}.|{a} pierde la esquina segura {b}.|{a} perde o canto seguro {b}.|{a} trượt qua góc an toàn {b}.|{a} güvenli köşe {b}'i kaçırdı.|{a} melewatkan sudut aman {b}.|{a} 錯過穩固角位 {b}。|{a} промахнулся по безопасному углу {b}.|{a} manca l'angolo sicuro {b}.
restrict|对手落点 {a} 后有 {x} 处，{b} 后仅 {y} 处。|Rival moves after {a} · {x}, after {b} · {y}.|相手の手 {a}で{x}、{b}で{y}。|상대 수 {a} 뒤 {x}개, {b} 뒤 {y}개.|Réponses après {a} · {x}, après {b} · {y}.|Antworten nach {a} · {x}, nach {b} · {y}.|Respuestas tras {a} · {x}, tras {b} · {y}.|Respostas após {a} · {x}, após {b} · {y}.|Kẻ thù di chuyển sau {a} · {x}, sau {b} · {y}.|Rakip {a}'den sonra hareket ediyor · {x}, {b}'ten sonra · {y}.|Saingannya bergerak setelah {a} · {x}, setelah {b} · {y}.|對手落點 {a} 後有 {x} 處，{b} 後僅 {y} 處。|Ходы соперника после {a} · {x}, после {b} · {y}.|Il rivale muove dopo {a} · {x}, dopo l'{b} · {y}.
alternative|试走 {b}，比较它与 {a} 两手后的局面。|Try {b} and compare with {a} after one reply.|{b}を試して、応手後に{a}と比べよう。|{b}를 두고 상대 응수 후 {a}와 비교해요.|Testez {b} et comparez avec {a} après la réponse.|Vergleiche {b} mit {a} nach der Antwort.|Compara {b} con {a} tras la respuesta.|Compare {b} com {a} após a resposta.|Thử {b} và so sánh với {a} sau một câu trả lời.|{b}'yi dene ve bir cevaptan sonra {a} ile karşılaştır.|Coba {b} dan bandingkan dengan {a} setelah satu jawaban.|試走 {b}，比較它與 {a} 兩手後的局面。|Попробуйте {b} и сравнить с {a} после одного ответа.|Prova {b} e confronta con {a} dopo una risposta.
move|黑方先行。点绿点，用己方两子夹住连续的对方棋子。横、竖、斜方向都能同时翻子。|Black starts. Tap a dot to trap opposing discs between two of yours. All enclosed rows, columns and diagonals flip.|黒が先手。点に置き、自分の石で相手の石を挟みます。縦・横・斜めに挟んだ石をすべて返します。|흑부터 시작합니다. 점에 두어 상대 돌을 가로, 세로, 대각선으로 가두면 사이의 돌이 전부 뒤집혀요.|Les noirs commencent. Touchez un point pour encadrer et retourner les pions adverses dans toutes les directions.|Schwarz beginnt. Tippe auf einen Punkt und schließe gegnerische Reihen waagerecht, senkrecht oder diagonal ein. Alle drehen sich um.|Empiezan las negras. Toca un punto y encierra fichas rivales para voltearlas en horizontal, vertical y diagonal.|As pretas começam. Toque num ponto e cerque peças adversárias para virá-las na horizontal, vertical e diagonal.|Đen bắt đầu. Nhấn vào một chấm để nhốt các đĩa đối diện giữa hai đĩa của bạn. Tất cả các hàng, cột và đường chéo được bao quanh sẽ lật.|Siyah başlar. İkisinin arasında karşıt diskleri tutmak için bir noktaya dokun. Tüm kapalı satır, sütun ve diyagramlar çevrilir.|Hitam mulai. Tekan titik untuk menangkap disk yang berlawanan antara dua dari Anda. Semua baris, kolom dan diagonal tertutup diputar.|黑方先行。點綠點，用己方兩子夾住連續的對方棋子。橫、豎、斜方向都能同時翻子。|Черные начинают. Нажмите точку, чтобы ловушка противоположных дисков между двумя из ваших. Все закрытые строки, столбцы и диагонали переворачиваются.|Il nero inizia. Toccare un punto per intrappolare dischi opposti tra due dei tuoi. Tutte le righe, colonne e diagonali chiuse vengono capovolte.
strategy|角位永远不会被翻。行动力就是能走的格数，留给对手的选择越少，越容易迫使对手停着。|A corner cannot flip. Mobility is the number of legal moves. Limit replies to force a pass.|角は返りません。相手の打てる場所を減らし、パスに追い込みましょう。|귀는 뒤집히지 않아요. 상대가 둘 수 있는 칸을 줄여 패스를 유도하세요.|Un coin ne se retourne jamais. La mobilité mesure les coups possibles. Limitez les réponses pour forcer une passe.|Ecken sind sicher. Mobilität zählt die möglichen Züge. Schränke die Antworten ein, um eine Pause zu erzwingen.|Las esquinas son seguras. La movilidad mide las jugadas disponibles. Limita las respuestas para forzar un pase.|Os cantos são seguros. A mobilidade é o número de lances possíveis. Limite as respostas para forçar um passe.|Một góc không thể lật được. Di chuyển là số lượng các bước hợp pháp. Giảm số câu trả lời để buộc phải thông qua.|Köşeler dönemez. Hareketlilik, yasal hareketlerin sayısıdır. Geçmek için cevapları sınırla.|Posisi tidak bisa berubah. Mobilitas adalah jumlah gerakan legal. Batasi respon untuk memaksa lulus.|角位永遠不會被翻。行動力就是能走的格數，留給對手的選擇越少，越容易迫使對手停著。|Угол не может перевернуться. Мобильность - это количество законных перемещений. Ограничить ответы для принудительного прохождения.|Un angolo non può capovolgere. La mobilità è il numero di mosse legali. Limitare le risposte per forzare un passaggio.
notes|提示中点绿点预览，虚线圈表示将翻子，叉号表示对手可占的角。再点一次落子。剩 8 空起精算双方最优的子差。各模式自动续局，复盘分支仅供试走。|With Hint, tap a dot to preview flips (rings) and exposed corners (×). Tap again to play. From 8 empty squares, margins assume perfect play. Modes resume separately. Review branches are temporary.|ヒント中は点で返る石（輪）と相手に渡す角（×）を確認。再タップで着手。残り8マスからは最善の石差。各モードは自動保存、分岐は一時的です。|힌트에서 점을 눌러 뒤집힐 돌(원)과 상대 귀(×)를 보고 다시 눌러 두세요. 8칸부터 최선의 차이를 계산해요. 모드별 저장, 복기 분기는 임시예요.|Avec Indice, touchez un point pour voir les prises (cercles) et le coin offert (×). Retouchez pour jouer. Calcul exact à 8 cases libres. Chaque mode reprend sa partie. Variantes temporaires.|Mit Tipp einmal tippen für Drehungen (Ringe) und freie Ecken (×), erneut zum Setzen. Ab 8 freien Feldern exakte Bilanz bei bestem Spiel. Modi speichern getrennt. Varianten sind temporär.|Con Pista toca para ver giros (aros) y esquinas cedidas (×). Toca de nuevo para jugar. Margen exacto desde 8 huecos. Cada modo guarda su partida. Variantes temporales.|Com Dica, toque para ver viradas (aros) e cantos cedidos (×). Toque de novo para jogar. Saldo exato com 8 casas livres. Cada modo salva sua partida. Variantes temporárias.|Với Hint, nhấn vào một chấm để xem trước các lật ( vòng) và góc phơi sáng (×). Nhấn lại để chơi. Từ 8 ô trống, giới hạn giả định là hoàn hảo. Các chế độ tiếp tục riêng biệt. Các nhánh xem xét là tạm thời.|Hint ile, flips (halkalar) ve açık köşeleri (×) önizlemek için bir noktaya dokunun. Oynamak için tekrar dokun. 8 boş kareden, marjlar mükemmel oyun varsayılır. Modlar ayrı ayrı devam ediyor. Gözlem dalları geçicidir.|Dengan Hint, tekan titik untuk melihat flips (ring) dan sudut yang terpapar (×). Tekan lagi untuk memainkannya. Dari 8 kotak kosong, margin mengasumsikan permainan sempurna. Modes melanjutkan terpisah. Branch review adalah sementara.|提示中點綠點預覽，虛線圈表示將翻子，叉號表示對手可佔的角。再點一次落子。剩 8 空起精算雙方最優的子差。各模式自動續局，覆盤分支僅供試走。|С подсказкой, нажмите на точку, чтобы просмотреть переворачивания (кольца) и обнаженные углы (×). Нажмите еще раз, чтобы играть. С 8 пустых квадратов, поля предполагают совершенную игру. Режимы возобновляются отдельно. Отделения по обзору являются временными.|Con Hint, tocca un punto per visualizzare in anteprima i capovolgimenti (anelli) e gli angoli esposti (×). Toccare di nuovo per riprodurre. Da 8 caselle vuote, i margini assumono un gioco perfetto. Le modalità riprendono separatamente. I rami di revisione sono temporanei.
list|目录|List|一覧|목록|Liste|Liste|Lista|Lista|List|Liste|Daftar|目錄|Список|Elenco
lessonRules|前 8 题一手达标，后 4 题下到终局。✓ 过关　★ 未用提示或悔棋。|One move for 1–8. Play 9–12 to the end. ✓ solved, ★ without hints or undo.|1〜8は一手、9〜12は終局まで。✓ クリア、★ ヒント・待ったなし。|1~8은 한 수, 9~12는 끝까지. ✓ 성공, ★ 힌트나 무르기 없이 성공.|1–8 en un coup, 9–12 jusqu’à la fin. ✓ réussi, ★ sans indice ni annulation.|1–8 ein Zug, 9–12 bis zum Ende. ✓ gelöst, ★ ohne Tipp oder Zurück.|1–8 en un turno, 9–12 hasta el final. ✓ resuelto, ★ sin pistas ni deshacer.|1–8 em um lance, 9–12 até o fim. ✓ resolvido, ★ sem dicas nem desfazer.|Một bước cho 1-8. Đánh 9–12 đến cuối. ✓ giải quyết, ★ không có gợi ý hoặc hủy bỏ.|1-8 için bir hamle. 9-12'yi sonuna kadar oyna. ✓ çözülmüş, ★ ipucu veya geri alma olmadan.|Satu gerakan untuk 1-8. Mainkan 9–12 sampai akhir. ✓ selesai, ★ tanpa petunjuk atau membatalkan.|前 8 題一手達標，後 4 題下到終局。✓ 過關　★ 未用提示或悔棋。|Один ход за 1-8. Играть 9-12 до конца. ✓ решено, ★ без подсказок или отмены.|Una mossa per 1-8. Gioca 9-12 fino alla fine. ✓ risolto, ★ senza suggerimenti o annullare.
tourRules|四站轮换执色，指定局面开赛。胜或和晋级，记录最佳净胜子。|Alternate colors across four set positions. Win or draw to advance. Best margin shown.|4つの局面で白黒交代。勝ちか引き分けで進出。最高石差を記録。|네 국면에서 색을 번갈아 맡아요. 승리 또는 무승부로 진출. 최고 차이를 기록해요.|Quatre positions, couleurs alternées. Victoire ou nul pour avancer. Meilleur écart affiché.|Vier Stellungen mit Farbwechsel. Sieg oder Remis zum Weiterkommen. Bester Abstand zählt.|Cuatro posiciones alternando color. Avanza al ganar o empatar. Se muestra el mejor margen.|Quatro posições alternando cores. Avance com vitória ou empate. Melhor saldo registrado.|Màu thay đổi qua bốn vị trí. Chiến thắng hoặc hòa để tiến lên. Lỗ tốt nhất được hiển thị.|Dört noktada renk değiştir. Kazan ya da berabere kalın ilerlemek için. En iyi marj gösterildi.|Warna berulang di empat posisi yang ditetapkan. Menang atau seri untuk maju. Margin terbaik yang ditunjukkan.|四站輪換執色，指定局面開賽。勝或和晉級，記錄最佳淨勝子。|Альтернативные цвета через четыре установленные позиции. Победа или ничья, чтобы продвинуться. Указана наилучшая разница.|Colori alternativi attraverso quattro posizioni impostate. Vincere o pareggiare per avanzare. Miglior margine mostrato.
advance|晋级！可进入下一站，也可复盘研究。|Qualified! Advance or review this game.|通過！次の局へ進むか棋譜を見よう。|진출! 다음 판으로 가거나 복기하세요.|Qualifié ! Continuez ou revoyez la partie.|Geschafft! Weiter oder Partie prüfen.|¡Pasaste! Avanza o repasa la partida.|Passou! Avance ou reveja a partida.|Được! Tiếp tục hoặc xem lại trò chơi này.|Karşılaştırma! Bu oyunu ilerlet veya gözden geçir.|Kualifikasi! Percepat atau ulangi permainan ini.|晉級！可進入下一站，也可覆盤研究。|Квалифицированы! Продвинутый или обзор этой игры.|Qualificato! Avanzare o recensire questo gioco.
champion|四站全部完成！在目录重赛，挑战个人最佳子差。|All four stops clear! Replay to improve your margins.|全4局達成！一覧から再戦して石差を伸ばそう。|네 판 모두 성공! 목록에서 최고 기록에 도전하세요.|Circuit terminé ! Rejouez pour améliorer vos écarts.|Tour geschafft! Spiele erneut für bessere Ergebnisse.|¡Gira completa! Repite para mejorar tus márgenes.|Circuito completo! Repita para melhorar seu saldo.|Tất cả bốn trạm đều sạch! Đánh lại để tăng lợi thế.|Dört durakta da güvenli! Marjınızı artırmak için tekrar oynayın.|Semua empat halte aman! Bermain lagi untuk meningkatkan margin Anda.|四站全部完成！在目錄重賽，挑戰個人最佳子差。|Все четыре остановки чисты! Повторите игру, чтобы улучшить свои маржи.|Tutte e quattro le fermate sono libere! Ripeti per migliorare i margini.
bud|初芽|Sprout|芽吹き|새싹|Pousse|Keim|Brote|Broto|Hokusai|Çiçek|Awalnya|初芽|Побег|Germogli
leaf|青叶|Leaf|若葉|잎새|Feuille|Blatt|Hoja|Folha|Lá|Yaprak|Daun|青葉|Лист|Foglia
bloom|花信|Bloom|開花|꽃망울|Fleur|Blüte|Flor|Flor|Bầu nhụy|Çiçekler|Pembuluh darah|花信|Блум|Globo di fiori
crown|金冠|Crown|王冠|왕관|Couronne|Krone|Corona|Coroa|Vương miện nhỏ|Taç|Mahkota kecil|金冠|Корона|Corona
task_bud|执黑对入门。胜或和晋级，先练控制中心。|Black vs Beginner. Hold the center. Win or draw.|黒で入門戦。中央を守り、引き分け以上。|흑으로 입문전. 중앙을 지켜 비기거나 이기세요.|Noirs contre débutant. Tenez le centre. Nul ou victoire.|Schwarz gegen Einstieg. Halte die Mitte. Remis oder Sieg.|Negras contra inicial. Domina el centro. Empata o gana.|Pretas contra iniciante. Segure o centro. Empate ou vença.|Đen vs Bắt đầu. Giữ trung tâm. Chiến thắng hay hòa.|Siyah vs Başlangıç. Merkezi tut. Kazanır ya da berabere kalır.|Hitam vs Pemula. Tahan pusat. Menang atau seri.|執黑對入門。勝或和晉級，先練控制中心。|Чёрные против начинающих. Держите центр. Выиграть или ничья.|Nero contro principiante. Mantieni il centro. Vincere o pareggiare.
task_leaf|执白对快攻。让它贪吃，压缩它的落点。胜或和晋级。|White vs Attacker. Limit replies. Win or draw.|白で速攻戦。相手の手を減らし、引き分け以上。|백으로 속공전. 상대 수를 줄여 비기거나 이기세요.|Blancs contre Attaque. Limitez les réponses. Nul ou victoire.|Weiß gegen Angriff. Begrenze Antworten. Remis oder Sieg.|Blancas contra Ataque. Limita respuestas. Empata o gana.|Brancas contra Ataque. Limite respostas. Empate ou vença.|Trắng vs Tấn công. Giới hạn trả lời. Chiến thắng hay hòa.|Beyaz saldırıya karşı. Cevapları sınırla. Kazanır ya da berabere kalır.|Putih vs Penyerang. Batasi jawaban. Menang atau seri.|執白對快攻。讓它貪吃，壓縮它的落點。勝或和晉級。|Белые против атакующего. Ограничить число ответов. Выиграть или ничья.|Bianco contro Attaccante. Limita le risposte. Vincere o pareggiare.
task_bloom|执黑对进阶。把角位优势延伸到边线。胜或和晋级。|Black vs Advanced. Build from a corner. Win or draw.|黒で上級戦。角から辺へ。引き分け以上。|흑으로 고급전. 귀부터 변까지. 무승부 이상.|Noirs contre avancé. Partez du coin. Nul ou victoire.|Schwarz gegen Fortgeschritten. Baue ab der Ecke auf. Remis oder Sieg.|Negras contra avanzado. Crece desde la esquina. Empata o gana.|Pretas contra avançado. Cresça pelo canto. Empate ou vença.|Đen vs Đại học. Từ góc. Chiến thắng hay hòa.|Siyah vs. Geliştirilmiş. Köşeden inşa et. Kazanır ya da berabere kalır.|Hitam vs Advanced. Bangun dari sudut. Menang atau seri.|執黑對進階。把角位優勢延伸到邊線。勝或和晉級。|Чёрный против Продвинутого. Построить из угла. Выиграть или ничья.|Nero vs Avanzato. Costruire da un angolo. Vincere o pareggiare.
task_crown|执白对棋师。剩 17 空，守住和棋或争胜。|White vs Expert. 17 empties. Win or draw.|白で名人戦。残り17マス。引き分け以上。|백으로 명인전. 빈칸 17개. 무승부 이상.|Blancs contre expert. 17 cases libres. Nul ou victoire.|Weiß gegen Profi. 17 freie Felder. Remis oder Sieg.|Blancas contra experto. 17 huecos. Empata o gana.|Brancas contra mestre. 17 casas. Empate ou vença.|Trắng vs chuyên gia. 17 rỗng. Chiến thắng hay hòa.|Beyaz uzmana karşı. 17 boşluk. Kazanır ya da berabere kalır.|Putih melawan Expert. 17 kosong. Menang atau seri.|執白對棋師。剩 17 空，守住和棋或爭勝。|Белые против Эксперта. 17 пустых. Выиграть или ничья.|Bianco contro Esperto. 17 spazi vuoti. Vincere o pareggiare.
two|双线|Two lines|二方向|두 방향|Deux lignes|Zwei Linien|Dos líneas|Duas linhas|Hai dòng|İki satır|Dua baris|雙線|Две линии|Due linee di uscita
three|三线|Three lines|三方向|세 방향|Trois lignes|Drei Linien|Tres líneas|Três linhas|Ba dòng|Üç çizgi|Tiga baris|三線|Три линии|Tre linee di uscita
corner|抢角|Corner|角取り|귀 잡기|Coin|Ecke|Esquina|Canto|Góc|Köşe|Posisi|搶角|Уголок|Angolo
safe|封角|Guard|角を守る|귀 지키기|Défense|Schutz|Defensa|Defesa|Cảnh sát|Muhafız|Iron Armor|封角|Гарда|Guardia
mobility|行动力|Mobility|手数|기동성|Mobilité|Mobilität|Movilidad|Mobilidade|Di chuyển|Hareketlilik|Mobilitas|行動力|Мобильность|Mobilità
one|独路|Only reply|一本道|외길|Réponse unique|Einzige Antwort|Única respuesta|Resposta única|Chỉ trả lời|Sadece cevap|Hanya jawab|獨路|Только ответ|Solo risposta
four|四向|Four lines|四方向|네 방향|Quatre lignes|Vier Linien|Cuatro líneas|Quatro linhas|Bốn dòng|Dört satır|Empat baris|四向|Четыре линии|Quattro linee di uscita
pass|停着|Pass|パス|패스|Passe|Passen|Pase|Passe|Đi|Geçti|Tidak jelas|停著|Пасс|Passa
finish|四空争胜|Last four|残り4マス|마지막 네 칸|Quatre cases|Letzte vier|Cuatro huecos|Quatro casas|Bốn người cuối cùng|Son dört|Empat terakhir|四空爭勝|Последние четыре|Gli ultimi quattro
hold|保和|Hold the draw|引き分け|무승부|Sauver le nul|Remis retten|Tablas|Empate|Đợi đã|Durun|Tahan draw|保和|Держите ход|Tenere il disegno
sacrifice|弃角|Give up a corner|角を譲る|귀 양보|Sacrifice|Eckopfer|Sacrificio|Sacrifício|Đưa một góc|Bir köşeden vazgeç|Berikan sudut|棄角|Отдать угловой|Rinuncia a un angolo
master|十子之约|Win by ten|10石差|열 돌 차이|Dix pions|Zehn Steine|Diez fichas|Dez peças|Chiến thắng 10 điểm|Onla kazan|Menang dengan sepuluh|十子之約|Выиграть на десять|Vinci di dieci
task_two|一手沿两个方向翻子，找找交点。|Flip in two directions at once.|一手で2方向に返そう。|한 수로 두 방향을 뒤집어요.|Retournez dans deux directions à la fois.|Drehe in zwei Richtungen zugleich.|Voltea en dos direcciones a la vez.|Vire em duas direções de uma vez.|Lật 2 hướng cùng một lúc.|Aynı anda iki yöne dön.|Flip dalam dua arah sekaligus.|一手沿兩個方向翻子，找找交點。|Переворачивайте в двух направлениях одновременно.|Capovolgi in due direzioni contemporaneamente.
task_three|一手翻三个方向，别漏看斜线。|Flip in three directions. Check diagonals.|斜めも見て3方向に返そう。|대각선을 포함해 세 방향을 뒤집어요.|Visez trois directions. Pensez aux diagonales.|Drehe in drei Richtungen. Beachte Diagonalen.|Voltea en tres direcciones. Mira diagonales.|Vire em três direções. Veja as diagonais.|Lật ba vòng. Kiểm tra đường chéo.|Üç yöne dön. Diagonalleri kontrol et.|Terbalik ke tiga arah. Periksa diagonal.|一手翻三個方向，別漏看斜線。|Переворачивайте в трех направлениях. Проверьте диагонали.|Capovolgi in tre direzioni. Controlla le diagonali.
task_corner|拿下一个永远不会被翻的角。|Take a corner that can never flip.|返されない角を取ろう。|뒤집히지 않는 귀를 잡아요.|Prenez un coin impossible à retourner.|Nimm eine sichere Ecke.|Toma una esquina segura.|Tome um canto seguro.|Đi vào góc không thể lật được.|Asla dönemeyecek bir köşeyi seç.|Ambil sudut yang tidak pernah bisa dibalik.|拿下一個永遠不會被翻的角。|Возьмите угол, который никогда не может перевернуться.|Prendi un angolo che non può mai capovolgere.
task_safe|别让对手下一手拿到任何角。|Leave no corner for the next reply.|次に相手が角を取れない手を。|상대가 바로 귀를 잡지 못하게 하세요.|Ne laissez aucun coin au coup suivant.|Gib im nächsten Zug keine Ecke frei.|No cedas esquinas en la respuesta.|Não ceda cantos na próxima resposta.|Không để lại góc nào cho câu trả lời tiếp theo.|Bir sonraki cevap için köşe bırakma.|Jangan tinggalkan sudut untuk jawaban berikutnya.|別讓對手下一手拿到任何角。|Не оставляйте углов для следующего ответа.|Non lasciare angolo per la prossima risposta.
task_mobility|限制对手的行动力，只给两个落点。|Limit your rival to two replies.|相手の打てる場所を2つに絞ろう。|상대가 둘 곳을 두 칸만 남겨요.|Limitez l’adversaire à deux réponses.|Lass genau zwei Antworten zu.|Deja solo dos respuestas.|Deixe só duas respostas.|Giới hạn đối thủ của anh là hai câu trả lời.|Rakiplerinizi iki cevapla sınırlayın.|Batasi lawanmu untuk dua jawaban.|限制對手的行動力，只給兩個落點。|Ограничьте соперника двумя ответами.|Limita il tuo rivale a due risposte.
task_one|让对手只剩一个合法落点。|Leave exactly one legal reply.|相手の手を1つに絞ろう。|상대가 둘 곳을 한 칸만 남겨요.|Ne laissez qu’une réponse.|Lass nur eine Antwort zu.|Deja una única respuesta.|Deixe uma única resposta.|Để lại một câu trả lời hợp pháp.|Tam olarak bir tane hukuki cevap bırak.|Tinggalkan satu jawaban legal.|讓對手只剩一個合法落點。|Оставьте ровно один правовой ответ.|Lasciare esattamente una risposta legale.
task_four|一手同时翻四个方向。|Flip in four directions at once.|一手で4方向に返そう。|한 번에 네 방향을 뒤집어요.|Retournez dans quatre directions.|Drehe in vier Richtungen zugleich.|Voltea en cuatro direcciones.|Vire em quatro direções.|Lật qua bốn hướng cùng một lúc.|Birden dört yöne dön.|Flip dalam empat arah sekaligus.|一手同時翻四個方向。|Перевернуть в четырех направлениях одновременно.|Capovolgi in quattro direzioni contemporaneamente.
task_pass|迫使对手停着，让自己连走。|Force a pass to move twice.|相手をパスさせ連続で打とう。|상대가 패스하게 해서 연속으로 두세요.|Forcez une passe pour rejouer.|Erzwinge einen Pass für einen zweiten Zug.|Fuerza un pase para repetir.|Force um passe para jogar de novo.|Bắt buộc một đường chuyền để di chuyển hai lần.|İki kez hareket etmek için bir pası zorla.|Pasang pass untuk bergerak dua kali.|迫使對手停著，讓自己連走。|Принуждает проход к ходу дважды.|Forza un passaggio per muoversi due volte.
task_finish|执黑下完 4 空，赢下对局。|Play Black to a win. Four empty squares.|黒で残り4マスを勝ち切ろう。|흑으로 마지막 네 칸을 이기세요.|Gagnez avec les noirs. Quatre cases libres.|Gewinne mit Schwarz. Vier freie Felder.|Gana con negras. Cuatro huecos.|Vença de pretas. Quatro casas.|Đánh Đen để thắng. Bốn ô trống.|Siyahları kazanırsın. Dört boş kare.|Mainkan Hitam untuk menang. Empat kotak kosong.|執黑下完 4 空，贏下對局。|Играть черные к победе. Четыре пустых квадрата.|Gioca Nero per una vittoria. Quattro quadrati vuoti.
task_hold|执黑下完 6 空，至少和棋。|Black, six empties. Secure at least a draw.|黒で残り6マス。引き分け以上。|흑, 빈칸 여섯. 무승부 이상.|Noirs, six cases libres. Visez au moins le nul.|Schwarz, sechs freie Felder. Mindestens Remis.|Negras, seis huecos. Al menos tablas.|Pretas, seis casas. Pelo menos empate.|Đen, sáu cái trống. Ít nhất là có được trận hòa.|Siyah, altı boşluk. En azından beraberlik sağla.|Hitam, enam kosong. Amankan setidaknya satu hasil imbang.|執黑下完 6 空，至少和棋。|Черный, шесть пустых. Обеспечить по крайней мере ничью.|Nero, sei vuoti. Assicurati almeno un pareggio.
task_sacrifice|执白下完 7 空取胜。眼前的角值得拿吗？|Win as White in seven empties. Is the corner worth it?|白で残り7マスを勝とう。角を取るべき？|백으로 일곱 칸에서 승리하세요. 귀가 최선일까요?|Gagnez en blanc. Sept cases. Le coin vaut-il le coup ?|Weiß, sieben freie Felder. Gewinne. Lohnt die Ecke?|Gana con blancas. Siete huecos. ¿Conviene la esquina?|Vença de brancas. Sete casas. Vale pegar o canto?|Trắng thắng trong 7 ván trống. Có đáng để đi đâu không?|Beyaz olarak yedi boşlukta kazanırsın. Köşe buna değer mi?|Menang sebagai Putih dalam tujuh kosong. Apakah sudut itu layak?|執白下完 7 空取勝。眼前的角值得拿嗎？|Выиграть белыми в семи пустых местах. Стоит ли угловой?|Vinci come Bianco in sette spazi vuoti. L'angolo vale la pena?
task_master|执黑下到终局，至少净胜 10 子。|Finish as Black with a margin of at least 10.|黒で終局までに10石差以上で勝とう。|흑으로 끝까지 열 돌 차 이상으로 이기세요.|Finissez en noir avec au moins 10 pions d’avance.|Gewinne mit Schwarz mit mindestens 10 Steinen Vorsprung.|Termina con negras con ventaja de al menos 10.|Termine de pretas com vantagem de pelo menos 10.|Kết thúc như Đen với ít nhất 10 điểm.|Siyah olarak en az 10 puan farkla bitirin.|Akhir sebagai Hitam dengan margin setidaknya 10.|執黑下到終局，至少淨勝 10 子。|Финиширует как Чёрный с маржем не менее 10.|Finire come nero con un margine di almeno 10.
why_two|斜向 D5，竖向 E5。|D5 diagonally, E5 vertically.|斜めD5、縦E5。|대각선 D5, 세로 E5.|Diagonale D5, verticale E5.|Diagonal D5, senkrecht E5.|Diagonal D5, vertical E5.|Diagonal D5, vertical E5.|D5 theo chiều chéo, E5 theo chiều dọc.|D5 diagonal, E5 dikey.|D5 diagonal, E5 vertikal.|斜向 D5，豎向 E5。|D5 по диагонали, E5 по вертикали.|D5 diagonalmente, E5 verticalmente.
why_three|还挡住了 H1 角。|H1 is also protected.|H1も守れた。|H1도 지켰어요.|H1 est aussi protégé.|Auch H1 ist geschützt.|También protege H1.|Também protege H1.|H1 cũng được bảo vệ.|H1 de korunmuştur.|H1 juga dilindungi.|還擋住了 H1 角。|H1 также защищается.|Anche H1 è protetto.
why_corner|沿边延伸更稳。|Build along the edge.|辺へ伸ばそう。|변을 따라 넓혀요.|Prolongez sur le bord.|Baue am Rand weiter.|Crece por el borde.|Avance pela borda.|Xây dựng dọc theo rìa.|Kenar boyunca inşa et.|Bangun di sepanjang tepi.|沿邊延伸更穩。|Строить вдоль края.|Costruisci lungo il bordo.
why_safe|其他点都会送出 H1。|All other moves offer H1.|他はすべてH1を許す。|다른 수는 H1을 내줘요.|Tout autre coup offre H1.|Sonst geht H1 auf.|Las demás ceden H1.|As outras cedem H1.|Tất cả các nước đi khác đều có H1.|Diğer tüm hamleler H1'i sunmaktadır.|Semua gerakan lainnya menawarkan H1.|其他點都會送出 H1。|Все остальные ход предлагают H1.|Tutte le altre mosse offrono H1.
why_mobility|另两手都给 7 处。|Both alternatives leave 7.|他はどちらも7手。|다른 두 수는 7개.|Sinon 7 réponses.|Sonst je 7 Antworten.|Las otras dejan 7.|As outras deixam 7.|Cả hai lựa chọn đều để lại 7.|Her iki alternatif de 7'yi bırakır.|Kedua alternatif meninggalkan 7.|另兩手都給 7 處。|Оба варианта оставляют 7.|Entrambe le alternative lasciano 7.
why_one|还保住了 H8。|H8 stays safe too.|H8も守れた。|H8도 지켰어요.|H8 reste protégé.|H8 bleibt sicher.|H8 queda segura.|H8 fica seguro.|H8 cũng an toàn.|H8 de güvenli.|H8 tetap aman juga.|還保住了 H8。|H8 остается безопасным тоже.|H8 rimane sicuro troppo.
why_four|但对手能取 H1。|But H1 is exposed.|ただしH1は危険。|하지만 H1은 위험해요.|Mais H1 est exposé.|Aber H1 ist offen.|Pero H1 queda libre.|Mas H1 fica livre.|Nhưng H1 đã bị lộ.|Ama H1 açık.|Tapi H1 terdeteksi.|但對手能取 H1。|Но H1 открыт.|Ma H1 è esposto.
why_pass|棋盘未满也能停着。|A pass before the board fills.|空きがあってもパス。|빈칸이 있어도 패스.|Passe malgré les cases libres.|Pass trotz freier Felder.|Pase aunque quedan huecos.|Passe mesmo com casas livres.|Một đường bóng trước khi bàn cờ đầy.|Tahta dolmadan bir pas.|Sebuah pass sebelum papan penuh.|棋盤未滿也能停著。|Пропускать до того, как доска заполнится.|Un passaggio prima che il bordo si riempia.
why_finish|A3 可连走，先占 A8 反倒会输 8 子。|A3 forces a pass. A8 first loses by 8.|A3は連打。先にA8だと8石負け。|A3는 연속 수. A8 먼저면 8돌 차 패배.|A3 force une passe. A8 en premier perd de 8.|A3 erzwingt Passen. A8 zuerst verliert mit 8.|A3 fuerza un pase. A8 primero pierde por 8.|A3 força passe. A8 primeiro perde por 8.|A3 buộc phải đi. A8 trước hết thua 8 điểm.|A3 bir pas zorunluluğu getiriyor. A8 önce 8'e kaybeder.|A3 memaksa pass. A8 kalah 8 kali.|A3 可連走，先佔 A8 反倒會輸 8 子。|A3 вынужден дать пас. A8 сначала проигрывает 8.|A3 forza un passaggio. A8 perde per 8.
why_hold|只有 H1 能保和，F8 起手会输 26 子。|Only H1 draws. F8 loses by 26.|引き分けはH1だけ。F8は26石負け。|H1만 무승부. F8은 26돌 차 패배.|Seul H1 sauve le nul. F8 perd de 26.|Nur H1 hält remis. F8 verliert mit 26.|Solo H1 empata. F8 pierde por 26.|Só H1 empata. F8 perde por 26.|Chỉ H1 hòa. F8 thua 26 điểm.|Sadece H1 berabere kaldı. F8 26'ya kaybetti.|Hanya H1 yang kalah. F8 kalah 26.|只有 H1 能保和，F8 起手會輸 26 子。|Только H1 ничьи. F8 проигрывает 26.|Solo H1 pareggia. F8 perde per 26.
why_sacrifice|先走 A6 赢 2 子，急取 H8 却输 8 子。|A6 wins by 2. H8 first loses by 8.|A6は2石勝ち。先にH8だと8石負け。|A6은 2돌 차 승리. H8은 8돌 차 패배.|A6 gagne de 2. H8 perd de 8.|A6 gewinnt mit 2. H8 verliert mit 8.|A6 gana por 2. H8 pierde por 8.|A6 vence por 2. H8 perde por 8.|A6 thắng 2. H8 trước thua 8.|A6 2'ye kazanır. H8 ilk olarak 8'e kaybeder.|A6 menang dengan 2. H8 pertama kalah dengan 8.|先走 A6 贏 2 子，急取 H8 卻輸 8 子。|A6 выигрывает 2. H8 первый проигрывает 8.|A6 vince per 2. H8 perde per 8.
why_master|C8 可赢 10 子，多翻一子的 A2 却会输 20 子。|C8 wins by 10. A2 flips more but loses by 20.|C8は10石勝ち。多く返すA2は20石負け。|C8은 10돌 차 승리. 더 뒤집는 A2는 20돌 차 패배.|C8 gagne de 10. A2 prend plus mais perd de 20.|C8 gewinnt mit 10. A2 dreht mehr, verliert aber mit 20.|C8 gana por 10. A2 gira más pero pierde por 20.|C8 vence por 10. A2 vira mais mas perde por 20.|C8 thắng 10 điểm, A2 thắng nhiều hơn nhưng thua 20 điểm.|C8 10'la kazanır. A2 daha fazla döner ama 20'yle kaybeder.|C8 menang 10. A2 lebih banyak berbalik tapi kalah 20.|C8 可贏 10 子，多翻一子的 A2 卻會輸 20 子。|C8 выигрывает на 10. A2 переворачивает больше, но теряет на 20.|C8 vince per 10. A2 gira di più ma perde per 20.`;
for(const row of rows.split('\n')){
  const [key,...values]=row.split('|');
  languages.forEach((lang,i)=>dict[lang][key]=values[i]);
}
BooplandI18n.register('paper-reversi',dict);
})();
