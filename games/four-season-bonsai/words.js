(() => {
  const locales=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const lines=`title|一树四季|Bonsai Seasons|一樹の四季|나무의 사계|Bonsaï au fil des saisons|Vier Jahreszeiten|Bonsái en cuatro estaciones|Bonsai das estações
help|养护手册|Bonsai guide|お手入れの手引き|가꾸기 안내|Guide du bonsaï|Pflegeanleitung|Guía de cuidados|Guia de cuidados
album|盆景册|Album|盆栽帳|작품집|Album|Album|Álbum|Álbum
season0|春|Spring|春|봄|Printemps|Frühling|Primavera|Primavera
season1|夏|Summer|夏|여름|Été|Sommer|Verano|Verão
season2|秋|Autumn|秋|가을|Automne|Herbst|Otoño|Outono
season3|冬|Winter|冬|겨울|Hiver|Winter|Invierno|Inverno
year|第 {n} 年|Year {n}|{n}年目|{n}년 차|An {n}|Jahr {n}|Año {n}|Ano {n}
species|另栽新苗|New sapling|苗を植える|새 묘목|Nouveau plant|Neuer Setzling|Nuevo árbol|Nova muda
species0|山樱|Cherry|山桜|벚나무|Cerisier|Kirsche|Cerezo|Cerejeira
species1|红枫|Maple|紅葉|단풍나무|Érable|Ahorn|Arce|Bordo
species2|银杏|Ginkgo|銀杏|은행나무|Ginkgo|Ginkgo|Ginkgo|Ginkgo
pot|换盆|Choose a pot|鉢を替える|화분 선택|Choisir un pot|Schale wählen|Elige maceta|Escolha um vaso
pot0|青瓷|Celadon|青磁|청자|Céladon|Seladon|Celadón|Celadon
pot1|赤陶|Terracotta|赤土|적토|Terre cuite|Terrakotta|Terracota|Terracota
pot2|靛青|Indigo|藍色|남색|Indigo|Indigo|Índigo|Índigo
pot3|月白|Ivory|象牙色|상아색|Ivoire|Elfenbein|Marfil|Marfim
save|收藏此刻|Save to album|今の姿を保存|작품 저장|Ajouter à l’album|Ins Album|Guardar en álbum|Salvar no álbum
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
light|光照|Light|日光|빛|Soleil|Licht|Luz|Luz
cut|修剪|Prune|剪定|가지치기|Tailler|Schnitt|Podar|Podar
wire|牵引|Wire|針金|철사|Ligaturer|Draht|Alambre|Arame
undo|撤销|Undo|戻す|취소|Annuler|Zurück|Deshacer|Desfazer
grow|过一季|Grow|次の季節|다음 계절|Avancer|Weiter|Avanzar|Avançar
task|委托|Commissions|依頼|의뢰|Commandes|Aufträge|Encargos|Pedidos
free|自由养护|Free growing|自由に育てる|자유 가꾸기|Création libre|Freies Gestalten|Cultivo libre|Cultivo livre
job0|第一抹秋色|First blush|初紅葉|첫 단풍|Premières couleurs|Erstes Rot|Primer otoño|Primeiro outono
job1|向西的风|Westward wind|西へ吹く風|서쪽으로 부는 바람|Vers l’ouest|Nach Westen|Rumbo al oeste|Rumo ao oeste
job2|留雪三两枝|Winter lace|雪を待つ枝|겨울의 여백|Dentelle d’hiver|Winterspitzen|Encaje invernal|Renda de inverno
job3|一柄春伞|Spring parasol|春の傘|봄의 양산|Ombrelle de printemps|Frühlingsschirm|Sombrilla de primavera|Sombrinha de primavera
job4|临崖探秋|Cliffside|崖の秋|벼랑의 가을|Au bord du vide|An der Klippe|Al borde del risco|À beira do penhasco
job5|双峰映春|Twin peaks|春の双峰|봄의 두 봉우리|Sommets jumeaux|Doppelgipfel|Dos cumbres|Dois picos
goal0|过两季，秋天保留至少 6 个枝梢。|Advance to autumn with at least 6 tips.|秋に枝先を6本以上残す。|가을에 가지 끝을 6개 이상 남겨요.|En automne, gardez au moins 6 pointes.|Im Herbst mindestens 6 Spitzen behalten.|Llega al otoño con al menos 6 puntas.|Chegue ao outono com pelo menos 6 pontas.
goal1|夏天至少 7 梢，其中 5 梢越过左虚线。|In summer, keep 7+ tips, at least 5 beyond the left line.|夏に枝先7本以上、うち5本以上を左の線の外へ。|여름에 끝 7개 이상, 그중 5개 이상은 왼쪽 선 너머로 보내요.|En été, gardez au moins 7 pointes dont 5 au-delà de la ligne de gauche.|Im Sommer ab 7 Spitzen, davon mindestens 5 links der Linie.|En verano, deja al menos 7 puntas, 5 a la izquierda de la línea.|No verão, tenha 7 pontas ou mais, 5 além da linha à esquerda.
goal2|累计修剪两次以上，第二年起任一冬天只留 3 或 4 梢。|Make 2+ cuts. From year 2 on, keep just 3 or 4 tips in winter.|2回以上剪定し、2年目以降の冬に枝先を3～4本残す。|두 번 이상 자르고 2년 차 이후 겨울에 끝을 3~4개만 남겨요.|Taillez au moins 2 fois. Dès le deuxième hiver, gardez 3 ou 4 pointes.|Mindestens 2 Schnitte. Ab dem zweiten Winter nur 3 oder 4 Spitzen behalten.|Haz 2 podas o más. Desde el segundo invierno, deja solo 3 o 4 puntas.|Pode ao menos 2 vezes. A partir do segundo inverno, mantenha só 3 ou 4 pontas.
goal3|春天至少 10 梢，左右两侧各有枝梢越过 120 刻度线。|In spring, keep 10+ tips and reach the 120 mark on both sides.|春に枝先10本以上、左右とも120の線まで伸ばす。|봄에 끝 10개 이상, 양쪽 모두 120 선까지 뻗게 해요.|Au printemps, gardez 10 pointes ou plus et atteignez 120 des deux côtés.|Im Frühling mindestens 10 Spitzen und auf beiden Seiten die 120 erreichen.|En primavera, deja 10 puntas o más y llega a 120 a ambos lados.|Na primavera, mantenha 10 pontas ou mais e alcance 120 nos dois lados.
goal4|秋天至少 6 梢。一梢高过横线，另一梢垂入任一侧下方的浅色区。|In autumn, keep 6+ tips. Reach the high line and dip a tip into a lower shaded area.|秋に枝先6本以上。横線を超え、別の枝を下の色付き部分へ。|가을에 끝 6개 이상. 하나는 위 선 너머, 하나는 아래 색칠한 곳으로 내려요.|En automne, gardez au moins 6 pointes, une au-dessus du trait et une en zone basse colorée.|Im Herbst ab 6 Spitzen. Eine über der Linie, eine unten im farbigen Feld.|En otoño, deja 6 puntas o más. Una sobre la línea y otra en la zona inferior sombreada.|No outono, deixe 6 pontas ou mais. Uma acima da linha e outra na área inferior sombreada.
goal5|春天，两侧虚线外各留至少 3 梢，中间不留枝梢。|In spring, put at least 3 tips beyond each line and none in the middle.|春、左右の線の外に枝先を各3本以上。中央には残さない。|봄에 두 선 바깥으로 각각 3개 이상, 가운데에는 끝이 없도록 해요.|Au printemps, au moins 3 pointes de chaque côté au-delà des lignes et aucune au milieu.|Im Frühling je 3 oder mehr Spitzen außerhalb der Linien, keine in der Mitte.|En primavera, deja 3 puntas o más fuera de cada línea y ninguna en el centro.|Na primavera, tenha 3 pontas ou mais além de cada linha e nenhuma no meio.
tipsCount|枝梢 {n}|{n} tips|枝先 {n}本|끝 {n}개|{n} pointes|{n} Spitzen|{n} puntas|{n} pontas
tips|枝梢 ≥{n} ·|Tips ≥{n} ·|枝先 ≥{n} ·|끝 ≥{n} ·|Pointes ≥{n} ·|Spitzen ≥{n} ·|Puntas ≥{n} ·|Pontas ≥{n} ·
left|左 ≥{n} ·|Left ≥{n} ·|左 ≥{n} ·|왼쪽 ≥{n} ·|Gauche ≥{n} ·|Links ≥{n} ·|Izq. ≥{n} ·|Esq. ≥{n} ·
right|右 ≥{n} ·|Right ≥{n} ·|右 ≥{n} ·|오른쪽 ≥{n} ·|Droite ≥{n} ·|Rechts ≥{n} ·|Der. ≥{n} ·|Dir. ≥{n} ·
cutCount|修剪 ≥{n} ·|Cuts ≥{n} ·|剪定 ≥{n} ·|가위질 ≥{n} ·|Coupes ≥{n} ·|Schnitte ≥{n} ·|Podas ≥{n} ·|Podas ≥{n} ·
age|年份 ≥{n} ·|Year ≥{n} ·|年 ≥{n} ·|연차 ≥{n} ·|An ≥{n} ·|Jahr ≥{n} ·|Año ≥{n} ·|Ano ≥{n} ·
sparse|枝梢 3–4 ·|Tips 3–4 ·|枝先 3–4 ·|끝 3–4 ·|Pointes 3–4 ·|Spitzen 3–4 ·|Puntas 3–4 ·|Pontas 3–4 ·
low|低垂 ≥1 ·|Low ≥1 ·|低枝 ≥1 ·|아래 ≥1 ·|Bas ≥1 ·|Tief ≥1 ·|Abajo ≥1 ·|Baixa ≥1 ·
high|树高 ≥190 ·|Height ≥190 ·|高さ ≥190 ·|키 ≥190 ·|Hauteur ≥190 ·|Höhe ≥190 ·|Altura ≥190 ·|Altura ≥190 ·
span|两翼 ≥120 ·|Each side ≥120 ·|両側 ≥120 ·|양쪽 ≥120 ·|De chaque côté ≥120 ·|Je Seite ≥120 ·|Cada lado ≥120 ·|Cada lado ≥120 ·
gap|中央 =0 ·|Center =0 ·|中央 =0 ·|중앙 =0 ·|Centre =0 ·|Mitte =0 ·|Centro =0 ·|Centro =0 ·
forecast|选光照，看金点长成新枝|Pick the light. Gold dots show new tips.|光を選ぶと金の点に新芽が伸びます|빛을 정해요. 금빛 점은 새순 위치예요.|Choisissez la lumière. L’or indique les futures pousses.|Licht wählen. Gold zeigt neue Spitzen.|Elige la luz. El dorado indica brotes nuevos.|Escolha a luz. Pontos dourados indicam novos brotos.
rest|入冬休眠，正好修剪|Winter rest. Time to prune.|冬は休眠期。剪定の好機です。|겨울엔 쉬어요. 가지를 쳐 보세요.|Repos hivernal. Taillez maintenant.|Winterruhe. Zeit zum Schnitt.|Reposo invernal. Es hora de podar.|Repouso de inverno. Hora de podar.
dense|枝满了，修剪后再萌芽|Prune to make room for shoots.|剪定して新芽の場所を作ろう。|가지치기로 새순 자리를 내요.|Taillez pour laisser pousser.|Platz für Triebe schaffen.|Poda para que brote de nuevo.|Pode para abrir espaço.
dir0|左侧光照|Light from left|左からの光|왼쪽 빛|Lumière à gauche|Licht von links|Luz izquierda|Luz à esquerda
dir1|顶部光照|Overhead light|上からの光|위쪽 빛|Lumière du haut|Licht von oben|Luz superior|Luz de cima
dir2|右侧光照|Light from right|右からの光|오른쪽 빛|Lumière à droite|Licht von rechts|Luz derecha|Luz à direita
chooseCut|点枝上的圆点，预览剪去的部分|Tap a branch dot to preview a cut.|枝の点を押すと切る部分が見えます。|점으로 자를 가지를 확인해요.|Touchez un point pour voir la coupe.|Punkt antippen, Schnitt prüfen.|Toca un punto para ver el corte.|Toque num ponto para ver o corte.
chooseWire|按住圆点左右拖，整枝随之转动|Drag a dot sideways to bend the branch.|点を左右に動かして枝を曲げます。|점을 좌우로 끌어 가지를 굽혀요.|Faites glisser un point de côté pour plier la branche.|Punkt zum Biegen seitlich ziehen.|Arrastra un punto a los lados para doblar la rama.|Arraste o ponto para os lados para curvar o galho.
drag|左右拖动或点箭头微调|Drag sideways or fine-tune.|左右に動かすか矢印で微調整。|좌우로 끌거나 화살표로 조정해요.|Glissez ou ajustez avec les flèches.|Ziehen oder Pfeile nutzen.|Arrastra o ajusta con flechas.|Arraste ou ajuste pelas setas.
ccw|逆时针|Counterclockwise|左回り|반시계 방향|Sens antihoraire|Gegen den Uhrzeigersinn|Antihorario|Anti-horário
cw|顺时针|Clockwise|右回り|시계 방향|Sens horaire|Im Uhrzeigersinn|Horario|Horário
trim|剪去 {n} 段|Cut {n} segments|{n}節切る|{n}마디 자르기|Couper {n} segments|{n} Teile ab|Cortar {n} tramos|Cortar {n} trechos
bud|剪口留芽，下次优先生长|New buds here grow first.|切り口の芽が先に伸びます。|자른 곳에서 새순이 먼저 나요.|Ces bourgeons pousseront en premier.|Knospen am Schnitt wachsen zuerst.|Estos brotes crecerán primero.|Esses brotos vão crescer primeiro.
limit|已到弯曲极限，试试另一侧|Bend limit. Try the other way.|曲げられる限界です。反対側へ。|반대 방향으로 굽혀 보세요.|Limite atteinte. Essayez l’autre sens.|Grenze erreicht. Andere Seite versuchen.|Límite alcanzado. Prueba al otro lado.|Limite atingido. Tente o outro lado.
cancel|取消|Cancel|キャンセル|취소|Annuler|Abbrechen|Cancelar|Cancelar
won|委托达成|Commission complete|依頼達成|의뢰 달성|Commande réussie|Auftrag erfüllt|Encargo cumplido|Pedido concluído
new|另栽一株|Plant anew|植え替える|다시 심기|Planter|Neu pflanzen|Plantar|Plantar
resume|从这里继续养|Continue from here|ここから育てる|여기서 계속|Reprendre ici|Hier fortsetzen|Continuar aquí|Continuar daqui
replace|会替换当前盆景。想留住它，请先收藏。|This replaces your current tree. Save it to the album first to keep it.|今の盆栽が入れ替わります。残すには先に保存してください。|지금 나무를 바꿔요. 보관하려면 먼저 저장하세요.|Ceci remplace votre arbre. Sauvegardez-le d’abord pour le garder.|Der aktuelle Baum wird ersetzt. Speichere ihn vorher im Album.|Sustituirás el árbol actual. Guárdalo primero para conservarlo.|Isso troca a árvore atual. Salve antes para mantê-la.
remove|移出盆景册|Delete from album|帳から削除|작품 삭제|Supprimer|Löschen|Eliminar|Excluir
deleteHint|永久删除这份收藏及其回放？|Permanently delete this copy and its replay?|この作品と再生記録を削除しますか？|이 작품과 기록을 영구 삭제할까요?|Effacer cette copie et son historique ?|Kopie und Zeitraffer endgültig löschen?|¿Eliminar esta copia y su historial?|Excluir esta cópia e seu histórico?
full|盆景册已满，请先移除一份收藏。|Album full. Remove one work first.|満杯です。作品を1つ削除してください。|작품집이 가득 찼어요. 하나를 지워 주세요.|Album plein. Retirez une création.|Album voll. Bitte ein Werk löschen.|Álbum lleno. Elimina una obra.|Álbum cheio. Remova uma obra.
noStore|本地存档不可用，请下载壁纸留念。|Storage unavailable. Download a wallpaper to keep the image.|保存できません。壁紙で残せます。|저장할 수 없어요. 배경 화면으로 내려받으세요.|Stockage indisponible. Téléchargez le fond d’écran.|Speicher nicht verfügbar. Lade das Bild herunter.|Sin almacenamiento. Descarga un fondo.|Sem armazenamento. Baixe um papel de parede.
error|无法导出图片|Image export failed|画像を書き出せません|이미지 저장 실패|Échec de l’export|Export fehlgeschlagen|Error al exportar|Erro na exportação
portrait|手机壁纸|Phone wallpaper|スマホ壁紙|휴대폰 배경|Fond mobile|Handybild|Fondo móvil|Fundo de celular
wide|桌面壁纸|Desktop wallpaper|PC壁紙|PC 배경|Fond d’écran PC|Desktopbild|Fondo de PC|Fundo de PC
replay|成长回放|Time-lapse|成長の記録|성장 기록|Croissance en accéléré|Zeitraffer|Crecimiento|Crescimento
play|播放|Play|再生|재생|Lire|Start|Reproducir|Reproduzir
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausar
helpGrow|点「过一季」推进时间。入冬不长新枝。左上角可换树种。|Grow advances one season. Growth pauses into winter. Tap the tree name to start a new one.|「次の季節」で進みます。冬は成長が止まります。左上で樹種を変更。|다음 계절로 넘겨요. 겨울에는 쉬어요. 왼쪽 위에서 나무를 바꿔요.|Avancez d’une saison. En hiver, l’arbre se repose. Touchez son nom pour en changer.|Weiter geht es um eine Saison. Im Winter ruht der Baum. Oben links wechselst du die Art.|Avanza una estación. En invierno no crece. Toca el nombre para cambiar de árbol.|Avance uma estação. No inverno a árvore descansa. Toque no nome para trocar.
helpLight|箭头选择阳光来向，虚线和金点预告下一季的新枝。|Use arrows to aim the light. Gold dots forecast the next shoots.|矢印で光の方向を選びます。金の点が次の芽です。|화살표로 빛을 조절해요. 금빛 점이 다음 새순이에요.|Choisissez la lumière avec les flèches. Les points dorés annoncent les pousses.|Pfeile lenken das Licht. Goldpunkte zeigen die nächsten Triebe.|Dirige la luz con las flechas. Los puntos dorados anticipan los brotes.|As setas dirigem a luz. Pontos dourados indicam os próximos brotos.
helpCut|点圆点预览，再点剪去整枝。剪口萌芽优先，枝满后修剪可腾出空间。|Tap a dot to preview, then again to cut the whole branch. Cuts get first growth and free space.|点で確認し、再度押して枝を切ります。切り口の芽が優先されます。|점을 눌러 확인 후 다시 눌러 잘라요. 자른 곳부터 새순이 나요.|Touchez un point pour prévisualiser, puis à nouveau pour couper la branche. La coupe bourgeonne en priorité.|Punkt zweimal antippen zum Prüfen und Schneiden. Am Schnitt wachsen zuerst neue Knospen.|Toca un punto para ver el corte y otra vez para cortar la rama. Brotará primero ahí.|Toque no ponto para ver e de novo para cortar. O corte libera espaço e brota primeiro.
helpWire|左右拖圆点牵引整枝，箭头微调。撤销可退回到幼苗。|Drag a dot sideways to bend a branch. Arrows fine-tune. Undo goes back to the sapling.|点を左右に引き、矢印で微調整。苗まで戻せます。|점을 좌우로 끌고 화살표로 조정해요. 묘목까지 되돌릴 수 있어요.|Glissez un point de côté puis ajustez avec les flèches. Annulez jusqu’au jeune plant.|Punkt seitlich ziehen, mit Pfeilen justieren. Zurück geht bis zum Setzling.|Arrastra un punto y ajusta con las flechas. Puedes deshacer hasta el inicio.|Arraste um ponto e ajuste com as setas. Dá para desfazer até a muda.
helpTask|点委托查看条件。枝梢只计末端，数字末尾是当前值。每树种可获六枚印记。|Open a commission to see its goals. Only branch ends count. Current values come last. Earn 6 seals per species.|依頼で目標を確認。枝の先端のみ数え、末尾が現在値。各樹種に印6個。|의뢰에서 목표를 봐요. 끝만 세고 마지막 숫자가 현재값이에요. 나무마다 도장 6개를 모아요.|Touchez la commande. Seules les extrémités comptent. Valeur actuelle en dernier. Six sceaux par espèce.|Auftrag antippen. Nur Zweigenden zählen. Der letzte Wert ist dein Stand. Sechs Siegel je Art.|Abre el encargo. Solo cuentan las puntas. El último número es el valor actual. Seis sellos por especie.|Abra o pedido. Só as pontas contam. O último número é o valor atual. Seis selos por espécie.
helpBook|自动保存在本机。相机收藏作品，盆景册可回放、续养或下载壁纸。|Autosaves locally. The camera adds a copy to the album for replay, further care or wallpapers.|自動で端末に保存。カメラで帳に残すと再生や育成、壁紙の保存ができます。|자동 저장돼요. 카메라로 담아 작품집에서 재생하거나 계속 키우고 배경 화면을 받아요.|Sauvegarde locale. La photo rejoint l’album pour revoir, reprendre ou télécharger l’image.|Lokale Autospeicherung. Per Kamera ins Album zum Ansehen, Weiterpflegen oder Herunterladen.|Se guarda en el dispositivo. La cámara añade una copia al álbum para verla, cuidarla o descargarla.|Salva no dispositivo. A câmera envia uma cópia ao álbum para rever, continuar ou baixar.
helpTree|键盘聚焦树木。上下选枝，左右牵引，回车修剪。|Focus the tree. Up/down select branches, left/right bend, Enter prunes.|木にフォーカスし、上下で枝を選択、左右で曲げ、Enterで剪定。|나무에 초점을 두고 상하로 선택, 좌우로 굽히고 Enter로 잘라요.|Sur l’arbre, haut/bas sélectionne, gauche/droite plie, Entrée coupe.|Baum fokussieren. Hoch/tief wählt, links/rechts biegt, Eingabe schneidet.|Enfoca el árbol. Arriba/abajo elige, izquierda/derecha dobla, Intro corta.|Foque a árvore. Cima/baixo escolhe, esquerda/direita curva, Enter corta.`;
  const messages=Object.fromEntries(locales.map(l=>[l,{}]));
  for(const row of lines.split('\n').filter(Boolean)){
    const [key,...values]=row.split('|');
    if(values.length!==8) throw Error(key);
    locales.forEach((l,i)=>{messages[l][key]=values[i];});
  }
  BooplandI18n.register('bonsai',messages);
})();