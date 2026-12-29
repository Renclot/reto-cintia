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
    return { grande: miles(somos), texto: `${somos === 1 ? "persona le ha ganado hoy, y eres tú. Han jugado" : "le habéis ganado hoy en modo " + NOMBRE_CORTO[m] + ". Lo han intentado"} ${miles(de)}.`, corto: somos === 1 ? "Hoy no le ha ganado nadie más" : `Solo le hemos ganado ${miles(somos)} de ${miles(de)} hoy` };
  }
  const p = r.pct(v.n);
  if (p >= 50) return { grande: `${p} %`, texto: `Llevas ${v.n} de 6: vas por delante del ${p} % de los que han jugado hoy en modo ${NOMBRE_CORTO[m]}.`, corto: `Por delante del ${p} % de hoy` };
  for (let k = v.n + 1; k < 7; k++) { const q = r.pct(k); if (q >= 25 && q >= p + 10) return { grande: `${v.n} de 6`, texto: `Túmbale a ${k} y pasas por delante del ${q} % de hoy.`, corto: "" }; }
  return null;
}
function textoPresumir(gano, tumbados, esteCombate) {
  const azar = alAzar(P.modo), v = esteCombate ? { gano, n: gano ? 6 : tumbados, intentos: 0 } : comoVas(gano, tumbados), p = esteCombate ? null : (miPuesto(gano) || {}).corto ? miPuesto(gano) : porDelante(v), van = esteCombate || P.modo !== "aleatorio" ? 0 : ganadas("aleatorio");
  const veces = v.gano && v.intentos === 1 ? ", a la primera" : v.intentos ? `, ${cuantos(v.intentos)}` : "";
  return [`Reto Cintia, día ${DIA.dia}${P.modo === "tope" ? "" : `, modo ${NOMBRE_CORTO[P.modo]}`}`,
    `${"🟣".repeat(v.n)}${"⚫".repeat(6 - v.n)} ${van > 1 ? `Le he ganado ${van} veces hoy` : `${v.gano ? "Le he ganado" : `${v.n} de 6`}${veces}`}`, p && p.corto,
    esteCombate && azar ? "Te dejo mi mismo equipo. ¿Le ganas tú?" : azar ? "¿Le ganas tú?" : "Es el mismo equipo para todos. ¿Le ganas tú?"].filter(Boolean).join("\n") + "\n";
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
  return { pos: iguales ? null : [n + 1, todos.length], grande: `${miles(n + 1)}.º`, texto: `de ${miles(todos.length)} ${SEMANAL(P.modo) ? "esta semana" : "hoy"} en modo ${NOMBRE_CORTO[P.modo]}${PUNTOS[P.modo] ? `, con ${miles(puntos(yo))} trofeos${P.puntosAntes && P.puntosAntes.m === P.modo && misPuntos(P.modo) != null ? ` (${(d => (d > 0 ? "+" : d < 0 ? "−" : "±") + Math.abs(d))(misPuntos(P.modo) - P.puntosAntes.p)} en este combate)` : ""}` : ""}.${sube ? ` ${sube}.` : iguales ? ` Empatado con ${otros}.` : n === 0 ? " Nadie por delante." : ""}`, corto: iguales ? `Voy el 1.º de ${miles(todos.length)} hoy, empatado con ${otros}` : n < 100 || n < todos.length / 5 ? `Voy el ${miles(n + 1)}.º de ${miles(todos.length)} ${SEMANAL(P.modo) ? "esta semana" : "hoy"}` : "" };
}
// Tú contra Renclot (18/12, Pau): su resultado del vídeo se apunta cada día en su cuenta (resultado_dia.py); al acabar en modo Renclot se compara con el tuyo
const RENCLOT = "Renclot#418e045ef38d";                // el código de su cuenta, el mismo que sale en el ranking
function suResultado() {
  let m = -1, w = false;
  for (const f of RANKING) if (f.jugador === RENCLOT && f.rapido && f.modo === "tope" && f.fecha === hoy) { if (f.evento === "victoria") w = true; if (f.tumbados > m) m = f.tumbados; }
  return w ? 6 : m;
}
function contraRenclot(gano, tumbados) {
  if (P.modo !== "tope" || P.reto) return ""; const s = suResultado(); if (s < 0) return "";
  const t = gano ? 6 : tumbados, mas = t > s;
  const txt = gano && s === 6 ? "<b>Renclot también le ganó hoy.</b> Estamos en paz." : gano && s < 6 ? `<b>Tú le ganas, y Renclot solo le tumbó ${s}.</b>` : mas ? `<b>¡Has superado a Renclot!</b> Él tumbó ${s}, tú ${t}.` : t === s ? `<b>Empate con Renclot.</b> Los dos le tumbasteis ${s}.` : s === 6 ? `<b>Renclot sí le ganó.</b> Tú, ${t}: te faltan ${6 - t}.` : `<b>Renclot tumbó ${s}.</b> Te quedas a ${s - t} de empatarle. Venga, que yo no soy tan bueno.`;
  if (mas) contar("supera-renclot");
  return `<span class="r-vsren${mas ? " gana" : ""}">${txt}${$("mi-short").hidden || $("mi-short").dataset.fijo ? "" : ` <a class="enlace" data-yt="renclot-vs" href="${esc($("mi-short").href)}" target="_blank" rel="noopener">${s === 6 ? "Mira mi vídeo" : "Míralo sufrir"}</a>`}</span>`;
}
// Logros nuevos con su momento (18/12, Pau): uno a uno, con su dibujo y su nombre, como al ganar una medalla
function medallas(logros) {
  if (!logros || !logros.length) return ""; const ver = logros.slice(0, 3), mas = logros.length - ver.length;
  return `<div class="r-medallas"><b>${logros.length === 1 ? "¡Logro nuevo!" : `¡${logros.length} logros nuevos!`}</b>${ver.map((l, k) => `<p style="--k:${k}"><img src="${sprite(l.e)}" alt=""><span><b>${esc(l.n)}</b><small>${esc(l.que)}</small></span><i>+${l.pb}</i></p>`).join("")}${mas > 0 ? `<small class="mas">Y ${mas} más en tu perfil.</small>` : ""}</div>`;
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
  d.innerHTML = `<h2>¿A quién se lo mandas?</h2>${imagen ? `<figure><img src="${URL.createObjectURL(imagen)}" alt="Tu carta"><figcaption>Mantén pulsada la imagen para guardarla.</figcaption></figure>` : ""}<div class="comparte-a">${[["WhatsApp", "https://wa.me/?text=" + t], ["Telegram", `https://t.me/share/url?url=${encodeURIComponent(enlace)}&text=${encodeURIComponent(texto.trim())}`], ...(EN_ANDROID && !imagen ? [] : [["X", "https://x.com/intent/post?text=" + t]])].map(([n, u], k) => `${k === 1 ? MAS : ""}<a class="boton${k ? "" : " oro"}" href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join("")}</div><p class="comparte-nota" id="comparte-nota" role="status"></p>
    ${copiaImg ? '<button type="button" class="boton" id="comparte-img">Copiar la imagen</button>' : ""}<button type="button" class="enlace" id="comparte-copia">Copiar el mensaje</button><button type="button" class="enlace" data-cierra>Cerrar</button>`;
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
  const sig = r.seguidos + 1, premio = r.seguidos < 3 && !c.tiene("s103") ? { en: 3 - r.seguidos, que: "León de Diamante y Maya de Perla, solo para los que vuelven", ver: ent(103, 1) + ent(104, 1) } : r.dia < 7 && !c.tiene("s95") ? { en: 7 - r.dia, que: "León y Maya de viaje", ver: ent(95, 1) + ent(96, 1) } : null;
  return `<div class="r-racha"><ol>${PREMIO_RACHA.map((_, k) => `<li>${k < r.dia ? ballDe(c.lleva.p) : `<img class="bola" src="img/platino/ball.png" alt="">`}</li>`).join("")}</ol>
    <p><b>${r.seguidos === 1 ? "Primer día de racha" : `Llevas ${r.seguidos} días seguidos`}</b>${cuandoHayEquipo()} Vuelve y son ${sig}: +${PREMIO_RACHA[r.dia % 7]} PB.</p>
    ${premio ? `<p class="r-racha-premio"><span>${premio.ver}</span>Te ${premio.en === 1 ? "falta 1 día" : `faltan ${premio.en} días`} para ${premio.que}.</p>` : ""}</div>`;
}
// ---------- la meta del día, entre todos (Pau, 17/12): está en app.js, que la necesitan el ranking y la tienda ----------
function contarPalizas() {
  const por = new Map(); let todas = 0;
  // 19/12 (Pau): suman los combates de Renclot y de Aleatorio, derrotas y victorias (Pau, 19/12 22:40); «todas» (premio de los primeros días) sigue solo con Renclot
  for (const f of RANKING) if ((f.modo === "tope" || f.modo === "aleatorio") && (f.evento === "derrota" || f.evento === "victoria")) { por.set(f.fecha, (por.get(f.fecha) || 0) + f.n); if (f.modo === "tope" && f.evento === "derrota") todas += f.n; }
  if (VIVO) for (const [f, , p, d] of VIVO.dias) { por.set(f, p); if (!PARTES.has(f)) todas += d; }      // 22/12: los días cerrados vienen sumados del servidor
  if (todas >= 50000) ALMACEN.setItem("reto-cintia-meta-82", "1");      // los de la tele: se ganaron con las palizas de los primeros días
  PALIZAS_POR = por; META_DIA = metaDe(hoy);      // 18/12: la de hoy sale de las palizas de ayer
  for (const [f, n] of por) if (n >= metaDe(f)) ALMACEN.setItem("reto-cintia-meta-" + f, "1");
  PALIZAS = por.get(hoy) || 0;
  const d = $("meta-todos"), premio = premioDe(DIA.dia); d.hidden = !premio; if (!premio) return;
  const [skins, quien, titulo] = premio, hecha = metaHecha(hoy), tuyo = hecha && miClub().tiene("s" + skins[0]);
  d.innerHTML = `<span class="meta-quien">${skins.map((s) => ent(s, 2)).join("")}</span><div><h2>${hecha ? "¡Conseguido entre todos!" : titulo}</h2>
    <p>Hoy, <b>${miles(PALIZAS)}</b>${hecha ? "" : ` de ${miles(META_DIA)}`} palizas. ${tuyo ? `Ya tienes ${aQuien(quien)}.` : hecha ? `Acaba un combate hoy y te llevas ${aQuien(quien)}.` : `Si llegamos, os lleváis ${aQuien(quien)}.`}</p>
    <span class="barra-meta"><i style="width:${Math.min(100, PALIZAS / META_DIA * 100)}%"></i></span>
    <p class="nota">${tuyo ? `<a href="#club">Ponérmelo</a>. ` : `Solo para quien acabe un combate hoy. ${hecha ? "" : "Perder también suma. "}`}Con el próximo equipo, otro premio.</p></div>`;
}
// La de Instagram (Pau, 17/12): para todos, en tres escalones. El número va en insta.json, que se cambia a mano. Los dibujos (img/reto/1.png y 2.png) NO se suben
// hasta llegar a su escalón: lo que está en la web lo ve cualquiera.
let INSTA_N = 0;
const INSTA = [[1000, "La silueta del próximo rival"], [5000, "Quién es el próximo rival"], [10000, "El reto contra él"]];
async function metaInsta() {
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
function resumenDerrota(tumbados) {
  const p = sinSesion() || miPuesto(false) || puntosSolos() || porDelante(comoVas(false, tumbados)), q = P.premio, c = miClub(), r = c.racha;
  const filas = [p ? `<div class="r-m-puesto"><b>${p.grande}</b><span>${p.texto.replace(/ en modo [A-Za-zÁ-ú]+/, "")}</span></div>` : "",
    q && q.total ? `<div class="r-m-pb"><b>+${q.total} PB</b><span>Tienes ${miles(q.saldo)}.</span></div>` : "",
    esCasi(false, tumbados) ? `<div class="r-m-casi"><b>A ${6 - tumbados}</b><span>de ganarle. <button type="button" class="enlace" id="r-casi">Compartir mi carta</button></span></div>` : "",
    q && q.racha && r.hechoHoy ? `<div class="r-m-racha"><span class="r-pips" aria-hidden="true">${PREMIO_RACHA.map((_, k) => `<img src="img/platino/ball.png" alt=""${k < r.dia ? "" : ' class="falta"'}>`).join("")}</span><span>${r.seguidos === 1 ? "Día 1 de racha" : `${r.seguidos} días seguidos`}. Con el próximo equipo, +${PREMIO_RACHA[r.dia % 7]} PB.</span></div>` : ""];
  return `<div class="r-marcador">${cartelResumen(false)}${filas.join("")}</div>${medallas(q && q.logros)}`;
}
metaInsta().catch(() => {});      // sin insta.json no se enseña nada
const palizaNumero = () => { const p = premioDe(DIA.dia); return p && PALIZAS && PALIZAS < META_DIA ? `Tu paliza también suma: hoy faltan ${miles(META_DIA - PALIZAS)} para ${p[1]}. ` : ""; };
// En la portada, si vuelves
function rachaPortada() {
  const r = miClub().racha, p = document.querySelector(".jugar-ya > p:last-child"); if (!p) return;
  const c = miClub();
  const va = typeof laCuenta === "function" && CUENTAS, cta = va && laCuenta(), invitado = va && new URLSearchParams(location.search).get("liga");
  if (!c.dias) { p.innerHTML = (cta ? "" : invitado ? "Para jugar no hace falta cuenta. Para la liga, sí. " : "Sin instalar nada y sin cuenta. ") + 'Empiezas en modo Renclot, el más bestia. <a href="#rapido">Ver los otros tres</a>'; return; }
  // 27/12: a quien ya ha jugado hoy en modo Renclot se le dice cómo va
  if (r.seguidos && r.hechoHoy) {
    const de = (q) => ALMACEN.getItem(`reto-cintia-${q}-${hoy}-rapido-tope`), n = Number(de("intentos") || 0), van = r.seguidos > 1 ? `Llevas ${r.seguidos} días seguidos. ` : "";
    if (de("gano") === "1") { p.textContent = `${van}Hoy ya le has ganado. ${cuandoHayEquipo()}`; return; }
    if (n) { p.textContent = `${van}Hoy, ${Number(de("mejor") || 0)} de 6 en ${n} ${n === 1 ? "intento" : "intentos"}.`; return; }
  }
  p.textContent = !r.seguidos ? (c.mejorRacha > 1 ? `Se te cortó la racha. Acaba un combate hoy y empiezas otra: +${PREMIO_RACHA[0]} PB.` : `Ya hay otro equipo. Acaba un combate hoy y empiezas racha: +${PREMIO_RACHA[0]} PB.`) : r.hechoHoy ? (r.seguidos > 1 ? `Llevas ${r.seguidos} días seguidos. Hoy ya cuenta.` : "Hoy ya cuenta para tu racha.") : `Llevas ${r.seguidos} ${r.seguidos === 1 ? "día" : "días seguidos"}. Acaba un combate hoy y son ${r.seguidos + 1}.`;
}
if (DIA) rachaPortada();
