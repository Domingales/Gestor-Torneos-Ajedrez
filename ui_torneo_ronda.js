(function () {
  let tid = null, idx = 0;

  // === Abre la vista de ronda ===
  function open(torneoId, rondaIdx) {
    tid = torneoId;
    idx = rondaIdx;
    uiRouter.show("torneo_ronda");
    render();
  }

  // === Renderiza la ronda actual ===
  function render() {
    const t = storage.loadTorneo(tid);
    const r = t.rondas[idx];

    const totalPlan =
      t.tipo === "suizo"
        ? t.config?.rondas ?? t.rondas.length
        : t.rondas.length;

    document.getElementById("hdr-ronda").textContent =
      `Ronda ${r.n} / ${totalPlan} — ${t.nombre}`;

    const repo = utils.keyBy(storage.getRepoParticipantes());
    const tbody = document.getElementById("tbody-ronda");
    tbody.innerHTML = "";

    r.partidas.forEach((p) => {
      const tr = document.createElement("tr");
      const sel = `<select data-res="${p.mesa}">
        <option value="">—</option>
        <option value="1-0"${p.resultado === "1-0" ? " selected" : ""}>1-0</option>
        <option value="0-1"${p.resultado === "0-1" ? " selected" : ""}>0-1</option>
        <option value="½-½"${p.resultado === "½-½" ? " selected" : ""}>½-½</option>
      </select>`;
      tr.innerHTML = `
        <td>${p.mesa}</td>
        <td>${nombre(repo[p.blancas])} <span class="badge">B</span></td>
        <td>${nombre(repo[p.negras])} <span class="badge">N</span></td>
        <td>${sel}</td>`;
      tbody.appendChild(tr);
    });

    document.getElementById("btn-guardar-ronda").onclick = guardarParciales;
    document.getElementById("btn-cerrar-ronda").onclick = cerrarRonda;
    document.getElementById("btn-volver-torneo").onclick = () =>
      uiTorneosList.render() || uiRouter.show("torneos");
    document.getElementById("btn-ir-tabla").onclick = () => uiTorneoTabla.open(tid);
    document.getElementById("btn-ir-hist").onclick = () => uiTorneoHist.open(tid);
  }

  function nombre(p) {
    return (p?.nombre || "") + (p?.apellidos ? " " + p.apellidos : "");
  }

  // === Guarda resultados parciales ===
  function guardarParciales() {
    const t = storage.loadTorneo(tid);
    const r = t.rondas[idx];
    r.partidas.forEach((p) => {
      const el = document.querySelector(`[data-res="${p.mesa}"]`);
      const val = el?.value || "";
      p.resultado = val || null;
      p.puntosBlancas = reglasPuntuacion.puntos(t.config, p.resultado, "B");
      p.puntosNegras = reglasPuntuacion.puntos(t.config, p.resultado, "N");
    });
    storage.saveTorneo(t);
    mostrarAvisoVisual("✅ Parciales guardados correctamente");
  }

  // === Cierra ronda y actualiza Elo ===
  function cerrarRonda() {
    const t = storage.loadTorneo(tid);
    if (!validacion.puedeCerrarRonda(t, idx)) {
      alert("Completa todos los resultados antes de cerrar la ronda.");
      return;
    }

    const r = t.rondas[idx];
    r.cerrada = true;
    r.fechaCierre = new Date().toISOString();

    const repo = storage.getRepoParticipantes();
    const keyById = utils.keyBy(repo);
    const cambiosElo = [];

    // Recorremos cada partida
    r.partidas.forEach((p) => {
      if (!p.resultado) return;
      const jugadorB = keyById[p.blancas];
      const jugadorN = keyById[p.negras];
      if (!jugadorB || !jugadorN) return;

      const ratingAntesB = jugadorB.rating ?? 1500;
      const ratingAntesN = jugadorN.rating ?? 1500;

      let resultadoA = 0.5;
      if (p.resultado === "1-0") resultadoA = 1;
      else if (p.resultado === "0-1") resultadoA = 0;

      // Actualizar Elo
      eloManager.actualizar(jugadorB, jugadorN, resultadoA);

      const deltaB = jugadorB.rating - ratingAntesB;
      const deltaN = jugadorN.rating - ratingAntesN;

      // 🧾 Guardar historial individual de Elo
      guardarHistorialElo(jugadorB, t.nombre, r.n, deltaB);
      guardarHistorialElo(jugadorN, t.nombre, r.n, deltaN);

      cambiosElo.push({
        blancas: jugadorB.nombre,
        negras: jugadorN.nombre,
        deltaB,
        deltaN,
      });
    });

    storage.setRepoParticipantes(Object.values(keyById));

    if (cambiosElo.length) mostrarCambiosElo(cambiosElo);

    // === Generar siguiente ronda si corresponde ===
    if (t.tipo === "suizo") {
      const maxRondas = parseInt(t.config?.rondas ?? 5);
      const jugadasOCerradas = t.rondas.filter((rr) => rr.cerrada).length;

      if (jugadasOCerradas < maxRondas) {
        const next = emparejamientosSuizo.generarRonda(t);
        if (next.partidas.length) {
          t.rondas.push(next);
          next.partidas.forEach((p) => {
            colorManager.pushColor(t, p.blancas, "B");
            colorManager.pushColor(t, p.negras, "N");
          });
        }
      } else {
        mostrarAvisoVisual(`🏁 Torneo completado (${maxRondas} rondas).`);
      }
    }

    storage.saveTorneo(t);

    const nextIdx = t.rondas.findIndex((rr) => rr.cerrada === false);
    if (nextIdx >= 0) open(t.id, nextIdx);
    else uiTorneoTabla.open(t.id);
  }

  // === Guarda el historial de Elo del jugador ===
  function guardarHistorialElo(jugador, torneo, ronda, delta) {
    if (!jugador.historialElo) jugador.historialElo = [];
    jugador.historialElo.push({
      fecha: new Date().toISOString(),
      torneo,
      ronda,
      delta,
      nuevoElo: jugador.rating,
    });
  }

  // === Muestra visualmente los cambios de Elo ===
  function mostrarCambiosElo(cambios) {
    const box = document.createElement("div");
    box.style.position = "fixed";
    box.style.bottom = "20px";
    box.style.left = "50%";
    box.style.transform = "translateX(-50%)";
    box.style.background = "rgba(17,24,39,0.95)";
    box.style.color = "white";
    box.style.padding = "14px 20px";
    box.style.borderRadius = "12px";
    box.style.boxShadow = "0 4px 20px rgba(0,0,0,0.4)";
    box.style.zIndex = "9999";
    box.style.fontFamily = "system-ui, sans-serif";
    box.style.fontSize = "0.9rem";
    box.style.maxWidth = "90vw";
    box.style.textAlign = "left";
    box.style.lineHeight = "1.5";

    let html = `<b>📈 Cambios de Elo:</b><br>`;
    cambios.forEach((c) => {
      const s1 = c.deltaB >= 0 ? `+${c.deltaB}` : `${c.deltaB}`;
      const s2 = c.deltaN >= 0 ? `+${c.deltaN}` : `${c.deltaN}`;
      html += `• ${c.blancas} (${s1}) — ${c.negras} (${s2})<br>`;
    });
    box.innerHTML = html;

    document.body.appendChild(box);
    setTimeout(() => {
      box.style.opacity = "0";
      setTimeout(() => box.remove(), 2000);
    }, 5000);
  }

  window.uiTorneoRonda = { open };
})();
