// ============================================================
// 🏆 UI_TORNEO_RESUMEN.JS — Resumen final de torneos terminados
// ============================================================

(function () {
  let tid = null;

  // === Abre el resumen de un torneo terminado ===
  function open(torneoId) {
    tid = torneoId;
    uiRouter.show("torneo_resumen");
    render(torneoId);
    bind();
  }

  // === Render principal ===
  function render(tid) {
    const t = storage.loadTorneo(tid);
    if (!t) return;

    const repo = utils.keyBy(storage.getRepoParticipantes());
    renderClasificacion(t, repo);
    renderRondas(t, repo);
    renderDetalles(t, repo);
  }

  // === Render de pestaña "Clasificación" ===
  function renderClasificacion(t, repo) {
    const cont = document.getElementById("res-clasif");
    cont.innerHTML = "";
    const tabla = desempates.calcular(t);
    if (!tabla.length) {
      cont.innerHTML = `<p class="muted">No hay datos de clasificación.</p>`;
      return;
    }

    const table = document.createElement("table");
    table.className = "tabla";
    table.innerHTML = `
      <thead><tr>
        <th>#</th><th>Jugador</th><th>Puntos</th>
        <th>Buchholz</th><th>Sonneborn</th>
      </tr></thead>
      <tbody>
        ${tabla
          .map(
            (row, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${nombre(repo[row.pid])}</td>
            <td>${row.puntos.toFixed(1)}</td>
            <td>${row.buchholz.toFixed(1)}</td>
            <td>${row.sonneborn.toFixed(1)}</td>
          </tr>`
          )
          .join("")}
      </tbody>`;
    cont.appendChild(table);
  }

  // === Render de pestaña "Rondas" ===
  function renderRondas(t, repo) {
    const cont = document.getElementById("res-rondas");
    cont.innerHTML = "";
    if (!t.rondas || !t.rondas.length) {
      cont.innerHTML = `<p class="muted">No hay rondas registradas.</p>`;
      return;
    }

    t.rondas.forEach((r) => {
      const div = document.createElement("div");
      div.className = "card";
      div.innerHTML = `<h3>Ronda ${r.n} ${r.cerrada ? "✅" : ""}</h3>`;
      const tbl = document.createElement("table");
      tbl.className = "tabla";
      tbl.innerHTML = `
        <thead><tr><th>Mesa</th><th>Blancas</th><th>Negras</th><th>Resultado</th></tr></thead>
        <tbody>
          ${r.partidas
            .map(
              (p) => `
            <tr>
              <td>${p.mesa}</td>
              <td>${nombre(repo[p.blancas])} <span class="badge">B</span></td>
              <td>${nombre(repo[p.negras])} <span class="badge">N</span></td>
              <td>${p.resultado || "—"}</td>
            </tr>`
            )
            .join("")}
        </tbody>`;
      div.appendChild(tbl);
      cont.appendChild(div);
    });
  }

  // === Render de pestaña "Detalles del torneo" ===
  function renderDetalles(t, repo) {
    const cont = document.getElementById("res-detalles");
    const participantes = t.participantes.map(pid => nombre(repo[pid])).join(", ");

    cont.innerHTML = `
      <div class="card">
        <h3>Información general</h3>
        <p><strong>Nombre:</strong> ${t.nombre}</p>
        <p><strong>Fecha:</strong> ${t.fecha}</p>
        <p><strong>Tipo:</strong> ${t.tipo}</p>
        <p><strong>Estado:</strong> ${t.estado}</p>
        <p><strong>Rondas jugadas:</strong> ${t.rondas?.length ?? 0}</p>
        <p><strong>Puntuación:</strong> 
          ${t.config?.puntuacion?.W ?? 1} / 
          ${t.config?.puntuacion?.D ?? 0.5} / 
          ${t.config?.puntuacion?.L ?? 0} 
          (Victoria / Empate / Derrota)
        </p>
      </div>
      <div class="card">
        <h3>Participantes</h3>
        <p>${participantes || "No hay participantes registrados."}</p>
      </div>
    `;
  }

  // === Exportación a Excel ===
  function exportarExcel() {
    const t = storage.loadTorneo(tid);
    if (!t) return alert("Error al cargar torneo.");

    const repo = utils.keyBy(storage.getRepoParticipantes());
    const wb = XLSX.utils.book_new();

    // Clasificación
    const tabla = desempates.calcular(t).map((row, i) => ({
      Posición: i + 1,
      Jugador: nombre(repo[row.pid]),
      Puntos: row.puntos,
      Buchholz: row.buchholz,
      Sonneborn: row.sonneborn,
    }));
    const wsClasif = XLSX.utils.json_to_sheet(tabla);
    XLSX.utils.book_append_sheet(wb, wsClasif, "Clasificación");

    // Rondas
    const filasRondas = [];
    t.rondas.forEach((r) => {
      r.partidas.forEach((p) => {
        filasRondas.push({
          Ronda: r.n,
          Mesa: p.mesa,
          Blancas: nombre(repo[p.blancas]),
          Negras: nombre(repo[p.negras]),
          Resultado: p.resultado || "—",
        });
      });
    });
    const wsRondas = XLSX.utils.json_to_sheet(filasRondas);
    XLSX.utils.book_append_sheet(wb, wsRondas, "Rondas");

    // Detalles
    const wsDetalles = XLSX.utils.json_to_sheet([
      { Campo: "Nombre", Valor: t.nombre },
      { Campo: "Fecha", Valor: t.fecha },
      { Campo: "Tipo", Valor: t.tipo },
      { Campo: "Estado", Valor: t.estado },
      { Campo: "Rondas", Valor: t.rondas?.length ?? 0 },
      {
        Campo: "Puntuación (W/D/L)",
        Valor: `${t.config?.puntuacion?.W ?? 1}/${t.config?.puntuacion?.D ?? 0.5}/${t.config?.puntuacion?.L ?? 0}`,
      },
      {
        Campo: "Participantes",
        Valor: t.participantes.map(pid => nombre(repo[pid])).join(", "),
      },
    ]);
    XLSX.utils.book_append_sheet(wb, wsDetalles, "Detalles");

    // Guardar con nombre del torneo
    const nombreArchivo = (t.nombre || "Torneo").replace(/\s+/g, "_") + ".xlsx";
    XLSX.writeFile(wb, nombreArchivo);
  }

  // === Enlaces de botones y pestañas ===
  function bind() {
    document.getElementById("btn-volver-resumen").onclick = () => {
      uiRouter.show("torneos");
      uiTorneosList.render();
    };
    document.getElementById("btn-exportar-excel").onclick = exportarExcel;

    // Pestañas
    document.querySelectorAll("#view-torneo-resumen .tab").forEach((btn) => {
      btn.onclick = () => {
        const tab = btn.getAttribute("data-tab");
        document.querySelectorAll("#view-torneo-resumen .tab").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        document.querySelectorAll("#view-torneo-resumen .tabview").forEach(div => div.classList.add("hidden"));
        document.getElementById(tab).classList.remove("hidden");
      };
    });
  }

  // === Helper nombre jugador ===
  function nombre(p) {
    return (p?.nombre || "") + (p?.apellidos ? " " + p.apellidos : "");
  }

  // Exportar al global
  window.uiTorneoResumen = { open };
})();
