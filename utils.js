(function(){
  const rng = () => Math.random().toString(36).slice(2);
  function uid(prefix="id"){ return `${prefix}_${rng()}_${Date.now().toString(36)}`; }
  function shuffle(arr){
    const a = arr.slice();
    for(let i=a.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [a[i],a[j]] = [a[j],a[i]];
    }
    return a;
  }
  function deepCopy(obj){ return JSON.parse(JSON.stringify(obj)); }
  function fmtDate(d=new Date()){ return d.toISOString().slice(0,10); }
  function byProp(prop, dir=1){ return (a,b)=> (a[prop]===b[prop]?0:(a[prop]>b[prop]?dir:-dir)); }
  function ensureArray(x){ return Array.isArray(x)? x : (x? [x]: []); }
  function keyBy(arr, key="id"){ const o={}; arr.forEach(it=>o[it[key]]=it); return o; }

  window.utils = { uid, shuffle, deepCopy, fmtDate, byProp, ensureArray, keyBy };
})();
