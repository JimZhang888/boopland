(() => {
  'use strict';
  // One row per phrase. Columns follow BooplandI18n.languages.
  const lines = {
    title:
      '错位摄影师|Trick Shots|トリック写真館|착시 사진관|Jeux de perspective|Trickfotografie|Fotos con truco|Fotos com truque',
    help: '怎么玩|How to play|遊び方|게임 방법|Mode d’emploi|Anleitung|Cómo jugar|Como jogar',
    album: '相册|Album|アルバム|앨범|Album|Album|Álbum|Álbum',
    prev: '上一景|Previous scene|前の景色|이전 장면|Scène précédente|Vorige Szene|Escena anterior|Cena anterior',
    next: '下一景|Next scene|次の景色|다음 장면|Scène suivante|Nächste Szene|Escena siguiente|Próxima cena',
    main: '主题照|Theme|お題|주제|Thème|Motiv|Tema|Tema',
    secret: '隐藏照|Secret|ひみつ|숨은 사진|Secret|Geheim|Secreta|Secreta',
    free: '自由拍|Free shot|自由撮影|자유 촬영|Libre|Freies Bild|Libre|Livre',
    hint: '再给点提示|More hints|ヒントを見る|힌트 더 보기|Un indice|Noch ein Tipp|Otra pista|Mais uma dica',
    less: '缩小|Zoom out|縮小|축소|Dézoomer|Verkleinern|Alejar|Afastar',
    more: '放大|Zoom in|拡大|확대|Zoomer|Vergrößern|Acercar|Aproximar',
    focal: '焦距|Focal length|焦点距離|초점 거리|Focale|Brennweite|Distancia focal|Distância focal',
    reset: '复位|Reset|リセット|초기화|Recentrer|Zurück|Reiniciar|Reiniciar',
    frame: '取景|Frame|構図|구도|Cadrer|Bildausschnitt|Encuadrar|Enquadrar',
    move: '移机|Move|移動|이동|Déplacer|Bewegen|Mover|Mover',
    shoot: '拍照|Take photo|撮る|촬영|Photographier|Auslösen|Tomar foto|Fotografar',
    close: '关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    save: '导出原图|Save PNG|画像を保存|사진 저장|Enregistrer|PNG sichern|Guardar PNG|Salvar PNG',
    keep: '收入相册|Keep|残す|보관|Garder|Behalten|Conservar|Guardar',
    again: '再拍|Retake|撮り直す|다시 찍기|Reprendre|Erneut|Repetir|Repetir',
    switch:
      '切换拍摄模式|Change mode|モード変更|모드 전환|Changer de mode|Modus wählen|Cambiar modo|Mudar modo',
    t0: '猫咪吞太阳|A bite of sun|お日さまをぱくり|태양을 한입에|Croquer le soleil|Sonne zum Anbeißen|Un bocado de sol|Uma mordida de sol',
    t1: '猫爪夹心糖|Paws full of candy|肉球キャンディ|고양이 발 사탕|Bonbon entre les pattes|Süße Pfoten|Dulce entre patas|Doce nas patinhas',
    t2: '云朵胡子|Cloud moustache|雲のひげ|구름 콧수염|Moustache de nuage|Wolkenbart|Bigote de nube|Bigode de nuvem',
    t3: '糖果鼻子|Candy nose|あめ玉の鼻|사탕 코|Nez en sucre|Zuckernase|Nariz de caramelo|Nariz de doce',
    t4: '月亮咖啡|Moon latte|月のラテ|달빛 라테|Café de lune|Mondkaffee|Café de luna|Café da lua',
    t5: '杯中小屋|A house in a cup|カップの中の家|잔 속의 집|Maison dans la tasse|Haus in der Tasse|Casita en la taza|Casa na xícara',
    t6: '小熊托房子|A house in one paw|手のひらのお家|곰이 든 집|Maison sur la patte|Haus auf der Tatze|Casa en la patita|Casa na patinha',
    t7: '掌心的太阳|Holding the sun|手のひらの太陽|손바닥 위의 해|Soleil dans la main|Sonne auf der Tatze|El sol en la mano|O sol na mão',
    t8: '茶壶瀑布|Teapot falls|ポットの滝|주전자 폭포|Cascade de thé|Teekannenfall|Cascada de té|Cachoeira de chá',
    t9: '煮一壶云|Brewing a cloud|雲を沸かそう|구름 한 주전자|Infusion de nuage|Wolkentee|Infusión de nube|Chá de nuvem',
    t10: '棒棒糖路灯|Lollipop lamp|ペロペロ街灯|막대 사탕 가로등|Lampadaire sucette|Lollilaterne|Farola de piruleta|Poste de pirulito',
    t11: '月牙灯|Moon lamp|三日月灯|초승달 가로등|Lune sur pied|Mondlaterne|Farola lunar|Poste da lua',
    mystery:
      '另一张照片|A hidden shot|もう一枚の写真|숨겨진 한 장|Photo mystère|Geheimes Bild|Foto oculta|Foto escondida',
    drag: '拖动画面，让远近物件碰个面|Drag to bring the two objects together|画面をドラッグして重ねよう|화면을 끌어 두 물체를 맞추세요|Fais glisser pour réunir les objets|Ziehe die Motive im Bild zusammen|Arrastra para juntar los objetos|Arraste para juntar os objetos',
    cat: '拖动天空，把太阳送到猫嘴边|Drag the sky to feed the cat the sun|空をドラッグして太陽を猫の口へ|하늘을 끌어 해를 고양이 입으로|Fais glisser le soleil vers la bouche du chat|Zieh die Sonne zum Katzenmaul|Arrastra el sol hasta la boca del gato|Arraste o sol até a boca do gato',
    explore:
      '换个角度，试试另一种搭配|Look for a different pairing|別の組み合わせを探そう|다른 조합을 찾아보세요|Trouve une autre combinaison|Suche ein anderes Paar|Busca otra combinación|Procure outra combinação',
    c0: '小猫伸出了两只爪子|Those little paws are reaching out|両手を伸ばしているね|고양이가 두 발을 뻗었어요|Le chat tend les pattes|Die Katze streckt die Pfoten aus|El gato estira las patitas|O gatinho estica as patas',
    c1: '水手也想扮一次小丑|The sailor wants to be a clown|ピエロになりたい水兵さん|광대가 되고 싶은 선원이에요|Le marin rêve de faire le clown|Der Matrose möchte Clown sein|El marinero quiere ser payaso|O marinheiro quer ser palhaço',
    c2: '谁住在咖啡湖上？|Who lives on a lake of coffee?|コーヒーの湖に住むのはだれ？|커피 호수에 누가 살까요?|Qui habite sur le lac de café ?|Wer wohnt auf dem Kaffeesee?|¿Quién vive en el lago de café?|Quem mora no lago de café?',
    c3: '掌心里暖洋洋的|Warmth in the palm of a paw|手のひらがぽかぽか|손바닥이 따뜻해요|La patte est toute chaude|Wie warm die Tatze ist!|La patita está calentita|Que patinha quentinha!',
    c4: '茶水烧开，冒出了什么？|What rises from boiling tea?|沸いたお茶から何が出る？|차가 끓으면 뭐가 피어날까요?|Que dégage le thé bouillant ?|Was steigt aus heißem Tee auf?|¿Qué sale del té hirviendo?|O que sai do chá fervendo?',
    c5: '借一点夜空的光|Borrow some light from the night sky|夜空の光を借りよう|밤하늘의 빛을 빌려요|Emprunte la lumière du ciel nocturne|Leih dir Licht vom Nachthimmel|Toma prestada la luz de la noche|Pegue um pouco de luz da noite',
    fine: '微调位置和焦距，挑战三星|Fine-tune position and zoom for three stars|位置とズームを調整して星3つに挑戦|위치와 줌을 조절해 별 세 개에 도전하세요|Affine la position et le zoom pour trois étoiles|Hol drei Sterne mit genauer Position und Zoom|Ajusta posición y zoom para ganar tres estrellas|Ajuste a posição e o zoom para ganhar três estrelas',
    wander:
      '随心构图，喜欢就按快门|Frame it your way and take a photo|好きな構図で撮ってみよう|마음껏 구도를 잡고 찍어 보세요|Cadre et déclenche à ta guise|Wähl dein Bild und drück ab|Encuadra a tu gusto y dispara|Enquadre como quiser e clique',
    align:
      '快对上了，再挪一点|Almost there. Shift a little|あと少し動かそう|조금만 더 옮겨 보세요|Encore un tout petit déplacement|Fast da! Noch ein kleines Stück|Ya casi. Mueve un poco más|Quase lá. Mova um pouquinho',
    wider:
      '试试缩短焦距，让比例更合适|Zoom out a little to fit the sizes|焦点距離を短くしてみよう|초점 거리를 줄여 보세요|Essaie de dézoomer un peu|Verkürze die Brennweite etwas|Prueba a reducir el zoom|Tente diminuir o zoom',
    closer:
      '试试拉长焦距，让比例更合适|Zoom in a little to fit the sizes|焦点距離を長くしてみよう|초점 거리를 늘려 보세요|Essaie de zoomer un peu|Verlängere die Brennweite etwas|Prueba a aumentar el zoom|Tente aumentar o zoom',
    clipped:
      '有东西被挡住或出框了，试试取景|Check the framing and any overlap|見切れや重なりを確認しよう|잘리거나 가려진 곳을 확인하세요|Vérifie le cadre et les objets cachés|Achte auf Bildrand und Verdeckung|Revisa el encuadre y los solapes|Confira o quadro e as sobreposições',
    panning:
      '拖动整幅画面，点「移机」继续对齐|Drag the whole frame. Tap Move to align|構図を調整。移動で重ねよう|전체를 끌고 이동으로 돌아가세요|Ajuste le cadre. Déplacer pour aligner|Bildausschnitt ziehen. Bewegen zum Ausrichten|Ajusta el encuadre. Pulsa Mover para alinear|Ajuste o quadro. Toque em Mover para alinhar',
    direction:
      '顺着箭头拖动画面|Drag in the direction of the arrow|矢印の方向にドラッグ|화살표 방향으로 끌어 보세요|Glisse dans le sens de la flèche|Zieh in Pfeilrichtung|Arrastra en la dirección de la flecha|Arraste na direção da seta',
    ready:
      '对上啦，按下快门！|In place! Take the shot!|ぴったり！撮ろう！|딱 맞아요! 찍어 보세요!|Ça y est, déclenche !|Passt! Jetzt auslösen!|¡Listo! ¡Dispara!|Encaixou! Pode clicar!',
    found:
      '发现隐藏构图，快拍！|Secret shot! Snap it!|ひみつ発見！撮ろう！|숨은 구도 발견! 찍으세요!|Photo secrète ! Vite !|Geheimbild! Jetzt auslösen!|¡Foto secreta! ¡Dispara!|Foto secreta! Clique!',
    success: '拍到了！|Got it!|撮れた！|성공!|Bien joué !|Gelungen!|¡Lo lograste!|Conseguiu!',
    best: '最佳照片已收入相册|Best shot saved to your album|ベストショットを記録したよ|최고 사진을 앨범에 담았어요|Meilleure photo dans ton album|Bestes Bild im Album gespeichert|Mejor foto guardada en tu álbum|Melhor foto salva no álbum',
    all: '12 种构图全部集齐！|All 12 shots collected!|全12枚そろった！|12장을 모두 모았어요!|Les 12 photos sont réunies !|Alle 12 Fotos gesammelt!|¡Las 12 fotos completas!|Você reuniu as 12 fotos!',
    print: '刚拍的照片|Your shot|撮った写真|방금 찍은 사진|Ta photo|Dein Foto|Tu foto|Sua foto',
    empty:
      '相册还是空的，先去拍一张吧|Your album is empty. Try taking a shot!|まずは一枚撮ってみよう|첫 사진을 찍어 보세요|Prends ta première photo !|Mach dein erstes Foto!|¡Toma tu primera foto!|Tire sua primeira foto!',
    stored:
      '已收入相册|Saved in album|アルバムに保存済み|앨범에 저장됨|Dans ton album|Im Album|En el álbum|No álbum',
    temporary:
      '无法保存到本机，请先导出照片|Storage unavailable. Export before leaving|保存できません。画像を先に保存してね|저장 공간이 없어요. 사진을 내려받으세요|Stockage indisponible. Exporte tes photos|Kein Speicher. Sichere deine Fotos als PNG|Sin almacenamiento. Exporta las fotos|Sem armazenamento. Exporte as fotos',
    remove: '移除|Remove|削除|삭제|Retirer|Entfernen|Quitar|Remover',
    sure: '确认移除|Confirm removal|削除する|삭제 확인|Confirmer|Löschen|Confirmar|Confirmar',
    guide1:
      '拖动天空，近处和远处会错开。用双指、滚轮或滑杆调焦。绿条满了就按快门，越贴合星星越多。|Drag the sky for parallax. Pinch, scroll or use the slider to zoom. Shoot when the bar turns green. A closer fit earns more stars.|空をドラッグすると遠近がずれるよ。ピンチ、ホイール、スライダーでズーム。緑のバーで撮影。ぴったり合わせるほど星が増えるよ。|하늘을 끌어 원근을 바꾸고 두 손가락, 휠, 슬라이더로 확대하세요. 막대가 녹색일 때 찍어요. 잘 맞을수록 별이 늘어요.|Fais glisser le ciel. Pince, tourne la molette ou utilise le curseur pour zoomer. Déclenche quand la barre est verte. Un bon alignement rapporte plus d’étoiles.|Zieh den Himmel und zoome mit zwei Fingern, Mausrad oder Regler. Ist der Balken grün, drück ab. Genauigkeit bringt Sterne.|Arrastra el cielo y usa dos dedos, la rueda o el control para ajustar el zoom. Dispara con la barra verde. Gana más estrellas con un ajuste preciso.|Arraste o céu e use dois dedos, a roda ou o controle para ajustar o zoom. Clique com a barra verde. Quanto melhor o encaixe, mais estrelas.',
    guide2:
      '每景有一张主题照和一张隐藏照。点景号切换模式，灯泡会逐步提示。「取景」可整体平移，点「移机」恢复视差。|Each scene has a theme and a secret. Tap its number for modes and the bulb for hints. Frame shifts everything together. Move restores parallax.|各景にお題とひみつが1枚ずつ。番号でモード切替、電球でヒント。構図で全体を動かし、移動で戻そう。|장면마다 주제와 숨은 사진이 있어요. 번호로 모드를 바꾸고 전구로 힌트를 보세요. 구도는 전체를 옮기고 이동은 원근을 바꿔요.|Chaque scène a un thème et un secret. Touche le numéro pour changer de mode et l’ampoule pour un indice. Cadrer déplace tout, Déplacer rétablit la parallaxe.|Jede Szene hat ein Motiv und ein Geheimnis. Nummer für Modi, Lampe für Tipps. Bildausschnitt verschiebt alles, Bewegen stellt die Parallaxe wieder her.|Cada escena tiene un tema y un secreto. Pulsa el número para ver modos y la bombilla para pistas. Encuadrar mueve todo. Mover recupera el paralaje.|Cada cena tem um tema e um segredo. Toque no número para ver os modos e na lâmpada para dicas. Enquadrar move tudo. Mover volta à paralaxe.',
    guide3:
      '相册自动保留每个构图的最佳照片，也可手动收藏。方向键移动，＋／− 调焦，空格拍摄。|Your best shots are kept automatically. You can keep others too. Arrow keys move, +/− zooms and Space shoots.|ベストは自動保存。他の写真も残せるよ。矢印で移動、＋／−でズーム、スペースで撮影。|최고 사진은 자동 저장돼요. 다른 사진도 보관할 수 있어요. 방향키로 이동, +/−로 확대, 스페이스로 촬영하세요.|Tes meilleures photos sont gardées. Ajoute aussi tes préférées. Flèches pour déplacer, +/− pour zoomer, espace pour photographier.|Beste Fotos bleiben automatisch im Album. Weitere kannst du hinzufügen. Pfeile bewegen, +/− zoomt, Leertaste löst aus.|Se guardan tus mejores fotos. Puedes conservar otras. Flechas para mover, +/− para el zoom y espacio para disparar.|As melhores fotos ficam no álbum. Guarde outras se quiser. Setas para mover, +/− para zoom e espaço para fotografar.',
  };
  if (!window.BooplandI18n) return;
  const languages = ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR'];
  BooplandI18n.register(
    'psnap',
    Object.fromEntries(
      languages.map((code, i) => [
        code,
        Object.fromEntries(Object.entries(lines).map(([key, row]) => [key, row.split('|')[i]])),
      ])
    )
  );
})();
