// Reto Cintia · Renclot. El equipo del día es el del vídeo de Renclot y sale con él a las 19:00; cuando acabe la serie, uno al azar cada noche a las 00:00 (.github/equipo_diario.py):
// su partida (hoy_tope.sav, y hoy_normal.sav con el mismo equipo a Nv 60), hoy.json y el parche de Cintia.
// Todo pasa en el navegador: ni la ROM ni las partidas salen del ordenador (solo el resultado, si hay formulario).
// Salón de la Fama (bloque extra en 0x20000, copia en 0x60000; estructura de pret/pokeplatinum): 30 entradas
// de 6 Pokémon x 60 bytes = especie u16, nivel u8, forma u8, PID u32, ID u32, mote, entrenador, ataques.
"use strict";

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
let DIA = null, INDICE = [], hoy = "", diaVisto = 0;

const modo = () => document.querySelector("input[name=modo]:checked").value;
const nivel = () => (modo() === "normal" ? 60 : 80);
const fresco = (f) => fetch(f + "?t=" + Date.now(), { cache: "no-store" });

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
      est.textContent = "Esta ROM no es Pokémon Platino en español sin tocar (o está modificada). El parche solo funciona con esa versión. Más arriba tienes «¿Qué ROM necesito?».";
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
function idJugador() {
  let j = ALMACEN.getItem("reto-cintia-jugador");
  if (!j) { j = Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => x.toString(16).padStart(2, "0")).join(""); ALMACEN.setItem("reto-cintia-jugador", j); }
  return j;
}
// Nombre para el ranking (igual que el lanzador): 3-16 letras, números, espacios, _ - . ; sin «#».
function limpiarNombre(t) {
  t = (t || "").replace(/#/g, "").replace(/[^\p{L}\p{N}_ .\-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 16).trim();
  return t.length >= 3 ? t : "";
}
const nombreGuardado = () => ALMACEN.getItem("reto-cintia-nombre") || "";
// Al formulario va «Nombre#código» (12 letras; hasta el 16/12 eran 4 y se repetían, el lanzador aún manda 4): separa a dos con el mismo nombre.
function jugador() {
  const n = nombreGuardado();
  return n ? `${n}#${idJugador()}` : idJugador();
}
function registrar(evento, m, fecha = hoy) {
  const f = CONFIG.formulario;
  if (!f.url) return;
  const datos = new URLSearchParams();
  datos.set(f.fecha, fecha); datos.set(f.modo, m); datos.set(f.evento, evento); datos.set(f.jugador, jugador());
  fetch(f.url, { method: "POST", mode: "no-cors", body: datos }).catch(() => {});
}
function leerCSV(texto) {
  const filas = [];
  let fila = [], campo = "", comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ",") { fila.push(campo); campo = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      fila.push(campo); filas.push(fila); fila = []; campo = "";
    } else campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  return filas;
}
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
// El registro crece con cada combate. dias/ranking.json (resumen_ranking.py) lo lleva resumido hasta una fila, y a la hoja solo se le piden las de después.
// Si el resumen falta o no cuadra, se baja la hoja entera. Cada fila: { fecha, modo, evento, jugador, n } (n = cuántas veces).
let RESUMEN;
const COLUMNAS = "Marca temporal,fecha,modo,evento,jugador";
const aFilas = (csv) => csv.map(([, fecha, modo, evento, jugador]) => ({ fecha, modo, evento, jugador: jugador || "", n: 1 }));
function abrirResumen(r) {
  const filas = [], pon = (f, evento, n) => { if (n) filas.push({ ...f, evento, n }); };
  for (const g of r.grupos.split(" ")) {
    const [j, d, m, rap, mejor = 0, a = 0, b = 0, v = 0, c = 0, e = 0] = g.split(",").map(Number), x = rap ? "rapido-" : "";
    const f = { fecha: r.fechas[d], modo: r.modos[m], jugador: r.jugadores[j] };
    pon(f, x + "intento", a); pon(f, x + "derrota", b); if (mejor) pon(f, "rapido-mejor-" + (mejor - 1), 1);
    if (v) pon({ ...f, orden: v }, x + "victoria", 1); pon(f, x + "intento", c); pon(f, x + "derrota", e);
  }
  return filas.concat(r.repes.map(([fecha, modo, evento, jugador]) => ({ fecha, modo, evento, jugador, n: 1 })));
}
async function filasMarcador() {
  const pide = async (rango) => leerCSV(await (await fetch(CONFIG.marcador_csv + (rango ? "&range=" + rango : "") + "&t=" + Date.now())).text());
  if (RESUMEN === undefined) {
    try { const r = await (await fetch("dias/ranking.json")).json(); RESUMEN = { fila: r.fila, ultima: r.ultima.join(), filas: abrirResumen(r) }; } catch (e) { RESUMEN = null; }
  }
  if (RESUMEN) {
    const [primera, ...nuevas] = await pide(`A${RESUMEN.fila}:E1000000`);
    if (primera && primera.join() === RESUMEN.ultima) return RESUMEN.filas.concat(aFilas(nuevas));
    RESUMEN = null;                                    // han tocado la hoja: el resumen ya no vale
  }
  const [cab, ...todas] = await pide();
  return cab.join() === COLUMNAS ? aFilas(todas) : null;
}
async function verMarcador() {
  if (!CONFIG.marcador_csv) return;
  try {
    const todas = await filasMarcador();
    if (!todas) return;
    // El combate rápido (rapido.js) apunta «rapido-intento», «rapido-victoria»…: va a su ranking y no toca lo del Platino real
    const esRapido = (f) => (f.evento || "").startsWith("rapido-");
    const QUIEN = quienEsQuien(todas.map((f) => f.jugador)), quienDe = (f) => QUIEN.get(f.jugador) || "";
    const gan = new Set(), sinRapido = (e) => (e || "").replace(/^rapido-/, "").replace(/-\d$/, "");      // «rapido-derrota-4» = perdió tumbándole a 4
    const tumbados = (e) => { const x = /^rapido-\w+-([0-6])$/.exec(e || ""); return x ? Number(x[1]) : -1; };
    let derrotas = 0;
    for (const f of todas) {
      if (f.fecha !== hoy || f.modo !== "tope") continue;
      const e = sinRapido(f.evento);
      if (e === "derrota") derrotas += f.n;
      else if (e === "victoria") gan.add(quienDe(f));
    }
    ponerTanteo("ella", derrotas, derrotas === 1 ? "paliza hoy" : "palizas hoy"); ponerTanteo("tu", gan.size, gan.size === 1 ? "victoria hoy" : "victorias hoy");
    RANKING = todas.map((f) => ({ fecha: f.fecha, modo: f.modo, evento: sinRapido(f.evento), jugador: f.jugador, quien: quienDe(f), rapido: esRapido(f), tumbados: tumbados(f.evento), n: f.n }));
    verRanking();
    verMisNumeros(todas.filter((f) => quienDe(f) === idJugador()));
    RESULTADOS = new Map();
    const nombres = new Map();                         // quién -> su último nombre, aunque ganara antes de ponérselo
    for (const f of todas) { const n = partir(f.jugador)[0]; if (n) nombres.set(quienDe(f), n); }
    for (const f of todas) {
      if (f.modo !== "tope") continue;                  // en el muro solo cuenta el modo Renclot (Pau, 16/12)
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
const CABECERA = { victorias: "Victorias", mejor: "Tumbados", intentos: "Intentos", derrotas: "Derrotas", racha: "Racha" };
// Orden: victorias, luego a cuántos le has tumbado en tu mejor intento («Mejor»), luego menos intentos.
// «Hoy» es el día del reto (cambia con el equipo nuevo); si ganas, ahí cuentan los intentos hasta ganar.
function verRanking() {
  const rapido = rkRapido, deHoy = RK("rk-cuando") === "hoy", lloron = $("rk-lloron");
  lloron.hidden = !rapido;                             // el Llorón solo existe en el combate rápido
  if (!rapido && lloron.querySelector("input").checked) document.querySelector("input[name=rk-modo][value=tope]").checked = true;
  const m = RK("rk-modo"), tabla = new Map(), nombres = new Map(), yo = idJugador();
  for (const f of RANKING) {
    const n = partir(f.jugador)[0], quien = f.quien;
    if (!quien) continue;
    if (n) nombres.set(quien, n);
    if (f.rapido !== rapido || f.modo !== m || (deHoy && f.fecha !== hoy)) continue;
    if (!tabla.has(quien)) tabla.set(quien, { quien, gan: new Set(), intentos: 0, derrotas: 0, mejor: -1 });
    const r = tabla.get(quien);
    if (f.tumbados > r.mejor) r.mejor = f.tumbados;
    if (f.evento === "victoria") { r.gan.add(f.fecha); r.mejor = 6; }
    if (deHoy && r.gan.size) continue;
    if (f.evento === "intento") r.intentos += f.n;
    else if (f.evento === "derrota") r.derrotas += f.n;
  }
  const todos = [...tabla.values()].filter((r) => nombres.has(r.quien) && (r.gan.size || r.intentos))
    .sort((a, b) => b.gan.size - a.gan.size || b.mejor - a.mejor || a.intentos - b.intentos);
  const columnas = deHoy ? [rapido ? "mejor" : "victorias", "intentos"] : ["victorias", ...(rapido ? ["mejor"] : []), "intentos", "racha"];
  const celda = { victorias: (r) => `<b>${r.gan.size}</b>`, intentos: (r) => r.intentos, derrotas: (r) => r.derrotas,
    mejor: (r) => (deHoy && r.gan.size ? "<b>¡Ganó!</b>" : r.mejor < 0 ? "—" : `${deHoy ? "<b>" : ""}${r.mejor} de 6${deHoy ? "</b>" : ""}`),
    racha: (r) => { const n = mejorRacha([...r.gan]); return n ? n + (n === 1 ? " día" : " días") : "—"; } };
  const medalla = ["masterball", "ultraball", "superball"], mio = todos.findIndex((r) => r.quien === yo);
  $("ranking-cab").innerHTML = `<th><span class="oculto">Puesto</span></th><th>Jugador</th>${columnas.map((c) => `<th class="c-${c}">${CABECERA[c]}</th>`).join("")}`;
  $("ranking-filas").innerHTML = todos.map((r, n) => ({ r, n })).filter(({ n }) => n < (rkTodos ? 200 : 10) || n === mio).map(({ r, n }) =>
    `<tr${n === mio ? ' class="mi-fila"' : ""}><td>${n < 3 && r.gan.size ? `<img class="puesto" src="img/${medalla[n]}.png" alt="${n + 1}">` : n + 1}</td><td>${esc(nombres.get(r.quien))}</td>${columnas.map((c) => `<td class="c-${c}">${celda[c](r)}</td>`).join("")}</tr>`
  ).join("") || `<tr><td colspan="${columnas.length + 2}" class="nadie">${deHoy ? "Hoy no ha jugado nadie en este modo. Te toca." : "Aquí no ha jugado nadie todavía. Te toca."}</td></tr>`;
  $("ranking-nota").textContent = (rapido ? "«Tumbados» es a cuántos le has tumbado en tu mejor intento." : "Con el Platino de verdad y la victoria comprobada en el Salón de la Fama.") + (deHoy ? ` Se pone a cero a las ${horaTexto()}.` : " Cuenta una victoria por día.");
  $("ranking-cuantos").textContent = todos.length ? `${miles(todos.length)} ${todos.length === 1 ? "ha" : "han"} plantado cara${deHoy ? " hoy" : ""} en modo ${{ tope: "Renclot", aleatorio: "Aleatorio", normal: "Normal", lloron: "Llorón" }[m]}.${mio >= 0 ? ` Tú vas en el puesto ${miles(mio + 1)}.` : ""}` : "";
  $("ranking-mas").hidden = todos.length <= 10; $("ranking-mas").textContent = rkTodos ? "Ver solo los 10 primeros" : todos.length > 200 ? "Ver los 200 primeros" : `Ver los ${todos.length}`;
  $("rk-que").textContent = rapido ? "Ver el ranking de quienes juegan con el Platino de verdad" : "Volver al ranking del combate rápido";
  $("ranking").hidden = false;
}
document.querySelectorAll("input[name=rk-modo], input[name=rk-cuando]").forEach((x) => (x.onchange = () => { rkTodos = false; verRanking(); }));
$("rk-que").onclick = () => { rkRapido = !rkRapido; rkTodos = false; verRanking(); $("ranking").scrollIntoView({ block: "start" }); };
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

async function arrancar() {
  try {
    const nuevo = await (await fresco("hoy.json")).json();
    INDICE = await fresco("dias/indice.json").then((r) => r.json()).catch(() => INDICE);      // sin el índice se puede jugar igual
    DIA = nuevo; hoy = DIA.fecha; diaVisto = Date.now();
  } catch (e) {
    if (DIA) return;                                   // ya había un día cargado: se sigue con ese
    $("dia-num").textContent = "SIN RETO";
    $("dia-fecha").textContent = "No se ha podido cargar el reto de hoy. Prueba en un rato.";
    $("bajar").disabled = true;
    return;
  }
  $("bajar").disabled = false;
  $("dia-num").textContent = `DÍA ${DIA.dia}`;
  $("dia-fecha").textContent = horaCambio() ? `A las ${horaTexto()} de España, con mi vídeo.` : "A las 00:00 de España, el mismo para todos.";
  verMarcador();
  verDias();
  verVideos();
  tarjetaDesdeEnlace();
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
const cuandoHayEquipo = () => (tocaNuevo() ? "El equipo nuevo está al caer." : !horaCambio() ? "Equipo nuevo esta noche a las 00:00 de España."
  : `Equipo nuevo ${DIA.fecha < horaMadrid().fecha ? "hoy" : "mañana"} a las ${horaTexto()} de España, con mi vídeo.`);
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

// Últimos vídeos del canal de YouTube (videos.json lo escribe web_sync.py cada día)
async function verVideos() {
  try {
    const v = await (await fetch("videos.json?" + Date.now())).json();
    const limpio = (t) => esc(t.replace(/#\S+/g, "").trim());
    const tarjeta = (x, corto) => `<a class="video" href="https://www.youtube.com/${corto ? "shorts/" : "watch?v="}${x.id}" target="_blank" rel="noopener">
      <img src="https://i.ytimg.com/vi/${x.id}/maxresdefault.jpg" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${x.id}/hqdefault.jpg'" alt="" loading="lazy"><span>${limpio(x.titulo)}</span></a>`;
    $("videos-largos").innerHTML = (v.videos || []).slice(0, 2).map((x) => tarjeta(x, false)).join("");
    $("videos-shorts").innerHTML = (v.shorts || []).slice(0, 4).map((x) => tarjeta(x, true)).join("");
    if ((v.shorts || []).length) $("videos").hidden = false;
    // mi short de hoy («… Día N») en la portada, al lado del reto
    const diaRe = new RegExp(`D[ií]a\\s*${DIA.dia}(?!\\d)`, "i");
    const corto = [...(v.shorts || []), ...(v.videos || [])].find((x) => diaRe.test(x.titulo) && /cintia/i.test(x.titulo));
    if (corto) {
      const esShort = (v.shorts || []).includes(corto);
      $("mi-short").href = `https://www.youtube.com/${esShort ? "shorts/" : "watch?v="}${corto.id}`;
      $("mi-short-img").src = `https://i.ytimg.com/vi/${corto.id}/maxresdefault.jpg`;
      $("mi-short-titulo").textContent = `El Día ${DIA.dia}, en YouTube`;
      $("yt-comenta").href = $("mi-short").href;
      $("mi-short-img").onerror = () => { $("mi-short-img").onerror = null; $("mi-short-img").src = `https://i.ytimg.com/vi/${corto.id}/hqdefault.jpg`; };
      $("mi-short").hidden = false;
    }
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
function rachaActual(fechas) {
  const n = new Set(fechas.map(numDia).filter((x) => x));
  let d = n.has(DIA.dia) ? DIA.dia : DIA.dia - 1, c = 0;   // si hoy aún no ha jugado, la racha de ayer sigue viva
  while (n.has(d)) { c++; d--; }
  return c;
}
function verMisNumeros(mias) {
  if (!mias.length) return;
  const jugados = mias.map((f) => f.fecha);
  const ganados = mias.filter((f) => /^(rapido-)?victoria$/.test(f.evento) && f.modo !== "reto").map((f) => f.fecha);
  const racha = rachaActual(jugados), mejor = mejorRacha(ganados);
  const gane = (e) => new Set(mias.filter((f) => f.evento === e && f.modo !== "reto").map((f) => f.fecha + "|" + f.modo)).size, rapidas = gane("rapido-victoria"), victorias = gane("victoria") + rapidas;
  const dias = (n) => `${n} ${n === 1 ? "día" : "días"}`;
  const frase = racha >= 7 ? "Esto ya es una adicción. Qué barbaridad." : racha >= 3 ? "Mucha calma, que vas lanzado." :
    racha ? "No la sueltes." : "Hoy toca volver, que se te enfría la racha.";
  $("mis-numeros").innerHTML = `<b>Tus números</b><span>Racha: <b>${dias(racha)}</b>${racha === 1 ? "" : " seguidos"} jugando</span>
    <span>Mejor racha ganando: <b>${dias(mejor)}</b></span><span>Victorias: <b>${victorias}</b>${rapidas ? (rapidas === victorias ? " en combate rápido" : ` (${rapidas} en combate rápido)`) : ""}</span><em>${frase}</em>`;
  $("mis-numeros").hidden = false;
}

// Muro de la fama: cada día (hoy incluido, con el equipo tapado), su equipo y quién la ganó en modo Renclot.
// «resultados» = fecha -> { intentos, ganadores: Map(quién -> {nombre, rapido}) }, solo del modo Renclot, de la hoja (verMarcador).
let RESULTADOS = new Map(), diasTodos = false;
$("dias-mas").onclick = () => { diasTodos = true; verDias(); };
function verDias() {
  const dias = INDICE.filter((d) => d.dia <= DIA.dia).sort((a, b) => b.dia - a.dia).slice(0, 14);
  if (!dias.length) return;
  const chiste = dias.find((d) => d.dia !== DIA.dia && !(RESULTADOS.get(d.fecha) || { ganadores: new Map() }).ganadores.size);
  $("dias-mas").hidden = diasTodos || dias.length <= 4;
  $("dias-lista").innerHTML = (diasTodos ? dias : dias.slice(0, 4)).map((d) => {
    const esHoy = d.dia === DIA.dia, r = RESULTADOS.get(d.fecha);
    const equipo = esHoy ? Array(6).fill('<img src="img/platino/ball.png" alt="" width="26" height="26" class="tapado">').join("")
      : d.especies.map((e) => `<img src="${sprite(e)}" alt="" width="80" height="80" loading="lazy">`).join("");
    const gan = r ? [...r.ganadores.values()] : [];
    const chips = gan.slice(0, 15).map((g) => `<span class="ch tope">${esc(g.nombre)}</span>`).join("") +
      (gan.length > 15 ? `<span class="ch mas">y ${gan.length - 15} más</span>` : "");
    const datos = r ? `${miles(r.intentos)} ${r.intentos === 1 ? "intento" : "intentos"}` : "";
    const vacio = esHoy ? "Nadie todavía. A ver si cae hoy." : d === chiste ? "Nadie. Normal, con ese equipo." : "Nadie";
    return `<div class="dia-pasado${esHoy ? " hoy" : ""}"><b>Día ${d.dia}${esHoy ? "<small>hoy</small>" : ""}</b>
      <div class="dia-equipo">${equipo}</div>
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
    est.textContent = "¡VICTORIA COMPROBADA EN MODO ALEATORIO! Le has ganado a Cintia a tope con un equipo al azar. Cuéntamelo en los comentarios.";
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
const NOMBRE_MODO = { tope: "Modo Renclot", aleatorio: "Modo Aleatorio", normal: "Modo Normal" };
const WEB = "https://renclot.github.io/reto-cintia/";
const textoReto = ({ gano, tumbados, intentos, dia, aleatorio, lloron, mismo }) => `Reto Cintia, día ${dia}${lloron ? ", modo Llorón" : ""}: ${gano ? (intentos === 1 ? "le he ganado a la primera" : intentos > 1 ? `le he ganado en ${intentos} intentos` : "le he ganado") :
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

async function tarjeta({ gano, modo: m, dia, intentos, equipo, nombre, tumbados = 0 }) {
  const c = $("tarjeta"), g = c.getContext("2d"), W = c.width, H = c.height;
  await document.fonts.load('40px "Platino"', "RENCLOT");
  await document.fonts.load('800 40px "Archivo"', "¿Le ganas?").catch(() => {});
  const [foto, banda, cintia, vs, ...sprites] = await Promise.all([`img/renclot_${gano ? "gana" : "pierde"}.webp`, "img/vs/banda_cintia.png", "img/vs/cintia.png", "img/vs/vs.png", ...equipo.map((p) => sprite(p.especie))].map(cargarImg));
  const escribe = (t, x, y, tam, color, sombra) => { g.font = `400 ${tam}px "Platino", monospace`; if (sombra) { g.fillStyle = sombra; g.fillText(t, x + tam / 16, y + tam / 16); } g.fillStyle = color; g.fillText(t, x, y); };
  const lee = (t, x, y, tam, color, ancho, peso = 800) => { if ("fontStretch" in g) g.fontStretch = peso > 700 ? "condensed" : "normal"; do g.font = `${peso} ${tam}px "Archivo", "Segoe UI", sans-serif`; while (ancho && g.measureText(t).width > ancho && --tam > 20); g.fillStyle = color; g.fillText(t, x, y); };
  g.fillStyle = "#211629"; g.fillRect(0, 0, W, H);
  // arriba, Cintia con la banda del juego; debajo, la cara de Renclot: la presentación del combate
  g.imageSmoothingEnabled = false;
  if (banda) g.drawImage(banda, 0, 0, 256, 64, 0, 0, 1280, 320);
  if (cintia) g.drawImage(cintia, 0, 0, 78, 62, W - 420, 10, 390, 310);
  escribe("CINTIA", 44, 130, 112, "#ffffff", "#211629");
  g.imageSmoothingEnabled = true;
  if (foto) { const h = foto.width * 520 / W; g.drawImage(foto, 0, (foto.height - h) * 0.3, foto.width, h, 0, 320, W, 520); }
  g.imageSmoothingEnabled = false;
  if (vs) g.drawImage(vs, 40, 320 - 100, 58 * 5, 34 * 5);
  // el resultado
  escribe(`DÍA ${dia}`, 44, 930, 80, "#ffe05a"); g.textAlign = "right"; lee(nombre || "", W - 44, 924, 46, "#ffffff", 560); g.textAlign = "left";
  lee(gano ? "Le he ganado a Cintia" : tumbados ? `Le he tumbado a ${tumbados} de 6` : "Cintia me ha barrido", 42, 1016, 78, "#ffffff", W - 84);
  const veces = !intentos ? "" : gano ? (intentos === 1 ? ", a la primera" : `, en ${intentos} intentos`) : `, intento ${intentos}`;
  lee(`${NOMBRE_MODO[m] || "Modo Llorón"}${veces}`, 44, 1074, 38, "#cfc3d6", W - 88, 700);
  // el equipo y dónde se juega
  equipo.forEach((p, k) => { if (sprites[k]) g.drawImage(sprites[k], 40 + k * 168, 1080, 160, 160); });
  lee("¿Le ganas tú?", 44, H - 70, 40, "#ffe05a"); lee("renclot.github.io/reto-cintia", 44, H - 28, 32, "#ffffff", 0, 700);
  g.textAlign = "right"; escribe("RENCLOT", W - 40, H - 68, 64, "#ffffff"); lee("YouTube @renclotlol1001", W - 42, H - 28, 32, "#cfc3d6", 0, 700); g.textAlign = "left";
  // mostrar
  $("compartir-titulo").textContent = gano ? "Le has ganado. Presume un poco" : "Te ha barrido. Compártelo igual";
  $("compartir").hidden = false;
  $("compartir").scrollIntoView({ behavior: "smooth", block: "start" });
  const nombreFichero = `reto-cintia-dia-${dia}.png`;
  $("tarjeta-bajar").onclick = () => c.toBlob((b) => guardarBlob(b, nombreFichero));
  c.toBlob((b) => {
    const f = new File([b], nombreFichero, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      $("tarjeta-compartir").hidden = false;
      $("tarjeta-compartir").onclick = () => navigator.share({ files: [f], text: textoReto({ gano, tumbados, intentos, dia, aleatorio: /aleatorio|lloron/.test(m), lloron: /lloron/.test(m) }) + " " + WEB }).catch(() => {});
    }
  });
}
function guardarBlob(b, nombre) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ---------- contador de visitas (GoatCounter, sin cookies ni datos personales) ----------
// Cuenta las visitas y, como «eventos», lo que se pulsa: descargas, tarjetas, short del día y redes.
if (CONFIG.contador) {
  const sc = document.createElement("script");
  sc.async = true; sc.src = "https://gc.zgo.at/count.js"; sc.dataset.goatcounter = CONFIG.contador;
  document.head.appendChild(sc);
}
function contar(evento) {
  try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: evento, title: evento, event: true }); } catch (e) {}
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a, button");
  if (!a) return;
  const h = a.getAttribute("href") || "";
  if (h.endsWith("RetoCintia.zip")) contar("descargar-lanzador");
  else if (a.id === "bajar") contar("descargar-partida-" + modo());
  else if (a.id === "tarjeta-bajar") contar("tarjeta-descargar");
  else if (a.id === "tarjeta-compartir") contar("tarjeta-compartir");
  else if (a.id === "mi-short") contar("short-del-dia");
  else if (a.dataset.yt) contar("youtube-" + a.dataset.yt);      // desde dónde van al canal
  else if (a.classList.contains("video")) contar("video-youtube");
  else for (const red of ["tiktok", "instagram", "twitch"]) if (a.classList.contains(red)) { contar("red-" + red); break; }
}, true);
