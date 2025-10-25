// ==========================================================
// 🌐 UI_ROUTER.JS — Gestión de navegación entre pantallas
// ==========================================================
(function(){
  const pantallas = {};

  function init(){
    document.querySelectorAll(".pantalla").forEach(sec=>{
      pantallas[sec.id] = sec;
    });

    document.querySelectorAll("[data-nav]").forEach(btn=>{
      btn.onclick=()=>{
        const destino = btn.getAttribute("data-nav");
        show(destino);
      };
    });

    // Pantalla inicial
    show("home");
  }

  function show(nombre){
    Object.values(pantallas).forEach(sec=>sec.classList.add("hidden"));

    switch(nombre){
      case "home":
        pantallas["view-home"]?.classList.remove("hidden");
        uiHome?.render?.();
        break;

      case "participantes":
        pantallas["view-participantes"]?.classList.remove("hidden");
        uiParticipantes?.render?.();
        break;

      case "torneos":
        pantallas["view-torneos"]?.classList.remove("hidden");
        uiTorneosList?.render?.();
        break;

      case "torneo_config":
        pantallas["view-torneo-config"]?.classList.remove("hidden");
        break;

      case "torneo_ronda":
        pantallas["view-torneo-ronda"]?.classList.remove("hidden");
        break;

      case "torneo_tabla":
        pantallas["view-torneo-tabla"]?.classList.remove("hidden");
        break;

      case "torneo_hist":
        pantallas["view-torneo-hist"]?.classList.remove("hidden");
        break;

      case "torneo_resumen": // 🆕 NUEVA PANTALLA
        pantallas["view-torneo-resumen"]?.classList.remove("hidden");
        break;

      default:
        console.warn("Pantalla no reconocida:", nombre);
        break;
    }
  }

  window.uiRouter = { init, show };
})();
