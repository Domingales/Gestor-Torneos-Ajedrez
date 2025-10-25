(function(){
  function renderHome(){
    const repo = storage.getRepoParticipantes();
    const manifest = storage.getManifest();
    document.getElementById("kpi-participantes").textContent = repo.length;
    document.getElementById("kpi-t-activos").textContent = manifest.filter(m=>m.estado==="activo").length;
    document.getElementById("kpi-t-terminados").textContent = manifest.filter(m=>m.estado==="terminado").length;
  }
  function bind(){
    document.getElementById("btn-nuevo-torneo").onclick=()=>{
      window.uiTorneoConfig.openNew();
    };
  }
  window.uiHome = { renderHome, bind };
})();
