(function(){
  let filtro = "";

  function render(){
    const tbody = document.getElementById("tbody-participantes");
    const all = storage.getRepoParticipantes();
    const list = all.filter(p=> (p.nombre+" "+(p.apellidos||"")).toLowerCase().includes(filtro.toLowerCase()));
    tbody.innerHTML = "";
    list.forEach(p=>{
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${p.nombre}</td>
        <td>${p.apellidos||""}</td>
        <td>${(p.rating ?? p.elo ?? 1500).toFixed(0)}</td>
        <td>${p.plataforma||""}</td>
        <td>
          <button class="btn" data-edit="${p.id}">Editar</button>
          <button class="btn danger" data-del="${p.id}">Eliminar</button>
        </td>`;
      tbody.appendChild(tr);
    });

    // ✏️ Editar participante
    tbody.querySelectorAll("[data-edit]").forEach(b=>{
      b.onclick=()=>{
        const id = b.getAttribute("data-edit");
        const p = storage.getRepoParticipantes().find(x=>x.id===id);
        if(!p){
          mostrarAvisoVisual("❌ Participante no encontrado.", true);
          return;
        }
        dialogs.promptEdit("Editar participante",[
          {label:"Nombre", key:"nombre", value:p.nombre},
          {label:"Apellidos", key:"apellidos", value:p.apellidos||""},
          {label:"ELO", key:"elo", value:p.elo||"", type:"number"},
          {label:"Plataforma", key:"plataforma", value:p.plataforma||""},
        ], vals=>{
          try{
            const repo = storage.getRepoParticipantes();
            const idx = repo.findIndex(x=>x.id===id);
            repo[idx] = modelos.Participante({id, ...vals});
            storage.setRepoParticipantes(repo);
            render();
            mostrarAvisoVisual("✅ Participante actualizado correctamente");
          }catch(e){
            console.error(e);
            mostrarAvisoVisual("❌ Error al actualizar participante.", true);
          }
        });
      };
    });

    // 🗑️ Eliminar participante
    tbody.querySelectorAll("[data-del]").forEach(b=>{
      b.onclick=()=>{
        const id = b.getAttribute("data-del");
        dialogs.confirm("¿Eliminar este participante del repositorio?", ()=>{
          try{
            const repo = storage.getRepoParticipantes().filter(x=>x.id!==id);
            storage.setRepoParticipantes(repo);
            render();
            mostrarAvisoVisual("⚠️ Participante eliminado del repositorio", true);
          }catch(e){
            console.error(e);
            mostrarAvisoVisual("❌ No se pudo eliminar el participante.", true);
          }
        });
      };
    });
  }

  function bind(){
    // ➕ Crear nuevo participante
    document.getElementById("btn-nuevo-part").onclick=()=>{
      dialogs.promptEdit("Nuevo participante",[
        {label:"Nombre", key:"nombre"},
        {label:"Apellidos", key:"apellidos"},
        {label:"ELO", key:"elo", type:"number"},
        {label:"Plataforma", key:"plataforma"}
      ], vals=>{
        try{
          if(!vals.nombre?.trim()){
            mostrarAvisoVisual("❌ El nombre es obligatorio.", true);
            return;
          }
          const repo = storage.getRepoParticipantes();
          repo.push(modelos.Participante(vals));
          storage.setRepoParticipantes(repo);
          render();
          mostrarAvisoVisual("✅ Nuevo participante añadido correctamente");
        }catch(e){
          console.error(e);
          mostrarAvisoVisual("❌ Error al añadir participante.", true);
        }
      });
    };

    // 🔎 Filtro de búsqueda
    document.getElementById("busca-part").oninput=(e)=>{
      filtro = e.target.value;
      render();
    };
  }

  window.uiParticipantes = { render, bind };
})();
