// Reto Cintia · La carta de victoria (17/12, idea de Pau: que dé ganas de enseñarla). 1080 × 1920, para historias. Todo son gráficos del juego.
// Con el equipo del día, los seis salen en silueta: quien la ve aún no ha jugado. En los modos al azar, a todo color.
const CARTA_W = 1080, CARTA_H = 1920, suyosDe = (m) => suRival(m).seis;
function tenida(img, color, tapa = 1, w = img.width, h = img.height) {      // la misma imagen, bañada en un color
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = w; c.height = h; g.imageSmoothingEnabled = false;
  g.drawImage(img, 0, 0, w, h); g.globalCompositeOperation = "source-atop"; g.globalAlpha = tapa; g.fillStyle = color; g.fillRect(0, 0, w, h); return c;
}
// 29/12 (Pau: «una tarjeta más currada, que a la gente le dé por compartir»): una sola escena a píxeles. Los que siguen en pie, contigo en el suelo;
// los que han caído, en el cielo, con su aureola. Se pinta en pequeño (270 × 480) y se amplía cuatro veces: todo comparte el mismo píxel. Cada combate da una distinta.
const CIELOS = {      // de arriba abajo; el último, pegado al suelo
  gana1: ["#2b1b52", "#45297a", "#7a3d96", "#b9569b", "#ec7f8c", "#ffb27a", "#ffdf8e"], pierde1: ["#0f0b22", "#17112f", "#221840", "#302152", "#432c66", "#5a3b78", "#74508a"],
  gana2: ["#14204a", "#22366f", "#3f5c9a", "#7a86b8", "#c99fb4", "#f3b9a0", "#ffe0b0"], pierde2: ["#0a0f22", "#101833", "#182445", "#223358", "#30466c", "#425b80", "#5a7594"],
  gana3: ["#0c2140", "#123a63", "#1d5f86", "#3a8fa8", "#74bdb9", "#bfe0c4", "#fff0b8"], pierde3: ["#070d1c", "#0c172d", "#122440", "#1b3553", "#284a68", "#3a627d", "#547f94"],
  ganaR: ["#1d4f8f", "#2f74b8", "#57a0d6", "#8cc8e6", "#c3e4e4", "#f3eec0", "#ffdf8e"], pierdeR: ["#1a1838", "#2c2550", "#4a3268", "#75427a", "#a85680", "#d97a78", "#f0a878"],
};
async function escenaCarta({ cielo, nieva, fondo, sala, equipo, secreto, motes, titulo, nombre, detalle, dato, pregunta, medallas = 0, abajo = null, liga = 0, semilla = "", reg = "sinnoh" }) {
  const c = document.createElement("canvas"), g = c.getContext("2d"), W = c.width = CARTA_W, H = c.height = CARTA_H, Z = 4, l = document.createElement("canvas"), q = l.getContext("2d", { willReadFrequently: true }), w = l.width = W / Z, h = l.height = H / Z, SUELO = 258, PANEL = 322, ORO = "#ffe05a", TINTA = "#1b1430", { s, p, t, n: nc } = miClub().lleva;
  await Promise.all([document.fonts.load('40px "Platino"', "RENCLOT"), document.fonts.load('800 40px "Archivo"', "¿Le ganas?")]).catch(() => {});
  const [atras, piso, hoja, bola, ...resto] = await Promise.all([fondo, sala, "img/club/frente.webp?v=3121p", `img/club/ball_${p}.webp`, ...equipo.map((x) => spriteDe(x.e, x.m || "tope")), ...(abajo ? abajo.e.map((x) => spriteDe(x, abajo.m)) : Array.from({ length: liga ? 13 : 16 }, (_, i) => (i < 8 ? dibRuta("medalla", i, reg) : caraRuta(liga ? i : i - 8, reg))))].map((x) => (x ? Promise.race([cargarImg(x), new Promise((ok) => setTimeout(ok, 4000, null))]) : null)));
  const pokes = resto.slice(0, equipo.length), filas = resto.slice(equipo.length), azar = ((x) => () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296)([...semilla].reduce((a, b) => (a * 31 + b.charCodeAt(0)) >>> 0, 7));
  // el cielo, por franjas con la trama del juego
  const mez = (a, b) => "#" + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, "0")).join(""), F = CIELOS[cielo].flatMap((x, i, L) => (i ? [mez(L[i - 1], x), x] : [x])), alto = SUELO / F.length; q.imageSmoothingEnabled = false;
  F.forEach((col, i) => { q.fillStyle = col; q.fillRect(0, Math.round(i * alto), w, Math.ceil(alto) + 1); if (i) { q.fillStyle = F[i - 1]; const y = Math.round(i * alto); for (let x = 0; x < w; x += 2) { q.fillRect(x, y, 1, 1); q.fillRect(x + 1, y + 1, 1, 1); if (x % 4 === 0) q.fillRect(x, y + 3, 1, 1); } } });
  q.fillStyle = "#fff"; for (let i = 0; i < 46; i++) { const y = azar() * (/^gana/.test(cielo) ? 90 : 190) | 0; q.globalAlpha = .25 + azar() * .6; q.fillRect(azar() * w | 0, y, 1, 1); } q.globalAlpha = 1;
  // quien te ha parado, enorme y a contraluz, en el horizonte
  if (atras) { const k = 2, m = tenida(atras, F[4], .8); q.drawImage(m, Math.round(w / 2 - m.width * k / 2), SUELO + 6 - m.height * k, m.width * k, m.height * k); }
  // el suelo del sitio donde ha sido
  if (piso) { const y0 = Math.round(piso.height * .56), a = piso.height - y0; for (let y = SUELO; y < h; y += a) q.drawImage(piso, 0, y0, piso.width, a, -4, y, w + 8, a); const d = q.createLinearGradient(0, SUELO, 0, PANEL); d.addColorStop(0, "rgba(27,20,48,0)"); d.addColorStop(1, "rgba(27,20,48,.45)"); q.fillStyle = d; q.fillRect(0, SUELO, w, PANEL - SUELO); q.fillStyle = "rgba(255,255,255,.55)"; q.fillRect(0, SUELO, w, 1); }
  // cada uno, recortado a lo que se ve de él
  const mide = (im) => { const d = document.createElement("canvas"), x = d.getContext("2d", { willReadFrequently: true }); d.width = im.width; d.height = im.height; x.drawImage(im, 0, 0); const a = x.getImageData(0, 0, d.width, d.height).data; let i = d.width, b = 0, u = d.height, v = 0; for (let k = 3; k < a.length; k += 4) if (a[k] > 40) { const X = (k >> 2) % d.width, Y = (k >> 2) / d.width | 0; i = Math.min(i, X); b = Math.max(b, X + 1); u = Math.min(u, Y); v = Math.max(v, Y + 1); } return b ? { im, i, u, w: b - i, h: v - u } : null; };
  const todos = equipo.map((x, k) => ({ ...x, r: pokes[k] && mide(pokes[k]) })).filter((x) => x.r), pie = todos.filter((x) => !x.ko), cayeron = todos.filter((x) => x.ko), van = motes ? cayeron.slice(-10) : cayeron, rotulos = [];      // si son muchos, los diez últimos: que no tapen el título
  const pinta = (r, x, y, im = r.im) => q.drawImage(im, r.i, r.u, r.w, r.h, Math.round(x - r.w / 2), Math.round(y - r.h), r.w, r.h), sombra = (x, y, a) => { q.fillStyle = "rgba(20,12,36,.42)"; for (let i = -3; i <= 3; i++) { const m = Math.round(a / 2 * Math.sqrt(1 - (i / 3.6) ** 2)); q.fillRect(Math.round(x) - m, Math.round(y) + i - 1, m * 2, 1); } };
  // en el cielo
  const cols = van.length > 8 ? 5 : motes && van.length > 5 ? 4 : van.length > 4 ? 3 : Math.min(van.length, van.length === 4 ? 2 : 3) || 1, fil = Math.ceil(van.length / cols), sep = motes ? 53 : 56, base = 240 - (pie.length > 2 ? 10 : 0);
  van.forEach((x, k) => {
    const f = Math.floor(k / cols), enF = f === fil - 1 ? van.length - f * cols : cols, cx = w / 2 + ((k % cols) - (enF - 1) / 2) * (w - 30) / Math.max(cols, 2) + (f % 2 && enF === cols ? 6 : -4), cy = Math.round(base - (fil - 1 - f) * (fil > 2 ? 42 : sep) - (k % 2) * 7), m = tenida(x.r.im, "#ffffff", secreto ? 1 : .5);
    q.globalAlpha = secreto ? .62 : .8; pinta(x.r, cx, cy, m); q.globalAlpha = 1; const y = cy - x.r.h - 6; q.fillStyle = ORO; q.fillRect(cx - 7 | 0, y, 14, 1); q.fillRect(cx - 7 | 0, y + 4, 14, 1); q.fillRect(cx - 10 | 0, y + 1, 3, 3); q.fillRect(cx + 7 | 0, y + 1, 3, 3); if (motes) rotulos.push([x.mote, cx, cy + 9, "#ffffff"]);
  });
  if (cayeron.length > van.length) { const n = cayeron.length - van.length; rotulos.push([`y ${n} más`, w - 36, 272, "#ffffff"]); }
  // en el suelo, contigo
  const SITIO = [[66, 305], [204, 305], [30, 288], [240, 288], [98, 279], [172, 279]], puestos = pie.slice(0, 6).map((x, k) => [x, ...SITIO[k]]).sort((a, b) => a[2] - b[2]);
  for (const [x, X, Y] of puestos) { const cx = Math.max(x.r.w / 2 + 2, Math.min(w - x.r.w / 2 - 2, X)); sombra(cx, Y, x.r.w * .8); pinta(x.r, cx, Y, secreto ? tenida(x.r.im, "#2a1d42") : x.r.im); if (motes) rotulos.push([x.mote, cx, Y + 10, ORO]); }
  if (hoja) { const d = document.createElement("canvas"); d.width = d.height = 80; d.getContext("2d").drawImage(hoja, s % 15 * 80, Math.floor(s / 15) * 80, 80, 80, 0, 0, 80, 80); const r = mide(d); if (r) { sombra(w / 2, 312, 40); pinta(r, w / 2, 312); } }
  if (nieva) { q.fillStyle = "#fff"; for (let i = 0; i < 90; i++) { const k = azar() < .25 ? 2 : 1; q.globalAlpha = .55 + azar() * .45; q.fillRect(azar() * w | 0, azar() * PANEL | 0, k, k); } q.globalAlpha = 1; }
  g.imageSmoothingEnabled = false; g.drawImage(l, 0, 0, W, H);
  // las letras
  const pix = (x0, x, y, tam, color, ancho = 0, borde = TINTA) => { const ms = [256, 192, 160, 128, 112, 96, 80, 64, 48, 40, 32].filter((m) => m <= tam); let m; for (m of ms) { g.font = `400 ${m}px "Platino", monospace`; if (!ancho || g.measureText(x0).width <= ancho) break; } const k = Math.max(4, Math.round(m / 16)); g.fillStyle = borde; for (const [a, b] of [[-k, 0], [k, 0], [0, -k], [0, k], [k, k], [-k, k], [0, k * 2], [k, k * 2], [-k, k * 2]]) g.fillText(x0, x + a, y + b); g.fillStyle = color; g.fillText(x0, x, y); return g.measureText(x0).width; };
  const lee = (x0, x, y, tam, color, ancho, peso = 800) => { if ("fontStretch" in g) g.fontStretch = "condensed"; do g.font = `${peso} ${tam}px "Archivo", "Segoe UI", sans-serif`; while (ancho && g.measureText(x0).width > ancho && --tam > 22); g.fillStyle = color; g.fillText(x0, x, y); return g.measureText(x0).width; };
  g.textAlign = "center"; for (const [x0, x, y, col] of rotulos) { g.font = '400 48px "Platino", monospace'; const a = g.measureText(x0).width / 2 + 10; pix(x0, Math.max(a, Math.min(W - a, x * Z)), y * Z, 48, col, 250); }
  pix(titulo[0], W / 2, 318, 112, "#ffffff", W - 96); pix(titulo[1], W / 2, 318 + 150, 192, ORO, W - 80);
  // abajo, poca letra. Todo acaba en 1650: más abajo Instagram pone lo suyo
  g.textAlign = "left"; g.fillStyle = TINTA; g.fillRect(0, PANEL * Z, W, H - PANEL * Z); g.fillStyle = ORO; g.fillRect(0, PANEL * Z, W, 8); g.imageSmoothingEnabled = true;
  if (bola) g.drawImage(bola, 48, 1326, 84, 84); lee(nombre || "Yo", 152, 1388, 64, COLORES[nc] || "#ffffff", 560); g.textAlign = "right"; lee(detalle, W - 48, 1386, 42, "#cfc3d6", 330, 700); g.textAlign = "left";
  if (abajo) { const an = pix(dato[0], 48, 1532, 128, "#ffffff", dato[1] ? 640 : W - 96); if (dato[1]) lee(dato[1], 48 + an + 28, 1528, 48, "#cfc3d6", W - 96 - an - 28); g.imageSmoothingEnabled = false; filas.forEach((im, k) => { if (im) g.drawImage(abajo.ko[k] ? tenida(im, "#3a2f55", .86) : im, 60 + k * 160, 1690, 160, 160); }); }
  else filas.forEach((im, k) => { if (!im) return; const i = k % 8, si = i < medallas; g.imageSmoothingEnabled = k < 8; if (k < 8) g.drawImage(si ? im : tenida(im, "#3a2f55"), 48 + i * 124, 1434, 112, 112); else if (liga) g.drawImage(k < liga ? im : tenida(im, "#3a2f55"), 66 + (k - 8) * 195, 1688, 168, 168); else g.drawImage(si ? tenida(im, "#3a2f55", .8) : im, 48 + i * 124, 1716, 112, 112); });
  g.imageSmoothingEnabled = true; lee(pregunta, 48, 1612, 54, "#ffffff", 640); lee("renclot.github.io/reto-cintia", 48, 1654, 34, "#cfc3d6", 0, 700); g.textAlign = "right"; pix("RENCLOT", W - 48, 1654, 64, "#ffffff"); g.textAlign = "left";
  return new Promise((ok) => c.toBlob((x) => ok(x), "image/png"));
}
// La de un combate. «vivos»: quién de los tuyos sigue en pie; casi: a cuántos tumbaste si has perdido (null = ganaste); caidos: los suyos, en el orden de abajo
async function cartaVictoria({ modo, dia, intentos, veces = 0, nombre, equipo = [], vivos = null, secreto, son = null, deQuien = "", casi = null, caidos = null, puesto = null }) {
  const r = suRival(modo), rv = numRival(modo), N = r.n.toUpperCase(), gano = casi === null || casi === undefined;
  const titulo = gano ? ["LE HE GANADO", `A ${N}`] : casi > 3 ? [`ME QUEDÉ A ${6 - casi}`, `DE ${N}`] : casi ? [`LE TUMBÉ ${casi}`, `A ${N}`] : [`${N} ME HA`, "BARRIDO"], quedan = (vivos || []).filter(Boolean).length;
  const dato = !gano ? [`${casi} de 6`, "tumbados"] : puesto ? [`${miles(puesto[0])}.º de ${miles(puesto[1])}`, "hoy"] : veces > 1 ? [`${veces} veces`, "hoy"] : son && son[0] === 1 ? ["Solo yo", "hoy"] : intentos === 1 ? ["A la primera", ""] : son ? [`${miles(son[0])} de ${miles(son[1])}`, "ganadores hoy"] : vivos ? [`Con ${quedan}`, quedan === 1 ? "vivo" : "vivos"] : ["Ha caído", ""];
  return escenaCarta({ cielo: (gano ? "gana" : "pierde") + rv, nieva: rv === 2, fondo: gano ? "" : r.vs, sala: r.sala || "img/platino/sala.png", equipo: equipo.map((e, k) => ({ e, m: modo, ko: vivos ? !vivos[k] : false })), secreto, titulo, nombre, detalle: deQuien ? `Con el equipo de ${deQuien}` : `Día ${dia}${baseDe(modo) === "tope" ? "" : `, ${NOMBRE_CORTO[modo]}`}`, dato, pregunta: secreto ? "¿Le ganas tú con estos seis?" : "¿Le ganas tú?", abajo: { e: suyosDe(modo), m: modo, ko: gano ? suyosDe(modo).map(() => true) : caidos || [] }, semilla: `${nombre}${dia}${intentos}` });
}
// La de un viaje de La Ruta: quién llegó contigo y quién se quedó por el camino, con sus motes
function cartaRuta({ k, x = 0, gana, box, nombre, s, reg = "sinnoh", dura }) {
  const P9 = paradasRuta(reg), quien = P9[x || Math.min(RUTA_FIN, k)].n, fin = k >= RUTA_FIN, propio = reg !== "sinnoh", helado = k < 8 && /^(Inverna|Fredo)$/.test(quien);
  return escenaCarta({ cielo: gana ? "ganaR" : "pierdeR", reg, nieva: helado && !gana, fondo: gana ? "" : fin && !propio ? "img/vs/cintia.png" : dibRuta("lider", x || k, reg), sala: fin && !propio ? "img/platino/sala.png" : dibRuta("sala", x || Math.min(RUTA_FIN, k), reg), equipo: box.map((b) => ({ e: b.e, m: propio ? "tope2" : "tope", ko: !!b.ko, mote: b.mote })), motes: true, titulo: gana ? ["ME HE PASADO", RUTAS[reg].n.toUpperCase()] : k > 7 ? ["CAÍ EN LA LIGA", `CON ${quien.toUpperCase()}`] : x ? ["CAÍ CONTRA", quien.toUpperCase()] : k ? ["LLEGUÉ HASTA", quien.toUpperCase()] : ["NO HE PASADO", `DE ${quien.toUpperCase()}`], nombre, detalle: `${dura ? "Ruta Renclot" : "Ruta"} de ${RUTAS[reg].n}`, medallas: Math.min(8, k), liga: k > 7 ? (gana ? 13 : k) : 0, pregunta: "¿Hasta dónde llegas tú?", semilla: s });
}
const enPie = (R) => R.b.sides[0].pokemon.map((p) => !p.fainted);
// La del combate que se acaba de ganar
function cartaDe(R, tumbados = 6) {
  const v = comoVas(true, tumbados), filas = conSuEquipo() || (SEMANAL(P.modo) && !hayDias("semana")) ? [] : tablaRanking(true, P.modo, true).todos, somos = filas.filter((r) => r.w).length, de = filas.length, pocos = somos && de >= NUM_MINIMO && somos / de <= .3;
  return cartaVictoria({ modo: P.modo, dia: diaDe(), intentos: v.intentos, veces: cuentanTodas(P.modo) && !P.reto ? ganadas(P.modo) : 0, nombre: nombreGuardado(), equipo: R.b.sides[0].pokemon.map((p) => p.baseSpecies.num), vivos: enPie(R), secreto: !alAzar(P.modo) && !deAntes(), son: pocos ? [somos, de] : null, deQuien: conSuEquipo() && !deAntes() ? P.reto.de : "", puesto: (miPuesto(true) || {}).pos || null }).catch((e) => { console.error(e); return null; });
}
// La de un combate perdido: quién de los suyos ha caído, en el orden de abajo
function cartaCasi(R, tumbados) {
  const suyos = R.b.sides[1].pokemon, caidos = suyosDe(P.modo).map((x) => { const p = suyos.find((q) => q.baseSpecies.num === x); return !p || p.fainted; });
  return cartaVictoria({ modo: P.modo, dia: diaDe(), intentos: intentosHoy(claveLocal()), nombre: nombreGuardado(), equipo: R.b.sides[0].pokemon.map((p) => p.baseSpecies.num), vivos: enPie(R), secreto: !alAzar(P.modo) && !deAntes(), deQuien: conSuEquipo() && !deAntes() ? P.reto.de : "", casi: tumbados, caidos }).catch((e) => { console.error(e); return null; });
}
const esCasi = (gano, tumbados) => !gano && tumbados >= 4;
// Manda una imagen: el menú del móvil con la foto puesta o, si no hay, la ventana con la foto para guardarla
let mandando = false;
async function mandaImagen(b, texto, enlace, cuenta) {
  if (mandando) return; mandando = true; setTimeout(() => (mandando = false), 1500);                 // dos toques seguidos no abren dos menús
  return mandaFoto(b, texto, enlace, cuenta);
}
async function mandaFoto(b, texto, enlace, cuenta) {
  const f = new File([b], `reto-cintia-${DIA ? `dia-${DIA.dia}` : "tarjeta"}.png`, { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [f] })) try { await navigator.share({ files: [f], text: texto + enlace }); contar("compartir-en-movil"); return contar(cuenta); } catch (e) { if (e.name === "AbortError") return; }
  hojaCompartir(texto, enlace, cuenta, b);
}
// En el cartel final: sale en cuanto está pintada. Si no se puede pintar, se queda tu foto de siempre
function ponerCarta(R) {
  const caja = $("r-hoja-dentro").querySelector(".r-foto"); P.carta = cartaDe(R);
  P.carta.then((b) => { if (!b || !caja.isConnected) return; const i = new Image(); i.alt = "Tu carta de victoria"; i.className = "r-carta"; i.src = URL.createObjectURL(b); i.decode().catch(() => {}).then(() => { caja.className = "r-foto con-carta"; caja.replaceChildren(i); }); });
}
