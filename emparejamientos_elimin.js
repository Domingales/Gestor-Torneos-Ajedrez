(function(){
  // Crea cuadro inicial; si no potencia de 2, asigna byes a cabezas
  function generarCuadro(pids){
    let n = 1; while(n<pids.length) n*=2;
    const slots = new Array(n).fill(null);
    const orden = utils.shuffle(pids);
    // Colocar aleatorio
    for(let i=0;i<orden.length;i++) slots[i]=orden[i];
    return { ronda:1, slots, resultados:{} }; // resultados: "i-vs-j" -> ganadorIndex
  }

  // Genera partidas de la ronda actual a partir del cuadro
  function partidasDeCuadro(cuadro){
    const parts=[];
    for(let i=0;i<cuadro.slots.length;i+=2){
      const a=cuadro.slots[i], b=cuadro.slots[i+1];
      if(a && b) parts.push({a,b});
      else if(a && !b) parts.push({a, b:null}); // bye
      else if(!a && b) parts.push({a:null, b}); // bye
    }
    return parts;
  }

  // Avanza de ronda con ganadores (asumiendo resultados ya resueltos)
  function siguienteRonda(cuadro, ganadores){
    const next = [];
    for(const g of ganadores) next.push(g);
    while(next.length%2!==0) next.push(null);
    cuadro.slots = next;
    cuadro.ronda += 1;
    cuadro.resultados = {};
    return cuadro;
  }

  window.emparejamientosElimin = { generarCuadro, partidasDeCuadro, siguienteRonda };
})();
