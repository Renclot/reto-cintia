// Reto Cintia · combate en directo contra un amigo: la conexión con el servidor de combates (_claude/cintia/servidor_vs),
// las pantallas de retar y aceptar, el temporizador, las reacciones y el cartel final. La escena es la de rapido_ui.js:
// vs_vista.js convierte lo que manda el servidor en P.R, y todo lo de la escena que cambia va tras `R.remoto`.
// No cuenta para nada: aquí no se llama a apuntar(), registrar(), apuntaMio() ni a nada del ranking o las palizas.
"use strict";

// Hasta publicarlo (tarea 11), solo se ve con ?vs-pruebas, o si alguien abre un enlace de reto o ya tenía uno a medias
const VS_Q = new URLSearchParams(location.search);
const VS_CLAVE = "reto-cintia-vs";
const VS_CANCELAR = "reto-cintia-vs-cancelar";       // retos tuyos por cancelar que aún no han llegado al servidor
const VS_URL = EN_CASA && VS_Q.has("vs-local") ? CONFIG.vs_local : CONFIG.vs;
const VS_CODIGO = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test((VS_Q.get("vs") || "").trim().toUpperCase()) ? VS_Q.get("vs").trim().toUpperCase() : "";
// En mi ordenador, el enlace del reto apunta a esta misma web de pruebas; fuera, a la de verdad
const enlaceVs = (codigo) => (EN_CASA ? `${location.origin}${location.pathname}?vs-local&vs-pruebas&vs=${codigo}` : `${WEB}?vs=${codigo}`);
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
  ws: null, estado: "nada",          // nada | mirando | creando | aceptando | esperando | esperaVuelta | jugando | final
  sala: null,                         // { codigo, llave, lado, empezado, acabado, orden } (también en localStorage)
  pendiente: null,                    // lo que se manda en cuanto abre la conexión (crear, aceptar o mirar)
  rival: "", yo: "", de: "", nuevo: false, rq: null, vence: 0, raf: 0, cuenta: 0, tope: 0, reintento: 0, intentos: 0, fuera: false,
  cola: Promise.resolve(), silencio: false, ultimaReac: 0, agotados: 0, cancelando: 0,
  fin: null, revMia: false, revSuya: false, revCaducada: false, oculto: 0, deFondo: 0,
};

// ---------- lo guardado: { codigo, llave } y poco más ----------
const aMediasVs = (s) => !!(s && s.empezado && !s.acabado);
function leerSalaVs() { try { const s = JSON.parse(ALMACEN.getItem(VS_CLAVE)); if (s && typeof s.codigo === "string" && typeof s.llave === "string") return s; } catch (e) {} return null; }
function guardarSalaVs() { try { if (V.sala) ALMACEN.setItem(VS_CLAVE, JSON.stringify(V.sala)); } catch (e) {} }
function olvidarSalaVs() { V.sala = null; ALMACEN.removeItem(VS_CLAVE); }

// ---------- la conexión ----------
const abiertoVs = () => V.ws && V.ws.readyState === 1;
function mandarVs(m) { if (!abiertoVs()) return false; try { V.ws.send(JSON.stringify(m)); return true; } catch (e) { return false; } }
const hayQueSeguir = () => !V.fuera && (V.pendiente || (V.sala && V.estado !== "nada") || (V.sala && V.deFondo));
function conectarVs() {
  if (V.ws && V.ws.readyState <= 1) return;
  clearTimeout(V.reintento);
  let ws;
  try { ws = new WebSocket(VS_URL); } catch (e) { return reintentarVs(); }
  V.ws = ws;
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
    clearTimeout(V.tope); V.deFondo = 0;
    if (m.t === "reaccion") return bocadilloVs(m.lado, m.n);      // las reacciones no esperan a las animaciones
    const t0 = performance.now();
    V.cola = V.cola.then(() => tratarVs(m, t0)).catch((x) => console.error(x));
  };
  ws.onclose = () => {
    if (V.ws !== ws) return;
    V.ws = null;
    // «crear» o «aceptar» ya mandado y la conexión se cae sin contestar «sala»: no se repite (abriría otra sala o
    // chocaría con el asiento que ya tenías); se avisa y quien quiera lo vuelve a intentar
    if (V.mandado && V.pendiente && (V.pendiente.t === "crear" || V.pendiente.t === "aceptar")) return sinServidorVs();
    if (V.estado === "jugando") sinConexionVs();
    else if (V.estado === "nada" && aMediasVs(V.sala)) cajaVs("Sin conexión. Volviendo a conectar…");      // al recargar a mitad de un combate, con el servidor sin contestar
    if (hayQueSeguir()) reintentarVs();
  };
  ws.onerror = () => {};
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
  if (!hayQueSeguir()) return;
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
  const ws = V.ws; V.ws = null; V.pendiente = null;
  if (ws) try { ws.close(); } catch (e) {}
}
// Lo que pide quien toca un botón (crear, aceptar, mirar): si en 8 s no contesta el servidor, se le dice
function pedirVs(m) {
  V.fuera = false; V.pendiente = m; V.intentos = 0; V.mandado = false;
  clearTimeout(V.tope); V.tope = setTimeout(sinServidorVs, SIN_SERVIDOR);
  if (abiertoVs()) { if (mandarVs(m)) V.mandado = true; } else conectarVs();
}
const botonCintiaVs = ["Jugar contra Cintia", "oro", () => { ocultarCajaVs(); if (combateGuardado()) seguirCombate(); else empezarRapido(); }];
function sinServidorVs() {
  const antes = V.estado;
  cerrarConexionVs(); V.estado = "nada";
  if (antes === "jugando" || antes === "final") return;
  if (!$("r-juego").hidden && P.R && P.R.remoto) cerrarRapido();
  cajaVs("Ahora mismo no se puede jugar contra amigos. Prueba en un rato. Contra Cintia sí puedes", [botonCintiaVs]);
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
const ocultarCajaVs = () => { $("vs-caja").hidden = true; };
const botonRetarVs = ["Reta a un amigo", "oro", () => VS.retar()];
function errorVs(texto, botones = [botonRetarVs]) {
  cerrarConexionVs(); V.estado = "nada";
  if (!$("r-juego").hidden && P.R && P.R.remoto) cerrarRapido();
  cajaVs(esc(texto), botones);
  $("vs-caja").classList.add("vs-error");
}
function pantallaEsperaVs() {
  V.estado = "esperando";
  const enlace = enlaceVs(V.sala.codigo);
  cajaVs("Esperando a tu amigo", [
    ["Mandar el enlace", "oro", async (b) => {
      const texto = "Te reto a un combate Pokémon con equipos al azar. ¿Me ganas?";
      if (navigator.share) { try { await navigator.share({ text: texto, url: enlace }); return; } catch (e) { if (e.name === "AbortError") return; } }
      const bien = await alPortapapeles(`${texto} ${enlace}`, b); b.textContent = bien ? "Copiado. Pégalo en WhatsApp" : "Cópialo de aquí";
    }],
    ["Copiar el enlace", "", async (b) => { const bien = await alPortapapeles(enlace, b); b.textContent = bien ? "Copiado" : "Cópialo de aquí"; }],
    // Con la conexión abierta, se cancela por ella; además, por otra aparte y sin asiento, que se reintenta si no hay red
    ["Cancelar", "enlace", () => { const s = V.sala; mandarVs({ t: "cancelar" }); olvidarSalaVs(); cerrarConexionVs(); V.estado = "nada"; ocultarCajaVs(); if (s) cancelarAparteVs(s); }],
  ], `<span class="vs-codigo">${esc(enlace.replace(/^https?:\/\//, ""))}</span>`);
  $("vs-caja").classList.remove("vs-error");
}

// ---------- los mensajes del servidor, de uno en uno ----------
async function tratarVs(m, t0) {
  switch (m.t) {
    case "sala": {
      const crea = V.pendiente && V.pendiente.t === "crear";
      V.pendiente = null;
      V.sala = { codigo: m.codigo, llave: m.llave, lado: m.lado, empezado: false, acabado: false };
      guardarSalaVs();
      contar(crea ? "vs-creado" : "vs-aceptado");      // solo cuántos, sin nombres (en mi ordenador GoatCounter no cuenta)
      return;
    }
    case "espera":
      if (m.rival) { V.estado = "esperaVuelta"; V.rival = m.rival; cajaVs(`Esperando a que ${esc(m.rival)} vuelva…`); $("vs-caja").classList.remove("vs-error"); }
      else if (V.sala) pantallaEsperaVs();
      return;
    case "reto":
      V.pendiente = null; V.estado = "mirando"; V.de = m.de;
      cajaVs(`<b>${esc(m.de)}</b> te reta a un combate`, [["Aceptar", "oro", () => VS.aceptar(VS_CODIGO)]]);
      $("vs-caja").classList.remove("vs-error");
      return;
    case "empieza": {
      const revancha = V.estado === "final";
      if (revancha) contar("vs-revancha");
      Object.assign(V, { rival: m.rival, yo: m.yo, nuevo: true, estado: "jugando", rq: null, agotados: 0, fin: null, revMia: false, revSuya: false, revCaducada: false });
      if (V.sala) { Object.assign(V.sala, { empezado: true, acabado: false, orden: null }); guardarSalaVs(); }
      ocultarCajaVs();
      if (revancha && !$("r-hoja").hidden) cerrarHoja();
      return;
    }
    case "turno":
      if (V.nuevo || !P.R || !P.R.remoto) return iniciarVs(m, t0);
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
      contar("vs-acabado");
      return finalVs(!!m.gano, m.motivo, false, m.empate === true);
    case "revancha": V.revSuya = true; pintarRevanchaVs(); return;
    case "fuera":
      V.fuera = true; cerrarConexionVs(); V.estado = "nada";
      if (!$("r-juego").hidden && P.R && P.R.remoto) cerrarRapido();
      cajaVs("Este combate sigue en otra pestaña"); $("vs-caja").classList.add("vs-error");
      return;
    case "error": return errorDelServidorVs(m.e);
  }
}
function errorDelServidorVs(e) {
  const est = V.estado;
  if (e === "mal" && est === "jugando" && V.rq !== null) {      // esa elección no vale: otra
    P.ocupado = false; pedirJugada(); $("r-texto").textContent = "Eso ahora no se puede. Elige otra cosa."; if (V.vence) relojVs(V.vence - performance.now(), performance.now());
    return;
  }
  if (e === "caducado" && est === "final") {          // la revancha ha caducado (2 min): ya no hay sala
    V.revCaducada = true; olvidarSalaVs(); cerrarConexionVs(); pintarRevanchaVs();
    return;
  }
  if (e === "ocupado") { olvidarSalaVs(); return errorVs("Ese reto ya lo ha aceptado otra persona"); }
  // Antes de sentarse, «cortado» es que el servidor no acepta retos ahora (va a actualizarse o está lleno): «prueba en un rato»
  if (e === "cortado" && (est === "creando" || est === "aceptando" || est === "mirando")) return sinServidorVs();
  if (e === "cortado") { olvidarSalaVs(); return errorVs("El combate se ha cortado. No cuenta para nada"); }
  if (e === "lleno") return errorVs("Hay demasiados retos abiertos desde tu conexión. Cierra alguno o prueba en un rato.", [botonCintiaVs]);
  if (e === "caducado") {
    const s = V.sala; olvidarSalaVs();
    if (est === "esperaVuelta") return errorVs(`${V.rival} no ha vuelto. Rétale tú`);
    if (est === "mirando" || est === "aceptando") return errorVs(`Este reto ya no está. Pídele a ${V.de || "tu amigo"} otro enlace, o reta tú a alguien`);
    if (est === "jugando" || (s && s.empezado && !s.acabado)) return errorVs("El combate se ha cortado. No cuenta para nada");      // el servidor se ha reiniciado
    if (est === "esperando") return errorVs("Este reto ya no está.");
    cerrarConexionVs(); V.estado = "nada";                // al cargar, un reto viejo que ya no está: se olvida sin decir nada
    // Si se recargó con la escena abierta por ese reto viejo, sigue el combate guardado contra Cintia, como siempre
    if (history.state && history.state.rapido && $("r-juego").hidden) { if (combateGuardado()) seguirCombate(); else history.replaceState(null, ""); }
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
  P.vez = (P.vez || 0) + 1;
  for (let i = 0; P.cargando && i < 100; i++) await new Promise((ok) => setTimeout(ok, 100));
  await cargarMotor();
  return SIM.Dex.forGen(4);
}
function abrirEscenaVs() {
  abrirPantalla(1);
  const j = $("r-juego"); j.classList.add("remoto"); j.setAttribute("aria-label", `Combate contra ${V.rival}`);
  $("vs-cara").hidden = false; $("vs-cara").setAttribute("aria-label", "Reacciones"); pintarReacVs();
}
async function iniciarVs(m, t0) {
  V.nuevo = false;
  const dex = await motorVs();
  const R = remotoDesde(m.vista, m.lineas, { yo: V.yo, rival: V.rival }, dex);
  ponerEqVs(m.vista);
  Object.assign(P, { R, ver: {}, visto: {}, ocupado: true, clima: null, roto: false, repe: null });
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
  if (P.R.b.ended) { V.rq = null; ponerBolas(); bloquear(); return; }      // el final llega ahora con {t:"fin"}
  if (m.rq !== null && m.rq !== undefined) { V.rq = m.rq; pedirJugada(); relojVs(m.plazo, t0); }
  else { V.rq = null; esperandoRivalVs(); }
}
function esperandoRivalVs() { P.ocupado = false; bloquear(); if (!V.cuenta) $("r-texto").textContent = `Esperando a ${V.rival}…`; }
// Al volver (recarga, cobertura, otra pestaña): todo el combate de golpe, sin repetir animaciones, como al seguir uno guardado
async function rehacerVs(m, t0) {
  Object.assign(V, { rival: m.rival, yo: m.yo, nuevo: false, estado: m.fin ? "final" : "jugando", rq: null, revMia: false, revSuya: false, revCaducada: false });      // la revancha que pediste se retiró al irte; la suya, si la hay, llega detrás
  if (V.sala) { V.sala.empezado = true; if (m.fin) V.sala.acabado = true; guardarSalaVs(); }
  ocultarCajaVs(); pararCuentaVs(); ocultarRelojVs();
  const dex = await motorVs();
  const R = remotoDesde(m.vista, m.lineas, { yo: V.yo, rival: V.rival }, dex);
  ponerEqVs(m.vista);
  Object.assign(P, { R, ver: {}, visto: {}, ocupado: true, clima: null, roto: false, repe: null });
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
  if (m.fin) return finalVs(!!m.fin.gano, m.fin.motivo, true, m.fin.empate === true);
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
  const R = P.R; if (!R || !R.remoto) return;
  // Empate: el servidor manda «empate: true» (por KO o porque a los dos se les acaba el tiempo a la vez por 2.ª vez). Si no
  // lo trajera, el de KO se ve igual en la escena: «|tie» o nadie en pie (vs_vista.js deja winner en null).
  const empate = !gano && (empateServidor || (motivo === "ko" && R.b.ended && R.b.winner === null));
  V.fin = { gano, motivo, empate };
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
  d.innerHTML = `<div class="vs-marcador"><span>${esc(V.yo)}</span><b aria-label="${a} a ${b}">${a}-${b}</b><span>${riv}</span></div>
    <div class="vs-fin-texto"><h2>${titulo}</h2><p>${por}</p>${cartelResumen(gano)}
      <p class="vs-rev" id="vs-rev" role="status" hidden></p>
      <p class="r-cuando">Contra amigos no cuenta para el ranking ni para las palizas.</p></div>
    <div class="r-pie"></div>`;
  const pie = d.querySelector(".r-pie"), pon = (t, clase, f, id) => { const x = document.createElement("button"); x.className = clase; x.textContent = t; x.onclick = () => f(x); if (id) x.id = id; pie.append(x); return x; };
  const rev = pon("Revancha", "boton oro", () => { if (V.revMia || V.revCaducada) return; if (mandarVs({ t: "revancha" })) { V.revMia = true; pintarRevanchaVs(); } }, "vs-revancha");
  pon("Compartir", "boton", (x) => compartirVs(x));
  pon("Reta a otro amigo", "boton", () => { limpiarVs(); cerrarRapido(); VS.retar(); });
  pon("Salir", "enlace", () => VS.salir());
  P.hoja = 0; $("r-hoja").hidden = false; detras(true); d.scrollTop = 0; rev.focus({ preventScroll: true });
  d.style.pointerEvents = "none"; setTimeout(() => (d.style.pointerEvents = ""), 450);      // quien venía tocando para ir rápido no pulsa nada sin querer
  pintarRevanchaVs();
}
function pintarRevanchaVs() {
  const b = $("vs-revancha"), t = $("vs-rev");
  if (!b || !t || V.estado !== "final") return;
  b.disabled = V.revMia || V.revCaducada;
  b.textContent = V.revCaducada ? "Revancha" : V.revMia ? `Esperando a ${V.rival}…` : V.revSuya ? "¡Revancha!" : "Revancha";
  t.hidden = !(V.revSuya || V.revCaducada);
  t.textContent = V.revCaducada ? "La revancha ha caducado." : `${V.rival} quiere la revancha`;
}
// La frase de la tarjeta, según cómo ha acabado: expresiones de Renclot, sin tacos (la tarjeta sale de la web)
function fraseVs(a, b) {
  const { gano, empate, motivo } = V.fin;
  if (empate) return "Absolute cinema";
  if (motivo !== "ko") return gano ? "Adiós, adiós" : "Es lo que hay";
  if (gano) return a >= 4 ? "Muy fácil, eh" : a === 1 ? "No me lo puedo creer" : "Soy un genio";
  return b >= 4 ? "Lo mío es surrealista" : b === 1 ? "¡Qué locura!" : "La vida es durísima";
}
// La tarjeta del resultado, vertical (historias y estados), con las bandas del «VS» del juego: tu equipo arriba (azul), el del rival abajo
// (rojo), el marcador en medio y la frase en la caja de texto. Los debilitados quedan en sombra, la banda de quien pierde se oscurece y lo que
// el rival no ha enseñado es una Ball. Arriba y abajo queda aire: ahí ponen lo suyo Instagram y WhatsApp. Lleva a la web, no al reto.
async function tarjetaVs() {
  const R = P.R, W = 1080, H = 1920, c = document.createElement("canvas"), g = c.getContext("2d"), NOCHE = "#211629", ORO = "#ffe05a", { gano, empate } = V.fin;
  c.width = W; c.height = H;
  await document.fonts.load('64px "Platino"', "RETO").catch(() => {});
  const lados = R.b.sides.map((s) => s.pokemon), [a, b] = R.b.sides.map((s) => s.pokemonLeft);
  const [banda, ball, texto, ...fotos] = await Promise.all([traerImg("img/vs/banda_tu.png"), traerImg("img/platino/ball.png"), traerImg("img/platino/texto_marco.png"), ...lados.map((l) => Promise.all(l.map((p) => (p.oculto ? null : traerImg(sprite(p.baseSpecies.num))))))]);
  g.imageSmoothingEnabled = false;
  g.fillStyle = NOCHE; g.fillRect(0, 0, W, H);
  const pix = (t, x, y, tam, color, alinea = "left", ancho = 0, sombra = "#110713") => { g.textAlign = alinea; do g.font = `400 ${tam}px "Platino", monospace`; while (ancho && g.measureText(t).width > ancho && (tam -= 4) > 24); if (sombra) { g.fillStyle = sombra; g.fillText(t, x + tam / 16, y + tam / 16); } g.fillStyle = color; g.fillText(t, x, y); };
  const sombra = (im) => { const d = document.createElement("canvas"), q = d.getContext("2d"); d.width = im.width; d.height = im.height; q.drawImage(im, 0, 0); q.globalCompositeOperation = "source-atop"; q.fillStyle = "rgba(24, 14, 32, .78)"; q.fillRect(0, 0, d.width, d.height); return d; };
  const ALTO = 500, arriba = [280, 1040];
  lados.forEach((mons, l) => {
    const y = arriba[l], gana = !empate && gano === (l === 0);
    g.save(); g.beginPath(); g.rect(0, y, W, ALTO); g.clip();
    g.fillStyle = "#5a92e6"; g.fillRect(0, y, W, ALTO);
    if (banda) for (let x = 0; x < W; x += 2048) g.drawImage(banda, x, y, 2048, ALTO);
    if (l) { g.globalCompositeOperation = "color"; g.fillStyle = "#e0483c"; g.fillRect(0, y, W, ALTO); g.globalCompositeOperation = "source-over"; }
    if (!empate && !gana) { g.fillStyle = "rgba(33, 22, 41, .55)"; g.fillRect(0, y, W, ALTO); }
    mons.forEach((p, k) => {
      const x = 180 + (k % 3) * 360, base = y + (k < 3 ? 250 : 500), im = fotos[l][k];
      if (im) g.drawImage(p.fainted ? sombra(im) : im, x - 160, base - (k < 3 ? 280 : 300), 320, 320);
      else if (ball) g.drawImage(ball, x - 52, base - 177, 104, 104);
    });
    g.restore();
    if (gana) { g.fillStyle = ORO; g.fillRect(0, y - 8, W, 8); g.fillRect(0, y + ALTO, W, 8); }
  });
  pix("RETO CINTIA", W / 2, 180, 112, ORO, "center"); pix(WEB.replace(/^https?:\/\//, "").replace(/\/$/, ""), W / 2, 244, 44, "#fff", "center");
  pix(empate ? "¡Empate!" : `¡Gana ${gano ? V.yo : V.rival}!`, W / 2, 872, 88, ORO, "center", W - 80);
  pix(`${a}-${b}`, W / 2, 1008, 128, "#fff", "center");
  pix(V.yo, 40, 996, 56, "#fff", "left", 370); pix(V.rival, W - 40, 996, 56, "#fff", "right", 370);
  if (texto) g.drawImage(texto, 2, 2, 252, 43, 36, 1580, 1008, 172);
  pix(fraseVs(a, b), 84, 1690, 80, "#515159", "left", 830, texto ? "#c8c8d0" : null);
  return new Promise((ok) => { try { c.toBlob((x) => ok(x), "image/png"); } catch (e) { ok(null); } });
}
async function compartirVs(boton) {
  const { gano, empate } = V.fin, a = P.R.b.sides[0].pokemonLeft, b = P.R.b.sides[1].pokemonLeft;
  const texto = gano ? `Le he ganado a ${V.rival} ${a}-${b} en el Reto Cintia. ¿Te atreves?` : empate ? `Empate con ${V.rival} en el Reto Cintia. ¿Te atreves?` : `${V.rival} me ha ganado ${b}-${a} en el Reto Cintia. ¿Te atreves?`;
  const blob = await Promise.race([tarjetaVs().catch(() => null), new Promise((ok) => setTimeout(ok, 2500, null))]);
  const f = blob && new File([blob], "reto-cintia-amigo.png", { type: "image/png" });
  try {
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: `${texto} ${WEB}` });
    if (navigator.share) return await navigator.share({ text: texto, url: WEB });
  } catch (e) { if (e.name === "AbortError") return; }
  const bien = await alPortapapeles(`${texto} ${WEB}`, boton); boton.textContent = bien ? "Copiado" : "Cópialo de aquí";
}
// Fuera del combate y del cartel: la sala se olvida y se cierra la conexión (si había revancha pedida, el servidor la retira)
function limpiarVs() {
  olvidarSalaVs(); cerrarConexionVs(); ocultarRelojVs(); pararCuentaVs(); abrirReacVs(false);
  Object.assign(V, { estado: "nada", rq: null, fin: null, revMia: false, revSuya: false, revCaducada: false });
  quitarRemotoVs();
}
function quitarRemotoVs() {
  const j = $("r-juego"); j.classList.remove("remoto", "vs-reloj", "vs-poco"); j.setAttribute("aria-label", "Combate contra Cintia");
  $("vs-cara").hidden = true; $("vs-reac").hidden = true;
  document.querySelectorAll(".vs-bocadillo").forEach((x) => x.remove());
}

// ---------- lo que usan rapido_ui.js y los botones ----------
const VS = {
  retar() {
    if (V.sala && V.estado !== "nada" && V.estado !== "final") return VS.volverSiHay(true);      // ya tienes uno abierto
    limpiarVs(); SON.abrir(); nombreSiFalta();
    V.estado = "creando"; V.de = "";
    cajaVs("Preparando el reto…"); $("vs-caja").classList.remove("vs-error");
    pedirVs({ t: "crear", nombre: nombreGuardado() });
  },
  aceptar(codigo) {
    if (!codigo) return;
    if (!nombreGuardado()) { nombreSiFalta(); return pedirNombre(() => VS.aceptar(codigo), true, "Aceptar"); }
    SON.abrir(); V.estado = "aceptando";
    pedirVs({ t: "aceptar", codigo, nombre: nombreGuardado() });
  },
  elegir(que) {
    if (V.rq === null || P.ocupado || !$("r-hoja").hidden || V.estado !== "jugando") return;
    cerrarMenu(); abrirReacVs(false);
    if (!mandarVs({ t: "elige", rq: V.rq, que })) { $("r-texto").textContent = "Sin conexión. Volviendo a conectar…"; VS.volverSiHay(true); return; }
    V.agotados = 0; P.ocupado = true; bloquear(); ocultarRelojVs();
    const suyo = /^move (\d)/.exec(que); if (suyo) { const x = $("r-ataques").querySelector(`[data-mov="${suyo[1]}"]`); if (x) x.classList.add("elegido"); }
    $("r-texto").textContent = `Esperando a ${V.rival}…`;
  },
  salir() {
    if (V.estado === "jugando") {
      dialogoRapido("¿Te rindes?", `Si sales ahora, gana ${esc(V.rival)}.`, [
        ["Seguir jugando", "oro", () => {}],
        ["Rendirme", "linea", () => { if (!mandarVs({ t: "rendirse" })) { limpiarVs(); cerrarRapido(); } }],
      ]);
      P.alCerrar = cerrarHoja;
      return;
    }
    limpiarVs(); cerrarRapido();
  },
  // Hay un combate contra un amigo ya empezado: al recargar con la escena abierta, lo recupera esto y no el combate guardado
  aMedias: () => aMediasVs(V.sala || leerSalaVs()),
  // Al cargar, al volver a la pestaña, al recuperar la red: si hay un reto o un combate abierto, se vuelve a él
  volverSiHay(forzar = false) {
    if (V.fuera && !forzar) return;
    if (!V.sala) V.sala = leerSalaVs();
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
  if (!(VS_Q.has("vs-pruebas") || VS_CODIGO || guardada || porCancelar)) return;      // la web de siempre, tal cual
  if (porCancelar) cancelarAparteVs(null);
  if (VS_Q.has("vs-pruebas")) $("vs-ir").hidden = false;
  $("vs-ir").onclick = () => VS.retar();
  $("vs-cara").onclick = (e) => { e.stopPropagation(); abrirReacVs($("vs-reac").hidden); };
  $("vs-reac").onclick = (e) => {
    const r = e.target.closest("[data-reac]");
    if (r) return reaccionarVs(+r.dataset.reac);
    if (e.target.closest(".vs-silencio")) { V.silencio = !V.silencio; pintarReacVs(); if (V.silencio) document.querySelectorAll(".vs-bocadillo.suyo").forEach((x) => x.remove()); }
  };
  $("r-juego").addEventListener("pointerdown", (e) => { if (!$("vs-reac").hidden && !e.target.closest("#vs-reac, #vs-cara")) abrirReacVs(false); });
  // Si la escena se cierra por otro camino (el «atrás» del móvil en el cartel final), la sala se olvida igual
  new MutationObserver(() => { if ($("r-juego").hidden && (V.estado === "final" || V.estado === "jugando") && !V.fuera) { if (V.estado === "final") limpiarVs(); else quitarRemotoVs(); } })
    .observe($("r-juego"), { attributes: true, attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden") return VS.volverSiHay();
    V.oculto = performance.now();
    // Un reto sin empezar y te vas a WhatsApp: el móvil congela la pestaña sin cerrar el socket y el servidor te daría por
    // conectado hasta 35 s; si tu amigo aceptara entonces, empezaría un combate que no ves. Se suelta la conexión: el
    // servidor sabe que no estás (y espera 3 min a que vuelvas) y al volver se reconecta con «volver»
    if ((V.estado === "esperando" || V.estado === "esperaVuelta") && V.ws) { const ws = V.ws; V.ws = null; clearTimeout(V.reintento); try { ws.close(); } catch (e) {} }
  });
  addEventListener("online", () => { VS.volverSiHay(); if (porCancelarVs().length) cancelarAparteVs(null); });
  addEventListener("pageshow", (e) => { if (e.persisted) VS.volverSiHay(); });
  // Con un enlace ?vs=: si es tu propio reto (o tienes un combate a medias), vuelves a él; si no, se mira quién te reta
  V.sala = guardada;
  if (VS_CODIGO && !(guardada && (guardada.codigo === VS_CODIGO || (guardada.empezado && !guardada.acabado)))) {
    if (guardada) { if (!guardada.empezado) cancelarAparteVs(guardada); olvidarSalaVs(); }      // tu reto sin aceptar se cancela, no se queda colgado
    V.estado = "mirando"; V.de = "";
    cajaVs("Mirando quién te reta…");
    pedirVs({ t: "mirar", codigo: VS_CODIGO });
  } else VS.volverSiHay();
})();
