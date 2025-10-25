(function(){
  function Participante({id, nombre, apellidos="", elo=null, plataforma=""}){
    return { id: id || utils.uid("p"), nombre, apellidos, elo, plataforma };
  }
  function Partida({mesa, blancas, negras}){
    return { mesa, blancas, negras, resultado: null, puntosBlancas: 0, puntosNegras: 0 };
  }
  function Ronda({n, partidas}){
    return { n, partidas, cerrada: false, fechaCierre: null };
  }
  function Torneo({id, nombre, fecha, tipo, participantes, config}){
    return {
      id: id || utils.uid("t"),
      nombre, fecha, tipo,
      estado: "activo",
      participantes: participantes.slice(),
      config: utils.deepCopy(config),
      rondas: [],
      clasificacion: [],
      colorHist: {}, // pid -> ["B","N",...]
      historial: [],
      finalizadoEn: null
    };
  }
  window.modelos = { Participante, Partida, Ronda, Torneo };
})();
