(() => {
  const messages = {
    'zh-CN': {
      title:'切片糖工坊', description:'裹上花糖衣，来回搓成长条。咔哒切下第一片，猜猜里面藏着谁？',
      wrap:'包糖芯', roll:'搓长条', cut:'切糖片', sound:'音效', book:'花糖图鉴', close:'关闭',
      how0:'按住糖团，裹上糖衣', how1:'按着左右搓，把糖搓长', how2:'点一下切一片，按住连切', how3:'{name}出炉啦，点糖片翻面', flipped:'闪闪发光的{name}！',
      reset:'从头做', again:'再做同款', next:'换个糖芯', surprise:'随机糖芯', mystery:'神秘糖芯', locked:'糖芯 {n}',
      pick:'选一颗糖芯，第一刀揭晓花样。彩点代表做过的糖衣。', view:'切满一盘就能收藏。彩点代表做过的糖衣。', choose:'选择糖芯', local:'保存在本机', volatile:'仅本次有效',
      coats:'蜜桃|芒果|薄荷|苏打|葡萄|彩虹', cores:'熊猫|白兔|橘猫|小鸡|柠檬花|草莓心|西瓜|甜橙|狐狸|金鱼|星星|樱桃'
    },
    en: {
      title:'Candy Slice Studio', description:'Wrap and roll a striped candy log. What little picture will the first slice reveal?',
      wrap:'Wrap', roll:'Roll', cut:'Slice', sound:'Sound', book:'Candy album', close:'Close',
      how0:'Hold the candy to wrap it', how1:'Rub side to side to roll it out', how2:'Tap to slice or hold to keep slicing', how3:'{name}! Tap the sweets to flip them', flipped:'{name} sparkles!',
      reset:'Start over', again:'Make it again', next:'New filling', surprise:'Surprise me', mystery:'Mystery filling', locked:'Filling {n}',
      pick:'Choose a filling. The first cut reveals it! Dots show the coatings you’ve made.', view:'Finish a tray to collect it. Dots show the coatings you’ve made.', choose:'Choose a filling', local:'Saved on this device', volatile:'This session only',
      coats:'Peach|Mango|Mint|Soda|Grape|Rainbow', cores:'Panda|Bunny|Ginger cat|Chick|Lemon bloom|Berry heart|Watermelon|Orange|Fox|Goldfish|Star|Cherries'
    },
    ja: {
      title:'絵柄あめ工房', description:'しましまのあめを巻いて、ころころのばそう。ひと切れ目にどんな絵が出るかな？',
      wrap:'巻く', roll:'のばす', cut:'切る', sound:'効果音', book:'あめ図鑑', close:'閉じる',
      how0:'長押ししてあめを巻こう', how1:'左右に転がして細長くのばそう', how2:'タップでひと切れ、長押しで連続切り', how3:'{name}の完成！タップで裏返そう', flipped:'{name}がキラキラ！',
      reset:'最初から', again:'もう一度', next:'別の絵柄', surprise:'おまかせ', mystery:'ひみつの絵柄', locked:'絵柄 {n}',
      pick:'中身を選ぼう。切ると絵柄が見えるよ。色の点は作ったあめの色。', view:'一皿切ると図鑑に載るよ。色の点は作ったあめの色。', choose:'絵柄を選ぶ', local:'この端末に保存', volatile:'今回のみ保存',
      coats:'もも|マンゴー|ミント|ソーダ|ぶどう|にじ', cores:'パンダ|うさぎ|茶トラ|ひよこ|レモンの花|いちごハート|すいか|オレンジ|きつね|金魚|お星さま|さくらんぼ'
    },
    ko: {
      title:'그림 사탕 공방', description:'알록달록한 사탕을 감싸고 길게 굴려요. 첫 조각 속에 어떤 그림이 숨어 있을까요?',
      wrap:'감싸기', roll:'굴리기', cut:'자르기', sound:'효과음', book:'사탕 도감', close:'닫기',
      how0:'꾹 눌러 사탕을 감싸요', how1:'좌우로 문질러 길게 만들어요', how2:'톡 눌러 한 조각, 꾹 눌러 연속 자르기', how3:'{name} 완성! 눌러서 뒤집어 봐요', flipped:'반짝이는 {name}!',
      reset:'처음부터', again:'한 번 더', next:'다른 그림', surprise:'무작위 그림', mystery:'비밀 그림', locked:'그림 {n}',
      pick:'그림을 골라요. 첫 조각을 자르면 보여요. 색 점은 만든 사탕 색이에요.', view:'한 접시를 완성하면 도감에 남아요. 색 점은 만든 사탕 색이에요.', choose:'그림 고르기', local:'이 기기에 저장', volatile:'이번 플레이만 저장',
      coats:'복숭아|망고|민트|소다|포도|무지개', cores:'판다|토끼|치즈냥이|병아리|레몬꽃|딸기 하트|수박|오렌지|여우|금붕어|별|체리'
    },
    fr: {
      title:'Atelier de bonbons', description:'Enrobe et roule un bonbon rayé. Quel dessin apparaîtra à la première coupe ?',
      wrap:'Enrober', roll:'Rouler', cut:'Couper', sound:'Son', book:'Mes bonbons', close:'Fermer',
      how0:'Appuie longuement pour enrober', how1:'Fais rouler de gauche à droite', how2:'Touche pour couper ou maintiens pour enchaîner', how3:'{name} ! Touche les bonbons pour les retourner', flipped:'{name} pétille !',
      reset:'Recommencer', again:'Refaire', next:'Autre cœur', surprise:'Au hasard', mystery:'Cœur mystère', locked:'Cœur {n}',
      pick:'Choisis un cœur à découvrir en coupant. Les points indiquent les couleurs déjà réalisées.', view:'Termine un plat pour le collectionner. Les points indiquent les couleurs déjà réalisées.', choose:'Choisir le cœur', local:'Enregistré sur cet appareil', volatile:'Pour cette session',
      coats:'Pêche|Mangue|Menthe|Soda|Raisin|Arc-en-ciel', cores:'Panda|Lapin|Chat roux|Poussin|Fleur de citron|Cœur fraise|Pastèque|Orange|Renard|Poisson rouge|Étoile|Cerises'
    },
    de: {
      title:'Bonbonwerkstatt', description:'Wickle die gestreifte Hülle um den Kern und rolle ihn aus. Welches Bild zeigt der erste Schnitt?',
      wrap:'Wickeln', roll:'Rollen', cut:'Schneiden', sound:'Ton', book:'Bonbonalbum', close:'Schließen',
      how0:'Zum Einwickeln gedrückt halten', how1:'Zum Ausrollen hin und her reiben', how2:'Tippen für einen Schnitt oder gedrückt halten', how3:'{name}! Zum Umdrehen antippen', flipped:'{name} funkelt!',
      reset:'Von vorn', again:'Noch mal', next:'Neuer Kern', surprise:'Zufallskern', mystery:'Geheimkern', locked:'Kern {n}',
      pick:'Wähle einen Kern. Der erste Schnitt zeigt das Bild. Punkte zeigen deine bisherigen Farben.', view:'Fülle den Teller für dein Album. Punkte zeigen deine bisherigen Farben.', choose:'Kern wählen', local:'Auf diesem Gerät gespeichert', volatile:'Nur diese Sitzung',
      coats:'Pfirsich|Mango|Minze|Brause|Traube|Regenbogen', cores:'Panda|Hase|Roter Kater|Küken|Zitronenblüte|Erdbeerherz|Melone|Orange|Fuchs|Goldfisch|Stern|Kirschen'
    },
    es: {
      title:'Taller de caramelos', description:'Envuelve el caramelo de rayas y hazlo rodar. ¿Qué dibujo aparecerá al cortar la primera rodaja?',
      wrap:'Envolver', roll:'Rodar', cut:'Cortar', sound:'Sonido', book:'Mi colección', close:'Cerrar',
      how0:'Mantén pulsado para envolver', how1:'Frota de lado a lado para alargar', how2:'Toca para cortar o mantén pulsado para seguir', how3:'¡{name}! Toca los caramelos para darles la vuelta', flipped:'¡{name} brilla!',
      reset:'Reiniciar', again:'Repetir', next:'Otro relleno', surprise:'Al azar', mystery:'Sorpresa', locked:'Relleno {n}',
      pick:'Elige un relleno y descúbrelo al cortar. Los puntos indican los colores que ya hiciste.', view:'Completa un plato para coleccionarlo. Los puntos indican los colores que ya hiciste.', choose:'Elegir relleno', local:'Guardado en este dispositivo', volatile:'Solo esta sesión',
      coats:'Melocotón|Mango|Menta|Soda|Uva|Arcoíris', cores:'Panda|Conejito|Gato naranja|Pollito|Flor de limón|Corazón de fresa|Sandía|Naranja|Zorro|Pez dorado|Estrella|Cerezas'
    },
    'pt-BR': {
      title:'Oficina de balas', description:'Envolva o recheio com listras coloridas e faça um rolinho. Que desenho vai aparecer no primeiro corte?',
      wrap:'Envolver', roll:'Rolar', cut:'Cortar', sound:'Som', book:'Álbum de balas', close:'Fechar',
      how0:'Segure para envolver a bala', how1:'Esfregue de um lado para o outro', how2:'Toque para cortar ou segure para continuar', how3:'{name}! Toque nas balas para virá-las', flipped:'{name} está brilhando!',
      reset:'Recomeçar', again:'Fazer de novo', next:'Outro recheio', surprise:'Surpreenda-me', mystery:'Surpresa', locked:'Recheio {n}',
      pick:'Escolha um recheio e descubra no primeiro corte. Os pontos mostram as cores que você já fez.', view:'Encha um prato para colecionar. Os pontos mostram as cores que você já fez.', choose:'Escolher recheio', local:'Salvo neste dispositivo', volatile:'Só nesta sessão',
      coats:'Pêssego|Manga|Menta|Soda|Uva|Arco-íris', cores:'Panda|Coelho|Gato laranja|Pintinho|Flor de limão|Coração de morango|Melancia|Laranja|Raposa|Peixinho|Estrela|Cerejas'
    }
  };
  for (const item of Object.values(messages)) {
    item.coats.split('|').forEach((name,i) => item['coat'+i] = name);
    item.cores.split('|').forEach((name,i) => item['core'+i] = name);
  }
  BooplandI18n.register('sugar-slices', messages);
})();

