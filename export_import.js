(function(){
  function exportTorneo(id){
    const t = storage.loadTorneo(id);
    if(!t) return;
    downloadJSON(t, `torneo_${t.nombre||id}.json`);
  }
  function exportFull(){
    const data = {
      participantes_repo: storage.getRepoParticipantes(),
      manifest_torneos: storage.getManifest(),
      torneos: storage.getManifest().map(m=> storage.loadTorneo(m.id)).filter(Boolean)
    };
    downloadJSON(data, `backup_full_${Date.now()}.json`);
  }
  function importJSONFile(file, cb){
    const fr = new FileReader();
    fr.onload = () => {
      try{
        const obj = JSON.parse(fr.result);
        if(obj.participantes_repo && obj.manifest_torneos && obj.torneos){
          storage.setRepoParticipantes(obj.participantes_repo);
          storage.setManifest(obj.manifest_torneos);
          obj.torneos.forEach(t=> storage.saveTorneo(t));
          cb?.(true);
        }else if(obj.id && obj.tipo && obj.rondas){
          // único torneo
          // evitar colisión
          if(storage.loadTorneo(obj.id)){
            obj.id = utils.uid("t");
          }
          storage.saveTorneo(obj);
          cb?.(true);
        }else{
          cb?.(false);
        }
      }catch(e){ cb?.(false); }
    };
    fr.readAsText(file);
  }
  function downloadJSON(obj, filename){
    const blob = new Blob([JSON.stringify(obj,null,2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href=url; a.download=filename; a.click();
    setTimeout(()=>URL.revokeObjectURL(url), 500);
  }
  window.exportImport = { exportTorneo, exportFull, importJSONFile };
})();
