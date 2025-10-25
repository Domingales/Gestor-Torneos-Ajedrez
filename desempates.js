(function(){
  function calcular(torneo){
    // Construye tabla base
    const base = torneo.participantes.map(pid=>{
      const puntos = totalPuntosJugador(torneo, pid);
      return { pid, puntos, buchholz:0, sonneborn:0 };
    });
    // Buchholz/Sonneborn
    base.forEach(row=>{
      const rivales = rivalesDe(torneo, row.pid);
      row.buchholz = rivales.reduce((s,rv)=> s + totalPuntosJugador(torneo, rv), 0);
      row.sonneborn = sonnebornJugador(torneo, row.pid);
    });
    // Orden
    base.sort((a,b)=>{
      if(b.puntos!==a.puntos) return b.puntos-a.puntos;
      if(b.buchholz!==a.buchholz) return b.buchholz-a.buchholz;
      if(b.sonneborn!==a.sonneborn) return b.sonneborn-a.sonneborn;
      return 0;
    });
    return base;
  }

  function totalPuntosJugador(torneo, pid){
    let pts=0;
    torneo.rondas.forEach(r=>{
      r.partidas.forEach(p=>{
        if(p.blancas===pid) pts+= reglasPuntuacion.puntos(torneo.config, p.resultado, "B");
        if(p.negras===pid) pts+= reglasPuntuacion.puntos(torneo.config, p.resultado, "N");
      });
    });
    return pts;
  }
  function rivalesDe(torneo, pid){
    const R=new Set();
    torneo.rondas.forEach(r=>{
      r.partidas.forEach(p=>{
        if(p.blancas===pid) R.add(p.negras);
        if(p.negras===pid) R.add(p.blancas);
      });
    });
    return [...R];
  }
  function sonnebornJugador(torneo, pid){
    let s=0;
    torneo.rondas.forEach(r=>{
      r.partidas.forEach(p=>{
        if(p.blancas===pid && p.resultado){
          if(p.resultado==="1-0") s+= totalPuntosJugador(torneo, p.negras);
          if(p.resultado==="½-½"||p.resultado==="1/2-1/2") s+= totalPuntosJugador(torneo, p.negras)/2;
        }
        if(p.negras===pid && p.resultado){
          if(p.resultado==="0-1") s+= totalPuntosJugador(torneo, p.blancas);
          if(p.resultado==="½-½"||p.resultado==="1/2-1/2") s+= totalPuntosJugador(torneo, p.blancas)/2;
        }
      });
    });
    return s;
  }

  window.desempates = { calcular };
})();
