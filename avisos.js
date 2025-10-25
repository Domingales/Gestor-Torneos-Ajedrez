// ========================================
// 🔔 avisos.js — Sistema global de avisos visuales
// ========================================
(function(){
  // Crear el contenedor principal si no existe
  function ensureContainer(){
    let cont = document.getElementById("avisos-container");
    if(!cont){
      cont = document.createElement("div");
      cont.id = "avisos-container";
      Object.assign(cont.style, {
        position: "fixed",
        bottom: "20px",
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        zIndex: "9999",
        pointerEvents: "none",
        width: "min(90vw, 420px)"
      });
      document.body.appendChild(cont);
    }
    return cont;
  }

  // Crear un aviso con estilo
  function mostrarAvisoVisual(mensaje, esError = false){
    const cont = ensureContainer();

    const aviso = document.createElement("div");
    aviso.className = "aviso-toast";
    aviso.innerHTML = mensaje;

    Object.assign(aviso.style, {
      background: esError ? "rgba(239,68,68,0.95)" : "rgba(34,197,94,0.95)", // rojo o verde translúcido
      color: "#fff",
      padding: "12px 16px",
      borderRadius: "14px",
      boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
      fontSize: "0.95rem",
      fontWeight: "500",
      textAlign: "center",
      opacity: "0",
      transform: "translateY(20px)",
      transition: "all 0.4s ease",
      pointerEvents: "auto"
    });

    cont.appendChild(aviso);

    // Activar animación de entrada
    requestAnimationFrame(() => {
      aviso.style.opacity = "1";
      aviso.style.transform = "translateY(0)";
    });

    // Desaparecer tras unos segundos
    setTimeout(() => {
      aviso.style.opacity = "0";
      aviso.style.transform = "translateY(20px)";
      setTimeout(() => aviso.remove(), 400);
    }, 3000);
  }

  // Exponer globalmente
  window.mostrarAvisoVisual = mostrarAvisoVisual;
})();
