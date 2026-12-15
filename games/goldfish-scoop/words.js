'use strict';
(() => {
const rows = `
title|夜市捞金鱼|Night Market Goldfish|夜市の金魚すくい|야시장 금붕어 뜰채|Poissons de la foire|Goldfischmarkt|Peces de feria|Peixes da feira
practice|练习|Practice|練習|연습|Essai|Üben|Práctica|Treino
challenge|挑战|Challenge|挑戦|도전|Défi|Aufträge|Retos|Desafios
tank|鱼缸|Tank|水槽|어항|Bocal|Aquarium|Pecera|Aquário
book|图鉴|Album|図鑑|도감|Album|Album|Álbum|Álbum
wet|湿度|Wetness|ぬれ|습기|Humidité|Nässe|Humedad|Umidade
help|怎么玩|How to scoop|遊び方|놀이 방법|Comment jouer|So geht’s|Cómo jugar|Como jogar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
retry|重开|Retry|やり直す|다시 하기|Rejouer|Neustart|Reintentar|Repetir
resume|继续|Resume|続ける|계속|Reprendre|Weiter|Seguir|Continuar
next|下一关|Next|次へ|다음|Suite|Weiter|Siguiente|Avançar
pool|鱼池 {n}|Pond {n}|池 {n}|연못 {n}|Bassin {n}|Teich {n}|Estanque {n}|Lago {n}
level|第 {n} 关|No. {n}|第{n}面|{n}단계|Nº {n}|Nr. {n}|N.º {n}|Nº {n}
nets|纸网|Nets|ポイ|뜰채|Épuisettes|Netze|Redes|Redes
guide|按住鱼，跟它游。绿圈满了就松手|Hold on a fish. Follow it, then release on green.|魚を長押しして追い、緑の輪が満ちたら離そう|물고기를 꾹 눌러 따라가다 초록 고리가 차면 놓아요|Maintenez le poisson et suivez-le. Relâchez au vert.|Fisch gedrückt halten, folgen und bei Grün loslassen.|Mantén pulsado el pez, síguelo y suelta al ver el aro verde.|Segure sobre o peixe, acompanhe e solte no verde.
order|跟着箭头下的鱼，绿圈满了松手|Follow the marked fish. Release on a full green ring.|矢印の魚を追い、緑の輪が満ちたら離そう|화살표 아래 물고기를 따라가다 초록 고리가 차면 놓아요|Suivez le poisson marqué. Relâchez au cercle vert complet.|Markiertem Fisch folgen. Bei vollem grünem Ring loslassen.|Sigue al pez marcado. Suelta al llenarse el aro verde.|Siga o peixe marcado. Solte ao completar o aro verde.
aim|把鱼托在网心|Center the fish|魚を真ん中に|물고기를 중앙에 놓아요|Centrez le poisson|Fisch mittig halten|Centra el pez|Centralize o peixe
follow|顺着鱼游，等绿圈蓄满|Follow until the ring fills|魚に合わせて輪を満たそう|따라가며 고리를 채워요|Suivez-le pour remplir le cercle|Folgen, bis der Ring voll ist|Síguelo hasta llenar el aro|Siga até completar o aro
release|稳了，松手！|Steady! Release now!|今だ、離そう！|지금 놓아요!|C’est bon, relâchez !|Jetzt loslassen!|¡Suelta ya!|Solte agora!
slow|慢些，水阻太大|Slow down to reduce drag|水の抵抗が強いよ。ゆっくり|저항이 커요. 천천히!|Ralentissez pour réduire la résistance|Langsamer, zu viel Widerstand|Más despacio, hay resistencia|Devagar, muita resistência
reverse|逆着鱼了，换方向|Turn with the fish|逆だよ。魚と同じ向きへ|물고기와 같은 방향으로 가요|Tournez avec le poisson|Mit dem Fisch wenden|Gira con el pez|Vire junto com o peixe
struggle|鱼在挣扎，先别抬|It’s thrashing. Wait!|暴れてる！まだ上げないで|버둥거려요. 기다려요!|Il se débat. Patientez !|Er zappelt. Warte!|¡Se agita! Espera.|Está se debatendo. Espere!
danger|太湿了！移开空抬，晾一晾|Too wet! Lift away from the fish and dry.|ぬれすぎ！魚から離して上げて乾かそう|너무 젖었어요. 빈 곳에서 들어 말려요|Trop humide ! Relevez à vide et laissez sécher.|Zu nass! Leer anheben und trocknen lassen.|¡Muy mojada! Levántala vacía y deja secar.|Encharcada! Levante a rede vazia e deixe secar.
empty|空网。让鱼留在网心|Empty. Keep the fish centered.|空振り。魚を中央に保とう|빈 뜰채예요. 물고기를 중앙에 유지해요|Raté. Gardez le poisson au centre.|Leer. Fisch in der Mitte halten.|Red vacía. Mantén el pez centrado.|Vazia. Mantenha o peixe no centro.
early|抬早了，等绿圈满|Too soon. Wait for the full ring.|早すぎたよ。輪が満ちるまで待とう|일러요. 고리가 찰 때까지 기다려요|Trop tôt. Attendez le cercle complet.|Zu früh. Warte auf den vollen Ring.|Muy pronto. Espera a llenar el aro.|Cedo demais. Espere o aro encher.
wrong|看箭头，先捞指定的鱼|Wrong fish. Look for the arrow.|矢印の魚を先にすくおう|화살표가 있는 물고기를 먼저 잡아요|D’abord le poisson sous la flèche.|Zuerst den Fisch mit dem Pfeil.|Primero el pez con la flecha.|Primeiro o peixe com a seta.
rush|拖得太快，水阻冲破了网|Torn by drag. Move slower.|速すぎて破れたよ|너무 빨라서 찢어졌어요|Déchirée par la vitesse. Ralentissez.|Zu schnell. Netz gerissen.|Se rompió por ir muy rápido.|Rasgou com a velocidade.
against|逆游阻力大，网破了|Torn. You pulled against the fish.|逆向きに引いて破れたよ|반대로 당겨서 찢어졌어요|Déchirée à contre-sens.|Gegen den Fisch gezogen. Gerissen.|Se rompió al tirar en contra.|Rasgou ao puxar contra o peixe.
kick|鱼尾一甩，网破了|A tail flick tore the net.|尾びれで破れたよ|꼬리질에 찢어졌어요|Déchirée par un coup de queue.|Ein Schwanzschlag riss das Netz.|La cola rompió la red.|A cauda rasgou a rede.
soak|泡太久，纸湿透破了|Soaked through. The paper tore.|ぬれすぎて破れたよ|너무 오래 담가 찢어졌어요|Papier détrempé et déchiré.|Durchweichtes Papier gerissen.|El papel se empapó y se rompió.|O papel encharcou e rasgou.
heavy|湿纸托不住鱼，网破了|Too wet for the weight. Torn!|重さに耐えられず破れたよ|젖은 종이가 무게를 못 견뎠어요|Trop humide pour ce poids. Déchirée !|Zu nass für das Gewicht. Gerissen.|Se rompió por el peso y la humedad.|Molhada demais para o peso. Rasgou!
caught|稳稳捞起了{fish}！|Smooth catch · {fish}|{fish}をすくえた！|{fish} 잡기 성공!|Belle prise · {fish}|Gut gefangen · {fish}|Buena pesca · {fish}|Boa captura · {fish}
won|满载而归|Full haul|大漁！|모두 잡았어요|Belle pêche !|Alle gefangen|¡Pesca completa!|Pesca completa!
lost|纸网用完了|Out of nets|ポイがなくなった|뜰채가 다 떨어졌어요|Plus d’épuisettes|Keine Netze mehr|Sin redes|Sem redes
timeout|时间到了|Time’s up|時間切れ|시간 종료|Temps écoulé|Zeit vorbei|Se acabó el tiempo|Tempo esgotado
best|最佳|Best|ベスト|최고|Record|Rekord|Récord|Recorde
rare|稀有花色|Rare|希少色|희귀|Rare|Selten|Raro|Raro
find|去鱼池 {n}|Try pond {n}|池{n}へ|연못 {n} 가기|Bassin {n}|Zu Teich {n}|Al estanque {n}|Ir ao lago {n}
feed|点水面喂鱼，拖动摆件，再点图标收起|Tap to feed. Drag decor. Tap its icon to remove.|タップで餌やり。飾りはドラッグ、再選択で収納|눌러서 먹이 주기 · 장식 드래그 · 다시 눌러 보관|Touchez pour nourrir. Glissez le décor, retouchez son icône pour le ranger.|Tippen zum Füttern. Deko ziehen, Symbol erneut antippen zum Entfernen.|Toca para dar comida. Arrastra adornos. Toca su icono para quitar.|Toque para alimentar. Arraste os enfeites. Toque no ícone para guardar.
none|先捞条鱼吧。点摆件装饰鱼缸|Catch a fish first. Tap decor to add it.|魚をすくってこよう。飾りを押して置けるよ|먼저 물고기를 잡아요. 장식을 눌러 배치해요|Attrapez un poisson. Touchez un décor pour l’ajouter.|Fange einen Fisch. Tippe auf Deko zum Platzieren.|Pesca un pez. Toca un adorno para colocarlo.|Pegue um peixe. Toque no enfeite para colocar.
back|返回鱼池|To pond|池に戻る|연못으로|Au bassin|Zum Teich|Al estanque|Ao lago
reset|重新开始本局？|Restart this round?|やり直す？|다시 시작할까요?|Recommencer ?|Neu starten?|¿Reiniciar?|Recomeçar?
keep|图鉴和鱼缸会保留|Your album and tank are safe.|図鑑と水槽は残ります|도감과 어항은 유지돼요|Album et aquarium conservés.|Album und Aquarium bleiben erhalten.|Se conservan tu álbum y tu pecera.|Seu álbum e aquário serão mantidos.
choose|选一池重新开始|Choose a pond to start fresh|池を選んで新しく遊ぶ|새로 시작할 연못 선택|Choisissez un bassin pour recommencer|Teich für neue Runde wählen|Elige estanque para empezar de nuevo|Escolha um lago para reiniciar
rule|按箭头顺序捞。首次下网开始计时|Follow the arrows. First dip starts the clock.|矢印の順に。最初に水に入れると開始|화살표 순서대로. 첫 입수부터 시간 측정|Suivez les flèches. Chrono dès la première immersion.|Pfeilen folgen. Zeit läuft ab dem ersten Eintauchen.|Sigue las flechas. El tiempo corre al meter la red.|Siga as setas. O tempo começa ao mergulhar a rede.
dry|入水变湿，出水晾干。斜纹是磨损，换网才消失。湿度到 100% 会破网。|Paper dries in air. Stripes show lasting wear. At 100% wetness it tears.|水から出すと乾く。斜線は残る傷み。ぬれが100%で破れるよ。|물 밖에서 말려요. 빗금은 남는 마모예요. 100% 젖으면 찢어져요.|Le papier sèche à l’air. Les rayures indiquent l’usure durable. À 100 %, il se déchire.|Papier trocknet an der Luft. Streifen zeigen bleibenden Verschleiß. Bei 100 % reißt es.|Seca al aire. Las rayas indican desgaste permanente. Al 100 % se rompe.|Seca ao ar. As listras indicam desgaste permanente. Com 100% rasga.
risk|黄线预警，红线挣扎。猛拖或挣扎时抬网会破。普通鱼抬网加 10%，稀有加 16%。|Yellow warns, red means thrashing. Lifting then or too fast tears paper. Lift adds 10%, rare fish 16%.|黄色は予告、赤は暴れる合図。急に引くか赤で上げると破れるよ。上げると+10%、希少色は+16%。|노랑은 경고, 빨강은 몸부림. 이때나 빠르게 들면 찢어져요. 들면 +10%, 희귀는 +16%.|Jaune puis rouge, il se débat. Lever au rouge ou trop vite déchire le papier. Prise +10 %, rare +16 %.|Gelb warnt, Rot heißt Zappeln. Bei Rot oder zu schnell heben reißt das Netz. Fang +10 %, selten +16 %.|Amarillo avisa, rojo se agita. Levantar en rojo o muy rápido rompe la red. Captura +10 %, raro +16 %.|Amarelo avisa, vermelho se debate. Levantar no vermelho ou rápido rasga. Captura +10%, raro +16%.
stars|挑战中每破一张网少一星，至少一星。第 4、7 关起水流增强。|Lose one star per tear, minimum one on a win. Stronger currents at 4 and 7.|破れるたびに星が1つ減り、成功で最低1つ。4と7から流れが強まるよ。|찢어질 때마다 별 하나 감소. 성공 시 최소 하나. 4, 7단계부터 물살이 세져요.|Une étoile perdue par déchirure, au moins une en cas de succès. Courant accru aux défis 4 et 7.|Pro Riss ein Stern weniger, bei Sieg mindestens einer. Stärkere Strömung ab 4 und 7.|Pierdes una estrella por rotura, mínimo una al ganar. Más corriente desde 4 y 7.|Perde uma estrela por rasgo, mínimo uma ao vencer. Corrente mais forte a partir de 4 e 7.
volatile|存储不可用，仅本页有效|Storage unavailable. This page only.|保存できません。このページのみ有効|저장 불가. 이 페이지에서만 유지|Stockage indisponible. Page actuelle uniquement.|Kein Speicher. Nur auf dieser Seite.|Sin almacenamiento. Solo esta página.|Sem armazenamento. Só nesta página.
fish|红扇,丹顶,墨龙睛,金珍珠,锦花,蓝纱,红白琉金,樱兰寿,星夜,初雪,虎纹,紫蝶|Fantail,Redcap,Black Moor,Pearlscale,Calico,Blue Veil,Ryukin,Sakura,Starry Night,Snowdrop,Tiger,Violet|赤扇,丹頂,黒出目金,パール,三色,青絹,紅白琉金,桜らんちゅう,星夜,初雪,虎縞,紫蝶|붉은 부채,단정,흑망원,진주린,삼색,푸른 비단,유금,벚꽃,별밤,첫눈,호랑이,보라 나비|Éventail,Oranda,Maure,Perle,Calico,Voile bleu,Ryukin,Sakura,Ciel étoilé,Neige,Tigre,Violette|Fächer,Rotkäppchen,Teleskop,Perle,Kattun,Blauschleier,Ryukin,Sakura,Sternnacht,Schnee,Tiger,Veilchen|Abanico,Oranda,Moro,Perla,Calicó,Velo azul,Ryukin,Sakura,Noche,Nieve,Tigre,Violeta|Leque,Oranda,Mouro,Pérola,Calico,Véu azul,Ryukin,Sakura,Noite,Neve,Tigre,Violeta
items|水草,珍珠贝,茶壶,红桥,珊瑚,小屋|Waterweed,Pearl shell,Teapot,Bridge,Coral,Cottage|水草,真珠貝,ティーポット,赤い橋,サンゴ,小屋|수초,진주 조개,찻주전자,다리,산호,오두막|Algue,Coquillage,Théière,Pont,Corail,Maison|Wassergras,Muschel,Teekanne,Brücke,Koralle,Hütte|Alga,Concha,Tetera,Puente,Coral,Casa|Alga,Concha,Bule,Ponte,Coral,Casa
`.trim().split('\n').map(row=>row.trim().split('|'));
const messages={};
BooplandI18n.languages.forEach(({code},i)=>{
  messages[code]=Object.fromEntries(rows.map(row=>[row[0],row[i+1]]));
});
BooplandI18n.register('goldfish',messages);
})();
