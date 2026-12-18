(() => {
  // Each row follows the shared language list.
  const messages = Object.fromEntries(BooplandI18n.languages.map(l=>[l.code,{}]));
  const rows = `
title|一勺糖画|Sugar Sketches|ひとさじの飴細工|한 스푼 설탕 그림|Dessins en sucre|Zuckerbilder|Dibujos de azúcar|Arte em açúcar
help|手艺小记|How to play|作り方|만드는 법|Mode d’emploi|Anleitung|Cómo jugar|Como jogar
orders|订单|Orders|注文|주문|Carnet|Aufträge|Pedidos|Pedidos
free|自由画|Studio|自由制作|자유화|Atelier|Atelier|Taller|Ateliê
album|作品册|Album|作品帳|작품집|Album|Album|Álbum|Álbum
stall|糖摊|Stall|お店|가게|Stand|Stand|Puesto|Loja
outline|已描|Traced|なぞった線|완성도|Tracé|Kontur|Trazado|Traçado
undo|撤回|Undo|元に戻す|실행 취소|Annuler|Zurück|Deshacer|Desfazer
redo|重做|Redo|やり直す|다시 실행|Rétablir|Wiederholen|Rehacer|Refazer
clear|清空石板|Clear stone|石板を消す|판 비우기|Effacer|Platte leeren|Borrar|Limpar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
draw|沿虚线浇糖，慢粗快细。|Trace the dots. Move slowly for thicker syrup.|点線をなぞろう。ゆっくり動かすと太くなるよ。|점선을 따라 그려요. 천천히 움직이면 굵어져요.|Suis le pointillé. Plus tu ralentis, plus le trait est épais.|Fahre die Linie nach. Langsam wird sie dicker.|Sigue los puntos. Ve más lento para engrosar la línea.|Siga os pontos. Devagar, o traço fica mais grosso.
pour|随心浇糖，把每一笔连起来。|Draw freely. Join every stroke.|好きな絵を描いて線をつなごう。|자유롭게 그리되 선을 모두 이어요.|Dessine et relie tous tes traits.|Zeichne frei und verbinde alle Linien.|Dibuja y une todos los trazos.|Desenhe e ligue todos os traços.
insert|插竹签|Add stick|串をつける|꼬치 꽂기|Pique|Stiel anlegen|Poner palo|Pôr palito
lift|揭糖画|Lift candy|持ち上げる|들어 올리기|Soulever|Anheben|Levantar|Levantar
place|轻点糖线能换位置，再揭画。|Tap the candy to move the stick, then lift.|飴をタップして串の位置を決めてから持ち上げよう。|선을 눌러 꼬치 위치를 바꾼 뒤 들어 올려요.|Touche le sucre pour déplacer la pique, puis soulève.|Tippe auf den Zucker, um den Stiel zu versetzen. Dann anheben.|Toca el dulce para mover el palo y levántalo.|Toque no doce para mover o palito e levante.
fix|有糖线留在石板上。补一笔接住红圈处。|Some sugar stayed behind. Join the circled pieces.|赤い丸の部分が残ったよ。線でつなごう。|남은 빨간 원 부분을 선으로 이어 주세요.|Du sucre est resté. Relie les parties entourées.|Zucker blieb zurück. Verbinde die markierten Stücke.|Quedó azúcar. Une las partes marcadas.|Sobrou açúcar. Una as partes marcadas.
miss|再沿虚线补一些。|Trace more of the dotted line.|もう少し点線をなぞろう。|점선을 더 따라 그려요.|Suis encore le pointillé.|Zeichne mehr von der Vorlage nach.|Repasa más puntos.|Cubra mais pontos.
mess|糖线太多或偏远了，撤回几笔再试。|Too much syrup off the line or overlapping. Try undoing a stroke.|線がずれたか重なりすぎ。少し戻そう。|선이 겹치거나 벗어났어요. 조금 지워 보세요.|Trop de sucre ou de débordements. Annule quelques traits.|Zu viel Zucker oder zu weit daneben. Nimm Striche zurück.|Sobra azúcar o te saliste. Deshaz algún trazo.|Muito açúcar ou traço fora da linha. Desfaça um pouco.
little|再多画一点吧。|Draw a little more first.|もう少し描こう。|조금 더 그려요.|Dessine encore un peu.|Zeichne noch etwas.|Dibuja un poco más.|Desenhe um pouco mais.
save|已收入作品册|Saved in your album|作品帳に保存したよ|작품집에 저장했어요|Ajout à l’album|Im Album gespeichert|Guardado en tu álbum|Salvo no álbum
sold|糖画出摊啦|Candy sold!|売れたよ！|판매 완료|Bonbon vendu !|Verkauft!|¡Dulce vendido!|Doce vendido!
next|下一单|Next order|次の注文|다음 주문|Suite|Weiter|Siguiente|Próximo
retry|再画一幅|Draw again|もう一枚|다시 그리기|Rejouer|Neu malen|Repetir|De novo
bonus|今日双倍|Daily double|本日2倍|오늘 두 배|Double du jour|Tagesbonus ×2|Doble de hoy|Dobro de hoje
tidy|利落|Neatness|きれいさ|정밀도|Soin|Präzision|Precisión|Precisão
normal|学徒|Apprentice|見習い|견습|Apprenti|Lehrling|Aprendiz|Aprendiz
master|匠人|Master|職人|장인|Maître|Meister|Maestro|Mestre
limit|描到 {a}% · 利落 {b}%|Trace {a}% · Neatness {b}%|輪郭 {a}% · 精度 {b}%|완성 {a}% · 정밀 {b}%|Tracé {a}% · Soin {b}%|Kontur {a}% · Präzision {b}%|Trazo {a}% · Precisión {b}%|Traço {a}% · Precisão {b}%
sales|已售 {n} 幅|{n} sold|販売 {n} 枚|{n}개 판매|Ventes · {n}|Verkauft · {n}|Ventas · {n}|Vendas · {n}
package|彩纸袋 · 每单多赚 3 枚|Gift bags · +3 per sale|お包み · 販売ごとに +3|포장지 · 판매당 +3|Sachets · +3 par vente|Tüten · +3 pro Verkauf|Bolsas · +3 por venta|Sacolas · +3 por venda
steady|稳手勺 · 更容易描准|Steady spoon · extra line assist|安定さじ · 線に吸着|안정 국자 · 선 보정 강화|Cuillère stable · aide au tracé|Ruhiger Löffel · mehr Zeichenhilfe|Cuchara firme · más ayuda|Colher firme · mais ajuda
gold|桂花蜜糖|Honey gold|はちみつ|꿀빛|Miel|Honiggold|Miel|Mel
rose|玫瑰糖|Rose sugar|バラ飴|장미 설탕|Rose|Rosenzucker|Rosa|Rosa
jade|青梅糖|Green plum|青梅飴|청매실 설탕|Prune verte|Grüne Pflaume|Ciruela verde|Ameixa verde
empty|揭起第一幅糖画，存入作品册。|Lift your first candy to start your album.|初めての作品を持ち上げて保存しよう。|첫 작품을 들어 올려 저장해요.|Soulève ta première création pour la conserver.|Hebe dein erstes Werk für das Album an.|Levanta tu primer dulce para guardarlo.|Levante seu primeiro doce para guardá-lo.
kept|保留最近 12 幅，点开欣赏或下载。|Your last 12 pieces. Tap to view or download.|最新12枚。タップで表示・保存。|최근 12개 작품. 눌러서 보거나 저장해요.|Tes 12 dernières œuvres. Touche pour voir ou télécharger.|Deine letzten 12 Werke. Antippen und herunterladen.|Tus 12 últimas obras. Toca para ver o descargar.|Suas últimas 12 obras. Toque para ver ou baixar.
lost|无法存档，本次仍可游玩。|Storage unavailable. You can still play.|保存できません。続けて遊べます。|저장할 수 없지만 계속할 수 있어요.|Sauvegarde indisponible, le jeu continue.|Speichern nicht möglich. Du kannst weiterspielen.|No se puede guardar. Puedes seguir.|Sem acesso à memória. Você pode continuar.
cap|石板满了，撤一笔或揭画吧。|Stone full. Undo or lift.|石板がいっぱい。戻すか持ち上げよう。|판이 찼어요. 취소하거나 들어 올려요.|Pierre pleine. Annule ou soulève.|Platte voll. Zurück oder anheben.|No cabe más. Deshaz o levanta.|Não cabe mais. Desfaça ou levante.
guide|按住拖动，松手糖线会凝固。分几笔画也行，记得把各笔搭在一起。插签后点糖线换位置，按撤回可拔签。|Drag to pour. Release to cool. Use several strokes, but join them all. Tap a line to move the stick. Undo removes it.|ドラッグして飴を流し、離して冷ます。すべての線をつなごう。タップで串を移動し、元に戻すと外せるよ。|드래그하면 설탕이 흐르고 놓으면 굳어요. 모든 선을 이어요. 눌러 꼬치를 옮기거나 취소로 빼세요.|Glisse pour verser et relâche pour figer. Relie tous les traits. Touche pour placer la pique. Annuler l’enlève.|Ziehe zum Gießen, lass zum Abkühlen los. Verbinde die Striche. Tippe zum Versetzen des Stiels. Zurück entfernt ihn.|Arrastra para verter y suelta para enfriar. Une todos los trazos. Toca para mover el palo. Deshacer lo quita.|Arraste para verter e solte para esfriar. Junte os traços. Toque para mover o palito. Desfazer o remove.
rules|少出界、少重描，利落分就高。匠人单容差更小，报酬更高。每日指定图样首次交货双倍。金币可买工具和糖色。|Stay on the line and avoid overlaps. Master orders pay more but need precision. The first daily special pays double. Buy tools and colors with coins.|はみ出しと重ね描きを減らそう。職人は判定が厳しく報酬も多め。日替わりは初回2倍。コインで道具や色を買えるよ。|겹치거나 벗어나지 마세요. 장인 주문은 더 정교해야 하고 보상도 커요. 오늘의 첫 특선은 두 배예요. 코인으로 도구와 색을 사세요.|Évite les écarts et les doublons. Le mode maître paie plus et demande de la précision. Premier spécial du jour payé double. Achète outils et couleurs.|Bleib auf der Linie, vermeide Überlappungen. Meisterwerke brauchen Präzision und bringen mehr ein. Erster Tagesauftrag zählt doppelt. Kaufe Farben und Werkzeug.|Evita salirte y repasar. Maestro exige precisión y paga más. El primer especial del día paga doble. Compra herramientas y colores.|Evite desvios e sobreposições. Mestre exige precisão e paga mais. O primeiro especial diário paga em dobro. Compre ferramentas e cores.
rush|限笔单|Few strokes|筆数指定|획수 제한|Traits limités|Wenig Striche|Pocos trazos|Poucos traços
offer|限笔单 · 最多 {n} 笔，额外得 9 枚。交货后换下一单。|Use at most {n} strokes for 9 extra coins and a new request.|{n}画以内に仕上げると、9枚追加で次の注文へ。|{n}획 이내로 완성하면 9개를 더 받고 다음 주문으로 넘어가요.|En {n} traits maximum, gagne 9 pièces de plus et une nouvelle commande.|Für höchstens {n} Striche gibt es 9 Münzen extra und einen neuen Auftrag.|Usa hasta {n} trazos para ganar 9 monedas extra y otro encargo.|Use até {n} traços para ganhar mais 9 moedas e um novo pedido.
r0|寿桃|Lucky peach|福桃|복숭아|Pêche|Glückspfirsich|Durazno|Pêssego
r1|游鱼|Little fish|小魚|물고기|Poisson|Fisch|Pez|Peixe
r2|郁金香|Tulip|チューリップ|튤립|Tulipe|Tulpe|Tulipán|Tulipa
r3|蝴蝶|Butterfly|蝶々|나비|Papillon|Falter|Mariposa|Borboleta
r4|玉兔|Moon rabbit|月うさぎ|달토끼|Lapin|Mondhase|Conejo|Coelho
r5|纸伞|Parasol|和傘|종이우산|Ombrelle|Schirm|Sombrilla|Sombrinha
r6|春燕|Swallow|ツバメ|제비|Hirondelle|Schwalbe|Golondrina|Andorinha
r7|莲花|Lotus|ハス|연꽃|Lotus|Lotus|Loto|Lótus
r8|小蜗牛|Snail|カタツムリ|달팽이|Escargot|Schnecke|Caracol|Caracol
r9|灯笼|Lantern|灯籠|등불|Lanterne|Laterne|Farol|Lanterna
r10|凤凰|Phoenix|鳳凰|봉황|Phénix|Phönix|Fénix|Fênix
r11|金龙|Dragon|金龍|황금 용|Dragon|Drache|Dragón|Dragão
`;
  for(const row of rows.trim().split('\n')){
    const [key,...values]=row.trim().split('|');
    Object.values(messages).forEach((pack,i)=>pack[key]=values[i]);
  }
  BooplandI18n.register('sugar',messages);
})();