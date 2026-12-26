'use strict';
(() => {
  const locales=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(locales.map(code=>[code,{}]));
  const rows=`title|玩具吊车公司|Toy Crane Co.|おもちゃクレーン社|장난감 크레인 회사|Grues Jouets & Cie|Spielzeugkran & Co.|Grúas de juguete|Guindastes de brinquedo
jobs|选关|Jobs|ステージ選択|단계 선택|Missions|Aufträge|Encargos|Missões
retry|重试|Retry|やり直す|다시 도전|Réessayer|Neu starten|Reintentar|Repetir
help|吊车手册|Crane guide|クレーンの使い方|크레인 안내|Mode d’emploi|Kranhandbuch|Guía de la grúa|Guia do guindaste
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
soundOn|开启音效|Enable sound|効果音をオン|소리 켜기|Activer le son|Ton einschalten|Activar sonido|Ativar som
soundOff|关闭音效|Mute|効果音をオフ|소리 끄기|Couper le son|Stummschalten|Silenciar|Silenciar
cargo|送达|Delivered|配達済み|배달 완료|Livraisons|Geliefert|Entregas|Entregas
misses|剩余机会|Chances left|残りチャンス|남은 기회|Chances restantes|Versuche übrig|Intentos restantes|Chances restantes
speed|时间奖励|Time bonus|タイムボーナス|시간 보너스|Bonus de temps|Zeitbonus|Bono de tiempo|Bônus de tempo
move|移动吊臂|Move boom|アームを動かす|붐 이동|Déplacer la flèche|Ausleger bewegen|Mover el brazo|Mover a lança
up|提升|Raise|上げる|올리기|Monter|Heben|Subir|Subir
down|下降|Lower|下げる|내리기|Descendre|Senken|Bajar|Descer
grab|抓取|Grab|つかむ|잡기|Saisir|Greifen|Agarrar|Pegar
drop|放下|Drop|おろす|놓기|Poser|Absetzen|Soltar|Soltar
busy|作业中|Busy|作業中|작업 중|En cours|Aktiv|En curso|Em ação
tool|切换吊具|Switch tools|工具を替える|도구 바꾸기|Changer d’outil|Werkzeug wechseln|Cambiar herramienta|Trocar ferramenta
magnet|换磁铁|Magnet|磁石へ|자석|Aimant|Magnet|Imán|Ímã
claw|换吊爪|Claw|爪へ|집게|Pince|Greifer|Garra|Garra
aimBox|点货物移到上方，再按抓取|Tap a load to aim, then press Grab.|荷物をタップして「つかむ」を押そう|짐을 눌러 조준한 뒤 잡기를 누르세요|Touchez la charge, puis appuyez sur Saisir.|Last antippen, dann Greifen drücken.|Toca la carga y pulsa Agarrar.|Toque na carga e pressione Pegar.
take|吊点已对准，按抓取|On target! Press Grab.|位置ぴったり！「つかむ」を押そう|조준 완료! 잡기를 누르세요|Bien visé ! Appuyez sur Saisir.|Im Ziel! Jetzt Greifen drücken.|¡En posición! Pulsa Agarrar.|Na posição! Pressione Pegar.
aimPad|点同图案的垫子，再按放下|Tap the matching pad, then press Drop.|同じ印の台をタップして「おろす」を押そう|같은 무늬의 받침을 누르고 놓기를 누르세요|Touchez la même forme puis appuyez sur Poser.|Passende Fläche antippen, dann Absetzen drücken.|Toca la base con el mismo símbolo y pulsa Soltar.|Toque na base com o mesmo símbolo e pressione Soltar.
cart|点轨道上方，等小车驶入绿圈|Aim over the track. Wait for green.|レールを狙って緑の合図を待とう|레일을 조준하고 초록 신호를 기다리세요|Visez les rails et attendez le signal vert.|Gleis anvisieren und auf Grün warten.|Apunta a la vía y espera la señal verde.|Mire no trilho e espere o sinal verde.
timeIt|等绿圈再放，先降钩更容易|Drop on green. Lower first for finer timing.|緑でおろそう。先に下げると楽だよ|초록색이 되면 놓으세요. 미리 내리면 쉬워요|Posez au vert. Descendez un peu pour mieux viser.|Bei Grün absetzen. Vorher senken hilft.|Suelta en verde. Baja un poco para afinar.|Solte no verde. Desça um pouco para facilitar.
stack|点同图案的货堆，瞄准顶面中心|Tap the matching stack. Aim for the center.|同じ印の荷物をタップして中央に重ねよう|같은 무늬의 짐 위 정중앙을 조준하세요|Touchez la pile assortie et visez le centre.|Passenden Stapel antippen und die Mitte treffen.|Toca la pila del mismo símbolo y apunta al centro.|Toque na pilha do mesmo símbolo e mire no centro.
land|绿圈对准了，按放下|Green ring! Press Drop.|緑の輪だ！「おろす」を押そう|초록 원이에요! 놓기를 누르세요|Cercle vert ! Appuyez sur Poser.|Grüner Ring! Jetzt Absetzen drücken.|¡Aro verde! Pulsa Soltar.|Anel verde! Pressione Soltar.
wrong|图案不同，找相同的落点|Wrong symbol. Match the load.|荷物と同じ印の台を探そう|짐과 같은 무늬의 받침을 찾으세요|Cherchez le même symbole.|Suche das gleiche Zeichen.|Busca el mismo símbolo.|Procure o mesmo símbolo.
needMagnet|闪电铁箱要用磁铁，点磁铁切换|Bolt crates need the magnet. Tap Magnet.|稲妻の箱は「磁石へ」をタップ|번개 상자는 자석으로 바꾸세요|Pour les caisses éclair, touchez Aimant.|Blitzkiste? Auf Magnet wechseln.|Toca Imán para las cajas con rayo.|Toque em Ímã para caixas com raio.
needClaw|星星和爱心要用吊爪，点吊爪切换|Stars and hearts need the claw. Tap Claw.|星とハートは「爪へ」をタップ|별과 하트는 집게로 바꾸세요|Étoile ou cœur ? Passez à la pince.|Stern und Herz brauchen den Greifer.|Usa la garra para estrellas y corazones.|Use a garra para estrelas e corações.
wait|等吊绳稳住…|Let the swing settle…|揺れが収まるまで待とう…|흔들림이 멈출 때까지 기다리세요…|Attendez que la charge se stabilise…|Auspendeln lassen…|Espera a que deje de oscilar…|Espere o balanço parar…
lifting|吊起中…|Hoisting…|引き上げ中…|들어 올리는 중…|Levage…|Wird gehoben…|Elevando…|Erguendo…
placing|轻轻放下…|Lowering…|そっとおろし中…|내리는 중…|Descente…|Wird abgesetzt…|Bajando…|Descendo…
miss|偏了一点！货物已保留，再试一次|Missed! Still holding the load. Try again.|惜しい！荷物はそのまま、もう一度|빗나갔어요! 짐을 들고 다시 해 보세요|Raté ! La charge est intacte. Réessayez.|Daneben! Last gehalten. Versuch es erneut.|¡Fallaste! Aún tienes la carga. Vuelve a probar.|Errou! A carga ainda está presa. Tente de novo.
done|送达！|Delivered!|配達完了！|배달 완료!|Livré !|Geliefert!|¡Entregado!|Entregue!
won|订单完成|Job complete|お仕事完了|주문 완료|Mission réussie|Auftrag erfüllt|Encargo completo|Missão cumprida
lost|再来一趟|Try another run|もう一度挑戦|한 번 더 도전|Nouvel essai|Neuer Versuch|Otra oportunidad|Tente outra vez
all|全部订单完成|All jobs complete|全ステージクリア|모든 주문 완료|Toutes les missions réussies|Alle Aufträge erfüllt|Todos los encargos completos|Todas as missões cumpridas
next|下一关|Next job|次へ|다음 단계|Suivante|Weiter|Siguiente|Próxima
play|继续|Continue|続ける|계속|Continuer|Weiter|Continuar|Continuar
again|从头重做这一单？|Restart this job?|このステージをやり直す？|이 주문을 다시 시작할까요?|Recommencer cette mission ?|Den Auftrag neu starten?|¿Reiniciar este encargo?|Recomeçar esta missão?
best|已获得的星星会保留。|You keep your best star rating.|獲得した星は残ります。|이미 받은 별은 유지돼요.|Vos étoiles sont conservées.|Deine Sterne bleiben erhalten.|Conservarás tus estrellas.|Suas estrelas serão mantidas.
missCount|失误次数|Misses|ミス回数|실수 횟수|Erreurs|Fehler|Fallos|Erros
mistake|三次落空。等绿圈亮起再放下。|Three misses. Drop when the ring turns green.|3回外れたよ。緑の輪でおろそう。|세 번 빗나갔어요. 초록 원이 뜨면 놓으세요.|Trois ratés. Posez au cercle vert.|Dreimal daneben. Beim grünen Ring absetzen.|Tres fallos. Suelta con el aro verde.|Três erros. Solte quando o anel ficar verde.
info1|点货物或垫子移动吊臂，也能拖动场地或推摇杆微调。|Tap a load or pad to move. Drag on the board or use the stick to fine-tune.|荷物や台をタップして移動。盤上をドラッグするかスティックで微調整。|짐이나 받침을 눌러 이동하세요. 드래그나 조이스틱으로 조정할 수 있어요.|Touchez une charge ou une cible. Glissez sur le plateau ou utilisez le levier pour ajuster.|Last oder Ziel antippen. Auf dem Brett ziehen oder mit dem Hebel nachjustieren.|Toca la carga o base. Arrastra en el tablero o usa la palanca para ajustar.|Toque na carga ou na base. Arraste no tabuleiro ou use a alavanca para ajustar.
info2|抓放会自动升降。按住上下键可调高度。闪电箱用磁铁，其余用吊爪。|Grab and Drop control height automatically. Hold ↑ or ↓ to adjust. Use the magnet for bolts and the claw for other loads.|高さは自動。↑↓長押しで調整。稲妻の箱は磁石、ほかは爪でつかもう。|높이는 자동으로 변해요. ↑↓를 길게 눌러 조정하세요. 번개는 자석, 나머지는 집게를 써요.|La hauteur est automatique. Maintenez ↑ ou ↓ pour ajuster. Aimant pour les éclairs, pince pour le reste.|Die Höhe passt sich an. ↑ oder ↓ halten zum Verstellen. Magnet für Blitze, Greifer für den Rest.|La altura es automática. Mantén ↑ o ↓ para ajustarla. Imán para rayos y garra para el resto.|A altura é automática. Segure ↑ ou ↓ para ajustar. Ímã para raios e garra para o resto.
info3|图案要一致。小圆点预示小车落货时的位置，等绿圈再放。垫子前有几个圆点就叠几层。|Match symbols. The white dot predicts the cart’s position on landing. Drop on green. Dots in front count stack layers.|同じ印を合わせよう。白い点は着地時の台車の位置。緑でおろして、手前の点の数だけ重ねよう。|같은 무늬를 맞춰요. 흰 점은 착지할 때 수레 위치예요. 초록색일 때 놓고 앞의 점 수만큼 쌓아요.|Associez les formes. Le point blanc prédit la position du wagon à l’arrivée. Posez au vert. Les points devant indiquent les étages.|Gleiche Zeichen stapeln. Weißer Punkt zeigt den Wagen bei Landung. Bei Grün absetzen. Punkte davor zählen die Lagen.|Empareja símbolos. El punto blanco anticipa dónde estará el carro. Suelta en verde. Los puntos de delante indican las capas.|Combine os símbolos. O ponto branco indica onde o carrinho estará na entrega. Solte no verde. Os pontos da frente indicam as camadas.
info4|三次落空需重试。完成订单、零失误、在倒计时内完成各得一星。超时仍可继续。|Three misses end the job. Earn a star each for finishing, no misses and beating the clock. Play on after time runs out.|3回外すとやり直し。クリア、ミスなし、時間内で星が1つずつ。時間切れでも続行可能。|세 번 놓치면 재도전해요. 완료, 무실수, 시간 내 완료로 별을 하나씩 받아요. 시간이 지나도 계속할 수 있어요.|Trois ratés mettent fin à la mission. Une étoile par objectif atteint : finir, sans faute, à temps. Vous pouvez dépasser le temps.|Nach drei Fehlern endet der Versuch. Je ein Stern für Abschluss, Fehlerfreiheit und Zeitbonus. Nach Ablauf geht es weiter.|Tres fallos terminan el intento. Una estrella por terminar, otra sin fallos y otra por hacerlo a tiempo. Puedes seguir sin tiempo.|Três erros encerram a tentativa. Uma estrela por concluir, outra sem erros e outra dentro do tempo. Pode continuar depois do prazo.
keys|方向键移动 · Q / E 升降 · 空格抓放 · M 切换吊具|Arrows to move · Q/E height · Space grab/drop · M tool|矢印で移動 · Q/E 高さ · Space つかむ／おろす · M 工具|방향키 이동 · Q/E 높이 · 스페이스 잡기/놓기 · M 도구|Flèches pour bouger · Q/E hauteur · Espace pour saisir/poser · M outil|Pfeile bewegen · Q/E Höhe · Leertaste greifen/absetzen · M Werkzeug|Flechas para mover · Q/E altura · Espacio para agarrar/soltar · M herramienta|Setas para mover · Q/E altura · Espaço para pegar/soltar · M ferramenta`.split('\n');
  for(const row of rows){
    const [key,...values]=row.split('|');
    locales.forEach((code,i)=>{messages[code][key]=values[i]});
  }
  BooplandI18n.register('crane-co',messages);
})();
