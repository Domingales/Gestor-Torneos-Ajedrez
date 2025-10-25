(function(){
  function puntos(config, resultado, color="B"){
    const P = config?.puntuacion || {W:1,D:0.5,L:0};
    if(!resultado) return 0;
    if(resultado==="1-0") return color==="B"? P.W : P.L;
    if(resultado==="0-1") return color==="B"? P.L : P.W;
    if(resultado==="½-½" || resultado==="1/2-1/2") return P.D;
    return 0;
  }
  window.reglasPuntuacion = { puntos };
})();
