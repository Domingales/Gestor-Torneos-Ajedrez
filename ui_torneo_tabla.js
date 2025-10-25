(function () {
  let tid = null;

  function open(torneoId) {
    tid = torneoId;
    uiRouter.show("torneo_tabla");
    render();
    bind();
  }

  function render() {
    try {
      const t = storage.loadTorneo(tid);
      const tabla = desempates.calcular(t);
      t.clasificacion = tabla;
      storage.saveTorneo(t);
      const repo = utils.keyBy(storage.getRepoParticipantes());
      const tbody = document.getElementById("tbody-tabla");
      tbody.innerHTML = "";

      tabla.forEach((row, i) => {
        const p = repo[row.pid];
        if (!p) return;

        const nombre = (p.nombre || "") + (p.apellidos ? " " + p.apellidos : "");
        const eloActual = (p.rating ?? p.elo ?? 1500).toFixed(0);
        const eloInicial = (p.elo ?? 1500).toFixed(0);
        const variacion = (p.rating != null && p.elo != null)
          ? (p.rating - p.elo)
          : 0;
        const deltaStr = variacion > 0
          ? `(+${variacion.toFixed(0)})`
          : variacion < 0
          ? `(${variacion.toFixed(0)})`
          : `(=)`;

        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${i + 1}</td>
          <td>${nombre}</td>
          <td>${row.puntos.toFixed(1)}</td>
          <td>${eloActual} <span class="muted">${deltaStr}</span></td>
          <td>${row.buchholz.toFixed(1)}</td>
          <td>${row.sonneborn.toFixed(1)}</td>
        `;
        tbody.appendChild(tr);
      });

      mostrarAvisoVisual("📊 Clasificación actualizada correctamente");
    } catch (e) {
      console.error(e);
      mostrarAvisoVisual("❌ Error al calcular la clasificación", true);
    }
  }

  function bind() {
    // 📤 Exportar torneo
    document.getElementById("btn-exportar-torneo").onclick = () => {
      try {
        exportImport.exportTorneo(tid);
        mostrarAvisoVisual("✅ Torneo exportado correctamente");
      } catch (e) {
        console.error(e);
        mostrarAvisoVisual("❌ Error al exportar el torneo", true);
      }
    };

    // ⬅️ Volver desde la tabla
    document.getElementById("btn-tabla-volver").onclick = () => {
      try {
        const t = storage.loadTorneo(tid);
        const idx = t.rondas.findIndex((r) => !r.cerrada);
        if (idx >= 0) {
          uiTorneoRonda.open(tid, idx);
          mostrarAvisoVisual(`↩️ Volviendo a la Ronda ${idx + 1}`);
        } else {
          uiRouter.show("torneos");
          mostrarAvisoVisual("🏁 No hay rondas abiertas — Volviendo a torneos");
        }
      } catch (e) {
        console.error(e);
        mostrarAvisoVisual("❌ Error al volver desde la tabla", true);
      }
    };

    // 🏆 Finalizar torneo
    document.getElementById("btn-finalizar-torneo").onclick = () => {
      const t = storage.loadTorneo(tid);
      if (t.rondas.some((r) => !r.cerrada)) {
        mostrarAvisoVisual("⚠️ Cierra todas las rondas antes de finalizar el torneo", true);
        return;
      }

      dialogs.confirm(
        "¿Finalizar el torneo? Se mostrará la clasificación final y pasará a Terminados.",
        () => {
          try {
            t.estado = "terminado";
            t.finalizadoEn = new Date().toISOString();
            storage.saveTorneo(t);
            uiTorneosList.render();
            uiRouter.show("torneos");
            mostrarAvisoVisual("🏁 Torneo finalizado correctamente — movido a Terminados");
          } catch (e) {
            console.error(e);
            mostrarAvisoVisual("❌ Error al finalizar el torneo", true);
          }
        }
      );
    };
  }

  window.uiTorneoTabla = { open };
})();
