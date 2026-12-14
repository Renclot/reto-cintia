// Reto Cintia · ajustes que Pau puede tocar sin tocar el resto.
const CONFIG = {
  // El equipo y el día los pone web_sync.py desde la partida de Renclot (hoy.json). Aquí solo el registro.
  // Registro de resultados (formulario de Google). Vacío = no se registra nada y no sale el marcador.
  formulario: {
    url: "",            // https://docs.google.com/forms/d/e/XXXX/formResponse
    fecha: "",          // entry.NNN de la pregunta «fecha»
    modo: "",           // entry.NNN de «modo»
    evento: "",         // entry.NNN de «evento» (intento / victoria / derrota)
    jugador: "",        // entry.NNN de «jugador» (número al azar de cada navegador, sin datos personales)
  },
  // Hoja de respuestas publicada como CSV (Archivo → Compartir → Publicar en la web → CSV).
  marcador_csv: "",
};
