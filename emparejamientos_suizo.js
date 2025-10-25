(function(){

  // ===================================================
  // 🔹 GENERADOR DE RONDAS PARA TORNEO SUIZO
  // ===================================================
  // Estrategia: agrupar jugadores por puntos, emparejar evitando repetidos.
  // Si no es posible, "flotar" a jugadores al grupo siguiente.

  function generarRonda(torneo) {
    // ⚙️ Verificar límite de rondas
    const numActual = torneo.rondas.length;
    const maxRondas = torneo.config?.rondas || Infinity;
    if (numActual >= maxRondas) {
      mostrarAvisoVisual(`⛔ Límite de rondas alcanzado (${maxRondas}). No se generan más.`, true);
      console.warn(`⛔ Límite de rondas alcanzado (${maxRondas}). No se generan más.`);
      return null;
    }

    const puntos = calcPuntos(torneo);
    const yaJugados = mapaEnfrentamientos(torneo);
    const vivos = torneo.participantes.slice();

    // Agrupar jugadores por puntuación actual
    const grupos = agruparPorPuntos(vivos, puntos);

    const parejas = [];

    // ===================================================
    // 🔸 Emparejamientos dentro de cada grupo
    // ===================================================
    for (let gi = 0; gi < grupos.length; gi++) {
      const g = grupos[gi];
      let pool = g.slice();

      while (pool.length >= 2) {
        const a = pool.shift();
        // Buscar oponente que no haya jugado contra 'a'
        const candidato = pool.find(b => !yaJugados[a]?.has(b));
        if (!candidato) {
          // Flotar jugador al siguiente grupo si es posible
          if (gi + 1 < grupos.length) {
            grupos[gi + 1].unshift(a);
            continue;
          }
          // Si no hay opciones, emparejar con el primero aunque repita
          const b = pool.shift();
          parejas.push({ a, b });
        } else {
          // Emparejar y eliminar al candidato del pool
          pool.splice(pool.indexOf(candidato), 1);
          parejas.push({ a, b: candidato });
        }
      }

      // Si queda un jugador libre en el grupo
      if (pool.length === 1) {
        const a = pool[0];
        const next = grupos[gi + 1];
        if (next && next.length) {
          const b = next.shift();
          parejas.push({ a, b });
        } else {
          // BYE (descanso automático)
          parejas.push({ a, b: null });
        }
      }
    }

    // ===================================================
    // 🎨 Asignar colores (usando colorManager)
    // ===================================================
    const partidas = [];
    parejas.forEach(pair => {
      if (pair.b === null) return; // bye → sin partida

      const res = colorManager.chooseColors(
        { a: pair.a, b: pair.b },
        torneo.rondas.length,
        torneo.colorHist
      );

      partidas.push(modelos.Partida({
        mesa: partidas.length + 1,
        blancas: res.blancas,
        negras: res.negras
      }));
    });

    // Crear la nueva ronda
    const nuevaRonda = modelos.Ronda({ n: numActual + 1, partidas });

    // ===================================================
    // 🧾 Mensajes informativos
    // ===================================================
    const restantes = maxRondas - (numActual + 1);
    const mensaje = `✅ Ronda ${numActual + 1}/${maxRondas} generada correctamente. Restan ${restantes >= 0 ? restantes : 0}.`;

    // Consola
    console.log(mensaje);
    console.table(
      partidas.map(p => ({
        Mesa: p.mesa,
        Blancas: p.blancas,
        Negras: p.negras
      }))
    );

    // Pantalla
    mostrarAvisoVisual(mensaje);

    return nuevaRonda;
  }

  // ===================================================
  // 🔹 Funciones auxiliares
  // ===================================================

  function calcPuntos(torneo) {
    const P = {};
    torneo.participantes.forEach(pid => P[pid] = 0);
    torneo.rondas.forEach(r => {
      r.partidas.forEach(p => {
        P[p.blancas] += reglasPuntuacion.puntos(torneo.config, p.resultado, "B");
        P[p.negras] += reglasPuntuacion.puntos(torneo.config, p.resultado, "N");
      });
    });
    return P;
  }

  function mapaEnfrentamientos(torneo) {
    const M = {};
    torneo.participantes.forEach(pid => M[pid] = new Set());
    torneo.rondas.forEach(r => {
      r.partidas.forEach(p => {
        M[p.blancas].add(p.negras);
        M[p.negras].add(p.blancas);
      });
    });
    return M;
  }

  function agruparPorPuntos(pids, puntos) {
    const map = {};
    pids.forEach(pid => {
      const pt = puntos[pid] || 0;
      const k = pt.toFixed(2);
      map[k] = map[k] || [];
      map[k].push(pid);
    });
    const keys = Object.keys(map)
      .map(parseFloat)
      .sort((a, b) => b - a); // grupos descendentes por puntos
    return keys.map(k => map[k.toFixed(2)]);
  }

  // ===================================================
  // 🔔 Aviso visual en pantalla
  // ===================================================
  function mostrarAvisoVisual(texto, esError = false) {
    let aviso = document.getElementById("aviso-ronda");
    if (!aviso) {
      aviso = document.createElement("div");
      aviso.id = "aviso-ronda";
      aviso.style.position = "fixed";
      aviso.style.top = "14px";
      aviso.style.left = "50%";
      aviso.style.transform = "translateX(-50%)";
      aviso.style.padding = "12px 18px";
      aviso.style.borderRadius = "12px";
      aviso.style.fontSize = "0.95rem";
      aviso.style.fontWeight = "600";
      aviso.style.boxShadow = "0 4px 12px rgba(0,0,0,0.35)";
      aviso.style.zIndex = "9999";
      aviso.style.transition = "opacity .5s ease";
      aviso.style.maxWidth = "90vw";
      aviso.style.textAlign = "center";
      aviso.style.pointerEvents = "none";
      document.body.appendChild(aviso);
    }

    aviso.textContent = texto;
    aviso.style.background = esError ? "rgba(239,68,68,0.9)" : "rgba(34,197,94,0.9)";
    aviso.style.color = "#fff";
    aviso.style.opacity = "1";

    setTimeout(() => {
      aviso.style.opacity = "0";
    }, 4000);
  }

  // ===================================================
  // Exportación global
  // ===================================================
  window.emparejamientosSuizo = { generarRonda };

})();
