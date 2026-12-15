// Reto Cintia · jugar en el navegador (15/12). Esta página va dentro de un iframe que abre movil.js.
// Emulador: EmulatorJS + DeSmuME 2015 (GPL, cdn.emulatorjs.org). melonDS no vale: en el menú de Platino da «error de conexión».
// Recibe de movil.js la ROM del jugador (ya parcheada, sale de su móvil y no va a ningún sitio) y la partida del día.
// Le devuelve la partida cada vez que el juego guarda: así se comprueba la victoria sin que nadie suba nada.
"use strict";
const $ = (id) => document.getElementById(id);
const TAM_SAV = 524288;
const DIR = "/data/saves/DeSmuME 2015", FICHERO = DIR + "/Cintia.dsv";
const BOTON = { b: 0, start: 3, a: 8 };
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const avisar = (o, t) => parent.postMessage(Object.assign({ reto: true }, o), location.origin, t || []);
let gm = null, listo = false, rapido = false;

// DeSmuME guarda la partida con una cola de 122 bytes detrás de los 512 KB
function aDSV(sav) {
  const o = new Uint8Array(TAM_SAV + 122), t = new TextEncoder(), v = new DataView(o.buffer);
  o.set(sav.subarray(0, TAM_SAV));
  o.set(t.encode("|<--Snip above here to create a raw sav by excluding this DeSmuME savedata footer:"), TAM_SAV);
  [TAM_SAV, TAM_SAV, 6, 3, TAM_SAV, 0].forEach((x, i) => v.setUint32(TAM_SAV + 82 + i * 4, x, true));
  o.set(t.encode("|-DESMUME SAVE-|"), TAM_SAV + 106);
  return o;
}

function fallo(txt) {
  $("tapa").hidden = false; $("tapa").className = "listo"; $("empezar").hidden = true;
  $("t1").textContent = "No ha arrancado"; $("t2").textContent = txt;
  avisar({ error: txt });
}

addEventListener("message", (e) => {
  if (e.origin !== location.origin || !e.data || !e.data.rom) return;
  encender(new Uint8Array(e.data.rom), new Uint8Array(e.data.sav));
}, { once: false });

function encender(rom, sav) {
  if (window.EJS_player) return;
  window.EJS_player = "#juego";
  window.EJS_core = "desmume2015";
  window.EJS_gameUrl = new File([rom], "Cintia.nds");
  window.EJS_gameName = "Cintia";
  window.EJS_pathtodata = "https://cdn.emulatorjs.org/4.2.3/data/";
  window.EJS_language = "es-ES";
  window.EJS_startOnLoaded = true;
  window.EJS_volume = 0;                        // en silencio hasta que el combate está listo
  window.EJS_disableDatabases = true;           // nada de copias de la ROM en el emulador
  window.EJS_disableLocalStorage = true;
  window.EJS_backgroundColor = "#000";
  window.EJS_defaultOptions = { desmume_pointer_type: "touch", "virtual-gamepad": "disabled" };
  window.EJS_ready = () => EJS_emulator.on("saveDatabaseLoaded", (fs) => {
    try { fs.mkdir(DIR); } catch (e) { /* ya estaba */ }
    fs.writeFile(FICHERO, aDSV(sav));
  });
  window.EJS_onGameStart = () => { gm = EJS_emulator.gameManager; saltarMenus().catch((e) => fallo(e.message)); };
  const s = document.createElement("script");
  s.src = EJS_pathtodata + "loader.js";
  s.onerror = () => fallo("No se ha podido cargar el emulador. Mira tu conexión y prueba otra vez.");
  document.body.append(s);
}

const cuadro = () => gm.getFrameNum();
async function hastaCuadro(n) {
  let ant = -1, quieto = 0;
  while (cuadro() < n) {
    await espera(15);
    const c = cuadro();
    if (c === ant && !document.hidden) { if ((quieto += 15) > 20000) throw new Error("El juego se ha parado. Cierra otras aplicaciones y prueba otra vez."); }
    else { ant = c; quieto = 0; }
  }
}
async function pulsar(b, dur = 6, despues = 24) {
  gm.simulateInput(0, BOTON[b], 1); await hastaCuadro(cuadro() + dur);
  gm.simulateInput(0, BOTON[b], 0); await hastaCuadro(cuadro() + despues);
}
function velocidad(ratio) {
  gm.setFastForwardRatio(ratio); gm.toggleFastForward(ratio === 1 ? 0 : 1);
}

async function saltarMenus() {
  velocidad(0);                                 // a tope mientras no se ve
  $("t2").textContent = "Pasando los menús por ti.";
  await SALTO();
  velocidad(1);
  listo = true;
  $("tapa").className = "listo";
  $("t1").textContent = "Cintia te espera";
  $("t2").textContent = "Todo se juega tocando la pantalla de abajo. A sirve para pasar los textos.";
  $("empezar").hidden = false;
  gm.toggleMainLoop(0);                         // en pausa hasta que le dé
  avisar({ listo: true });
}
// Medido el 15/12: el menú sale en el fotograma ~810 y Cintia habla unos 260 después de «Continuar».
// START salta la intro y cierra el diario; en el menú y en los diálogos no hace nada, así que sobra margen sin riesgo.
async function SALTO() {
  await hastaCuadro(200);
  while (cuadro() < 1150) await pulsar("start");
  await pulsar("a");
  const fin = cuadro() + 450;
  while (cuadro() < fin) await pulsar("start");
}

$("empezar").onclick = () => {
  const al = EJS_emulator.Module.AL && EJS_emulator.Module.AL.currentCtx;
  if (al && al.audioCtx) al.audioCtx.resume();
  EJS_emulator.setVolume(0.6);
  gm.toggleMainLoop(1);
  $("tapa").hidden = true;
  vigilar();
};

// El juego ocupa 2:3 pegado arriba: si debajo sobran 64 px o más, ahí van las redes
function ponerRedes() {
  const p = $("pantalla"), libre = p.clientHeight - p.clientWidth * 1.5;
  $("redes").hidden = libre < 64; $("redes").style.height = Math.max(0, libre) + "px";
}
addEventListener("resize", ponerRedes); ponerRedes();

// Cada 2 s mira si el juego ha guardado. En cuanto cambia (al ganar, en el Salón de la Fama), manda la partida.
let ultima = null;
function leerPartida() {
  try { return gm.FS.readFile(FICHERO).slice(0, TAM_SAV); } catch (e) { return null; }
}
function vigilar() {
  ultima = leerPartida();
  setInterval(() => {
    const s = leerPartida();
    if (!s || s.length < TAM_SAV) return;
    if (ultima && s.every((x, i) => x === ultima[i])) return;
    ultima = s;
    avisar({ sav: s.slice().buffer });
  }, 2000);
}

// Pantalla táctil: una capa encima del juego recoge dedo o ratón y se lo pasa al emulador como un toque.
// Cada toque dura 90 ms como poco: si es más corto, el emulador no llega a verlo.
const capa = $("capa");
let dedo = null, desde = 0, soltando = 0;
function toque(tipo, x, y) {
  // RetroArch multiplica por la densidad de la pantalla, pero el lienzo no siempre va a esa escala: se compensa aquí
  // (sin esto, en los móviles con pantalla x2 o x3 el toque cae fuera)
  const c = EJS_emulator.canvas, r = c.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  x = r.left + (x - r.left) * c.width / r.width / dpr; y = r.top + (y - r.top) * c.height / r.height / dpr;
  const t = { identifier: 0, clientX: x, clientY: y, pageX: x, pageY: y, screenX: x, screenY: y };
  const ev = new Event(tipo, { bubbles: false, cancelable: true });
  ev.touches = ev.targetTouches = tipo === "touchend" ? [] : [t]; ev.changedTouches = [t];
  EJS_emulator.canvas.dispatchEvent(ev);
}
capa.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  if (!listo || dedo !== null) return;
  if (soltando) { clearTimeout(soltando); soltando = 0; toque("touchend", e.clientX, e.clientY); }
  dedo = e.pointerId; desde = performance.now();
  try { capa.setPointerCapture(e.pointerId); } catch (x) { /* da igual */ }
  toque("touchstart", e.clientX, e.clientY);
});
capa.addEventListener("pointermove", (e) => { if (e.pointerId === dedo) toque("touchmove", e.clientX, e.clientY); });
for (const ev of ["pointerup", "pointercancel"]) capa.addEventListener(ev, (e) => {
  if (e.pointerId !== dedo) return;
  dedo = null;
  soltando = setTimeout(() => { soltando = 0; toque("touchend", e.clientX, e.clientY); }, Math.max(0, 90 - (performance.now() - desde)));
});

for (const b of ["a", "b"]) {
  const el = $(b), poner = (v) => (ev) => { ev.preventDefault(); if (listo) { gm.simulateInput(0, BOTON[b], v); el.classList.toggle("on", !!v); } };
  el.addEventListener("pointerdown", poner(1));
  for (const ev of ["pointerup", "pointercancel", "pointerleave"]) el.addEventListener(ev, poner(0));
}
$("rapido").onclick = () => {
  if (!listo) return;
  rapido = !rapido; velocidad(rapido ? 2 : 1);
  $("rapido").classList.toggle("on", rapido); $("rapido").setAttribute("aria-pressed", rapido);
};
$("salir").onclick = () => avisar({ salir: true });
addEventListener("error", (e) => { if (!listo) console.warn(e.message); });
avisar({ preparado: true });
