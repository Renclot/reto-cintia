// Reto Cintia · La carta de victoria (17/12, idea de Pau: que dé ganas de enseñarla). 1080 × 1920, para historias. Todo son gráficos del juego.
// Con el equipo del día, los seis salen en silueta: quien la ve aún no ha jugado. En los modos al azar, a todo color.
const CARTA_W = 1080, CARTA_H = 1920, SUYOS = [442, 407, 468, 350, 448, 445];
function tenida(img, color, tapa = 1, w = img.width, h = img.height) {      // la misma imagen, bañada en un color
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = w; c.height = h; g.imageSmoothingEnabled = false;
  g.drawImage(img, 0, 0, w, h); g.globalCompositeOperation = "source-atop"; g.globalAlpha = tapa; g.fillStyle = color; g.fillRect(0, 0, w, h); return c;
}
// 18/12 (Pau): también al perder por poco (casi = los que le has tumbado, 4 o 5). Cambian el titular, el dato del medio y su equipo: los que siguen en pie, a color.
async function cartaVictoria({ modo, dia, intentos, veces = 0, nombre, equipo = [], secreto, son = null, deQuien = "", casi = 0, caidos = null, puesto = null }) {
  const c = document.createElement("canvas"), g = c.getContext("2d"), W = c.width = CARTA_W, H = c.height = CARTA_H, NOCHE = "#211629", ORO = "#ffe05a", { s, b, p, t, n: nc } = miClub().lleva;
  await Promise.all([document.fonts.load('40px "Platino"', "RENCLOT"), document.fonts.load('800 40px "Archivo"', "¿Le ganas?")]).catch(() => {});
  const [banda, cintia, hoja, bola, ball, ...resto] = await Promise.all([`img/club/${b === "azul" ? "am1" : b}.png`, "img/vs/cintia_hd.webp", "img/club/frente.webp?v=1232n", `img/club/ball_${p}.webp`, "img/platino/ball.png", ...equipo.map(sprite), ...SUYOS.map((x) => `img/cintia_equipo/${x}.png`)].map((x) => Promise.race([cargarImg(x), new Promise((ok) => setTimeout(ok, 4000, null))])));      // con mala red no se espera más
  const pokes = resto.slice(0, equipo.length), suyos = resto.slice(equipo.length);
  const pix = (x0, x, y, tam, color, ancho) => { do g.font = `400 ${tam}px "Platino", monospace`; while (ancho && g.measureText(x0).width > ancho && (tam -= 4) > 24); const k = Math.max(4, tam / 16); g.fillStyle = NOCHE; for (const [a, d] of [[-k, 0], [k, 0], [0, -k], [0, k], [k, k], [k * 1.6, k * 1.6]]) g.fillText(x0, x + a, y + d); g.fillStyle = color; g.fillText(x0, x, y); return g.measureText(x0).width; };
  const lee = (x0, x, y, tam, color, ancho, peso = 800) => { if ("fontStretch" in g) g.fontStretch = "condensed"; do g.font = `${peso} ${tam}px "Archivo", "Segoe UI", sans-serif`; while (ancho && g.measureText(x0).width > ancho && --tam > 22); g.fillStyle = color; g.fillText(x0, x, y); return g.measureText(x0).width; };
  g.fillStyle = NOCHE; g.fillRect(0, 0, W, H);
  // tu banda, de pie: las líneas de velocidad suben
  if (banda) { g.save(); g.translate(0, H); g.rotate(-Math.PI / 2); g.imageSmoothingEnabled = true; g.drawImage(banda, 0, 1, 160, 52, 0, 0, H, W); g.restore(); }
  // Cintia, detrás y apagada
  if (cintia) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; const x = tenida(cintia, NOCHE, .34), q = x.getContext("2d"), d = q.createLinearGradient(0, x.height * .62, 0, x.height); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(1, "#000"); q.globalAlpha = 1; q.globalCompositeOperation = "destination-out"; q.fillStyle = d; q.fillRect(0, 0, x.width, x.height); g.drawImage(x, 60, -30, 1092, 950); }
  g.imageSmoothingEnabled = false;
  // los seis y, delante, tu entrenador
  // Los grandes, detrás: así se distinguen todos y, en silueta, se pueden adivinar
  const sitio = [[185, 1030, 4], [895, 1030, 4], [350, 1140, 4], [730, 1140, 4], [165, 1270, 4.5], [915, 1270, 4.5]];
  pokes.map((img) => {
    if (!img) return null; const d = document.createElement("canvas"), w = d.width = img.width, h = d.height = img.height, q = d.getContext("2d", { willReadFrequently: true }); q.drawImage(img, 0, 0);
    const a = q.getImageData(0, 0, w, h).data, o = { img, w, h, izq: w, der: 0, pie: 0, area: 0 }; for (let i = 3; i < a.length; i += 4) if (a[i] > 40) { const f = (i >> 2) / w | 0, k = (i >> 2) % w; o.pie = Math.max(o.pie, f + 1); o.izq = Math.min(o.izq, k); o.der = Math.max(o.der, k + 1); o.area++; }
    return o;
  }).sort((x, y) => (y ? y.area : 0) - (x ? x.area : 0)).forEach((o, k) => {
    if (!sitio[k]) return; const [x, y, z] = sitio[k]; if (!o) { if (ball) g.drawImage(ball, x - 48, y - 96, 96, 96); return; }      // no ha cargado: su Ball
    const w = o.w * z, h = o.h * z, y1 = y - o.pie * z, x1 = Math.max(14 - o.izq * z, Math.min(W - 14 - o.der * z, x - (o.izq + o.der) / 2 * z)), borde = tenida(o.img, secreto ? "#ffffff" : NOCHE);      // pisando el suelo, sin salirse y con su borde
    for (const [e, f] of [[-z, 0], [z, 0], [0, -z], [0, z]]) g.drawImage(borde, x1 + e, y1 + f, w, h);
    g.drawImage(secreto ? tenida(o.img, k < 2 ? "#5a4669" : k < 4 ? "#3d2d49" : NOCHE) : o.img, x1, y1, w, h);
  });
  if (hoja) { const z = 7, sx = s % 15 * 80, sy = Math.floor(s / 15) * 80, uno = document.createElement("canvas"); uno.width = uno.height = 80; uno.getContext("2d").drawImage(hoja, sx, sy, 80, 80, 0, 0, 80, 80); const bl = tenida(uno, "#ffffff"), x = W / 2 - 40 * z, y = 1290 - 80 * z; for (const [e, f] of [[-z, 0], [z, 0], [0, -z], [0, z]]) g.drawImage(bl, x + e, y + f, 80 * z, 80 * z); g.drawImage(uno, x, y, 80 * z, 80 * z); }
  // el titular
  g.textAlign = "left"; if (casi) { pix(`ME QUEDÉ A ${6 - casi}`, 48, 556, 260, ORO, W - 96); pix("DE CINTIA", 48, 728, 232, ORO, W - 96); } else { pix("LE HE GANADO", 48, 556, 260, ORO, W - 96); pix("A CINTIA", 48, 728, 232, ORO, W - 96); }
  // Abajo, poca letra (18/12, Pau: «hay mucha letra»): quién eres, un solo dato y la pregunta. Todo acaba en 1650: más abajo Instagram pone lo suyo
  g.fillStyle = NOCHE; g.fillRect(0, 1290, W, H - 1290); g.fillStyle = ORO; g.fillRect(0, 1290, W, 10);
  g.imageSmoothingEnabled = true; if (bola) g.drawImage(bola, 48, 1328, 92, 92);
  lee(nombre || "Yo", 162, 1396, 68, COLORES[nc] || "#ffffff", 540);
  g.textAlign = "right"; lee(`Día ${dia}${modo === "tope" ? "" : `, ${NOMBRE_CORTO[modo]}`}`, W - 48, 1396, 42, "#cfc3d6", 320, 700); g.textAlign = "left";
  // el dato que más se presume, y solo uno
  const una = !casi && veces < 2 && intentos === 1;
  // 18/12 (Pau): al ganar, tu puesto en el ranking de hoy («76.º de 4.704») en vez de cuántos le han ganado
  const [grande, peque] = casi ? [`${casi} de 6`, "tumbados"] : puesto ? [`${miles(puesto[0])}.º de ${miles(puesto[1])}`, ""] : veces > 1 ? [`${veces} veces`, "hoy"] : son && son[0] === 1 ? ["Solo yo", "hoy"] : una ? ["A la primera", ""] : son ? [`${miles(son[0])} de ${miles(son[1])}`, "ganadores hoy"] : ["", ""];
  if (grande) { const an = pix(grande, 48, 1536, 136, ORO, peque ? 680 : W - 96); if (peque) lee(peque, 48 + an + 30, 1528, 50, "#ffffff", W - 96 - an - 30); }
  else lee(deQuien ? `Con el equipo de ${deQuien}` : modo === "lloron" ? "Sí, en Llorón. Y qué" : "La campeona ha caído", 48, 1528, 70, ORO, W - 96);
  lee(secreto ? "¿Le ganas tú con estos seis?" : "¿Le ganas tú?", 48, 1610, 56, "#ffffff", 720); lee("renclot.github.io/reto-cintia", 48, 1652, 34, "#cfc3d6", 0, 700);
  g.textAlign = "right"; pix("RENCLOT", W - 46, 1652, 64, "#ffffff"); g.textAlign = "left";
  // y su equipo, por los suelos. Al perder por poco, a color los que le quedaban
  g.imageSmoothingEnabled = false; suyos.forEach((img, k) => { if (img) g.drawImage(casi && caidos && !caidos[k] ? img : tenida(img, "#4d3f58", .8), 60 + k * 160, 1690, 160, 160); });
  return new Promise((ok) => c.toBlob((x) => ok(x), "image/png"));
}
// La del combate que se acaba de ganar
function cartaDe(R, tumbados = 6) {
  const v = comoVas(true, tumbados), filas = conSuEquipo() || (SEMANAL(P.modo) && !hayDias("semana")) ? [] : tablaRanking(true, P.modo, true).todos, somos = filas.filter((r) => r.w).length, de = filas.length, pocos = somos && de >= NUM_MINIMO && somos / de <= .3;
  return cartaVictoria({ modo: P.modo, dia: DIA.dia, intentos: v.intentos, veces: cuentanTodas(P.modo) && !P.reto ? ganadas(P.modo) : 0, nombre: nombreGuardado(), equipo: R.b.sides[0].pokemon.map((p) => p.baseSpecies.num), secreto: !alAzar(P.modo), son: pocos ? [somos, de] : null, deQuien: conSuEquipo() ? P.reto.de : "", puesto: (miPuesto(true) || {}).pos || null }).catch((e) => { console.error(e); return null; });
}
// La de un combate perdido por poco: quién de los suyos ha caído, en el orden de abajo
function cartaCasi(R, tumbados) {
  const suyos = R.b.sides[1].pokemon, caidos = SUYOS.map((x) => { const p = suyos.find((q) => q.baseSpecies.num === x); return !p || p.fainted; });
  return cartaVictoria({ modo: P.modo, dia: DIA.dia, intentos: intentosHoy(claveLocal()), nombre: nombreGuardado(), equipo: R.b.sides[0].pokemon.map((p) => p.baseSpecies.num), secreto: !alAzar(P.modo), deQuien: conSuEquipo() ? P.reto.de : "", casi: tumbados, caidos }).catch((e) => { console.error(e); return null; });
}
const esCasi = (gano, tumbados) => !gano && tumbados >= 4;
// Manda una imagen: el menú del móvil con la foto puesta o, si no hay, la ventana con la foto para guardarla
let mandando = false;
async function mandaImagen(b, texto, enlace, cuenta) {
  if (mandando) return; mandando = true; setTimeout(() => (mandando = false), 1500);                 // dos toques seguidos no abren dos menús
  return mandaFoto(b, texto, enlace, cuenta);
}
async function mandaFoto(b, texto, enlace, cuenta) {
  const f = new File([b], `reto-cintia-dia-${DIA.dia}.png`, { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [f] })) try { await navigator.share({ files: [f], text: texto + enlace }); contar("compartir-en-movil"); return contar(cuenta); } catch (e) { if (e.name === "AbortError") return; }
  hojaCompartir(texto, enlace, cuenta, b);
}
// En el cartel final: sale en cuanto está pintada. Si no se puede pintar, se queda tu foto de siempre
function ponerCarta(R) {
  const caja = $("r-hoja-dentro").querySelector(".r-foto"); P.carta = cartaDe(R);
  P.carta.then((b) => { if (!b || !caja.isConnected) return; const i = new Image(); i.alt = "Tu carta de victoria"; i.className = "r-carta"; i.src = URL.createObjectURL(b); i.decode().catch(() => {}).then(() => { caja.className = "r-foto con-carta"; caja.replaceChildren(i); }); });
}
