// Reto Cintia · ajustes que Pau puede tocar sin tocar el resto.
const CONFIG = {
  // El equipo y el día los pone web_sync.py desde la partida de Renclot (hoy.json). Aquí solo el registro.
  // Registro de resultados. La web lo manda al servidor de abajo («cuentas»); esto lo usa solo el lanzador, que no se puede cambiar a quien ya lo tiene.
  formulario: {
    url: "https://reto-cintia-cuentas.renclot.workers.dev/formulario",
    fecha: "fecha", modo: "modo", evento: "evento", jugador: "jugador",
  },
  // Servidor del registro, el ranking y las cuentas (_claude/cintia/servidor).
  cuentas: "https://reto-cintia-cuentas.renclot.workers.dev",
  // Lo pesado (motor, sonidos y animaciones), en Cloudflare (_claude/cintia/cosas). Si no contesta o está vacío, sale todo de esta misma web.
  cosas: "https://reto-cintia-cosas.renclot.workers.dev/",
  // Contador de visitas (GoatCounter, sin cookies). Vacío = no se cuenta nada. Ej.: "https://renclot.goatcounter.com/count"
  contador: "https://renclot.goatcounter.com/count",
  // Servidor de los combates en directo contra un amigo (_claude/cintia/servidor_vs, en Fly.io). Con ?vs-local en tu ordenador, el de pruebas.
  vs: "wss://reto-cintia-vs.fly.dev",
  vs_local: "ws://127.0.0.1:8796",
  rival2_desde: "2026-12-31",      // AAAA-MM-DD del primer día del segundo rival: su muro empieza ahí. Vacío: solo hoy
  primera_meta: 2000000,      // la primera meta de palizas desde que se abre (Pau, 30/12). Se cuadra justo antes de publicar; después NO tocarla
  // Eventos de legendarios: [día, cuál]. PENDIENTE: las fechas las decide Pau. El equipo (eventos/<cuál>.json) se sube ese mismo día
  eventos: [],      // por ejemplo: [["2027-01-09", "darkrai"]]
  // Vídeos fijos de la portada, cada uno entre «desde» y «hasta» (Pau, 29/12). El que no tenga id no sale; sin ninguno, vuelve el de cada día. «rival»: a quién se enfrenta (sin él, vale para todos). «largo: true» si no es un short.
  video_fijo: [
    { id: "kfGOR8w6yV0", titulo: "Lo habéis despertado", texto: "El 31 a las 19:00, hora española", hasta: "2026-12-31T19:00:00+01:00" },
    { id: "WlKBUTSd7rE", rival: 2, titulo: "Mira cómo me fue a mí", texto: "Mi primer combate contra Rojo, en YouTube", desde: "2026-12-31T19:00:00+01:00", hasta: "2027-01-01T19:00:00+01:00" },
    { id: "wKDriZPmOu8", rival: 2, titulo: "Mira cómo me fue a mí", texto: "Mi segundo combate contra Rojo, en YouTube", desde: "2027-01-01T19:00:00+01:00", hasta: "2027-01-02T19:00:00+01:00" },
  ],
  marcador_csv: "https://reto-cintia-cuentas.renclot.workers.dev/hoja.csv?v=1",      // solo para el lanzador
};
