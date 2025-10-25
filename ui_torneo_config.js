(function(){
  let editingId = null;
  let seleccionados = []; // pids

  function openNew(){
    editingId = null;
    seleccionados = [];
    uiRouter.show("torneo_config");
    rellenarFormulario({ 
      nombre:"", 
      fecha: utils.fmtDate(), 
      tipo:"liga", 
      rondas:5,
      puntuacion:{W:1,D:0.5,L:0}, 
      desempate:{preguntado:true, modo:"criterios", criterios:["buchholz","sonneborn","encuentro_directo"]} 
    });
    renderRepo();
    renderSeleccionados();
  }

  function openEdit(id){
    const t = storage.loadTorneo(id);
    if(!t){ 
      mostrarAvisoVisual("❌ No se pudo cargar el torneo.", true);
      return; 
    }
    editingId = id;
    seleccionados = t.participantes.slice();
    uiRouter.show("torneo_config");
    rellenarFormulario({
      nombre: t.nombre, fecha: t.fecha, tipo: t.tipo, rondas: t.config.rondas||5,
      puntuacion: t.config.puntuacion, desempate: t.config.desempate
    });
    renderRepo(); 
    renderSeleccionados();
    mostrarAvisoVisual("✅ Torneo cargado para edición");
  }

  function rellenarFormulario(cfg){
    document.getElementById("titulo-config").textContent = editingId? "Editar torneo" : "Nuevo torneo";
    document.getElementById("cfg-nombre").value = cfg.nombre||"";
    document.getElementById("cfg-fecha").value = cfg.fecha||utils.fmtDate();
    document.getElementById("cfg-tipo").value = cfg.tipo||"liga";
    document.getElementById("cfg-rondas").value = cfg.rondas||5;
    document.getElementById("cfg-p-win").value = cfg.puntuacion?.W ?? 1;
    document.getElementById("cfg-p-draw").value = cfg.puntuacion?.D ?? 0.5;
    document.getElementById("cfg-p-loss").value = cfg.puntuacion?.L ?? 0;
    document.getElementById("cfg-desempate-on").checked = cfg.desempate?.preguntado ?? true;
    document.getElementById("cfg-desempate-modo").value = cfg.desempate?.modo || "criterios";
  }

  function recogerCfg(){
    return {
      nombre: document.getElementById("cfg-nombre").value.trim(),
      fecha: document.getElementById("cfg-fecha").value || utils.fmtDate(),
      tipo: document.getElementById("cfg-tipo").value,
      rondas: parseInt(document.getElementById("cfg-rondas").value||"5"),
      puntuacion: {
        W: parseFloat(document.getElementById("cfg-p-win").value||"1"),
        D: parseFloat(document.getElementById("cfg-p-draw").value||"0.5"),
        L: parseFloat(document.getElementById("cfg-p-loss").value||"0")
      },
      desempate: {
        preguntado: document.getElementById("cfg-desempate-on").checked,
        modo: document.getElementById("cfg-desempate-modo").value,
        criterios: ["buchholz","sonneborn","encuentro_directo"]
      }
    };
  }

  function renderRepo(){
    const q = document.getElementById("busca-repo").value?.toLowerCase()||"";
    const repo = storage.getRepoParticipantes().filter(p=>(p.nombre+" "+(p.apellidos||"")).toLowerCase().includes(q));
    const ul = document.getElementById("lista-repo");
    ul.innerHTML="";
    repo.forEach(p=>{
      const li = document.createElement("li");
      li.innerHTML=`<span>${p.nombre} ${(p.apellidos||"")} <span class="badge">${p.elo??""}</span></span>
        <span>
          <button class="btn" data-add="${p.id}">Añadir</button>
          <button class="btn" data-edit="${p.id}">Editar</button>
        </span>`;
      ul.appendChild(li);
    });
    ul.querySelectorAll("[data-add]").forEach(b=>{
      b.onclick=()=>{ 
        const id=b.getAttribute("data-add"); 
        if(!seleccionados.includes(id)){ 
          seleccionados.push(id); 
          renderSeleccionados();
          mostrarAvisoVisual("✅ Participante añadido");
        }
      };
    });
    ul.querySelectorAll("[data-edit]").forEach(b=>{
      b.onclick=()=>{
        const id = b.getAttribute("data-edit");
        const p = storage.getRepoParticipantes().find(x=>x.id===id);
        dialogs.promptEdit("Editar participante",[
          {label:"Nombre", key:"nombre", value:p.nombre},
          {label:"Apellidos", key:"apellidos", value:p.apellidos||""},
          {label:"ELO", key:"elo", value:p.elo||"", type:"number"},
          {label:"Plataforma", key:"plataforma", value:p.plataforma||""},
        ], vals=>{
          const repo = storage.getRepoParticipantes();
          const idx = repo.findIndex(x=>x.id===id);
          repo[idx] = modelos.Participante({id, ...vals});
          storage.setRepoParticipantes(repo);
          renderRepo();
          renderSeleccionados();
          mostrarAvisoVisual("✅ Participante actualizado");
        });
      };
    });
  }

  function renderSeleccionados(){
    const ul = document.getElementById("lista-seleccionados");
    const repo = utils.keyBy(storage.getRepoParticipantes());
    ul.innerHTML = "";
    seleccionados.forEach(pid=>{
      const p = repo[pid]; if(!p) return;
      const li = document.createElement("li");
      li.innerHTML = `<span>${p.nombre} ${p.apellidos||""} <span class="badge">${p.elo??""}</span></span>
        <span><button class="btn danger" data-del="${pid}">Quitar</button></span>`;
      ul.appendChild(li);
    });
    ul.querySelectorAll("[data-del]").forEach(b=>{
      b.onclick=()=>{ 
        const id=b.getAttribute("data-del"); 
        seleccionados = seleccionados.filter(x=>x!==id); 
        renderSeleccionados(); 
        mostrarAvisoVisual("⚠️ Participante eliminado", true);
      };
    });
  }

  function guardar(){
    const cfg = recogerCfg();
    if(!cfg.nombre || seleccionados.length<2){ 
      mostrarAvisoVisual("❌ Pon un nombre y al menos 2 participantes.", true);
      return; 
    }

    if(editingId){
      const t = storage.loadTorneo(editingId);
      t.nombre = cfg.nombre; 
      t.fecha=cfg.fecha; 
      t.tipo=cfg.tipo;
      t.config.rondas = cfg.rondas; 
      t.config.puntuacion = cfg.puntuacion; 
      t.config.desempate=cfg.desempate;
      t.participantes = seleccionados.slice();
      storage.saveTorneo(t);
      mostrarAvisoVisual("✅ Torneo actualizado correctamente");
    }else{
      const t = modelos.Torneo({
        nombre: cfg.nombre, 
        fecha: cfg.fecha, 
        tipo: cfg.tipo,
        participantes: seleccionados.slice(),
        config: { rondas: cfg.rondas, puntuacion: cfg.puntuacion, desempate: cfg.desempate }
      });
      storage.saveTorneo(t);
      editingId = t.id;
      mostrarAvisoVisual("✅ Nuevo torneo creado correctamente");
    }
    uiTorneosList.render();
  }

  function iniciar(){
    const id = editingId;
    if(!id){ 
      mostrarAvisoVisual("❌ Guarda primero el torneo antes de iniciar.", true);
      return; 
    }

    const t = storage.loadTorneo(id);
    colorManager.initColorHist(t);

    if(t.tipo==="liga"){
      t.rondas = emparejamientosLiga.generarCalendario(t.participantes, t);
      t.rondas[0].partidas.forEach(p=>{
        colorManager.pushColor(t, p.blancas, "B");
        colorManager.pushColor(t, p.negras, "N");
      });
    }else if(t.tipo==="suizo"){
      const mix = utils.shuffle(t.participantes);
      const r1pairs = [];
      for(let i=0;i<mix.length;i+=2){
        if(mix[i+1]) r1pairs.push({a:mix[i], b:mix[i+1]});
        else r1pairs.push({a:mix[i], b:null}); // bye
      }
      const parts=[];
      r1pairs.forEach(pair=>{
        if(!pair.b) return;
        if(Math.random()<0.5) parts.push(modelos.Partida({mesa:parts.length+1, blancas:pair.a, negras:pair.b}));
        else parts.push(modelos.Partida({mesa:parts.length+1, blancas:pair.b, negras:pair.a}));
      });
      t.rondas = [ modelos.Ronda({n:1, partidas:parts}) ];
      t.rondas[0].partidas.forEach(p=>{
        colorManager.pushColor(t, p.blancas, "B");
        colorManager.pushColor(t, p.negras, "N");
      });
    }else if(t.tipo==="eliminacion"){
      const cuadro = emparejamientosElimin.generarCuadro(t.participantes);
      const pairs = emparejamientosElimin.partidasDeCuadro(cuadro);
      const parts=[];
      pairs.forEach(pair=>{
        if(!pair.b) return; 
        if(Math.random()<0.5) parts.push(modelos.Partida({mesa:parts.length+1, blancas:pair.a, negras:pair.b}));
        else parts.push(modelos.Partida({mesa:parts.length+1, blancas:pair.b, negras:pair.a}));
      });
      t.rondas = [ modelos.Ronda({n:1, partidas:parts}) ];
      t.rondas[0].partidas.forEach(p=>{
        colorManager.pushColor(t, p.blancas, "B");
        colorManager.pushColor(t, p.negras, "N");
      });
    }

    storage.saveTorneo(t);
    mostrarAvisoVisual("✅ Primera ronda generada correctamente");
    uiTorneoRonda.open(t.id, 0);
  }

  function bind(){
    document.getElementById("busca-repo").oninput=()=> renderRepo();
    document.getElementById("btn-guardar-config").onclick=guardar;
    document.getElementById("btn-iniciar-torneo").onclick=iniciar;
  }

  window.uiTorneoConfig = { openNew, openEdit, bind };
})();
