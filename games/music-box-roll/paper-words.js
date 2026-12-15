(() => {
  const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const dict = Object.fromEntries(languages.map(lang=>[lang,{}]));
  const rows = `box|八音盒|Music box|オルゴール|오르골|Musique|Spieluhr|Caja|Caixinha
repair|纸带修复|Repair|帯の修復|띠 수선|Réparer|Reparatur|Reparar|Reparar
design|纸艺台|Paper art|紙あそび|종이 공방|Papier|Papier|Papel|Papel
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausar
resume|继续|Resume|続ける|계속|Reprendre|Weiter|Seguir|Continuar
volatile|仅本次有效|Session only|一時保存のみ|임시 보관|Session seule|Nur temporär|Solo esta sesión|Só nesta sessão
silent|无声纸艺|Silent paper craft|音のない紙工房|무음 종이 공방|Atelier silencieux|Stilles Basteln|Taller silencioso|Oficina silenciosa
ch0|晨雀 · 直线|Sparrow · Lines|すずめと直線|참새와 직선|Moineau · Traits|Spatz · Linien|Gorrión · Líneas|Pardal · Linhas
ch1|雨滴 · 折角|Rain · Corners|雨と角|빗방울과 모서리|Pluie · Angles|Regen · Ecken|Lluvia · Ángulos|Chuva · Cantos
ch2|纸舟 · 铆钉|Boat · Rivets|小舟と留め具|종이배와 핀|Bateau · Rivets|Boot · Nieten|Barco · Remaches|Barco · Rebites
ch3|星夜 · 镜像|Stars · Mirrors|星と鏡|별과 거울|Étoiles · Miroirs|Sterne · Spiegel|Estrellas · Espejos|Estrelas · Espelhos
levels|图册|Cards|図案|도안|Cartes|Karten|Fichas|Cartas
album|收藏|Album|作品集|보관함|Album|Album|Álbum|Álbum
steps|压印 {n} / {m}|Stamps {n} / {m}|スタンプ {n} / {m}|도장 {n} / {m}|Tampons {n} / {m}|Stempel {n} / {m}|Sellos {n} / {m}|Carimbos {n} / {m}
stamp|印章|Stamp|スタンプ|도장|Tampon|Stempel|Sello|Carimbo
left|差 {n} 格|{n} left|残り {n} マス|{n}칸 남음|Écart · {n}|{n} übrig|Faltan {n}|Faltam {n}
hole|孔|Hole|穴|구멍|Trou|Loch|Agujero|Furo
empty|空白|Blank|空白|빈칸|Vide|Leer|Vacío|Vazio
match|吻合|Match|一致|일치|Correct|Richtig|Correcto|Correto
need|打孔|Punch|穴をあける|뚫기|Percer|Lochen|Perforar|Furar
extra|补孔|Patch|ふさぐ|메우기|Boucher|Schließen|Tapar|Tapar
pinned|铆钉固定，换个位置|Rivet in the way|留め具には押せません|핀 위는 불가|Un rivet bloque|Niete im Weg|Hay un remache|Há um rebite
edge|印章超出纸边|Outside the paper|紙からはみ出します|종이 밖이에요|Hors du papier|Außerhalb|Fuera del papel|Fora do papel
cancelled|镜像完全重合，换个位置|Mirrors cancel here|鏡と重なり変化なし|거울과 겹쳐요|Les reflets s’annulent|Spiegelungen heben sich auf|Los reflejos se anulan|Reflexos se anulam
same|图案没有变化|No change|変化なし|변화 없음|Aucun changement|Unverändert|Sin cambios|Sem alterações
undo|撤销|Undo|元に戻す|실행 취소|Annuler|Zurück|Deshacer|Desfazer
redo|重做|Redo|やり直す|다시 실행|Rétablir|Wiederholen|Rehacer|Refazer
retry|重试|Retry|再挑戦|재시도|Réessayer|Neustart|Reintentar|Tentar de novo
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
result|查看成果|Result|結果|결과|Bilan|Ergebnis|Resultado|Resultado
done|修复完成|Restored|修復完了|수선 완료|Réparation réussie|Repariert|¡Reparado!|Restaurado
next|下一张|Next|次へ|다음|Suite|Weiter|Siguiente|Próxima
perfect|不用提示，拿到金星！|A gold star without hints!|ヒントなしで金の星！|힌트 없이 금별 획득!|Une étoile sans indice !|Goldstern ohne Tipp!|¡Estrella sin pistas!|Estrela sem dicas!
custom|挑战此图|Puzzle|この絵で遊ぶ|도전|Défi|Rätsel|Reto|Desafio
again|换一局|Remix|別の配置|새 배치|Nouveau|Neu|Otra|Outro
draw|画笔|Pen|ペン|펜|Crayon|Stift|Lápiz|Lápis
select|框选|Select|範囲選択|영역 선택|Sélection|Auswahl|Selección|Seleção
fill|填满|Fill|埋める|채우기|Remplir|Füllen|Rellenar|Preencher
erase|擦除|Erase|消す|지우기|Effacer|Löschen|Borrar|Apagar
flip|左右翻转|Flip horizontally|左右反転|좌우 반전|Retourner|Spiegeln|Reflejar|Espelhar
invert|反选孔位|Invert|白黒反転|반전|Inverser|Umkehren|Invertir|Inverter
copy|复制|Copy|コピー|복사|Copier|Kopieren|Copiar|Copiar
blank|新纸|New sheet|新しい紙|새 종이|Nouvelle feuille|Neues Blatt|Papel nuevo|Papel novo
save|收藏新版|Save copy|版を保存|사본 저장|Enregistrer|Speichern|Guardar|Salvar
sheet|整张纸|Whole sheet|紙全体|전체 종이|Feuille entière|Ganzes Blatt|Hoja entera|Folha inteira
holes|{n} 个孔|{n} holes|穴 {n} 個|구멍 {n}개|Trous · {n}|Löcher · {n}|Agujeros · {n}|Furos · {n}
name|作品名|Name|作品名|작품명|Nom|Name|Nombre|Nome
rename|改名|Rename|改名|이름 변경|Renommer|Umbenennen|Renombrar|Renomear
delete|删除|Delete|削除|삭제|Supprimer|Löschen|Eliminar|Excluir
load|载入|Load|開く|불러오기|Charger|Laden|Abrir|Abrir
pin|置顶|Pin|固定|고정|Épingler|Anheften|Fijar|Fixar
draft|当前草稿|Draft|下書き|초안|Brouillon|Entwurf|Borrador|Rascunho
compare|对比|Compare|比較|비교|Comparer|Vergleich|Comparar|Comparar
diff|红框标出 {n} 处不同|{n} differences outlined in red|違う {n} マスを赤枠で表示|다른 {n}칸은 빨간 테두리|Écarts en rouge · {n}|Rot markierte Unterschiede · {n}|Diferencias en rojo · {n}|Diferenças em vermelho · {n}
remove|删除「{name}」？|Delete “{name}”?|「{name}」を削除？|‘{name}’ 삭제할까요?|Supprimer « {name} » ?|„{name}“ löschen?|¿Eliminar «{name}»?|Excluir “{name}”?
full|已满，请先删除一个版本。|Album full. Delete a copy first.|満杯です。先に一つ削除してください。|공간이 부족해요. 사본을 삭제하세요.|Album plein. Supprimez une copie.|Album voll. Lösche eine Kopie.|Álbum lleno. Elimina una copia.|Álbum cheio. Exclua uma cópia.
straight|点三个圆环的中间，一次打三个孔。|Tap the middle of three rings to punch all three.|輪が3つ並んだ真ん中を押そう。|고리 세 개의 가운데를 눌러요.|Touchez l’anneau central des trois.|Tippe in die Mitte von drei Ringen.|Toca el centro de los tres aros.|Toque no meio dos três aros.
rule|选印章，点格子落下红心。压两次会还原。|Pick a stamp. Tap to place its red dot. Twice cancels.|赤い点を置くマスをタップ。2回で元通り。|도장을 골라 빨간 점을 놓아요. 두 번 찍으면 원래대로!|Posez le point rouge. Deux passages s’annulent.|Setze den roten Punkt. Zweimal hebt sich auf.|Coloca el punto rojo. Dos pasadas se anulan.|Posicione o ponto vermelho. Duas vezes se anulam.
rule2|在步数内消除所有圆环和叉。按住预览，拖出纸面取消。|Clear rings and crosses within the limit. Hold to preview, slide off to cancel.|回数内に輪と×を消そう。長押しで確認、紙の外で中止。|횟수 안에 고리와 ×를 없애세요. 길게 눌러 확인하고 종이 밖에서 취소하세요.|Effacez ronds et croix en respectant la limite. Maintenez pour voir, sortez pour annuler.|Entferne alle Kreise und Kreuze im Zuglimit. Halten zeigt die Vorschau, hinausziehen bricht ab.|Quita aros y cruces sin superar el límite. Mantén para ver y sal del papel para cancelar.|Remova aros e cruzes dentro do limite. Segure para ver e saia do papel para cancelar.
bolts|绕开铜铆钉，印章不能盖住它。|Keep the stamp off brass rivets.|留め具を避けて押そう。|황동 핀을 피하세요.|Évitez les rivets en laiton.|Meide die Messingnieten.|Evita los remaches.|Evite os rebites.
twin|沿中线同时镜印，重叠处抵消。|The fold mirrors stamps. Overlaps cancel.|中央で鏡写し。重なると消えます。|중심선 양쪽에 찍혀요. 겹치면 취소돼요.|Le pli reflète le motif. Les doubles s’annulent.|Die Falte spiegelt. Überlappungen heben sich auf.|El pliegue refleja. Lo superpuesto se anula.|A dobra espelha. Sobreposições se anulam.
both|镜印重叠抵消，避开铆钉。|Mirror stamps cancel overlaps. Avoid rivets.|鏡と重なると相殺。留め具に注意。|겹치면 취소돼요. 핀을 피하세요.|Reflets doublés annulés. Évitez les rivets.|Doppelte Abdrücke entfallen. Meide Nieten.|Reflejos dobles se anulan. Evita remaches.|Reflexos duplos se anulam. Evite rebites.
award|不用提示完成可得金星。可撤销或重试。|Finish without hints for a star. Undo or retry freely.|ヒントなしで星。やり直しは自由。|힌트 없이 별을 받아요. 취소와 재도전은 자유예요.|Une étoile sans indice. Annulation et nouvel essai libres.|Ohne Tipp gibt es einen Stern. Zurück und Neustart sind frei.|Gana una estrella sin pistas. Puedes deshacer o reintentar.|Ganhe uma estrela sem dicas. Pode desfazer ou recomeçar.
aim|点高亮的红心。此局已使用提示。|Tap the highlighted dot. Hint used.|赤い点をタップ。ヒント使用済み。|빨간 점을 누르세요. 힌트 사용됨.|Touchez le point rouge. Indice utilisé.|Tippe auf den roten Punkt. Tipp genutzt.|Toca el punto rojo. Pista usada.|Toque no ponto vermelho. Dica usada.
back|余下步数不够，请撤销一步再试。|Too few stamps left. Undo a move.|残り回数不足。一手戻そう。|남은 횟수가 부족해요. 한 수 되돌려요.|Plus assez de coups. Annulez un geste.|Zu wenige Züge. Gehe einen Zug zurück.|Faltan pasos. Deshaz un movimiento.|Faltam jogadas. Desfaça uma.
failed|印章用完了，还有圆环或叉。撤销或重试。|Out of stamps. Undo or retry.|回数切れ。戻すか再挑戦。|도장을 다 썼어요. 취소하거나 다시 해요.|Plus de tampons. Annulez ou réessayez.|Keine Züge mehr. Zurück oder Neustart.|Sin sellos. Deshaz o reintenta.|Sem carimbos. Desfaça ou recomece.
drawing|点或拖动打孔，从孔上起笔可擦除。|Tap or drag. Start on a hole to erase.|タップやドラッグで穴を開け、穴からなぞると消せます。|누르거나 드래그해요. 구멍에서 시작하면 지워져요.|Touchez ou glissez. Partez d’un trou pour effacer.|Tippen oder ziehen. Beginne am Loch zum Löschen.|Toca o arrastra. Empieza en un agujero para borrar.|Toque ou arraste. Comece em um furo para apagar.
selecting|拖出选区，或依次点两个对角。|Drag a box or tap opposite corners.|ドラッグまたは対角を順にタップ。|드래그하거나 대각선 두 점을 눌러요.|Glissez ou touchez deux coins opposés.|Ziehe oder tippe zwei gegenüberliegende Ecken an.|Arrastra o toca dos esquinas opuestas.|Arraste ou toque em dois cantos opostos.
other|再点对角确定选区。|Tap the opposite corner.|反対の角をタップ。|맞은편 모서리를 눌러요.|Touchez le coin opposé.|Tippe die gegenüberliegende Ecke an.|Toca la esquina opuesta.|Toque no canto oposto.
batch|选区内可填、擦、反选、镜像或复制。|Fill, erase, invert, flip or copy the selection.|選択範囲を塗る、消す、反転、鏡写し、コピー。|선택 영역 채우기, 지우기, 반전, 대칭, 복사.|Remplir, effacer, inverser, retourner ou copier.|Füllen, löschen, umkehren, spiegeln oder kopieren.|Rellena, borra, invierte, refleja o copia.|Preencha, apague, inverta, espelhe ou copie.
pasting|点目标左上角，连同空白一起粘贴。|Tap top left to paste, including blanks.|貼り先の左上をタップ。空白もコピー。|왼쪽 위를 눌러 빈칸까지 붙여요.|Touchez en haut à gauche pour coller, vides compris.|Tippe zum Einfügen oben links. Leere Felder zählen mit.|Toca arriba a la izquierda. Se pegan también los huecos.|Toque no canto superior esquerdo. Inclui os vazios.
archive|收藏后可对比版本，或把图案变成一局四步谜题。|Save to compare versions or turn a print into a four-move puzzle.|保存すると版の比較や4手のパズルができます。|저장하면 비교하거나 네 수 퍼즐로 만들 수 있어요.|Enregistrez pour comparer ou créer un défi en quatre coups.|Speichere zum Vergleichen oder für ein Rätsel in vier Zügen.|Guarda para comparar o crear un reto de cuatro pasos.|Salve para comparar ou criar um desafio de quatro jogadas.`;
  for (const row of rows.split('\n')) {
    const [key,...values]=row.split('|');
    languages.forEach((lang,i)=>dict[lang][key]=values[i]);
  }
  BooplandI18n.register('paperRoll',dict);
})();
