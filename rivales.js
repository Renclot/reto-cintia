// El ranking de «Buscar rival» (28/12, Pau): trofeos de la semana por ganar a gente al azar, con el mismo premio que Renclot y Aleatorio. Los apunta el servidor
// de combates, no la web (rivales.js del servidor de cuentas). Aquí: el pase para puntuar, la tabla y lo que te ha movido el combate.
let RIVALES = { t: 0, semana: "", filas: [] }, PASE_RV = { de: "", hasta: 0, pase: "" }, SIN_PASE = "";      // SIN_PASE: por qué no hay pase (codigo, cuenta o red)
const premioRv = () => (hoy ? premioSemana(semanaDe(hoy))[2] : "la skin de la semana");
// Sin cuenta también se suma (28/12, Pau): este navegador reserva su código con una llave al azar, para que nadie juegue en tu nombre
const LLAVE_RV = "reto-cintia-llave-rv";
function llaveRv(j) {
  const [de, v] = (ALMACEN.getItem(LLAVE_RV) || "").split(":"); if (de === j && /^[0-9a-f]{64}$/.test(v || "")) return v;
  const n = [...crypto.getRandomValues(new Uint8Array(32))].map((x) => x.toString(16).padStart(2, "0")).join(""); ALMACEN.setItem(LLAVE_RV, `${j}:${n}`); return n;
}
// Quién eres, firmado, para el servidor de combates. Si no llega, se juega igual y no puntúa
async function paseRv() {
  const f = miFicha(), j = idJugador(), n = nombreGuardado(), de = f || `${j}|${n}`; SIN_PASE = "";
  if (PASE_RV.de === de && PASE_RV.hasta > Date.now() + 36e5) return PASE_RV.pase;
  try { const r = await Promise.race([f ? pideVs("vs-pase", { llave: llaveRv(j) }) : pide("vs-pase-libre", { jugador: j, nombre: n, llave: llaveRv(j) }), new Promise((_, no) => setTimeout(no, 5000, new Error("red")))]); PASE_RV = { de, hasta: r.hasta, pase: r.pase }; return r.pase; } catch (e) { SIN_PASE = ["codigo", "cuenta"].includes(e.message) ? e.message : "red"; return ""; }
}
const notaRv = () => `Si ganas, sumas trofeos. El 1.º de la semana en Rivales se lleva a ${premioRv()}.`;

// ---------- lo que te ha movido el ranking, en el cartel final ----------
const NO_RV = { "rival-sin-cuenta": "No he podido comprobar quién es tu rival: este combate no da trofeos.", "misma-red": "Estáis en la misma conexión: este combate no da trofeos.",
  repetido: "Contra la misma persona solo cuenta el primer combate del día.", cerrada: "La semana ya ha acabado. El próximo cuenta para la nueva." };
function trofeosRv() {
  const p = V.puntos; if (V.sala && V.sala.rev) return "La revancha es por orgullo: no da trofeos.";
  if (!p) return V.sala && V.sala.puntua ? "Apuntando tus trofeos…" : "No cuenta para el ranking, pero suma en las palizas.";
  if (p.no === "sin-cuenta") return SIN_PASE === "cuenta" ? "Entra en tu cuenta para sumar trofeos." : SIN_PASE !== "codigo" ? "No he podido comprobar quién eres: este combate no da trofeos." : miFicha() ? "Tu cuenta comparte código con otra más antigua y no puede sumar trofeos." : "Tu código de jugador ya lo usa otro navegador. Con una cuenta sumas seguro.";
  if (p.no) return NO_RV[p.no] || "Este combate no da trofeos.";
  return `<span class="rv-tro"><b>${miles(p.total)}</b> trofeos <em class="${p.d < 0 ? "baja" : "sube"}">${p.d > 0 ? "+" : p.d < 0 ? "−" : "±"}${Math.abs(p.d)}</em></span>${V.fin && V.fin.gano && p.d === 5 ? "Tu rival se ha ido enseguida: solo sumas 5. " : ""}${p.puesto ? `Vas ${miles(p.puesto)}.º de la semana en Rivales.` : ""}`;
}
function pintarTrofeosRv() {
  const x = $("rv-cuando"); if (!x) return; x.innerHTML = trofeosRv();
  if (!V.puntos && V.sala && V.sala.puntua && !V.sala.rev) setTimeout(() => { if (!V.puntos && $("rv-cuando") === x) x.textContent = "Tus trofeos tardan un poco. Los verás en el ranking."; }, 9000);
  if (V.puntos && !miFicha() && (V.puntos.no ? V.puntos.no === "sin-cuenta" && SIN_PASE !== "red" : !(V.sala && V.sala.rev))) { const b = document.createElement("button"); b.type = "button"; b.className = "enlace"; b.textContent = laCuenta() || SIN_PASE === "cuenta" ? "Entrar" : V.puntos.no ? "Crear cuenta" : "Crea una cuenta para no perderlos"; b.onclick = () => conCuenta({}, () => { x.textContent = V.puntos && V.puntos.no ? "Hecho. Desde el próximo combate, sumas." : "Hecho. Tus trofeos ya van con tu cuenta."; }); x.append(" ", b); }
}

// ---------- la tabla ----------
async function traeRivales() {
  if (Date.now() - RIVALES.t < 20000 || RIVALES.trayendo) return; RIVALES.trayendo = true;
  try { const r = await baja(SERVIDOR + "/ranking-rival", 9000); const yo = idJugador(), dentro = r.filas.some(([j]) => j === yo);
    // 29/12: la lista trae los 1.000 primeros; quien va por debajo pide su puesto aparte
    const mio = !dentro && r.total > r.filas.length && yo ? await baja(SERVIDOR + "/puesto-rival?j=" + yo, 6000).catch(() => null) : null;
    RIVALES = { t: Date.now(), semana: r.semana, filas: r.filas, total: r.total || r.filas.length, mio: mio && mio.puesto > r.filas.length ? mio : null, mal: false }; } catch (e) { RIVALES.mal = true; RIVALES.t = Date.now() - 12000; }
  RIVALES.trayendo = false; if (RK("rk-modo") === "rival" && RK("rk-cuando") !== "ligas" && rkRapido) verRankingRivales();
}
function verRankingRivales() {
  traeRivales(); const l = RIVALES.filas, yo = idJugador(), mio = l.findIndex(([j]) => j === yo), lejos = mio < 0 ? RIVALES.mio : null, hay = !!RIVALES.semana;
  const premio = $("rk-premio"), [, s, n] = premioSemana(semanaDe(hoy)); premio.hidden = false;
  premio.innerHTML = `<button type="button" class="cara" data-ve aria-label="Ver el premio en grande">${premioDibujo(s, 2)}</button><span><b>Premio de la semana: ${n}</b><small>${typeof s === "number" ? "Skin" : "Poké Ball"} exclusiva para el 1.º, con título y corona. No se puede comprar.</small></span>`;
  premio.querySelector("[data-ve]").onclick = verPremio;
  const fila = ([j, nombre, p, g, d], n) => {
    const v = clubDeOtro(j).lleva, mia = j === yo, que = `${miles(p)} trofeos<span class="rv-mas">, ${g} ${g === 1 ? "victoria" : "victorias"} y ${d} ${d === 1 ? "derrota" : "derrotas"}</span>`;
    return `<li class="banda${n === 0 ? " k1" : ""}${mia ? " yo" : ""}${mia && n > 10 && !rkTodos ? " aparte" : ""}" style="${banda(n === 0 && v.b === "azul" ? "cintia" : v.b)}"><span class="pos${n > 998 ? " largo" : ""}">${miles(n + 1)}${ballDe(v.p)}</span><div class="t"><b class="${colorDe(v)}">${coronaDe(j)}${esc(nombre)}</b>${tituloHtml(v.t)}<small>${que}</small></div>${ent(+v.s, n === 0 ? 3 : 2)}</li>`;
  };
  $("ranking-filas").innerHTML = l.map((r, n) => (n < (rkTodos ? 200 : 10) || n === mio ? fila(r, n) : "")).join("") + (lejos ? fila(lejos.fila, lejos.puesto - 1) : "") || `<li class="nadie" role="status">${hay ? "Esta semana no ha jugado nadie todavía. Con una victoria ya vas en cabeza." : RIVALES.mal ? `No ha cargado. Mira tu conexión. <button type="button" class="enlace" onclick="RIVALES.t=0;traeRivales()">Reintentar</button>` : UN_MOMENTO()}</li>`;
  const falta = mio > 0 ? l[mio - 1][2] - l[mio][2] + 1 : 0;
  $("ranking-cuantos").textContent = `${reinicioSemana()}.${l.length ? ` ${miles(RIVALES.total)} ${RIVALES.total === 1 ? "jugador" : "jugadores"}.` : ""}${lejos ? ` Vas ${miles(lejos.puesto)}.º.` : ""}${mio >= 0 ? ` Vas ${miles(mio + 1)}.º${falta ? `: ${miles(falta)} ${falta === 1 ? "trofeo" : "trofeos"} más y pasas a ${l[mio - 1][1]}` : ""}.` : ""}`;
  $("ranking-nota").innerHTML = `Dale a «Buscar rival» y juega contra gente al azar. Cada domingo a las 19:00, todos a 1.000 trofeos.<details class="rv-normas"><summary>Cómo se ganan los trofeos</summary><ul><li>Ganar da entre 20 y 40, más si tu rival va por delante.</li><li>Perder quita la mitad de lo que gana tu rival.</li><li>Contra la misma persona cuenta un combate al día.</li><li>Si tu rival se va sin jugar 5 turnos, solo sumas 5.</li><li>Puedes jugar todos los que quieras al día.</li><li>Los retos a amigos no cuentan.</li></ul></details>`;
  vestirBoton(); $("ranking-mas").hidden = l.length <= 10; $("ranking-mas").textContent = rkTodos ? "Ver solo los 10 primeros" : l.length > 200 ? "Ver los 200 primeros" : `Ver los ${l.length}`;
  $("rk-que").textContent = "Ver el ranking de quienes juegan con el Platino de verdad";
}
