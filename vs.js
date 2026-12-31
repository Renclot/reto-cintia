// Reto Cintia · combate en directo contra un amigo: la conexión con el servidor de combates (_claude/cintia/servidor_vs),
// las pantallas de retar y aceptar, el temporizador, las reacciones y el cartel final. La escena es la de rapido_ui.js:
// vs_vista.js convierte lo que manda el servidor en P.R, y todo lo de la escena que cambia va tras `R.remoto`.
// No cuenta para el ranking: aquí no se llama a apuntar() ni a apuntaMio(). Sí suma en las palizas (30/12, sumaPartida en club.js).
"use strict";

// Para todos desde el 24/12 a las 19:00 (hora de España), a la vez que el vídeo. Antes, solo con ?vs-pruebas
const VS_ABRE = Date.parse("2026-12-24T18:00:00Z");
const VS_Q = new URLSearchParams(location.search);
const VS_CLAVE = "reto-cintia-vs";
const VS_CANCELAR = "reto-cintia-vs-cancelar";       // retos tuyos por cancelar que aún no han llegado al servidor
const VS_URL = EN_CASA && VS_Q.has("vs-local") ? CONFIG.vs_local : CONFIG.vs;
let VS_CODIGO = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test((VS_Q.get("vs") || "").trim().toUpperCase()) ? VS_Q.get("vs").trim().toUpperCase() : "";
// En mi ordenador, el enlace del reto apunta a esta misma web de pruebas; fuera, a la de verdad
// La imagen de WhatsApp lleva la skin de quien reta: r/<skin>.html (las hace enlaces_reto.py). Sin página, la general.
const conSkin = () => { let s = ""; try { s = String(miClub().lleva.s); } catch (e) {} return /^\d+$/.test(s) && +s <= 111 ? `r/${s}` : "amigo"; };
const enlaceVs = (codigo) => (EN_CASA ? `${location.origin}${location.pathname}?vs-local&vs-pruebas&vs=${codigo}` : `${WEB}${conSkin()}?vs=${codigo}`);      // 25/12: amigo.html enseña en WhatsApp «Te han retado» y pasa a la portada con el código
const ESPERAS = [1000, 2000, 4000, 8000];              // reintentos al caerse la conexión; luego, cada 8 s
const SIN_SERVIDOR = 8000;

// Las dice Renclot en sus directos (lista y de dónde salen: _claude/cintia/REACCIONES_VS.md). Mismo número que en el servidor (0-15).
const REACCIONES = [
  { t: "¿Dónde vas, amigo?", son: "boton" }, { t: "Muy fácil, eh", son: "golpe" }, { t: "Te jodes, campeón", son: "golpazo" }, { t: "No me mata ni de coña", son: "golpe" },
  { t: "Te meto una paliza", son: "golpazo" }, { t: "La vida es durísima", son: "golpecito" }, { t: "Es lo que hay", son: "boton" }, { t: "Soy un genio", son: "golpazo" },
  { t: "Pobrecillo mío", son: "golpe" }, { t: "Adiós, adiós", son: "golpazo" }, { t: "No me jodas", son: "golpecito" }, { t: "¡Qué locura!", son: "golpazo" },
  { t: "No me lo puedo creer", son: "golpecito" }, { t: "Me cago en mi vida", son: "golpecito" }, { t: "Absolute cinema", son: "ball" }, { t: "GG", son: "ball" },
];

const V = {
  ws: null, estado: "nada",          // nada | buscando (rival al azar) | mirando | creando | aceptando | esperando | esperaVuelta | jugando | final
  mia: null, aviso: "", arreglos: 0,      // tu reto sin aceptar mientras miras el de otro; fallos seguidos al pintar
  sala: null,                         // { codigo, llave, lado, empezado, acabado, orden } (también en localStorage)
  pendiente: null,                    // lo que se manda en cuanto abre la conexión (crear, aceptar o mirar)
  rindo: false, rival: "", yo: "", de: "", nuevo: false, rq: null, vence: 0, raf: 0, cuenta: 0, tope: 0, reintento: 0, intentos: 0, fuera: false,
  cola: Promise.resolve(), tanda: 0, silencio: false, ultimaReac: 0, agotados: 0, cancelando: 0,
  fin: null, revMia: false, revSuya: false, revCaducada: false, oculto: 0, deFondo: 0,
  ultimo: 0, otro: "",      // cuándo habló el servidor por última vez; el reto de un enlace que espera a que se resuelva tu combate de antes
};

// ---------- lo guardado: { codigo, llave } y poco más ----------
const aMediasVs = (s) => !!(s && s.empezado && !s.acabado);
function leerSalaVs() { try { const s = JSON.parse(ALMACEN.getItem(VS_CLAVE)); if (s && typeof s.codigo === "string" && typeof s.llave === "string") return s; } catch (e) {} return null; }
function guardarSalaVs() { try { if (V.sala) ALMACEN.setItem(VS_CLAVE, JSON.stringify(V.sala)); } catch (e) {} }
function olvidarSalaVs() { V.sala = null; ALMACEN.removeItem(VS_CLAVE); }

// ---------- la conexión ----------
// Buscar rival (28/12): un número al azar de este navegador, para no juntarte contigo mismo ni repetir rival. No dice quién eres
const VS_YO = "reto-cintia-vs-yo";
const yoVs = () => { let y = ALMACEN.getItem(VS_YO); if (!/^[\w-]{8,40}$/.test(y || "")) { y = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join(""); try { ALMACEN.setItem(VS_YO, y); } catch (e) {} } return y; };
const azarVs = () => !!(V.sala && V.sala.azar);
const abiertoVs = () => V.ws && V.ws.readyState === 1;
function mandarVs(m) { if (!abiertoVs()) return false; try { V.ws.send(JSON.stringify(m)); return true; } catch (e) { return false; } }
const hayQueSeguir = () => !V.fuera && (V.pendiente || (V.sala && V.estado !== "nada") || (V.sala && V.deFondo));
function conectarVs() {
  if (V.ws && V.ws.readyState <= 1) return;
  clearTimeout(V.reintento);
  let ws;
  try { ws = new WebSocket(VS_URL); } catch (e) { return reintentarVs(); }
  V.ws = ws; V.ultimo = performance.now();
  ws.onopen = () => {
    if (V.ws !== ws) return;
    V.intentos = 0;
    const m = V.pendiente || (V.sala ? { t: "volver", codigo: V.sala.codigo, llave: V.sala.llave } : null);
    if (m && mandarVs(m) && m === V.pendiente) V.mandado = true;
  };
  ws.onmessage = (e) => {
    if (V.ws !== ws) return;                           // una conexión vieja que aún habla
    let m; try { m = JSON.parse(e.data); } catch (x) { return; }
    if (!m || typeof m.t !== "string") return;
    clearTimeout(V.tope); V.deFondo = 0; V.sinCola = 0; V.ultimo = performance.now();
    if (m.t === "fin" || m.fin) V.rindo = false;       // 27/12: ya ha contestado, aunque las animaciones vayan por detrás
    if (m.t === "fuera") V.fuera = true;               // 26/12: ya, sin esperar a las animaciones; si no, esta pestaña volvería a conectar y echaría a la otra
    if (m.t === "reaccion") return bocadilloVs(m.lado, m.n);      // las reacciones no esperan a las animaciones
    if (m.t === "pareja") { if (V.estado === "buscando" && document.visibilityState !== "hidden") mandarVs({ t: "listo" }); return; }      // hay rival: sigo aquí
    if (m.t === "busca-otra") { if (V.estado === "buscando" && V.pendiente) mandarVs(V.pendiente); return; }      // no contesté a tiempo (móvil dormido): a la cola otra vez
    const t0 = performance.now(), tanda = V.tanda;      // 26/12: lo que quede en la cola de una conexión soltada a propósito ya no vale: la nueva lo manda todo
    V.cola = V.cola.then(() => (tanda === V.tanda || m.t === "sala" ? tratarVs(m, t0) : null)).catch((x) => { console.error(x); contar("vs-fallo-" + m.t); contar("vs-motivo-" + motivoVs(x)); arreglarVs(); });      // cuántos y en qué mensaje, sin nombres
  };
  ws.onclose = () => {
    if (V.ws !== ws) return;
    V.ws = null;
    // «crear» o «aceptar» ya mandado y la conexión se cae sin contestar «sala»: no se repite (abriría otra sala o
    // chocaría con el asiento que ya tenías); se avisa y quien quiera lo vuelve a intentar
    if (V.mandado && V.pendiente && (V.pendiente.t === "crear" || V.pendiente.t === "aceptar")) return sinServidorVs();
    if (V.estado === "jugando") sinConexionVs();
    else if (V.estado === "nada" && aMediasVs(V.sala)) cajaVs(`Tienes un combate a medias${azarVs() ? "" : " con un amigo"}. Volviendo a conectar…`);      // al recargar a mitad de un combate, con el servidor sin contestar
    if (V.estado === "buscando" && !esperaOcultaVs() && performance.now() - (V.sinCola = V.sinCola || performance.now()) > 20000) return sinServidorVs();      // 20 s sin poder volver a la cola: se dice
    if (hayQueSeguir()) reintentarVs();
  };
  ws.onerror = () => {};
}
// Al cambiar de wifi a datos la conexión puede morir sin que el navegador lo note: se suelta y se abre otra
function renovarVs() { const ws = V.ws; V.ws = null; V.tanda++; if (ws) try { ws.close(); } catch (e) {} V.intentos = 0; conectarVs(); }
// En combate el servidor habla cada 45 s como mucho (60 si el otro se ha ido). Si calla más, esa conexión está muerta
setInterval(() => { if (V.estado === "jugando" && !V.fuera && V.ws && document.visibilityState !== "hidden" && performance.now() - V.ultimo > (V.cuenta ? 65000 : 50000)) renovarVs(); }, 5000);
// Buscando rival no hay turnos que esperar: cada 25 s se pregunta si seguimos en la cola y, si no contesta, se conecta otra vez
setInterval(() => {
  if (V.estado !== "buscando" || !V.pendiente || !V.ws || document.visibilityState === "hidden") return;
  const callado = performance.now() - V.ultimo;
  if (callado > 40000) { if (V.sinCola && performance.now() - V.sinCola > 20000) return sinServidorVs(); V.sinCola = V.sinCola || performance.now(); renovarVs(); }
  else if (callado > 25000) mandarVs(V.pendiente);
}, 5000);
// Esperas a tu amigo con la página oculta (estás en WhatsApp): no se conecta, o el combate empezaría sin ti
const esperaOcultaVs = () => document.visibilityState === "hidden" && (V.estado === "esperando" || V.estado === "esperaVuelta" || V.estado === "buscando");
// Si falla al pintar un turno, se vuelve a entrar y el servidor manda el combate entero. El reloj no se reinicia: lo lleva él
// 25/12: el porqué del fallo, en corto: el mensaje del navegador y la función donde salta. Ni nombres ni direcciones
const motivoVs = (x) => {
  const corto = (t) => String(t || "").replace(/https?:\S+/g, "").replace(/["'«“‘][^"'»”’]{25,}["'»”’]/g, "").replace(/[^\w ]+/g, " ").trim().replace(/\s+/g, "-").slice(0, 60);
  const donde = (/(?:at (?:async )?|^|\n)([\w$]+)(?: \(|@)/.exec(String((x && x.stack) || "").replace(String((x && x.message) || ""), "")) || [])[1];
  return `${corto(x && x.message) || "sin-mensaje"}${donde ? "_" + donde : ""}`;
};
function arreglarVs() {
  if (V.estado !== "jugando" || !V.sala || V.fuera) return;
  if (++V.arreglos > 2) { if ($("r-juego").hidden) errorVs("No se ha podido cargar el combate. Mira tu conexión", [["Volver al combate", "oro", () => { V.arreglos = 0; cajaVs("Volviendo al combate…"); VS.volverSiHay(true); }]]); return; }
  renovarVs();
}
// Mirabas el reto de otro y ya no está: se vuelve al tuyo, que sigue abierto
function volverAlMioVs(aviso) {
  const s = V.mia; if (!s) return false;
  cerrarConexionVs(); V.mia = null; V.sala = s; guardarSalaVs(); V.estado = "esperando"; V.aviso = aviso; V.intentos = 0;
  cajaVs("Volviendo a tu reto…"); conectarVs(); V.tope = setTimeout(sinServidorVs, SIN_SERVIDOR); return true;
}
// 27/12: con la conexión muerta (abierta en apariencia) «Rendirme» no hacía nada. Si en 4 s no contesta, se conecta otra vez y se repite; a los 12 s se sale igual
function rendirseVs() {
  const fuera = () => { V.rindo = false; limpiarVs(); cerrarRapido(); };
  V.rindo = true; if (!mandarVs({ t: "rendirse" })) return fuera();
  $("r-texto").textContent = "Te rindes…"; P.ocupado = true; bloquear();
  setTimeout(() => { if (V.rindo && V.estado === "jugando") renovarVs(); }, 4000);
  setTimeout(() => { if (V.rindo && V.estado === "jugando") fuera(); }, 12000);
}
// A mitad de un combate y la conexión se cae: se dice hasta que vuelve (al volver, «todo» lo pinta de nuevo)
function sinConexionVs() {
  V.cola = V.cola.then(() => {
    if (abiertoVs() || V.estado !== "jugando" || !enEscena()) return;
    pararCuentaVs(); ocultarRelojVs(); P.ocupado = true; bloquear();
    $("r-texto").textContent = "Sin conexión. Volviendo a conectar…";
  });
}
// Cancela un reto tuyo que aún espera, por una conexión aparte y sin sentarse ({t:"cancelar", codigo, llave}): así
// nunca arranca un combate aunque tu amigo ya lo haya aceptado. Si no hay conexión, queda apuntado y se reintenta
// (también al recuperar la red o al recargar)
function porCancelarVs() { try { const l = JSON.parse(ALMACEN.getItem(VS_CANCELAR)); return Array.isArray(l) ? l.filter((x) => x && typeof x.codigo === "string" && typeof x.llave === "string") : []; } catch (e) { return []; } }
function apuntarCancelarVs(l) { try { if (l.length) ALMACEN.setItem(VS_CANCELAR, JSON.stringify(l.slice(-5))); else ALMACEN.removeItem(VS_CANCELAR); } catch (e) {} }
function cancelarAparteVs(s, intento = 0) {
  if (s) apuntarCancelarVs([...porCancelarVs().filter((x) => x.codigo !== s.codigo), { codigo: s.codigo, llave: s.llave }]);
  const l = porCancelarVs();
  clearTimeout(V.cancelando);
  if (!l.length) return;
  const otraVez = () => { if (intento < 8) V.cancelando = setTimeout(() => cancelarAparteVs(null, intento + 1), ESPERAS[Math.min(intento, ESPERAS.length - 1)]); };
  let ws; try { ws = new WebSocket(VS_URL); } catch (e) { return otraVez(); }
  let mandados = false;
  const cierra = () => { try { ws.close(); } catch (e) {} };
  ws.onopen = () => {
    try { for (const x of l) ws.send(JSON.stringify({ t: "cancelar", codigo: x.codigo, llave: x.llave })); mandados = true; } catch (e) {}
    if (mandados) apuntarCancelarVs(porCancelarVs().filter((x) => !l.some((y) => y.codigo === x.codigo)));
    setTimeout(cierra, 1500);
  };
  ws.onclose = () => { if (!mandados) otraVez(); };
  ws.onerror = () => {}; setTimeout(cierra, 8000);
}
function reintentarVs() {
  clearTimeout(V.reintento);
  if (!hayQueSeguir() || esperaOcultaVs()) return;
  if (V.deFondo && performance.now() - V.deFondo > 120000) {      // al cargar sin que lo pidas: 2 min como mucho
    V.deFondo = 0;
    // A mitad de un combate y sin servidor en 2 min: ese combate ya se ha perdido (el servidor da 60 s para volver)
    if (V.estado === "nada" && aMediasVs(V.sala)) { olvidarSalaVs(); sinServidorVs(); }
    return;
  }
  V.reintento = setTimeout(conectarVs, ESPERAS[Math.min(V.intentos++, ESPERAS.length - 1)]);
}
function cerrarConexionVs() {
  clearTimeout(V.reintento); clearTimeout(V.tope);
  const ws = V.ws; V.ws = null; V.pendiente = null; V.tanda++;
  if (ws) try { ws.close(); } catch (e) {}
}
// Lo que pide quien toca un botón (crear, aceptar, mirar): si en 8 s no contesta el servidor, se le dice
function pedirVs(m) {
  V.fuera = false; V.pendiente = m; V.intentos = 0; V.mandado = false;
  clearTimeout(V.tope); V.tope = setTimeout(sinServidorVs, SIN_SERVIDOR);
  if (abiertoVs()) { if (mandarVs(m)) V.mandado = true; } else conectarVs();
}
// Quién te reta, según el enlace con el que has entrado
function mirarVs() {
  if (!$("r-juego").hidden && P.R && P.R.remoto) cerrarRapido();
  V.estado = "mirando"; V.de = ""; V.otro = ""; cargarMotor().catch(() => {});      // 26/12: el motor se va trayendo mientras lees el reto
  portadaRetoVs(true); cajaVs("Mirando quién te reta…"); $("vs-caja").classList.remove("vs-error");
  pedirVs({ t: "mirar", codigo: VS_CODIGO });
}
const botonCintiaVs = () => [`Jugar contra ${elRival().n}`, "oro", () => { ocultarCajaVs(); if (combateGuardado()) seguirCombate(); else empezarRapido(); }];
function sinServidorVs() {
  contar("vs-sin-servidor");
  const antes = V.estado;
  cerrarConexionVs(); V.estado = "nada";
  if (antes === "jugando" || antes === "final") return;
  if (!$("r-juego").hidden && P.R && P.R.remoto) cerrarRapido();
  if (VS_CODIGO && (antes === "mirando" || antes === "aceptando")) return cajaVs("No hemos podido conectar con el reto", [["Probar otra vez", "oro", mirarVs], [`Jugar contra ${elRival().n}`, "", botonCintiaVs()[2]]], "Mira tu conexión. El reto de tu amigo sigue abierto un rato.");
  if (antes === "buscando") { pararBuscaVs(); cajaVs("Ahora mismo no se puede buscar rival", [["Probar otra vez", "oro", () => VS.buscar()], [`Jugar contra ${elRival().n}`, "", botonCintiaVs()[2]]], "Mira tu conexión o prueba en un rato."); portadaRetoVs(false); return; }
  cajaVs(`Ahora mismo no se puede jugar contra amigos. Prueba en un rato. Contra ${elRival().n} sí puedes`, [botonCintiaVs()]); portadaRetoVs(false);
}

// ---------- la caja de la portada: esperar, aceptar y los errores ----------
function cajaVs(titulo, botones = [], texto = "") {
  const c = $("vs-caja");
  c.innerHTML = `<p class="reto-quien">${titulo}</p>${texto ? `<p>${texto}</p>` : ""}<div class="vs-botones"></div>`;
  const pie = c.querySelector(".vs-botones");
  for (const [t, clase, f] of botones) { const b = document.createElement("button"); b.type = "button"; b.className = clase === "enlace" ? "enlace" : "boton " + clase; b.textContent = t; b.onclick = () => f(b); pie.append(b); }
  c.hidden = false;
  if ($("r-juego").hidden) c.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
// Mientras te retan, la portada habla del reto y no de Cintia, y «Jugar ya» se apaga, como con los otros retos (25/12)
// También mientras esperas tú. Al acabar se deja como estaba, por si la portada ya hablaba de otro reto
let ANTES_VS = null;
function portadaRetoVs(si) {
  const c = document.body.classList; c.toggle("reto-mira", si && (V.estado === "mirando" || V.estado === "aceptando"));      // 27/12: mirando un reto no hay otro «Jugar ya» debajo de «Aceptar»
  if (si) { if (ANTES_VS === null) ANTES_VS = [c.contains("con-reto"), $("ir-rapido").className]; c.add("con-reto", "reto-vs"); $("ir-rapido").className = "boton linea"; }
  else if (ANTES_VS) { c.toggle("con-reto", ANTES_VS[0]); c.remove("reto-vs"); $("ir-rapido").className = ANTES_VS[1]; ANTES_VS = null; }
}
const ocultarCajaVs = () => { $("vs-caja").hidden = true; portadaRetoVs(false); };
const botonRetarVs = ["Reta a un amigo", "oro", () => VS.retar()];
function errorVs(texto, botones = [botonRetarVs]) {
  cerrarConexionVs(); V.estado = "nada";
  if (!$("r-juego").hidden && P.R && P.R.remoto) cerrarRapido();
  cajaVs(esc(texto), botones); portadaRetoVs(false);
  $("vs-caja").classList.add("vs-error");
}
const botonCancelarVs = ["Cancelar", "enlace", () => { const s = V.sala; if (typeof olvidarMandadosVs === "function") olvidarMandadosVs(); mandarVs({ t: "cancelar" }); olvidarSalaVs(); cerrarConexionVs(); V.estado = "nada"; ocultarCajaVs(); if (s) cancelarAparteVs(s); }];
function pantallaEsperaVs() {
  V.estado = "esperando";
  const enlace = enlaceVs(V.sala.codigo); portadaRetoVs(true);
  const e = typeof esperaNombreVs === "function" ? esperaNombreVs() : { titulo: "Esperando a tu amigo", texto: "Mándale el enlace y vuelve a esta página: el combate empieza aquí." };
  cajaVs(V.aviso ? `${esc(V.aviso)}. Tu reto sigue abierto` : e.titulo, [
    ["Mandar el enlace", "oro", async (b) => {
      await compartir("Te reto a un combate Pokémon con equipos al azar. ¿Me ganas? ", enlace, b, "vs-enviado");      // 27/12 (Pau): el menú del móvil o, donde no lo hay (dentro de TikTok o Instagram), nuestra hoja con WhatsApp, Telegram… y copiar
    }],
    ...(typeof buscarNombreVs === "function" && CUENTAS ? [["Buscar por su nombre", "", buscarNombreVs]] : [["Copiar el enlace", "", async (b) => { const bien = await alPortapapeles(enlace, b); b.textContent = bien ? "Copiado" : "Cópialo de aquí"; }]]),
    // Con la conexión abierta, se cancela por ella; además, por otra aparte y sin asiento, que se reintenta si no hay red
    botonCancelarVs,
  ], `${e.texto} Mientras, puedes jugar contra ${elRival().n}: si entra, te llevo con tu amigo.`);
  V.aviso = "";
  $("vs-caja").classList.remove("vs-error");
}

// ---------- buscar rival ----------
function pararBuscaVs() { clearInterval(V.reloj); V.reloj = 0; }
function dejarDeBuscarVs() { contar("vs-azar-cancela"); V.vez = (V.vez || 0) + 1; mandarVs({ t: "cancelar" }); pararBuscaVs(); cerrarConexionVs(); V.estado = "nada"; ocultarCajaVs(); }
function pantallaBuscaVs() {
  portadaRetoVs(true);
  cajaVs('Buscando rival<span class="vs-lleva" id="vs-lleva" aria-hidden="true"></span>', [["Cancelar", "enlace", dejarDeBuscarVs]], `${typeof dueloVs === "function" ? dueloVs(null, 1.5) : ""}<span id="vs-busca-nota"></span> <span class="vs-premio">${typeof notaRv === "function" ? notaRv() : ""}</span>`);
  $("vs-caja").classList.remove("vs-error");
  const pinta = () => {
    const s = Math.floor((performance.now() - V.buscaDesde) / 1000), l = $("vs-lleva"), t = $("vs-busca-nota"); if (V.estado !== "buscando" || !l || !t) return pararBuscaVs();
    l.textContent = ` ${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    const nota = s < 25 ? "En cuanto haya alguien, empieza el combate. Quédate en esta página: si cambias de app, dejas de buscar hasta que vuelvas." : `Ahora hay poca gente buscando. Juega contra ${elRival().n} mientras: en cuanto salga un rival, te llevo con él y tu combate se queda guardado.`;
    if (t.textContent !== nota) t.textContent = nota;
  };
  pararBuscaVs(); V.reloj = setInterval(pinta, 1000); pinta();
}

// ---------- los mensajes del servidor, de uno en uno ----------
async function tratarVs(m, t0) {
  switch (m.t) {
    case "sala": {
      const crea = V.pendiente && V.pendiente.t === "crear";
      V.pendiente = null;
      if (V.mia) { cancelarAparteVs(V.mia); V.mia = null; }      // has aceptado otro reto: el tuyo se cancela
      if (VS_CODIGO) { const u = new URL(location.href); u.searchParams.delete("vs"); history.replaceState(history.state, "", u); }      // si el móvil recarga, se vuelve por lo guardado y no por el enlace
      pararBuscaVs();
      V.sala = { codigo: m.codigo, llave: m.llave, lado: m.lado, azar: m.azar === true, puntua: m.puntua === true, rev: false, empezado: false, acabado: false, desde: Date.now() };
      guardarSalaVs();
      contar(m.azar ? "vs-azar-rival" : crea ? "vs-creado" : "vs-aceptado");      // solo cuántos, sin nombres (en mi ordenador GoatCounter no cuenta)
      return;
    }
    case "buscando": return;
    case "espera":
      if (azarVs()) return;      // los dos están: empieza ya
      if (m.rival) { V.estado = "esperaVuelta"; V.rival = m.rival; portadaRetoVs(true); contar("vs-espera-rival"); cajaVs(`Esperando a que ${esc(m.rival)} vuelva…`, [["Avisarle", "oro", async (b) => {
        const t = "Ya he aceptado tu reto Pokémon. Vuelve a la página donde lo creaste, que empieza el combate.";
        if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === "AbortError") return; } }
        hojaCompartir(t + " ", enlaceVs(V.sala ? V.sala.codigo : VS_CODIGO), "vs-avisado");
      }], botonCancelarVs], "En cuanto vuelva a la página, empieza el combate."); $("vs-caja").classList.remove("vs-error"); }
      else if (V.sala) pantallaEsperaVs();
      return;
    case "reto":
      V.pendiente = null; V.estado = "mirando"; V.de = m.de;
      cajaVs(`<b>${esc(m.de)}</b> te reta a un combate`, [["Aceptar", "oro", () => VS.aceptar(VS_CODIGO)], ...(V.mia ? [["Volver a mi reto", "", () => volverAlMioVs("")]] : [])], "En directo, con seis Pokémon al azar cada uno. Tienes 45 segundos por turno.<br>¿Es tu reto? Vuelve a la página donde lo creaste.");
      portadaRetoVs(true); $("vs-caja").classList.remove("vs-error");
      return;
    case "empieza": {
      V.ido = false;
      const revancha = V.estado === "final"; if (typeof empiezaNombreVs === "function") empiezaNombreVs();
      if (revancha) contar("vs-revancha"); else V.silencio = false;      // silenciar a uno no silencia al siguiente
      Object.assign(V, { rival: m.rival, yo: m.yo, nuevo: true, estado: "jugando", rq: null, agotados: 0, fin: null, revMia: false, revSuya: false, revCaducada: false });
      if (V.sala) { Object.assign(V.sala, { empezado: true, acabado: false, orden: null, rev: revancha }); guardarSalaVs(); } V.puntos = null;
      contar("vs-empieza"); V.rindo = false; V.arreglos = 0; if ($("r-juego").hidden) cajaVs(azarVs() ? `¡Rival encontrado! ${esc(m.rival)}` : "Entrando en el combate…");      // se quita al abrir la escena
      if (revancha && !$("r-hoja").hidden) cerrarHoja();
      return;
    }
    case "turno":
      if (V.nuevo) return iniciarVs(m, t0);
      if (!P.R || !P.R.remoto) return renovarVs();      // a mitad y sin escena: hace falta el combate entero, no solo este turno
      return turnoVs(m, t0);
    case "todo": return rehacerVs(m, t0);
    case "esperando": V.rq = null; ocultarRelojVs(); if (enEscena()) esperandoRivalVs(); return;
    case "eligio-por-ti":
      V.rq = null; V.agotados++; ocultarRelojVs();
      if (!enEscena()) return;
      P.ocupado = true; bloquear(); $("r-texto").textContent = "Se te ha acabado el tiempo. He elegido por ti.";
      await espera(1800);                              // si detrás llega «esperando», que dé tiempo a leerlo
      return;
    case "tiempo":
      if (m.quien === "rival") { if (V.rq === null && enEscena() && !V.cuenta) $("r-texto").textContent = `A ${V.rival} se le acaba el tiempo`; }
      else if (V.rq !== null && typeof m.queda === "number") relojVs(m.queda, t0);
      return;
    case "desconectado": ocultarRelojVs(); return cuentaAtrasVs(typeof m.queda === "number" ? m.queda : 60000, t0);
    case "vuelve":
      pararCuentaVs();
      if (!enEscena() || V.estado !== "jugando") return;
      if (V.rq !== null) { pedirJugada(); relojVs(m.plazo, t0); } else esperandoRivalVs();      // el reloj sigue por donde iba
      return;
    case "fin":
      if (V.sala) { V.sala.acabado = true; guardarSalaVs(); }
      V.rindo = false; contar("vs-acabado");
      return finalVs(!!m.gano, m.motivo, false, m.empate === true);
    case "puntos": V.puntos = m; if (typeof RIVALES !== "undefined") { RIVALES.t = 0; if (azarVs()) pintarTrofeosRv(); } return;      // rivales.js
    case "revancha": V.revSuya = true; V.ido = false; pintarRevanchaVs(); return;
    case "rival-fuera": V.ido = true; V.revSuya = false; pintarRevanchaVs(); return;      // 27/12: se ha ido del cartel final: no se le espera a ciegas
    case "rival-dentro": V.ido = false; pintarRevanchaVs(); return;
    case "fuera":
      V.fuera = true; cerrarConexionVs(); V.estado = "nada";
      if (!$("r-juego").hidden && P.R && P.R.remoto) cerrarRapido();
      cajaVs("Este combate está abierto en otra pestaña", [["Seguir aquí", "oro", () => { cajaVs("Volviendo…"); $("vs-caja").classList.remove("vs-error"); VS.volverSiHay(true); }]]); $("vs-caja").classList.add("vs-error");
      return;
    case "error": if (m.e === "cortado") contar("vs-cortado"); return errorDelServidorVs(m.e);
  }
}
function errorDelServidorVs(e) {
  const est = V.estado;
  if ((e === "ocupado" || e === "caducado") && /^(mirando|aceptando|esperando|esperaVuelta)$/.test(est)) contar(`vs-${e}-${est}`);      // 27/12: dónde se pierden los retos
  if (e === "mal" && est === "jugando" && V.rq !== null) {      // esa elección no vale: otra
    P.ocupado = false; pedirJugada(); $("r-texto").textContent = "Eso ahora no se puede. Elige otra cosa."; if (V.vence) relojVs(V.vence - performance.now(), performance.now());
    return;
  }
  if (e === "caducado" && est === "final") {          // la revancha ha caducado (2 min): ya no hay sala
    V.revCaducada = true; olvidarSalaVs(); cerrarConexionVs(); pintarRevanchaVs();
    return;
  }
  if (e === "mal" && (est === "esperando" || est === "esperaVuelta")) return;      // un toque de más: ya estás sentado
  if ((e === "ocupado" || e === "caducado") && (est === "mirando" || est === "aceptando") && volverAlMioVs(e === "ocupado" ? "Ese reto ya lo ha aceptado otra persona" : "Ese reto ya no está")) return;
  if (e === "ocupado") { olvidarSalaVs(); return errorVs("Ese reto ya lo ha aceptado otra persona"); }
  // Antes de sentarse, «cortado» es que el servidor no acepta retos ahora (va a actualizarse o está lleno): «prueba en un rato»
  if (est === "buscando") return sinServidorVs();
  if (e === "cortado" && (est === "creando" || est === "aceptando" || est === "mirando")) return sinServidorVs();
  if (e === "cortado") { olvidarSalaVs(); if (V.otro) return mirarVs(); return errorVs("El combate se ha cortado. No cuenta para nada"); }
  if (e === "lleno") return errorVs("Hay demasiados retos abiertos desde tu conexión. Cierra alguno o prueba en un rato.", [botonCintiaVs()]);
  if (e === "caducado") {
    const s = V.sala; olvidarSalaVs();
    if (V.otro && est !== "mirando" && est !== "aceptando") return mirarVs();      // tu combate de antes ya no existe: al reto del enlace
    if (est === "esperaVuelta") return errorVs(`${V.rival} no ha vuelto. Rétale tú`);
    if (est === "mirando" || est === "aceptando") return errorVs(`Este reto ya no está. Pídele a ${V.de || "tu amigo"} otro enlace, o reta tú a alguien`);
    if (est === "jugando" || (s && s.empezado && !s.acabado)) return errorVs("El combate se ha cortado. No cuenta para nada");      // el servidor se ha reiniciado
    if (est === "esperando") return errorVs("Tu reto ha caducado. Crea otro y vuelve a mandarlo");
    cerrarConexionVs(); V.estado = "nada";                // al cargar, un reto viejo que ya no está: se olvida sin decir nada
    // Si se recargó con la escena abierta por ese reto viejo, sigue el combate guardado contra Cintia, como siempre
    if (history.state && history.state.rapido && $("r-juego").hidden) { if (combateGuardado()) seguirCombate(); else history.replaceState(null, ""); }
    else if ($("r-juego").hidden && s && !s.empezado && Date.now() - (s.desde || 0) < 6 * 36e5) errorVs("Tu reto ha caducado. Crea otro y vuelve a mandarlo");
    return;
  }
  // Algo que no ha entendido antes de sentarse
  if (est !== "jugando" && est !== "final") sinServidorVs();
}

// ---------- la escena ----------
const enEscena = () => !!(P.R && P.R.remoto && !$("r-juego").hidden);
// pintarBotones y verPoke ordenan tu equipo por P.eq: el orden del primer turno, guardado por si recargas a mitad
function ponerEqVs(vista) {
  const fichas = vista.yo.pokemon, nombres = fichas.map((f) => f.name);
  let orden = V.sala && V.sala.orden;
  if (!Array.isArray(orden) || orden.length !== nombres.length || !orden.every((n) => nombres.includes(n))) {
    orden = nombres;
    if (V.sala) { V.sala.orden = orden; guardarSalaVs(); }
  }
  P.eq = orden.map((n) => ({ especie: fichas.find((f) => f.name === n).num }));
}
// El combate contra Cintia que se estuviera cargando (p. ej. al recargar con uno guardado) se queda en nada
async function motorVs() {
  P.vez = (P.vez || 0) + 1; if (P.eligiendo) P.eligiendo.ok(-1);      // estaba eligiendo con quién abrir contra Cintia
  for (let i = 0; P.cargando && i < 100; i++) await new Promise((ok) => setTimeout(ok, 100));
  await Promise.all([motorListo(25000), piezasListas()]);
  return SIM.Dex.forGen(4);
}
function abrirEscenaVs() {
  // Mirabas la tienda o tu cuenta mientras esperabas: se cierran, o el combate empezaría debajo. Primero el #club, para que cerrarla no haga «atrás»
  if (location.hash === "#club") history.replaceState(history.state, "", location.pathname + location.search);
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  ocultarCajaVs(); abrirPantalla(1);
  const j = $("r-juego"); j.classList.add("remoto"); j.setAttribute("aria-label", `Combate contra ${V.rival}`);
  $("vs-cara").hidden = false; $("vs-cara").setAttribute("aria-label", "Reacciones"); pintarReacVs();
}
async function iniciarVs(m, t0) {
  V.nuevo = false;
  const dex = await motorVs();
  const R = remotoDesde(m.vista, m.lineas, { yo: V.yo, rival: V.rival }, dex);
  ponerEqVs(m.vista);
  Object.assign(P, { R, ver: {}, visto: {}, ocupado: true, clima: null, campo: null, roto: false, repe: null });
  await traerSprites(R); if (P.R !== R) return;
  abrirEscenaVs(); ponerClima();
  await vestirCombate(); if (P.R !== R) return;
  $("r-texto").textContent = `¡${V.rival} quiere luchar!`; ponerBolas();
  await espera(1400); if (P.R !== R) return;
  pintarBotones(); bloquear();
  const ls = novedades(R), yo = ls.findIndex((l) => l[0] === "switch" && lado(l[1]) === "p1"), el = ls.findIndex((l) => l[0] === "switch" && lado(l[1]) === "p2");
  if (yo >= 0 && el > yo) ls.splice(yo, 0, ...ls.splice(el, 1));      // como en Platino: el rival saca primero
  await mostrar(ls); if (P.R !== R) return;
  trasTurnoVs(m, t0);
}
async function turnoVs(m, t0) {
  const R = P.R, ls = ponerAlDia(R, m.vista, m.lineas);
  pararCuentaVs(); ocultarRelojVs(); P.ocupado = true; bloquear();
  await mostrar(ls); if (P.R !== R) return;
  trasTurnoVs(m, t0);
}
function trasTurnoVs(m, t0) {
  if (P.R.b.ended) { V.arreglos = 0; V.rq = null; ponerBolas(); bloquear(); return; }      // el final llega ahora con {t:"fin"}
  if (m.rq !== null && m.rq !== undefined) { V.rq = m.rq; pedirJugada(); relojVs(m.plazo, t0); }
  else { V.rq = null; esperandoRivalVs(); }
  V.arreglos = 0;
}
function esperandoRivalVs() { P.ocupado = false; ponerBolas(); bloquear(); if (!V.cuenta) $("r-texto").textContent = `Esperando a ${V.rival}…`; }
// Al volver (recarga, cobertura, otra pestaña): todo el combate de golpe, sin repetir animaciones, como al seguir uno guardado
async function rehacerVs(m, t0) {
  if (V.rindo && !m.fin && mandarVs({ t: "rendirse" })) return;
  const queria = V.revMia;
  Object.assign(V, { rival: m.rival, yo: m.yo, nuevo: false, estado: m.fin ? "final" : "jugando", rq: null, revMia: false, revSuya: false, revCaducada: false, ido: false });      // la revancha que pediste se retiró al irte; la suya, si la hay, llega detrás
  if (V.sala) { V.sala.empezado = true; if (m.fin) V.sala.acabado = true; guardarSalaVs(); }
  if ($("r-juego").hidden) cajaVs("Volviendo al combate…"); pararCuentaVs(); ocultarRelojVs();
  const dex = await motorVs();
  const R = remotoDesde(m.vista, m.lineas, { yo: V.yo, rival: V.rival }, dex);
  ponerEqVs(m.vista);
  Object.assign(P, { R, ver: {}, visto: {}, ocupado: true, clima: null, campo: null, roto: false, repe: null });
  P.callado = true;                                    // se repasa todo sin enseñarlo: ataques y habilidades vistas, y el clima
  try { for (const l of novedades(R)) { frase(l); mirarHabilidad(l); if (l[0] === "move") apuntarVisto(l[1], l[2]); } } finally { P.callado = false; }
  traerSprites(R);
  if (!$("r-hoja").hidden) cerrarHoja();
  abrirEscenaVs(); ponerClima();
  $("r-texto").textContent = ""; ponerBolas(); pintarBotones(); bloquear();
  for (const [k, s] of R.b.sides.entries()) {
    const p = s.active[0], L = "p" + (k + 1);
    if (!p || p.oculto) continue;                      // tras un KO, hasta que salga el siguiente, el sitio está vacío
    if (!await ponerPoke(L, p.species.num, { nombre: p.name, nivel: p.level, sexo: p.gender, ps: p.hp, max: p.maxhp, estado: p.fainted ? "" : p.status, tipos: p.getTypes() })) return;
    if (p.fainted) { caja(L).querySelector(".sprite").classList.add("ko"); caja(L).classList.add("vacia"); }
  }
  if (P.R !== R) return;
  if (m.fin) { finalVs(!!m.fin.gano, m.fin.motivo, true, m.fin.empate === true); if (queria) {
      const ws = V.ws, pido = () => { if (V.ws === ws && V.estado === "final" && !V.revMia && !V.revCaducada && mandarVs({ t: "revancha" })) { V.revMia = true; pintarRevanchaVs(); } };
      if (document.visibilityState !== "hidden") pido(); else document.addEventListener("visibilitychange", pido, { once: true });
    } return; }      // 27/12: la revancha que pediste antes de salir se vuelve a pedir
  trasTurnoVs(m, t0);
}

// ---------- el temporizador: una barra fina en la caja de texto (#r-texto::before), roja en los últimos 10 s ----------
function relojVs(ms, t0) {
  cancelAnimationFrame(V.raf);
  if (typeof ms !== "number") return ocultarRelojVs();
  V.vence = t0 + ms;
  const j = $("r-juego"); j.classList.add("vs-reloj");
  const paso = () => {
    const q = Math.max(0, V.vence - performance.now());
    j.style.setProperty("--vs-queda", Math.min(1, q / 45000).toFixed(4)); j.classList.toggle("vs-poco", q <= 10000);
    if (q > 0 && V.rq !== null) V.raf = requestAnimationFrame(paso);
  };
  paso();
}
function ocultarRelojVs() { cancelAnimationFrame(V.raf); const j = $("r-juego"); j.classList.remove("vs-reloj", "vs-poco"); }
function cuentaAtrasVs(ms, t0) {
  pararCuentaVs();
  const hasta = t0 + ms, pinta = () => {
    const s = Math.max(0, Math.ceil((hasta - performance.now()) / 1000));
    if (enEscena() && V.estado === "jugando") $("r-texto").textContent = `${V.rival} se ha desconectado… ${s} s`;
    if (!s) pararCuentaVs();
  };
  V.cuenta = setInterval(pinta, 250); pinta();
}
function pararCuentaVs() { clearInterval(V.cuenta); V.cuenta = 0; }

// ---------- reacciones: solo viaja su número; una por segundo como mucho ----------
function pintarReacVs() {
  const d = $("vs-reac");
  d.innerHTML = `<div class="vs-reac-lista">${REACCIONES.map((r, n) => `<button type="button" data-reac="${n}">${esc(r.t)}</button>`).join("")}</div><button type="button" class="vs-silencio" aria-pressed="${V.silencio}">${V.silencio ? `Volver a oír a ${esc(V.rival)}` : `Silenciar a ${esc(V.rival)}`}</button>`;
}
function abrirReacVs(si) { $("vs-reac").hidden = !si; $("vs-cara").setAttribute("aria-expanded", String(si)); if (si) cerrarMenu(); }
function bocadilloVs(quien, n) {
  const r = REACCIONES[n];
  if (!r || !enEscena() || (quien === "rival" && V.silencio)) return;
  const c = $(quien === "yo" ? "r-yo" : "r-ella"), s = c.querySelector(".sprite");
  c.querySelectorAll(".vs-bocadillo").forEach((x) => x.remove());
  const b = document.createElement("div"), rc = c.getBoundingClientRect(), rs = s.getBoundingClientRect();
  b.className = "vs-bocadillo " + (quien === "yo" ? "mio" : "suyo"); b.textContent = r.t;
  b.setAttribute("aria-label", `${quien === "yo" ? "Tú" : V.rival}: ${r.t}`);
  b.style.left = `${Math.max(8, Math.min(rc.width - 8, rs.left - rc.left + rs.width / 2))}px`;
  b.style.top = `${Math.max(36, rs.top - rc.top + rs.height * 0.2)}px`;
  c.append(b); SON.toca(r.son);
  setTimeout(() => b.remove(), 1800);
}
function reaccionarVs(n) {
  const ahora = performance.now();
  if (ahora - V.ultimaReac < 1000) return;
  V.ultimaReac = ahora; mandarVs({ t: "reaccion", n });      // la propia vuelve del servidor con lado:"yo"
}

// ---------- el final ----------
const quedanVs = (n) => (n === 1 ? "queda 1" : `quedan ${n}`);
async function finalVs(gano, motivo, sinPausa, empateServidor) {
  V.estado = "final"; V.rq = null; ocultarRelojVs(); pararCuentaVs(); abrirReacVs(false);
  const R = P.R; if (!R || !R.remoto) { if ($("r-juego").hidden) errorVs("El combate ha acabado y no se ha podido cargar. Mira tu conexión"); return; }
  // Empate: el servidor manda «empate: true» (por KO o porque a los dos se les acaba el tiempo a la vez por 2.ª vez). Si no
  // lo trajera, el de KO se ve igual en la escena: «|tie» o nadie en pie (vs_vista.js deja winner en null).
  const empate = !gano && (empateServidor || (motivo === "ko" && R.b.ended && R.b.winner === null));
  V.fin = { gano, motivo, empate }; if (!sinPausa && (gano || motivo === "ko")) V.fin.pb = ganaPB(azarVs() ? "rivales" : "amigos", PB_VS[azarVs() ? "rivales" : "amigos"][gano ? 0 : 1]);      // rendirse no da nada
  if (!sinPausa) sumaPartida(gano || (empate && !!V.sala && V.sala.lado === 0));      // 30/12: una por combate, la apunta quien gana
  if (!sinPausa && gano && motivo === "ko") { const n = (+ALMACEN.getItem("reto-cintia-gente") || 0) + 1; ALMACEN.setItem("reto-cintia-gente", String(n)); logrosAparte(n >= 10 ? ["gente1", "gente10"] : ["gente1"]); }
  if (!sinPausa) {
    P.ocupado = true; ponerBolas(); bloquear();
    $("r-texto").textContent = gano ? `¡Has derrotado a ${V.rival}!` : empate ? (motivo === "tiempo" ? "Se os ha acabado el tiempo a los dos." : "Habéis caído los dos a la vez. Qué barbaridad.") : motivo === "rendido" ? "Te has rendido." : `${V.rival} te ha ganado.`;
    if (gano) { vibrar([80, 50, 80, 50, 220]); SON.musica("victoria"); } else SON.para();
    await espera(1700); if (P.R !== R) return;
  }
  cartelVs();
}
function cartelVs() {
  const R = P.R, { gano, motivo, empate } = V.fin, a = R.b.sides[0].pokemonLeft, b = R.b.sides[1].pokemonLeft, riv = esc(V.rival);
  const titulo = gano ? "¡Has ganado!" : empate ? "¡Empate!" : "Has perdido";
  const por = {
    ko: gano ? `A ${riv} no le queda ninguno y a ti te ${quedanVs(a)}.` : empate ? "Habéis caído los dos a la vez." : `A ${riv} le ${quedanVs(b)} en pie.`,
    rendido: gano ? `${riv} se ha rendido. Te ${quedanVs(a)}.` : `Te has rendido. A ${riv} le ${quedanVs(b)}.`,
    tiempo: empate ? "Se os ha acabado el tiempo a los dos." : gano ? `A ${riv} se le ha acabado el tiempo dos veces seguidas.` : "Se te ha acabado el tiempo dos veces seguidas.",
    desconexion: gano ? `${riv} se ha desconectado y no ha vuelto.` : "Te has desconectado y no has vuelto a tiempo.",
  }[motivo] || "";
  const d = $("r-hoja-dentro"); d.className = "vs-final";
  d.innerHTML = `<div class="vs-marcador"><span>${esc(V.yo)}</span>${motivo === "ko" ? `<b aria-label="A ti te ${quedanVs(a)} y a ${riv} le ${quedanVs(b)}">${a}-${b}</b>` : "<b>VS</b>"}<span>${riv}</span></div>
    <div class="vs-fin-texto"><h2>${titulo}</h2><p>${por}</p>${lineaPB(V.fin.pb)}${cartelResumen(gano)}
      <p class="vs-rev" id="vs-rev" role="status" hidden></p>
      <p class="r-cuando" id="${azarVs() ? "rv-cuando" : "vs-cuando"}">${azarVs() ? "" : "Contra amigos no cuenta para el ranking, pero suma en las palizas."}</p></div>
    <div class="r-pie"></div>`;
  const pie = d.querySelector(".r-pie"), pon = (t, clase, f, id) => { const x = document.createElement("button"); x.className = clase; x.textContent = t; x.onclick = () => f(x); if (id) x.id = id; pie.append(x); return x; };
  const otro = azarVs() && pon("Buscar otro rival", "boton oro", () => { contar("vs-azar-otro"); limpiarVs(); cerrarRapido(); VS.buscar(); });
  const rev = pon("Revancha", otro ? "boton" : "boton oro", () => { if (V.revMia || V.revCaducada) return; if (mandarVs({ t: "revancha" })) { contar("vs-revancha-pedida"); V.revMia = true; pintarRevanchaVs(); } }, "vs-revancha");
  pon("Compartir", "boton", (x) => compartirVs(x));
  if (!otro) pon("Reta a otro amigo", "boton", () => { limpiarVs(); cerrarRapido(); VS.retar(); });
  pon("Salir", "enlace", () => VS.salir());
  P.hoja = 0; $("r-hoja").hidden = false; detras(true); d.scrollTop = 0; (otro || rev).focus({ preventScroll: true });
  d.style.pointerEvents = "none"; setTimeout(() => (d.style.pointerEvents = ""), 450);      // quien venía tocando para ir rápido no pulsa nada sin querer
  pintarRevanchaVs(); if (azarVs() && typeof pintarTrofeosRv === "function") pintarTrofeosRv();
}
function pintarRevanchaVs() {
  const b = $("vs-revancha"), t = $("vs-rev");
  if (!b || !t || V.estado !== "final") return;
  const ido = V.ido && !V.revCaducada; b.disabled = V.revMia || V.revCaducada || ido;
  b.textContent = V.revCaducada ? "Revancha" : ido ? "Revancha" : V.revMia ? `Esperando a ${V.rival}…` : V.revSuya ? "¡Revancha!" : "Revancha";
  t.hidden = !(V.revSuya || V.revCaducada || ido);
  t.textContent = V.revCaducada ? "La revancha ha caducado." : ido ? `${V.rival} se ha ido. Si vuelve, podéis jugar la revancha.` : `${V.rival} quiere la revancha`;
}
// La frase de la tarjeta, según cómo ha acabado: expresiones de Renclot, sin tacos (la tarjeta sale de la web)
function fraseVs(a, b) {
  const { gano, empate, motivo } = V.fin;
  if (empate) return "Absolute cinema";
  if (motivo !== "ko") return gano ? "Adiós, adiós" : "Es lo que hay";
  if (gano) return a >= 4 ? "Muy fácil, eh" : a === 1 ? "No me lo puedo creer" : "Soy un genio";
  return b >= 4 ? "Lo mío es surrealista" : b === 1 ? "¡Qué locura!" : "La vida es durísima";
}
// Quién estaba en el campo al acabar: el activo o, si ya había caído, el último que salió por ese lado
function ultimoVs(l) {
  const mons = P.R.b.sides[l].pokemon, activo = mons.find((p) => p.isActive);
  if (activo) return activo;
  const linea = P.R.b.log.findLast((x) => /^\|(switch|drag)\|/.test(x) && x.startsWith(`p${l + 1}a`, x.indexOf("|", 1) + 1));
  const nombre = linea ? linea.split("|")[2].replace(/^p\da: /, "") : "";
  return mons.find((p) => !p.oculto && p.name === nombre) || mons.find((p) => !p.oculto) || mons[0];
}
// La tarjeta del resultado, vertical (historias y estados), como un cartel de combate con los gráficos del juego: partida en diagonal, los dos
// Pokémon del final en grande (tú arriba, el rival abajo) y el resto del equipo en pequeño. El lado de quien gana brilla; el otro se apaga y los
// debilitados salen en gris. Lo que el rival no ha enseñado es una Ball. Arriba y abajo queda aire para Instagram y WhatsApp. Lleva a la web, no al reto.
async function tarjetaVs() {
  const R = P.R, W = 1080, H = 1920, c = document.createElement("canvas"), g = c.getContext("2d"), NOCHE = "#211629", ORO = "#ffe05a", { gano, empate } = V.fin;
  c.width = W; c.height = H;
  await document.fonts.load('64px "Platino"', "RETO").catch(() => {});
  const lados = R.b.sides.map((s) => s.pokemon), [a, b] = R.b.sides.map((s) => s.pokemonLeft), heroe = [ultimoVs(0), ultimoVs(1)];
  const [banda, ball, texto, suelo, ...fotos] = await Promise.all([...["vs/banda_tu", "platino/ball", "platino/texto_marco", "platino/suelo_ella"].map((x) => traerImg(`img/${x}.png`)), ...lados.map((l) => Promise.all(l.map((p) => (p.oculto ? null : traerImg(sprite(p.baseSpecies.num))))))]);
  g.imageSmoothingEnabled = false;
  const letra = (t, x, y, tam, color, alinea = "left", ancho = 0, borde = NOCHE) => {
    g.textAlign = alinea; do g.font = `400 ${tam}px "Platino", monospace`; while (ancho && g.measureText(t).width > ancho && (tam -= 4) > 24);
    const z = Math.max(3, Math.round(tam / 16)); g.fillStyle = borde;
    if (borde) for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [0, 2], [1, 2], [-1, 2]]) g.fillText(t, x + dx * z, y + dy * z);
    g.fillStyle = color; g.fillText(t, x, y);
  };
  // El dibujo recortado a lo que ocupa, en gris si está debilitado
  const figura = (im, gris) => {
    const d = document.createElement("canvas"), q = d.getContext("2d", { willReadFrequently: true }); d.width = im.width; d.height = im.height; q.drawImage(im, 0, 0);
    const px = q.getImageData(0, 0, d.width, d.height).data; let x0 = d.width, y0 = d.height, x1 = 0, y1 = 0;
    for (let i = 3; i < px.length; i += 4) if (px[i]) { const n = (i - 3) / 4, x = n % d.width, y = (n - x) / d.width; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
    if (gris) { q.globalCompositeOperation = "saturation"; q.fillStyle = "#808080"; q.fillRect(0, 0, d.width, d.height); q.globalCompositeOperation = "destination-in"; q.drawImage(im, 0, 0); }
    return { d, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  // Apoyada en (x, y) por abajo y al centro; `gira` la pone mirando al otro lado
  const pon = (f, x, y, z, gira) => { g.save(); g.translate(x, y); if (gira) g.scale(-1, 1); g.drawImage(f.d, f.x, f.y, f.w, f.h, Math.round(-f.w * z / 2), -f.h * z, f.w * z, f.h * z); g.restore(); };
  // La diagonal, en escalones de píxel gordo
  const corte = (x) => 1108 - Math.round(x / 24) * 7, camino = (l, mas) => { g.beginPath(); g.moveTo(0, l ? H : 0); for (let x = 0; x < W; x += 24) { g.lineTo(x, corte(x) + mas); g.lineTo(x + 24, corte(x) + mas); } g.lineTo(W, l ? H : 0); g.closePath(); };
  [0, 1].forEach((l) => {
    const gana = !empate && gano === (l === 0), pierde = !empate && !gana, y0 = l ? 760 : 0;
    g.save(); camino(l, 0); g.clip();
    g.fillStyle = "#5a92e6"; g.fillRect(0, y0, W, H);
    if (banda) for (let y = y0; y < H; y += 1160) g.drawImage(banda, l ? -700 : 0, y, 5120, 1160);
    if (l) { g.globalCompositeOperation = "color"; g.fillStyle = "#e0483c"; g.fillRect(0, y0, W, H); g.globalCompositeOperation = "source-over"; }
    if (pierde) { g.fillStyle = "rgba(33, 22, 41, .62)"; g.fillRect(0, y0, W, H); }
    const px = l ? 742 : 338, py = l ? 1500 : 880, h = heroe[l], im = h && fotos[l][lados[l].indexOf(h)];
    if (suelo) { g.globalAlpha = pierde ? 0.45 : 1; g.drawImage(suelo, px - 315, py - 90, 630, 155); g.globalAlpha = 1; }
    if (im) { const f = figura(im, h.fainted), z = Math.min(9, Math.floor(600 / f.w), Math.floor((l ? 500 : 560) / f.h)); pon(f, px, py, z, l === 0); }
    // Destellos de píxel para quien gana
    if (gana) for (const [dx, dy, z] of [[-290, -430, 12], [-200, -560, 8], [30, -590, 12], [250, -470, 8], [300, -330, 12], [-310, -210, 8], [310, -150, 8], [170, -585, 6]]) {
      const x = px + (l ? -dx : dx), y = py + dy; g.fillStyle = ORO; g.fillRect(x - z * 2, y, z * 5, z); g.fillRect(x, y - z * 2, z, z * 5); g.fillStyle = "#fff"; g.fillRect(x - z, y, z * 3, z); g.fillRect(x, y - z, z, z * 3);
    }
    // El resto del equipo, de dos en dos
    lados[l].filter((p) => p !== h).forEach((p, k) => {
      const x = (l ? 118 : 770) + (k % 2) * 196, y = (l ? 1210 : 470) + (k >> 1) * 158, i = fotos[l][lados[l].indexOf(p)];
      if (i) { g.globalAlpha = p.fainted ? 0.8 : 1; pon(figura(i, p.fainted), x, y, 2, l === 0); g.globalAlpha = 1; } else if (ball) g.drawImage(ball, x - 39, y - 110, 78, 78);
    });
    g.restore();
  });
  // El filo entre los dos lados
  g.save(); g.beginPath(); for (let x = 0; x < W; x += 24) g.rect(x, corte(x) - 12, 24, 24); g.fillStyle = NOCHE; g.fill(); g.beginPath(); for (let x = 0; x < W; x += 24) g.rect(x, corte(x) - 4, 24, 8); g.fillStyle = ORO; g.fill(); g.restore();
  letra("RETO DE RENCLOT", W / 2, 190, 128, ORO, "center"); letra(WEB.replace(/^https?:\/\//, "").replace(/\/$/, ""), W / 2, 256, 44, "#fff", "center");
  letra(V.fin.motivo === "ko" ? `${a}-${b}` : "VS", W / 2, 1022, 224, "#fff", "center");
  letra(V.yo, 40, 996, 64, !empate && gano ? ORO : "#fff", "left", 320); letra(V.rival, W - 40, 962, 64, !empate && !gano ? ORO : "#fff", "right", 320);
  if (texto) g.drawImage(texto, 2, 2, 252, 43, 36, 1570, 1008, 215); else { g.fillStyle = "#f8f8f8"; g.fillRect(36, 1570, 1008, 215); }
  const gris = "#515159"; letra(empate ? "¡Empate!" : `¡${gano ? V.yo : V.rival} ha ganado!`, 88, 1660, 68, gris, "left", 820, null); letra(fraseVs(a, b), 88, 1744, 68, "#3a64b4", "left", 820, null);
  return new Promise((ok) => { try { c.toBlob((x) => ok(x), "image/png"); } catch (e) { ok(null); } });
}
async function compartirVs(boton) {
  const { gano, empate } = V.fin, a = P.R.b.sides[0].pokemonLeft, b = P.R.b.sides[1].pokemonLeft;
  const ko = V.fin.motivo === "ko", texto = gano ? `Le he ganado a ${V.rival}${ko ? ` ${a}-${b}` : ""} en la web de Renclot. ¿Te atreves?` : empate ? `Empate con ${V.rival} en la web de Renclot. ¿Te atreves?` : `${V.rival} me ha ganado${ko ? ` ${b}-${a}` : ""} en la web de Renclot. ¿Te atreves?`;
  const blob = await Promise.race([tarjetaVs().catch(() => null), new Promise((ok) => setTimeout(ok, 2500, null))]);
  const f = blob && new File([blob], "reto-cintia-combate.png", { type: "image/png" });
  try {
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: `${texto} ${WEB}` });
    if (navigator.share) return await navigator.share({ text: texto, url: WEB });
  } catch (e) { if (e.name === "AbortError") return; }
  hojaCompartir(texto + " ", WEB, "vs-resultado-enviado", f || undefined);
}
// Fuera del combate y del cartel: la sala se olvida y se cierra la conexión (si había revancha pedida, el servidor la retira)
function limpiarVs() {
  V.aviso = ""; V.arreglos = 0; olvidarSalaVs(); cerrarConexionVs(); ocultarRelojVs(); pararCuentaVs(); abrirReacVs(false);
  Object.assign(V, { estado: "nada", rq: null, fin: null, puntos: null, revMia: false, revSuya: false, revCaducada: false, ido: false });
  quitarRemotoVs();
}
function quitarRemotoVs() {
  const j = $("r-juego"); j.classList.remove("remoto", "vs-reloj", "vs-poco"); j.setAttribute("aria-label", "Combate contra " + suRival(P.modo).n);
  $("vs-cara").hidden = true; $("vs-reac").hidden = true;
  document.querySelectorAll(".vs-bocadillo").forEach((x) => x.remove());
}

// ---------- lo que usan rapido_ui.js y los botones ----------
const VS = {
  // Rival al azar: se entra en la cola con el motor ya bajado, para que nadie espere al otro
  async buscar() {
    if (V.estado === "buscando" || V.estado === "creando" || entrandoVs() || volverAlMioVs("")) return;
    if (V.sala && V.estado !== "nada" && V.estado !== "final") return VS.volverSiHay(true);
    V.otro = ""; limpiarVs(); SON.abrir(); nombreSiFalta(); contar("vs-azar-busca");
    const vez = V.vez = (V.vez || 0) + 1; V.estado = "buscando"; V.de = ""; V.buscaDesde = performance.now(); V.sinCola = 0; pantallaBuscaVs();
    if (!SIM) try { await motorListo(45000); } catch (e) { console.error(e); contar("vs-motor-no"); if (V.estado === "buscando" && V.vez === vez) sinServidorVs(); return; }
    if (V.estado === "buscando" && V.vez === vez) { const pase = typeof paseRv === "function" ? await paseRv() : ""; if (V.estado !== "buscando" || V.vez !== vez) return; const m = { t: "buscar", nombre: nombreGuardado(), yo: yoVs(), ...(pase ? { pase } : {}) }; if (document.visibilityState === "hidden") V.pendiente = m; else pedirVs(m); }
  },
  retar() {
    if (V.estado === "creando" || volverAlMioVs("")) return;
    if (V.sala && V.estado !== "nada" && V.estado !== "final") return VS.volverSiHay(true);      // ya tienes uno abierto
    V.otro = ""; limpiarVs(); SON.abrir(); nombreSiFalta(); cargarMotor().catch(() => {});
    V.estado = "creando"; V.de = "";
    cajaVs("Preparando el reto…"); $("vs-caja").classList.remove("vs-error");
    pedirVs({ t: "crear", nombre: nombreGuardado() });
  },
  async aceptar(codigo) {
    if (!codigo || V.estado === "aceptando") return;
    SON.abrir(); nombreSiFalta(); V.estado = "aceptando";      // sin preguntar el nombre: quien viene por un enlace, juega
    if (!SIM) {      // 27/12: antes de sentarse, el motor bajado. Si no, con mala red el combate empezaba sin verlo y se perdían turnos
      const vez = V.vez = (V.vez || 0) + 1, sigo = () => V.estado === "aceptando" && V.vez === vez, mio = V.mia ? [["Volver a mi reto", "", () => volverAlMioVs("")]] : [];
      cajaVs("Preparando el combate…", [...mio, ["Cancelar", "enlace", mirarVs]], "Un momento, que baja lo que falta.");
      try { await motorListo(45000); } catch (e) {
        console.error(e); contar("vs-motor-no"); if (!sigo()) return;
        V.estado = "mirando"; cajaVs("No ha bajado bien", [["Probar otra vez", "oro", () => VS.aceptar(codigo)], ...mio], "Mira tu conexión. El reto de tu amigo sigue abierto."); return;
      }
      if (!sigo()) return;
      if (V.ws && performance.now() - V.ultimo > 12000) { const ws = V.ws; V.ws = null; try { ws.close(); } catch (e) {} }      // tanto rato callada, puede estar muerta: se abre otra
    }
    cajaVs("Entrando…");
    pedirVs({ t: "aceptar", codigo, nombre: nombreGuardado() });
  },
  elegir(que) {
    if (V.fuera || V.rq === null || P.ocupado || !$("r-hoja").hidden || V.estado !== "jugando") return;
    cerrarMenu(); abrirReacVs(false);
    if (!mandarVs({ t: "elige", rq: V.rq, que })) { $("r-texto").textContent = "Sin conexión. Volviendo a conectar…"; VS.volverSiHay(true); return; }
    V.agotados = 0; P.ocupado = true; bloquear(); ocultarRelojVs();
    // El servidor contesta siempre al momento: si en 6 s no llega nada, esa conexión está muerta (cambio de wifi a datos) y se abre otra
    const ws = V.ws; clearTimeout(V.tope); V.tope = setTimeout(() => { if (V.ws !== ws || V.estado !== "jugando") return; V.ws = null; try { ws.close(); } catch (e) {} V.intentos = 0; conectarVs(); }, 6000);
    const suyo = /^move (\d)/.exec(que); if (suyo) { const x = $("r-ataques").querySelector(`[data-mov="${suyo[1]}"]`); if (x) x.classList.add("elegido"); }
    $("r-texto").textContent = `Esperando a ${V.rival}…`;
  },
  salir() {
    if (V.estado === "jugando") {
      dialogoRapido("¿Te rindes?", `Si sales ahora, gana ${esc(V.rival)}.`, [
        ["Seguir jugando", "oro", () => {}],
        ["Rendirme", "linea", rendirseVs],
      ]);
      P.alCerrar = cerrarHoja;
      return;
    }
    limpiarVs(); cerrarRapido(); if (V.otro) mirarVs();
  },
  // Hay un combate contra un amigo ya empezado: al recargar con la escena abierta, lo recupera esto y no el combate guardado
  aMedias: () => aMediasVs(V.sala || leerSalaVs()),
  // Al cargar, al volver a la pestaña, al recuperar la red: si hay un reto o un combate abierto, se vuelve a él
  volverSiHay(forzar = false) {
    if ((V.fuera && !forzar) || esperaOcultaVs()) return;
    if (V.estado === "buscando") { V.oculto = 0; V.sinCola = 0; if (V.pendiente) { V.intentos = 0; conectarVs(); } return; }      // vuelves a la página: a la cola otra vez
    if (V.estado === "mirando") {      // vuelves al aviso del reto un rato después: conexión nueva, para que «Aceptar» no se quede colgado
      if (V.oculto && performance.now() - V.oculto > 15000 && V.ws) { const ws = V.ws; V.ws = null; try { ws.close(); } catch (e) {} if (V.pendiente) conectarVs(); }
      V.oculto = 0; return;
    }
    if (!V.sala && !V.mia) V.sala = leerSalaVs();
    if (!V.sala) return;
    if (forzar) V.fuera = false;
    if (V.estado === "nada") V.deFondo = V.deFondo || performance.now();
    if (V.oculto && performance.now() - V.oculto > 15000 && V.ws) { const ws = V.ws; V.ws = null; try { ws.close(); } catch (e) {} }      // el móvil congela la pestaña: esa conexión ya no vale
    V.oculto = 0; V.intentos = 0;
    conectarVs();
  },
};

// ---------- arranque ----------
(() => {
  const guardada = leerSalaVs(), porCancelar = porCancelarVs().length > 0;
  if (porCancelar) cancelarAparteVs(null);
  const falta = VS_Q.has("vs-pruebas") ? 0 : VS_ABRE - Date.now();
  if (falta <= 0) $("vs-dos").hidden = false; else setTimeout(() => { $("vs-dos").hidden = false; }, falta);
  $("vs-ir").onclick = () => VS.retar(); $("vs-buscar").onclick = () => VS.buscar();
  $("vs-cara").onclick = (e) => { e.stopPropagation(); abrirReacVs($("vs-reac").hidden); };
  $("vs-reac").onclick = (e) => {
    const r = e.target.closest("[data-reac]");
    if (r) return reaccionarVs(+r.dataset.reac);
    if (e.target.closest(".vs-silencio")) { V.silencio = !V.silencio; pintarReacVs(); if (V.silencio) document.querySelectorAll(".vs-bocadillo.suyo").forEach((x) => x.remove()); }
  };
  $("r-juego").addEventListener("pointerdown", (e) => { if (!$("vs-reac").hidden && !e.target.closest("#vs-reac, #vs-cara")) abrirReacVs(false); });
  // Si la escena se cierra por otro camino (el «atrás» del móvil en el cartel final), la sala se olvida igual
  new MutationObserver(() => { if ($("r-juego").hidden && (V.estado === "final" || V.estado === "jugando") && !V.fuera) { if (V.estado === "final") { limpiarVs(); if (V.otro) mirarVs(); } else quitarRemotoVs(); } })
    .observe($("r-juego"), { attributes: true, attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden") return VS.volverSiHay();
    V.oculto = performance.now();
    // Un reto sin empezar y te vas a WhatsApp: el móvil congela la pestaña sin cerrar el socket y el servidor te daría por
    // conectado hasta 35 s; si tu amigo aceptara entonces, empezaría un combate que no ves. Se suelta la conexión: el
    // servidor sabe que no estás (y espera 10 min a que vuelvas) y al volver se reconecta con «volver»
    if (esperaOcultaVs()) { const ws = V.ws; V.ws = null; clearTimeout(V.reintento); if (V.estado === "buscando") clearTimeout(V.tope); if (ws) try { ws.close(); } catch (e) {} }
  });
  addEventListener("online", () => { if (V.estado === "buscando" && V.pendiente && !esperaOcultaVs()) renovarVs(); else if (!V.fuera && V.sala && ["jugando", "esperando", "esperaVuelta"].includes(V.estado) && !esperaOcultaVs()) renovarVs(); else VS.volverSiHay(); if (porCancelarVs().length) cancelarAparteVs(null); });
  addEventListener("pageshow", (e) => { if (e.persisted) VS.volverSiHay(); });
  // Con un enlace ?vs=: si es tu propio reto (o tienes un combate a medias), vuelves a él; si no, se mira quién te reta
  V.sala = guardada;
  if (VS_CODIGO && !(guardada && (guardada.codigo === VS_CODIGO || (guardada.empezado && !guardada.acabado)))) {
    if (guardada && !guardada.empezado) { V.mia = guardada; V.sala = null; } else if (guardada) olvidarSalaVs();      // tu reto sin aceptar solo se cancela si aceptas este
    mirarVs();
  } else { if (guardada && guardada.codigo !== VS_CODIGO) V.otro = VS_CODIGO; VS.volverSiHay(); }
})();
