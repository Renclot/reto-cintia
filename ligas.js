// Reto Cintia · Ligas con los colegas (17/12): un ranking solo vuestro, con el equipo del día en modo Renclot. Se entra con un enlace y con cuenta (Pau, 17/12).
// El servidor solo guarda quién está en cada liga (servidor\ligas.js). Los resultados salen del mismo ranking de todos (FILAS_DE).
"use strict";
const LIGAS_MIAS = "reto-cintia-ligas", LIGA_URL = new URLSearchParams(location.search).get("liga");
const misLigas = () => leeJSON(LIGAS_MIAS) || [], guardaLigas = (l) => ALMACEN.setItem(LIGAS_MIAS, JSON.stringify(l));
Object.assign(PEGAS, { liga: "Esa liga ya no existe. Pide el enlace otra vez.", "liga-nombre": "El nombre de la liga, de 3 a 24 letras o números.", "liga-llena": "Esa liga está llena: caben 50.", "liga-muchas": "Ya estás en 10 ligas. Sal de alguna.", "liga-fuera": "Te han sacado de esa liga. Háblalo con quien la creó.", "liga-llave": "Eso solo puede hacerlo quien creó la liga.", "liga-suyas": "Ya está en 10 ligas. Tiene que salir de alguna.", "liga-nadie": "Ya no está en la lista de expulsados.", "liga-codigo": "Tu entrenador ya es de otra cuenta. Entra con esa." });
let ligaVista = "", ligaCuando = "hoy", ligaPide = false, ligaSaca = false, ligaEchados = null, ligaBorrador = null, ligasT = 0, ligaSeguro = 0;
const laLiga = () => { const l = misLigas(); return l.find((x) => x.codigo === ligaVista) || l[0] || null; };
const enlaceLiga = (l) => `${WEB}liga.html?liga=${l.codigo}`;

// ---------- hablar con el servidor ----------
async function pideLiga(ruta, mas) { const c = laCuenta(); if (!c || !c.ficha) throw new Error("sesion"); return pide(ruta, mas, { ficha: c.ficha }); }
// Sin sesión (o si ha caducado), primero la cuenta y después, solo, lo que se había pedido
async function conSesion(s, f, mal) {
  return conCuenta(s, async () => { try { await f(); } catch (e) { if (e.message !== "sesion") return mal(e); caducada((laCuenta() || {}).ficha); conCuenta(s, () => conSesion(s, f, mal)); } });
}
const PIDE_CUENTA = "Hace falta cuenta: nombre y contraseña, sin correo.", faltaCuenta = () => { const c = laCuenta(); return !c || !c.ficha; };
function apuntaLiga(r) {
  const l = misLigas(), k = l.findIndex((x) => x.codigo === r.codigo), x = { ...(l[k] || {}), codigo: r.codigo, nombre: r.nombre, creador: r.creador, gente: r.gente, publica: !!r.publica, vista: r.vista, ...(r.echados !== undefined ? { echados: r.echados } : {}) };
  if (k < 0) l.push(x); else l[k] = x;
  guardaLigas(l);
}
const quitaLiga = (codigo) => { guardaLigas(misLigas().filter((x) => x.codigo !== codigo)); if (ligaVista === codigo) ligaVista = ""; };
async function traerLigas(ya) {                        // quién ha entrado o salido; como mucho, una vez por minuto
  if (!CUENTAS || (!ya && Date.now() - ligasT < 60000)) return; ligasT = Date.now();
  const c = laCuenta(); let codigos = misLigas().map((x) => x.codigo), echados = null;
  if (c && c.ficha) try { const m = await pide("ligas-mias", {}, { ficha: c.ficha }); codigos = [...new Set([...codigos, ...m.ligas])]; echados = m.echados || {}; } catch (e) {}      // las de tu otro móvil
  if (!codigos.length) return;
  await Promise.all(codigos.map(async (codigo) => {
    try { const r = await pide("liga", { codigo }); if (r.gente.some(([j]) => j === idJugador())) apuntaLiga({ ...r, ...(echados ? { echados: echados[codigo] || 0 } : {}) }); else quitaLiga(codigo); }
    catch (e) { if (e.message === "liga") quitaLiga(codigo); }
  }));
  verLigas();
}

// ---------- la tabla ----------
function diasTope(quien, m = conRival("tope")) {                             // sus días en modo Renclot; lo tuyo, con lo de este navegador, que va por delante
  const s = new Map(); for (const [f, d] of casillas(FILAS_DE.get(quien) || [])) if (d[m]) s.set(f, d[m]);
  if (quien === idJugador()) for (const [f, d] of Object.entries(loMio().dias)) if (d[m]) { const a = s.get(f), x = d[m]; s.set(f, a ? { i: Math.max(a.i, x.i), v: a.v || x.v, m: Math.max(a.m, x.m), iv: a.v ? a.iv : x.iv, z: a.z || x.z || 0 } : x); }
  return s;
}
// 31/12 (Pau): las ligas son de toda la página, no de un rival. Cuenta una victoria al día contra cada uno en modo Renclot: tres como mucho por persona
const TRES_TOPES = ["tope", "tope2", "tope3"], victorias = (n) => `${miles(n)} ${n === 1 ? "victoria" : "victorias"}`, LOS_RIVALES = "Cintia, Rojo y Máximo";
function tablaLiga(l, cuando) {
  const semana = semanaDe(hoy);
  return l.gente.map(([quien, mote]) => {
    const filas = FILAS_DE.get(quien) || [], nombre = quien === idJugador() ? nombreGuardado() || mote : partir((filas.findLast ? filas.findLast((f) => partir(f.jugador)[0]) : filas.filter((f) => partir(f.jugador)[0]).pop() || { jugador: "" })?.jugador || "")[0] || mote;
    const r = { quien, nombre, jugo: false, gano: 0, tumba: 0, intentos: 0, vivos: 0, caras: [-1, -1, -1] }, dias = new Set();
    TRES_TOPES.forEach((m, k) => { for (const [f, x] of diasTope(quien, m)) if (cuando === "hoy" ? f === hoy : semanaDe(f) === semana) {
      if (x.m < 0 && !x.v) { r.intentos += x.i; continue; }
      r.jugo = true; r.gano += x.v ? 1 : 0; r.tumba += x.v ? 6 : x.m; r.intentos += x.v && x.iv ? x.iv : x.i; r.vivos += x.v && x.z || 0; dias.add(f); r.caras[k] = Math.max(r.caras[k], x.v ? 6 : x.m);
    } }); r.dias = dias.size; return r;
  }).sort((a, b) => b.gano - a.gano || b.jugo - a.jugo || b.tumba - a.tumba || a.intentos - b.intentos || b.vivos - a.vivos);
}
const comoVa = (r) => (r.gano ? `lleva ${victorias(r.gano)}` : r.tumba ? `ha tumbado a ${r.tumba}` : "no ha tumbado a nadie");
function filaLiga(r, n, l) {
  const v = clubDeOtro(r.quien).lleva, yo = r.quien === idJugador(), deHoy = ligaCuando === "hoy";
  const que = !r.jugo ? (deHoy ? (r.intentos ? "Con el combate a medias" : "Hoy no ha dado señales") : "Esta semana, ni un combate") : deHoy ? `${r.gano === 3 ? "Los tres, a casa" : r.gano ? victorias(r.gano) : r.tumba ? `Ha tumbado a ${r.tumba}` : "No ha tumbado a nadie"}` : `${r.dias} ${r.dias === 1 ? "día" : "días"}, ${miles(r.tumba)} ${r.tumba === 1 ? "tumbado" : "tumbados"}`;
  return `<li class="fila${yo ? " yo" : ""}"><span class="pos">${r.jugo ? n + 1 : ""}</span><span class="cara">${ent(+v.s, 2)}</span><div><b class="${colorDe(v)}">${coronaDe(r.quien)}${esc(r.nombre)}</b><small>${que}</small></div>${ligaSaca && !yo ? `<button type="button" class="enlace" data-liga="saca" data-quien="${r.quien}" aria-label="Sacar a ${esc(r.nombre)}">Sacar</button>`
    : deHoy ? `<span class="li-tres" role="img" aria-label="${r.caras.map((x, k) => `${CONTRAS[k + 1].n}: ${x === 6 ? "ganado" : x < 0 ? "sin jugar" : `${x} de 6`}`).join(". ")}">${r.caras.map((x, k) => `<i class="${x === 6 ? "si" : x < 0 ? "no" : "va"}"><img src="img/vs/cara_${k + 1}.png" alt="">${x > 0 && x < 6 ? `<em>${x}</em>` : ""}</i>`).join("")}</span>` : r.jugo ? `<span class="liga-v"><strong>${miles(r.gano)}</strong>${r.gano === 1 ? "victoria" : "victorias"}</span>` : ""}</li>`;
}
const opcion = (n, v, t, si) => `<label><input type="radio" name="${n}" value="${v}"${si ? " checked" : ""}><span>${t}</span></label>`;
function verLigas() {
  const s = $("liga"); s.hidden = !CUENTAS || !hoy; if (s.hidden) return;
  const f = $("liga-form"); if (f && ligaPide && f.contains(document.activeElement)) return;      // está rellenándolo
  const todas = misLigas(), l = laLiga();
  miLigaPortada(l); if (l && ligaCerca && VIVO && !PARTES.has("ropa")) traeDias("ropa");      // la ropa de quien hoy no ha jugado
  if (!l && !ligaPide) { s.innerHTML = `<h2>Monta una liga con tus colegas</h2><p>Un ranking solo vuestro. Cada día podéis ganar a ${LOS_RIVALES}, y cada victoria en modo Renclot suma. Quien pierda, que invite a algo.</p><button type="button" class="boton oro" data-liga="otra">Montar una liga</button>`; return; }
  if (!l || ligaPide) {
    s.innerHTML = `<h2>${l ? "Otra liga" : "Monta una liga con tus colegas"}</h2><p>Un ranking solo vuestro. Cada día podéis ganar a ${LOS_RIVALES}, y cada victoria en modo Renclot suma. Quien pierda, que invite a algo.</p>
      <form id="liga-form" class="liga-form"><label for="liga-nombre">Nombre de la liga</label><div><input id="liga-nombre" class="campo" maxlength="24" placeholder="Los de clase" value="${esc(ligaBorrador ? ligaBorrador.nombre : "")}" autocomplete="off" enterkeyhint="go"></div>
      <fieldset class="liga-tipo"><legend class="oculto">Quién puede entrar</legend><label><input type="radio" name="liga-tipo" value="0"${ligaBorrador && ligaBorrador.publica ? "" : " checked"}><span><b>Privada</b>Sale en el ranking, pero solo entra quien tenga tu enlace.</span></label><label><input type="radio" name="liga-tipo" value="1"${ligaBorrador && ligaBorrador.publica ? " checked" : ""}><span><b>Pública</b>Entra quien quiera, desde el ranking de ligas.</span></label></fieldset><button class="boton oro">Crear la liga</button>${faltaCuenta() ? `<p class="nota">${PIDE_CUENTA}</p>` : ""}</form>
      <p class="estado mal" id="liga-mal" role="alert"></p>${l ? `<button type="button" class="enlace" data-liga="volver">Volver a mi liga</button>` : ""}`;
    return;
  }
  const mia = l.creador === idJugador();
  s.innerHTML = `<div class="rk-cabeza"><h2>${esc(l.nombre)}</h2><fieldset class="rk-cuando"><legend class="oculto">Cuándo</legend>${opcion("liga-cuando", "hoy", "Hoy", ligaCuando === "hoy")}${opcion("liga-cuando", "semana", "Esta semana", ligaCuando !== "hoy")}</fieldset></div>
    ${todas.length > 1 ? `<fieldset class="rk-modos liga-cual"><legend class="oculto">Qué liga</legend>${todas.map((x) => opcion("liga-cual", x.codigo, esc(x.nombre), x === l || x.codigo === l.codigo)).join("")}</fieldset>` : ""}
    <ol id="liga-filas">${!RANKING.length && !VIVO ? `<li class="nadie" role="status">${$("rk-nada").hidden ? "Un momento" : "El ranking no ha cargado. Prueba en un minuto."}</li>` : ligaCuando !== "hoy" && !hayDias("liga") ? (traeDias("liga"), `<li class="nadie" role="status">${UN_MOMENTO()}</li>`) : tablaLiga(l, ligaCuando).map((r, n) => filaLiga(r, n, l)).join("")}</ol>
    <p class="nota">${l.gente.length < 2 ? "Aquí no hay nadie más todavía. Pasa el enlace por el grupo." : ligaCuando === "hoy" ? `Una victoria al día contra cada uno, en modo Renclot: tres como mucho. Si hay empate, quien más haya tumbado. Se pone a cero a las ${horaAqui().hora}.` : "Vuestras victorias en modo Renclot contra los tres. Cada domingo a las 19:00 se empieza de cero. Si hay empate, quien más haya tumbado."} ${l.publica ? "Liga pública: entra quien quiera." : "Liga privada: solo se entra con vuestro enlace."}</p>
    ${mia && ligaEchados && ligaEchados.codigo === l.codigo && ligaEchados.lista.length ? `<ul class="liga-echados" aria-label="Expulsados">${ligaEchados.lista.map(([j, mote]) => `<li><b>${esc(mote)}</b><button type="button" class="enlace" data-liga="vuelve" data-quien="${j}" aria-label="Readmitir a ${esc(mote)}">Readmitir</button></li>`).join("")}</ul>` : ""}
    <p class="estado mal" id="liga-mal" role="alert"></p>
    <div class="liga-pie"><button type="button" class="boton oro" data-liga="invita">Invitar a mis colegas</button>
    ${mia ? `<button type="button" class="enlace" data-liga="publica">${l.publica ? "Hacerla privada" : "Hacerla pública"}</button>` : ""}<button type="button" class="enlace" data-liga="otra">Crear otra</button>${mia && l.gente.length > 1 ? `<button type="button" class="enlace" data-liga="quitar">${ligaSaca ? "Ya está" : "Sacar a alguien"}</button>` : ""}${mia && l.echados ? `<button type="button" class="enlace" data-liga="echados" aria-expanded="${!!ligaEchados}">${ligaEchados ? "Cerrar expulsados" : "Readmitir a alguien"}</button>` : ""}<button type="button" class="enlace" data-liga="salir">Salir de la liga</button></div>`;
}
let ligaCerca = false; if (window.IntersectionObserver) { const o = new IntersectionObserver((v) => { if (v.some((x) => x.isIntersecting)) { o.disconnect(); ligaCerca = true; verLigas(); } }, { rootMargin: "300px" }); o.observe($("liga")); }
// En la portada, cómo vas en tu liga
function miLigaPortada(l) {
  const p = $("mi-liga"); p.hidden = true; if (!l || l.gente.length < 2 || !RANKING.length) return;
  const t = tablaLiga(l, "hoy"), n = t.findIndex((r) => r.quien === idJugador()), yo = t[n]; if (!yo) return; const otro = n ? t[n - 1] : t[1];
  const que = !yo.jugo ? (!t[0].jugo ? "hoy nadie ha jugado todavía. Ve tú primero." : `${esc(t[0].nombre)} ${comoVa(t[0])}. Tú, nada todavía.`) : n ? `vas ${n + 1}.º de ${t.length}. ${esc(otro.nombre)} ${comoVa(otro)}.` : "vas en cabeza.";
  p.innerHTML = `En <a href="#liga">«${esc(l.nombre)}»</a>, ${que}`; p.hidden = false;
}
const malLiga = (t) => { const m = $("liga-mal"); if (m) m.textContent = t; };
async function conLiga(b, f) { if (b.disabled) return; const t = b.textContent; b.disabled = true; malLiga(""); try { await conSesion({ que: "liga", titulo: "Entra y sigue con tu liga" }, f, (e) => malLiga(pega(e))); } finally { b.disabled = false; if (b.textContent === "Un momento") b.textContent = t; } }
function invitarLiga(l, b) {
  const yo = tablaLiga(l, "hoy").find((r) => r.quien === idJugador()), van = yo && yo.gano > 2 ? "Yo hoy les he ganado a los tres. A ver quién me iguala." : yo && yo.gano ? `Yo hoy llevo ${victorias(yo.gano)} de 3. ¿Quién da más?` : `A ver quién gana más combates contra ${LOS_RIVALES}.`;
  contar("liga-invitar"); return compartir(`Liga «${l.nombre}», en la web de Renclot\nEl mismo equipo para todos. ${van}\n`, enlaceLiga(l), b, "liga-invitada");
}
async function crearLiga(b) {
  const nombre = $("liga-nombre").value.replace(/\s+/g, " ").trim(); if (nombre.length < 3 || /[^\p{L}\p{N}_ .\-]/u.test(nombre)) { malLiga(PEGAS["liga-nombre"]); return $("liga-nombre").focus(); }
  if (b.disabled) return; b.disabled = true; malLiga(""); try { await montaLiga({ nombre, publica: $("liga").querySelector("[name=liga-tipo]:checked").value === "1" }); } finally { b.disabled = false; }
}
async function montaLiga(x) {
  ligaBorrador = x; const mal = (e) => { if (e.message === "liga-muchas") ligaBorrador = null; ligaPide = true; document.activeElement.blur(); verLigas(); malLiga(pega(e)); $("liga").scrollIntoView({ block: "start" }); };
  await conSesion({ que: "crear", titulo: `Crea tu cuenta y montamos «${x.nombre}»`, ...x }, async () => { const r = await pideLiga("liga-crear", x); apuntaLiga(r); contar("liga-nueva"); ligaBorrador = null; ligaVista = r.codigo; document.activeElement.blur(); irALiga(); }, mal);
}

// ---------- ranking de ligas: todas, públicas y privadas, por los días que los suyos le han ganado en modo Renclot. En las públicas se entra; en las privadas se mira quién hay (Pau, 17/12) ----------
let ligaFallo = "", ligaMirada = null;                                  // { vista, gente }: la que está desplegada
const ganadosTope = (quien) => TRES_TOPES.reduce((n, m) => n + [...diasTope(quien, m).values()].filter((x) => x.v).length, 0);
// El servidor manda aparte las victorias contra cada rival (4.ª, 6.ª y 7.ª cifra): el ranking de ligas es la suma
const ligasTodas = () => (LIGAS_PUB || []).map(([v, n, s, w1, c, w2 = 0, w3 = 0]) => [v, n, s, w1 + w2 + w3, c]).sort((a, b) => b[3] - a[3] || b[2] - a[2]);
function verRankingLigas() {
  const mias = new Map(misLigas().map((l) => [l.vista, l])), todas = ligasTodas(), hasta = rkTodos ? 200 : 10;
  const gente = () => `<li class="liga-gente" id="liga-mirada">${!ligaMirada.gente ? `<p role="status">${ligaMirada.mal || "Un momento"}</p>` : !hayDias("todo") ? (traeDias("todo"), `<p role="status">${UN_MOMENTO()}</p>`) : `<ul>${ligaMirada.gente.map(([j, mote]) => [mote, ganadosTope(j)]).sort((a, b) => b[1] - a[1]).map(([mote, v]) => `<li><b>${esc(mote)}</b><span>${v} ${v === 1 ? "victoria" : "victorias"}</span></li>`).join("")}</ul>`}</li>`;
  const fila = ([vista, nombre, son, v, codigo], n) => {
    const mia = mias.get(vista), abierta = !!ligaMirada && ligaMirada.vista === vista, cuantos = `${son} ${son === 1 ? "persona" : "personas"}`, mira = (t, aria) => `<button type="button" class="enlace" data-mira="${vista}" aria-expanded="${abierta}" aria-label="${aria} ${esc(nombre)}">${t}</button>`;
    return `<li class="fila liga-r${mia ? " mia" : ""}"><span class="pos">${n + 1}</span><div><b>${esc(nombre)}</b><small>${codigo && !mia ? mira(cuantos, `${cuantos}. Ver quién está en`) : cuantos}${codigo ? "" : ", privada"}</small></div><span class="liga-v"><strong>${miles(v)}</strong>${v === 1 ? "victoria" : "victorias"}</span>${mia ? `<button type="button" class="enlace" data-ver="${mia.codigo}" aria-label="Ver mi liga ${esc(nombre)}">Ver</button>` : !codigo ? mira(abierta ? "Cerrar" : "Ver", abierta ? "Cerrar" : "Ver quién está en") : son >= 50 ? "<small>Llena</small>" : `<button type="button" class="enlace" data-entrar="${codigo}" aria-label="Entrar en ${esc(nombre)}">Entrar</button>`}</li>${abierta ? gente() : ""}`;
  };
  $("ranking-filas").innerHTML = (ligaFallo ? `<li class="nadie mal" role="alert">${esc(ligaFallo)}</li>` : "") + (todas.map((l, n) => [l, n]).filter(([l, n]) => n < hasta || mias.has(l[0])).map(([l, n]) => fila(l, n)).join("") || `<li class="nadie">${LIGAS_PUB ? (laLiga() ? "Aquí van a salir todas las ligas." : "Todavía no hay ninguna liga. Monta la primera y vas en cabeza.") : "El ranking de ligas no ha cargado. Prueba en un minuto."}</li>`);
  const l = laLiga(), n = l ? todas.findIndex((x) => x[0] === l.vista) : -1;      // la tuya, siempre a la vista
  $("ranking-cuantos").innerHTML = !l ? `<button type="button" class="boton oro" data-monta>Montar una liga</button>` : `<span class="rk-mia"><b>${esc(l.nombre)}</b><span>${n < 0 ? "Tu liga sale aquí en un minuto." : `Tu liga va ${n + 1}.ª de ${todas.length}.`}</span><span class="rk-mia-pie"><button type="button" class="boton" data-ver="${l.codigo}">Ver mi liga</button><button type="button" class="enlace" data-monta>Crear otra</button></span></span>`;
  $("ranking-nota").textContent = `Suma las victorias de todos los de la liga contra ${LOS_RIVALES} en modo Renclot, una al día por persona y rival. Caben 50 por liga. En las públicas entra quien quiera; en las privadas, quien tenga el enlace.`;
  vestirBoton(); $("ranking-mas").hidden = todas.length <= 10; $("ranking-mas").textContent = rkTodos ? "Ver solo las 10 primeras" : `Ver ${todas.length > 200 ? "las 200 primeras" : `las ${todas.length}`}`;
}
async function mirarLiga(vista) {
  const pinta = () => { verRankingLigas(); $("ranking-filas").querySelector(`[data-mira="${vista}"]`)?.focus({ preventScroll: true }); };
  if (ligaMirada && ligaMirada.vista === vista) { ligaMirada = null; return pinta(); }
  const m = ligaMirada = { vista }; ligaFallo = ""; pinta(); contar("liga-mirada");
  try { m.gente = (await pide("liga-mira", { vista })).gente; } catch (e) { m.mal = pega(e); } if (ligaMirada === m && document.querySelector("input[name=rk-cuando]:checked").value === "ligas") pinta();
}
const irALiga = (pide) => { ligaPide = !!pide; verLigas(); $("liga").scrollIntoView({ block: "start" }); if (pide) $("liga-nombre").focus({ preventScroll: true }); };
async function entrarPublica(codigo, nombre, b) {
  if (b && b.disabled) return; if (b) b.disabled = true; ligaFallo = "";
  try { await conSesion({ que: "publica", titulo: `Crea tu cuenta y entra en «${nombre}»`, codigo, nombre }, async () => { apuntaLiga(await pideLiga("liga-unir", { codigo })); ligaVista = codigo; contar("liga-publica-unido"); irALiga(); if (RANKING.length) verRanking(); },
    (e) => { ligaFallo = pega(e); document.querySelector("input[name=rk-cuando][value=ligas]").checked = true; if (RANKING.length) verRanking(); else verRankingLigas(); $("ranking").scrollIntoView({ block: "start" }); }); } finally { if (b) b.disabled = false; }
}
$("ranking").addEventListener("click", (e) => { const b = e.target.closest("[data-entrar], [data-ver], [data-monta], [data-mira]"); if (!b) return; if (b.dataset.entrar) entrarPublica(b.dataset.entrar, (LIGAS_PUB.find((x) => x[4] === b.dataset.entrar) || [])[1] || "la liga", b); else if (b.dataset.mira) mirarLiga(b.dataset.mira); else if (b.dataset.ver) { ligaVista = b.dataset.ver; irALiga(); } else irALiga(true); });
$("ranking").addEventListener("change", () => { ligaFallo = ""; }, true);
if (!CUENTAS) $("rk-ligas").hidden = true;

// ---------- al acabar un combate ----------
function cartelLiga() {
  if (!CUENTAS || baseDe(P.modo) !== "tope" || conSuEquipo()) return ""; const l = laLiga();
  if (!l) return `<div class="r-liga"><p><b>¿Cuál de tus colegas aguanta más?</b>Monta una liga y lo veis cada día con el mismo equipo.</p><button type="button" class="boton linea" data-liga="monta">Montar una liga</button></div>`;
  const t = tablaLiga(l, "hoy"), n = t.findIndex((r) => r.quien === idJugador()), yo = t[n]; if (!yo) return "";
  const otro = n ? t[n - 1] : t[1], igual = otro && ["gano", "tumba", "intentos", "vivos"].every((k) => otro[k] === yo[k]);
  const que = t.length < 2 ? "No hay nadie más todavía. Así es fácil ir en cabeza." : n ? igual ? `Empate con ${esc(otro.nombre)}. A ver quién lo rompe.` : `${esc(otro.nombre)} te saca ventaja: ${comoVa(otro)}${otro.gano !== yo.gano ? "" : otro.tumba !== yo.tumba ? (yo.gano ? " y ha tumbado a más" : "") : otro.intentos !== yo.intentos ? " en menos intentos" : " y con más en pie"}.` : !otro.jugo ? "Y los demás, sin dar señales. Pícales un poco." : `Te sigue ${esc(otro.nombre)}, que ${comoVa(otro)}.`;
  return `<div class="r-liga"><p><b>${t.length < 2 ? esc(l.nombre) : `En «${esc(l.nombre)}» vas ${n + 1}.º de ${t.length}`}</b>${que}</p><button type="button" class="boton linea" data-liga="pica">${t.length < 2 ? "Invitar a mis colegas" : "Picar a la liga"}</button></div>`;
}
function tocaCartelLiga(e) {
  const b = e.target.closest(".r-liga [data-liga]"); if (!b) return;
  if (b.dataset.liga === "pica") return invitarLiga(laLiga(), b);
  contar("liga-desde-final"); cerrarRapido(); setTimeout(() => irALiga(true), 100);
}

// ---------- has entrado con el enlace de una liga ----------
async function pintarInvita(sigue) {
  const codigo = (LIGA_URL || "").toLowerCase(), c = $("liga-caja"), b = $("liga-ir"), di = (q, t, boton) => { $("liga-quien").textContent = q; $("liga-texto").textContent = t; b.textContent = boton; b.hidden = !boton; c.hidden = false; };
  if (!CUENTAS || !codigo) return;
  contar("liga-abierta"); let r;
  try { r = await pide("liga", { codigo }); } catch (e) { return di("No encuentro esa liga", pega(e), ""); }
  const dentro = r.gente.some(([j]) => j === idJugador()), jugar = () => { b.onclick = () => { if (combateGuardado()) seguirCombate(); else empezarRapido(); }; };
  if (dentro) { ligaVista = codigo; apuntaLiga(r); verLigas(); return; }
  const n = r.gente.map((x) => x[1]), quienes = n.length < 3 ? n.join(" y ") : `${n.slice(0, 2).join(", ")} y ${n.length - 2} más`;
  di(`Te esperan en «${r.nombre}»`, `${quienes || "Nadie"} ya ${n.length > 1 ? "están" : "está"} dentro. Un ranking solo vuestro, con el mismo equipo cada día. A ver quién gana más combates.${faltaCuenta() ? ` ${PIDE_CUENTA}` : ""}`, "Entrar en la liga"); $("ir-rapido").className = "boton linea"; document.body.classList.add("con-reto", "con-liga");
  const entrar = async () => {
    if (b.disabled) return; b.disabled = true; $("liga-aviso").textContent = "";
    try { await conSesion({ que: "enlace", titulo: `Crea tu cuenta y entra en «${r.nombre}»` }, async () => { const x = await pideLiga("liga-unir", { codigo }); apuntaLiga(x); ligaVista = codigo; contar("liga-unido"); verLigas(); history.replaceState(history.state, "", location.pathname + location.hash); di(`Ya estás en «${x.nombre}»`, `Ahora, a ganar combates: valen contra ${LOS_RIVALES}. Tu liga la tienes en la pestaña Ranking.`, "Jugar ya"); $("ir-rapido").hidden = true; jugar(); }, (e) => { $("liga-aviso").textContent = pega(e); }); } finally { b.disabled = false; }
  };
  b.onclick = entrar; if (sigue) entrar();
}
$("liga").addEventListener("submit", (e) => { e.preventDefault(); crearLiga(e.target.querySelector("button")); });
$("liga").addEventListener("change", (e) => { if (e.target.name === "liga-cuando") ligaCuando = e.target.value; else if (e.target.name === "liga-cual") { ligaVista = e.target.value; ligaSaca = false; ligaEchados = null; } else return; const q = `input[name=${e.target.name}]:checked`; verLigas(); $("liga").querySelector(q)?.focus({ preventScroll: true }); });
$("liga").addEventListener("click", (e) => {
  const b = e.target.closest("[data-liga]"), l = laLiga(); if (!b) return; const q = b.dataset.liga;
  if (q === "invita") invitarLiga(l, b);
  else if (q === "otra" || q === "volver") { ligaPide = q === "otra"; verLigas(); if (ligaPide) $("liga-nombre").focus(); }
  else if (q === "publica") conLiga(b, async () => { const r = await pideLiga("liga-publica", { codigo: l.codigo, publica: !l.publica }); if (r.codigo !== l.codigo) quitaLiga(l.codigo); apuntaLiga(r); ligaVista = r.codigo; contar(l.publica ? "liga-privada" : "liga-publica"); verLigas(); if (RANKING.length) verRanking(); setTimeout(verMarcador, 65000); });
  else if (q === "quitar") { ligaSaca = !ligaSaca; ligaEchados = null; verLigas(); }
  else if (q === "echados" && ligaEchados) { ligaEchados = null; verLigas(); }
  else if (q === "echados" || q === "vuelve") conLiga(b, async () => {      // readmitir, con un toque: si era un error, se saca otra vez
    const r = await pideLiga("liga-readmitir", { codigo: l.codigo, ...(q === "vuelve" ? { quien: b.dataset.quien } : {}) }); ligaSaca = false; ligaEchados = r.lista.length ? { codigo: l.codigo, lista: r.lista } : null; apuntaLiga(r); if (q === "vuelve") contar("liga-readmitido"); verLigas();
  });
  else if (!b.dataset.seguro) { b.dataset.seguro = Date.now(); b.removeAttribute("aria-label"); b.textContent = "¿Seguro? Toca otra vez"; clearTimeout(ligaSeguro); ligaSeguro = setTimeout(verLigas, 4000); }      // salir y sacar, con dos toques
  else if (Date.now() - b.dataset.seguro < 600) return;      // un doble toque sin querer no saca a nadie
  else { clearTimeout(ligaSeguro); conLiga(b, async () => { const r = await pideLiga("liga-salir", { codigo: l.codigo, ...(q === "saca" ? { quien: b.dataset.quien } : {}) }); if (q === "saca") apuntaLiga(r); else quitaLiga(l.codigo); verLigas(); }); }
});
$("r-hoja").addEventListener("click", tocaCartelLiga);
(function alLlegarElDia() { if (!hoy) return setTimeout(alLlegarElDia, 60); verLigas(); traerLigas(true);
  const s = CUENTAS && !faltaCuenta() ? loDeAntes() : null; pintarInvita(!!s && s.que === "enlace");      // ha iniciado sesión para una liga: seguimos por donde iba
  if (s && s.que === "crear") montaLiga({ nombre: s.nombre, publica: s.publica }); else if (s && s.que === "publica") entrarPublica(s.codigo, s.nombre);
})();
