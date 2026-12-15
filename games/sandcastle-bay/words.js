(() => {
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(langs.map(l=>[l,{}]));
  const strings={
    title:'沙滩城堡|Sandcastle Bay|砂のお城|모래성|Château de sable|Sandburg|Castillo de arena|Castelo de areia',
    levels:'潮汐挑战|Tide trials|潮の試練|파도 도전|Défis des marées|Gezeiten|Retos de marea|Desafios da maré',
    sandbox:'自由沙盘|Sandbox|砂遊び|자유 모드|Bac à sable|Sandkasten|Modo libre|Modo livre',
    wave:'第 {n} 波|Wave {n}|第 {n} 波|파도 {n}|Vague {n}|Welle {n}|Ola {n}|Onda {n}',
    life:'沙堡耐久|Castle health|お城の耐久度|성 내구도|Solidité du château|Haltbarkeit|Resistencia|Resistência',
    help:'筑城手册|Field guide|遊び方|놀이 안내|Guide|Anleitung|Guía|Guia',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa',
    resume:'继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    speed:'潮水速度|Wave speed|波の速度|파도 속도|Vitesse|Tempo|Velocidad|Velocidade',
    undo:'撤销|Undo|戻す|실행 취소|Annuler|Zurück|Deshacer|Desfazer',
    reset:'重建|Rebuild|作り直す|다시 짓기|Rebâtir|Neubau|Rehacer|Refazer',
    retry:'重试本波|Retry wave|この波を再挑戦|이번 파도 재도전|Rejouer la vague|Welle erneut|Repetir ola|Repetir onda',
    next:'下一关|Next trial|次の浜へ|다음 도전|Défi suivant|Weiter|Siguiente|Próximo',
    ask:'清空本关，从第一波重新开始？|Clear this beach and restart at wave one?|この浜を更地にして最初の波から始める？|이 해변을 비우고 첫 파도부터 다시 할까요?|Effacer cette plage et repartir de la première vague ?|Strand räumen und bei Welle eins beginnen?|¿Borrar esta playa y volver a la primera ola?|Limpar esta praia e voltar à primeira onda?',
    go:'迎浪|Start tide|波を呼ぶ|파도 시작|Marée|Flut|Marea|Maré',
    forecast:'预演|Preview|予測|예측|Aperçu|Prognose|Prever|Prever',
    wall:'沙墙|Wall|砂壁|모래벽|Mur|Wall|Muro|Muro',
    dig:'挖沟|Dig|溝|도랑|Fossé|Graben|Zanja|Vala',
    tower:'瞭望塔|Tower|塔|망루|Tour|Turm|Torre|Torre',
    shell:'贝壳|Shell|貝殻|조개|Nacre|Muschel|Concha|Concha',
    stone:'石块|Stone|石|돌|Pierre|Stein|Piedra|Pedra',
    wet:'湿沙|Wet sand|湿砂|젖은 모래|Sable|Nass|Arena|Areia',
    welcome:'沿虚线拖出一道沙墙，点「迎浪」守住红旗。|Drag a wall along the dashes. Start the tide to defend the flag.|点線をなぞって壁を作り、波を呼んで旗を守ろう。|점선을 따라 벽을 쌓고 파도를 불러 깃발을 지켜요.|Trace un mur sur les pointillés. Lance la marée pour défendre le drapeau.|Zieh einen Wall entlang der Punkte. Starte die Flut und schütze die Fahne.|Traza un muro sobre los puntos. Inicia la marea y protege la bandera.|Trace um muro sobre os pontos. Inicie a maré e proteja a bandeira.',
    guide:'点击或拖动建造。蓝箭头指浪向，别让旗脚三格的耐久归零。|Tap or drag to build. Blue arrows show waves. Protect all three flag tiles before health hits zero.|タップかドラッグで建設。青い矢印は波の向き。耐久が尽きないよう旗の下の3マスを守ろう。|누르거나 끌어 지어요. 파란 화살표는 물 방향이에요. 깃발 세 칸의 내구도를 지켜요.|Touche ou glisse pour bâtir. Les flèches bleues indiquent les vagues. Protège les trois cases du drapeau.|Tippe oder ziehe zum Bauen. Blaue Pfeile zeigen die Wellen. Schütze alle drei Felder der Fahne.|Toca o arrastra para construir. Las flechas azules marcan las olas. Protege las tres casillas de la bandera.|Toque ou arraste para construir. As setas azuis indicam as ondas. Proteja as três casas da bandeira.',
    wallTip:'连成墙让浪分流。再点一次加高，绿条显示余高。|Join walls to split waves. Tap again to raise. Green shows height.|壁をつなぎ波を分けよう。再タップでかさ上げ。緑は高さ。|벽을 이어 물을 나눠요. 다시 누르면 높아져요. 초록 막대는 높이예요.|Relie les murs pour dévier l’eau. Retouche pour rehausser. Le vert indique la hauteur.|Wälle lenken Wasser um. Erneut tippen erhöht sie. Grün zeigt die Höhe.|Une muros para desviar agua. Toca de nuevo para elevarlos. El verde marca la altura.|Una muros para desviar água. Toque de novo para elevar. Verde indica altura.',
    digTip:'挖沟引水，多得一份沙。铲掉建筑不返沙。|Dig a drain for +1 sand. Removing a structure gives no sand.|溝で水を流し砂を1つ獲得。建物の撤去では増えない。|도랑을 파면 모래 +1. 철거하면 모래를 얻지 못해요.|Creuse pour drainer et gagner 1 sable. Démolir ne rapporte rien.|Gräben leiten ab und geben 1 Sand. Abreißen bringt keinen Sand.|Cava para drenar y ganar 1 de arena. Demoler no devuelve arena.|Cave para drenar e ganhar 1 de areia. Demolir não devolve areia.',
    towerTip:'建在空地，周围两格内的墙少受 36% 冲刷。|Build on open sand. Walls within two tiles erode 36% less.|空き地に建てると周囲2マスの壁の侵食が36%減る。|빈칸에 지으면 두 칸 안의 벽 침식이 36% 줄어요.|Sur case libre, réduit de 36 % l’érosion à deux cases autour.|Auf freiem Sand bauen. 36 % weniger Erosion im Umkreis von zwei Feldern.|En suelo libre reduce un 36 % la erosión a dos casillas.|No espaço livre, reduz a erosão em 36% num raio de duas casas.',
    shellTip:'给墙或塔嵌贝壳，减少 55% 冲刷。|Add to a wall or tower for 55% less erosion.|壁か塔に付けて侵食を55%軽減。|벽이나 망루에 붙이면 침식이 55% 줄어요.|Sur un mur ou une tour, réduit l’érosion de 55 %.|An Wall oder Turm für 55 % weniger Erosion.|En un muro o torre reduce un 55 % la erosión.|Em muro ou torre, reduz a erosão em 55%.',
    stoneTip:'加固墙或塔，高度 +0.4，少受 81% 冲刷。|Brace a wall or tower. +0.4 height, 81% less erosion.|壁か塔を補強。高さ+0.4、侵食を81%軽減。|벽이나 망루를 보강해요. 높이 +0.4, 침식 81% 감소.|Sur mur ou tour, +0,4 en hauteur, 81 % d’érosion en moins.|Wall oder Turm erhöhen (+0,4). 81 % weniger Erosion.|En muro o torre, +0,4 de altura y 81 % menos erosión.|Em muro ou torre, +0,4 de altura e 81% menos erosão.',
    wetTip:'抹上湿沙，高度 +0.8，少受 21% 冲刷。|Pack wet sand on a wall or tower. +0.8 height, 21% less erosion.|湿った砂で高さ+0.8、侵食を21%軽減。|젖은 모래로 높이 +0.8, 침식 21% 감소.|Le sable mouillé ajoute 0,8 en hauteur et réduit l’érosion de 21 %.|Nasser Sand erhöht um 0,8 und senkt Erosion um 21 %.|La arena húmeda da +0,8 de altura y 21 % menos erosión.|Areia molhada dá +0,8 de altura e reduz a erosão em 21%.',
    rules:'每座建筑只能加固一次。斜纹软沙只能挖。每波后补充沙、铲子和一种加固材料。|One brace per structure. Only dig on stripes. Each ebb brings sand, a dig and a brace.|補強は各1回。斜線は溝のみ。引き潮ごとに砂とスコップと補強材を補給。|보강은 건물당 한 번. 빗금은 도랑만 가능해요. 매번 모래와 삽, 보강재가 추가돼요.|Un renfort par ouvrage. Sur les rayures, creuse seulement. Chaque reflux apporte sable, pelle et renfort.|Eine Verstärkung je Bau. Auf Streifen nur graben. Jede Ebbe bringt Sand, Spaten und Verstärkung.|Un refuerzo por obra. En rayas solo se cava. Cada bajamar trae arena, pala y refuerzo.|Um reforço por obra. Nas listras só cave. Cada maré baixa traz areia, pá e reforço.',
    traces:'点眼睛预看水深和剩余耐久，叉号是将倒的墙。退潮后蓝色水痕、沙堆和棕色缺口会留下。|The eye predicts depth and health. Crosses mark collapses. Blue stains, sand deposits and brown gaps remain after the tide.|目のボタンで水深と耐久を予測。×は倒壊。引き潮の後に水跡や砂山、崩れ跡が残る。|눈 버튼으로 수심과 내구도를 예측해요. ×는 붕괴예요. 썰물 뒤에 물자국과 모래더미, 붕괴 흔적이 남아요.|L’œil prédit profondeur et solidité. Les croix annoncent les brèches. L’eau laisse des traces, du sable et des brèches brunes.|Das Auge zeigt Tiefe und Restwert. Kreuze zeigen Einstürze. Blaue Spuren, Sandhaufen und braune Lücken bleiben.|El ojo predice profundidad y resistencia. Las cruces indican derrumbes. Quedan rastros azules, arena y brechas marrones.|O olho prevê profundidade e resistência. Cruzes indicam quedas. Ficam marcas azuis, areia e brechas marrons.',
    points:'守完全部波次即过关。耐久越高、用料越省，得分越高。|Survive every wave. Earn more for a healthy castle and fewer builds.|全波を耐えると成功。耐久を残し手数を減らして高得点。|모든 파도를 견디세요. 내구도가 높고 건설이 적을수록 고득점이에요.|Résiste à toutes les vagues. Plus de solidité et moins de travaux rapportent plus.|Überstehe alle Wellen. Mehr Restwert und weniger Bauzüge geben mehr Punkte.|Resiste todas las olas. Más resistencia y menos obras dan más puntos.|Resista a todas as ondas. Mais resistência e menos obras rendem mais pontos.',
    soft:'斜纹软沙只能挖沟。|Striped sand is for digging only.|斜線の砂は溝だけ。|빗금에는 도랑만 파요.|Sur les rayures, creuse seulement.|Auf Streifen nur graben.|En rayas solo se cava.|Nas listras só cave.',
    blocked:'避开海口、礁石和旗座。|Avoid inlets, reefs and the flag.|河口・岩・旗を避けて。|물길 입구, 바위, 깃발을 피하세요.|Évite les entrées d’eau, les rochers et le drapeau.|Meide Zuflüsse, Felsen und Fahne.|Evita entradas, rocas y bandera.|Evite entradas, rochas e bandeira.',
    empty:'用完啦，试试其他工具。|None left. Try another tool.|使い切ったよ。別の道具を試そう。|다 썼어요. 다른 도구를 써 보세요.|Épuisé. Essaie un autre outil.|Aufgebraucht. Anderes Werkzeug wählen.|Se acabó. Prueba otra herramienta.|Acabou. Tente outra ferramenta.',
    full:'这里已到上限，换一格试试。|At the limit. Try another tile.|上限だよ。別のマスへ。|한도에 도달했어요. 다른 칸을 골라요.|Limite atteinte. Essaie ailleurs.|Grenze erreicht. Anderes Feld wählen.|Límite alcanzado. Prueba otra casilla.|Limite atingido. Tente outra casa.',
    clear:'瞭望塔要建在空地上。|Towers need an empty tile.|塔は空き地に建てよう。|망루는 빈칸에 지어요.|La tour demande une case vide.|Türme brauchen ein freies Feld.|La torre necesita una casilla libre.|A torre precisa de espaço livre.',
    need:'先造墙或塔，再点它加固。|Build a wall or tower first, then tap it.|先に壁か塔を作ってタップ。|벽이나 망루를 먼저 짓고 눌러요.|Bâtis un mur ou une tour, puis touche-le.|Erst Wall oder Turm bauen, dann antippen.|Construye un muro o torre y tócalo.|Construa um muro ou torre e toque nele.',
    test:'预计剩余 ♥ {hp}。蓝色越深，水越深。|Forecast ♥ {hp}. Darker blue means deeper water.|予測 ♥ {hp}。青が濃いほど深いよ。|예상 ♥ {hp}. 진한 파랑일수록 깊어요.|Prévision ♥ {hp}. Le bleu foncé indique les eaux profondes.|Prognose ♥ {hp}. Dunkleres Blau zeigt tieferes Wasser.|Previsión ♥ {hp}. El azul oscuro indica más profundidad.|Previsão ♥ {hp}. Azul escuro indica água mais funda.',
    flow:'看浪花绕过墙角，留意旗脚。|Watch the foam at the corners and the flag.|壁の端と旗の足元の泡に注目。|벽 모서리와 깃발 아래 물거품을 보세요.|Observe l’écume aux angles et près du drapeau.|Beobachte die Gischt an Ecken und Fahne.|Mira la espuma en las esquinas y la bandera.|Observe a espuma nos cantos e na bandeira.',
    report:'耐久 −{loss} · 冲走 {a} 沙，沉积 {b}。补给到了！|♥ −{loss} · {a} sand eroded, {b} settled. Restocked!|♥ −{loss} · 侵食 {a}、堆積 {b}。補給完了！|♥ −{loss} · 침식 {a}, 퇴적 {b}. 보급 완료!|♥ −{loss} · Sable érodé {a}, déposé {b}. Stock renouvelé !|♥ −{loss} · Abtrag {a}, Ablagerung {b}. Nachschub!|♥ −{loss} · Erosión {a}, depósito {b}. ¡Suministros!|♥ −{loss} · Erosão {a}, depósito {b}. Reabastecido!',
    free:'不限用料。点波次调整浪向和强度。|Unlimited supplies. Tap the wave to set direction and force.|資材は無限。波を押して方向と強さを変更。|재료 무제한. 파도를 눌러 방향과 세기를 바꿔요.|Stock illimité. Touche la vague pour régler direction et force.|Unbegrenzt bauen. Für Richtung und Stärke auf Welle tippen.|Material ilimitado. Toca la ola para cambiar dirección y fuerza.|Material ilimitado. Toque na onda para ajustar direção e força.',
    lost:'红旗失守了|Flag flooded|旗が水没した|깃발이 잠겼어요|Drapeau submergé|Fahne überflutet|Bandera inundada|Bandeira inundada',
    reason:'海水漫进旗座，耐久耗尽。试试把沟挖到墙后接住绕行的水。|Water reached the flag and drained its health. Dig behind the walls to catch overflow.|旗元に水が入り耐久が尽きた。壁の後ろに溝を掘ってみよう。|물이 깃발에 닿아 내구도가 바닥났어요. 벽 뒤에 도랑을 파 보세요.|L’eau a épuisé la résistance du drapeau. Creuse derrière le mur pour recueillir l’eau.|Wasser an der Fahne hat die Burg zerstört. Zieh Gräben hinter den Wällen.|El agua agotó la resistencia. Cava detrás del muro para recoger el desborde.|A água esgotou a resistência. Cave atrás do muro para conter o excesso.',
    won:'红旗还在！|Flag safe!|旗を守った！|깃발을 지켰어요!|Drapeau sauvé !|Fahne gerettet!|¡Bandera a salvo!|Bandeira a salvo!',
    best:'最佳 {n}|Best {n}|最高 {n}|최고 {n}|Record {n}|Rekord {n}|Récord {n}|Recorde {n}',
    nosave:'存储不可用，本页仍可玩。|Storage unavailable. Play continues here.|保存できません。このまま遊べます。|저장할 수 없지만 플레이할 수 있어요.|Sauvegarde indisponible. Tu peux jouer ici.|Speichern nicht möglich. Spielen ist möglich.|No se puede guardar. Puedes jugar aquí.|Sem armazenamento. Pode jogar aqui.'
  };
  for(const [key,value] of Object.entries(strings)){
    const cells=value.split('|');
    langs.forEach((l,i)=>messages[l][key]=cells[i]);
  }
  BooplandI18n.register('sandcastle-bay',messages);
})();