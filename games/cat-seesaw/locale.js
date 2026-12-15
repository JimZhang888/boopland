(() => {
  const lang=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const dict=Object.fromEntries(lang.map(k=>[k,{}]));
  const lines=`
title|别让小猫掉下去|Kitten Seesaw|子ねこのシーソー|아기 고양이 시소|Bascule à chatons|Katzenwippe|Balancín de gatitos|Gangorra de gatinhos
album|猫咪图鉴|Cat album|ねこ図鑑|고양이 도감|Album des chats|Katzenalbum|Álbum de gatos|Álbum de gatos
help|怎么玩|How to play|遊び方|게임 방법|Comment jouer|Spielhilfe|Cómo jugar|Como jogar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
resume|继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
retry|再来一次|Retry|もう一度|다시 하기|Réessayer|Nochmal|Reintentar|Tentar de novo
endless|无尽|Endless|エンドレス|무한|Infini|Endlos|Sin fin|Infinito
round|第 {n} 轮|Round {n}|{n} 回目|{n} 라운드|Manche {n}|Runde {n}|Ronda {n}|Rodada {n}
challenge|挑战 {n}|Trial {n}|挑戦 {n}|도전 {n}|Défi {n}|Ziel {n}|Reto {n}|Desafio {n}
select|选择玩法|Choose a game|モード選択|모드 선택|Choisir un mode|Modus wählen|Elige un modo|Escolha o modo
reset|另选模式或关卡将开始新的一局。|Choosing another game starts a new run.|別のモードや面を選ぶと新しいゲームが始まります。|다른 모드나 단계를 선택하면 새로 시작해요.|Changer de mode ou de défi lance une nouvelle partie.|Ein Wechsel startet eine neue Partie.|Al cambiar de modo o reto empieza otra partida.|Ao mudar de modo ou desafio, começa outra partida.
next|接下来|Next|つぎ|다음|À venir|Danach|Luego|Depois
flip|转身|Flip|反転|뒤집기|Tourner|Drehen|Girar|Virar
drop|放下|Drop|おろす|놓기|Poser|Ablegen|Soltar|Soltar
aim|左右移动小猫，按空格放下|Move left or right, press Space to drop|左右に移動、スペースでおろす|좌우로 이동 후 스페이스로 놓기|Déplacez le chat et appuyez sur Espace|Links oder rechts bewegen, mit Leertaste absetzen|Mueve y pulsa Espacio para soltar|Mova e pressione Espaço para soltar
start|左右拖动，松手放下小猫|Drag sideways, release to drop|左右に動かし、離しておろそう|좌우로 끌고 손을 떼세요|Glissez puis relâchez le chaton|Seitlich ziehen und loslassen|Arrastra y suelta el gatito|Arraste e solte o gatinho
danger|小心！会掉下去|Careful! A cat will fall|危ない！落ちちゃうよ|위험해요! 떨어져요|Attention, chute !|Vorsicht, Absturz!|¡Cuidado, se cae!|Cuidado, vai cair!
steady|预计倾角 · 靠近 0°|Aim for a tilt near 0°|予想の傾きは 0° に近く|예상 기울기를 0° 가까이|Visez un angle proche de 0°|Zielwinkel nahe 0°|Intenta acercarte a 0°|Tente chegar perto de 0°
rock|等小猫站稳…|Let them settle…|落ち着くまで待ってね…|균형을 잡는 중…|En équilibre…|Ausbalancieren…|Buscando el equilibrio…|Equilibrando…
lost|小猫滑下去了|Kitten overboard!|落ちちゃった！|고양이가 떨어졌어요|Un chaton est tombé !|Kätzchen gefallen!|¡Se cayó un gatito!|Um gatinho caiu!
tip|把重猫放得离支点近些|Try a heavy cat nearer the pivot.|重いねこは支点の近くへ。|무거운 고양이는 받침대 가까이 놓아요.|Placez les plus lourds près du pivot.|Schwere Katzen näher zur Achse setzen.|Pon a los pesados cerca del eje.|Ponha os pesados perto do eixo.
edge|别把邻座挤出板边|Leave room at the ends.|端の子を押し出さないでね。|끝에 있는 고양이를 밀지 마세요.|Laissez de la place aux bouts.|An den Enden Platz lassen.|Deja sitio en los extremos.|Deixe espaço nas pontas.
win|全都站稳啦！|All safe!|みんな乗れた！|모두 안전해요!|Tout le monde tient !|Alle sicher!|¡Todos a salvo!|Todos a salvo!
advance|下一关|Next trial|次の面|다음 도전|Défi suivant|Nächste Runde|Otro reto|Próximo desafio
best|最高分|Best|ハイスコア|최고 점수|Record|Rekord|Récord|Recorde
score|得分|Score|スコア|점수|Score|Punkte|Puntos|Pontos
goal|安稳放下 {n} 只猫|Settle {n} cats|{n} 匹乗せよう|고양이 {n}마리 놓기|Posez {n} chats|{n} Katzen absetzen|Coloca {n} gatos|Coloque {n} gatos
record|已入册 · {name}|Collected · {name}|図鑑に追加 · {name}|도감 등록 · {name}|Dans l’album · {name}|Im Album · {name}|En el álbum · {name}|No álbum · {name}
balance|平衡连击 ×{n}|Balance streak ×{n}|バランス連続 ×{n}|균형 연속 ×{n}|En équilibre ×{n}|Balance-Serie ×{n}|Equilibrio ×{n}|Equilíbrio ×{n}
late|本页暂存，关闭后无法保留|Storage unavailable. Progress lasts until you close this page.|保存できません。ページを閉じると記録が消えます。|저장할 수 없어 이 페이지에서만 유지됩니다.|Stockage indisponible. Données perdues à la fermeture.|Speichern nicht möglich. Fortschritt nur bis zum Schließen.|Sin almacenamiento. Al cerrar se perderá el progreso.|Sem armazenamento. Ao fechar, o progresso será perdido.
how|拖动瞄准，松手放下。也可点一下落点。转身会让重心圆点换边。|Drag and release, or tap a spot. Flip to shift the balance dot.|ドラッグして離すか、置く所をタップ。反転で重心の点が移るよ。|끌다 놓거나 위치를 탭하세요. 뒤집으면 무게 중심 점이 옮겨져요.|Glissez et relâchez ou touchez un point. Tourner déplace le point d’équilibre.|Ziehen und loslassen oder Ziel antippen. Drehen verschiebt den Schwerpunkt.|Arrastra y suelta o toca un lugar. Gira para cambiar el centro de gravedad.|Arraste e solte ou toque no local. Vire para mudar o centro de gravidade.
physics|猫会挤开邻座。板上箭头提示挤动，角度预估落下后的倾斜。离支点越远，压得越低。太斜会滑！|Cats push others aside along the arrows. The angle predicts tilt. Farther from the pivot means more tilt. Too steep and cats slide!|矢印に沿って隣の子を押すよ。角度は置いた後の予想。支点から遠いほど傾き、傾きすぎると滑るよ！|화살표 쪽으로 옆 친구를 밀어요. 각도는 예상 기울기예요. 받침대에서 멀면 더 기울어 미끄러져요!|Les chats se poussent dans le sens des flèches. L’angle prévu augmente loin du pivot. Trop incliné, ça glisse !|Katzen schieben sich in Pfeilrichtung. Der Winkel zeigt die erwartete Neigung. Weit außen neigt sich die Wippe stärker. Rutschgefahr!|Los gatos empujan en el sentido de las flechas. El ángulo indica la inclinación prevista. Lejos del eje se inclina más y resbalan.|Os gatos empurram na direção das setas. O ângulo prevê a inclinação. Longe do eixo, a tábua inclina mais e eles escorregam!
rules|无尽每只 10 分。靠近板端再加 5 分。连续稳在 3° 内，每次多加 5 分，最多加 15 分。放满换板。|Endless gives 10 per cat and 5 extra near an end. Stay within 3° for a streak bonus of 5, 10, then 15. Fill the board to advance.|1 匹 10 点、端なら追加 5 点。3° 以内の連続で 5、10、最大 15 点を追加。全員乗せて次の板へ。|무한은 한 마리당 10점, 끝 근처는 5점 추가. 연속 3° 이내면 5, 10, 최대 15점 추가. 다 놓으면 다음 판으로 가요.|En mode infini, 10 par chat et 5 de plus au bord. À 3° ou moins, bonus de 5, 10 puis 15. Terminez la série pour avancer.|Endlos gibt 10 pro Katze, am Rand 5 extra. Bis 3° gibt es in Folge 5, 10, dann 15 extra. Alle platziert? Weiter geht’s.|Sin fin da 10 por gato y 5 más junto al borde. Mantén 3° o menos para sumar 5, 10 y luego 15. Coloca todos para avanzar.|No infinito, 10 por gato e mais 5 perto da ponta. Com até 3° seguidos, ganhe 5, 10 e depois 15 a mais. Complete para avançar.
stars|挑战放完得一星，最后 ≤6° 得两星。每次站稳 ≤10° 且最后 ≤2° 得三星。|One star for finishing, two for ending at ≤6°. For three, settle every cat at ≤10° and finish at ≤2°.|全員で星 1、最後が 6° 以内で星 2。毎回 10° 以内で最後が 2° 以内なら星 3。|완료하면 별 하나, 마지막 6° 이하면 둘. 매번 10° 이하이고 마지막 2° 이하면 셋.|Une étoile pour finir, deux à 6° ou moins. Pour trois, restez à 10° ou moins après chaque pose et terminez à 2° ou moins.|Ein Stern fürs Ziel, zwei für höchstens 6° am Ende. Für drei nach jedem Zug höchstens 10° und zum Schluss höchstens 2°.|Una estrella por terminar, dos al acabar con ≤6°. Para tres, mantén ≤10° en cada turno y termina con ≤2°.|Uma estrela por terminar, duas se acabar com ≤6°. Para três, fique em ≤10° a cada jogada e termine com ≤2°.
collect|每放稳一只新猫，就能收进图鉴。|Settle each new cat to add it here.|乗せたねこが図鑑に加わるよ。|안정적으로 놓은 고양이가 등록돼요.|Posez chaque chat sans le faire tomber pour l’ajouter.|Jede sicher abgesetzte Katze kommt ins Album.|Coloca cada gato sin que se caiga para añadirlo.|Coloque cada gato em equilíbrio para registrá-lo.
cats|橘子,小雨,奶糖,花卷,礼帽,可可,肉桂,伯爵,桃酥|Sunny,Misty,Bonbon,Patches,Tux,Cocoa,Cinnamon,Earl,Peach|みかん,しぐれ,ミルク,みけ,タキ,ココア,シナモン,はくしゃく,もも|귤이,이슬,우유,삼색이,턱시도,코코아,계피,백작,복숭아|Soleil,Brume,Bonbon,Calico,Chic,Cacao,Cannelle,Comte,Pêche|Sunny,Nebel,Bonbon,Fleck,Tux,Kakao,Zimt,Graf,Pfirsich|Sol,Niebla,Dulce,Pecas,Frac,Cacao,Canela,Conde,Melocotón|Sol,Névoa,Bala,Pintas,Fraque,Cacau,Canela,Conde,Pêssego
`;
  for(const line of lines.trim().split('\n')){
    const [key,...values]=line.split('|');
    lang.forEach((code,i)=>dict[code][key]=values[i]);
  }
  BooplandI18n.register('seesaw',dict);
})();
