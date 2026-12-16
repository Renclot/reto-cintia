// Reto Cintia · ajustes que Pau puede tocar sin tocar el resto.
const CONFIG = {
  // El equipo y el día los pone web_sync.py desde la partida de Renclot (hoy.json). Aquí solo el registro.
  // Registro de resultados (formulario de Google). Vacío = no se registra nada y no sale el marcador.
  formulario: {
    url: "https://docs.google.com/forms/d/e/1FAIpQLScJ6satk3TgeQc1zG9ndbCVfKFONMaBmz5x2cWINTlgBpHKKQ/formResponse",            // https://docs.google.com/forms/d/e/XXXX/formResponse
    fecha: "entry.228694875",          // entry.NNN de la pregunta «fecha»
    modo: "entry.296520538",           // entry.NNN de «modo»
    evento: "entry.1313861095",         // entry.NNN de «evento» (intento / victoria / derrota)
    jugador: "entry.430584949",        // entry.NNN de «jugador» (número al azar de cada navegador, sin datos personales)
  },
  // Servidor de cuentas (_claude/cintia/servidor). Vacío = no hay cuentas y no sale nada de ellas.
  cuentas: "https://reto-cintia-cuentas.renclot.workers.dev",
  // Hoja de respuestas publicada como CSV (Archivo → Compartir → Publicar en la web → CSV).
  // Contador de visitas (GoatCounter, sin cookies). Vacío = no se cuenta nada. Ej.: "https://renclot.goatcounter.com/count"
  contador: "https://renclot.goatcounter.com/count",
  marcador_csv: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSfbcIADOndqDiYYm2jPZV1aI_5-t5WZM8peXymVG2U5-gVlt7-CqR-Mk_WhNNvc3Gdc8Bez063vslP/pub?gid=358804238&single=true&output=csv",
};
