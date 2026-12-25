(() => {
  'use strict';
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const rows={
    title:['水豚弹上天','Capy Launch','カピバラジャンプ','카피바라 점프','Capy en vol','Capy hebt ab','Capibara al vuelo','Voa, capivara!'],
    p:['小鸡','Chick','ひよこ','병아리','Poussin','Küken','Pollito','Pintinho'],
    r:['小兔','Bunny','うさぎ','토끼','Lapin','Hase','Conejo','Coelho'],
    f:['狐狸','Fox','きつね','여우','Renard','Fuchs','Zorro','Raposa'],
    c:['水豚','Capy','カピバラ','카피바라','Capy','Capy','Capibara','Capivara'],
    b:['大熊','Bear','くま','곰','Ours','Bär','Oso','Urso'],
    restart:['重新开始','Restart','やり直す','다시 시작','Recommencer','Neustart','Reiniciar','Recomeçar'],
    pause:['暂停','Pause','一時停止','일시 정지','Pause','Pause','Pausa','Pausa'],
    resume:['继续','Resume','つづける','계속','Reprendre','Weiter','Continuar','Continuar'],
    close:['关闭','Close','閉じる','닫기','Fermer','Schließen','Cerrar','Fechar'],
    help:['怎么玩','How to play','遊び方','게임 방법','Comment jouer','Spielanleitung','Cómo jugar','Como jogar'],
    book:['选择关卡','Choose a level','ステージ選択','스테이지 선택','Choisir un niveau','Level wählen','Elegir nivel','Escolher fase'],
    level:['第 {n} 关','Level {n}','第 {n} ステージ','{n}단계','Niveau {n}','Level {n}','Nivel {n}','Fase {n}'],
    jump:['第 {i} 棒，共 {n} 棒','Jump {i} of {n}','{n} 回中 {i} 回目','{n}번 중 {i}번째','Saut {i} sur {n}','Sprung {i} von {n}','Salto {i} de {n}','Salto {i} de {n}'],
    undo:['撤回一棒','Undo a jump','ひとつ戻す','한 번 되돌리기','Annuler un saut','Sprung zurück','Deshacer salto','Desfazer salto'],
    hint:['提示下一跳','Suggest a jump','次のヒント','다음 점프 힌트','Un indice','Tipp','Una pista','Dica'],
    crew:['选搭档','Pick a jumper','仲間を選ぶ','친구 고르기','Choisis qui saute','Springer wählen','Elige quién salta','Escolha quem pula'],
    inner:['内侧','Inside','内側','안쪽','Centre','Innen','Interior','Centro'],
    outer:['板端','End','はし','끝','Bout','Außen','Punta','Ponta'],
    go:['起跳','Jump','ジャンプ','점프','Sauter','Springen','Saltar','Pular'],
    first:['先过矮杆，再过高杆。谁先跳？','Low bar, then high. Who jumps first?','低い棒の次は高い棒。最初はだれ？','낮은 봉 다음은 높은 봉. 누가 먼저 뛸까요?','Barre basse, puis haute. Qui saute en premier ?','Erst tief, dann hoch. Wer springt zuerst?','Barra baja y luego alta. ¿Quién salta primero?','Barra baixa, depois alta. Quem pula primeiro?'],
    nextFly:['下一棒，轮到{pet}飞了！','Now {pet} takes flight!','次は{pet}が飛ぶ番！','이번엔 {pet} 차례예요!','À toi de voler, {pet} !','Jetzt fliegt {pet}!','¡Ahora vuela {pet}!','Agora é a vez de {pet} voar!'],
    bear:['小兔弹不动大熊。撤回，换个顺序吧！','Bunny can’t lift Bear that high. Undo and swap!','うさぎの力では届かない。戻って順番を逆に！','토끼에겐 곰이 무거워요. 되돌려 순서를 바꿔요!','Ours est trop lourd. Annule et inverse les rôles !','Bär ist zu schwer. Geh zurück und tausche!','Oso pesa demasiado. ¡Deshaz e invierte el orden!','O urso pesa demais. Volte e troque a ordem!'],
    fixed:['搭档越重，弹得越高','Heavier jumpers launch friends higher.','重い子が跳ぶほど、高く飛べるよ','무거운 친구가 뛰면 더 높이 날아요','Plus on pèse, plus on propulse haut.','Wer mehr wiegt, schleudert höher.','Con más peso vuelas más alto.','Quanto mais peso, maior o impulso.'],
    roof:['试试内侧，从彩棚下穿过','Try the inside to stay under the awning.','内側に落ちて、ひさしの下を通ろう','안쪽에 뛰어 천막 밑으로 지나가요','Vise le centre pour passer sous le store.','Spring innen, um unter dem Dach zu bleiben.','Prueba el interior para pasar bajo el toldo.','Tente o centro para passar sob o toldo.'],
    bonus:['顺路碰到橘子，就能收下它','Touch the mandarin to collect it.','みかんに触れるとゲット！','귤에 닿으면 얻을 수 있어요','Touche la mandarine pour la cueillir.','Berühre die Mandarine, um sie zu sammeln.','Toca la mandarina para recogerla.','Toque na tangerina para pegá-la.'],
    turn:['弹飞{pet}，越过彩杆','Send {pet} over the bar','{pet}を棒の上に飛ばそう','{pet} 친구가 봉을 넘게 해요','Fais passer {pet} au-dessus de la barre','Schleudere {pet} über die Latte','Lanza a {pet} por encima de la barra','Lance {pet} por cima da barra'],
    slot:['弹飞{pet}，从中间穿过','Send {pet} through the gap','{pet}をすき間に通そう','{pet} 친구가 틈으로 지나가게 해요','Fais passer {pet} dans l’ouverture','Schleudere {pet} durch die Lücke','Lanza a {pet} por el hueco','Lance {pet} pela abertura'],
    low:['太低了，再加把劲','Too low. Try more lift.','低すぎるよ。もっと強く！','너무 낮아요. 더 강하게!','Trop bas. Plus d’élan !','Zu tief. Mehr Schwung!','Muy bajo. ¡Más fuerza!','Muito baixo. Mais força!'],
    high:['太高了，轻一点试试','Too high. Try less lift.','高すぎるよ。少し弱く！','너무 높아요. 더 살짝!','Trop haut. Moins d’élan !','Zu hoch. Weniger Schwung!','Muy alto. ¡Menos fuerza!','Muito alto. Menos força!'],
    stuck:['撤回一棒，换个顺序试试','Undo a jump and try another order.','ひとつ戻って順番を変えよう','되돌려 순서를 바꿔 봐요','Annule un saut et change l’ordre.','Geh einen Sprung zurück und tausche.','Deshaz un salto y cambia el orden.','Desfaça um salto e mude a ordem.'],
    idea:['试试{pet}落在{spot}','Try {pet} · {spot}','{pet}を{spot}に落とそう','{pet} · {spot} 조합을 써 봐요','Essaie {pet} · {spot}','Versuch es mit {pet} · {spot}','Prueba con {pet} · {spot}','Tente {pet} · {spot}'],
    got:['接到橘子啦！','Mandarin caught!','みかん、ゲット！','귤을 잡았어요!','Mandarine attrapée !','Mandarine gefangen!','¡Mandarina atrapada!','Pegou a tangerina!'],
    clear:['接力成功！','Relay complete!','リレー成功！','릴레이 성공!','Relais réussi !','Staffel geschafft!','¡Relevo completo!','Revezamento completo!'],
    all:['全关通过！','All levels clear!','全ステージクリア！','전 단계 완료!','Tous les niveaux réussis !','Alle Level geschafft!','¡Todos los niveles superados!','Todas as fases concluídas!'],
    full:['橘子全收集！','All mandarins caught!','みかんを全部ゲット！','귤을 모두 모았어요!','Toutes les mandarines !','Alle Mandarinen gesammelt!','¡Todas las mandarinas!','Todas as tangerinas!'],
    fruits:['橘子  {a} / {n}','Mandarins  {a} / {n}','みかん  {a} / {n}','귤  {a} / {n}','Mandarines  {a} / {n}','Mandarinen  {a} / {n}','Mandarinas  {a} / {n}','Tangerinas  {a} / {n}'],
    next:['下一关','Next level','次のステージ','다음 단계','Niveau suivant','Weiter','Siguiente','Próxima fase'],
    replay:['再玩一次','Play again','もう一度','한 번 더','Rejouer','Noch mal','Repetir','De novo'],
    mix:['自由接力','Freestyle','フリー','자유 모드','Relais libre','Freies Spiel','Modo libre','Modo livre'],
    shuffle:['生成新接力','New relay','新しいリレー','새 릴레이','Nouveau relais','Neue Staffel','Nuevo relevo','Novo revezamento'],
    h1:['点选搭档，再点起跳。搭档从轻到重排列，落得越靠板端，另一头飞得越高。','Pick a jumper, then tap Jump. The line goes from light to heavy. More weight or a landing near the end launches the other rider higher.','軽い順に並んだ仲間を選び、ジャンプ。重い子ほど、板のはしに落ちるほど、反対側が高く飛ぶよ。','가벼운 순으로 서 있는 친구를 고르고 점프하세요. 무거울수록, 끝에 뛸수록 반대쪽이 높이 날아요.','Choisis qui saute, du plus léger au plus lourd. Plus on est lourd ou près du bout, plus on propulse haut.','Wähle von leicht bis schwer und tippe auf Springen. Mehr Gewicht oder ein Sprung nach außen gibt mehr Schwung.','Elige quién salta y pulsa Saltar. Van de menor a mayor peso. Más peso o caer en la punta da más impulso.','Escolha quem pula e toque em Pular. A fila vai do mais leve ao mais pesado. Mais peso ou pular na ponta dá mais impulso.'],
    h2:['看虚线，越过彩杆，别碰彩棚。刚跳下来的伙伴留在板上，下一棒轮到它飞。','Follow the dots over the bar and under the awning. Whoever jumps down stays on the board and flies next.','点線を見て棒を越え、ひさしをよけよう。板に降りた子が次に飛ぶよ。','점선을 보고 봉을 넘고 천막을 피하세요. 판에 뛴 친구가 다음에 날아요.','Suis les pointillés entre la barre et le store. Le dernier à sauter reste sur la planche et s’envole à son tour.','Folge den Punkten über die Latte und unter das Dach. Wer auf die Wippe springt, fliegt als Nächstes.','Sigue los puntos sobre la barra y bajo el toldo. Quien cae en la tabla sale volando en el siguiente turno.','Siga os pontos acima da barra e sob o toldo. Quem pula na gangorra é o próximo a voar.'],
    h3:['从第 4 关起可选落点。第 7 关起，试试一局接齐橘子。','Pick a landing spot from level 4. From level 7, try to catch every mandarin in one run.','4 面から場所を選べるよ。7 面からはみかんを一度に集めよう。','4단계부터 위치를 골라요. 7단계부터 한 번에 귤을 모두 모아 봐요.','Choisis le point de chute dès le niveau 4. Dès le 7, ramasse toutes les mandarines en un relais.','Ab Level 4 wählst du den Landepunkt. Ab Level 7 kannst du alle Mandarinen in einem Lauf fangen.','Elige dónde caer desde el nivel 4. Desde el 7, recoge todas las mandarinas en una ronda.','Escolha onde cair a partir da fase 4. Na fase 7 em diante, pegue todas as tangerinas em uma rodada.'],
    keys:['← → 选搭档 · ↑ ↓ 落点 · 空格 起跳 · Z 撤回','← → jumper · ↑ ↓ spot · Space jump · Z undo','← → 仲間 · ↑ ↓ 場所 · Space ジャンプ · Z 戻す','← → 친구 · ↑ ↓ 위치 · Space 점프 · Z 취소','← → équipe · ↑ ↓ point · Espace saut · Z retour','← → Tier · ↑ ↓ Ort · Leertaste Sprung · Z zurück','← → animal · ↑ ↓ lugar · Espacio salto · Z deshacer','← → animal · ↑ ↓ local · Espaço pulo · Z desfazer']
  };
  const messages = {};
  langs.forEach((code,i)=>{
    messages[code]=Object.fromEntries(Object.entries(rows).map(([key,texts])=>[key,texts[i]]));
  });
  BooplandI18n.register('capyLaunch', messages);
})();
