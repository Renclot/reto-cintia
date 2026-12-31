// Reto Cintia · Presumir (17/12): al acabar, por delante de cuántos vas hoy, tu resultado para pegarlo donde quieras y la racha de días.
const NUM_MINIMO = 30;                                  // con menos gente, un porcentaje no dice nada
// Lo mejor de hoy de cada uno en ese modo, sin ti: cuantos[k] = personas cuyo mejor intento es k (7 = le ha ganado)
function repartoHoy(modo) {
  const mejor = new Map(), yo = idJugador(), cuantosHay = Array(8).fill(0);
  for (const f of RANKING) {
    if (!f.rapido || f.modo !== modo || f.fecha !== hoy || !f.quien || f.quien === yo) continue;
    mejor.set(f.quien, Math.max(mejor.get(f.quien) ?? -1, f.evento === "victoria" ? 7 : f.tumbados));
  }
  for (const k of mejor.values()) if (k >= 0) cuantosHay[k]++;
  const total = cuantosHay.reduce((a, b) => a + b, 0);
  return { total, ganan: cuantosHay[7], pct: (n) => Math.floor(100 * cuantosHay.slice(0, n).reduce((a, b) => a + b, 0) / total) };
}
// Lo que se enseña y se comparte: lo mejor que llevas hoy en ese modo. Con el equipo de un colega, este combate.
function comoVas(gano, tumbados) {
  if (conSuEquipo()) return { gano, n: gano ? 6 : tumbados, intentos: intentosHoy(claveLocal()) };
  const ya = gano || ALMACEN.getItem(`reto-cintia-gano-${hoy}-${claveLocal()}`) === "1", d = ((loMio().dias[hoy] || {})[P.modo]) || {};
  return { gano: ya, n: ya ? 6 : Math.max(tumbados, Number(ALMACEN.getItem(claveMejor()) || 0)), intentos: ya && d.iv ? d.iv : intentosHoy(claveLocal()) };
}
function porDelante(v) {
  const m = P.modo, r = conSuEquipo() ? { total: 0 } : repartoHoy(m); if (r.total < NUM_MINIMO) return null;
  if (v.gano) {
    const somos = r.ganan + 1, de = r.total + 1; if (somos / de > 0.2) return null;
    return { grande: miles(somos), texto: `${somos === 1 ? "persona le ha ganado hoy, y eres tú. Han jugado" : "le habéis ganado hoy" + conQuien("a", numRival(m)) + " en modo " + NOMBRE_CORTO[m] + ". Lo han intentado"} ${miles(de)}.`, corto: somos === 1 ? "Hoy no le ha ganado nadie más" : `Solo le hemos ganado ${miles(somos)} de ${miles(de)} hoy` };
  }
  const p = r.pct(v.n);
  if (p >= 50) return { grande: `${p} %`, texto: `Llevas ${v.n} de 6: vas por delante del ${p} % de los que han jugado hoy en modo ${NOMBRE_CORTO[m]}${contraQuien(m)}.`, corto: `Por delante del ${p} % de hoy` };
  for (let k = v.n + 1; k < 7; k++) { const q = r.pct(k); if (q >= 25 && q >= p + 10) return { grande: `${v.n} de 6`, texto: `Túmbale a ${k} y pasas por delante del ${q} % de hoy.`, corto: "" }; }
  return null;
}
function textoPresumir(gano, tumbados, esteCombate) {
  const azar = alAzar(P.modo), v = esteCombate ? { gano, n: gano ? 6 : tumbados, intentos: 0 } : comoVas(gano, tumbados), p = esteCombate ? null : (miPuesto(gano) || {}).corto ? miPuesto(gano) : porDelante(v), van = esteCombate || baseDe(P.modo) !== "aleatorio" ? 0 : ganadas(P.modo);
  const veces = v.gano && v.intentos === 1 ? ", a la primera" : v.intentos ? `, ${cuantos(v.intentos)}` : "";
  return [`Reto de Renclot contra ${suRival(P.modo).n}, día ${diaDe()}${baseDe(P.modo) === "tope" ? "" : `, modo ${NOMBRE_CORTO[P.modo]}`}`,
    `${suRival(P.modo).color.repeat(v.n)}${"⚫".repeat(6 - v.n)} ${van > 1 ? `Le he ganado ${van} veces hoy` : `${v.gano ? "Le he ganado" : `${v.n} de 6`}${veces}`}`, p && p.corto,
    esteCombate && azar ? "Te dejo mi mismo equipo. ¿Le ganas tú?" : azar ? "¿Le ganas tú?" : deAntes() ? `Con el equipo del Día ${P.reto.dia}. ¿Le ganas tú?` : "Es el mismo equipo para todos. ¿Le ganas tú?"].filter(Boolean).join("\n") + "\n";
}
// Al acabar: en qué puesto vas hoy en ese modo y qué te hace falta para subir
function miPuesto(gano) {
  if (conSuEquipo() || !RANKING.length || (SEMANAL(P.modo) && !hayDias("semana"))) return null;
  const { todos } = tablaRanking(true, P.modo, true), n = todos.findIndex((r) => r.quien === idJugador()); if (n < 0 || todos.length < NUM_MINIMO) return null;
  const yo = todos[n], con = (x) => todos.filter((r) => r !== yo && porPuesto(r, { ...yo, intentos: yo.intentos + 1, ...x }) < 0).length + 1, varias = cuentanTodas(P.modo); let sube = "";
  if ((varias && yo.w) || PUNTOS[P.modo]) { const p = con({ w: yo.w + 1, mejor: 6, p: PUNTOS[P.modo] ? puntos(yo) + PUNTOS_TABLA[P.modo][6] : yo.p }); if (p <= n) sube = `${yo.w ? "Otra victoria" : "Gánale"} y pasas al ${miles(p)}.º`; }      // con puntos (Aleatorio y Llorón) solo cuenta ganar
  else if (!yo.w) for (let k = Math.max(yo.mejor, 0) + 1; k < 7 && !sube; k++) { const p = con(k === 6 ? { w: 1, mejor: 6 } : { mejor: k }); if (p <= n * .8) sube = `${k === 6 ? "Gánale" : `Túmbale a ${k}`} y pasas al ${miles(p)}.º`; }
  // 19/12 (Pau: «los puntos no se acaban de ver bien»): con trofeos, el número grande son tus trofeos y el puesto va en una línea corta
  if (PUNTOS[P.modo]) { const d = P.puntosAntes && P.puntosAntes.m === P.modo && misPuntos(P.modo) != null ? misPuntos(P.modo) - P.puntosAntes.p : null;
    return { pos: [n + 1, todos.length], grande: miles(puntos(yo)), texto: `<i class="r-tro">trofeos${d === null ? "" : ` <em class="${d < 0 ? "baja" : "sube"}">${d > 0 ? "+" : d < 0 ? "−" : "±"}${Math.abs(d)}</em>`}</i>Vas ${miles(n + 1)}.º de ${miles(todos.length)} ${SEMANAL(P.modo) ? "esta semana" : "hoy"}.${sube ? ` ${sube.replace(/^(Otra victoria|Gánale) y pasas al/, "Gana y subes al")}.` : n === 0 ? " Nadie por delante." : ""}`,
      corto: n < 100 || n < todos.length / 5 ? `Voy el ${miles(n + 1)}.º de ${miles(todos.length)} ${SEMANAL(P.modo) ? "esta semana" : "hoy"}` : "" }; }
  // 27/12: con empate en cabeza no es verdad que no haya nadie por delante; se dice con cuántos y la carta pone «A la primera»
  const iguales = n === 0 ? todos.filter((r) => r !== yo && porPuesto(r, yo) === 0).length : 0, otros = iguales === 1 ? "otro" : `otros ${miles(iguales)}`;
  return { pos: iguales ? null : [n + 1, todos.length], grande: `${miles(n + 1)}.º`, texto: `de ${miles(todos.length)} ${SEMANAL(P.modo) ? "esta semana" : "hoy"} en modo ${NOMBRE_CORTO[P.modo]}${contraQuien(P.modo)}${PUNTOS[P.modo] ? `, con ${miles(puntos(yo))} trofeos${P.puntosAntes && P.puntosAntes.m === P.modo && misPuntos(P.modo) != null ? ` (${(d => (d > 0 ? "+" : d < 0 ? "−" : "±") + Math.abs(d))(misPuntos(P.modo) - P.puntosAntes.p)} en este combate)` : ""}` : ""}.${sube ? ` ${sube}.` : iguales ? ` Empatado con ${otros}.` : n === 0 ? " Nadie por delante." : ""}`, corto: iguales ? `Voy el 1.º de ${miles(todos.length)} hoy, empatado con ${otros}` : n < 100 || n < todos.length / 5 ? `Voy el ${miles(n + 1)}.º de ${miles(todos.length)} ${SEMANAL(P.modo) ? "esta semana" : "hoy"}` : "" };
}
// Tú contra Renclot (18/12, Pau): su resultado del vídeo se apunta cada día en su cuenta (resultado_dia.py); al acabar en modo Renclot se compara con el tuyo
const RENCLOT = "Renclot#418e045ef38d";                // el código de su cuenta, el mismo que sale en el ranking
function suResultado() {
  let m = -1, w = false;
  for (const f of RANKING) if (f.jugador === RENCLOT && f.rapido && f.modo === P.modo && f.fecha === hoy) { if (f.evento === "victoria") w = true; if (f.tumbados > m) m = f.tumbados; }
  return w ? 6 : m;
}
function contraRenclot(gano, tumbados) {
  if (baseDe(P.modo) !== "tope" || P.reto) return ""; const s = suResultado(); if (s < 0) return "";
  const t = gano ? 6 : tumbados, mas = t > s;
  const txt = gano && s === 6 ? "<b>Yo también le gané hoy.</b> Estamos en paz." : gano && s < 6 ? (s ? `<b>Tú le ganas y yo solo le tumbé ${s}.</b> Precioso.` : "<b>Tú le ganas y yo no le tumbé ni uno.</b> Precioso.") : mas ? `<b>¡Me has superado!</b> Yo ${s ? `le tumbé ${s}` : "no le tumbé ni uno"} y tú ${t}.` : t === s ? (s ? `<b>Empate conmigo:</b> ${s} cada uno.` : "<b>Empate conmigo:</b> ni uno. Qué dos.") : s === 6 ? `<b>Yo sí le gané.</b> ${6 - t === 1 ? "A ti te falta uno." : `A ti te faltan ${6 - t}.`}` : `<b>Yo le tumbé ${s}.</b> Te quedas a ${s - t} de empatarme. Venga, que tampoco soy tan bueno.`;
  if (mas) contar("supera-renclot");
  return `<span class="r-vsren${mas ? " gana" : ""}">${txt}${$("mi-short").hidden || $("mi-short").dataset.fijo ? "" : ` <a class="enlace" data-yt="renclot-vs" href="${esc($("mi-short").href)}" target="_blank" rel="noopener">${s === 6 ? "Mira mi vídeo" : "Mírame sufrir"}</a>`}</span>`;
}
// Logros nuevos con su momento (18/12, Pau): uno a uno, con su dibujo y su nombre, como al ganar una medalla
function medallas(logros) {
  if (!logros || !logros.length) return ""; const ver = [...logros].sort((a, b) => b.pb - a.pb).slice(0, 3), mas = logros.length - ver.length;
  return `<div class="r-medallas"><b>${logros.length === 1 ? "¡Logro nuevo!" : `¡${logros.length} logros nuevos!`}</b>${ver.map((l, k) => `<p style="--k:${k}"><img src="${sprite(l.e)}" alt=""><span><b>${esc(l.n)}</b><small>${esc(l.que)}</small>${premiosDe(l.id).length ? `<span class="lo-premios">${premiosDe(l.id).map(dibujaPremio).join("")}</span>` : ""}</span><i>+${l.pb}</i></p>`).join("")}${mas > 0 ? `<small class="mas">Y ${mas} más en tu perfil.</small>` : ""}</div>`;
}
// En Aleatorio, aunque aún no salgas en el ranking (va con 1-2 min de retraso), tus puntos se ven siempre (revisión 18/12)
function puntosSolos() {
  if (!PUNTOS[P.modo] || conSuEquipo()) return null; const hoyP = misPuntos(P.modo), p = misTrofeos(P.modo); if (p == null) return null;      // 19/12: los de la semana
  const d = hoyP != null && P.puntosAntes && P.puntosAntes.m === P.modo ? hoyP - P.puntosAntes.p : null, tro = `<i class="r-tro">trofeos${d === null ? "" : ` <em class="${d < 0 ? "baja" : "sube"}">${d > 0 ? "+" : d < 0 ? "−" : "±"}${Math.abs(d)}</em>`}</i>`;      // 26/12: lo que has subido o bajado, también sin cuenta
  if (!tengoCuenta()) return { grande: miles(p), texto: laCuenta() ? `${tro}Tu sesión ha caducado: entra para que cuenten. <button type="button" class="enlace" data-abre-cuenta="entrar">Entrar</button>`      // tiene cuenta, pero sin sesión en este aparato
    : `${tro}${d < 0 ? "Se empieza la semana con 1.000. " : ""}Con una cuenta sales en el ranking y no los pierdes. <button type="button" class="enlace" data-abre-cuenta>Crear cuenta</button>` };      // 19/12: sin cuenta no cuentan
  return { grande: miles(p), texto: `${tro}Tu puesto sale en un minuto.` };
}
// 22/12: con la sesión caducada no se apunta nada hasta que entre; se guarda, y se le dice
const sinSesion = () => (!conSuEquipo() && laCuenta() && !tengoCuenta() ? { grande: "!", texto: `Tu sesión ha caducado. Entra y se apunta este combate. <button type="button" class="enlace" data-abre-cuenta="entrar">Entrar</button>` } : null);
function cartelPresumir(gano, tumbados, boton = true) {
  const p = sinSesion() || miPuesto(gano) || puntosSolos() || porDelante(comoVas(gano, tumbados));
  return p ? `<div class="r-presume"><p><b>${p.grande}</b><span>${p.texto}</span></p>${boton ? '<button type="button" class="enlace" id="r-copiar">Compartir mi resultado</button>' : ""}</div>` : "";
}
function compartirResultado(gano, tumbados) {
  const v = comoVas(gano, tumbados); contar("resultado-compartir");
  return compartir(textoPresumir(gano, tumbados), alAzar(P.modo) ? WEB : enlaceReto(v.gano, v.n), $("r-copiar"), "resultado-enviado");
}
// Donde no hay menú de compartir (dentro de Instagram en Android, algunos ordenadores): directo a cada sitio
// 27/12 (Pau, Samsung): en Android, «Más apps» abre enviar.html en Chrome, que sí tiene el menú del móvil; esta página se queda donde está, con su reto esperando
const EN_ANDROID = /Android/i.test(navigator.userAgent), EN_MOVIL = EN_ANDROID || /iPhone|iPad|iPod/i.test(navigator.userAgent);
const porIntent = (url, app) => `intent://${url.replace(/^https?:\/\//, "").replace(/#/g, "%23")}#Intent;scheme=https;package=${app};end`;
const menuEnChrome = (texto, enlace) => porIntent(`${WEB}enviar.html?t=${encodeURIComponent(texto.trim())}&u=${encodeURIComponent(enlace.trim())}`, "com.android.chrome");
function hojaCompartir(texto, enlace, cuenta, imagen) {
  let d = $("comparte"); if (!d) { d = document.createElement("dialog"); d.id = "comparte"; d.className = "r-pide"; d.setAttribute("aria-label", "Compartir"); document.body.append(d); d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("a, [data-cierra]")) d.close(); }); }
  const t = encodeURIComponent(texto + enlace), copiaImg = imagen && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write;
  const MAS = `${EN_ANDROID && !imagen ? `<a class="boton" id="comparte-mas" href="${esc(menuEnChrome(texto, enlace))}">Abrir el menú de mi móvil</a>` : ""}${EN_MOVIL ? `<a class="boton" id="comparte-insta" href="${esc(EN_ANDROID ? porIntent("https://www.instagram.com/direct/inbox/", "com.instagram.android") : "https://www.instagram.com/direct/inbox/")}">Instagram</a>` : ""}`;
  d.innerHTML = `<div class="comparte-cab"><h2>¿A quién se lo mandas?</h2><button type="button" data-cierra>Cerrar</button></div>${imagen ? `<figure><img src="${URL.createObjectURL(imagen)}" alt="Tu carta"><figcaption>Mantén pulsada la imagen para guardarla.</figcaption></figure>` : ""}<div class="comparte-a">${[["WhatsApp", "https://wa.me/?text=" + t], ["Telegram", `https://t.me/share/url?url=${encodeURIComponent(enlace)}&text=${encodeURIComponent(texto.trim())}`], ...(EN_ANDROID && !imagen ? [] : [["X", "https://x.com/intent/post?text=" + t]])].map(([n, u], k) => `${k === 1 ? MAS : ""}<a class="boton${k ? "" : " oro"}" href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join("")}</div><p class="comparte-nota" id="comparte-nota" role="status"></p>
    ${copiaImg ? '<button type="button" class="boton" id="comparte-img">Copiar la imagen</button>' : ""}<button type="button" class="enlace" id="comparte-copia">Copiar el mensaje</button>`;
  const nota = (t) => { const n = $("comparte-nota"); if (n) n.textContent = t; }, sigueAqui = (t) => setTimeout(() => { if (document.visibilityState === "visible") nota(t); }, 1800);
  // Instagram no deja mandar un texto ya escrito: se copia, se abren tus chats y lo pegas
  if ($("comparte-insta")) $("comparte-insta").onclick = async (e) => { e.preventDefault(); e.stopPropagation(); const a = e.currentTarget, bien = await alPortapapeles(texto + enlace, a); contar("compartir-en-instagram"); nota(bien ? "Copiado. Abre un chat y pégalo." : "Copia el mensaje de aquí y pégalo en un chat."); if (bien) setTimeout(() => { location.href = a.href; }, 900); };
  if ($("comparte-mas")) $("comparte-mas").onclick = (e) => { e.stopPropagation(); contar("compartir-en-mas"); sigueAqui("No se ha podido abrir. Copia el mensaje y pégalo donde quieras."); };
  d.querySelector(".comparte-a").addEventListener("click", (e) => { if (e.target.closest("a")) contar(cuenta); });
  $("comparte-copia").onclick = async (e) => { const b = e.currentTarget, bien = await alPortapapeles(texto + enlace, b); if (bien) contar(cuenta); b.textContent = bien ? "Copiado" : "Cópialo de aquí"; };
  if (copiaImg) $("comparte-img").onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.write([new ClipboardItem({ "image/png": imagen })]); contar(cuenta); b.textContent = "Copiada. Pégala donde quieras"; } catch (x) { b.textContent = "No se ha podido copiar"; } };
  if (!d.open) d.showModal ? d.showModal() : d.setAttribute("open", "");
}
// La racha, al acabar: en qué día vas y qué cae si vuelves
function cartelRacha() {
  const c = miClub(), r = c.racha; if (!r.hechoHoy) return `<p class="r-cuando">${cuandoHayEquipo()}</p>`;
  const sig = r.seguidos + 1, premio = r.seguidos < 3 && !c.tiene("s103") ? { en: 3 - r.seguidos, que: "León de Diamante y Maya de Perla, solo para quien vuelve", ver: ent(103, 1) + ent(104, 1) } : null;
  return `<div class="r-racha"><ol>${PREMIO_RACHA.map((_, k) => `<li>${k < r.dia ? ballDe(c.lleva.p) : `<img class="bola" src="img/platino/ball.png" alt="">`}</li>`).join("")}</ol>
    <p><b>${r.seguidos === 1 ? "Primer día de racha" : `Llevas ${r.seguidos} días seguidos`}</b>${cuandoHayEquipo()} Vuelve y son ${sig}: +${PREMIO_RACHA[r.dia % 7]} PB.</p>
    ${premio ? `<p class="r-racha-premio"><span>${premio.ver}</span>Te ${premio.en === 1 ? "falta 1 día" : `faltan ${premio.en} días`} para ${premio.que}.</p>` : ""}</div>`;
}
// ---------- la meta del día, entre todos (Pau, 17/12): está en app.js, que la necesitan el ranking y la tienda ----------
// 30/12 (Pau): el total de siempre, en la pantalla principal; la meta, dentro de cada reto y la misma para todos. Tocar cualquiera abre el premio, en el Ranking
const abreMeta = (e) => { contar(e.currentTarget.id === "duelo" ? "meta-desde-mapa" : "meta-desde-jugar"); document.querySelector("#pie [data-va=ranking]").click(); setTimeout(() => $("meta-todos").scrollIntoView({ block: "start" }), 60); };
function tejaPalizas() {
  const { va } = METAS; if (!va) return; const [[s], quien] = premioMeta(va.k), q = $("mc-ella-que"), t = q.closest(".mitad");
  $("mc-ella").textContent = miles(va.falta); q.innerHTML = `palizas más y os lleváis ${aQuien(quien)}<i class="barra-meta"><i style="width:${va.pct}%"></i></i>`; let d = t.querySelector(".meta-skin"); if (!d) { d = document.createElement("span"); d.className = "meta-skin"; d.setAttribute("aria-hidden", "true"); t.append(d); } if (d.s !== s) d.innerHTML = ent(d.s = s, 1);
  t.setAttribute("role", "button"); t.tabIndex = 0; t.setAttribute("aria-label", `Faltan ${miles(va.falta)} palizas para la meta de ${miles(va.hasta)}. Ver el premio`);
  t.onclick = abreMeta; t.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abreMeta(e); } };
}
// 31/12 (Pau): la franja de arriba del mapa: todas las palizas contra las victorias en modo Renclot (una por persona, día y rival), de siempre. Las cifras suben desde lo que viste la última vez
let subiendo = 0;
const DUELO = (() => { try { return JSON.parse(ALMACEN.getItem("reto-cintia-duelo-r")) || [1575000, 15900]; } catch (e) { return [1575000, 15900]; } })();      // de salida, un poco por debajo de lo que dará el servidor al abrir (hasta el 30/12 solo cuentan Renclot y Aleatorio): si el ranking no carga, la franja no sale vacía. Nunca por encima, que se quedaría clavada
const ponDuelo = (p, v) => { $("du-pal").textContent = p ? miles(p) : ""; $("du-vic").textContent = v ? miles(v) : ""; $("duelo").classList.toggle("sin", !p); $("duelo").classList.toggle("sinv", !v); };
function vistoDuelo() { const l = miClub().lleva, s = l ? +l.s : 0; if (vistoDuelo.s !== s) $("du-yo").innerHTML = ent(vistoDuelo.s = s, 1); }
// La tuya se ve subir nada más salir del combate, sin esperar al servidor
const MIAS_YA = [0, 0]; function sumaMia(gano) { MIAS_YA[0]++; if (gano) MIAS_YA[1]++; }
function pintaTotal(porVictorias = 0) {
  const t = $("duelo"); if (!METAS.total) return; const mia = $("r-juego").hidden ? MIAS_YA.splice(0, 2, 0, 0) : [0, 0];
  const p = Math.max(DUELO[0] + mia[0], METAS.total), v = Math.max(DUELO[1] + mia[1], VIVO && VIVO.victorias || 0, porVictorias);
  if (mia[0]) { t.classList.remove("mia", "gana"); void t.offsetWidth; t.classList.add("mia"); if (mia[1]) t.classList.add("gana"); }
  vistoDuelo(); t.onclick = abreMeta;
  t.setAttribute("aria-label", `${miles(p)} palizas y ${miles(v)} victorias en modo Renclot entre todos. Ver la meta`);
  const { va } = METAS, hoyVan = VIVO && VIVO.victoriasHoy; $("du-barra").style.width = va.pct + "%"; $("du-meta").textContent = `. A las ${miles(va.hasta)} os lleváis ${aQuien(premioMeta(va.k)[1])}`; $("du-hoy").textContent = hoyVan ? `, ${miles(hoyVan)} hoy` : "";
  const [p0, v0] = [DUELO[0] && DUELO[0] < p ? DUELO[0] : DUELO[0] ? p : Math.round(p * .985), DUELO[1] && DUELO[1] < v ? DUELO[1] : DUELO[1] ? v : Math.round(v * .97)];
  DUELO[0] = p; DUELO[1] = v; ALMACEN.setItem("reto-cintia-duelo-r", JSON.stringify(DUELO)); cancelAnimationFrame(subiendo);
  if ((p0 === p && v0 === v) || QUIETO.matches) return ponDuelo(p, v);
  const t0 = performance.now(), paso = (x) => { const k = 1 - (1 - Math.min(1, Math.max(0, x - t0) / 1600)) ** 3; ponDuelo(Math.round(p0 + (p - p0) * k), Math.round(v0 + (v - v0) * k)); if (k < 1) subiendo = requestAnimationFrame(paso); }; paso(t0);
}
document.addEventListener("DOMContentLoaded", () => { ponDuelo(...DUELO); });
// Lo más alto que se ha visto de cada día: el total nunca baja aunque una respuesta llegue a medias o con menos días
const TOPE_DIA = new Map();
function contarPalizas() {
  const por = new Map(); let todas = 0; const ganadas = new Set();
  // Hasta el 30/12 sumaban los combates de Renclot y Aleatorio. Desde METAS_DESDE, «toda partida jugada en la página cuenta como paliza» (Pau), contra quien sea y en La Ruta
  for (const f of RANKING) if ((["tope", "aleatorio"].includes(baseDe(f.modo)) || (f.modo !== "club" && f.fecha >= METAS_DESDE)) && (f.evento === "derrota" || f.evento === "victoria")) { por.set(f.fecha, (por.get(f.fecha) || 0) + f.n); if (f.evento === "victoria" && baseDe(f.modo) === "tope") ganadas.add(f.fecha + f.modo + f.quien); if (f.modo === "tope" && f.evento === "derrota") todas += f.n; }
  if (VIVO) for (const [f, , p, d] of VIVO.dias) { por.set(f, p); if (!PARTES.has(f)) todas += d; }      // 22/12: los días cerrados vienen sumados del servidor
  if (VIVO) for (const [f, n] of VIVO.palizas || []) por.set(f, n);      // y los vivos, también
  if (todas >= 50000) ALMACEN.setItem("reto-cintia-meta-82", "1");      // los de la tele: se ganaron con las palizas de los primeros días
  for (const [f, n] of por) if (n > (TOPE_DIA.get(f) || 0)) TOPE_DIA.set(f, n); for (const [f, n] of TOPE_DIA) por.set(f, n);
  PALIZAS_POR = por; PALIZAS = por.get(hoy) || 0; for (const [f, n] of por) if (f < METAS_DESDE && n >= metaDe(f)) ALMACEN.setItem("reto-cintia-meta-" + f, "1");
  cuentaMetas(por); pintaTotal(ganadas.size); const mias = misFechas(); for (const h of METAS.hechas) if (jugoEn(h, mias)) apuntaClub("logro-hito-" + h.k);      // ganada: se queda apuntada y ya no depende de las cuentas
  const { va } = METAS, [skins, quien, titulo] = premioMeta(va.k), d = $("meta-todos"), ya = jugoEn(va, mias), tuyo = miClub().tiene("s" + skins[0]); d.hidden = false;
  d.innerHTML = `<span class="meta-quien">${skins.map((s) => ent(s, 2)).join("")}</span><div><h2>${titulo}</h2>
    <p>Faltan <b>${miles(va.falta)}</b> palizas para llegar a ${miles(va.hasta)}. Al llegar, os lleváis ${aQuien(quien)}.</p>
    <span class="barra-meta"><i style="width:${va.pct}%"></i></span>
    <p class="nota">${tuyo ? `Ya tienes ${aQuien(quien)}, de una meta anterior.` : ya ? "Tú ya has jugado para esta meta: cuando lleguemos, el premio es tuyo." : "Acaba una partida antes de que lleguemos y el premio es tuyo."} Suma cada combate que acabes, ganes o pierdas. La Ruta también.</p></div>`;
}
// La de Instagram (Pau, 17/12): para todos, en tres escalones. El número va en insta.json, que se cambia a mano. Los dibujos (img/reto/1.png y 2.png) NO se suben
// hasta llegar a su escalón: lo que está en la web lo ve cualquiera.
let INSTA_N = 0;
const INSTA = [[1000, "La silueta del próximo rival"], [5000, "Quién es el próximo rival"], [10000, "El reto contra él"]];
async function metaInsta() {
  if (CONTRAS[2]) return;                              // la meta era llegar a este rival: ya está abierto
  const j = await (await fresco("insta.json")).json(), n = Number(j.seguidores), d = $("meta-insta"); if (!(n > 0)) return; INSTA_N = n;
  const k = INSTA.findIndex((m) => n < m[0]), va = k < 0 ? INSTA.length : k, [tope, que] = INSTA[Math.min(va, INSTA.length - 1)];
  d.innerHTML = `<span class="meta-quien meta-rival" aria-hidden="true">?</span><div><p>${va > 2 ? "Reto nuevo abierto: lo habéis conseguido entre todos." : `${que}, a los ${miles(tope)} en Instagram.`}</p>
    <span class="barra-meta"><i style="width:${Math.min(100, n / tope * 100)}%"></i></span>
    <p class="nota">Vamos ${miles(n)} <a href="https://www.instagram.com/renclot_lives/" target="_blank" rel="noopener">Seguirme</a></p></div>`;
  if (va) { const i = new Image(); i.alt = ""; i.onload = () => d.querySelector(".meta-rival").replaceChildren(i); i.src = `img/reto/${Math.min(va, 2)}.png`; }
  d.querySelector("a").onclick = () => contar("meta-instagram"); d.hidden = false;
}
// 18/12 (Pau): la misma meta, pequeña, en el cartel final (en la portada casi nadie la ve: 10 de 5.850). Debajo de YouTube, que manda.
function lineaInsta() {
  const n = INSTA_N, k = INSTA.findIndex((x) => n < x[0]); if (!n || k < 0) return "";
  const para = ["para ver la silueta del próximo rival", "para saber quién es el próximo rival", "para abrir el reto contra él"][k];
  return `<div class="r-insta"><p><b>${miles(n)}/${miles(INSTA[k][0])}</b> en Instagram ${para}. <a href="https://www.instagram.com/renclot_lives/" target="_blank" rel="noopener">Seguirme</a></p><span class="r-exp" aria-hidden="true"><i style="width:${Math.min(100, n / INSTA[k][0] * 100).toFixed(1)}%"></i></span></div>`;
}
// 18/12 (Pau): al perder, la tarjeta en corto (antes, casi dos pantallas) y con pinta de marcador del juego: en un panel, a quién has tumbado,
// tu puesto, los PB y la racha. Sin la lista de logros, sin ofertas de ropa y sin «Compartir mi resultado» (lo usaban 14 de 5.800).
// Al ganar, todo sigue como estaba.
// 29/12: por qué has perdido, en una línea: quién te tumbó a más y cómo acabó
function porQuien() {
  const v = resumenCombate(P.R).verdugo, p = v && P.R.b.sides[1].pokemon.find((q) => q.name === v.n); if (!p || !v.ko) return "";
  const x = Math.max(1, Math.round(p.hp / p.maxhp * 100)); return `<div class="r-m-quien"><span><b>${esc(v.n)}</b> te ha tumbado a ${v.ko}${p.fainted ? ", pero se fue con ellos" : x === 100 ? " y sigue con la vida entera" : ` y se ha quedado al ${x} %`}.</span></div>`;
}
function resumenDerrota(tumbados) {
  const p = sinSesion() || miPuesto(false) || puntosSolos() || porDelante(comoVas(false, tumbados)), q = P.premio, c = miClub(), r = c.racha;
  const filas = [p ? `<div class="r-m-puesto"><b>${p.grande}</b><span>${p.texto.replace(/ en modo [A-Za-zÁ-ú]+( contra (Cintia|Rojo|Máximo))?/, "")}</span></div>` : "",
    q && q.total ? `<div class="r-m-pb"><b>+${miles(q.total)} PB</b><span>Tienes ${miles(q.saldo)}.</span></div>` : "",
    esCasi(false, tumbados) ? `<div class="r-m-casi"><b>A ${6 - tumbados}</b><span>de ganarle. <button type="button" class="enlace" id="r-casi">Compartir mi carta</button></span></div>` : "",
    q && q.racha && r.hechoHoy ? `<div class="r-m-racha"><span class="r-pips" aria-hidden="true">${PREMIO_RACHA.map((_, k) => `<img src="img/platino/ball.png" alt=""${k < r.dia ? "" : ' class="falta"'}>`).join("")}</span><span>${r.seguidos === 1 ? "Día 1 de racha" : `${r.seguidos} días seguidos`}. Con el próximo equipo, +${PREMIO_RACHA[r.dia % 7]} PB.</span></div>` : ""];
  return `<div class="r-marcador">${cartelResumen(false)}${porQuien()}${filas.join("")}</div>${medallas(q && q.logros)}`;
}
metaInsta().catch(() => {});      // sin insta.json no se enseña nada
const palizaNumero = () => (METAS.va ? `Tu paliza también suma: faltan ${miles(Math.max(1, METAS.va.falta - 1))} para llevaros ${aQuien(premioMeta(METAS.va.k)[1])}. ` : "");
// En la portada, si vuelves
function rachaPortada() {
  const r = miClub().racha, p = document.querySelector(".jugar-ya > p:last-child"); if (!p) return;
  const c = miClub();
  const va = typeof laCuenta === "function" && CUENTAS, cta = va && laCuenta(), invitado = va && new URLSearchParams(location.search).get("liga");
  if (!c.dias) { p.innerHTML = (cta ? "" : invitado ? "Para jugar no hace falta cuenta. Para la liga, sí. " : "Sin instalar nada y sin cuenta. ") ; return; }
  // 27/12: a quien ya ha jugado hoy en modo Renclot se le dice cómo va
  if (r.seguidos && r.hechoHoy) {
    const de = (q) => ALMACEN.getItem(`reto-cintia-${q}-${hoy}-rapido-${conRival("tope")}`), n = Number(de("intentos") || 0), van = r.seguidos > 1 ? `Llevas ${r.seguidos} días seguidos. ` : "";
    if (de("gano") === "1") { p.textContent = `${van}Hoy ya le has ganado. ${cuandoHayEquipo()}`; return; }
    if (n) { p.textContent = `${van}Hoy, ${Number(de("mejor") || 0)} de 6 en ${n} ${n === 1 ? "intento" : "intentos"}.`; return; }
  }
  p.textContent = !r.seguidos ? (c.mejorRacha > 1 ? `Se te cortó la racha. Acaba un combate hoy y empiezas otra: +${PREMIO_RACHA[0]} PB.` : `Ya hay otro equipo. Acaba un combate hoy y empiezas racha: +${PREMIO_RACHA[0]} PB.`) : r.hechoHoy ? (r.seguidos > 1 ? `Llevas ${r.seguidos} días seguidos. Hoy ya cuenta.` : "Hoy ya cuenta para tu racha.") : `Llevas ${r.seguidos} ${r.seguidos === 1 ? "día" : "días seguidos"}. Acaba un combate hoy y son ${r.seguidos + 1}.`;
}
if (DIA) rachaPortada();

if (!METAS.total) { ponDuelo(...DUELO); $("duelo").onclick = abreMeta; }
