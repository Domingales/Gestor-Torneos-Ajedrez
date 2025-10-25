(function(){
  // Inicializa el historial de colores de cada participante
  function initColorHist(torneo){
    torneo.participantes.forEach(pid=>{
      if(!torneo.colorHist[pid]) torneo.colorHist[pid]=[];
    });
  }

  // Devuelve el balance de colores: +1 por blancas, -1 por negras
  function balance(hist){ 
    return hist.reduce((s,c)=>s + (c==="B"?1:-1), 0);
  }

  // Último color jugado (o null si no hay historial)
  function lastColor(hist){ 
    return hist.length ? hist[hist.length-1] : null; 
  }

  // Decide blancas/negras para un par teniendo en cuenta historial y ronda
  function chooseColors(pair, rondaIndex, colorHist){
    const ha = colorHist[pair.a] || [], 
          hb = colorHist[pair.b] || [];

    // 🔹 Si es la primera ronda → asignación aleatoria de colores
    if (rondaIndex === 0) {
      if (Math.random() < 0.5) {
        return { blancas: pair.a, negras: pair.b };
      } else {
        return { blancas: pair.b, negras: pair.a };
      }
    }

    // 🔹 Para las demás rondas → usar reglas de equilibrio
    const la = lastColor(ha), lb = lastColor(hb);
    const ba = balance(ha), bb = balance(hb);

    const opts = [
      {B:pair.a, N:pair.b, score: scoreAssign("B","N",la,lb,ba,bb)},
      {B:pair.b, N:pair.a, score: scoreAssign("N","B",la,lb,ba,bb)}
    ].sort((x,y)=>y.score-x.score);

    return { blancas: opts[0].B, negras: opts[0].N };
  }

  // Calcula la "puntuación" de la asignación en función de historial
  function scoreAssign(colA, colB, la, lb, ba, bb){
    let s=0;
    // preferir alternancia respecto a la anterior
    if(la && la!==colA) s+=2; 
    if(lb && lb!==colB) s+=2;

    // acercar balance a 0 (igualar cantidad de blancas y negras)
    const nba = ba + (colA==="B"?1:-1);
    const nbb = bb + (colB==="B"?1:-1);
    s += (2 - Math.abs(nba)) + (2 - Math.abs(nbb));

    // evitar tres partidas seguidas con el mismo color
    if(la===colA) s-=1;
    if(lb===colB) s-=1;

    return s;
  }

  // Guarda el color jugado por un participante en el historial
  function pushColor(torneo, pid, color){
    torneo.colorHist[pid] = torneo.colorHist[pid] || [];
    torneo.colorHist[pid].push(color);
  }

  // Exportar funciones al objeto global
  window.colorManager = { initColorHist, chooseColors, pushColor };
})();
