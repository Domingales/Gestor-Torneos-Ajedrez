// ==========================================================
// 🧠 APP.JS — Inicialización global de la aplicación
// ==========================================================

document.addEventListener("DOMContentLoaded", () => {

  // ================================================
  // 🔹 Inicializaciones principales
  // ================================================
  uiRouter.init();             // ✅ Reemplaza bindNav()
  uiHome.bind?.();             // Carga funciones de la pantalla de inicio
  uiParticipantes.bind?.();    // Gestor de participantes
  uiTorneosList.bind?.();      // Listado de torneos
  uiTorneoConfig.bind?.();     // Configuración de torneos

  // ================================================
  // 🌍 Botones globales (Exportar / Importar)
  // ================================================
  const btnExportFull = document.getElementById("btn-exportar-full");
  const inputImportar = document.getElementById("input-importar");

  if (btnExportFull) {
    btnExportFull.onclick = () => exportImport.exportFull();
  }

  if (inputImportar) {
    inputImportar.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      exportImport.importJSONFile(file, (ok) => {
        if (ok) {
          alert("Importación correcta.");
          renderAll();
        } else {
          alert("Archivo inválido o corrupto.");
        }
      });

      // Limpia el input para permitir nuevas importaciones
      e.target.value = "";
    };
  }

  // ================================================
  // 🚀 Primera carga al abrir la app
  // ================================================
  renderAll();

  // ================================================
  // 🧩 Función global de refresco
  // ================================================
  function renderAll() {
    uiHome.renderHome?.();
    uiTorneosList.render?.();
    if (window.currentView == null) uiRouter.show("home");
  }
});
