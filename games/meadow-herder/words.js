'use strict';
(()=>{
 const keys='title help pause close fields timed practice retry resume next won lost over best saved storage lead keep fear split crossing black speed free change'.split(' ');
 const translations={
 'zh-CN':[
 '牧羊犬出动|怎么玩|暂停|关闭|选择牧场|计时|练习|重试|继续|下一关|全员入栏！|时间到|最后一关完成！|最快|已入栏|本页可玩，进度无法保存',
 '拖动牧羊犬，绕到羊后方，慢慢赶进箭头指向的羊圈。|贴太近会惊散羊群，退一步再围拢。|羊受惊了，退开一点|看圈口的羊，黑白分开赶。|对准木桥再靠近，过河后绕到侧面。|黑羊更胆小，留点距离。|限时内全入栏得一星，越快星越多。|练习不限时，不计星和纪录。|换模式会重新开始本关。',
 '初次放牧|斜坡|两小群|铃铛声|浅水桥|往南走|分羊圈|河湾|交错小径|双桥|南北两家|最后一渡'],
 en:[
 'Sheepdog Dash|How to play|Paused|Close|Pastures|Timed|Practice|Retry|Resume|Next|All penned!|Time’s up|Last pasture clear!|Best|In pen|Progress won’t be saved.',
 'Drag the dog behind the flock. Guide them gently to the arrow.|Too close and they scatter. Back up to regroup.|Startled! Give them room.|Match each lamb to the sign on its pen.|Line up with the bridge before pushing across.|Black lambs scare easily. Keep back.|Finish in time for a star. Go faster for more.|Practice has no limit, stars or records.|Changing modes restarts this field.',
 'First steps|Hillside|Two flocks|Little bell|Shallows|Southbound|Twin pens|The bend|Crossroads|Two bridges|North & south|Last ferry'],
 ja:[
 '牧羊犬の出番|遊び方|一時停止|閉じる|牧場を選ぶ|タイム|練習|再挑戦|続ける|次へ|みんな入った！|時間切れ|最後の牧場もクリア！|最速|柵の中|進行状況を保存できません。',
 '犬をドラッグして羊の後ろへ。矢印の囲いにそっと誘導しよう。|近すぎると羊が散ります。少し離れて集めよう。|びっくり！少し離れよう|看板の羊に合わせて白と黒を別々の囲いへ。|橋の正面に集めてから渡ろう。|黒い羊は臆病。少し距離を取ろう。|時間内で星ひとつ。速いほど星が増えます。|練習は時間制限なし。星や記録は付きません。|モードを変えると最初からやり直します。',
 '初めの一歩|丘の上|二つの群れ|小さな鈴|浅瀬の橋|南へ|二つの囲い|川の曲がり角|交差点|二本の橋|北と南|最後の川渡り'],
 ko:[
 '양치기 개 출동|게임 방법|일시 정지|닫기|목장 선택|시간 도전|연습|재도전|계속|다음|모두 들어왔어요!|시간 종료|마지막 목장 완료!|최고 기록|우리 안|진행 상황을 저장할 수 없어요.',
 '개를 양 뒤로 드래그해 화살표가 가리키는 우리로 천천히 몰아 보세요.|너무 가까우면 흩어져요. 조금 물러나 모으세요.|놀랐어요! 한 발 물러나요.|표지판의 양에 맞춰 따로 몰아 주세요.|다리 앞에 모은 다음 건너세요.|검은 양은 겁이 많아요. 거리를 두세요.|시간 내에 끝내면 별 하나, 빠를수록 더 많이 받아요.|연습에는 시간 제한과 별, 기록이 없어요.|모드를 바꾸면 이 목장을 다시 시작해요.',
 '첫걸음|언덕길|두 무리|작은 방울|여울목|남쪽으로|우리 두 개|굽잇길|교차로|쌍둥이 다리|남과 북|마지막 나루'],
 fr:[
 'Chien de berger|Comment jouer|Pause|Fermer|Pâturages|Chrono|Exercice|Rejouer|Reprendre|Suite|Tous à l’abri !|Temps écoulé|Dernier pré terminé !|Record|À l’abri|Sauvegarde indisponible.',
 'Faites glisser le chien derrière le troupeau pour le guider vers la flèche.|Trop près, il se disperse. Reculez pour le regrouper.|Ils ont peur ! Reculez un peu.|Triez les agneaux selon les panneaux.|Alignez le troupeau avec le pont avant de traverser.|Les agneaux noirs sont craintifs. Gardez vos distances.|Une étoile avant la fin du temps, plus si vous allez vite.|Exercice libre, sans limite de temps, étoiles ni records.|Changer de mode relance ce pré.',
 'Premier pas|La colline|Deux groupes|Grelot|Le gué|Vers le sud|Deux enclos|Le méandre|Carrefour|Deux ponts|Nord et sud|La traversée'],
 de:[
 'Hütehund im Einsatz|Spielhilfe|Pause|Schließen|Weiden|Zeitspiel|Üben|Nochmal|Weiter|Nächste|Alle im Pferch!|Zeit vorbei|Letzte Weide geschafft!|Bestzeit|Im Pferch|Speichern nicht möglich.',
 'Zieh den Hund hinter die Herde. Treib sie sanft zum Pfeil.|Kommst du zu nah, laufen sie auseinander. Geh zurück.|Erschreckt! Halte Abstand.|Treib die Lämmer zum passenden Schild.|Sammle die Herde direkt vor der Brücke.|Schwarze Lämmer sind scheu. Halte Abstand.|Rechtzeitig gibt es einen Stern, für mehr musst du schneller sein.|Üben ohne Zeitlimit, Sterne oder Rekorde.|Ein Moduswechsel startet die Weide neu.',
 'Erste Schritte|Am Hang|Zwei Herden|Glöckchen|Die Furt|Südwärts|Zwei Pferche|Flussbiegung|Kreuzung|Brücken|Nord und Süd|Letzte Furt'],
 es:[
 'Perro pastor|Cómo jugar|Pausa|Cerrar|Praderas|Reloj|Práctica|Reintentar|Seguir|Siguiente|¡Todos dentro!|Se acabó el tiempo|¡Último prado listo!|Récord|Dentro|No se guardará el progreso.',
 'Arrastra al perro detrás del rebaño. Guíalo despacio hacia la flecha.|Si te acercas mucho, se dispersan. Retrocede para reunirlos.|¡Qué susto! Deja espacio.|Guía a cada uno al corral de su color.|Alinéalos con el puente antes de cruzar.|Los negros se asustan antes. Deja espacio.|Termina a tiempo para una estrella. Más rápido, más estrellas.|Práctica sin límite, estrellas ni récords.|Cambiar de modo reinicia el prado.',
 'Primeros pasos|La loma|Dos grupos|Cencerro|El vado|Hacia el sur|Corrales|El recodo|Cruce|Dos puentes|Norte y sur|Paso final'],
 'pt-BR':[
 'Cão pastor|Como jogar|Pausa|Fechar|Pastos|Contra o tempo|Treino|Repetir|Continuar|Próximo|Todos no cercado!|Tempo esgotado|Último pasto concluído!|Recorde|No cercado|Não será possível salvar.',
 'Arraste o cão para trás do rebanho. Guie as ovelhas devagar até a seta.|Se chegar perto demais, elas se espalham. Recue para juntá-las.|Que susto! Dê espaço.|Separe as ovelhas conforme as placas.|Alinhe o rebanho com a ponte antes de atravessar.|Ovelhas pretas se assustam fácil. Dê espaço.|Termine a tempo para ganhar uma estrela. Corra para ganhar mais.|Treino sem limite, estrelas ou recordes.|Trocar de modo reinicia o pasto.',
 'Primeiros passos|A colina|Dois grupos|Sininho|O riacho|Rumo ao sul|Dois cercados|A curva|Cruzamento|Duas pontes|Norte e sul|Travessia final']
 };
 const all={};
 for(const [lang,[ui,hints,names]] of Object.entries(translations)){
   const values=[...ui.split('|'),...hints.split('|')];
   all[lang]=Object.fromEntries(keys.map((k,i)=>[k,values[i]]));
   names.split('|').forEach((name,i)=>all[lang]['place'+i]=name);
 }
 BooplandI18n.register('meadow-herder',all);
})();
