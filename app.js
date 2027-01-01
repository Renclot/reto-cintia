// Reto Cintia · Renclot. El equipo del día es el del vídeo de Renclot y sale con él a las 19:00; cuando acabe la serie, uno al azar cada noche a las 00:00 (.github/equipo_diario.py):
// su partida (hoy_tope.sav, y hoy_normal.sav con el mismo equipo a Nv 60), hoy.json y el parche de Cintia.
// Todo pasa en el navegador: ni la ROM ni las partidas salen del ordenador (solo el resultado).
// Salón de la Fama (bloque extra en 0x20000, copia en 0x60000; estructura de pret/pokeplatinum): 30 entradas
// de 6 Pokémon x 60 bytes = especie u16, nivel u8, forma u8, PID u32, ID u32, mote, entrenador, ataques.
"use strict";
// Recién publicada una versión, el navegador puede tener aún la página de antes con los archivos nuevos: se vuelve a pedir y se recarga (una vez por minuto como mucho)
if (typeof LOS_TRES === "undefined") try {
  const pide = () => { sessionStorage.setItem("reto-recarga", Date.now()); fetch(location.pathname + location.search, { cache: "reload" }).then(() => location.reload(), () => {}); }, van = Date.now() - (+sessionStorage.getItem("reto-recarga") || 0);
  if (van > 60000) pide(); else setTimeout(pide, 61000 - van);
} catch (e) { /* sin sessionStorage no se recarga sola */ }

const HOF_PASO = 60;
const $ = (id) => document.getElementById(id);
// Lo que se guarda en el navegador. Si está bloqueado o lleno, se apunta solo en memoria y la web sigue funcionando.
const ALMACEN = (() => {
  const m = new Map(), prueba = (f) => { try { return f(); } catch (e) { return undefined; } };
  return {
    getItem: (k) => { const v = m.has(k) ? m.get(k) : prueba(() => window.localStorage.getItem(k)); return v === undefined ? null : v; },
    setItem: (k, v) => { try { window.localStorage.setItem(k, v); m.delete(k); } catch (e) { m.set(k, String(v)); } },
    removeItem: (k) => { m.delete(k); prueba(() => window.localStorage.removeItem(k)); },
    claves: () => [...new Set([...m.keys(), ...(prueba(() => Object.keys(window.localStorage)) || [])])],
  };
})();
// El rival elegido arriba (contrincantes.js): toda la página va con él
// 31/12: la primera semana de los rivales nuevos, quien aún no ha elegido a nadie empieza con Rojo (es a quien viene a ver) y los dos llevan «Nuevo»
const ESTRENO = Date.now() < Date.parse((CONFIG.rival2_desde || "2026-12-31") + "T19:00:00+01:00") + 7 * 864e5;
let RIVAL_ES = LOS_TRES.includes(+ALMACEN.getItem("reto-cintia-rival")) ? +ALMACEN.getItem("reto-cintia-rival") : ESTRENO && Date.now() >= Date.parse("2026-12-31T19:00:00+01:00") ? 2 : 1;      // igual que en index.html
// 31/12 (Pau: «que a las 19:00 esté»): la web se sube un rato antes. Hasta que entra el equipo de ese día, a los nuevos se les ve pero no se juega: el servidor no apuntaría la partida
const sinAbrir = (n = RIVAL_ES) => n > 1 && !!CONFIG.rival2_desde && !!DIA && DIA.fecha < CONFIG.rival2_desde, cuandoAbre = () => (tocaNuevo() ? "Abre en un momento" : `Abre a las ${horaAqui().corta}`);
if (ESTRENO) document.documentElement.classList.add("estreno");
const conRival = (m) => claveRival(m, RIVAL_ES), elRival = () => CONTRAS[RIVAL_ES];
let DIA = null, INDICE = [], hoy = "", diaVisto = 0;

const modo = () => document.querySelector("input[name=modo]:checked").value;
const nivel = () => (modo() === "normal" ? 60 : 80);
// Con tope: 10 s para empezar a contestar (25 al abrir la página) y 30 en total (el parche, que pesa más, sin el segundo). Si no, con mala cobertura se quedaba cargando para siempre
async function fresco(f) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), DIA ? 10000 : 25000);
  if (!f.endsWith(".bps")) setTimeout(() => c.abort(), 30000);
  try { return await fetch(f + "?t=" + Date.now(), { cache: "no-store", signal: c.signal }); } finally { clearTimeout(t); }
}

function descargar(datos, nombre) {
  const url = URL.createObjectURL(new Blob([datos], { type: "application/octet-stream" }));
  const a = document.createElement("a");
  a.href = url; a.download = nombre;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

// ---------- parche BPS ----------
const TABLA = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(d, fin = d.length) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < fin; i++) c = TABLA[(c ^ d[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
const u32 = (d, o) => (d[o] | (d[o + 1] << 8) | (d[o + 2] << 16) | (d[o + 3] << 24)) >>> 0;

function aplicarBPS(src, p) {
  if (String.fromCharCode(...p.slice(0, 4)) !== "BPS1") throw new Error("parche raro");
  let o = 4;
  const num = () => {
    let n = 0, s = 1;
    for (;;) { const x = p[o++]; n += (x & 0x7F) * s; if (x & 0x80) return n; s *= 128; n += s; }
  };
  const fin = p.length - 12;
  const tamSrc = num(), tamDst = num(), meta = num();
  o += meta;
  const crcSrc = u32(p, fin), crcDst = u32(p, fin + 4);
  if (src.length !== tamSrc) return { error: "tam" };
  const c = crc32(src);
  if (c === crcDst) return { error: "ya" };
  if (c !== crcSrc) return { error: "crc" };
  const dst = new Uint8Array(tamDst);
  let out = 0, srcRel = 0, dstRel = 0;
  while (o < fin) {
    const x = num(), len = (x >> 2) + 1, cmd = x & 3;
    if (cmd === 0) { dst.set(src.subarray(out, out + len), out); out += len; }
    else if (cmd === 1) { dst.set(p.subarray(o, o + len), out); o += len; out += len; }
    else {
      const v = num(), off = (v & 1 ? -1 : 1) * (v >> 1);
      if (cmd === 2) { srcRel += off; dst.set(src.subarray(srcRel, srcRel + len), out); srcRel += len; out += len; }
      else { dstRel += off; for (let k = 0; k < len; k++) dst[out++] = dst[dstRel++]; }
    }
  }
  if (crc32(dst) !== crcDst) throw new Error("el resultado no cuadra");
  return { rom: dst };
}

async function parchear(fichero) {
  const est = $("estado-rom");
  est.className = "estado"; est.textContent = "Leyendo la ROM…";
  try {
    const rom = new Uint8Array(await fichero.arrayBuffer());
    est.textContent = "Comprobando y parcheando…";
    await new Promise((r) => setTimeout(r, 30));
    const p = new Uint8Array(await (await fetch("cintia_tope.bps")).arrayBuffer());
    const res = aplicarBPS(rom, p);
    if (res.error === "ya") { est.className = "estado ok"; est.textContent = "Esta ROM ya tiene el parche: úsala tal cual."; return; }
    if (res.error) {
      est.className = "estado mal";
      est.textContent = "Esta ROM no es Pokémon Platino en español sin tocar. El parche solo funciona con esa versión. Más arriba tienes «¿Qué ROM necesito?».";
      return;
    }
    descargar(res.rom, "Cintia.nds");
    est.className = "estado ok";
    est.textContent = "¡Listo! Se ha descargado Cintia.nds. Ponle al lado la partida como Cintia.sav.";
  } catch (e) {
    est.className = "estado mal"; est.textContent = "Algo ha fallado: " + e.message;
  }
}

// ---------- registro y marcador ----------
const MIAS = "reto-cintia-mias";                        // tus filas de los primeros días, de antes de que el navegador las guardara (22/12)
function idJugador() {
  let j = ALMACEN.getItem("reto-cintia-jugador");
  if (!j) { j = Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => x.toString(16).padStart(2, "0")).join(""); ALMACEN.setItem("reto-cintia-jugador", j); ALMACEN.setItem(MIAS, "[]"); }      // recién llegado: no tiene días de antes que buscar
  return j;
}
// Nombre para el ranking (igual que el lanzador): 3-16 letras, números, espacios, _ - . ; sin «#».
function limpiarNombre(t) {
  t = (t || "").replace(/#/g, "").replace(/[^\p{L}\p{N}_ .\-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 16).trim();
  return t.length >= 3 ? t : "";
}
const nombreGuardado = () => ALMACEN.getItem("reto-cintia-nombre") || "";
// Al registro va «Nombre#código» (12 letras; hasta el 16/12 eran 4 y se repetían, el lanzador aún manda 4): separa a dos con el mismo nombre.
function jugador() {
  const n = nombreGuardado();
  return n ? `${n}#${idJugador()}` : idJugador();
}
// El registro está en el servidor (17/12; antes, un formulario de Google). Lo que hay que apuntar hace cola en el navegador: si falla la conexión, sale la próxima vez.
// El «intento» espera a su resultado para ir en el mismo envío; si sales antes, se manda al salir.
const EN_CASA = /^(localhost|127\.)/.test(location.hostname), SERVIDOR = !EN_CASA ? CONFIG.cuentas || "" : location.port === "8776" ? "http://127.0.0.1:8788" : "";      // en mi ordenador no se manda nada al de verdad
// 19/12 (Pau): los trofeos (Aleatorio) solo cuentan con cuenta y sesión abierta: el servidor no los mueve sin ella
const tengoCuenta = () => typeof laCuenta === "function" && !!(laCuenta() || {}).ficha;
const ENVIO = "reto-cintia-envio", COLA = "reto-cintia-cola", leerCola = () => { try { const c = JSON.parse(ALMACEN.getItem(COLA)); return Array.isArray(c) ? c : []; } catch (e) { return []; } };
let envioCola = 0, enviando = false;
function registrar(evento, m, fecha = hoy) {
  if (!SERVIDOR) return;
  ALMACEN.setItem(COLA, JSON.stringify(leerCola().concat([[fecha, m, evento]]).slice(-600)));
  if (evento === "rapido-intento") return;
  clearTimeout(envioCola); envioCola = setTimeout(mandarCola, 400);
}
async function mandarCola() {
  if (!SERVIDOR || enviando || navigator.onLine === false) return;      // sin red no se vacía la cola: si se cierra la página a mitad, se perdería
  // 22/12: cada envío lleva su número y se guarda hasta que el servidor contesta. Si la respuesta se pierde, se repite el mismo y el servidor no lo cuenta dos veces.
  let env = null; try { env = JSON.parse(ALMACEN.getItem(ENVIO)); } catch (e) {}
  if (!env || !env.id || !Array.isArray(env.e)) {
    const cola = leerCola(), van = []; let largo = 0;      // 30 como mucho y sin pasar de 9.000 letras: el servidor no acepta más de 12.000
    for (const x of cola) { largo += JSON.stringify(x).length + 1; if (van.length >= 30 || (van.length && largo > 9000)) break; van.push(x); }
    if (!van.length) return;
    env = { id: Array.from(crypto.getRandomValues(new Uint8Array(8)), (x) => x.toString(16).padStart(2, "0")).join(""), e: van };
    ALMACEN.setItem(ENVIO, JSON.stringify(env)); ALMACEN.setItem(COLA, JSON.stringify(leerCola().slice(van.length)));
  }
  enviando = true; let bien = false; const corta = new AbortController(), reloj = setTimeout(() => corta.abort(), 15000);
  try {                                                // texto plano: así el navegador no pregunta antes, que sería otra petición
    const s = tengoCuenta() ? laCuenta().ficha : "";      // 19/12: con la sesión, para que cuenten los trofeos
    const r = await fetch(SERVIDOR + "/apuntar", { method: "POST", body: JSON.stringify({ j: jugador(), e: env.e, id: env.id, ...(s ? { s } : {}) }), keepalive: true, signal: corta.signal });
    bien = r.ok || r.status === 400;                   // 400: no lo va a querer nunca, no se repite
    if (r.status === 413) {      // 27/12: pesa demasiado (envíos de antes del tope): vuelve a la cola y sale partido
      if (env.e.length > 1) { ALMACEN.setItem(COLA, JSON.stringify(env.e.concat(leerCola()).slice(-600))); }
      bien = true;
    }
    if (r.status === 401) { // es de una cuenta y aquí no está abierta: se guarda y se le pide que entre
      if (s) caducada(s); else if (!laCuenta()) { ponCuenta({ ficha: "", nombre: nombreGuardado() }); verCuenta(); } }
  } catch (e) { /* sin conexión */ }
  clearTimeout(reloj); enviando = false;
  if (!bien) return;
  try { if ((JSON.parse(ALMACEN.getItem(ENVIO)) || {}).id === env.id) ALMACEN.removeItem(ENVIO); } catch (e) {}
  if (leerCola().some((x) => x[2] !== "rapido-intento")) mandarCola();
}
const porMandar = () => leerCola().length > 0 || ALMACEN.getItem(ENVIO) !== null;
async function vaciaCola() { const fin = Date.now() + 6000; while (porMandar() && Date.now() < fin) { await Promise.race([mandarCola(), new Promise((r) => setTimeout(r, 6000))]); if (porMandar()) await new Promise((r) => setTimeout(r, 250)); } return !porMandar(); }      // antes de salir o cambiar de cuenta
addEventListener("pagehide", mandarCola); addEventListener("online", mandarCola);
// 31/12: lo que no cargó durante un corte de conexión se quedaba roto hasta recargar; al volver la red se pide otra vez
addEventListener("online", () => setTimeout(() => {
  for (const i of document.images) if (i.src && i.complete && !i.naturalWidth) i.src = i.src;
  const l = [...document.querySelectorAll('[style*="url("]')].map((e) => [e, e.style.backgroundImage]).filter((x) => x[1].includes("url("));
  for (const [e] of l) e.style.backgroundImage = "none";
  void document.body.offsetWidth; for (const [e, b] of l) e.style.backgroundImage = b;
}, 1000));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") mandarCola(); });
setTimeout(mandarCola, 3000);                          // lo que quedara de la última vez
// Quién es cada uno en el marcador. Con código largo, el código. Con el corto, que se repite entre gente distinta, código + nombre;
// y si ese nombre ya ha jugado con un código largo que empieza igual, es la misma persona y se junta.
const igualado = (n) => n.normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase() || n;
const partir = (j) => { const i = j.lastIndexOf("#"); return i > 0 ? [j.slice(0, i), j.slice(i + 1)] : ["", j]; };
function quienEsQuien(jugadores) {
  const largos = new Map(), cortos = new Map(), de = new Map(), clave = (c, n) => c.slice(0, 4) + "|" + igualado(n);
  const n0 = nombreGuardado(); if (n0) largos.set(clave(idJugador(), n0), idJugador());
  const todos = new Set(jugadores);
  for (const j of todos) {
    const [n, c] = partir(j); if (!n) continue;
    if (c.length > 4) { if (!largos.has(clave(c, n))) largos.set(clave(c, n), c); }
    else cortos.set(c, (cortos.get(c) || new Set()).add(clave(c, n)));
  }
  for (const j of todos) {
    const [n, c] = partir(j), k = clave(c, n), solo = cortos.get(c.slice(0, 4));
    if (n) de.set(j, c.length > 4 ? c : largos.get(k) || k);
    else if (j) { const u = solo && solo.size === 1 ? [...solo][0] : ""; de.set(j, j === idJugador() || !u ? j : largos.get(u) || u); }   // jugó sin nombre antes de ponérselo
  }
  return de;
}
// La portada es el marcador del día: Cintia contra todos los que juegan, solo en modo Renclot (Pau, 16/12)
const miles = (n) => n.toLocaleString("es-ES", { useGrouping: "always" });
function ponerTanteo(k, n, que) { $("mc-" + k).textContent = miles(n); $(`mc-${k}-que`).textContent = que; $("mc-" + k).hidden = $(`mc-${k}-que`).hidden = false; }
// El ranking viene ya sumado del servidor, que lo rehace cada minuto. Si no contesta, se enseña la copia de dias/ranking.json.
// Cada fila: { fecha, modo, evento, jugador, n } (n = cuántas veces).
function abrirResumen(r) {
  const filas = [], pon = (f, evento, n) => { if (n) filas.push({ ...f, evento, n }); };
  for (const g of r.grupos.split(" ")) {
    const [j, d, m, rap, mejor = 0, a = 0, b = 0, v = 0, c = 0, e = 0, w = 1, pt, vv] = g.split(",").map(Number), x = rap ? "rapido-" : "";
    const f = { fecha: r.fechas[d], modo: r.modos[m], jugador: r.jugadores[j] };
    if (rap && pt !== undefined && PUNTOS_TABLA[f.modo]) PUNTOS_SRV.set(`${f.jugador}|${f.fecha}|${f.modo}`, pt);
    pon(f, x + "intento", a); pon(f, x + "derrota", b); if (mejor) pon(f, "rapido-mejor-" + (mejor - 1), 1);
    if (v) pon({ ...f, orden: v }, x + "victoria", w || 1); if (v && vv) pon(f, "rapido-vivos-" + vv, 1); pon(f, x + "intento", c); pon(f, x + "derrota", e);
  }
  for (const [j, evento] of r.club || []) filas.push({ fecha: "", modo: "club", evento: "rapido-" + evento, jugador: r.jugadores[j], n: 1 });
  if (Array.isArray(r.cuentas)) { CON_CUENTA ??= new Set(); r.cuentas.forEach((i) => CON_CUENTA.add(partir(r.jugadores[i])[1])); (r.nuevas || []).forEach((c) => CON_CUENTA.add(c)); }      // 19/12: quién tiene cuenta (solo ellos salen en el ranking de trofeos)
  return filas;
}
let LIGAS_PUB = null;
// 22/12: el ranking va por días. Al entrar solo se baja el de hoy (VIVO); los días cerrados, cuando se mira algo que los necesita (traeDias).
// El navegador los guarda: no vuelven a bajar. Si el servidor no contesta, la copia entera de siempre (VIVO = null, y no falta nada).
let VIVO = null; const PARTES = new Map();              // parte -> { v, r }
async function baja(u, ms = 6000) {                     // con tope: «ms» para empezar a contestar y 20 s para acabar
  const c = new AbortController(); let reloj = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(u, { signal: c.signal }); clearTimeout(reloj); reloj = setTimeout(() => c.abort(), 20000); if (!r.ok) throw Object.assign(new Error("ranking"), { estado: r.status }); return await r.json(); } finally { clearTimeout(reloj); }
}
function juntaPartes() {
  CON_CUENTA = null; const dias = VIVO.dias.map(([f]) => f).filter((f) => PARTES.has(f));
  return [...(PARTES.has("ropa") ? ["ropa"] : []), ...dias].map((p) => PARTES.get(p).r).concat(VIVO).flatMap(abrirResumen)
    .concat([...(PARTES.has("ropa") ? PARTES.get("ropa").r.nombres || [] : []), ...(VIVO.nombres || [])].map((jugador) => ({ fecha: "", modo: "club", evento: "rapido-nombre", jugador, n: 1 })));      // el último nombre de quien se lo ha cambiado
}
// que: "semana" (Aleatorio), "liga" (la semana, de domingo a domingo, como el ranking), "muro", "todo", "viejos" (los tuyos de antes del 19/12) o la fecha de un día
function diasDe(que) {
  const muro = que === "muro" ? new Set(diasMuro().map((d) => d.fecha)) : null;
  return VIVO.dias.filter(([f]) => f === hoy || (que === "semana" ? f >= PRIMERA_SEMANA && semanaDe(f) === semanaDe(hoy) : que === "liga" ? semanaDe(f) === semanaDe(hoy) : muro ? muro.has(f) : que === "viejos" ? f <= "2026-12-18" : que === "todo" || f === que));
}
const hayDias = (que) => !VIVO || diasDe(que).every(([f]) => PARTES.has(f));
let trayendo = null, falloDias = 0, reintentos = 0;
function traeDias(que) {
  if (!VIVO) return Promise.resolve();
  if (trayendo) return trayendo.then(() => traeDias(que));
  const faltan = diasDe(que).filter(([f, v]) => (PARTES.get(f) || {}).v !== v).map(([f, v]) => [f, v]);
  if (que !== "viejos" && que !== "nada" && (PARTES.get("ropa") || {}).v !== VIVO.ropa && (faltan.length || !PARTES.has("ropa"))) faltan.push(["ropa", VIVO.ropa]);
  if (!faltan.length || Date.now() - falloDias < 20000) return Promise.resolve();
  trayendo = Promise.allSettled(faltan.map(async ([f, v]) => PARTES.set(f, { v, r: await baja(`${SERVIDOR}/ranking-dia?f=${f}&v=${v}`, 12000) }))).then((l) => {
    trayendo = null; if (!l.some((x) => x.status === "rejected")) reintentos = 0; else { falloDias = Date.now(); if (reintentos++ < 2) setTimeout(verRanking, 21000); }      // dos intentos solos y para: si el servidor está mal, no insistir
    if (VIVO) pintarMarcador(juntaPartes());
  });
  return trayendo;
}
const UN_MOMENTO = () => (Date.now() - falloDias < 20000 ? "No llego al ranking de los otros días. Prueba en un rato." : "Un momento");
async function filasMarcador() {
  // 27/12: una sola petición con más paciencia (13 s); la copia entera (2 MB) es solo para cuando el servidor no contesta
  try { if (!SERVIDOR) throw new Error("sin servidor"); const r = await baja(SERVIDOR + "/ranking-hoy", 13000); if (!Array.isArray(r.dias)) throw new Error("ranking"); VIVO = r; LIGAS_PUB = r.ligas || null; return juntaPartes(); }      // ligas: [para mirarla, nombre, cuántos son, victorias, código para entrar si es pública]
  catch (e) {
    if (VIVO) return null;                             // ya hay uno bajado: se sigue con ese
    // La copia entera ya pesa 10 MB: en un móvil no se baja, se reintenta en medio minuto (tres veces)
    if (SERVIDOR && !(e.estado && e.estado < 500) && matchMedia("(max-width: 799px), (max-height: 500px)").matches) { filasMarcador.n = (filasMarcador.n || 0) + 1; if (filasMarcador.n <= 3) setTimeout(verMarcador, 30000); throw e; }
    const r = await (e.estado && e.estado < 500 ? baja(SERVIDOR + "/ranking") : Promise.reject(e)).catch(() => baja("dias/ranking.json", 15000));
    CON_CUENTA = null; LIGAS_PUB = r.ligas || null; return abrirResumen(r);
  }
}
let VISTO = 0, PALIZAS = 0, PALIZAS_POR = new Map();
// La meta de cada día (Pau, 17/12): palizas en modo Renclot entre todos; con el equipo nuevo, a cero y con otro premio. Se lo lleva quien acabe un combate ese día.
// Los premios van por orden desde el Día 7 y dan la vuelta cada semana: el que se pierde, vuelve. [skins, quiénes son, título]
// 18/12 (Pau): la meta empieza en 40.000 y, cada día que se consigue, la del día siguiente sube un 10 % (a millares). Si no se llega, se queda
// igual. Los días de antes del 18/12 tuvieron 40.000 y así se quedan. Todo sale del ranking, así que es la misma para todo el mundo.
// 18/12 (Pau, 19:00): el Día 8 (18/12) pide 50.000 y desde ahí sigue igual: +10 % cada día que se consigue.
const metaDe = (f) => { let m = 40000, d0 = "2026-12-17"; if (f >= "2026-12-18") { m = 50000; d0 = "2026-12-18"; }
  if (f >= "2026-12-19") { m = 70000; d0 = "2026-12-19"; }      // 19/12 (Pau): el Día 9 pide 70.000; desde ahí, +10 % cada día conseguido
  for (let d = d0; d < f; d = new Date(Date.parse(d + "T12:00:00Z") + 864e5).toISOString().slice(0, 10)) if ((PALIZAS_POR.get(d) || 0) >= m) m = Math.round(m * 1.1 / 1000) * 1000;
  return m; };
// 30/12 (Pau): el contador no se reinicia nunca y las metas son cifras del total, iguales en todos los retos. Desde que se abren los rivales nuevos sustituyen a
// las de cada día (las de antes, con su premio, se quedan como fueron). Cada meta se la lleva quien haya acabado una partida entre la meta anterior y esa.
const METAS_DESDE = CONFIG.rival2_desde || "2026-12-31";
// La primera se pone a mano en config.js (primera_meta), y solo ANTES de abrir: cambiarla después movería las que ya estén ganadas. Luego, la siguiente cifra redonda:
// de 250.000 en 250.000 hasta 5 M, de medio en medio hasta 10 M y de millón en millón
const CIFRAS_META = [CONFIG.primera_meta || 2000000];
const cifraMeta = (k) => { while (CIFRAS_META.length <= k) { const x = CIFRAS_META[CIFRAS_META.length - 1], p = x < 5e6 ? 250000 : x < 1e7 ? 500000 : 1e6; CIFRAS_META.push((Math.floor(x / p) + 1) * p); } return CIFRAS_META[k]; };
const premioMeta = (k) => PREMIOS_METAS[k % PREMIOS_METAS.length];
let METAS = { total: 0, hechas: [], va: null };      // hechas: [{ k, de, a }], de qué día a qué día se jugó cada una
function cuentaMetas(por) {
  let total = 0, k = 0, de = METAS_DESDE; const hechas = [], dias = [...por].filter(([f]) => f).sort((x, y) => (x[0] < y[0] ? -1 : 1));
  for (const [f, n] of dias) if (f < METAS_DESDE) total += n;
  while (cifraMeta(k) <= total) k++;
  for (const [f, n] of dias) if (f >= METAS_DESDE) { total += n; while (cifraMeta(k) <= total) { hechas.push({ k: k++, de, a: f }); de = f; } }
  const desde = k ? cifraMeta(k - 1) : 0, hasta = cifraMeta(k); METAS = { total, hechas, va: { k, de, hasta, falta: hasta - total, pct: Math.max(2, Math.min(100, (total - desde) / (hasta - desde) * 100)) } };
}
const misFechas = () => { const m = loMio(); return [...new Set([...Object.keys(m.dias).filter((f) => Object.values(m.dias[f]).some((x) => x.d || x.v || x.m >= 0)), ...m.otros.filter((x) => x.startsWith("logro-meta-")).map((x) => x.slice(11))])]; };
const jugoEn = (h, fechas) => fechas.some((f) => f >= h.de && (!h.a || f <= h.a));
const PREMIOS_DIA = [[[105, 106], "Eco y Lira", "Johto quiere verlo"], [[107, 108], "Lucho y Liza", "Se entera hasta Teselia"], [[109, 110], "Nancho y Rizzo", "Media Teselia mirando"],
  [[84, 83], "la reportera y su cámara", "Esto va a salir en la tele"], [[23], "los Novios", "Hoy vienen en pareja"], [[8], "las Gemelas", "Hoy vienen de dos en dos"], [[70], "los Rancheros", "Se entera hasta el pueblo"]];
// 19/12 (Pau): desde el Día 9 el premio de la meta es un solo entrenador, para no quedarnos sin. Los días 7 y 8 se quedan como fueron.
const PREMIOS_UNO = [[[109], "Nancho", "Media Teselia mirando"], [[110], "Rizzo", "Teselia entera mirando"], [[84], "la Reportera", "Esto va a salir en la tele"],
  [[83], "el Cámara", "Que no pare de grabar"], [[23], "los Novios", "Hoy vienen en pareja"], [[8], "las Gemelas", "Hoy vienen de dos en dos"], [[70], "los Rancheros", "Se entera hasta el pueblo"]];
// 30/12 (Pau): los premios de las metas son los líderes de gimnasio (y Eco, Lira y los de Teselia). Van mezclados para que cada meta sea de un sitio distinto. Al acabar la lista, vuelve a empezar
const PREMIOS_METAS = [[150, "Misty", "Ciudad Celeste se asoma"], [105, "Eco", "Johto quiere verlo"], [149, "Brock", "Ha parado hasta de ligar"], [143, "Blanca", "Su Miltank ya está calentando"], [216, "Petra", "Con apuntes y todo"], [106, "Lira", "Se ha traído a su Marill"], [74, "Gardenia", "Del Bosque Vetusto sale alguien"], [151, "el Teniente Surge", "Aquí salta la luz"],
  [217, "Marcial", "Sale del agua y viene"], [144, "Morti", "Esto da un poco de miedo"], [154, "Sabrina", "Ella ya sabía que llegabais"], [62, "Roco", "Con el casco puesto"], [218, "Erico", "Se ríe él solo"], [142, "Antón", "Bichos, y muchos"], [107, "Lucho", "Media Teselia mirando"], [152, "Erika", "Se ha despertado para esto"],
  [219, "Candela", "Va a hacer calor"], [78, "Inverna", "En manga corta y nevando"], [145, "Aníbal", "Sale de la cascada"], [76, "Brega", "Descalza y con ganas"], [220, "Norman", "El padre de la criatura"], [155, "Blaine", "Os espera con una adivinanza"], [141, "Pegaso", "Viene volando"], [108, "Liza", "Teselia entera mirando"],
  [221, "Alana", "Viene con viento a favor"], [79, "Lectro", "Se aburría, el pobre"], [153, "Sachiko", "Esto huele a veneno"], [146, "Yasmina", "Ha dejado el faro un rato"], [222, "Vito y Leti", "Dos por el precio de una"], [77, "Fantina", "Con vestido y todo"], [109, "Nancho", "Este viene con prisa"], [147, "Fredo", "Frío del bueno"],
  [223, "Galano", "Con mucha clase"], [75, "Mananti", "Con capa y máscara"], [148, "Débora", "No le hace gracia venir"], [64, "Acerón", "Cava que te cava"], [110, "Rizzo", "Trae ruedas y mucha prisa"]].map(([s, n, t]) => [[s], n, t]);
// En la tienda, cuándo toca cada uno
const cuandoMeta = (s) => { let k = METAS.va ? METAS.va.k : 0; while (premioMeta(k)[0][0] !== s) k++; return METAS.va && k > METAS.va.k + 3 ? "Más adelante, en una meta de palizas" : `${METAS.va && METAS.va.k === k ? "La próxima meta" : "Meta"}: ${miles(cifraMeta(k))} palizas`; };
const aQuien = (q) => (q.startsWith("el ") ? "al " + q.slice(3) : "a " + q);      // «al Cámara», «a la Reportera»
const premioDe = (dia) => (dia >= 9 ? PREMIOS_UNO[(dia - 9) % PREMIOS_UNO.length] : dia >= 7 ? PREMIOS_DIA[dia - 7] : null);
// Al llegar se queda apuntado: el premio no se pierde aunque luego se lea una copia vieja
const metaHecha = (que) => ALMACEN.getItem("reto-cintia-meta-" + que) === "1";
async function verMarcador() {
  VISTO = Date.now();
  try {
    const todas = await filasMarcador();
    if (todas) await pintarMarcador(todas);
    if (VIVO && !hayDias(hoy)) traeDias(hoy);            // el día sigue abierto aquí y en el servidor ya está cerrado
    if (VIVO && ALMACEN.getItem(MIAS) === null) guardaMias();
  } catch (e) { if (!VIVO && !RANKING.length) $("rk-nada").hidden = false; }
}
// Una sola vez por navegador: tus filas de los primeros días, para que no falten PB ni logros sin bajar esos días en cada visita
async function guardaMias() {
  
  await traeDias("viejos"); if (!VIVO || !hayDias("viejos")) return;
  ALMACEN.setItem(MIAS, JSON.stringify((FILAS_DE.get(idJugador()) || []).filter((f) => f.fecha && f.fecha <= "2026-12-18"))); verClub();
}
let ULTIMAS = null;                                    // las filas del último ranking, para repintar al cambiar de rival
async function pintarMarcador(todas) {
  try {
    const otraVez = ULTIMAS === todas; ULTIMAS = todas; $("rk-nada").hidden = true;
    if (document.readyState === "loading") await new Promise((ok) => addEventListener("DOMContentLoaded", ok, { once: true }));      // que esté club.js
    // El combate rápido (rapido.js) apunta «rapido-intento», «rapido-victoria»…: va a su ranking y no toca lo del Platino real
    const esRapido = (f) => (f.evento || "").startsWith("rapido-");
    const QUIEN = otraVez && pintarMarcador.q || (pintarMarcador.q = quienEsQuien(todas.map((f) => f.jugador))), quienDe = (f) => QUIEN.get(f.jugador) || "";
    const gan = new Set(), sinRapido = (e) => (e || "").replace(/^rapido-/, "").replace(/-\d$/, "");      // «rapido-derrota-4» = perdió tumbándole a 4
    const tumbados = (e) => { const x = /^rapido-(?:derrota|mejor)-([0-6])$/.exec(e || ""); return x ? Number(x[1]) : -1; }, enPie = (e) => { const x = /^rapido-vivos-([1-6])$/.exec(e || ""); return x ? Number(x[1]) : 0; };
    for (const f of todas) {
      if (f.fecha === hoy && f.modo === conRival("tope") && sinRapido(f.evento) === "victoria") gan.add(quienDe(f));      // las victorias siguen siendo solo las de Renclot
    }
    if (!otraVez) RANKING = todas.map((f) => ({ fecha: f.fecha, modo: f.modo, evento: sinRapido(f.evento), jugador: f.jugador, quien: quienDe(f), rapido: esRapido(f), tumbados: tumbados(f.evento), vivos: enPie(f.evento), n: f.n, orden: f.orden }));
    if (!otraVez) FILAS_DE = new Map();                // con las mismas filas (solo cambia el rival) no se rehace. Para los puntos y lo que lleva puesto cada uno (club.js)
    if (!otraVez) for (const f of todas) { const q = quienDe(f); if (!q) continue; if (!FILAS_DE.has(q)) FILAS_DE.set(q, []); FILAS_DE.get(q).push(f); }
    if (VIVO && !otraVez) try { const yo = idJugador(), mias = (JSON.parse(ALMACEN.getItem(MIAS)) || []).filter((f) => !PARTES.has(f.fecha)); if (mias.length) FILAS_DE.set(yo, mias.concat(FILAS_DE.get(yo) || [])); } catch (e) {}
    if (!otraVez && typeof contarPalizas === "function") contarPalizas();      // presumir.js: la meta entre todos
    ponerTanteo("ella", PALIZAS, PALIZAS === 1 ? "paliza hoy" : "palizas hoy"); if (typeof tejaPalizas === "function") tejaPalizas(); ponerTanteo("tu", gan.size, `${gan.size === 1 ? "ha ganado" : "han ganado"} hoy a ${elRival().n}`); document.querySelector(".vs-portada").hidden = !METAS.total && !gan.size;
    verRanking(); verClub(); if (typeof MUNDI !== "undefined") MUNDI.marcas(); if (typeof verLigas === "function") { verLigas(); if (!otraVez) traerLigas(); }      // ligas.js
    RESULTADOS = new Map();
    const nombres = otraVez && pintarMarcador.n || (pintarMarcador.n = new Map());      // quién -> su último nombre, aunque ganara antes de ponérselo
    if (!nombres.size) for (const f of todas) { const n = partir(f.jugador)[0]; if (n) nombres.set(quienDe(f), n); }
    for (const f of todas) {
      if (f.modo !== conRival("tope")) continue;        // en el muro solo cuenta el modo Renclot (Pau, 16/12)
      const e = sinRapido(f.evento), rapido = esRapido(f);
      if (!RESULTADOS.has(f.fecha)) RESULTADOS.set(f.fecha, { intentos: 0, ganadores: new Map() });
      const r = RESULTADOS.get(f.fecha);
      if (e === "intento") r.intentos += f.n;
      else if (e === "victoria") {
        const quien = quienDe(f), nombre = nombres.get(quien);
        if (nombre) r.ganadores.set(quien + (rapido ? "|r" : ""), { nombre, rapido, orden: f.orden || 1e9 });
      }
    }
    for (const r of RESULTADOS.values()) r.ganadores = new Map([...r.ganadores].sort((a, b) => a[1].orden - b[1].orden));
    verDias();
  } catch (e) { /* sin marcador */ }
}

// Un solo ranking con selector (Pau, 15/12): cómo se jugó (combate rápido o con el juego) y modo. Se abre en Renclot y no hay suma de modos (Pau).
// Salen todos los que han jugado con nombre («Nombre#código»), también quien solo ha perdido; se agrupa por persona (quienEsQuien) y se enseña su último nombre.
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
let RANKING = [], rkRapido = true, rkTodos = false;
const RK = (n) => document.querySelector(`input[name=${n}]:checked`).value;
// Orden: victorias, luego a cuántos le has tumbado en tu mejor intento («Mejor»), luego menos intentos.
// «Hoy» es el día del reto (cambia con el equipo nuevo); si ganas, ahí cuentan los intentos hasta ganar. En Aleatorio se puede ganar varias veces al día y cuentan todas (17/12).
// 18/12 (Pau): en Normal y Llorón también cuentan todas las victorias del día, como en Aleatorio. En Renclot, una.
const cuentanTodas = (m) => ["aleatorio", "normal", "lloron"].includes(baseDe(m));
function miFila(m, deHoy) {                            // la tuya, con lo de este navegador, que va por delante del registro
  const yo = idJugador(), d = casillas((FILAS_DE.get(yo) || []).filter((f) => (f.evento || "").startsWith("rapido-"))), r = { quien: yo, m, gan: new Set(), w: 0, intentos: 0, mejor: -1 };
  for (const [f, x] of Object.entries(loMio().dias)) if (x[m]) { const c = enDia(d, f, m), y = x[m]; if (y.v && !c.v) c.iv = y.iv; c.i = Math.max(c.i, y.i); c.m = Math.max(c.m, y.m); c.v = c.v || y.v; c.z = c.z || y.z || 0; c.w = Math.max(c.w, y.w || 0); }
  for (const [f, x] of d) { const c = x[m]; if (!c || (deHoy && !enPeriodo(m, f))) continue; if (c.v) r.gan.add(f); r.w += cuentanTodas(m) ? Math.max(c.w, c.v) : c.v; r.mejor = Math.max(r.mejor, c.v ? 6 : c.m); if (deHoy && c.v) r.vivos = c.z || 0; r.intentos += deHoy && c.v && c.iv && !cuentanTodas(m) ? c.iv : c.i; }
  if (RIVAL[m] && !tengoCuenta()) return r;      // sin cuenta no sale en el ranking de trofeos
  if (RIVAL[m]) { const srv = (FILAS_DE.get(yo) || []).map((f) => PUNTOS_SRV.get(`${f.jugador}|${f.fecha}|${m}`)).filter((x) => x !== undefined);
    if (SEMANAL(m)) { const dias = new Map(); for (const f of FILAS_DE.get(yo) || []) { const p = PUNTOS_SRV.get(`${f.jugador}|${f.fecha}|${m}`); if (p !== undefined) dias.set(f.fecha, Math.max(dias.get(f.fecha) ?? -1e9, p)); }
      const hoyP = misPuntos(m); if (hoyP != null) dias.set(hoy, hoyP); const sem = porSemanas(dias);
      r.p = deHoy ? sem.get(semanaDe(hoy)) : sem.size ? Math.max(...sem.values()) : undefined; }
    else r.p = deHoy ? misPuntos(m) ?? undefined : srv.length ? Math.max(...srv) : undefined; }
  return r;
}
// 18/12 (Pau): en Aleatorio y Llorón, puntos como el Elo de Showdown en vez de victorias, para que no compense cambiar de equipo sin parar.
// Los lleva el servidor combate a combate (servidor\registro.js: tras, con las mismas cifras). Empiezas el día en 1.000 y cada combate suma o resta
// según a cuántos tumbas: irte sin luchar o con 0, -12; 1, -8; 2, -5; 3, -2; 4, +1; 5, +4; ganar, +20 (en Llorón, menos). Al empezar se apunta lo peor y al acabar se corrige.
const PUNTOS_TABLA = { aleatorio: [-12, -8, -5, -2, 1, 4, 20], aleatorio2: [-12, -8, -5, -2, 1, 4, 20], aleatorio3: [-12, -8, -5, -2, 1, 4, 20] }      // Llorón vuelve a victorias (Pau, 18/12: allí gana todo el mundo)
, RIVAL = PUNTOS_TABLA, PUNTOS = PUNTOS_TABLA;
function tras(m, p, que) {
  const t = PUNTOS_TABLA[m], d = /^derrota-([0-6])$/.exec(que);
  if (que === "intento") return Math.max(0, p + t[0]);
  return Math.max(0, p - t[0] + (que === "victoria" ? t[6] : d ? t[Math.min(5, +d[1])] : t[0]));
}
// 19/12 (Pau): en Aleatorio el ranking es semanal y se reinicia los domingos a las 19:00, con el equipo nuevo. La primera semana
// va del 18/12 (cuando salieron los trofeos) al domingo 27/12: el domingo 20 no se reinicia. Los trofeos de la semana son 1.000 más lo que
// sumó o restó cada día (el servidor guarda los de cada día, empezando en 1.000). «Desde siempre»: la mejor semana de cada uno.
const SEMANAL = (m) => baseDe(m) === "aleatorio", PRIMERA_SEMANA = "2026-12-18", PRIMER_REINICIO = "2026-12-27";
const masDias = (f, n) => new Date(Date.parse(f + "T12:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const semanaDe = (f) => f < PRIMER_REINICIO ? PRIMERA_SEMANA : masDias(f, -new Date(f + "T12:00:00Z").getUTCDay());      // el domingo que la empieza
const finSemana = (s) => s === PRIMERA_SEMANA ? PRIMER_REINICIO : masDias(s, 7);      // el día del reto que empieza la siguiente (a las 19:00)
const enPeriodo = (m, f) => SEMANAL(m) ? f >= PRIMERA_SEMANA && semanaDe(f) === semanaDe(hoy) : f === hoy;
// De un mapa día -> trofeos de ese día: los de cada semana (1.000 + lo ganado o perdido cada día)
function porSemanas(dias) { const s = new Map(); for (const [f, p] of dias) if (f >= PRIMERA_SEMANA) { const k = semanaDe(f); s.set(k, (s.get(k) ?? 1000) + p - 1000); } for (const [k, v] of s) s.set(k, Math.max(0, v)); return s; }      // el mínimo de 0, al final (no depende del orden de los días)
const PUNTOS_SRV = new Map();
let CON_CUENTA = null;                                 // jugadores con cuenta, del ranking del servidor (null: no lo sabemos, salen todos)
const salePorCuenta = (j) => !CON_CUENTA || CON_CUENTA.has(partir(j)[1]);                          // jugador|fecha|modo -> puntos, del ranking del servidor
const clavePuntos = (m) => `reto-cintia-puntos-${hoy}-${m}`;
// Tus puntos de hoy: los del navegador si son de hace menos de 2,5 min (el ranking del servidor va con 1-2 min de retraso); si no, los del servidor
// (otro aparato, la web de antes, datos borrados). Revisión 18/12.
const srvHoy = (m) => { const v = (FILAS_DE.get(idJugador()) || []).filter((f) => f.fecha === hoy).map((f) => PUNTOS_SRV.get(`${f.jugador}|${hoy}|${m}`)).filter((x) => x !== undefined); return v.length ? Math.max(...v) : null; };
function misPuntos(m) {
  const v = ALMACEN.getItem(clavePuntos(m)), s = srvHoy(m); if (v === null) return s;
  const [p, t = 0] = v.split(",").map(Number); return s !== null && Date.now() - t > 150000 ? s : p;
}
// Lo que llevas de la semana sin contar hoy (Aleatorio): lo que sumaste o restaste los otros días, según el servidor
function semanaSinHoy(m) {
  if (!SEMANAL(m)) return 0; const dias = new Map();
  for (const f of FILAS_DE.get(idJugador()) || []) { if (f.fecha === hoy || !enPeriodo(m, f.fecha)) continue; const p = PUNTOS_SRV.get(`${f.jugador}|${f.fecha}|${m}`); if (p !== undefined) dias.set(f.fecha, Math.max(dias.get(f.fecha) ?? -1e9, p)); }
  let x = 0; for (const p of dias.values()) x += p - 1000; return x;
}
// Tus trofeos para enseñar: los de hoy y, en Aleatorio, más los de los otros días de la semana
const misTrofeos = (m) => { if (SEMANAL(m) && !hayDias("semana")) return null; const p = misPuntos(m), x = semanaSinHoy(m); return p == null && !x ? p : Math.max(0, (p ?? 1000) + x); };
const ponPuntos = (m, p) => ALMACEN.setItem(clavePuntos(m), `${p},${Date.now()}`);
const puntos = (r) => r.p ?? 1000;
const porPuesto = (a, b) => (PUNTOS[a.m] ? puntos(b) - puntos(a) : 0) || b.w - a.w || b.mejor - a.mejor || a.intentos - b.intentos || (b.vivos || 0) - (a.vivos || 0);      // 30/12 (Pau): a iguales intentos, a quien le queden más en pie
function tablaRanking(rapido, m, deHoy) {
  const tabla = new Map(), nombres = new Map(), yo = idJugador(), varias = cuentanTodas(m);
  for (const f of RANKING) {
    const n = partir(f.jugador)[0], quien = f.quien;
    if (!quien) continue;
    if (n) nombres.set(quien, n);
    if (f.rapido !== rapido || f.modo !== m || (deHoy && !enPeriodo(m, f.fecha))) continue;
    if (!tabla.has(quien)) tabla.set(quien, { quien, m, gan: new Set(), w: 0, intentos: 0, mejor: -1 });
    const r = tabla.get(quien);
    if (f.tumbados > r.mejor) r.mejor = f.tumbados;
    if (RIVAL[m] && salePorCuenta(f.jugador)) { const p = PUNTOS_SRV.get(`${f.jugador}|${f.fecha}|${m}`); if (p !== undefined) { if (SEMANAL(m)) { r.dias ??= new Map(); r.dias.set(f.fecha, Math.max(r.dias.get(f.fecha) ?? -1e9, p)); } else r.p = Math.max(r.p ?? -1e9, p); } }      // sin «hoy», su mejor día
    if (f.evento === "victoria") { r.gan.add(f.fecha); if (varias) r.w += f.n; else r.w = r.gan.size; /* 19/12: cada día ganado cuenta una vez, aunque la victoria llegue repetida */ r.mejor = 6; }
    if (deHoy && f.vivos) r.vivos = r.vivos || f.vivos;
    if (deHoy && r.gan.size && !varias) continue;
    if (f.evento === "intento") r.intentos += f.n;
  }
  if (rapido && typeof casillas === "function" && nombreGuardado()) { nombres.set(yo, nombreGuardado()); tabla.set(yo, miFila(m, deHoy)); }
  for (const r of tabla.values()) if (r.dias) { const sem = porSemanas(r.dias); r.p = deHoy ? sem.get(semanaDe(hoy)) : sem.size ? Math.max(...sem.values()) : undefined; delete r.dias; }      // Aleatorio: la semana o su mejor semana
  for (const r of tabla.values()) if (r.w) r.intentos = Math.max(r.w, r.intentos);      // cada victoria cuesta al menos un intento, aunque el apunte no haya llegado
  return { nombres, todos: [...tabla.values()].filter((r) => nombres.has(r.quien) && (r.w || r.intentos) && (!RIVAL[m] || !rapido || r.p !== undefined)).sort((x, y) => porPuesto(x, y) || (y.quien === yo) - (x.quien === yo)) };      // empatado, tú delante (revisión 18/12)
}
// 22/12 (Pau): Renclot también tiene semana, con el mismo premio y el mismo reinicio que Aleatorio. Gana quien más días le gane a Cintia;
// si empatan, quien lo haya hecho en menos intentos (solo los de los días ganados: probar otro día nunca resta) y luego a cuántos ha tumbado en total.
// Solo cuentas. Lo mismo hace el servidor al cerrar la semana (partes.js: topRenclot).
// 22/12 (Pau): la primera, hasta el domingo 27, cuenta desde que abrió la web. Y a la vista van las victorias y los días jugados, no los intentos.
const desdeTope = (s) => s === PRIMERA_SEMANA ? "2026-12-14" : s;
const VIVOS_SEMANA = "2027-01-03";      // 30/12 (Pau): en la semana, los que quedan en pie desempatan desde esta; en la de antes hay días sin ese dato. Igual en partes.js
const porSemanaTope = (a, b) => b.w - a.w || a.intentos - b.intentos || b.vivos - a.vivos || b.caidos - a.caidos;
function semanaTope(s, conmigo, m = conRival("tope")) {
  const fin = finSemana(s), q = new Map(), nombres = new Map(), yo = idJugador(); s = desdeTope(s);
  const tarde = new Set(RANKING.filter((f) => f.modo === m && f.rapido && f.orden > Date.parse(masDias(f.fecha, 2) + "T18:00:00Z")).map((f) => f.jugador + f.fecha));      // llegó más de un día después de acabar el suyo: no da premio
  const de = (quien, f) => { if (!q.has(quien)) q.set(quien, new Map()); const d = q.get(quien); if (!d.has(f)) d.set(f, { i: 0, v: 0, m: 0, z: 0 }); return d.get(f); };
  for (const f of RANKING) {
    const n = partir(f.jugador)[0]; if (!f.quien) continue; if (n) nombres.set(f.quien, n);
    if (!f.rapido || f.modo !== m || f.fecha < s || f.fecha >= fin || (CON_CUENTA && !CON_CUENTA.has(f.quien)) || tarde.has(f.jugador + f.fecha)) continue;
    const x = de(f.quien, f.fecha); if (f.vivos && f.fecha >= VIVOS_SEMANA) x.z = x.z || f.vivos; x.m = Math.max(x.m, f.tumbados); if (f.evento === "victoria") { x.v = 1; x.m = 6; } else if (f.evento === "intento" && !x.v) x.i += f.n;
  }
  if (conmigo && nombreGuardado() && tengoCuenta()) {      // lo de este navegador, que va por delante
    nombres.set(yo, nombreGuardado());
    for (const [f, d] of Object.entries(loMio().dias)) { const y = d[m]; if (!y || f < s || f >= fin) continue; const x = de(yo, f); x.i = x.v ? x.i : y.v ? Math.max(1, y.iv) : Math.max(x.i, y.i); x.v = x.v || y.v; if (f >= VIVOS_SEMANA) x.z = x.z || y.z || 0; x.m = Math.max(x.m, x.v ? 6 : y.m); }
  }
  const todos = [...q].map(([quien, d]) => { const r = { quien, m, gan: new Set(), w: 0, intentos: 0, mejor: -1, caidos: 0, vivos: 0, dias: d.size };
    for (const [f, x] of d) { r.caidos += x.m; r.mejor = Math.max(r.mejor, x.m); if (x.v) { r.gan.add(f); r.w++; r.intentos += Math.max(1, x.i); r.vivos += x.z; } } return r; });
  return { nombres, todos: todos.filter((r) => nombres.has(r.quien)).sort(porSemanaTope) };
}
// Cuándo se reinicia la semana de Aleatorio: el domingo que toca, a las 19:00 de España
function reinicioSemana() {
  const f = finSemana(semanaDe(hoy)), h19 = [17, 18].map((h) => Date.parse(`${f}T${h}:00:00Z`)).find((t) => new Date(t).toLocaleString("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", hour12: false }).startsWith("19"));
  const falta = Math.max(0, h19 - Date.now()), d = Math.floor(falta / 864e5), h = Math.floor(falta % 864e5 / 36e5), min = Math.floor(falta % 36e5 / 6e4);
  return `Acaba en ${d ? `${d} d ${h} h` : h ? `${h} h ${min} min` : `${min} min`}`;
}
function verRanking() {
  if (!rkRapido && RIVAL_ES > 1) rkRapido = true;      // el del Platino de verdad es solo de Cintia
  const cuando = RK("rk-cuando"), rapido = rkRapido, deHoy = cuando === "hoy" && rapido;
  const deTope = rapido && RK("rk-modo") === "tope"; const rs = $("rk-semana"); if (rs) rs.hidden = !deTope;      // 22/12: «Esta semana» de Renclot; en Aleatorio ya es la primera
  if (cuando === "semana" && !deTope) { document.querySelector("input[name=rk-cuando][value=hoy]").checked = true; return verRanking(); }
  const semTope = cuando === "semana", semana = rapido && SEMANAL(RK("rk-modo")), etHoy = document.querySelector("input[name=rk-cuando][value=hoy] + span");
  if (etHoy) etHoy.textContent = !rapido ? "Desde siempre" : semana ? "Esta semana" : "Hoy";      // 22/12 (Pau): «Desde siempre» fuera; solo queda en el del Platino de verdad, que juega muy poca gente al día
  document.querySelector("#ranking .rk-modos").hidden = $("rk-que").hidden = cuando === "ligas"; if (RIVAL_ES > 1) $("rk-que").hidden = true; $("ranking").hidden = false;
  $("rk-rival").hidden = !rapido; if (!rapido && RK("rk-modo") === "rival") document.querySelector("input[name=rk-modo][value=tope]").checked = true;
  $("ranking").classList.toggle("en-ligas", cuando === "ligas"); if (cuando === "ligas") { $("rk-premio").hidden = true; return verRankingLigas(); }    // ligas.js; el premio de la semana no es de las ligas
  if (RK("rk-modo") === "rival" && typeof verRankingRivales === "function") { if (etHoy) etHoy.textContent = "Esta semana"; return verRankingRivales(); }      // 28/12: rivales.js
  // 21/12 (Pau): el premio de la semana a la vista en el ranking de Aleatorio, pequeño. Iris = club.js, «Gana una semana el ranking de Aleatorio».
  const premio = $("rk-premio"); premio.hidden = !((semana && deHoy) || (deTope && (deHoy || semTope)));
  if (!premio.hidden) { const [, s, n] = premioSemana(semanaDe(hoy)); premio.innerHTML = `<button type="button" class="cara" data-ve aria-label="Ver entero el premio: ${n}">${premioDibujo(s, 2)}</button><span><b>Premio de la semana: ${n}</b><small></small></span>`; }
  if (!premio.hidden) premio.querySelector("small").innerHTML = deTope && deHoy ? `Para el 1.º de la semana en Renclot, Aleatorio y Rivales. <button type="button" class="enlace" id="rk-ir-semana">Ver cómo va</button>` : "Skin exclusiva para el 1.º, con título y corona. No se puede comprar.";
  if (!premio.hidden) premio.querySelector("[data-ve]").onclick = verPremio;
  if ($("rk-ir-semana")) $("rk-ir-semana").onclick = () => { const x = document.querySelector("input[name=rk-cuando][value=semana]"); x.checked = true; x.onchange(); x.focus({ preventScroll: true }); };
  const necesita = semTope ? (semanaDe(hoy) === PRIMERA_SEMANA ? "todo" : "semana") : !deHoy ? "todo" : semana ? "semana" : "";
  if (necesita && !hayDias(necesita)) {                // nunca una suma a medias
    traeDias(necesita); $("ranking-filas").innerHTML = `<li class="nadie" role="status">${UN_MOMENTO()}</li>`; $("ranking-cuantos").textContent = $("ranking-nota").textContent = ""; $("ranking-mas").hidden = true; vestirBoton(); return;
  }
  const m = rapido ? conRival(RK("rk-modo")) : RK("rk-modo"), varias = rapido && cuentanTodas(m), { todos, nombres } = semTope ? semanaTope(semanaDe(hoy), true) : tablaRanking(rapido, m, deHoy), mio = todos.findIndex((r) => r.quien === idJugador());
  // Quien ha ganado sale en su banda (la lleva de la tienda, club.js); el resto, en una línea con los que ha tumbado. La tuya, siempre en banda y siempre a la vista.
  const fila = (r, n) => {
    const c = clubDeOtro(r.quien), v = c.lleva, gano = r.w, nombre = `<b class="${colorDe(v)}">${coronaDe(r.quien)}${esc(nombres.get(r.quien))}</b>${tituloHtml(v.t)}`, racha = mejorRacha([...r.gan]);
    const veces = `${miles(r.intentos)} ${r.intentos === 1 ? "intento" : "intentos"}`, tumbo = r.mejor < 0 ? "" : r.mejor ? `Ha tumbado a ${r.mejor} de 6` : "No ha tumbado a nadie", son = `${miles(gano)} ${gano === 1 ? "victoria" : "victorias"}`;
    const que = semTope ? `${son} en ${r.dias} ${r.dias === 1 ? "día" : "días"}` : PUNTOS[m] ? `${miles(puntos(r))} trofeos` : !gano ? veces : deHoy && !varias ? (r.vivos ? `${r.intentos === 1 ? "A la primera" : veces}, ${r.vivos} en pie` : r.intentos === 1 ? "Ganó a la primera" : `Ganó en ${veces}`) : varias ? `${son} en ${veces}` : `${son}${racha > 1 ? `, ${racha} días seguidos` : ""}`;
    if (gano || n === mio) return `<li class="banda${n === 0 && gano ? " k1" : ""}${n === mio ? " yo" : ""}${n === mio && n > 10 && !rkTodos ? " aparte" : ""}" style="${banda(n === 0 && gano && v.b === "azul" ? ["cintia", "rojo2", "maximo"][RIVAL_ES - 1] : v.b)}">
      <span class="pos${n > 998 ? " largo" : ""}">${miles(n + 1)}${gano ? ballDe(v.p) : ""}</span><div class="t">${nombre}<small>${!gano && r.mejor >= 0 && !PUNTOS[m] && !semTope ? `${r.mejor} de 6 en ${veces}` : que}</small></div>${ent(+v.s, n === 0 && gano ? 3 : 2)}</li>`;
    return `<li class="fila"><span class="pos">${miles(n + 1)}</span><span class="cara">${ent(+v.s, 2)}</span><div>${nombre}<small>${que}</small></div>${r.mejor < 0 || PUNTOS[m] || semTope ? "" : `<span class="bolas" role="img" aria-label="${tumbo}">${[1, 2, 3, 4, 5, 6].map((i) => `<img src="img/club/ball_${v.p}.webp" alt=""${i > r.mejor ? ' class="no"' : ""}>`).join("")}</span>`}</li>`;
  };
  const falto = () => { const v = miClub().lleva; return `<li class="banda yo aparte" style="${banda(v.b)}"><span class="pos">?</span><div class="t"><b class="${colorDe(v)}">${coronaDe(idJugador())}${esc(nombreGuardado() || "Tú")}</b>${tituloHtml(v.t)}<small>${semTope ? (tengoCuenta() ? "Sin jugar esta semana" : "Sin cuenta no sales aquí") : deHoy ? (semana ? (tengoCuenta() ? "Sin jugar esta semana" : "Sin cuenta no sales aquí") : "Hoy no has jugado aquí") : semana && !tengoCuenta() ? "Sin cuenta no sales aquí" : "Aquí no has jugado nunca"}</small></div>${ent(+v.s, 2)}</li>`; };
  const salen = todos.map((r, n) => ({ r, n })).filter(({ n }) => n < (rkTodos ? 200 : 10) || n === mio).map(({ r, n }) => fila(r, n)).join("");
  $("ranking-filas").innerHTML = (salen || `<li class="nadie"><img src="img/vs/cara_${RIVAL_ES}.png" alt="" width="64" height="64"><span>${deHoy ? (semana ? "Esta semana aún no sale nadie. Con cuenta y un combate, vas en cabeza." : "Hoy no ha jugado nadie en este modo. Te toca.") : "Aquí no ha jugado nadie todavía. Te toca."}</span></li>`) + (salen && rapido && mio < 0 && DIA ? falto() : "");
  if (semTope) { const s = semanaDe(hoy), top = s > PRIMERA_SEMANA ? campeonesSemanas().get(semanaDe(masDias(s, -1)) + "|" + m) : null, gano = top && top[0] && (nombres.get(top[0][0]) || top[0][2]);
    $("ranking-nota").textContent = `Solo sale quien tiene cuenta. Gana quien más victorias lleve, una por día como mucho; los días son los que ha jugado cada uno. Si hay empate, quien haya necesitado menos intentos${semanaDe(hoy) >= VIVOS_SEMANA ? " y, si siguen iguales, a quien le quedaran más en pie" : ""}. ${s === PRIMERA_SEMANA ? "Hasta este domingo a las 19:00 cuentan todos los días desde que abrió la web. Después, cada semana de cero." : "Cada domingo a las 19:00 se empieza de cero."}${gano ? ` La semana pasada ganó ${gano}.` : ""}`; }
  else $("ranking-nota").textContent = (PUNTOS[m] ? `${rapido && CON_CUENTA ? "Solo sale quien tiene cuenta. " : ""}Cada combate suma o resta trofeos según a cuántos le tumbes. Rendirte sin atacar es lo que más resta. ${semana ? (deHoy ? `Si hay empate a trofeos, manda quien más victorias lleve. Cada domingo a las 19:00, todos a 1.000. ${(() => { const s = semanaDe(hoy), top = s > PRIMERA_SEMANA && typeof campeonesSemanas === "function" ? campeonesSemanas().get(semanaDe(masDias(s, -1)) + (m === "aleatorio" ? "" : "|" + m)) : null; const gano = top && top[0] && (nombres.get(top[0][0]) || top[0][2]); return gano ? ` La semana pasada ganó ${gano} con ${miles(top[0][1])}.` : ""; })()}` : "Aquí sale la mejor semana de cada uno.") : ""}` : rapido ? "Cada Ball es un Pokémon tumbado en el mejor intento." : "Con el Platino de verdad y la victoria comprobada en el Salón de la Fama.") + (varias && rapido && !PUNTOS[m] ? " Aquí puedes ganar las veces que quieras: cuentan todas." : "") + (deHoy && !semana ? ` Se pone a cero a las ${horaAqui().hora}.` : deHoy || (varias && rapido) ? "" : " Cuenta una victoria por día.");
  // 19/12 (Pau): el de delante, para picarse. Solo en el ranking (la tarjeta del final ya va llena). Con trofeos o victorias; en Renclot no.
  const delante = mio > 0 && rapido && (PUNTOS[m] || varias) ? todos[mio - 1] : null, falta = !delante ? 0 : PUNTOS[m] ? puntos(delante) - puntos(todos[mio]) + 1 : delante.w - todos[mio].w + 1;
  const pica = delante && falta > 0 ? `: ${miles(falta)} ${PUNTOS[m] ? (falta === 1 ? "trofeo" : "trofeos") : falta === 1 ? "victoria" : "victorias"} más y pasas a ${nombres.get(delante.quien)}` : "";
  if (semTope || (semana && deHoy)) $("ranking-cuantos").textContent = `${reinicioSemana()}.${todos.length ? ` ${miles(todos.length)} ${todos.length === 1 ? "jugador" : "jugadores"}.` : ""}${mio >= 0 ? ` Vas ${miles(mio + 1)}.º${pica}.` : ""}`;      // 19/12 (Pau): corto, de un vistazo
  else $("ranking-cuantos").textContent = todos.length ? `${miles(todos.length)} ${todos.length === 1 ? "ha" : "han"} plantado cara${deHoy ? (semana ? " esta semana" : " hoy") : ""} en modo ${{ tope: "Renclot", aleatorio: "Aleatorio", normal: "Normal", lloron: "Llorón" }[baseDe(m)]}${conQuien("contra", RIVAL_ES)}.${mio >= 0 ? ` Tú vas en el puesto ${miles(mio + 1)}${pica}.` : ""}` : "";
  vestirBoton(); $("ranking-mas").hidden = todos.length <= 10; $("ranking-mas").textContent = rkTodos ? "Ver solo los 10 primeros" : todos.length > 200 ? "Ver los 200 primeros" : `Ver los ${todos.length}`;
  $("rk-que").textContent = rapido ? "Ver el ranking de quienes juegan con el Platino de verdad" : "Volver al ranking del combate rápido";
}
document.querySelectorAll("input[name=rk-modo], input[name=rk-cuando]").forEach((x) => (x.onchange = () => { rkTodos = false; if (x.name === "rk-cuando") verRanking.semana = x.value === "semana"; else if (x.value === "tope" && verRanking.semana) document.querySelector("input[name=rk-cuando][value=semana]").checked = true; verRanking(); }));      // al volver a Renclot, donde estabas
$("rk-que").onclick = () => { rkRapido = !rkRapido; rkTodos = false; verRanking(); $("ranking").scrollIntoView({ block: "start" }); };
$("rk-viste").onclick = () => { contar("ranking-personalizar"); abrePerfil("tienda"); };
$("ranking-mas").onclick = () => { rkTodos = !rkTodos; verRanking(); if (!rkTodos) $("ranking").scrollIntoView({ block: "start" }); };
// Lo del juego de verdad va plegado: los enlaces a una parte de dentro lo abren
function abrirPlegado() { const x = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (!x) return; let d = x.closest("details"), hay = false; for (; d; d = d.parentElement.closest("details")) { hay = hay || !d.open; d.open = true; } if (hay) x.scrollIntoView(); }
addEventListener("hashchange", abrirPlegado); abrirPlegado();

// ---------- modo Aleatorio: equipo nuevo en cada intento (Cintia a tope, Nv 80) ----------
// datos.js (web_datos.py) = los 493 Pokémon ya cifrados a Nv 80, 2 variantes cada uno. Se pegan 6 en la partida del día.
const OFF_N = 0x4009C, OFF_EQ = 0x400A0, TAM = 236, BLOQUE_INI = 0x40000, BLOQUE_FIN = 0x4CF18, OFF_CRC = 0x4CF2A;
const MAX_ALEATORIO = 580;                         // como la serie: todas las estadísticas hasta 580
let POKES_CARGADOS = null;
function cargarPokes() {
  if (POKES_CARGADOS) return POKES_CARGADOS;
  POKES_CARGADOS = new Promise((ok, mal) => {
    const sc = document.createElement("script");
    sc.src = "datos.js?t=" + Date.now();
    sc.onload = () => ok(POKES); sc.onerror = () => { POKES_CARGADOS = null; sc.remove(); mal(new Error("no se pudieron cargar los Pokémon")); };
    document.head.appendChild(sc);
  });
  return POKES_CARGADOS;
}
function crc16(d, ini, fin) {
  let c = 0xFFFF;
  for (let i = ini; i < fin; i++) {
    c ^= d[i] << 8;
    for (let b = 0; b < 8; b++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF;
  }
  return c;
}
function b64(s) { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; }
// «vale» decide quién entra en el sorteo. Con ROM: hasta 580. Combate rápido: solo últimas evoluciones, legendarios incluidos (Pau, 15/12).
function equipoAleatorio(pokes, vale = (p) => p.b <= MAX_ALEATORIO) {
  const lista = [];
  pokes.forEach((p, i) => { if (vale(p, i)) lista.push(i); });
  const r = crypto.getRandomValues(new Uint32Array(24));
  const ids = [], variantes = [];
  for (let k = 0; ids.length < 6; k++) {
    const i = lista[r[k % 24] % lista.length];
    if (!ids.includes(i)) { ids.push(i); variantes.push(r[(k + 12) % 24] & 1); }
    else r[k % 24] = crypto.getRandomValues(new Uint32Array(1))[0];
  }
  return { ids, variantes };
}
function partidaAleatoria(base, pokes, eq) {
  const d = new Uint8Array(base);
  d.fill(0, OFF_EQ, OFF_EQ + 6 * TAM);
  eq.ids.forEach((i, k) => d.set(b64(pokes[i]["80"][eq.variantes[k]][0]), OFF_EQ + k * TAM));
  d[OFF_N] = 6; d[OFF_N + 1] = 0; d[OFF_N + 2] = 0; d[OFF_N + 3] = 0;
  const c = crc16(d, BLOQUE_INI, BLOQUE_FIN);
  d[OFF_CRC] = c & 0xFF; d[OFF_CRC + 1] = c >> 8;
  return d;
}
const fichaAleatoria = (pokes, eq) => eq.ids.map((i, k) => ({ n: pokes[i].n, especie: i + 1, t: pokes[i].t, ataques: pokes[i]["80"][eq.variantes[k]][1] }));
// ¿Hay en el Salón de la Fama un equipo del modo Aleatorio? (6 PID de datos.js con su especie)
function buscarAleatorio(sav, pokes) {
  const especie = new Map();
  pokes.forEach((p, i) => p["80"].forEach((v) => especie.set(u32(b64(v[0]), 0), i + 1)));
  for (let s = 4; s + 5 * HOF_PASO + 4 <= sav.length; s++) {
    const vistos = new Set();
    for (let j = 0; j < 6; j++) {
      const q = s + j * HOF_PASO, pid = u32(sav, q);
      if (!especie.has(pid) || vistos.has(pid) || (sav[q - 4] | (sav[q - 3] << 8)) !== especie.get(pid)) break;
      vistos.add(pid);
    }
    if (vistos.size === 6) return true;
  }
  return false;
}

// ---------- comprobar la victoria (Salón de la Fama) ----------
// Busca cualquier día publicado: devuelve {dia, fecha, modo} o null.
function buscarEnSalon(sav, dias) {
  for (const d of dias) {
    const especie = new Map(d.pids.map((p, k) => [p >>> 0, d.especies[k]]));
    for (let p = 4; p + 4 <= sav.length; p++) {
      if (!especie.has(u32(sav, p))) continue;
      for (let k = 0; k < 6; k++) {                 // el Pokémon puede estar en cualquier hueco de la entrada
        const s = p - k * HOF_PASO;
        if (s < 4 || s + 5 * HOF_PASO + 4 > sav.length) continue;
        const vistos = new Set();
        let niv = 0;
        for (let j = 0; j < 6; j++) {
          const q = s + j * HOF_PASO, pid = u32(sav, q);
          if (!especie.has(pid) || vistos.has(pid)) break;
          if ((sav[q - 4] | (sav[q - 3] << 8)) !== especie.get(pid)) break;
          vistos.add(pid); niv = Math.max(niv, sav[q - 2]);
        }
        if (vistos.size === 6) return { dia: d.dia, fecha: d.fecha, modo: niv >= 70 ? "tope" : "normal" };
      }
    }
  }
  return null;
}

// ---------- revelar el equipo (después del resultado) ----------
// 28/12 (Pau): si la nota del día dice «… con el equipo de X», va en el titular y en la portada sale su cara (DIA.cara, una imagen dentro del propio hoy.json) o, si no hay, su primer Pokémon. Todo viene en hoy.json: no se ve antes de su hora
let ESPECIAL = "";      // «el equipo de X», para el titular (pintaModoQue) y para no repetirlo en la nota
function verEspecial() {
  const x = /\bcon (el equipo de .+?)\.?$/.exec(DIA.nota || ""); ESPECIAL = x ? x[1] : ""; $("dia-nota").hidden = !!x; document.querySelector("[data-hoja=jugar] .sub").hidden = !!x; const c = $("especial"), e = x && DIA.equipo && DIA.equipo[0] && +DIA.equipo[0].especie;
  c.onerror = () => { c.hidden = true; }; c.src = x && /^data:image\/webp;base64,/.test(DIA.cara || "") ? DIA.cara : e ? sprite(e) : ""; if (!c.getAttribute("src")) c.removeAttribute("src"); c.hidden = !c.src;
  if (typeof pintaModoQue === "function") pintaModoQue();
}
const sprite = (e) => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-iv/platinum/${e}.png`;
function revelar(nv, equipo = DIA.equipo) {
  const caja = $("revelado");
  caja.innerHTML = "";
  for (const p of equipo) {
    const d = document.createElement("div");
    d.className = "poke";
    d.innerHTML = `<img alt="" loading="lazy" src="${sprite(p.especie)}">
      <div><b>${p.n}</b><span class="tipos">${p.t.join(" · ")} · Nv ${nv}</span>
      <div class="ataques">${p.ataques.join(", ")}</div></div>`;
    caja.appendChild(d);
  }
  caja.hidden = false;
}

// ---------- arranque y botones ----------
function elegirModo() { $("paso-parche").hidden = modo() === "normal"; }
document.querySelectorAll("input[name=modo]").forEach((r) => (r.onchange = elegirModo));
elegirModo();

// 22/12: primero el motor, para que «Jugar ya» esté listo cuanto antes; el ranking y los vídeos, detrás (5 s como mucho)
async function trasMotor() {
  if (document.readyState === "loading") await new Promise((ok) => addEventListener("DOMContentLoaded", ok, { once: true }));
  if (typeof cargarMotor !== "function" || !RAPIDO_ABIERTO || (navigator.connection && navigator.connection.saveData)) return;
  await Promise.race([cargarMotor().catch(() => {}), new Promise((ok) => setTimeout(ok, 5000))]);
}
async function arrancar() {
  try {
    const nuevo = await (await fresco("hoy.json")).json();
    INDICE = await fresco("dias/indice.json").then((r) => r.json()).catch(() => INDICE);      // sin el índice se puede jugar igual
    DIA = nuevo; hoy = DIA.fecha; diaVisto = Date.now(); if (location.hash === "#club") setTimeout(() => typeof verPerfil === "function" && verPerfil());      // tras entrar o salir de la cuenta, el perfil sin esperar al ranking
  } catch (e) {
    if (DIA) return;                                   // ya había un día cargado: se sigue con ese
    $("dia-fecha").textContent = "Está costando cargar el reto de hoy. Lo vuelvo a intentar solo.";
    $("bajar").disabled = true;
    clearTimeout(arrancar.otra); arrancar.otra = setTimeout(() => { if (!DIA) arrancar(); }, 5000);      // 25/12: con mala cobertura se quedaba así hasta recargar
    return;
  }
  $("bajar").disabled = false;
  $("dia-num").textContent = `DÍA ${DIA.dia}`; if (typeof MUNDI !== "undefined") MUNDI.rival();
  $("dia-nota").textContent = DIA.nota || "";      // 27/12 (Pau): los días con un equipo especial lo dicen aquí; viene en hoy.json, así no se ve antes de su hora
  verEspecial();
  $("dia-fecha").textContent = `Cambia a las ${horaAqui().hora}${horaCambio() ? ", con mi vídeo" : ""}.`;
  verDias();
  trasMotor().then(() => { verMarcador(); verVideos(); });
  if (!arrancar.hecho) { arrancar.hecho = true; tarjetaDesdeEnlace(); }      // solo al abrir: no vuelve a salir a mitad de las revanchas
  cuentaAtras();
}

// Cuenta atrás: el equipo cambia a la hora de España que diga «cambia» en hoy.json: 19 = con mi vídeo de cada día; 0 = automático, a las 00:00
const horaCambio = () => DIA.cambia ?? 19, horaTexto = () => String(horaCambio()).padStart(2, "0") + ":00";
const tocaNuevo = (m = horaMadrid()) => DIA.fecha < m.fecha && m.seg >= horaCambio() * 3600;
function horaMadrid(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(d).map((x) => [x.type, x.value]));
  return { fecha: `${p.year}-${p.month}-${p.day}`, seg: (Number(p.hour) % 24) * 3600 + Number(p.minute) * 60 + Number(p.second) };
}
let cuentaEnMarcha = false, mirandoDia = false;
// Para el cartel final del combate rápido: cuándo hay equipo nuevo, dicho en una frase
// en la hora de quien mira (17/12): dos de cada tres visitas son de fuera de España
function proximoEquipo() { const m = horaMadrid(); return new Date(Math.round((Date.now() + (horaCambio() * 3600 - m.seg + (DIA.fecha < m.fecha ? 0 : 86400)) * 1000) / 6e4) * 6e4); }
function horaAqui() {
  const d = proximoEquipo(), f = (z) => new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", ...z }).format(d), corta = f();
  return { cuando: corta === "00:00" ? "esta noche" : d.toDateString() === new Date().toDateString() ? "hoy" : "mañana", corta, hora: corta === f({ timeZone: "Europe/Madrid" }) ? corta : `${corta}, hora de tu país` };
}
const cuandoHayEquipo = () => { if (tocaNuevo()) return "El equipo nuevo está al caer."; const h = horaAqui(); return `Equipo nuevo ${h.cuando} a las ${h.hora}${horaCambio() ? ", con mi vídeo" : ""}.`; };
function cuentaAtras() {
  if (cuentaEnMarcha) return;
  cuentaEnMarcha = true;
  const el = $("cuenta");
  const pintar = () => {
    const m = horaMadrid(), seg = horaCambio() * 3600 - m.seg + (DIA.fecha < m.fecha ? 0 : 86400), min = Math.ceil(seg / 60), h = Math.floor(min / 60);
    if (tocaNuevo(m)) { el.textContent = "El equipo de hoy está al caer"; mirarSiHayDia(); }
    else el.textContent = `Equipo nuevo en ${h ? h + " h " : ""}${min % 60} min`;
    el.hidden = false;
  };
  pintar();
  setInterval(pintar, 30000);
}
// Pasada la hora, la página se pone al día sola (nunca en mitad de un combate)
async function mirarSiHayDia() {
  if (mirandoDia || document.hidden || document.documentElement.classList.contains("jugando")) return;
  mirandoDia = true;
  try { if ((await (await fresco("hoy.json")).json()).fecha !== hoy && !document.documentElement.classList.contains("jugando")) await diaAlDia(true); } catch (e) { /* a la siguiente */ }
  mirandoDia = false;
}

// 21/12 (Pau): miniaturas nítidas y las de verdad. maxresdefault (1280x720) lleva la miniatura que sube Renclot; en los shorts va vertical en el centro y el recorte 9:16 la deja entera (oar2 era un fotograma automático, no la suya).
// Si YouTube no la tiene (error o su gris de 120x90), baja a hqdefault.
const miniYT = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
function respaldoYT(img, id) {
  const bajar = () => { if (!img.src.includes("/hqdefault")) img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; };
  img.onerror = bajar;
  img.onload = () => { if (img.naturalWidth <= 120) bajar(); };
}
// El vídeo fijo que toca ahora, si hay (config.js)
const videoFijo = (t = Date.now()) => [].concat(CONFIG.video_fijo || []).find((x) => x.id && (!x.desde || t >= Date.parse(x.desde)) && (!x.hasta || t < Date.parse(x.hasta))) || null;
// 01/01 (Pau): el vídeo de cada día contra Rojo o Máximo sale solo. Vale el primero que nombre a un rival y que haya aparecido desde las 18:30 de hoy («visto» lo pone web_sync.py):
// así, otro short que lo nombre de paso al día siguiente no le quita el sitio
const rivalEn = (t) => (/\brojo\b(?!\s*fuego)/i.test(t) ? 2 : /\bm[aá]ximo\b/i.test(t.replace(/\bal m[aá]ximo\b/gi, "")) ? 3 : 0);
function videoSolo(v) {
  if (!hoy) return null; const d = new Date(hoy + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1); const a = hoy + "T18:30", b = d.toISOString().slice(0, 10) + "T18:30";
  const x = [...(v.shorts || []), ...(v.videos || []).map((q) => ({ ...q, largo: true }))].filter((q) => q.visto >= a && q.visto < b && rivalEn(q.titulo)).sort((p, q) => (p.visto < q.visto ? -1 : p.visto > q.visto ? 1 : 0))[0];
  return x ? { id: x.id, largo: x.largo, rival: rivalEn(x.titulo), titulo: "Mira cómo me fue a mí", texto: `Mi combate de hoy contra ${CONTRAS[rivalEn(x.titulo)].n}, en YouTube` } : null;
}
let SHORT_HOY = null;
// ¿El vídeo de la portada vale para enseñarlo al acabar contra este rival?
const videoVale = (rival) => !$("mi-short").hidden && [0, rival].includes(+$("mi-short").dataset.contra);
// Últimos vídeos del canal de YouTube (videos.json lo escribe web_sync.py cada día)
async function verVideos() {
  try {
    const v = await (await fetch("videos.json?" + Date.now())).json();
    const limpio = (t) => esc(t.replace(/#\S+/g, "").trim());
    const tarjeta = (x, corto) => `<a class="video" href="https://www.youtube.com/${corto ? "shorts/" : "watch?v="}${x.id}" target="_blank" rel="noopener">
      <img src="${miniYT(x.id, corto)}" data-yt="${esc(x.id)}" alt="" loading="lazy"><span>${limpio(x.titulo)}</span></a>`;
    $("videos-largos").innerHTML = (v.videos || []).slice(0, 2).map((x) => tarjeta(x, false)).join("");
    $("videos-shorts").innerHTML = (v.shorts || []).slice(0, 8).map((x) => tarjeta(x, true)).join("");
    document.querySelectorAll("#videos-largos img[data-yt], #videos-shorts img[data-yt]").forEach((im) => respaldoYT(im, im.dataset.yt));
    if ((v.shorts || []).length) $("videos").hidden = false;
    // mi short de hoy («… Día N») en la portada, al lado del reto
    const diaRe = new RegExp(`D[ií]a\\s*${DIA.dia}(?!\\d)`, "i");
    // 28/12: el de un día especial puede no llevar el número: vale el que nombre a Cintia y a quien le presta el equipo (DIA.nota)
    const lista = [...(v.shorts || []), ...(v.videos || [])].filter((x) => /cintia/i.test(x.titulo)), de = (/\bcon el equipo de (.+?)\.?$/.exec(DIA.nota || "") || [])[1];
    const delDia = lista.find((x) => diaRe.test(x.titulo)), fijo = SHORT_HOY = videoFijo() || (delDia ? null : videoSolo(v)), rotulo = $("mi-short").querySelector("b");
    rotulo.textContent = fijo ? fijo.titulo : "Mira cómo me fue a mí"; $("mi-short").dataset.fijo = fijo ? "1" : ""; $("mi-short").dataset.contra = fijo ? fijo.rival || 0 : 1;
    const corto = fijo || delDia || (de && lista.find((x) => !/d[ií]a\s*\d/i.test(x.titulo) && x.titulo.toLowerCase().split(/[^\p{L}\p{N}]+/u).includes(de.toLowerCase())));
    if (corto) {
      const esShort = fijo ? !fijo.largo : (v.shorts || []).includes(corto);
      $("mi-short").href = `https://www.youtube.com/${esShort ? "shorts/" : "watch?v="}${corto.id}`;
      respaldoYT($("mi-short-img"), corto.id);
      $("mi-short-img").src = miniYT(corto.id, esShort);
      tituloShort();
      $("yt-comenta").href = $("mi-short").href;
      $("mi-short").hidden = false;
    } else $("mi-short").hidden = true;
  } catch (e) { /* sin videos.json no se enseña nada */ }
}

// Equipos de los días ya jugados (nunca el de hoy: sería destriparlo).
// ---------- rachas ----------
// Se cuentan por días del reto (dias/indice.json), no por días del calendario: si un día no hay vídeo, no rompe la racha.
// Los registros llevan la fecha del día del reto, así que fecha -> número de día con el índice.
function numDia(fecha) { const d = INDICE.find((x) => x.fecha === fecha); return d ? d.dia : null; }
function mejorRacha(fechas) {
  const n = [...new Set(fechas.map(numDia).filter((x) => x))].sort((a, b) => a - b);
  let mejor = 0, act = 0;
  n.forEach((x, i) => { act = i && x === n[i - 1] + 1 ? act + 1 : 1; mejor = Math.max(mejor, act); });
  return mejor;
}

// Cambia de rival en toda la página. Lo usan los dos selectores (portada y ranking), los combates a medias y los retos por enlace
function ponRival(n, tocado = true) {
  RIVAL_ES = LOS_TRES.includes(n) ? n : 1; if (tocado) ALMACEN.setItem("reto-cintia-rival", String(RIVAL_ES)); pintarRival(); if (tocado) contar("rival-" + RIVAL_ES);
  if (DIA && typeof rachaPortada === "function") rachaPortada();
  clearTimeout(ponRival.t); const luego = () => { if (ULTIMAS) pintarMarcador(ULTIMAS); };      // con miles de jugadores, rehacer el ranking congelaba el toque en móviles lentos: primero se ve el rival
  if (ULTIMAS) { if (tocado && document.body.dataset.ve === "jugar") ponRival.t = setTimeout(luego, 450); else luego(); } else if (DIA) { verRanking(); verDias(); if (typeof verClub === "function") verClub(); if (typeof verLigas === "function") verLigas(); }
  if (typeof pintarIntentos === "function" && DIA) pintarIntentos();
}
const tituloShort = () => { const fijo = SHORT_HOY; if (DIA) $("mi-short-titulo").textContent = fijo ? fijo.texto : `El Día ${DIA.dia}${RIVAL_ES > 1 ? " contra Cintia" : ""}, en YouTube`; };      // el vídeo del día es contra Cintia
function pintarRival() {
  const r = elRival(), dos = RIVAL_ES > 1; tituloShort();
  document.documentElement.classList.toggle("con-rojo", RIVAL_ES === 2); document.documentElement.classList.toggle("con-maximo", RIVAL_ES === 3);
  document.querySelectorAll("input[name=contra], input[name=contra-rk], input[name=contra-muro]").forEach((x) => (x.checked = +x.value === RIVAL_ES));
  document.querySelectorAll("[data-rival]").forEach((x) => (x.textContent = r.n));
  $("mc-n").textContent = r.n.toUpperCase(); $("modo-juego").textContent = ["la Cintia", "el Rojo", "el Máximo"][RIVAL_ES - 1];
  for (const q of LOS_TRES) $("equipo-" + q).hidden = q !== RIVAL_ES; const suLista = $("equipo-" + RIVAL_ES);
  if (dos && !suLista.firstChild && typeof EQUIPO_3 !== "undefined") {
    const OBJ = { 236: "Bola Luminosa", 234: "Restos", 158: "Baya Zidra", 281: "Lodo Negro", 270: "Vidasfera", 268: "Cinta Experto", 269: "Refleluz", 296: "Raíz Grande" }, { tope, normal } = r.equipo();
    suLista.innerHTML = `<p class="nota">Así sale en Renclot y Aleatorio. Entre paréntesis, su nivel en Normal, el del juego. ${RIVAL_ES === 2 ? "Y graniza todo el combate. Por si te parecía fácil." : "Fuera de Normal ha actualizado los ataques y trae tormenta de arena. A los suyos no les hace nada, claro."}</p><ul class="rival-equipo">${tope.map((p, k) => `<li><img src="${spriteDe(p.especie, conRival("tope"))}" alt="" width="80" height="80" loading="lazy"><b>${NOMBRES_ES.pokemon[p.especie]}</b><span>Nv ${p.nivel} <small>(${normal.find((x) => x.especie === p.especie).nivel})</small></span><small>${OBJ[p.objeto] || ""}</small></li>`).join("")}</ul>`;
  }
  if (typeof MUNDI !== "undefined") MUNDI.rival();      // mapa.js
}
addEventListener("DOMContentLoaded", () => { document.querySelectorAll("input[name=contra], input[name=contra-rk], input[name=contra-muro]").forEach((x) => (x.onchange = () => ponRival(+x.value))); pintarRival(); });

// Muro de la fama: cada día (hoy incluido, con el equipo tapado), su equipo y quién la ganó en modo Renclot.
// «resultados» = fecha -> { intentos, ganadores: Map(quién -> {nombre, rapido}) }, solo del modo Renclot, de la hoja (verMarcador).
let RESULTADOS = new Map(), diasTodos = false;
// Con el segundo rival, el muro empieza el día que se abrió (CONFIG.rival2_desde): antes nadie podía ganarle, y «Nadie» sería mentira
const enMuro = (d) => d.dia <= DIA.dia && (RIVAL_ES === 1 || d.fecha >= (CONFIG.rival2_desde || DIA.fecha));
const diasMuro = () => INDICE.filter(enMuro).sort((a, b) => b.dia - a.dia).slice(0, diasTodos ? 14 : 4);
let muroCerca = false;
$("dias-mas").onclick = () => { diasTodos = true; verDias(); };
if (window.IntersectionObserver) { const o = new IntersectionObserver((v) => { if (v.some((x) => x.isIntersecting)) { o.disconnect(); muroCerca = true; if (DIA) verDias(); } }, { rootMargin: "300px" }); o.observe($("dias")); } else muroCerca = true;
// Top 3 de un día en el ranking del modo Renclot (combate rápido): menos intentos hasta ganar y, empatados, quien ganó antes. Igual que el ranking de «Hoy».
function topDia(fecha, n = 3, NOM = nombresRanking()) {
  const t = new Map();
  for (const f of RANKING) {
    if (f.modo !== conRival("tope") || f.fecha !== fecha || !f.rapido || !f.quien) continue;
    if (!t.has(f.quien)) t.set(f.quien, { quien: f.quien, nombre: NOM.get(f.quien) || "", w: 0, intentos: 0, vivos: 0 });
    const r = t.get(f.quien);
    if (f.vivos) r.vivos = r.vivos || f.vivos;
    if (r.w) continue;
    if (f.evento === "victoria") r.w = 1; else if (f.evento === "intento") r.intentos += f.n;
  }
  return [...t.values()].filter((r) => r.w && r.nombre).map((r) => ({ ...r, intentos: Math.max(1, r.intentos) })).sort((a, b) => a.intentos - b.intentos || b.vivos - a.vivos).slice(0, n);
}
// El último nombre de cada jugador, como lo enseña el ranking (20/12: quien se cambia el mote sale igual en el muro y en el ranking)
function nombresRanking() { const m = new Map(); for (const f of RANKING) { const n = partir(f.jugador)[0]; if (n && f.quien) m.set(f.quien, n); } return m; }
// Color de la chapa de cada ganador: uno de los 17 tipos, siempre el mismo para la misma persona
const TIPOS_CHAPA = ["#a8a878", "#f08030", "#6890f0", "#78c850", "#f8d030", "#98d8d8", "#c03028", "#a040a0", "#e0c068", "#a890f0", "#f85888", "#a8b820", "#b8a038", "#705898", "#7038f8", "#705848", "#b8b8d0"];
const colorChapa = (q) => { let h = 7; for (const c of String(q).split("|")[0]) h = (h * 31 + c.codePointAt(0)) >>> 0; return TIPOS_CHAPA[h % TIPOS_CHAPA.length]; };
function verDias() {
  if (typeof verAntes === "function") verAntes();
  const dias = INDICE.filter(enMuro).sort((a, b) => b.dia - a.dia).slice(0, 14);
  if (!dias.length) { if (RIVAL_ES > 1) { $("dias-lista").innerHTML = '<p class="nota">Aquí no ha subido nadie todavía. Puedes ser tú.</p>'; $("dias-mas").hidden = true; } return; }
  if (muroCerca && VIVO && !hayDias("muro")) traeDias("muro");
  const esta = (d) => (RANKING.length > 0 && (!VIVO || PARTES.has(d.fecha) || !VIVO.dias.some(([f]) => f === d.fecha)));
  const chiste = dias.find((d) => d.dia !== DIA.dia && esta(d) && !(RESULTADOS.get(d.fecha) || { ganadores: new Map() }).ganadores.size);
  const caben = matchMedia("(max-width: 799px)").matches ? 2 : 4; $("dias-mas").hidden = diasTodos || dias.length <= caben;
  const NOM = nombresRanking();
  $("dias-lista").innerHTML = (diasTodos ? dias : dias.slice(0, caben)).map((d) => {
    const esHoy = d.dia === DIA.dia, r = RESULTADOS.get(d.fecha);
    const equipo = esHoy ? Array(6).fill('<img src="img/platino/ball.png" alt="" width="26" height="26" class="tapado">').join("")
      : d.especies.map((e) => `<img src="${sprite(e)}" alt="" width="80" height="80" loading="lazy">`).join("");
    // 19/12 (Pau): arriba el top 3 del ranking de ese día en modo Renclot, con su ropa; el resto, en chapas de tipo
    const top = topDia(d.fecha, 3, NOM), enTop = new Set(top.map((x) => x.quien));
    const gan = r ? [...r.ganadores.entries()].sort((x, y) => (x[1].orden || 0) - (y[1].orden || 0)).filter(([q]) => !enTop.has(q.split("|")[0])) : [];
    // 31/12 (Pau): que luzcan títulos y bandas. Los tres, como en el ranking: banda entera, placa y skin, y el 1.º más grande
    const podio = top.length && typeof clubDeOtro === "function" ? `<ol class="mu-top">${top.map((x, i) => { const v = clubDeOtro(x.quien).lleva;
      return `<li class="banda m${i + 1}${i ? "" : " k1"}${x.quien === idJugador() ? " yo" : ""}" style="${banda(v.b)}"><span class="pos">${i + 1}${ballDe(v.p)}</span><div class="t"><b class="${colorDe(v)}">${coronaDe(x.quien)}${esc(x.nombre)}</b>${tituloHtml(v.t)}<small>${x.intentos === 1 ? "A la primera" : `${miles(x.intentos)} intentos`}${x.vivos ? `, ${x.vivos} en pie` : ""}</small></div>${ent(+v.s, i ? 2 : 3)}</li>`; }).join("")}</ol>` : "";
    const MAX = 8, chips = podio + (gan.length ? `<div class="chapas">${gan.slice(0, MAX).map(([q, g]) => `<span style="--c:${colorChapa(q)}">${esc(NOM.get(q.split("|")[0]) || g.nombre)}</span>`).join("")}${gan.length > MAX ? `<span class="mas">y ${miles(gan.length - MAX)} más</span>` : ""}</div>` : "");
    const datos = r ? `${miles(r.intentos)} ${r.intentos === 1 ? "intento" : "intentos"}` : "";
    const vacio = !esta(d) ? (VIVO ? UN_MOMENTO() : "") : esHoy ? "Nadie todavía. Quien le gane primero sale aquí." : d === chiste ? "Nadie. Normal, con ese equipo." : "Nadie";
    return `<div class="dia-pasado${esHoy ? " hoy" : ""}"><b>Día ${d.dia}${esHoy ? "<small>hoy</small>" : ""}</b>${esHoy ? "" : `<button type="button" class="enlace" data-jugar-dia="${d.dia}">Jugar este día</button>`}
      <div class="dia-equipo">${equipo}${esHoy ? "<small>Cuáles son, lo ves jugando</small>" : ""}</div>
      <div class="dia-gana">${chips || `<span class="vacio">${vacio}</span>`}${datos ? `<small>${datos}</small>` : ""}</div></div>`;
  }).join("");
  $("dias").hidden = false;
}

$("nombre").value = nombreGuardado();
$("nombre").onchange = () => {
  const n = limpiarNombre($("nombre").value);
  if (n) { ALMACEN.setItem("reto-cintia-nombre", n); $("nombre").value = n; $("estado-nombre").textContent = "Guardado."; }
  else $("estado-nombre").textContent = "Pon de 3 a 16 letras o números.";
};
$("bajar").onclick = async () => {
  if (!nombreGuardado()) {
    $("nombre").onchange();
    if (!nombreGuardado()) { $("estado-nombre").textContent = "Primero pon tu nombre para el ranking (paso 0)."; $("nombre").focus(); return; }
  }
  try {
    const m = modo();
    const r = await fresco(m === "normal" ? "hoy_normal.sav" : "hoy_tope.sav");
    if (!r.ok) throw new Error("no está la partida de hoy");
    let sav = new Uint8Array(await r.arrayBuffer());
    if (m === "aleatorio") {
      const pokes = await cargarPokes(), eq = equipoAleatorio(pokes);
      sav = partidaAleatoria(sav, pokes, eq);
      ALMACEN.setItem("reto-cintia-ultimo-aleatorio", JSON.stringify(fichaAleatoria(pokes, eq)));
    }
    descargar(sav, "Cintia.sav");
    registrar("intento", modo());
    const ci = `reto-cintia-intentos-${hoy}-${m}`;
    ALMACEN.setItem(ci, String(Number(ALMACEN.getItem(ci) || 0) + 1));
    $("perdi").disabled = false;
  } catch (e) { alert("No se pudo descargar la partida: " + e.message); }
};
$("perdi").onclick = () => {
  registrar("derrota", modo());
  $("perdi").disabled = true;
  $("estado-res").className = "estado"; $("estado-res").textContent = "Apuntado. Este era el equipo:";
  const ult = ALMACEN.getItem("reto-cintia-ultimo-aleatorio");
  const eq = modo() === "aleatorio" && ult ? JSON.parse(ult) : DIA.equipo;
  if (modo() === "aleatorio" && ult) revelar(80, eq); else revelar(nivel());
  tarjeta({ gano: false, modo: modo(), dia: DIA.dia, intentos: intentosHoy(modo()), equipo: eq, nombre: nombreGuardado() });
  verMarcador();
};
$("prueba").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const est = $("estado-res");
  est.className = "estado"; est.textContent = "Mirando el Salón de la Fama…";
  const sav = new Uint8Array(await f.arrayBuffer());
  const r = buscarEnSalon(sav, [...INDICE].reverse());
  e.target.value = "";
  if (!r && buscarAleatorio(sav, await cargarPokes())) {
    const clave = `reto-cintia-gano-${hoy}-aleatorio`;
    if (ALMACEN.getItem(clave) !== "1") { registrar("victoria", "aleatorio"); ALMACEN.setItem(clave, "1"); }
    est.className = "estado ok";
    est.textContent = "¡VICTORIA COMPROBADA EN MODO ALEATORIO! Le has ganado a Cintia al máximo con un equipo al azar. Cuéntamelo en los comentarios.";
    const ult = ALMACEN.getItem("reto-cintia-ultimo-aleatorio");
    if (ult) tarjeta({ gano: true, modo: "aleatorio", dia: DIA.dia, intentos: intentosHoy("aleatorio"), equipo: JSON.parse(ult), nombre: nombreGuardado() });
    verMarcador();
    return;
  }
  if (!r) {
    est.className = "estado mal";
    est.textContent = "En esta partida no hay ningún equipo del reto en el Salón de la Fama. ¿Dejaste que el juego guardara después de ganar?";
    return;
  }
  const clave = `reto-cintia-gano-${r.fecha}-${r.modo}`;
  if (r.fecha === hoy && ALMACEN.getItem(clave) !== "1") { registrar("victoria", r.modo); ALMACEN.setItem(clave, "1"); }
  est.className = "estado ok";
  est.textContent = `¡VICTORIA COMPROBADA${r.modo === "tope" ? " EN MODO RENCLOT" : ""}! Le has ganado a Cintia con el equipo del día ${r.dia}.` +
    (r.fecha === hoy ? " Cuéntamelo en los comentarios." : " (Es de otro día: no cuenta para el marcador de hoy.)");
  if (r.fecha === hoy) {
    revelar(r.modo === "tope" ? 80 : 60);
    tarjeta({ gano: true, modo: r.modo, dia: r.dia, intentos: intentosHoy(r.modo), equipo: DIA.equipo, nombre: nombreGuardado() });
  }
  verMarcador();
};
$("rom").onchange = (e) => e.target.files[0] && parchear(e.target.files[0]);
arrancar();

// ---------- tarjeta para compartir el resultado (14/12) ----------
const intentosHoy = (m) => Number(ALMACEN.getItem(`reto-cintia-intentos-${hoy}-${m}`) || 0);
const NOMBRE_MODO = { tope: "Modo Renclot", aleatorio: "Modo Aleatorio", normal: "Modo Normal", lloron: "Modo Llorón" };
const WEB = "https://renclot.github.io/reto-cintia/";
const textoReto = ({ gano, tumbados, intentos, dia, aleatorio, lloron, mismo, rival = 1 }) => `Reto ${rival > 1 ? `contra ${CONTRAS[rival].n}` : "Cintia"}, día ${dia}${lloron ? ", modo Llorón" : ""}: ${gano ? (intentos === 1 ? "le he ganado a la primera" : intentos > 1 ? `le he ganado en ${intentos} intentos` : "le he ganado") :
  tumbados ? `le he tumbado a ${tumbados} de 6` : "me ha barrido"}. ${mismo ? "Te dejo mi mismo equipo, a ver tú." : aleatorio ? "A ver tú." : gano ? "Es el mismo equipo, a ver tú." : "A ver si tú puedes, es el mismo equipo."}`;
function cargarImg(src) {
  return new Promise((ok) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
}

// El lanzador abre la web con el resultado en la dirección: ?r=g (ganado) o p, &m=modo, &d=día, &i=intentos, &e=especies, &n=nombre
async function tarjetaDesdeEnlace() {
  const q = new URLSearchParams(location.search);
  if (!q.get("r")) return;
  const esp = (q.get("e") || "").split(",").map(Number).filter((x) => x > 0 && x <= 493).slice(0, 6);
  let equipo = DIA.equipo;
  if (q.get("m") === "aleatorio" && esp.length) {
    const pokes = await cargarPokes();
    equipo = esp.map((e) => ({ n: pokes[e - 1].n, especie: e }));
  }
  tarjeta({ gano: q.get("r") === "g", modo: NOMBRE_MODO[q.get("m")] ? q.get("m") : "tope", dia: Number(q.get("d")) || DIA.dia,
            intentos: Math.min(Number(q.get("i")) || 0, 999), equipo, nombre: limpiarNombre(q.get("n") || "") || "" });
}

// Vertical, al tamaño de las historias (1080 × 1920). Lo importante va entre 250 y 1600: arriba y abajo Instagram pone lo suyo.
async function tarjeta({ gano, modo: m, dia, intentos, nombre, tumbados = 0, delante = "", ya = false, enlace = WEB, carta = null, equipo = [] }) {
  if (document.readyState === "loading") await new Promise((ok) => addEventListener("DOMContentLoaded", ok, { once: true }));      // que esté club.js
  if (gano && !carta && equipo.length) carta = cartaVictoria({ modo: m.replace("rapido-", ""), dia, intentos, nombre, equipo: equipo.map((x) => x.especie), secreto: !/aleatorio|lloron/.test(m) }).catch(() => null);      // ganada con el juego de verdad (lanzador)
  const c = $("tarjeta"), g = c.getContext("2d"), W = c.width, H = c.height, { s, b, p, t, n: nc } = miClub().lleva;
  await document.fonts.load('40px "Platino"', "RENCLOT");
  await document.fonts.load('800 40px "Archivo"', "¿Le ganas?").catch(() => {});
  const [banda, cintia, vs, mia, hoja, bola] = await Promise.all([suRival(m).banda, suRival(m).grande, "img/vs/vs.png", `img/club/${b}.png`, "img/club/frente.webp?v=3121p", `img/club/ball_${p}.webp`].map(cargarImg));
  const escribe = (x0, x, y, tam, color, sombra) => { g.font = `400 ${tam}px "Platino", monospace`; if (sombra) { g.fillStyle = sombra; g.fillText(x0, x + tam / 16, y + tam / 16); } g.fillStyle = color; g.fillText(x0, x, y); };
  const lee = (x0, x, y, tam, color, ancho, peso = 800) => { if ("fontStretch" in g) g.fontStretch = peso > 700 ? "condensed" : "normal"; do g.font = `${peso} ${tam}px "Archivo", "Segoe UI", sans-serif`; while (ancho && g.measureText(x0).width > ancho && --tam > 20); g.fillStyle = color; g.fillText(x0, x, y); };
  g.textAlign = "left"; g.filter = "none"; g.fillStyle = "#211629"; g.fillRect(0, 0, W, H);
  g.imageSmoothingEnabled = false;
  // arriba, Cintia con su banda; debajo, tu entrenador con la tuya: la presentación del combate
  if (banda) g.drawImage(banda, 0, 0, 108, 64, 0, 0, W, 640);
  if (cintia) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(cintia, W - 660, 40, 690, 600); g.imageSmoothingEnabled = false; }
  escribe(suRival(m).n.toUpperCase(), 48, 380, 128, "#ffffff", "#211629");
  if (mia) g.drawImage(mia, 0, 0, 108, 54, 0, 640, W, 540);
  if (vs) g.drawImage(vs, 60, 640 - 140, 58 * 7, 34 * 7);
  const alto = ALTO[s], z = 7, ve = Math.min(alto, 74);      // de la cabeza hacia abajo
  if (hoja) g.drawImage(hoja, s % 15 * 80, Math.floor(s / 15) * 80 + 80 - alto, 80, ve, 0, 1180 - ve * z, 80 * z, ve * z);
  g.textAlign = "right";
  const caja = (x0, y, tam, color, pon) => { g.font = `800 ${tam}px "Archivo", sans-serif`; if ("fontStretch" in g) g.fontStretch = "condensed"; while (g.measureText(x0).width > 480 && --tam > 24) g.font = `800 ${tam}px "Archivo", sans-serif`; const an = g.measureText(x0).width + 48; g.fillStyle = "#211629"; g.fillRect(W - 48 - an, y, an, pon); g.fillStyle = color; g.fillText(x0, W - 72, y + pon / 2 + tam * .35); };
  caja(nombre || "Yo", 960, 68, COLORES[nc] || "#ffffff", 100); if (tituloDe(t)) caja(tituloDe(t), 1060, 40, EPICO[rareza(t)][1], 72);
  g.textAlign = "left";
  // el resultado
  const n = gano ? 6 : tumbados, veces = !intentos ? "" : gano ? (intentos === 1 ? ", a la primera" : `, en ${intentos} intentos`) : `, ${intentos} ${intentos === 1 ? "intento" : "intentos"}`;
  escribe(`DÍA ${dia}`, 48, 1282, 88, "#ffe05a"); g.textAlign = "right"; lee(`${NOMBRE_MODO[baseDe(m.replace("rapido-", ""))] || "Modo Llorón"}${veces}`, W - 48, 1276, 40, "#cfc3d6", 700, 700); g.textAlign = "left";
  lee(gano ? `Le he ganado a ${suRival(m).n}` : n ? `Le he tumbado a ${n} de 6` : `${suRival(m).n} me ha barrido`, 46, 1372, 88, "#ffffff", W - 92);
  g.imageSmoothingEnabled = true;
  if (bola) for (let k = 0; k < 6; k++) { g.globalAlpha = k < n ? 1 : .22; g.filter = k < n ? "none" : "grayscale(1)"; g.drawImage(bola, 48 + k * 112, 1402, 96, 96); }
  g.globalAlpha = 1; g.filter = "none";
  if (delante) lee(delante, 48, 1566, 50, "#ffe05a", W - 96);
  lee("¿Le ganas tú?", 48, 1668, 64, "#ffffff"); lee("renclot.github.io/reto-cintia", 48, 1722, 38, "#cfc3d6", 0, 700);
  g.textAlign = "right"; escribe("RENCLOT", W - 46, 1672, 72, "#ffffff"); lee("YouTube @renclot", W - 48, 1722, 32, "#cfc3d6", 0, 700); g.textAlign = "left";
  // mostrar
  $("compartir-titulo").textContent = gano ? "Le has ganado. Presume un poco" : tumbados > 3 ? "Por poco. Compártelo igual" : "Te ha barrido. Compártelo igual";
  $("compartir").hidden = false;
  if (document.body.dataset.ve === "jugar") $("compartir").scrollIntoView({ behavior: "smooth", block: "start" });      // si ya estás en otra pestaña, no te saca de ella
  const texto = textoReto({ gano, tumbados, intentos, dia, aleatorio: /aleatorio|lloron/.test(m), lloron: /lloron/.test(m), rival: numRival(m) }) + " ", b0 = $("tarjeta-compartir"); b0.hidden = true;
  const lista = (b) => {
    const puede = !!(navigator.canShare && navigator.canShare({ files: [new File([b], "reto.png", { type: "image/png" })] })), manda = () => mandaImagen(b, texto, enlace, "tarjeta-enviada");      // carta.js
    $("tarjeta-img").src = URL.createObjectURL(b); $("tarjeta-img").hidden = false; c.hidden = true; $("tarjeta-mano").hidden = puede;      // como imagen se puede guardar dejándola pulsada
    b0.hidden = false; b0.onclick = manda;
    if (ya && puede) manda();          // recién pulsado «Para mis historias»: el menú de compartir sale solo. Si el móvil no deja, queda el botón
  };
  if (carta) carta.then((b) => (b ? lista(b) : c.toBlob(lista))); else c.toBlob(lista);
}

// ---------- contador de visitas (GoatCounter, sin cookies ni datos personales) ----------
// Cuenta las visitas y, como «eventos», lo que se pulsa: descargas, tarjetas, short del día y redes.
if (CONFIG.contador) {
  const sc = document.createElement("script");
  sc.async = true; sc.src = "https://gc.zgo.at/count.js"; sc.dataset.goatcounter = CONFIG.contador;
  sc.onload = () => { for (const x of CLICS.splice(0)) contar(x); };
  document.head.appendChild(sc);
}
const CLICS = [];                                      // lo pulsado antes de que cargue el contador: sale en cuanto llega
function contar(evento) {
  if (!window.goatcounter || !window.goatcounter.count) { if (CONFIG.contador && CLICS.length < 40) CLICS.push(evento); return; }
  try { window.goatcounter.count({ path: evento, title: evento, event: true }); } catch (e) {}
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a, button");
  if (!a) return;
  const h = a.getAttribute("href") || "";
  if (h.endsWith("RetoCintia.zip")) contar("descargar-lanzador");
  else if (a.id === "bajar") contar("descargar-partida-" + modo());
  else if (a.id === "tarjeta-compartir") contar("tarjeta-compartir");
  else if (a.id === "mi-short") contar("short-del-dia");
  else if (a.id === "dc-mapa") contar("discord-mapa-" + a.dataset.frase);
  else if (a.dataset.yt) contar("youtube-" + a.dataset.yt);      // desde dónde van al canal
  else if (a.classList.contains("video")) contar("video-youtube");
  else for (const red of ["tiktok", "instagram", "twitch", "discord"]) if (a.classList.contains(red)) { contar("red-" + red); break; }
}, true);

// 29/12: la franja de arriba solo sale mientras Renclot está en directo en Twitch. Si el servidor no contesta, no sale.
{ const franja = $("en-directo"); let ultima = 0;
  const miraDirecto = async () => {
    if (!SERVIDOR || document.hidden || Date.now() - ultima < 55000) return; ultima = Date.now();
    let si = false; try { const r = await fetch(SERVIDOR + "/directo", { signal: AbortSignal.timeout(8000) }); si = r.ok && (await r.json()).directo === true; } catch (e) { si = false; }
    franja.hidden = !si;
  };
  franja.onclick = () => contar("en-directo"); miraDirecto(); setInterval(miraDirecto, 60000); document.addEventListener("visibilitychange", miraDirecto); }
