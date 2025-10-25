(function(){

  // =============================================
  // 🔹 GENERADOR DE CALENDARIO "TODOS CONTRA TODOS"
  // =============================================

  function generarCalendario(pids, torneo){
    const n0 = pids.length;
    let jugadores = pids.slice();
    let addedBye = false;

    // Si hay número impar de jugadores, añadimos un "bye"
    if (jugadores.length % 2 === 1) {
      jugadores.push("__BYE__");
      addedBye = true;
    }

    const n = jugadores.length;
    const totalRondas = n - 1; // número máximo teórico (Round Robin)

    // ⚙️ Determinar cuántas rondas se deben generar
    const rondasDeseadas = Math.min(torneo.config?.rondas || totalRondas, totalRondas);

    // Clonamos jugadores: el primero es fijo y el resto rotan
    const arr = jugadores.slice();
    const fijo = arr[0];
    const rot = arr.slice(1);

    const out = [];

    for (let r = 0; r < rondasDeseadas; r++) {
      const parejas = [];
      const round = [fijo].concat(rot);

      // Emparejamiento por método de espejo
      for (let i = 0; i < n / 2; i++) {
        const a = round[i];
        const b = round[n - 1 - i];
        if (a === "__BYE__" || b === "__BYE__") continue;
        parejas.push({ a, b });
      }

      // 🎯 Asignar colores
      const partidas = [];
      parejas.forEach(pair => {
        let B, N;
        if (r === 0) {
          // Primera ronda → color aleatorio
          if (Math.random() < 0.5) { 
            B = pair.a; N = pair.b;
          } else { 
            B = pair.b; N = pair.a;
          }
        } else {
          // Rondas posteriores → usar gestor de colores
          const res = colorManager.chooseColors(pair, r, torneo.colorHist);
          B = res.blancas; N = res.negras;
        }

        partidas.push(modelos.Partida({
          mesa: partidas.length + 1,
          blancas: B,
          negras: N
        }));
      });

      // Añadir la ronda generada al torneo
      const ronda = modelos.Ronda({ n: r + 1, partidas });
      out.push(ronda);

      // 🔄 Rotar jugadores (método Berger)
      rot.unshift(rot.pop());

      // 🧾 Mensaje informativo visual + consola
      const restantes = rondasDeseadas - (r + 1);
      const mensaje = `✅ Ronda ${r + 1}/${rondasDeseadas} generada correctamente. Restan ${restantes >= 0 ? restantes : 0}.`;
      console.log(mensaje);
      console.table(
        partidas.map(p => ({
          Mesa: p.mesa,
          Blancas: p.blancas,
          Negras: p.negras
        }))
      );
      mostrarAvisoVisual(mensaje);
    }

    return out;
  }

  // ===================================================
  // 🔔 Aviso visual reutilizable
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
  // 🌐 Exportar al objeto global
  // ===================================================
  window.emparejamientosLiga = { generarCalendario };

})();
