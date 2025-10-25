// ==========================================================
// ♟️ ELO_MANAGER.JS — Sistema simplificado de rating tipo Lichess
// ==========================================================

(function () {

  // Valores iniciales recomendados
  const ELO_INICIAL = 1500;
  const RD_INICIAL = 350;
  const RD_MINIMO = 50;
  const FACTOR_BASE = 32; // similar a K en Elo clásico

  // === Inicializa jugador nuevo ===
  function inicializarJugador(jugador) {
    if (jugador.rating == null) jugador.rating = ELO_INICIAL;
    if (jugador.rd == null) jugador.rd = RD_INICIAL;
    return jugador;
  }

  // === Calcula expectativa de victoria ===
  function expectativa(rA, rB) {
    return 1 / (1 + Math.pow(10, (rB - rA) / 400));
  }

  // === Actualiza rating después de una partida ===
  function actualizar(jugadorA, jugadorB, resultadoA) {
    // resultadoA: 1 = gana A, 0.5 = empate, 0 = pierde A
    inicializarJugador(jugadorA);
    inicializarJugador(jugadorB);

    const rA = jugadorA.rating;
    const rB = jugadorB.rating;

    const E_A = expectativa(rA, rB);
    const E_B = 1 - E_A;

    const sA = resultadoA;
    const sB = 1 - sA;

    // K dinámico según RD
    const kA = FACTOR_BASE * (jugadorA.rd / RD_INICIAL);
    const kB = FACTOR_BASE * (jugadorB.rd / RD_INICIAL);

    // Actualizar rating
    jugadorA.rating = Math.round(rA + kA * (sA - E_A));
    jugadorB.rating = Math.round(rB + kB * (sB - E_B));

    // Actualizar RD (más partidas → más confianza → menor RD)
    jugadorA.rd = Math.max(jugadorA.rd * 0.9, RD_MINIMO);
    jugadorB.rd = Math.max(jugadorB.rd * 0.9, RD_MINIMO);
  }

  // === Devuelve cambios estimados sin aplicarlos (útil para vista previa) ===
  function estimarCambio(jugadorA, jugadorB, resultadoA) {
    const cloneA = { ...jugadorA };
    const cloneB = { ...jugadorB };
    actualizar(cloneA, cloneB, resultadoA);
    return {
      deltaA: cloneA.rating - jugadorA.rating,
      deltaB: cloneB.rating - jugadorB.rating
    };
  }

  // Exportar al global
  window.eloManager = { inicializarJugador, actualizar, estimarCambio };

})();
