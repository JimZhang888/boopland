(() => {
  if (!window.BooplandI18n)return;
  const keys = 'title help night count album close undo reset how start pull paw tip done photo next extra again resume empty best watch lost guide'.split(' ');
  const rows = {
    'zh-CN': [
      '给猫盖被子','怎么玩','第 {n} 夜','睡着 {x} / {n}','睡眠相册','关闭','撤回上一步','这一夜重来',
      '抓住被角或被边，拖到猫咪的下巴。','往上拉右边的被角，给小猫盖好肚子','蓝色抖纹旁的小猫还冷，帮它盖住肚子和脚。','小爪子按住了被边。直接拖爪子就能松开。','换一处被边拉一拉，小心另一边露出脚。','都睡着啦','照片已收进相册 · 拉了 {x} 次','下一夜','加映夜','再玩一次','继续','等小猫都睡着，就能收到第一张照片。','最少拉动 {x} 次','回看照片','照片仅在本次游戏中保留','猫脸会露在外面。全都闭上眼睛后松手，就能拍下睡颜。'
    ],
    en: [
      'Tuck In the Cats','How to play','Night {n}','Asleep {x} / {n}','Album','Close','Undo','Restart night',
      'Drag a quilt corner or edge up to a kitten’s chin.','Pull the right corner up over the kitten’s tummy.','Blue shivers? Cover that kitten’s tummy and back paws.','A paw is holding the edge. Drag the paw to free it.','Try a different edge. Watch the paws on the other side.','All asleep','Photo saved · {x} pulls','Next night','Bonus night','Play again','Continue','Your first photo will appear here when everyone falls asleep.','Fewest pulls · {x}','View photo','Photos will only last this session.','Faces stay clear. Let go when all eyes are closed for a bedtime photo.'
    ],
    ja: [
      '猫におふとん','遊び方','{n} 日目の夜','すやすや {x} / {n}','アルバム','閉じる','ひとつ戻す','やり直す',
      'ふとんの角や端をつかんで、猫のあごまで引こう。','右の角を上に引いて、おなかにかけよう','青いふるえは寒い合図。おなかと後ろ足を包もう。','前足でふとんを押さえているよ。足を引くと離すよ。','反対側の足が出ないように、別の端を引こう。','みんなすやすや','写真を保存したよ · {x} 回','次の夜','おまけの夜','もう一度','続ける','全員が寝たら、初めての写真が届くよ。','最少 {x} 回','写真を見る','写真は今回のプレイ中だけ残るよ。','顔は外に出るよ。全員が目を閉じたら手を離して寝顔を撮ろう。'
    ],
    ko: [
      '냥이 이불 덮기','놀이 방법','{n}번째 밤','잠든 냥이 {x} / {n}','앨범','닫기','한 번 되돌리기','다시 시작',
      '이불 모서리나 가장자리를 잡고 턱까지 당겨요.','오른쪽 모서리를 위로 당겨 배를 덮어 주세요.','파란 표시가 보이면 배와 뒷발을 덮어 주세요.','앞발로 이불을 누르고 있어요. 발을 당기면 놓아줘요.','다른 쪽을 당겨 봐요. 반대편 발도 살펴 주세요.','모두 잠들었어요','사진 저장 완료 · {x}번 당김','다음 밤','보너스 밤','다시 하기','계속','모두 잠들면 첫 사진이 생겨요.','최소 {x}번','사진 보기','사진은 이번 게임 동안만 남아요.','얼굴은 밖으로 나와요. 모두 눈을 감으면 손을 떼고 사진을 찍어요.'
    ],
    fr: [
      'Bonne nuit, minous','Comment jouer','Nuit {n}','Endormis {x} / {n}','Album','Fermer','Annuler','Recommencer',
      'Tire un coin ou un bord de la couette jusqu’au menton.','Remonte le coin droit pour couvrir le ventre du chaton.','Des frissons bleus ? Couvre le ventre et les pattes arrière.','Une patte retient la couette. Tire dessus pour la libérer.','Essaie un autre bord en surveillant les pattes en face.','Tous endormis','Photo dans l’album · {x} gestes','Nuit suivante','Nuit bonus','Rejouer','Continuer','Ta première photo apparaîtra quand tous les chatons dormiront.','Record · {x} gestes','Voir la photo','Photos conservées pour cette partie seulement.','Les têtes restent à l’air. Relâche quand tous les yeux sont fermés pour prendre la photo.'
    ],
    de: [
      'Katzen zudecken','Spielanleitung','Nacht {n}','Schlafen {x} / {n}','Album','Schließen','Rückgängig','Nacht neu starten',
      'Zieh die Decke an einer Ecke oder Kante bis ans Kinn.','Zieh die rechte Ecke hoch über den Katzenbauch.','Blaue Zitterlinien? Decke Bauch und Hinterpfoten zu.','Eine Pfote hält die Decke fest. Zieh daran, um sie zu lösen.','Zieh an einer anderen Kante. Achte auf die Pfoten gegenüber.','Alle schlafen','Foto im Album · {x} Züge','Weiter','Bonusnacht','Nochmal','Weiter','Wenn alle schlafen, bekommst du dein erstes Foto.','Rekord · {x} Züge','Foto ansehen','Fotos bleiben nur für diese Runde erhalten.','Die Köpfe bleiben frei. Lass für das Foto los, wenn alle Augen geschlossen sind.'
    ],
    es: [
      'Arropa a los gatos','Cómo jugar','Noche {n}','Duermen {x} / {n}','Álbum','Cerrar','Deshacer','Reiniciar la noche',
      'Tira de una esquina o un borde de la manta hasta la barbilla.','Sube la esquina derecha para taparle la barriga.','¿Tirita en azul? Tápale la barriga y las patas traseras.','Una patita sujeta la manta. Tira de ella para soltarla.','Prueba otro borde. Vigila las patas del otro lado.','Todos dormidos','Foto en el álbum · {x} tirones','Siguiente','Noche extra','Repetir','Seguir','Tendrás tu primera foto cuando todos estén dormidos.','Récord · {x} tirones','Ver foto','Las fotos solo durarán esta partida.','Las caras quedan fuera. Cuando cierren los ojos, suelta para hacer la foto.'
    ],
    'pt-BR': [
      'Cubra os gatinhos','Como jogar','Noite {n}','Dormindo {x} / {n}','Álbum','Fechar','Desfazer','Reiniciar a noite',
      'Puxe um canto ou a borda da coberta até o queixo.','Puxe o canto direito para cima e cubra a barriga.','Tremendo em azul? Cubra a barriga e as patas de trás.','Uma pata está segurando a coberta. Arraste a pata para soltar.','Tente outra borda e fique de olho nas patas do outro lado.','Todos dormindo','Foto no álbum · {x} puxões','Próxima','Noite extra','Jogar de novo','Continuar','Sua primeira foto aparecerá quando todos dormirem.','Recorde · {x} puxões','Ver foto','As fotos só ficam disponíveis nesta partida.','O rosto fica de fora. Solte quando todos fecharem os olhos para tirar a foto.'
    ]
  };
  const messages={};
  for(const [lang,values] of Object.entries(rows)) messages[lang]=Object.fromEntries(keys.map((key,i)=>[key,values[i]]));
  for (const [lang,one] of Object.entries({
    en:['Photo saved · 1 pull','Best · 1 pull'],
    fr:['Photo enregistrée · 1 geste','Record · 1 geste'],
    de:['Foto im Album · 1 Zug','Rekord · 1 Zug'],
    es:['Foto en el álbum · 1 tirón','Récord · 1 tirón'],
    'pt-BR':['Foto no álbum · 1 puxão','Recorde · 1 puxão']
  })) {
    [messages[lang].photoOne,messages[lang].bestOne]=one;
  }
  for (const dict of Object.values(messages)){
    dict.photoOne??=dict.photo;
    dict.bestOne??=dict.best;
  }
  const extras={
    'zh-CN':['松手，拍下睡颜吧！','收藏这张照片，重玩时保留','取消收藏','更多照片'],
    en:['Let go to take a photo!','Keep this photo on replays','Remove from favorites','More photos'],
    ja:['手を離して寝顔を撮ろう！','お気に入りにして、再プレイ時も残す','お気に入りから外す','もっと見る'],
    ko:['손을 떼고 사진을 찍어요!','즐겨찾기에 추가해 다시 해도 사진 유지','즐겨찾기 해제','사진 더 보기'],
    fr:['Relâche pour prendre la photo !','Garder cette photo en rejouant','Retirer des favoris','Plus de photos'],
    de:['Loslassen für ein Foto!','Foto beim Wiederholen behalten','Aus Favoriten entfernen','Mehr Fotos'],
    es:['¡Suelta para sacar la foto!','Conservar esta foto al volver a jugar','Quitar de favoritos','Más fotos'],
    'pt-BR':['Solte para tirar a foto!','Manter a foto ao jogar de novo','Remover dos favoritos','Mais fotos']
  };
  for(const [lang,row] of Object.entries(extras)){
    const dict=messages[lang];
    [dict.release,dict.keep,dict.unkeep,dict.more]=row;
  }
  const retained={
    'zh-CN':'保留了收藏的照片 · 这次拉了 {x} 次',
    en:'Favorite kept · Pulls {x}',ja:'お気に入りを残したよ · 今回は {x} 回',
    ko:'즐겨찾기 사진 유지 · 이번에는 {x}번',
    fr:'Photo favorite gardée · Gestes {x}',de:'Lieblingsfoto behalten · Züge {x}',
    es:'Foto favorita guardada · Tirones {x}','pt-BR':'Foto favorita mantida · Puxões {x}'
  };
  for(const [lang,message] of Object.entries(retained))messages[lang].retained=message;
  BooplandI18n.register('cozy-cat-quilt',messages);
})();
