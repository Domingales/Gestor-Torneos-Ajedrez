# ♟️ Gestor de Torneos de Ajedrez

Aplicación web offline para **gestionar torneos de ajedrez** de forma sencilla y visual, ideal para clubes o eventos locales.  
Permite crear torneos, registrar participantes, generar rondas automáticas (Liga, Suizo o Eliminación), calcular clasificaciones y exportar resultados.

---

## 🚀 Características principales

### 🧭 Estructura general
- **Inicio** → Resumen global de torneos y participantes.  
- **Participantes** → Alta, edición o eliminación de jugadores con nombre, ELO y plataforma (Lichess, Chess.com...).  
- **Torneos** → Listado de torneos Activos y Terminados, con posibilidad de:
  - Crear, editar, duplicar o eliminar torneos.
  - Continuar partidas en curso.
  - Consultar clasificaciones e historial de rondas.

---

## ⚙️ Tipos de torneo soportados

| Tipo | Descripción |
|------|--------------|
| **Liga (todos contra todos)** | Sistema Berger. Se enfrentan todos los jugadores. Colores equilibrados. |
| **Suizo** | Emparejamientos dinámicos por puntuación y desempate. |
| **Eliminación simple** | En desarrollo — cuadro de eliminación directa. |

---

## 🔢 Cálculos automáticos

- **Puntuación configurable:**  
  - Victoria = 1  
  - Empate = 0.5  
  - Derrota = 0  
  *(editable al crear el torneo)*  

- **Desempates incluidos:**  
  - Buchholz  
  - Sonneborn-Berger  
  - Encuentro directo  

- **Clasificación final:**  
  - Se actualiza en tiempo real al cerrar rondas.  
  - Incluye Elo actual, variación (Δ) y puntos.

---

## 🧮 Sistema de ELO dinámico (estilo Lichess)

Tras cada partida:
- El sistema recalcula el **ELO de ambos jugadores** según la fórmula inspirada en Glicko/K-Factor.
- El cambio de ELO se muestra en la clasificación como:  
  `1530 (+12)` o `1490 (−8)`
- Los valores se guardan en el repositorio local (persisten al reiniciar la app).

---

## 💾 Exportación e importación

- **Exportar Todo:** genera un JSON con torneos, jugadores y datos históricos.  
- **Exportar Torneo:** guarda solo el torneo seleccionado.  
- **Importar:** permite recuperar datos desde un archivo JSON previamente exportado.  
- **Excel/CSV (pendiente):** próxima versión incluirá exportación directa con formato de tabla profesional.

---

## 🖥️ Interfaz

- Modo oscuro moderno (UI responsive).  
- Diseño modular: cada vista se carga dinámicamente.  
- Cabecera con navegación principal y logo personalizable (`Logoapp.png`).  
- Avisos visuales emergentes para acciones importantes (guardado, errores, confirmaciones).

---

## 📂 Estructura de archivos

