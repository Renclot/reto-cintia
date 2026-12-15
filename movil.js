// Reto Cintia · jugar en el navegador (móvil, Mac o PC), 15/12.
// El jugador elige SU ROM una vez: se comprueba, se guarda en su navegador (IndexedDB) y no sale de ahí.
// Al darle a Jugar se parchea en memoria, se prepara la partida del día y se abre emu.html a pantalla completa.
// La victoria se comprueba sola: emu.js manda la partida cuando el juego guarda. Usa las funciones de app.js.
"use strict";

// false = solo se ve con ?movil en la dirección (para probarlo). true = abierto a todos.
const MOVIL_ABIERTO = false;
const CRC_ORIGINAL = 0x3D3B16DE, TAM_ROM = 134217728;
const M = { rom: null, partida: null, ganado: false };

const mmodo = () => document.querySelector("input[name=mmodo]:checked").value;
const mestado = (t, c = "") => { $("m-estado").className = "estado " + c; $("m-estado").textContent = t; };

// ---------- guardar la ROM en el navegador del jugador ----------
function base() {
  return new Promise((ok, mal) => {
    const r = indexedDB.open("reto-cintia", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("rom");
    r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
  });
}
async function enBase(modoTx, f) {
  const db = await base();
  try {
    return await new Promise((ok, mal) => {
      const tx = db.transaction("rom", modoTx), q = f(tx.objectStore("rom"));
      tx.oncomplete = () => ok(q.result); tx.onerror = tx.onabort = () => mal(tx.error);
    });
  } finally { db.close(); }
}

// ---------- comprobar la ROM que elige ----------
// Si viene en un .zip, saca el .nds de dentro
async function sacarDeZip(f) {
  const cola = new Uint8Array(await f.slice(Math.max(0, f.size - 66000)).arrayBuffer());
  let p = cola.length - 22;
  while (p >= 0 && u32(cola, p) !== 0x06054B50) p--;
  if (p < 0) throw new Error("No he podido abrir ese .zip. Descomprímelo y elige el archivo .nds.");
  const dir = new Uint8Array(await f.slice(u32(cola, p + 16), u32(cola, p + 16) + u32(cola, p + 12)).arrayBuffer());
  for (let o = 0; o + 46 <= dir.length && u32(dir, o) === 0x02014B50;) {
    const metodo = dir[o + 10] | (dir[o + 11] << 8), tam = u32(dir, o + 20), n = dir[o + 28] | (dir[o + 29] << 8);
    const extra = dir[o + 30] | (dir[o + 31] << 8), com = dir[o + 32] | (dir[o + 33] << 8), local = u32(dir, o + 42);
    if (/\.nds$/i.test(new TextDecoder().decode(dir.subarray(o + 46, o + 46 + n)))) {
      const cab = new Uint8Array(await f.slice(local, local + 30).arrayBuffer());
      const ini = local + 30 + (cab[26] | (cab[27] << 8)) + (cab[28] | (cab[29] << 8));
      const datos = f.slice(ini, ini + tam);
      if (metodo === 0) return datos;
      if (metodo !== 8 || !window.DecompressionStream) throw new Error("Descomprime el .zip y elige el archivo .nds.");
      return await new Response(datos.stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob();
    }
    o += 46 + n + extra + com;
  }
  throw new Error("En ese .zip no hay ningún archivo .nds.");
}
async function crcDe(f, avance) {                     // a trozos, para no llenar la memoria del móvil
  const T = 4 << 20;
  let c = 0xFFFFFFFF;
  for (let i = 0; i < f.size; i += T) {
    const d = new Uint8Array(await f.slice(i, i + T).arrayBuffer());
    for (let k = 0; k < d.length; k++) c = TABLA[(c ^ d[k]) & 0xFF] ^ (c >>> 8);
    avance(Math.min(100, Math.round((i + T) / f.size * 100)));
  }
  return (c ^ 0xFFFFFFFF) >>> 0;
}
async function elegirRom(f) {
  $("m-jugar").disabled = true;
  try {
    mestado("Abriendo el archivo…");
    const firma = new Uint8Array(await f.slice(0, 4).arrayBuffer());
    if (firma.length === 4 && u32(firma, 0) === 0x04034B50) f = await sacarDeZip(f);
    const noEs = "Esa no es Pokémon Platino en español sin tocar. Mira «¿Qué ROM necesito?» un poco más abajo.";
    if (f.size !== TAM_ROM) throw new Error(noEs);
    if (await crcDe(f, (p) => mestado(`Comprobando tu ROM… ${p} %`)) !== CRC_ORIGINAL) throw new Error(noEs);
    M.rom = f;
    let guardada = true;
    try {
      await enBase("readwrite", (s) => s.put(new Blob([f]), "platino"));
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    } catch (e) { guardada = false; }                 // navegación privada o sin sitio: vale para esta vez
    romLista();
    mestado(guardada ? "ROM lista. No te la vuelvo a pedir en este móvil." : "ROM lista, pero tu navegador no me deja guardarla: la próxima vez te la pediré otra vez.", "ok");
    contar("movil-rom-ok");
  } catch (e) { mestado(e.message, "mal"); contar("movil-rom-mal"); }
  $("m-jugar").disabled = !M.rom;
}
function romLista() {
  $("m-rom-txt").textContent = "ROM lista · cambiar";
  $("m-rom").parentElement.classList.add("hecha");
  $("m-jugar").disabled = false;
}

// ---------- parche sin duplicar los 128 MB en memoria ----------
// El parche de Cintia solo copia tal cual (0) o escribe bytes nuevos (1). Si algún día lleva otra cosa, va por aplicarBPS.
function parcheEnSitio(rom, p) {
  let o = 4, out = 0;
  const num = () => { let n = 0, s = 1; for (;;) { const x = p[o++]; n += (x & 0x7F) * s; if (x & 0x80) return n; s *= 128; n += s; } };
  const fin = p.length - 12, src = num(), dst = num(), meta = num();
  o += meta;
  const cambios = [];
  while (o < fin) {
    const x = num(), len = Math.floor(x / 4) + 1, cmd = x % 4;
    if (cmd > 1) return null;
    if (cmd === 1) { cambios.push([out, p.subarray(o, o + len)]); o += len; }
    out += len;
  }
  if (src !== rom.length || dst !== rom.length || out !== dst || u32(p, fin) !== CRC_ORIGINAL) return null;
  cambios.forEach(([a, b]) => rom.set(b, a));
  return rom;
}

// ---------- jugar ----------
async function jugarMovil() {
  if (!nombreGuardado()) {
    const n = limpiarNombre($("m-nombre").value);
    if (!n) { mestado("Pon primero tu nombre: de 3 a 16 letras o números.", "mal"); $("m-nombre").focus(); return; }
    localStorage.setItem("reto-cintia-nombre", n); $("nombre").value = n;
  }
  const m = mmodo();
  $("m-jugar").disabled = true;
  mestado("Preparando la partida…");
  try {
    const r = await fresco(m === "normal" ? "hoy_normal.sav" : "hoy_tope.sav");
    if (!r.ok) throw new Error("no está la partida de hoy, prueba en un rato");
    let sav = new Uint8Array(await r.arrayBuffer()), equipo = DIA.equipo, ficha = INDICE.find((d) => d.dia === DIA.dia);
    if (m === "aleatorio") {
      const pokes = await cargarPokes(), eq = equipoAleatorio(pokes);
      sav = partidaAleatoria(sav, pokes, eq);
      equipo = fichaAleatoria(pokes, eq);
      ficha = { dia: DIA.dia, fecha: hoy, especies: eq.ids.map((i) => i + 1), pids: eq.ids.map((i, k) => u32(b64(pokes[i]["80"][eq.variantes[k]][0]), 0)) };
      localStorage.setItem("reto-cintia-ultimo-aleatorio", JSON.stringify(equipo));
    }
    let rom;
    try { rom = new Uint8Array(await M.rom.arrayBuffer()); }
    catch (e) { throw new Error("tu móvil se ha quedado sin memoria. Cierra otras pestañas y aplicaciones y prueba otra vez"); }
    if (m !== "normal") {
      const p = new Uint8Array(await (await fresco("cintia_tope.bps")).arrayBuffer());
      rom = parcheEnSitio(rom, p) || aplicarBPS(rom, p).rom;
      if (!rom) throw new Error("no se ha podido preparar a Cintia");
    }
    M.partida = { modo: m, equipo, ficha, contada: false };
    M.ganado = false;
    abrirJuego(rom, sav);
    mestado("");
  } catch (e) { mestado("No se ha podido empezar: " + e.message + ".", "mal"); contar("movil-error"); }
  $("m-jugar").disabled = false;
}

function abrirJuego(rom, sav) {
  const caja = $("m-juego"), f = document.createElement("iframe");
  f.title = "El combate contra Cintia"; f.allow = "autoplay; screen-wake-lock; gamepad";
  caja.prepend(f);
  M.marco = f; M.envio = [rom.buffer, sav.buffer];
  f.src = "emu.html";
  caja.hidden = false; $("m-dialogo").hidden = true;
  document.documentElement.classList.add("jugando");
  history.pushState({ jugando: true }, "");
}
function cerrarJuego() {
  if (!M.marco) return;
  M.marco.remove(); M.marco = null; M.envio = null;
  $("m-juego").hidden = true;
  document.documentElement.classList.remove("jugando");
  if (history.state && history.state.jugando) history.back();
}
function dialogo(titulo, texto, botones) {
  $("m-d-titulo").textContent = titulo; $("m-d-texto").textContent = texto;
  $("m-d-botones").replaceChildren(...botones.map(([t, clase, f]) => {
    const b = document.createElement("button");
    b.className = "boton " + clase; b.textContent = t;
    b.onclick = () => { $("m-dialogo").hidden = true; f(); };
    return b;
  }));
  $("m-dialogo").hidden = false;
}
function preguntarSalida() {
  if (M.ganado || !M.partida.contada) { const g = M.ganado; cerrarJuego(); if (g) ensenar(true); return; }
  dialogo("¿Cómo ha ido?", "Si sales, este combate se pierde. Puedes repetir todas las veces que quieras.", [
    ["Seguir jugando", "oro", () => {}],
    ["Me ha barrido", "linea", () => { registrar("derrota", M.partida.modo); cerrarJuego(); ensenar(false); verMarcador(); }],
    ["Salir sin terminar", "linea", cerrarJuego],
  ]);
}
function ensenar(gano) {
  const { modo: m, equipo } = M.partida;
  tarjeta({ gano, modo: m, dia: DIA.dia, intentos: intentosHoy(m), equipo, nombre: nombreGuardado() });
}

addEventListener("message", (e) => {
  if (e.origin !== location.origin || !M.marco || e.source !== M.marco.contentWindow || !e.data || !e.data.reto) return;
  const d = e.data;
  if (d.preparado && M.envio) {
    const [rom, sav] = M.envio; M.envio = null;
    M.marco.contentWindow.postMessage({ rom, sav }, location.origin, [rom, sav]);
  } else if (d.listo && !M.partida.contada) {         // el intento cuenta cuando el combate está listo de verdad
    M.partida.contada = true;
    const m = M.partida.modo, ci = `reto-cintia-intentos-${hoy}-${m}`;
    registrar("intento", m); contar("movil-partida-" + m);
    localStorage.setItem(ci, String(Number(localStorage.getItem(ci) || 0) + 1));
  } else if (d.sav && !M.ganado) {
    if (!buscarEnSalon(new Uint8Array(d.sav), [M.partida.ficha])) return;
    M.ganado = true;
    const m = M.partida.modo, clave = `reto-cintia-gano-${hoy}-${m}`;
    if (localStorage.getItem(clave) !== "1") { registrar("victoria", m); localStorage.setItem(clave, "1"); }
    contar("movil-victoria");
    dialogo("¡VICTORIA COMPROBADA!", "Le has ganado a Cintia. Estoy flipando. Ya estás en el ranking.", [
      ["Ver mi tarjeta", "oro", () => { cerrarJuego(); ensenar(true); verMarcador(); }],
      ["Ver los créditos", "linea", () => {}],
    ]);
  } else if (d.salir) preguntarSalida();
  else if (d.error) contar("movil-error");
});
addEventListener("popstate", () => {                  // botón «atrás» del móvil: pregunta antes de tirar el combate
  if (!M.marco) return;
  history.pushState({ jugando: true }, "");
  preguntarSalida();
});

// ---------- arranque ----------
(async () => {
  if (!MOVIL_ABIERTO && !new URLSearchParams(location.search).has("movil")) return;
  $("jugar").hidden = false;
  document.querySelectorAll(".solo-movil").forEach((x) => (x.hidden = false));
  if (/Instagram|FBAN|FBAV|TikTok|musical_ly|Bytedance|BytedanceWebview/i.test(navigator.userAgent)) $("m-app").hidden = false;
  if (nombreGuardado()) $("m-nombre-caja").hidden = true;
  $("m-rom").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) elegirRom(f); };
  $("m-jugar").onclick = jugarMovil;
  try { M.rom = await enBase("readonly", (s) => s.get("platino")); } catch (e) { M.rom = null; }
  if (M.rom) romLista();
})();
