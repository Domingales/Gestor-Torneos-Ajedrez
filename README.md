# Gestor de Torneos de Ajedrez V2

APK/webview y app web, **sin dependencias**, que crea y gestiona torneos de ajedrez:
- **Tipos:** Liga (round-robin), Suizo (básico), Eliminación simple.
- **Participantes globales:** CRUD y reutilización en cualquier torneo.
- **Torneos:** Activos y Terminados; editar, duplicar, eliminar.
- **Rondas:** Emparejamientos con **sorteo** y **alternancia de colores**; bloqueo de cierre doble.
- **Resultados:** Tabla con puntos y **desempates** (Buchholz, Sonneborn, encuentro directo).
- **Persistencia:** `localStorage` (Android WebView). Detección de torneos desde la clave **`manifest_torneos`**.
- **Exportación/Importación:** JSON de torneo o **backup total**.

## Estructura
Todos los archivos en la **raíz**:
