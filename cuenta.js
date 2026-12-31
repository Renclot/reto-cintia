// Cuentas opcionales: nombre y contraseña, sin correo. Guardan lo de «Tu entrenador» (club.js) en el servidor de _claude\cintia\servidor.
// Sin CONFIG.cuentas no aparece nada y todo sigue como antes. La contraseña no sale de aquí: se manda una clave calculada con ella.
const CUENTAS = !window.HTMLDialogElement || !window.crypto.subtle ? "" : SERVIDOR;      // en un navegador muy viejo no salen
const CTA = "reto-cintia-cuenta", ANTES = "reto-cintia-antes", VUELTAS = 600000;
const leeJSON = (k) => { try { return JSON.parse(ALMACEN.getItem(k)) || null; } catch (e) { return null; } };
const laCuenta = () => leeJSON(CTA), ponCuenta = (x) => ALMACEN.setItem(CTA, JSON.stringify({ ...laCuenta(), ...x }));
const normaCuenta = (n) => n.normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();      // igual que en trabajador.js

async function pide(ruta, cuerpo = {}, { ficha, keepalive, espera = 12000 } = {}) {
  const corta = new AbortController(), reloj = setTimeout(() => corta.abort(), espera);
  try {
    const r = await fetch(`${CUENTAS}/${ruta}`, { method: "POST", keepalive, signal: corta.signal, headers: { "Content-Type": "application/json", ...(ficha ? { Authorization: "Bearer " + ficha } : {}) }, body: JSON.stringify(cuerpo) });
    const j = await r.json(); if (!r.ok) throw Object.assign(new Error(j.error || "servidor"), { j });
    return j;
  } catch (e) { throw e.j ? e : new Error("red"); } finally { clearTimeout(reloj); }
}
const PEGAS = { red: "No llego al servidor. Mira tu conexión y prueba otra vez.", get servidor() { return RIVAL_ES === 3 ? "El servidor está buscando piedras con Máximo. Prueba en un rato." : RIVAL_ES === 2 ? "El servidor está como Rojo: no contesta. Prueba en un rato." : "El servidor está como Cintia, sin piedad. Prueba en un rato."; }, espera: "Demasiados intentos seguidos. Espera un rato y vuelve.", ocupado: "Ese nombre ya tiene dueño. Prueba con otro.",
  nombre: "El nombre lleva de 3 a 16 letras o números.", mal: "El nombre o la contraseña no están bien.", sesion: "Tienes que volver a entrar.", datos: "Algo no cuadra. Recarga la página y prueba otra vez." };
const pega = (e, cambia = {}) => cambia[e.message] || PEGAS[e.message] || PEGAS.servidor;
async function calcula(que, nombre, secreto) {          // PBKDF2 con el nombre de sal: lenta a propósito
  const t = new TextEncoder(), k = await crypto.subtle.importKey("raw", t.encode(secreto.normalize("NFC")), "PBKDF2", false, ["deriveBits"]);
  const b = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: VUELTAS, salt: t.encode(`reto-cintia|${que}|${normaCuenta(nombre)}`) }, k, 256);
  return Array.from(new Uint8Array(b), (x) => x.toString(16).padStart(2, "0")).join("");
}
const FLOJAS = new Set(["12345678", "123456789", "1234567890", "password", "contraseña", "contrasena", "qwertyui", "qwertyuiop", "pokemon1", "pokemon123", "cintia123", "renclot1", "renclot123"]);
function contraMala(c, nombre) {
  if (c.length < 8) return "La contraseña, de 8 caracteres o más.";
  return FLOJAS.has(c.toLowerCase()) || normaCuenta(c) === normaCuenta(nombre) || /^(.)\1+$/.test(c) ? "Esa contraseña la saca cualquiera. Pon otra." : "";
}

// El equipo de rescate: seis distintos, en orden. Sin los Nidoran, que escritos son iguales.
let SUELTOS = null; const suelto = () => SUELTOS || (SUELTOS = new Map(NOMBRES_ES.pokemon.map((n, i) => [igualado(n), i]).filter(([, i]) => i > 0 && i !== 29 && i !== 32)));      // 28/12: al usarlo, por si rapido_nombres.js aún no ha bajado (sin esto se rompía toda la cuenta)
function equipoRescate() {
  const pool = [...suelto().values()], sale = [], x = new Uint32Array(1), tope = Math.floor(2 ** 32 / pool.length) * pool.length;
  while (sale.length < 6) { crypto.getRandomValues(x); const e = pool[x[0] % pool.length]; if (x[0] < tope && !sale.includes(e)) sale.push(e); }
  return sale;
}

// ---------- lo que se guarda ----------
const DE_RUTA = "reto-ruta-mejor13-";      // 30/12: tus mejores viajes de La Ruta van con la cuenta; el que está a medias, no
const paraGuardar = () => { const { faltan, ...club } = loMio(); const rutas = Object.fromEntries(ALMACEN.claves().filter((k) => k.startsWith(DE_RUTA)).map((k) => [k.slice(DE_RUTA.length), leeJSON(k)]).filter(([, x]) => x)); return { club: { ...club, rutas }, objetivo: OBJETIVO }; };
// Junta lo del servidor (a) con lo de aquí (b). Las compras del servidor van delante, para que en todos los aparatos salga lo mismo.
function juntar(a, b) {
  const A = a.club || {}, B = b.club || {}, dias = {};
  for (const de of [A.dias || {}, B.dias || {}]) for (const [f, d] of Object.entries(de)) for (const [m, x] of Object.entries(d)) {
    const s = (dias[f] = dias[f] || {}), c = s[m];
    s[m] = !c ? { ...x } : { i: Math.max(c.i, x.i), d: Math.max(c.d, x.d), v: c.v || x.v, m: Math.max(c.m, x.m), iv: c.v ? c.iv : x.iv, z: c.z || x.z || 0, w: Math.max(c.w || 0, x.w || 0) };
  }
  const ropa = (B.t || 0) > (A.t || 0) || !A.lleva ? B : A, meta = (B.ot || 0) > (A.ot || 0) ? b : a;
  const rutas = {}; for (const de of [A.rutas || {}, B.rutas || {}]) for (const [r, x] of Object.entries(de)) { const y = rutas[r] || { m: -1, veces: 0, gana: 0 }; rutas[r] = { m: Math.max(y.m, x.m ?? -1), veces: Math.max(y.veces || 0, x.veces || 0), gana: Math.max(y.gana || 0, x.gana || 0) }; }
  return { club: { rutas, dias, otros: soloMayor([...new Set([...(A.otros || []), ...(B.otros || [])])]), lleva: ropa.lleva || "", t: ropa.t || 0, ot: Math.max(A.ot || 0, B.ot || 0) }, objetivo: meta.objetivo || "" };
}
function ponerDatos(d) {
  const { faltan } = loMio(), { rutas, ...club } = d.club; for (const [r, x] of Object.entries(rutas || {})) ALMACEN.setItem(DE_RUTA + r, JSON.stringify(x)); ALMACEN.setItem(MIO, JSON.stringify({ ...club, ...(faltan ? { faltan } : {}) }));
  OBJETIVO = d.objetivo; if (OBJETIVO) ALMACEN.setItem("reto-cintia-objetivo", OBJETIVO); else ALMACEN.removeItem("reto-cintia-objetivo");
}
let relojCuenta = 0, guardando = null;
function cuentaSucia() { const c = laCuenta(); if (!c || !c.ficha) return; ponCuenta({ sucia: (c.sucia || 0) + 1 }); clearTimeout(relojCuenta); relojCuenta = setTimeout(() => guardarCuenta().catch(() => {}), 15000); }
function guardarCuenta(keepalive) { return guardando || (guardando = guardarYa(keepalive).finally(() => { guardando = null; })); }
async function guardarYa(keepalive) {
  clearTimeout(relojCuenta);
  for (let k = 0; k < 4; k++) {
    const c = laCuenta(); if (!c || !c.ficha || !c.sucia) return;
    try {
      const r = await pide("guardar", { datos: paraGuardar(), version: c.version }, { ficha: c.ficha, keepalive });
      const ya = laCuenta(); if (!ya || ya.ficha !== c.ficha) return;
      ponCuenta({ version: r.version, sucia: ya.sucia === c.sucia ? 0 : ya.sucia });
    } catch (e) {
      if (e.message === "version") { ponerDatos(juntar(e.j.datos, paraGuardar())); ponCuenta({ version: e.j.version }); continue; }      // otro aparato guardó antes
      if (e.message === "sesion") caducada(c.ficha);
      throw e;
    }
  }
  if ((laCuenta() || {}).sucia) throw new Error("servidor");
}
function caducada(ficha) { const c = laCuenta(); if (c && c.ficha === ficha) { ponCuenta({ ficha: "" }); verCuenta(); } }
async function traerCuenta() {                          // al abrir la web: lo que haya hecho en otro aparato
  const c = laCuenta(); if (!c || !c.ficha) return;
  try {
    const r = await pide("datos", {}, { ficha: c.ficha }), ya = laCuenta(); if (!ya || ya.ficha !== c.ficha) return;
    const j = juntar(r.datos, paraGuardar()); ponerDatos(j); ponCuenta({ version: r.version });
    if (JSON.stringify(j) !== JSON.stringify(juntar(r.datos, { club: {} }))) cuentaSucia();
    verClub(); if (RANKING.length) verRanking();
  } catch (e) { if (e.message === "sesion") caducada(c.ficha); }
}
addEventListener("pagehide", () => guardarCuenta(true).catch(() => {}));
let trajo = Date.now(); document.addEventListener("visibilitychange", () => { if (document.hidden || Date.now() - trajo < 120000 || !$("r-juego").hidden) return; trajo = Date.now(); traerCuenta(); });      // al volver: por si has jugado en otro aparato

// ---------- entrar y salir ----------
// Lo que es de la persona y no del aparato. La música, los sonidos y la velocidad se quedan como estén.
const DEL_APARATO = /^reto-cintia-(musica|sonidos|rapida|rapido-sabe|rival|frases|cuenta|cuenta-vista|antes)$/;
const susClaves = () => ALMACEN.claves().filter((k) => (k.startsWith("reto-cintia-") && !DEL_APARATO.test(k)) || /^reto-(ruta-(?!cola|region|dura|vengados)|pb-hoy$|ya63$)/.test(k));
const foto = () => Object.fromEntries(susClaves().map((k) => [k, ALMACEN.getItem(k)]));
const tieneAlgo = () => { const c = miClub(); return c.dias > 0 || c.puntos > 0; };
// Lo que se estaba haciendo cuando hizo falta la cuenta (hoy, las ligas): {que, titulo, f}. Al tenerla, sigue solo. Al iniciar sesión se recarga la web, así que va apuntado en la pestaña.
const A_MEDIAS = "reto-cintia-a-medias"; let traeCuenta = null;
function conCuenta(s, f) { const c = laCuenta(); if (c && c.ficha) return f(); traeCuenta = { ...s, f }; abreCuenta(c ? "entrar" : "crear"); }
function loDeAntes() { try { const s = JSON.parse(sessionStorage.getItem(A_MEDIAS)); sessionStorage.removeItem(A_MEDIAS); return s; } catch (e) { return null; } }
const volver = () => {
  if (traeCuenta) { try { sessionStorage.setItem(A_MEDIAS, JSON.stringify(traeCuenta)); } catch (e) {} history.replaceState(null, "", location.pathname + location.search); } else location.hash = "club";
  location.reload();
};
function entrarCon(r, junta) {
  const otro = r.jugador !== idJugador();
  let datos = r.datos;
  if (otro && junta) {                                  // también lo que solo está en el registro
    const suelto = Object.fromEntries(casillas(FILAS_DE.get(idJugador()) || []));
    datos = juntar(datos, juntar({ club: { dias: suelto } }, paraGuardar()));
  } else if (!otro) datos = juntar(datos, paraGuardar());
  if (otro) { mandarClub(); if (!junta && tieneAlgo()) ALMACEN.setItem(ANTES, JSON.stringify(foto())); const suyo = junta || !tieneAlgo(); susClaves().filter((k) => !suyo || !/^reto-(ruta|pb)/.test(k)).forEach((k) => ALMACEN.removeItem(k)); }      // el viaje a medias se queda si es de la misma persona
  ALMACEN.setItem("reto-cintia-jugador", r.jugador); ALMACEN.setItem("reto-cintia-nombre", r.nombre); ponerDatos(datos);
  ALMACEN.setItem(CTA, JSON.stringify({ ficha: r.ficha, nombre: r.nombre, version: r.version, sucia: 1 }));
}
async function salirCuenta() {
  mandarClub(); if (!(await vaciaCola())) throw new Error("red"); await guardarCuenta(); const c = laCuenta();
  if (c.ficha) await pide("salir", {}, { ficha: c.ficha }).catch(() => {});
  olvidar();
}
function olvidar() {                                    // se va el de la cuenta y vuelve el que hubiera antes
  const antes = leeJSON(ANTES); susClaves().forEach((k) => ALMACEN.removeItem(k)); [CTA, ANTES].forEach((k) => ALMACEN.removeItem(k));
  if (antes) for (const [k, v] of Object.entries(antes)) ALMACEN.setItem(k, v);
}

// ---------- pantallas ----------
const cPuerta = (v) => `<div class="c-puerta">${[["crear", "Crear cuenta"], ["entrar", "Entrar"]].map(([k, t]) => `<button type="button" data-va="${k}" aria-pressed="${k === v}">${t}</button>`).join("")}</div>`;
const cNombre = (v = "", mas = "") => `<label for="c-nombre">Nombre</label><input id="c-nombre" name="username" class="campo" maxlength="16" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(v)}" ${mas}>`;
const cContra = (id, que, auto, nota = "") => `<label for="${id}">${que}</label><span class="c-contra"><input id="${id}" class="campo" type="password" maxlength="72" autocomplete="${auto}"><button type="button" data-ver="${id}" aria-label="Ver la contraseña" aria-pressed="false">Ver</button></span>${nota ? `<small>${nota}</small>` : ""}`;
const cMal = `<p class="estado mal" id="c-mal" role="alert"></p>`;
const cBoton = (t, v, clase = "") => `<button type="button" class="boton ${clase}" data-va="${v}">${t}</button>`;
const cSeis = () => `<fieldset class="c-seis"><legend>Tu equipo de rescate, en orden</legend>${[1, 2, 3, 4, 5, 6].map((k) => `<input class="campo" list="c-pokes" aria-label="Pokémon ${k}" placeholder="${k}" autocomplete="off" spellcheck="false">`).join("")}</fieldset><datalist id="c-pokes">${[...suelto().values()].map((i) => `<option value="${esc(NOMBRES_ES.pokemon[i])}">`).join("")}</datalist>`;
const cEquipo = (e) => `<ol class="c-equipo">${e.map((i, k) => `<li><img src="${sprite(i)}" alt="" width="80" height="80"><b>${k + 1}. ${esc(NOMBRES_ES.pokemon[i])}</b></li>`).join("")}</ol>`;
let pendiente = null, cerrable = true;
const VISTAS = {
  crear: () => `${cPuerta("crear")}${traeCuenta && traeCuenta.titulo ? `<h2>${esc(traeCuenta.titulo)}</h2><p>En las ligas se entra con cuenta, para que nadie juegue en tu nombre. Nombre y contraseña, sin correo.</p>` : "<h2>Guarda lo que ganes</h2><p>Tus puntos, skins y logros en cualquier móvil o PC. Y el nombre, para ti.</p>"}${cNombre(nombreGuardado())}<small>Sale en el ranking. Mejor un mote que tu nombre real.</small>
    ${cContra("c-contra", "Contraseña", "new-password", "De 8 caracteres o más. Que no sea la de otra cuenta tuya.")}${cMal}<button class="boton oro">Crear cuenta</button>${$("club").open || traeCuenta ? "" : cBoton("Ver mi perfil sin cuenta", "perfil")}
    <p class="c-letra">No hace falta cuenta para jugar. Si tienes menos de 14, créala con alguien de casa. <a href="privacidad.html" target="_blank" rel="noopener">Qué guardo y qué no</a></p>`,
  rescate: () => `<h2>Tu equipo de rescate</h2><p>${pendiente.vuelve ? "Contraseña cambiada. El equipo de antes ya no vale: ahora son estos seis, en este orden. Haz captura." : "Si olvidas la contraseña, entras con estos seis, en este orden. Haz captura, que no te los puedo volver a enseñar."}</p>${cEquipo(pendiente.equipo)}${cMal}<button class="boton oro">Ya tengo la captura</button>
    <p class="c-letra">No se lo enseñes a nadie. Con esto se entra en tu cuenta.</p>`,
  entrar: () => `${laCuenta() ? "" : cPuerta("entrar")}<h2>Hola otra vez</h2>${cNombre((laCuenta() || {}).nombre || "")}${cContra("c-contra", "Contraseña", "current-password")}${cMal}<button class="boton oro">Entrar</button>${cBoton("He olvidado la contraseña", "rescatar")}${laCuenta() ? cBoton("Quitar esta cuenta de aquí", "quitar") : ""}`,
  rescatar: () => `<h2>Vuelve con tu equipo</h2>${cNombre((laCuenta() || {}).nombre || "")}${cSeis()}${cContra("c-contra", "Contraseña nueva", "new-password", "De 8 caracteres o más.")}${cMal}<button class="boton oro">Cambiar la contraseña</button>${cBoton("Volver", "entrar")}`,
  juntar: () => `<h2>Hola otra vez, ${esc(pendiente.r.nombre)}</h2><p>Aquí tenías ${miClub().saldo} PB de jugar sin cuenta. ¿Los sumo a la tuya?</p><button class="boton oro">Sí, júntalos</button>${cBoton("No, déjalos", "nojunta")}<p class="c-letra">Si dices que no, vuelven cuando salgas de la cuenta.</p>`,
  clave: () => `<h2>Cambiar la contraseña</h2>${cNombre(laCuenta().nombre, "readonly")}${cContra("c-vieja", "La de ahora", "current-password")}${cContra("c-contra", "La nueva", "new-password", "De 8 caracteres o más.")}${cMal}<button class="boton oro">Cambiarla</button>${cBoton("Volver", "cierra")}<p class="c-letra">Se cerrará en los demás sitios donde hayas entrado.</p>`,
  borrar: () => `<h2>Borrar la cuenta</h2><p>Se borra del servidor y el nombre queda libre. No se puede deshacer. También sales de tus ligas. Tu entrenador se queda en este navegador, y lo que ya salió en el ranking también.</p>${cNombre(laCuenta().nombre, "readonly")}${cContra("c-vieja", "Contraseña", "current-password")}${cMal}<button class="boton c-peligro">Borrar mi cuenta</button>${cBoton("Mejor no", "cierra")}`,
  quitar: () => `<h2>Quitar la cuenta de aquí</h2><p>Se pierde lo que hayas hecho en este navegador desde la última vez que se guardó. La cuenta sigue existiendo.</p>${cMal}<button class="boton c-peligro">Quitarla</button>${cBoton("Volver", "entrar")}`,
  hecho: () => `<h2>${pendiente.titulo}</h2><p>${pendiente.texto}</p><button class="boton oro">${pendiente.boton || "Seguir"}</button>`,
};
let vista = "";
function abreCuenta(v) {
  vista = v; cerrable = v !== "rescate"; const d = $("mi-cuenta"), l = miClub().lleva;
  $("mi-cuenta-arriba").hidden = v === "rescate" || v === "rescatar"; $("mi-cuenta-arriba").style.cssText = banda(l.b); $("mi-cuenta-arriba").innerHTML = ent(+l.s, 2);
  $("mi-cuenta-form").innerHTML = VISTAS[v](); $("mi-cuenta-cerrar").hidden = !cerrable;
  if (!d.open) d.showModal(); d.scrollTop = 0;
  const h = $("mi-cuenta-form").querySelector("h2"); h.tabIndex = -1; h.focus({ preventScroll: true });
}
const malCuenta = (t) => { const m = $("c-mal") || $("club-mal"); if (m) { m.textContent = t; if (t) m.scrollIntoView({ block: "nearest" }); } };
const valor = (id) => $(id).value;
function nombreBien() { const n = limpiarNombre(valor("c-nombre")); if (!n || normaCuenta(n).length < 2) { malCuenta(PEGAS.nombre); $("c-nombre").focus(); return ""; } return n; }
function contraBien(n) { const c = valor("c-contra"), mal = contraMala(c, n); if (mal) { malCuenta(mal); $("c-contra").focus(); return ""; } return c; }
function seisBien() {
  const l = [...document.querySelectorAll(".c-seis input")], e = l.map((x) => suelto().get(igualado(x.value.trim()))), k = e.findIndex((x) => !x);
  if (k < 0) return e;
  malCuenta(l[k].value.trim() ? `No conozco a ningún «${l[k].value.trim()}».` : `Falta el Pokémon ${k + 1}.`); l[k].focus(); return null;
}
let quitarYa = false;
const trasEntrar = async (r) => { if (r.jugador !== idJugador()) await vaciaCola(); if (r.jugador !== idJugador() && tieneAlgo()) { pendiente = { r }; return abreCuenta("juntar"); } entrarCon(r, false); volver(); };
const ENVIOS = {
  async crear() {
    const n = nombreBien(); if (!n) return; const c = contraBien(n); if (!c) return;
    if (!(await pide("libre", { nombre: n })).libre) throw new Error("ocupado");
    const equipo = equipoRescate(); pendiente = { n, equipo, clave: calcula("clave", n, c), rescate: calcula("rescate", n, equipo.join("-")) };
    pendiente.clave.catch(() => {}); pendiente.rescate.catch(() => {}); abreCuenta("rescate");
  },
  async rescate() {
    if (pendiente.vuelve) return trasEntrar(pendiente.vuelve);
    const { n, clave, rescate } = pendiente; let r;
    try { r = await pide("crear", { nombre: n, clave: await clave, rescate: await rescate, jugador: idJugador(), datos: paraGuardar() }); }
    catch (e) { if (e.message === "ocupado" || e.message === "nombre") abreCuenta("crear"); else { cerrable = true; $("mi-cuenta-cerrar").hidden = false; } throw e; }      // sin red: que se pueda salir
    ponerNombre(r.nombre); ALMACEN.setItem(CTA, JSON.stringify({ ficha: r.ficha, nombre: r.nombre, version: r.version })); apuntaClub("logro-cuenta"); const llega = miClub().saldo; cuentaSucia(); mandarClub(); contar("cuenta-nueva");
    if (traeCuenta) { const s = traeCuenta; contar("cuenta-nueva-liga"); verClub(); $("mi-cuenta").close(); return s.f(); }      // sin pantalla de más: a la liga
    pendiente = { titulo: "Cuenta creada", texto: `Tu entrenador ya está a salvo${llega ? `, con sus ${llega} PB` : ""}. Y ya puedes llevar al Dúo guay.`, boton: "Ver mi perfil" }; abreCuenta("hecho"); verClub();
  },
  async entrar() { const n = nombreBien(); if (!n) return; const c = valor("c-contra"); if (!c) return malCuenta("Falta la contraseña."); await trasEntrar(await pide("entrar", { nombre: n, clave: await calcula("clave", n, c) })); },
  async rescatar() {
    const n = nombreBien(); if (!n) return; const e = seisBien(); if (!e) return; const c = contraBien(n); if (!c) return;
    const equipo = equipoRescate(), [rescate, clave, rescateNuevo] = await Promise.all([calcula("rescate", n, e.join("-")), calcula("clave", n, c), calcula("rescate", n, equipo.join("-"))]);
    pendiente = { equipo, vuelve: await pide("rescatar", { nombre: n, rescate, clave, rescateNuevo }) }; abreCuenta("rescate");
  },
  async juntar() { entrarCon(pendiente.r, true); volver(); },
  async clave() {
    const { nombre, ficha } = laCuenta(), v = valor("c-vieja"); if (!v) return malCuenta("Falta la contraseña de ahora."); const c = contraBien(nombre); if (!c) return;
    await pide("clave", { clave: await calcula("clave", nombre, v), claveNueva: await calcula("clave", nombre, c) }, { ficha });
    pendiente = { titulo: "Contraseña cambiada", texto: "Tu equipo de rescate sigue siendo el mismo." }; abreCuenta("hecho");
  },
  async borrar() {
    const { nombre, ficha } = laCuenta(), v = valor("c-vieja"); if (!v) return malCuenta("Falta la contraseña.");
    await pide("borrar", { clave: await calcula("clave", nombre, v) }, { ficha });
    [CTA, ANTES].forEach((k) => ALMACEN.removeItem(k)); pendiente = { titulo: "Cuenta borrada", texto: "Sigues jugando como siempre, sin cuenta." }; abreCuenta("hecho"); verClub();
  },
  async quitar() { if (porMandar() && !quitarYa) { quitarYa = true; return malCuenta("Tienes combates sin apuntar: entra y se apuntan. Si pulsas otra vez, se pierden."); } traeCuenta = null; olvidar(); volver(); },
  async hecho() { const ver = pendiente.boton; $("mi-cuenta").close(); if (ver) abrePerfil(); },
};
const OTRAS = { rescatar: { mal: "Ese nombre y ese equipo no coinciden. Mira bien el orden." }, clave: { mal: "La contraseña de ahora no es esa." }, borrar: { mal: "La contraseña no es esa." } };
let ocupada = false;
async function conCalma(b, v, f) {                      // un envío cada vez, con el botón avisando
  if (ocupada) return; ocupada = true; const t = b.textContent; b.disabled = true; b.textContent = "Un momento"; malCuenta("");
  try { await f(); } catch (e) { if (e.message === "sesion") { caducada((laCuenta() || {}).ficha); abreCuenta("entrar"); } malCuenta(pega(e, OTRAS[v])); }
  finally { ocupada = false; b.disabled = false; b.textContent = t; }
}
function verCuenta() {                                  // la pestaña «Cuenta» del perfil y el botón de la barra
  const c = laCuenta(); if (c && c.ficha) apuntaClub("logro-cuenta"); verBarra();      // también las de antes del 17/12
  $("club-vistas").querySelector("[data-v=cuenta]").hidden = !CUENTAS; if (!CUENTAS) return;
  $("club-cuenta").innerHTML = c && c.ficha ? `<h3>${esc(c.nombre)}</h3><p>Todo se guarda solo. Entra con este nombre en otro móvil o PC y lo tienes igual. Lo que dejes a medias sigue solo donde lo empezaste.</p><p class="estado mal" id="club-mal" role="alert"></p><button type="button" class="boton" data-cuenta="clave">Cambiar la contraseña</button><button type="button" class="boton" data-cuenta="salir">Salir de la cuenta</button><button type="button" class="enlace" data-cuenta="borrar">Borrar la cuenta</button>`
    : c ? `<h3>Tu sesión se ha cerrado</h3><p>Entra para seguir guardando.</p><button type="button" class="boton oro" data-cuenta="entrar">Entrar</button>`
      : `<h3>Todavía no tienes cuenta</h3><p>Lo que ganes solo está en este navegador. Con una cuenta no lo pierdes y lo tienes en cualquier móvil o PC.</p><button type="button" class="boton oro" data-cuenta="crear">Crear cuenta</button><button type="button" class="boton" data-cuenta="entrar">Entrar</button>`;
}
// Arriba, al lado de YouTube (Pau, 16/12): sin cuenta, la puerta; con cuenta, tu cara y tu nombre, y abre el perfil
function verBarra() {
  if (typeof vistoDuelo === "function" && DIA) vistoDuelo();
  const c = CUENTAS ? laCuenta() : null, dentro = !!(c && c.ficha), b = $("mi-boton"), v = dentro && DIA ? miClub().lleva : null;
  b.innerHTML = `${v ? `<span class="cara" style="${banda(v.b)}">${ent(+v.s, 1)}</span>` : ""}<span class="mi-nombre">${dentro ? esc(c.nombre) : CUENTAS ? `Entrar<span class="solo-pc"> o crear cuenta</span>` : "Tu perfil"}</span>`;
  b.classList.toggle("sobra", dentro || !CUENTAS); if (dentro) b.setAttribute("aria-label", `Tu perfil, ${c.nombre}`); else b.removeAttribute("aria-label");
  b.onclick = () => { if (dentro || !CUENTAS) abrePerfil(); else abreCuenta(c ? "entrar" : "crear"); };
}
// Al ponerse un nombre sin cuenta: que no sea de nadie. Si el servidor no contesta, se juega igual.
async function nombreOcupado(n) {
  if (!CUENTAS) return false;
  try { return !(await pide("libre", { nombre: n }, { espera: 2500 })).libre; } catch (e) { return false; }
}
function trasComprar() { if (!CUENTAS || laCuenta() || ALMACEN.getItem("reto-cintia-cuenta-vista")) return; ALMACEN.setItem("reto-cintia-cuenta-vista", "1"); const d = $("club"); if (d && d.open) d.addEventListener("close", () => setTimeout(() => { if (!document.querySelector("dialog[open]") && $("r-juego").hidden) abreCuenta("crear"); }, 500), { once: true }); else abreCuenta("crear"); }      // al cerrar la tienda, para no tapar lo que se acaba de comprar
if (CUENTAS) {
  const d = $("mi-cuenta");
  $("club-cuenta").onclick = (e) => { const b = e.target.closest("[data-cuenta]"); if (!b) return; e.stopPropagation();
    if (b.dataset.cuenta === "salir") conCalma(b, "salir", async () => { await salirCuenta(); history.replaceState(null, "", location.pathname + location.search); location.reload(); }); else abreCuenta(b.dataset.cuenta); };
  $("mi-cuenta-cerrar").onclick = () => { if (!ocupada) d.close(); };
  d.addEventListener("cancel", (e) => { if (!cerrable || ocupada) e.preventDefault(); });
  d.addEventListener("close", () => { $("mi-cuenta-form").innerHTML = ""; pendiente = traeCuenta = null; verCuenta(); if (DIA) rachaPortada(); });
  $("mi-cuenta-form").onsubmit = (e) => { e.preventDefault(); const v = vista; if (ENVIOS[v]) conCalma(e.submitter || $("mi-cuenta-form").querySelector(".boton:not([data-va])"), v, ENVIOS[v]); };
  $("mi-cuenta-form").onclick = (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.ver) { const i = $(b.dataset.ver), se = i.type === "password"; i.type = se ? "text" : "password"; b.setAttribute("aria-pressed", se); b.textContent = se ? "Tapar" : "Ver"; return; }
    const v = b.dataset.va; if (!v || ocupada) return;
    if (v === "cierra") d.close();
    else if (v === "perfil") { d.close(); abrePerfil(); }
    else if (v === "nojunta") { entrarCon(pendiente.r, false); volver(); }
    else abreCuenta(v);
  };
  traerCuenta(); if (DIA) rachaPortada(); const c = laCuenta(); if (c && c.sucia) cuentaSucia();
}
verCuenta();
