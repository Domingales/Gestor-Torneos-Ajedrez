(function(){
  function render(){
    const contAct = document.getElementById("lista-activos");
    const contTer = document.getElementById("lista-terminados");
    const mf = storage.getManifest();
    contAct.innerHTML = tarjetas(mf.filter(m=>m.estado==="activo"));
    contTer.innerHTML = tarjetas(mf.filter(m=>m.estado==="terminado"));
    bindCards(contAct); 
    bindCards(contTer);
  }

  function tarjetas(list){
    if(!list.length) return `<p class="muted">No hay torneos.</p>`;
    return `<div class="grid">` + list.map(m=>`
      <div class="card">
        <h3>${m.nombre}</h3>
        <div class="badge">${m.estado}</div>
        <div class="muted">${m.fecha||""}</div>
        <div class="actions">
          <button class="btn" data-ed="${m.id}">Abrir/Editar</button>
          <button class="btn" data-dup="${m.id}">Duplicar</button>
          <button class="btn danger" data-del="${m.id}">Eliminar</button>
        </div>
      </div>
    `).join("") + `</div>`;
  }

  function bind(){
    document.querySelectorAll(".tab").forEach(t=>{
      t.onclick=()=>{
        document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));
        t.classList.add("active");
        const tab = t.getAttribute("data-tab");
        document.getElementById("lista-activos").classList.toggle("hidden", tab!=="activos");
        document.getElementById("lista-terminados").classList.toggle("hidden", tab!=="terminados");
      };
    });
    document.getElementById("btn-crear-torneo").onclick=()=> uiTorneoConfig.openNew();
  }

  function bindCards(container){
    // === ABRIR / EDITAR / RESUMEN ===
    container.querySelectorAll("[data-ed]").forEach(b=>{
      b.onclick=()=>{
        const id = b.getAttribute("data-ed");
        const t = storage.loadTorneo(id);
        if(!t){ alert("No se encontró el torneo."); return; }

        // 🔍 Si está terminado, mostrar resumen
        if(t.estado === "terminado"){
          uiTorneoResumen.open(id);
        }else{
          uiTorneoConfig.openEdit(id);
        }
      };
    });

    // === DUPLICAR ===
    container.querySelectorAll("[data-dup]").forEach(b=>{
      b.onclick=()=>{
        const id=b.getAttribute("data-dup");
        const t= storage.loadTorneo(id);
        const copia = utils.deepCopy(t);
        copia.id = utils.uid("t");
        copia.nombre = (copia.nombre||"")+" (Copia)";
        copia.estado = "activo"; // la copia vuelve a estado activo
        storage.saveTorneo(copia);
        render();
      };
    });

    // === ELIMINAR ===
    container.querySelectorAll("[data-del]").forEach(b=>{
      b.onclick=()=>{
        const id=b.getAttribute("data-del");
        dialogs.confirm("¿Eliminar este torneo? Esta acción no se puede deshacer.", ()=>{
          storage.deleteTorneo(id);
          render();
        });
      };
    });
  }

  window.uiTorneosList = { render, bind };
})();
