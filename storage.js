(function(){
  const K_REPO = "participantes_repo";
  const K_MANIFEST = "manifest_torneos"; // <- clave canónica
  function read(key, def){
    try{ const v = localStorage.getItem(key); return v? JSON.parse(v): def; }catch{ return def; }
  }
  function write(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
  function getRepoParticipantes(){ return read(K_REPO, []); }
  function setRepoParticipantes(arr){ write(K_REPO, arr); }
  function getManifest(){ return read(K_MANIFEST, []); }
  function setManifest(arr){ write(K_MANIFEST, arr); }
  function loadTorneo(id){ return read(`torneo:${id}`, null); }
  function saveTorneo(obj){
    write(`torneo:${obj.id}`, obj);
    const mf = getManifest();
    const idx = mf.findIndex(m=>m.id===obj.id);
    const meta = { id: obj.id, nombre: obj.nombre, fecha: obj.fecha, estado: obj.estado };
    if(idx>=0) mf[idx]=meta; else mf.push(meta);
    setManifest(mf);
  }
  function deleteTorneo(id){
    localStorage.removeItem(`torneo:${id}`);
    const mf = getManifest().filter(m=>m.id!==id);
    setManifest(mf);
  }
  window.storage = {
    getRepoParticipantes, setRepoParticipantes,
    getManifest, setManifest,
    loadTorneo, saveTorneo, deleteTorneo,
    read, write
  };
})();
