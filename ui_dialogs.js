(function(){
  const root = ()=> document.getElementById("dialogs-root");

  function confirm(msg, onYes){
    const el = document.createElement("div");
    el.className="modal";
    el.innerHTML=`
      <div class="modal-box">
        <p>${msg}</p>
        <div class="actions">
          <button class="btn danger" data-ok>Confirmar</button>
          <button class="btn secondary" data-cancel>Cancelar</button>
        </div>
      </div>`;
    root().appendChild(el);
    el.querySelector("[data-ok]").onclick=()=>{ close(); onYes?.(); };
    el.querySelector("[data-cancel]").onclick=()=> close();
    function close(){ root().removeChild(el); }
  }

  function promptEdit(titulo, campos, onSave){
    const el = document.createElement("div");
    el.className="modal";
    const inputs = campos.map(c=>`
      <label>${c.label}</label>
      <input data-key="${c.key}" type="${c.type||'text'}" value="${c.value??''}">
    `).join("");
    el.innerHTML=`
      <div class="modal-box">
        <h3>${titulo}</h3>
        ${inputs}
        <div class="actions">
          <button class="btn primary" data-save>Guardar</button>
          <button class="btn secondary" data-cancel>Cancelar</button>
        </div>
      </div>`;
    root().appendChild(el);
    el.querySelector("[data-save]").onclick=()=>{
      const vals={};
      campos.forEach(c=>{
        const inp = el.querySelector(`[data-key="${c.key}"]`);
        vals[c.key] = (c.type==="number")? parseFloat(inp.value||"0") : inp.value;
      });
      close(); onSave?.(vals);
    };
    el.querySelector("[data-cancel]").onclick=()=> close();
    function close(){ root().removeChild(el); }
  }

  // estilos mínimos
  const style = document.createElement("style");
  style.textContent = `
  .modal{position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:1000}
  .modal-box{background:#0f172a;border:1px solid #24334d;padding:16px;border-radius:12px;min-width:280px;max-width:90vw}
  `;
  document.head.appendChild(style);

  window.dialogs = { confirm, promptEdit };
})();
