'use strict';
(()=>{
  const rows={
    title:'小小剪纸铺|Little Paper Cuts|ちいさな切り絵屋|작은 종이 공방|Atelier de découpe|Kleine Papierkunst|Taller de papel|Ateliê de papel',
    album:'作品册|My album|作品帳|작품집|Album|Album|Álbum|Álbum',
    help:'怎么玩|How to play|遊び方|도움말|Comment jouer|Spielanleitung|Cómo jugar|Como jogar',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    free:'自由剪纸|Free cut|自由に切る|자유 오리기|Mode libre|Freier Schnitt|Corte libre|Corte livre',
    target:'目标|Goal|お手本|목표|Modèle|Vorlage|Modelo|Modelo',
    live:'预览|Preview|プレビュー|미리 보기|Aperçu|Vorschau|Vista previa|Prévia',
    guide:'放大目标|Enlarge goal|お手本を拡大|목표 확대|Agrandir le modèle|Vorlage vergrößern|Ampliar modelo|Ampliar modelo',
    folds:'扇区数|Sectors|分割数|조각 수|Secteurs|Sektoren|Sectores|Setores',
    patterns:'花样|Patterns|図案|도안|Motifs|Muster|Diseños|Moldes',
    assist:'显示或隐藏虚线|Toggle guides|ガイドの表示切替|안내선 켜기 / 끄기|Afficher ou masquer le tracé|Hilfslinien umschalten|Mostrar u ocultar guías|Mostrar ou ocultar guias',
    cut:'沿虚线，从圆点剪到星星|Trace the dashes from dot to star|点線に沿って丸から星まで切ろう|점선을 따라 동그라미에서 별까지|Suis les tirets du point à l’étoile|Folge den Strichen vom Punkt zum Stern|Sigue la línea del punto a la estrella|Siga o tracejado do ponto à estrela',
    draw:'从纸边剪入，或画圈挖孔|Cut from an edge or draw a loop|端から切るか、輪を描いて穴を開けよう|가장자리부터 오리거나 고리를 그려 보세요|Pars du bord ou trace une boucle|Schneide vom Rand aus oder male eine Schlaufe|Corta desde el borde o dibuja un lazo|Corte da borda ou desenhe um círculo',
    match:'照着目标试剪|Match the pattern|お手本をまねて切ろう|목표와 똑같이 오려 보세요|Reproduis le modèle|Schneide das Muster nach|Imita el modelo|Imite o modelo',
    loop:'沿虚线绕一圈|Trace the whole loop|点線を一周しよう|점선을 따라 한 바퀴 그리세요|Fais le tour du tracé|Folge der ganzen Schleife|Sigue el contorno completo|Contorne a linha inteira',
    more:'继续沿虚线剪|Trace the next line|次の点線を切ろう|다음 점선을 따라 오리세요|Suis le tracé suivant|Folge der nächsten Linie|Sigue la próxima línea|Siga a próxima linha',
    undo:'撤销|Undo|元に戻す|실행 취소|Annuler|Rückgängig|Deshacer|Desfazer',
    redo:'重做|Redo|やり直す|다시 실행|Rétablir|Wiederholen|Rehacer|Refazer',
    reset:'重新剪|Start over|最初から|처음부터|Recommencer|Neu anfangen|Reiniciar|Recomeçar',
    open:'展开|Unfold|開く|펼치기|Déplier|Entfalten|Desplegar|Desdobrar',
    ready:'剪好啦，展开看看！|Ready to unfold!|できた！開いてみよう|완성! 펼쳐 보세요|C’est prêt, déplie !|Fertig zum Entfalten!|¡Listo para desplegar!|É hora de desdobrar!',
    again:'有点剪多了，试试撤销|Too much cut away. Try undoing.|切りすぎかも。元に戻そう|너무 많이 오렸어요. 취소해 보세요|Trop découpé ? Annule le dernier trait.|Zu viel entfernt? Mach den Schnitt rückgängig.|Cortaste de más. Prueba a deshacer.|Cortou demais. Tente desfazer.',
    miss:'在纸上划出剪口|Draw a cut on the paper|紙の上をなぞろう|종이 위에 그려 보세요|Trace une découpe sur le papier|Zeichne einen Schnitt auf das Papier|Traza un corte en el papel|Faça um corte no papel',
    edit:'再剪几刀|Keep cutting|続ける|더 오리기|Retoucher|Weiter|Retocar|Ajustar',
    save:'收藏|Save|保存|저장|Garder|Speichern|Guardar|Salvar',
    png:'导出|Export|書き出す|내보내기|Exporter|Exportieren|Exportar|Exportar',
    next:'下一张|Next|次へ|다음|Suivant|Weiter|Siguiente|Próximo',
    fresh:'新纸|New sheet|新しい紙|새 종이|Nouvelle feuille|Neues Blatt|Papel nuevo|Nova folha',
    win:'完成|Complete|完成|완성|Réussi|Geschafft|¡Listo!|Concluído',
    near:'还有剪口没剪好|Some cuts are missing|まだ切り残しがあるよ|아직 덜 오렸어요|Il manque des découpes|Es fehlen noch Schnitte|Aún faltan cortes|Ainda faltam cortes',
    saved:'已收藏|Saved|保存しました|저장됨|Enregistré|Gespeichert|Guardado|Salvo',
    empty:'展开后点爱心，收藏你的窗花。|Unfold and tap the heart to save your work.|開いてハートを押すと保存できます。|펼친 뒤 하트를 눌러 저장하세요.|Déplie et touche le cœur pour garder ta création.|Tippe nach dem Entfalten aufs Herz zum Speichern.|Despliega y toca el corazón para guardar.|Desdobre e toque no coração para salvar.',
    full:'作品册已满，请先移除一张|Album full. Remove a piece first.|作品帳がいっぱいです。1枚削除してください|작품집이 가득 찼어요. 한 장을 지워 주세요|Album plein. Retire une création.|Album voll. Entferne ein Bild.|Álbum lleno. Borra una obra.|Álbum cheio. Remova uma obra.',
    remove:'移除|Remove|削除|삭제|Retirer|Entfernen|Eliminar|Remover',
    confirm:'确定|Confirm|決定|확인|Confirmer|Bestätigen|Confirmar|Confirmar',
    clear:'换一张空白纸？|Start with a fresh sheet?|新しい紙にしますか？|새 종이로 바꿀까요?|Prendre une feuille vierge ?|Mit einem neuen Blatt anfangen?|¿Empezar con papel nuevo?|Usar uma folha nova?',
    drop:'从作品册移除？|Remove from album?|作品帳から削除しますか？|작품집에서 삭제할까요?|Retirer de l’album ?|Aus dem Album entfernen?|¿Quitar del álbum?|Remover do álbum?',
    replace:'替换自由剪纸草稿？|Replace the free cut draft?|自由作品の下書きを置き換えますか？|자유 오리기 초안을 바꿀까요?|Remplacer le brouillon libre ?|Freien Entwurf ersetzen?|¿Reemplazar el borrador libre?|Substituir o rascunho livre?',
    storage:'本机无法保存，请导出图片|Storage unavailable. Export your picture.|保存できません。画像を書き出してください|저장할 수 없어요. 이미지를 내보내세요|Stockage indisponible. Exporte ton image.|Speichern nicht möglich. Exportiere das Bild.|Sin almacenamiento. Exporta la imagen.|Sem armazenamento. Exporte a imagem.',
    how1:'从圆点沿虚线划到星星。剪掉的部分会沿折痕对称重复。|Trace from dot to star. Each cut repeats across the folds.|丸から星までなぞろう。折り目ごとに左右対称に切れるよ。|점에서 별까지 그리세요. 접힌 선마다 대칭으로 잘려요.|Va du point à l’étoile. Chaque coupe se reflète dans les plis.|Ziehe vom Punkt zum Stern. Jeder Schnitt spiegelt sich an den Falten.|Traza del punto a la estrella. Cada corte se refleja en los pliegues.|Trace do ponto até a estrela. Cada corte se reflete nas dobras.',
    how2:'每个剪口都要剪到。越接近目标，得到的小花越多。点眼睛可隐藏虚线。|Cut every detail. Closer matches earn more flowers. Tap the eye to hide guides.|全部の模様を切ろう。似ているほど花が増えるよ。目のボタンで点線を隠せます。|모든 부분을 오리세요. 비슷할수록 꽃이 늘어요. 눈을 누르면 안내선이 사라져요.|Découpe chaque détail. La précision rapporte des fleurs. L’œil masque les guides.|Schneide alle Details aus. Präzision bringt mehr Blumen. Das Auge verbirgt die Hilfslinien.|Corta cada detalle. La precisión da más flores. Toca el ojo para ocultar las guías.|Corte cada detalhe. Ganhe mais flores com precisão. Toque no olho para ocultar as guias.',
    how3:'自由剪纸时，沿边剪去较小的一片，或在纸内画圈挖孔。换个扇区数试试！|In free cut, snip off the smaller piece at an edge or draw a loop for a hole. Try changing the sector count!|自由に切るときは端の小さい方が落ちるよ。輪を描いて穴を開けたり、分割数を変えたりしてみよう。|자유 모드에서는 가장자리의 작은 조각이 잘려요. 고리를 그려 구멍을 내거나 조각 수를 바꿔 보세요.|En mode libre, le petit morceau du bord tombe. Trace une boucle pour un trou. Change le nombre de secteurs !|Im freien Spiel fällt das kleinere Randstück ab. Male Schlaufen für Löcher und ändere die Sektorzahl.|En modo libre se quita el trozo menor del borde. Dibuja un lazo para hacer un hueco. ¡Prueba más sectores!|No modo livre, o pedaço menor da borda cai. Desenhe um círculo para furar. Experimente mudar os setores!',
    colors:'朱红 橙黄 青绿 靛蓝 紫藤 玫瑰|Vermilion Amber Jade Indigo Wisteria Rose|朱 橙 翡翠 藍 藤 薔薇|주홍 호박 옥색 남색 보라 장미|Vermillon Ambre Jade Indigo Glycine Rose|Zinnober Bernstein Jade Indigo Lila Rosa|Bermellón Ámbar Jade Índigo Lila Rosa|Vermelho Âmbar Jade Índigo Lilás Rosa',
    names:'心花 春芽 铃兰 飞燕 星芒 水滴 相思 珠链 月牙 柳叶 风车 云朵 潮汐 锦鲤 花灯 山雀 霜星 如意 木棉 暖阳 冰晶 蝶影 初雪 团圆|Hearts Sprout Lily Swallow Sparks Dew Love Pearls Moon Willow Pinwheel Cloud Tide Koi Lantern Finch Frost Wishes Kapok Sun Crystal Wings Snow Reunion|心 若芽 鈴蘭 ツバメ 星 雫 恋 真珠 三日月 柳 風車 雲 波 鯉 灯籠 小鳥 霜 願い 木綿 陽 結晶 蝶 初雪 団らん|하트 새싹 은방울꽃 제비 별 이슬 사랑 진주 달 버들 바람개비 구름 물결 잉어 등불 새 서리 소원 목화 햇살 결정 나비 첫눈 만남|Cœurs Pousse Lys Hirondelle Étoile Rosée Amour Perles Lune Saule Moulin Nuage Marée Carpe Lanterne Pinson Givre Vœux Kapok Soleil Cristal Ailes Neige Union|Herzen Keim Lilie Schwalbe Sterne Tau Liebe Perlen Mond Weide Windrad Wolke Flut Koi Laterne Fink Reif Wünsche Kapok Sonne Kristall Flügel Schnee Einklang|Corazones Brote Lirio Ave Chispas Rocío Amor Perlas Luna Sauce Molino Nube Marea Koi Farol Pinzón Escarcha Deseos Ceiba Sol Cristal Alas Nieve Unión|Corações Broto Lírio Ave Faíscas Orvalho Amor Pérolas Lua Salgueiro Moinho Nuvem Maré Carpa Lanterna Tentilhão Geada Desejos Ceiba Sol Cristal Asas Neve União'
  };
  const messages={};
  BooplandI18n.languages.forEach(({code},i)=>{
    messages[code]=Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,v.split('|')[i]]));
  });
  BooplandI18n.register('paper-lace',messages);
})();
