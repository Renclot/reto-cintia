// Reto Cintia · Renclot. La web juega exactamente lo que tiene Renclot en su ROM: web_sync.py publica cada día
// su partida (hoy_tope.sav, y hoy_normal.sav con el mismo equipo a Nv 60), hoy.json y el parche de Cintia.
// Todo pasa en el navegador: ni la ROM ni las partidas salen del ordenador (solo el resultado, si hay formulario).
// Salón de la Fama (bloque extra en 0x20000, copia en 0x60000; estructura de pret/pokeplatinum): 30 entradas
// de 6 Pokémon x 60 bytes = especie u16, nivel u8, forma u8, PID u32, ID u32, mote, entrenador, ataques.
"use strict";

const HOF_PASO = 60;
const $ = (id) => document.getElementById(id);
let DIA = null, INDICE = [], hoy = "";

const modo = () => document.querySelector("input[name=modo]:checked").value;
const nivel = () => (modo() === "tope" ? 80 : 60);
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
      est.textContent = "Esta ROM no es Pokémon Platino en español sin tocar (o está modificada). El parche solo funciona con esa versión.";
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
function jugador() {
  let j = localStorage.getItem("reto-cintia-jugador");
  if (!j) { j = Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => x.toString(16).padStart(2, "0")).join(""); localStorage.setItem("reto-cintia-jugador", j); }
  return j;
}
function registrar(evento, m) {
  const f = CONFIG.formulario;
  if (!f.url) return;
  const datos = new URLSearchParams();
  datos.set(f.fecha, hoy); datos.set(f.modo, m); datos.set(f.evento, evento); datos.set(f.jugador, jugador());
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
async function verMarcador() {
  if (!CONFIG.marcador_csv) return;
  try {
    const t = await (await fetch(CONFIG.marcador_csv + (CONFIG.marcador_csv.includes("?") ? "&" : "?") + "t=" + Date.now())).text();
    const [cab, ...filas] = leerCSV(t);
    const col = (n) => cab.findIndex((h) => h.trim().toLowerCase() === n);
    const cF = col("fecha"), cM = col("modo"), cE = col("evento"), cJ = col("jugador");
    if ([cF, cM, cE, cJ].includes(-1)) return;
    const jug = new Set(), gan = { tope: new Set(), normal: new Set() };
    let intentos = 0, derrotas = 0;
    for (const f of filas) {
      if (f[cF] !== hoy) continue;
      jug.add(f[cJ]);
      if (f[cE] === "intento") intentos++;
      else if (f[cE] === "derrota") derrotas++;
      else if (f[cE] === "victoria" && gan[f[cM]]) gan[f[cM]].add(f[cJ]);
    }
    const v = gan.tope.size + gan.normal.size;
    $("marcador").innerHTML = `<span><b>${jug.size}</b> jugando hoy</span><span><b>${intentos}</b> intentos</span>
      <span><b>${derrotas}</b> barridos</span><span><b>${v}</b> victorias${gan.tope.size ? ` (${gan.tope.size} en modo Renclot)` : ""}</span>`;
    $("marcador").hidden = false;
  } catch (e) { /* sin marcador */ }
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
function revelar(nv) {
  const caja = $("revelado");
  caja.innerHTML = "";
  for (const p of DIA.equipo) {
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
function elegirModo() { $("paso-parche").hidden = modo() !== "tope"; }
document.querySelectorAll("input[name=modo]").forEach((r) => (r.onchange = elegirModo));
elegirModo();

async function arrancar() {
  try {
    DIA = await (await fresco("hoy.json")).json();
    INDICE = await (await fresco("dias/indice.json")).json();
  } catch (e) {
    $("dia-num").textContent = "SIN RETO";
    $("dia-fecha").textContent = "No se ha podido cargar el reto de hoy. Prueba en un rato.";
    $("bajar").disabled = true;
    return;
  }
  hoy = DIA.fecha;
  $("dia-num").textContent = `DÍA ${DIA.dia}`;
  $("dia-fecha").textContent = "El mismo equipo que Renclot en su vídeo del día " + DIA.dia + " · " +
    new Date(DIA.fecha + "T12:00:00Z").toLocaleDateString("es-ES", { day: "numeric", month: "long", timeZone: "UTC" });
  verMarcador();
}

$("bajar").onclick = async () => {
  try {
    const r = await fresco(modo() === "tope" ? "hoy_tope.sav" : "hoy_normal.sav");
    if (!r.ok) throw new Error("no está la partida de hoy");
    descargar(new Uint8Array(await r.arrayBuffer()), "Cintia.sav");
    registrar("intento", modo());
    $("perdi").disabled = false;
  } catch (e) { alert("No se pudo descargar la partida: " + e.message); }
};
$("perdi").onclick = () => {
  registrar("derrota", modo());
  $("perdi").disabled = true;
  $("estado-res").className = "estado"; $("estado-res").textContent = "Apuntado. Este era el equipo:";
  revelar(nivel());
  verMarcador();
};
$("prueba").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const est = $("estado-res");
  est.className = "estado"; est.textContent = "Mirando el Salón de la Fama…";
  const r = buscarEnSalon(new Uint8Array(await f.arrayBuffer()), [...INDICE].reverse());
  e.target.value = "";
  if (!r) {
    est.className = "estado mal";
    est.textContent = "En esta partida no hay ningún equipo del reto en el Salón de la Fama. ¿Dejaste que el juego guardara después de ganar?";
    return;
  }
  const clave = `reto-cintia-gano-${r.fecha}-${r.modo}`;
  if (r.fecha === hoy && localStorage.getItem(clave) !== "1") { registrar("victoria", r.modo); localStorage.setItem(clave, "1"); }
  est.className = "estado ok";
  est.textContent = `¡VICTORIA COMPROBADA${r.modo === "tope" ? " EN MODO RENCLOT" : ""}! Le has ganado a Cintia con el equipo del día ${r.dia}.` +
    (r.fecha === hoy ? " Cuéntamelo en los comentarios." : " (Es de otro día: no cuenta para el marcador de hoy.)");
  if (r.fecha === hoy) revelar(r.modo === "tope" ? 80 : 60);
  verMarcador();
};
$("rom").onchange = (e) => e.target.files[0] && parchear(e.target.files[0]);
arrancar();
