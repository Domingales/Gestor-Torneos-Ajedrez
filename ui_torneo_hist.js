(function(){
  function open(tid){
    try {
      uiRouter.show("torneo_hist");
      render(tid);
      mostrarAvisoVisual("📜 Historial del torneo cargado correctamente");

      document.getElementById("btn-hist-volver").onclick = () => {
        try {
          const t = storage.loadTorneo(tid);
          const idx = t.rondas.findIndex(r => !r.cerrada);
          if (idx >= 0) {
            uiTorneoRonda.open(tid, idx);
            mostrarAvisoVisual(`↩️ Volviendo a la Ronda ${idx + 1}`);
          } else {
            uiTorneoTabla.open(tid);
            mostrarAvisoVisual("🏁 Volviendo a la Clasificación final");
          }
        } catch (e) {
          console.error(e);
          mostrarAvisoVisual("❌ Error al volver desde el historial", true);
        }
      };
    } catch (e) {
      console.error(e);
      mostrarAvisoVisual("❌ Error al abrir el historial del torneo", true);
    }
  }

  function render(tid){
    try {
      const t = storage.loadTorneo(tid);
      const cont = document.getElementById("historial-contenido");
      cont.innerHTML = "";

      if (!t?.rondas?.length) {
        cont.innerHTML = `<p class="muted">⚠️ No hay rondas registradas en este torneo.</p>`;
        mostrarAvisoVisual("⚠️ No hay rondas en el historial", true);
        return;
      }

      const repo = utils.keyBy(storage.getRepoParticipantes());

      t.rondas.forEach(r => {
        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `<h3>Ronda ${r.n} ${r.cerrada ? '✅' : ''}</h3>`;

        const tbl = document.createElement("table");
        tbl.className = "tabla";
        tbl.innerHTML = `
          <thead>
            <tr><th>Mesa</th><th>Blancas</th><th>Negras</th><th>Resultado</th></tr>
          </thead>
          <tbody></tbody>
        `;
        const tb = tbl.querySelector("tbody");

        r.partidas.forEach(p => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>${p.mesa}</td>
            <td>${nombre(repo[p.blancas])} <span class="badge">B</span></td>
            <td>${nombre(repo[p.negras])} <span class="badge">N</span></td>
            <td>${p.resultado || "—"}</td>
          `;
          tb.appendChild(tr);
        });

        div.appendChild(tbl);
        cont.appendChild(div);
      });

    } catch (e) {
      console.error(e);
      mostrarAvisoVisual("❌ Error al renderizar el historial", true);
    }
  }

  function nombre(p){ 
    return (p?.nombre || "") + (p?.apellidos ? " " + p.apellidos : ""); 
  }

  window.uiTorneoHist = { open };
})();
