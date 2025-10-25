(function(){
  function puedeCerrarRonda(torneo, rondaIdx){
    const r = torneo.rondas[rondaIdx];
    if(!r) return false;
    for(const p of r.partidas){
      if(!p.resultado) return false;
    }
    return !r.cerrada;
  }
  function puedeCrearNuevaRonda(torneo){
    if(!torneo.rondas.length) return true;
    const last = torneo.rondas[torneo.rondas.length-1];
    return last.cerrada===true;
  }
  window.validacion = { puedeCerrarRonda, puedeCrearNuevaRonda };
})();
