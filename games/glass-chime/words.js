(() => {
 const keys='title|album|close|mix|soundOn|soundOff|blow|paint|tie|listen|inflate|stamp|thread|touch|start|next|finish|another|breeze|undo|back|empty|review|glass|tag|ephemeral|koi|sakura|sprig|whale|bun|moon|snow|hills'.split('|');
 const messages={
 'zh-CN':'玻璃风铃铺|风铃架|关闭|试个新搭配|开启音效|关闭音效|吹玻璃|绘花纹|系纸签|听风铃|挑个颜色，按住吹气。松手定大小，越小声音越清亮。|点出图案，拖得越远图案越大。最多绘 12 枚。|选一张纸签，往下拉，系好绳结。|拖动纸签，松手听一声清响。|吹一口气|下一步|系好纸签|再做一只|吹阵风|撤销一笔|上一步|系好第一只风铃，就能挂在这里。|轻点一只风铃，再次把玩。保留最近 24 只。|玻璃色 {n}|纸签 {n}|仅本次保留|金鱼|樱花|嫩叶|鲸鱼|小兔|弯月|雪花|山间',
 en:'Glass Chimes|Chime rack|Close|Try a new mix|Turn sound on|Mute|Blow|Paint|Tie|Listen|Pick a tint. Hold to blow, release to stop. Small bells ring higher.|Tap to stamp. Drag for a larger print. Up to 12.|Pick a tag. Pull down to tie the knot.|Drag the tag and let go to hear your chime.|Blow a bubble|Next|Tie tag|Make another|Gust of wind|Undo stamp|Back a step|Tie a tag to hang your first chime.|Tap to play one of your latest 24 chimes.|Tint {n}|Tag {n}|This session only|Goldfish|Blossoms|Leaves|Whale|Rabbit|Moon|Snowflake|Hills',
 ja:'ガラスの風鈴屋|風鈴掛け|閉じる|おまかせ|音を出す|音を消す|吹く|絵付け|結ぶ|聴く|色を選び、長押しして膨らませよう。小さいほど高い音に。|タップで絵付け。長く引くと大きくなるよ。12個まで。|短冊を選び、下に引いて結ぼう。|短冊を引いて放し、音を聴こう。|息を吹く|次へ|短冊を結ぶ|もう一つ|風を送る|ひとつ戻す|前の手順|短冊を結ぶとここに飾れます。|最近の24個から選んで鳴らそう。|ガラスの色 {n}|短冊 {n}|今回のみ保存|金魚|桜|若葉|クジラ|ウサギ|月|雪|山',
 ko:'유리 풍경 공방|풍경 걸이|닫기|새 조합|소리 켜기|소리 끄기|불기|그리기|매달기|듣기|색을 골라 꾹 눌러 불어요. 작을수록 높은 소리가 나요.|톡 찍거나 길게 끌어 크게 그려요. 최대 12개까지.|종이를 골라 아래로 당겨 묶어요.|종이를 당겼다 놓고 소리를 들어요.|한 번 불기|다음|종이 묶기|하나 더|바람 불기|한 번 지우기|이전 단계|종이를 묶으면 여기에 풍경이 걸려요.|최근 풍경 24개 중 하나를 눌러 보세요.|유리 색 {n}|종이 {n}|이번 플레이만 저장|금붕어|벚꽃|잎사귀|고래|토끼|달|눈꽃|산',
 fr:'Carillons de verre|Mes carillons|Fermer|Nouvelle idée|Activer le son|Couper le son|Souffler|Décorer|Nouer|Écouter|Choisis la couleur et maintiens le doigt pour souffler. Une petite cloche sonne plus aigu.|Touche pour peindre. Glisse pour agrandir. 12 motifs maximum.|Choisis un ruban et tire vers le bas pour le nouer.|Tire sur le ruban et relâche pour écouter.|Souffler|Suite|Fixer le ruban|En refaire un|Coup de vent|Annuler le motif|Étape précédente|Attache un ruban pour accrocher ton premier carillon.|Touche un de tes 24 derniers carillons pour le faire sonner.|Teinte {n}|Ruban {n}|Session en cours|Poisson rouge|Fleurs|Feuilles|Baleine|Lapin|Lune|Flocon|Collines',
 de:'Glaswindspiel|Windspiele|Schließen|Neue Mischung|Ton an|Ton aus|Blasen|Malen|Binden|Hören|Farbe wählen und zum Blasen gedrückt halten. Kleine Glocken klingen höher.|Zum Stempeln tippen, zum Vergrößern ziehen. Bis zu 12 Motive.|Wähle ein Band und zieh es zum Binden nach unten.|Zieh am Band und lass los, um den Klang zu hören.|Glas blasen|Weiter|Band anbinden|Noch eins|Windstoß|Motiv entfernen|Zurück|Binde ein Band an, um dein Windspiel aufzuhängen.|Tippe auf eines deiner letzten 24 Windspiele.|Farbe {n}|Band {n}|Nur diese Sitzung|Goldfisch|Blüten|Blätter|Wal|Hase|Mond|Schneeflocke|Berge',
 es:'Campanas de cristal|Mis campanas|Cerrar|Nueva mezcla|Activar sonido|Silenciar|Soplar|Pintar|Atar|Escuchar|Elige el color y mantén pulsado para soplar. Las campanas pequeñas suenan más agudas.|Toca para pintar o arrastra para ampliar. Hasta 12 dibujos.|Elige una tira de papel y tira hacia abajo para atarla.|Tira del papel y suéltalo para oír la campana.|Soplar|Siguiente|Atar la tira|Crear otra|Ráfaga|Deshacer dibujo|Volver|Ata una tira para colgar tu primera campana.|Toca una de tus últimas 24 campanas para escucharla.|Color {n}|Tira {n}|Solo esta sesión|Pez dorado|Flores|Hojas|Ballena|Conejo|Luna|Copo de nieve|Montañas',
 'pt-BR':'Sinos de vidro|Meus sinos|Fechar|Nova combinação|Ativar som|Desativar som|Soprar|Pintar|Amarrar|Ouvir|Escolha a cor e segure para soprar. Sinos pequenos têm som mais agudo.|Toque para pintar e arraste para ampliar. Até 12 desenhos.|Escolha uma tira e puxe para baixo para amarrar.|Puxe a tira e solte para ouvir o sino.|Soprar|Avançar|Amarrar tira|Criar outro|Rajada|Desfazer desenho|Voltar|Amarre uma tira para pendurar o primeiro sino.|Toque em um dos seus 24 últimos sinos para ouvir.|Cor {n}|Tira {n}|Só nesta sessão|Peixinho|Flores|Folhas|Baleia|Coelho|Lua|Floco de neve|Montanhas'
 };
 keys.push('pen','doodle','photo','full','ink','pattern');
 const craft={
  'zh-CN':'自由画笔|选一种颜色，在玻璃上随手画。点铅笔切回印花。|保存风铃图片|画满了，撤销一笔或去系纸签。|墨色 {n}|切回印花',
  en:'Freehand brush|Pick an ink and draw. Tap the pencil to use stamps again.|Save chime picture|Full. Undo a mark or add your tag.|Ink {n}|Use stamps',
  ja:'自由に描く|色を選んで自由に描こう。鉛筆を押すとスタンプに戻るよ。|画像を保存|いっぱいです。ひとつ戻すか、短冊を結んでね。|インク {n}|スタンプに戻る',
  ko:'자유 그리기|색을 고르고 그려 보세요. 연필을 누르면 도장으로 돌아가요.|사진 저장|가득 찼어요. 한 획 지우거나 종이를 묶어요.|잉크 {n}|도장으로 전환',
  fr:'Dessin libre|Choisis une encre et dessine. Le crayon réactive les tampons.|Enregistrer une image|Plus de place. Annule un trait ou noue le ruban.|Encre {n}|Tampons',
  de:'Freihand zeichnen|Farbe wählen und malen. Mit dem Stift geht es zurück zu den Stempeln.|Bild speichern|Voll. Einen Strich entfernen oder Band binden.|Tinte {n}|Stempeln',
  es:'Dibujo libre|Elige un color y dibuja. Toca el lápiz para volver a los sellos.|Guardar imagen|Sin espacio. Deshaz un trazo o ata la tira.|Tinta {n}|Usar sellos',
  'pt-BR':'Desenho livre|Escolha uma cor e desenhe. Toque no lápis para voltar aos carimbos.|Salvar imagem|Sem espaço. Desfaça um traço ou amarre a tira.|Tinta {n}|Usar carimbos'
 };
 for(const [lang,text] of Object.entries(messages)){
  const values=(text+'|'+craft[lang]).split('|');
  messages[lang]=Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
 }
 window.BooplandI18n.register('glass-chime',messages);
})();
