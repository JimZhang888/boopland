(() => {
  'use strict';
  if (!window.BooplandI18n) return; // The shared loader handles a failed dependency.
  const words={
    'zh-CN':{
      title:'拆毛衣',how:'怎么玩',undo:'撤回',hint:'提示',rescue:'解围',close:'关闭',again:'重玩',next:'下一件',ok:'继续',album:'作品集',play:'接着拆',
      soundOn:'打开音效',soundOff:'关闭音效',ends:'线头',pull:'抽出{color}线 · {n}',level:'第 {n} 件 · {name}',done:'织好了！',gold:'金爪印',collection:'已织好 {n} / 30 件',prev:'上一页',more:'下一页',
      shapes:'毛衣|围巾|袜子|手套|小熊',gifts:'小猫窝|爱心抱枕|绒球帽|手提包|兔子玩偶',colors:'珊瑚红|奶油黄|薄荷绿|晴空蓝|丁香紫|蜂蜜橙',
      start:'点线圈抽线，凑两团同色毛线',pair:'再找一根{color}线，凑成一对',full:'线轴满了，找和线球同色的线圈',match:'织进{gift}了！',blocked:'线缠住了，点「解围」回到上一个选择',tip:'试试发亮的线圈',working:'正在织{gift}',busy:'颜色没配上，换个线圈试试',finished:'{gift}织好了，点作品集或继续',storage:'浏览器无法存档，本次仍可游玩',
      one:'点露出的线圈，一整段毛线就会绕上线轴。图案相同的两个线球会自动织进作品。',two:'只有两根线轴。看好下一层的颜色，先拆挡住它的线。卡住时，点解围退回可解的一步。',three:'不用提示、撤回或解围通关，就能留下金爪印。点作品集可重玩已完成的关卡。'
    },
    en:{
      title:'Sweater Unravel',how:'How to play',undo:'Undo',hint:'Hint',rescue:'Untangle',close:'Close',again:'Replay',next:'Next',ok:'Resume',album:'Collection',play:'Continue',
      soundOn:'Enable sound',soundOff:'Mute sound',ends:'Loose ends',pull:'Pull {color} yarn · {n}',level:'{n} · {name}',done:'All stitched up!',gold:'Golden paw',collection:'{n} / 30 pieces made',prev:'Previous page',more:'Next page',
      shapes:'Sweater|Scarf|Socks|Mittens|Teddy bear',gifts:'Cat bed|Heart cushion|Pom-pom hat|Tote bag|Bunny',colors:'coral|cream|mint|blue|lilac|honey',
      start:'Tap a loop to pull. Match two balls of yarn.',pair:'Find more {color} yarn to make a pair.',full:'Both spools are full. Match either ball.',match:'A new stripe for your {gift}!',blocked:'Tangled! Untangle to go back to a good move.',tip:'Try the glowing loop.',working:'Knitting your {gift}…',busy:'No match. Try a different loop.',finished:'Finished! Open your collection or continue.',storage:'Storage unavailable. You can still play.',
      one:'Tap a loose loop to wind a whole section. Two balls with the same symbol go straight into your new creation.',two:'You have two spools. Look at the colors underneath before you pull. If stuck, use Untangle to go back to a solvable step.',three:'Finish without hints, undo or untangling to earn a golden paw. Replay pieces in your collection.'
    },
    ja:{
      title:'セーターほどき',how:'遊び方',undo:'戻す',hint:'ヒント',rescue:'救出',close:'閉じる',again:'もう一度',next:'次へ',ok:'続ける',album:'作品集',play:'再開',
      soundOn:'効果音をオン',soundOff:'効果音をオフ',ends:'糸の端',pull:'{color}の糸を引く · {n}',level:'{n} · {name}',done:'編み上がり！',gold:'金の肉球',collection:'完成 {n} / 30',prev:'前のページ',more:'次のページ',
      shapes:'セーター|マフラー|靴下|ミトン|くまのぬいぐるみ',gifts:'猫ベッド|ハートクッション|毛糸の帽子|手提げバッグ|うさぎ',colors:'コーラル|クリーム色|ミント色|青|薄紫|はちみつ色',
      start:'輪をタップして、同じ色をペアにしよう',pair:'もう一本、{color}の糸を探そう',full:'糸巻きがいっぱい。同じ色を探そう',match:'{gift}が少し編めたよ！',blocked:'糸が絡んだよ。救出で戻ろう',tip:'光る輪を引いてみよう',working:'{gift}を編んでいます',busy:'色が違うよ。別の輪を試そう',finished:'完成！ 作品集を見るか、次へ進もう',storage:'保存できませんが、このまま遊べます',
      one:'糸の輪をタップすると一段ずつほどけます。同じ印の毛糸玉が二つ揃うと、新しい作品に編み込まれます。',two:'糸巻きは二つ。下の色を見て、手前からほどきましょう。困ったら「救出」で進めるところまで戻れます。',three:'ヒント、戻す、救出を使わずに完成すると金の肉球がもらえます。作品集から再挑戦できます。'
    },
    ko:{
      title:'스웨터 풀기',how:'놀이 방법',undo:'취소',hint:'힌트',rescue:'풀기',close:'닫기',again:'다시 하기',next:'다음',ok:'계속',album:'작품집',play:'이어하기',
      soundOn:'효과음 켜기',soundOff:'효과음 끄기',ends:'실 끝',pull:'{color} 실 당기기 · {n}',level:'{n} · {name}',done:'완성했어요!',gold:'황금 발자국',collection:'완성한 작품 {n} / 30',prev:'이전 페이지',more:'다음 페이지',
      shapes:'스웨터|목도리|양말|벙어리장갑|곰 인형',gifts:'고양이 침대|하트 쿠션|방울 모자|손가방|토끼 인형',colors:'산호색|크림색|민트색|파란색|연보라색|꿀색',
      start:'고리를 눌러 같은 색 실 두 개를 모아요',pair:'{color} 실을 하나 더 찾아요',full:'실패가 꽉 찼어요. 같은 색을 찾아요',match:'{gift}에 한 줄 더했어요!',blocked:'실이 엉켰어요. 풀기를 눌러 돌아가요',tip:'빛나는 고리를 눌러 보세요',working:'{gift} 뜨는 중',busy:'다른 색이에요. 다른 고리를 골라요',finished:'완성! 작품집을 보거나 계속해요',storage:'저장은 안 되지만 계속할 수 있어요',
      one:'실 끝의 고리를 누르면 한 구간이 풀려요. 같은 무늬의 실뭉치 두 개가 모이면 새 작품에 짜여 들어가요.',two:'실패는 두 개예요. 안쪽의 색을 보고 먼저 풀 실을 골라요. 막히면 풀기를 눌러 길이 열리는 곳까지 돌아가요.',three:'힌트, 취소, 풀기 없이 완성하면 황금 발자국을 받아요. 작품집에서 다시 할 수 있어요.'
    },
    fr:{
      title:'Maille à maille',how:'Règles du jeu',undo:'Annuler',hint:'Indice',rescue:'Démêler',close:'Fermer',again:'Rejouer',next:'Suite',ok:'Reprendre',album:'Collection',play:'Continuer',
      soundOn:'Activer le son',soundOff:'Couper le son',ends:'Bouts de laine',pull:'Tirer le fil {color} · {n}',level:'{n} · {name}',done:'Tricot terminé !',gold:'Patte en or',collection:'{n} / 30 créations',prev:'Page précédente',more:'Page suivante',
      shapes:'Pull|Écharpe|Chaussettes|Moufles|Ourson',gifts:'Panier du chat|Coussin cœur|Bonnet|Cabas|Lapin',colors:'corail|crème|menthe|bleu|lilas|miel',
      start:'Touche une boucle et réunis deux pelotes de même couleur.',pair:'Cherche un autre fil {color}.',full:'Bobines pleines. Assortis une pelote.',match:'Une rangée de plus !',blocked:'Un nœud ! Touche Démêler pour revenir en arrière.',tip:'Essaie la boucle qui brille.',working:'Tricot en cours…',busy:'Essaie une autre couleur.',finished:'Terminé ! Ouvre la collection ou continue.',storage:'Tu peux jouer sans sauvegarde.',
      one:'Touche une boucle pour défaire toute une bande. Deux pelotes du même motif sont tricotées ensemble.',two:'Tu as deux bobines. Observe les couleurs cachées avant de tirer. Démêler te ramène au dernier choix possible.',three:'Termine sans indice, annulation ni démêlage pour gagner une patte en or. Rejoue depuis ta collection.'
    },
    de:{
      title:'Masche für Masche',how:'Spielanleitung',undo:'Zurück',hint:'Tipp',rescue:'Entwirren',close:'Schließen',again:'Nochmal',next:'Weiter',ok:'Weiter',album:'Sammlung',play:'Fortsetzen',
      soundOn:'Ton an',soundOff:'Ton aus',ends:'Fadenenden',pull:'Faden ziehen · {color} · {n}',level:'{n} · {name}',done:'Fertig gestrickt!',gold:'Goldpfote',collection:'{n} / 30 Stücke',prev:'Vorige Seite',more:'Nächste Seite',
      shapes:'Pullover|Schal|Socken|Fäustlinge|Teddybär',gifts:'Katzenkorb|Herzkissen|Bommel\u00admütze|Tasche|Hase',colors:'Koralle|Creme|Minze|Blau|Flieder|Honig',
      start:'Tippe auf Schlaufen und sammle zwei gleichfarbige Knäuel.',pair:'Suche dieselbe Farbe ({color}).',full:'Spulen voll. Finde die passende Farbe.',match:'Eine Reihe mehr!',blocked:'Verknotet! Mit „Entwirren“ kommst du zurück.',tip:'Probiere die leuchtende Schlaufe.',working:'Dein Werk wächst…',busy:'Versuche eine andere Farbe.',finished:'Fertig! Zur Sammlung oder weiter.',storage:'Spielen ist ohne Speichern möglich.',
      one:'Tippe auf eine Schlaufe, um einen ganzen Streifen aufzutrennen. Zwei Knäuel mit demselben Zeichen werden verstrickt.',two:'Du hast zwei Spulen. Achte auf die Farben darunter. „Entwirren“ führt dich zum letzten lösbaren Schritt zurück.',three:'Schaffe es ohne Tipp, Zurück oder Entwirren und verdiene eine Goldpfote. In der Sammlung kannst du erneut spielen.'
    },
    es:{
      title:'Deshaz el jersey',how:'Cómo jugar',undo:'Deshacer',hint:'Pista',rescue:'Desenredar',close:'Cerrar',again:'Repetir',next:'Siguiente',ok:'Seguir',album:'Colección',play:'Continuar',
      soundOn:'Activar sonido',soundOff:'Silenciar',ends:'Cabos de lana',pull:'Tirar del hilo {color} · {n}',level:'{n} · {name}',done:'¡Tejido listo!',gold:'Huella dorada',collection:'{n} / 30 creaciones',prev:'Página anterior',more:'Página siguiente',
      shapes:'Jersey|Bufanda|Calcetines|Manoplas|Osito',gifts:'Cama de gato|Cojín corazón|Gorro|Bolso|Conejo',colors:'coral|crema|menta|azul|lila|miel',
      start:'Toca un lazo y junta dos ovillos del mismo color.',pair:'Busca otro hilo de color {color}.',full:'Carretes llenos. Iguala un color.',match:'¡Una fila más!',blocked:'¡Un nudo! Pulsa Desenredar para retroceder.',tip:'Prueba el lazo que brilla.',working:'Tejiendo…',busy:'Prueba con otro color.',finished:'¡Listo! Mira la colección o continúa.',storage:'Puedes jugar sin guardar la partida.',
      one:'Toca un lazo para deshacer una franja. Dos ovillos con el mismo símbolo se tejen juntos en tu creación.',two:'Solo tienes dos carretes. Mira el color que hay debajo antes de tirar. Desenredar vuelve al último paso con solución.',three:'Termina sin pistas, sin deshacer y sin desenredar para ganar una huella dorada. Puedes repetir desde la colección.'
    },
    'pt-BR':{
      title:'Desfaça o suéter',how:'Como jogar',undo:'Desfazer',hint:'Dica',rescue:'Desatar',close:'Fechar',again:'De novo',next:'Próximo',ok:'Retomar',album:'Coleção',play:'Continuar',
      soundOn:'Ativar som',soundOff:'Desativar som',ends:'Pontas de lã',pull:'Puxar fio {color} · {n}',level:'{n} · {name}',done:'Tricô pronto!',gold:'Patinha dourada',collection:'{n} / 30 criações',prev:'Página anterior',more:'Próxima página',
      shapes:'Suéter|Cachecol|Meias|Luvas|Ursinho',gifts:'Cama de gato|Almofada|Gorro|Bolsa|Coelho',colors:'coral|creme|menta|azul|lilás|mel',
      start:'Toque na laçada e junte dois novelos da mesma cor.',pair:'Procure outro fio de cor {color}.',full:'Carretéis cheios. Combine as cores.',match:'Mais uma fileira!',blocked:'Deu um nó! Toque em Desatar para voltar.',tip:'Tente a laçada que brilha.',working:'Tricotando…',busy:'Tente outra cor.',finished:'Pronto! Veja a coleção ou continue.',storage:'Você pode jogar sem salvar.',
      one:'Toque numa laçada para desfazer uma faixa. Dois novelos com o mesmo símbolo viram parte da sua criação.',two:'Só há dois carretéis. Veja as cores de baixo antes de puxar. Desatar volta à última jogada com solução.',three:'Termine sem dicas e sem desfazer nem desatar para ganhar uma patinha dourada. Jogue de novo pela coleção.'
    }
  };
  BooplandI18n.register('unravel',words);
})();
