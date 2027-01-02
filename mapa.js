// El mapa (28/12, pedido por Pau): la portada es un mundo con todas las regiones y cada rival es un punto. Todo sale de los juegos (reto_rojo/mapas*.py, andantes.py y caminantes.py).
// Aquí solo está el mapa, la escena del rival y las pestañas: el combate, los rankings y las cuentas siguen en sus archivos. MUNDI.rival() lo llama app.js al cambiar de rival; MUNDI.marcas(), al llegar los resultados.
"use strict";
const MUNDI = (() => {
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, mapa = $("mapa"), mundo = $("mundo"), sitio = $("sitio"), carta = $("carta"), B = document.body;
// ---------- el mundo ----------
// Cada región, en píxeles del juego. alto = móvil; ancho = ordenador
// 31/12 (Pau): cuántos le han ganado hoy, al elegir modo y día. Va con el modo elegido; en un día anterior no sale
function hoyVan() {
  if (!hoy || typeof diaElegido !== "function" || typeof OTRODIA === "undefined") return; const e = $("hoy-van"), m = conRival(RK("rmodo")), q = new Set(); for (const f of RANKING) if (f.fecha === hoy && f.evento === "victoria" && f.modo === m) q.add(f.quien);
  try { if (((loMio().dias[hoy] || {})[m] || {}).v) q.add(idJugador()); } catch (x) {}      // la tuya, sin esperar al servidor
  if (sinAbrir()) { e.hidden = false; e.textContent = "Llega con el equipo nuevo. Mientras, tienes a Cintia."; return; }
  e.hidden = diaElegido() > 0 || !RANKING.length; e.innerHTML = q.size ? `<b>${miles(q.size)}</b> ${q.size === 1 ? "persona le ha ganado hoy" : "le han ganado hoy"}<span> en modo ${NOMBRE_CORTO[m] || NOMBRE_CORTO[baseDe(m)]}</span>` : "Hoy no le ha ganado nadie en este modo. Te toca.";
}
const REG = { sinnoh: { t: [["Sinnoh", 30, 72]], w: 280, h: 236, alto: [150, 0], ancho: [420, 0] }, johto: { t: [["Johto", 34, -6], ["Kanto", 338, -4]], w: 404, h: 170, alto: [14, 240], ancho: [296, 238] }, hoenn: { t: [["Hoenn", 176, 2]], w: 272, h: 166, alto: [4, 416], ancho: [20, 242] },
  // 31/12 (Pau): de las que vienen, solo Teselia, la siguiente
  teselia: { n: "Teselia", w: 148, h: 100, alto: [4, 78], ancho: [150, 84] } };
const PTS = [{ r: 1, reg: "sinnoh", x: 246, y: 109, s: "Liga Pokémon, Sinnoh" }, { r: 2, reg: "johto", x: 229, y: 98, s: "Monte Plateado, entre Johto y Kanto" }, { r: 3, reg: "hoenn", x: 29, y: 46, s: "Cascada Meteoro, Hoenn" }, { reg: "sinnoh", x: 143, y: 159, s: "Sinnoh" }, { reg: "johto", x: 121, y: 70, s: "Johto" }, { reg: "johto", x: 353, y: 86, s: "Kanto" }, { ruta: "sinnoh", reg: "sinnoh", x: 51, y: 199, s: "Hojaverde" }, { ruta: "johto", reg: "johto", x: 196, y: 130, s: "Pueblo Primavera", n: "Johto" }, { ruta: "kanto", reg: "johto", x: 285, y: 122, s: "Pueblo Paleta", n: "Kanto" }, { ruta: "hoenn", reg: "hoenn", x: 53, y: 115, s: "Villa Raíz", n: "Hoenn" }];
const CIU = { sinnoh: [["Canal", 35, 163, "i"], ["Jubileo", 67, 167], ["Pirita", 99, 167, "d"], ["Vetusta", 99, 111, "a"], ["Corazón", 143, 159, "a"], ["Rocavelo", 203, 127, "a"], ["Pradera", 171, 191], ["Marina", 239, 175, "d"], ["Puntaneva", 111, 39, "d"], ["Hojaverde", 51, 199], ["Arena", 67, 191, "d"], ["Aromaflor", 71, 135, "i"], ["Sosiego", 163, 143, "d"], ["Caelestis", 139, 111], ["Zona de Combate", 179, 87], ["Zona Sobrevivir", 179, 63, "a"], ["Zona de Descanso", 227, 95, "d"], ["Isla Hierro", 51, 103], ["Parque Compi", 99, 207], ["Montaña Dura", 211, 39, "a"], ["Liga Pokémon", 246, 109, "d"]],
  johto: [["Orquídea", 69, 118, "a"], ["Olivo", 97, 94, "i"], ["Iris", 121, 70, "a"], ["Caoba", 157, 75], ["Lago de la Furia", 157, 46, "a"], ["Endrino", 192, 70, "a"], ["Trigal", 108, 118, "a"], ["Ruinas Alfa", 132, 102], ["Malva", 145, 94, "d"], ["Azalea", 128, 146], ["Cerezo", 161, 130], ["Primavera", 196, 130], ["Monte Plateado", 229, 98], ["Liga Pokémon", 253, 82, "a"], ["Verde", 281, 94, "d"], ["Plateada", 289, 54, "a"], ["Paleta", 285, 122, "i"], ["Isla Canela", 285, 154], ["Celeste", 353, 62, "d"], ["Azafrán", 353, 86], ["Azulona", 329, 94, "a"], ["Lavanda", 381, 90, "d"], ["Carmín", 353, 110, "i"], ["Fucsia", 329, 134, "a"]],
  hoenn: [["Pardal", 45, 27, "a"], ["Arborada", 117, 27, "d"], ["Lavacalda", 61, 51, "a"], ["Calagua", 169, 51], ["Férrica", 21, 71, "i"], ["Verdegal", 53, 75], ["Malvalona", 89, 75, "a"], ["Algaria", 217, 67, "d"], ["Arrecípolis", 189, 83, "i"], ["Colosalia", 237, 95, "d"], ["Petalia", 29, 99, "i"], ["Escaso", 53, 99, "d"], ["Portual", 85, 111, "i"], ["Villa Raíz", 53, 115], ["Oromar", 157, 107], ["Azuliza", 37, 139]] };
// Pokémon que andan (img/mapa/andantes.png): fila, número, región, x, y, cuánto se pasea, si vuela
const BIC = [[0, 143, "johto", 381, 117, 0], [1, 25, "johto", 287, 78, 7], [2, 150, "johto", 335, 52, 5], [3, 250, "johto", 70, 40, 34, 1], [4, 249, "johto", 52, 106, 16, 1], [5, 131, "johto", 58, 160, 24], [6, 149, "johto", 215, 56, 22, 1], [7, 321, "hoenn", 128, 132, 16], [8, 384, "hoenn", 112, 30, 40, 1], [9, 382, "hoenn", 228, 142, 14], [10, 399, "sinnoh", 84, 184, 8], [11, 490, "sinnoh", 228, 212, 16], [12, 460, "sinnoh", 112, 66, 8]];
// Dónde nieva y dónde llueve: región, centro, ancho, alto
const CLIMA = [["nieve", "johto", 229, 76, 104, 72], ["nieve", "sinnoh", 111, 44, 92, 62], ["lluvia", "hoenn", 228, 132, 76, 52]];
const MED = { alto: [432, 588], ancho: [712, 412] };
const enMovil = matchMedia("(max-width: 799px) and (min-height: 501px), (max-width: 559px)"), movil = () => enMovil.matches, vista = () => B.dataset.ve, conMapa = () => vista() === "jugar" || !movil();
let camRuta = null;      // La Ruta (ruta.js): sus paradas, en vez de los rivales
let sel = PTS[RIVAL_ES - 1], dentro = false, cam = null, forma = "", hoyGanan = [0, 0, 0], yaCaido = [false, false, false];
// En apaisado bajito, los botones de zoom tienen su propia columna y no tapan ninguna región
const der = () => (movil() ? 0 : innerHeight <= 500 ? 58 : 34);
// 31/12 (Pau): arriba del todo, palizas contra victorias; el mapa empieza por debajo
const izq = () => (movil() ? 0 : carta.offsetWidth + carta.offsetLeft + (innerHeight > 500 ? 22 : 0)), ancho = () => mapa.clientWidth - izq() - der(), arriba = () => (movil() ? 60 : innerHeight > 500 ? 64 : 44), alto = () => mapa.clientHeight - arriba(), cabeEn = (k) => Math.min(ancho() / MED[k][0], alto() / MED[k][1]), cabe = () => cabeEn(forma);
const caja = (k) => [...REG[k][forma], REG[k].w, REG[k].h], pon = (reg, x, y) => { const c = caja(reg); return [c[0] + x, c[1] + y]; }, donde = (p) => pon(p.reg, p.x, p.y);
function dibuja() {
  // Con margen: la barra del navegador, al esconderse, no recoloca el mapa
  if (forma && suelto && movil()) return; const q = cabeEn("ancho") / cabeEn("alto") / (movil() ? 1.05 : .9), f = q > 1 ? "ancho" : "alto"; if (forma === f || forma && Math.abs(q - 1) < .08) return; forma = f; RED = null;
  const [W, H] = MED[f]; mundo.style.width = W + "px"; mundo.style.height = H + "px";
  const luces = Object.entries(CIU).flatMap(([k, l]) => l.flatMap(([, x, y]) => { const [a, b] = pon(k, x, y); return [[-3, -2], [2, -3], [-1, 2], [3, 1]].map(([i, j]) => `${a + i}px ${b + j}px 0 0 #ffe88a`).concat(`${a}px ${b}px 10px 7px rgba(255,205,90,.75)`); })).join();
  mundo.innerHTML = Object.entries(REG).map(([k, g]) => { const [x, y, w, h] = caja(k); return `<div class="region${g.n ? " nube" : ""}" ${g.n ? `data-nube="${k}"` : ""} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background-image:url(img/mapa/${g.n ? "nube_" : ""}${k}.png)"></div>`; }).join("")
    + BIC.map((b, i) => `<div class="bicho${b[6] ? " vuela" : ""}" data-bicho="${i}"></div>`).join("")
    + CLIMA.map(([q, k, x, y, w, h], i) => { const [a, b] = pon(k, x, y); return `<canvas class="clima ${q}" data-clima="${i}" width="${w}" height="${h}" style="left:${a - w / 2}px;top:${b - h / 2}px"></canvas>`; }).join("")
    + `<div class="luz"></div><i class="faroles" style="box-shadow:${luces}"></i><div class="yo-mapa"><b></b><i></i></div>`
    + Object.entries(CIU).map(([k, l]) => l.map(([n, cx, cy, la]) => { const [x, y] = pon(k, cx, cy), [i, j] = { a: [0, -10], d: [10, 0], i: [-10, 0] }[la] || [0, 9]; return `<span class="ciudad${la ? " c" + la : ""}" style="left:${x + i}px;top:${y + j}px">${n}</span>`; }).join("")).join("")
    + Object.entries(REG).map(([k, g]) => (g.t || [[g.n, g.w / 2, g.h / 2]]).map((t) => { const [x, y] = pon(k, t[1], t[2]); return `<button type="button" class="rotulo${g.n ? " tapada" : " cartel c-" + t[0].toLowerCase()}" ${g.n ? 'tabindex="-1" ' : ""}data-${g.n ? "nube" : "region"}="${k}" style="left:${x}px;top:${y}px" aria-label="${g.n ? g.n + ", próximamente" : "Acercar a " + t[0]}">${g.n ? t[0] : `<span>${t[0]}</span>`}${g.n ? "<small>Próximamente</small>" : ""}</button>`; }).join("")).join("")
    + PTS.map((p, i) => { const [x, y] = donde(p); return `<button type="button" class="punto ${p.r ? "r" + p.r : p.ruta ? "ruta" + (p.ruta === "sinnoh" ? "" : " otra") : "cerrado"}" data-punto="${i}" style="left:${x}px;top:${y}px"><i>${p.r ? "" : p.ruta ? `<img src="img/mapa/inicio_${p.ruta}.png" alt="">` : ""}</i>${p.r ? `<u hidden></u><b>${CONTRAS[p.r].n}<em hidden></em></b>` : p.ruta ? "<em>La Ruta</em>" : "<b>?</b>"}</button>`; }).join("");
  ponEvento(); hora(); marca(); ponYo(); viste(); if (camRuta) hitos();
  if (!dibuja.ya) { dibuja.ya = 1; mundo.classList.add("espera"); const fin = () => { mundo.classList.remove("espera"); const p = $("previo"); if (p) setTimeout(() => p.remove(), 260); }; Promise.all(Object.entries(REG).filter(([, g]) => !g.n).map(([k, g]) => new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = `img/mapa/${g.n ? "nube_" : ""}${k}.png`; }))).then(fin); setTimeout(fin, 9000); }
}
// ---------- la hora de quien mira ----------
// Como en HeartGold: de día normal, al atardecer (y al amanecer) naranja, y de noche azul con las ciudades encendidas. En invierno anochece antes (meses de España)
// La cuenta está en index.html (laHora): el mapa sale ya de noche antes de que cargue esto
function hora() { laHora(); }
setInterval(hora, 60000);

// ---------- la cámara ----------
let suelto = false, anim = 0;
const MAX = 9, tope = (z) => Math.max(cabe() * .75, Math.min(MAX, z)), para = () => { cancelAnimationFrame(anim); anim = 0; };
function mueve(x, y, z) {
  const l = izq(), w = ancho(), u = arriba(), h = alto(), [W, H] = MED[forma]; if (h < 12 || w < 40) return; z = tope(z);
  const lim = (v, t, c) => Math.max(Math.min(c * .35, c / 2) - t, Math.min(c * .65, v)); cam = { z, x: l + lim(x - l, W * z, w), y: u + lim(y - u, H * z, h) };
  const p = (Math.min(1, Math.max(z < .5 ? .66 : .8, z / .85)) / z).toFixed(4); if (mueve.p !== p) { mundo.style.setProperty("--p", mueve.p = p); mundo.style.setProperty("--t", (Math.max(1, p * z) / z).toFixed(4)); }
  mundo.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${z})`; mapa.style.backgroundSize = 128 * z + "px"; mapa.style.backgroundPosition = `${cam.x}px ${cam.y}px`;
  mundo.classList.toggle("cerca", z >= 2.1); mundo.classList.toggle("lejos", z < .6); mundo.classList.toggle("medio", z < .9); clearTimeout(mueve.t); mueve.t = setTimeout(nombres, 90); boton();
}
const medio = () => [izq() + ancho() / 2, arriba() + alto() / 2];
function viaja(x, y, z, luego) {
  para(); if (mapa.clientHeight < 40) { luego && luego(); return; } z = tope(z); if (quieto || !cam) { mueve(x, y, z); luego && luego(); return; }
  const c0 = { ...cam }, [mx, my] = medio(), a = [(mx - c0.x) / c0.z, (my - c0.y) / c0.z], b = [(mx - x) / z, (my - y) / z], t0 = performance.now();
  const paso = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / 420)), e = k < .5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2, q = c0.z * (z / c0.z) ** e, u = Math.abs(z - c0.z) < .01 ? e : (1 / c0.z - 1 / q) / (1 / c0.z - 1 / z);
    mueve(mx - (a[0] + (b[0] - a[0]) * u) * q, my - (a[1] + (b[1] - a[1]) * u) * q, q); if (k < 1) anim = requestAnimationFrame(paso); else { anim = 0; luego && luego(); } }; anim = requestAnimationFrame(paso);
}
const centra = (x, y, z, luego) => { const [mx, my] = medio(); viaja(mx - x * z, my - y * z, z, luego); };
const todo = (v) => { if (mapa.clientHeight < 40) return; suelto = false; const z = cabe(), [W, H] = MED[forma], x = izq() + (ancho() - W * z) / 2, y = arriba() + (alto() - H * z) / 2; if (v) viaja(x, y, z); else { para(); mueve(x, y, z); } };
const acerca = (f, x, y) => { if (x == null) { [x, y] = medio(); if (f > 1 && !suelto && cam) { const [a, b] = donde(sel.r ? sel : PTS[RIVAL_ES - 1]); x = cam.x + a * cam.z; y = cam.y + b * cam.z; } } suelto = true; if (f > 1) encoge(true); const z = tope(cam.z * f); viaja(x - (x - cam.x) * z / cam.z, y - (y - cam.y) * z / cam.z, z); };
const enfoca = (k) => { const r = { sinnoh: 1, johto: 2, hoenn: 3 }[k]; if (r && r !== RIVAL_ES && !camRuta) ponRival(r); encoge(true); const [x, y, w, h] = caja(k); suelto = true; centra(x + w / 2, y + h / 2, Math.min(4, Math.min(ancho() / w, alto() / h))); };
// De cerca salen los nombres de las ciudades que caben sin pisarse
function nombres() {
  const cerca = cam.z >= 2.1, puestos = cerca ? [...mundo.querySelectorAll(".punto,.rotulo")].map((q) => q.getBoundingClientRect()) : [];
  mundo.querySelectorAll(".ciudad").forEach((q) => { let ve = false; if (cerca) { const r = q.getBoundingClientRect(); ve = r.right > 0 && r.left < innerWidth && !puestos.some((p) => r.left < p.right + 3 && r.right > p.left - 3 && r.top < p.bottom + 2 && r.bottom > p.top - 2); if (ve) puestos.push(r); } q.classList.toggle("ve", ve); });
  // 31/12: con el móvil tumbado, el cartel de Hoenn tapaba el de Johto. Si dos se pisan, ninguno
  const cs = [...mundo.querySelectorAll(".rotulo.cartel")].map((q) => q.getBoundingClientRect()).filter((r) => r.width); mundo.classList.toggle("se-pisan", cs.some((r, i) => cs.some((p, j) => j > i && r.left < p.right && r.right > p.left && r.top < p.bottom && r.bottom > p.top)));
}
const flota = sitio.querySelector(".flota"), boton = () => { if (camRuta) { flota.hidden = vista() !== "jugar"; flota.textContent = "Volver al mapa"; $("duelo").hidden = true; return; } flota.hidden = !(dentro || suelto || !sel.r) || !conMapa(); flota.textContent = dentro ? "Volver al mapa" : "Ver todo"; $("duelo").hidden = dentro; };

// ---------- tu entrenador ----------
// Va por los caminos amarillos, cruza el mar en Lapras y se queda donde lo dejaste. Lleva tu skin si en los juegos tiene muñequito; si no, León o Maya
const OTRA = { 7: 1, 22: 1, 30: 1, 47: 1, 50: 1, 108: 1, 110: 1, 111: 1, 125: 1, 127: 1, 163: 1, 164: 1, 166: 1, 168: 1, 171: 1, 174: 1, 176: 1, 179: 1, 181: 1, 192: 1, 193: 1, 194: 1, 195: 1, 197: 1, 199: 1, 201: 1, 203: 1, 206: 1, 207: 1, 208: 1, 213: 1, 215: 1, 216: 1, 219: 1, 221: 1 }, SIN = new Set([122, 124, 125, 126, 127, 128, 130, 135, 163, 164, 22, 23, 27, 28, 29, 30, 31, 39, 40, 47, 49, 50, 51, 52, 107, 108, 109, 110, 111, 7]);
const DONDE = "reto-mapa-yo"; let yo = null, andando = null, va = null, entrando = null;      // va: por dónde va andando; entrando: el rival al que se dirige
try { const v = JSON.parse(ALMACEN.getItem(DONDE)); if (v && REG[v[0]] && CIU[v[0]] && v[1] >= 0 && v[1] < REG[v[0]].w && v[2] >= 0 && v[2] < REG[v[0]].h) yo = v; } catch (e) {}
yo = yo || ["sinnoh", 51, 199];                                    // Hojaverde, donde empieza Platino
const elYo = () => mundo.querySelector(".yo-mapa");
function ponYo(p = pon(...yo), dir = 1, paso = 0, mar = false) { const e = elYo(); if (!e) return; e.style.left = p[0] + "px"; e.style.top = p[1] + "px"; e.classList.toggle("nada", mar); e.lastChild.style.backgroundPosition = `${-32 * paso}px ${-32 * dir}px`; if (mar) e.firstChild.style.backgroundPosition = `${-64 * ({ 0: 4, 1: 4, 2: 0, 3: 2 }[dir] + (paso & 1))}px -320px`; aqui(); }
function viste() { const e = elYo(); if (!e) return; let s = 0; try { s = +miClub().lleva.s || 0; } catch (x) {} s = SIN.has(s) || s > 164 ? OTRA[s] || 0 : s; e.lastChild.style.backgroundImage = document.querySelector(".ic-perfil").style.backgroundImage = `url(img/mapa/anda/${s}.png)`; }
// Los caminos salen del propio dibujo: casillas de 4 px y lo que cuesta cruzar cada una
let RED = null; const C = 4;
function red() {
  if (RED) return RED; if (Object.keys(CIU).some((k) => !tierra[k])) return null;
  const [W, H] = MED[forma], w = Math.ceil(W / C), h = Math.ceil(H / C), c = new Float32Array(w * h).fill(9), mar = new Uint8Array(w * h).fill(1);
  for (const k in CIU) { const [x0, y0] = caja(k), t = tierra[k];
    for (let j = Math.floor(y0 / C); j <= (y0 + t.height) / C; j++) for (let i = Math.floor(x0 / C); i <= (x0 + t.width) / C; i++) { if (i < 0 || j < 0 || i >= w || j >= h) continue;
      let cam = 0, tie = 0, ciu = 0, agua = 0; for (let b = 0; b < C; b++) for (let a = 0; a < C; a++) { const x = i * C + a - x0, y = j * C + b - y0; if (x < 0 || y < 0 || x >= t.width || y >= t.height) continue; const o = (y * t.width + x) * 4, D = t.data; if (D[o + 3] < 128) continue; const r = D[o], g = D[o + 1], z = D[o + 2];
        if (r > 215 && g > 200 && z < 150) cam++; else if (r > 205 && g < 130) ciu++; else if (z > r + 30 && z > 170) agua++; else tie++; }
      const q = j * w + i; if (cam + ciu > 2) { c[q] = 1; mar[q] = 0; } else if (tie > 6) { c[q] = 18; mar[q] = 0; } else if (agua > 3) c[q] = 1.6; } }
  return RED = { w, h, c, mar };
}
function ruta(a, b) {
  const g = red(), recta = [[...a, 0], [...b, 0]]; if (!g) return recta;
  const { w, h, c, mar } = g, id = (p) => Math.min(h - 1, Math.max(0, Math.floor(p[1] / C))) * w + Math.min(w - 1, Math.max(0, Math.floor(p[0] / C))), A = id(a), Z = id(b), d = new Float64Array(w * h).fill(1e9), de = new Int32Array(w * h).fill(-1), M = [];
  const mete = (v, n) => { let i = M.push([v, n]) - 1; while (i) { const p = (i - 1) >> 1; if (M[p][0] <= M[i][0]) break; [M[p], M[i]] = [M[i], M[p]]; i = p; } }, saca = () => { const r = M[0], u = M.pop(); if (M.length) { M[0] = u; let i = 0; for (;;) { let m = i; for (const k of [2 * i + 1, 2 * i + 2]) if (k < M.length && M[k][0] < M[m][0]) m = k; if (m === i) break; [M[m], M[i]] = [M[i], M[m]]; i = m; } } return r; };
  d[A] = 0; mete(0, A);
  while (M.length) { const [v, n] = saca(); if (n === Z) break; if (v > d[n]) continue; const x = n % w, y = (n - x) / w; for (const [i, j, q] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]]) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const m = Y * w + X, e = v + c[m] * q; if (e < d[m]) { d[m] = e; de[m] = n; mete(e, m); } } }
  const r = []; for (let n = Z; n >= 0; n = de[n]) r.push([n % w * C + 2, Math.floor(n / w) * C + 2, mar[n]]); r.reverse(); if (r.length < 2) return recta; r[0] = [...a, 0]; r[r.length - 1] = [...b, 0]; return r;
}
function camina(reg, x, y, sigue, luego) {
  const a = va || pon(...yo), b = pon(reg, x, y); if (andando) andando(true); const fin = () => { yo = [reg, x, y]; ALMACEN.setItem(DONDE, JSON.stringify(yo)); ponYo(); luego && luego(); };
  const r = quieto || document.hidden || mapa.clientHeight < 40 ? [] : ruta(a, b), L = [0]; for (let i = 1; i < r.length; i++) L.push(L[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]));
  const T = L[L.length - 1]; if (r.length < 2 || T < 6) { fin(); return; }
  para(); const dura = Math.min(1500, Math.max(450, T * 7)), t0 = performance.now(), c0 = { ...cam }, m0 = medio(), o0 = [(m0[0] - c0.x) / c0.z, (m0[1] - c0.y) / c0.z], z1 = Math.max(cabe() * 1.5, Math.min(2.6, c0.z * 1.8)); let i = 1, f = 0, dir = 1;
  const acaba = (cortado) => { cancelAnimationFrame(f); andando = va = null; if (cortado) { yo = [reg, x, y]; ALMACEN.setItem(DONDE, JSON.stringify(yo)); ponYo(); } else fin(); }; andando = acaba;
  const paso = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / dura)), s = T * k; while (i < r.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), p = [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * u, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * u], q = r[Math.min(r.length - 1, i + 2)], dx = q[0] - r[i - 1][0], dy = q[1] - r[i - 1][1];
    va = p; if (dx || dy) dir = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 2 : 3) : dy < 0 ? 0 : 1; ponYo(p, dir, Math.floor((t - t0) / 90) % 4, !!r[i][2]);
    if (sigue) { const e = Math.min(1, k * 3), g = e * e * (3 - 2 * e), z = c0.z + (z1 - c0.z) * g, [mx, my] = medio(); mueve(mx - (o0[0] + (p[0] - o0[0]) * g) * z, my - (o0[1] + (p[1] - o0[1]) * g) * z, z); }
    if (k < 1) f = requestAnimationFrame(paso); else acaba(false); }; f = requestAnimationFrame(paso);
}

// ---------- la subida (29/12): la gente de hoy, por el camino de cada rival ----------
// Cada uno está donde ha llegado: de 0 a 5 tumbados, más abajo o más arriba del camino; los que le han ganado, a su alrededor. 31/12 (Pau): solo se ve el tuyo; los demás jugadores ya no salen en el mapa
const SALE = [["sinnoh", 51, 199], ["johto", 108, 118], ["hoenn", 53, 115]], CAM = {}; let mios = [-1, -1, -1], conTabla = false;
function camino(r) {
  const k = forma + r; if (CAM[k]) return CAM[k]; if (!red()) return null; const p = PTS[r - 1], m = ruta(pon(...SALE[r - 1]), pon(p.reg, p.x, p.y + 16)), l = [0];
  for (let i = 1; i < m.length; i++) l.push(l[i - 1] + Math.hypot(m[i][0] - m[i - 1][0], m[i][1] - m[i - 1][1])); return CAM[k] = { m, l, t: l[l.length - 1] };
}
function enCamino(r, f) { const c = camino(r); if (!c) return null; const s = c.t * Math.max(0, Math.min(1, f)); let i = 1; while (i < c.m.length - 1 && c.l[i] < s) i++; const a = c.m[i - 1], b = c.m[i], u = (s - c.l[i - 1]) / (c.l[i] - c.l[i - 1] || 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, b[0] < a[0] ? 2 : 3]; }
const altura = (n) => .05 + n * .145, cifra = (t, k) => { let h = 2166136261 ^ k; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
function gente() {      // hasta dónde has llegado tú hoy con cada uno
  const yoSoy = idJugador(); conTabla = true;
  for (const r of LOS_TRES) { const yo1 = tablaRanking(true, claveRival("tope", r), true).todos.find((q) => q.quien === yoSoy); mios[r - 1] = yo1 ? Math.max(0, yo1.w ? 6 : yo1.mejor) : -1; }
}
// Si hoy has llegado más arriba que la última vez que miraste, tu entrenador sube hasta su sitio
const PASO = "reto-mapa-paso"; function sube() {
  if (dentro || camRuta || entrando || vista() !== "jugar" || !$("r-juego").hidden || !red()) return; const r = RIVAL_ES, n = mios[r - 1]; if (n < 0) return; let v = {}; try { v = JSON.parse(ALMACEN.getItem(PASO)) || {}; } catch (e) {}
  if (v.d === hoy && (v[r] ?? -1) >= n) return; const antes = v.d === hoy ? v : { d: hoy }; 
  const p = enCamino(r, n === 6 ? 1 : altura(n)), reg = PTS[r - 1].reg, c = caja(reg); if (p) setTimeout(() => { if (!dentro && !entrando && vista() === "jugar" && !andando) { ALMACEN.setItem(PASO, JSON.stringify({ ...antes, [r]: n })); camina(reg, Math.round(p[0] - c[0]), Math.round(p[1] - c[1]), false, () => { const e = elYo(); if (e) rebota(e, "llega"); }); } }, 700);
}

// ---------- lo que se mueve solo: a pasos, como en el juego ----------
const donB = (b) => pon(b[2], b[3], b[4]), gotas = CLIMA.map(([q, , , , w, h]) => Array.from({ length: q === "nieve" ? 26 : 30 }, () => [Math.random() * w, Math.random() * h, Math.random() < .3 ? 2 : 1])); let tic = 0;
function anda() {
  if (document.hidden || dentro || !conMapa() || (movil() && document.querySelector("dialog[open]")) || document.documentElement.classList.contains("jugando") || !$("r-juego").hidden) return; tic++;
  mundo.querySelectorAll("[data-bicho]").forEach((el, i) => { const b = BIC[i], [x, y] = donB(b), d = b[5], n = d * 4 || 1, f = (tic + i * 37) % n, ida = f < n / 2, dx = d ? Math.round(ida ? f - d : 3 * d - f) : 0; b.dx = dx; const cu = d ? (ida ? 2 : 0) + (tic >> 1 & 1) : 4 + (tic >> 3 & 1); el.style.cssText = `left:${x + dx}px;top:${y + (b[6] ? (tic >> 2 & 1) : 0)}px;background-position:${-64 * cu}px ${-64 * b[0]}px`; });
  mundo.querySelectorAll("[data-clima]").forEach((c, i) => { const x = c.getContext("2d"), w = c.width, h = c.height, llueve = CLIMA[i][0] === "lluvia"; x.clearRect(0, 0, w, h);
    if (llueve) { x.fillStyle = "rgba(36,60,110,.3)"; for (let v = 0; v < h; v += 2) { const k = Math.round(w / 2 * Math.sqrt(Math.max(0, 1 - ((v - h / 2) / (h / 2)) ** 2)) / 2) * 2; x.fillRect(w / 2 - k, v, k * 2, 2); } } x.fillStyle = llueve ? "#e8f6ff" : "#fff";
    for (const g of gotas[i]) { if (llueve) { g[1] += 7; g[0] -= 2; } else { g[1] += g[2] * .9; g[0] += Math.sin((tic + g[2] * 9) / 7) * .6; } if (g[1] > h) { g[1] = 0; g[0] = Math.random() * w; } if (g[0] < 0) g[0] += w; const ox = (g[0] - w / 2) / (w / 2), oy = (g[1] - h / 2) / (h / 2); if (ox * ox + oy * oy > .95) continue; if (llueve) { x.fillRect(g[0] | 0, g[1] | 0, 1, 2); x.fillRect((g[0] | 0) - 1, (g[1] | 0) + 2, 1, 2); } else x.fillRect(g[0] | 0, g[1] | 0, g[2], g[2]); } });
}
if (!quieto) setInterval(anda, 140);
const rebota = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
const tierra = {}; for (const k in CIU) { const i = new Image(); i.onload = () => { const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0); tierra[k] = x.getImageData(0, 0, i.width, i.height); if (conTabla && red()) sube(); if (forma && red()) sendas(); }; i.src = `img/mapa/${k}.png`; }
const grita = (n) => { if (typeof SON !== "undefined") SON.grito(n); };
function visita(x, y, fila, num) { const e = document.createElement("div"); e.className = "bicho visita"; e.style.cssText = `left:${x}px;top:${y + 8}px;background-position:-256px ${-64 * fila}px`; mundo.append(e); setTimeout(() => e.remove(), quieto ? 700 : 1000); grita(num); }
// Un toque en el mapa: lo más cercano al dedo. Pokémon, ciudad (y tu entrenador va), tierra o mar
function toque(sx, sy) {
  const x = (sx - cam.x) / cam.z, y = (sy - cam.y) / cam.z; let m = null, md = 1e9; const prueba = (q, px, py, r) => { const d = Math.hypot(px - x, py - y); if (d < Math.max(r, 20 / cam.z) && d < md) { md = d; m = q; } };
  BIC.forEach((b, i) => { const [bx, by] = donB(b); prueba({ b, i }, bx + (b.dx || 0), by - 8, 12); }); let i = 0; for (const k in CIU) for (const q of CIU[k]) prueba({ c: i++, k, q }, ...pon(k, q[1], q[2]), 9);
  mundo.querySelectorAll(".dime").forEach((q) => q.classList.remove("dime")); mundo.querySelectorAll(".quien").forEach((q) => q.remove());
  if (m && m.b) { rebota(mundo.querySelector(`[data-bicho="${m.i}"]`), "salta"); grita(m.b[1]); }
  else if (m) { const q = mundo.querySelectorAll(".ciudad")[m.c]; q.classList.add("dime"); clearTimeout(toque.t); toque.t = setTimeout(() => q.classList.remove("dime"), 2600); if (!camRuta) camina(m.k, m.q[1], m.q[2], false); }
  else { let suelo = false; for (const k in tierra) { const [cx, cy] = caja(k), t = tierra[k], a = Math.floor(x - cx), b = Math.floor(y - cy); if (a >= 0 && b >= 0 && a < t.width && b < t.height && t.data[(b * t.width + a) * 4 + 3] > 200) suelo = true; } if (suelo) visita(x, y, 14, 50); else visita(x, y, 13, 129); }
}

// ---------- la escena del rival ----------
const recortes = {}, trae = (u) => recortes[u] || (recortes[u] = new Promise((ok) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => { const c = document.createElement("canvas"); c.width = i.width; c.height = i.height; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(i, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let a = c.width, b = c.height, e = 0, f = 0; for (let y = 0; y < c.height; y++) for (let q = 0; q < c.width; q++) if (d[(y * c.width + q) * 4 + 3] > 8) { a = Math.min(a, q); e = Math.max(e, q); b = Math.min(b, y); f = Math.max(f, y); } ok({ c, x: a, y: b, w: e - a + 1, h: f - b + 1 }); }; i.onerror = () => { delete recortes[u]; ok(null); }; setTimeout(() => { if (!i.complete) { delete recortes[u]; ok(null); } }, 5000); i.src = u; }));      // si no contesta, se sigue sin esa imagen
const SITIOS = [[-70, -66], [0, -80], [74, -74], [-66, -24], [78, -34], [42, 2]], FILA = { 1: [468, 350, 448, 442, 407, 445], 2: [143, 131, 9, 3, 6, 25], 3: [306, 344, 346, 348, 227, 376] };
let turno = 0;
// La escena solo se mueve si se ve: ni con otra pestaña, ni con el perfil abierto, ni en combate, ni con la página detrás
const seVe = () => !document.hidden && $("r-juego").hidden && sitio.clientHeight > 40 && dentro && !document.querySelector("dialog[open]");
const sigueEscena = () => { if (!escena.k && seVe() && conMapa()) escena(true); };
for (const q of ["visibilitychange", "close"]) document.addEventListener(q, () => setTimeout(sigueEscena, 60), true);
async function escena(seguida) {
  const cv = sitio.querySelector(".escena canvas"), k = [RIVAL_ES, sitio.clientWidth, sitio.clientHeight, vista() === "jugar"].join(); if (escena.k === k || sitio.clientHeight < 40) return; escena.k = k;
  const dos = RIVAL_ES === 2, tres = RIVAL_ES === 3, r = elRival(), l0 = izq(), s = Math.max(1, Math.min(Math.floor((sitio.clientWidth - l0) / 195), Math.floor(sitio.clientHeight / 215))) || 1, S = Math.max(sitio.clientHeight / 230 < 2 ? sitio.clientHeight / 200 : 2, s), W = Math.ceil(sitio.clientWidth / S), H = Math.ceil(sitio.clientHeight / S);
  cv.width = W; cv.height = H; cv.style.width = W * S + "px"; cv.style.height = H * S + "px"; const x = cv.getContext("2d"); x.imageSmoothingEnabled = false;
  let mio = 0; try { mio = +miClub().lleva.s || 0; } catch (e) {} const l = l0 / S, c = (W + l) / 2, b = H - 14, f = Math.max(1, Math.min(1.45, (W - l) / 215)), hz = Math.max(52, b - 108);
  const abre = Math.max(1, Math.min(1.45, (H - 30) / 170)), ancho = f > 1.2;      // en PC sobra sitio: el equipo, más separado, y tú, a un lado sin tapar a nadie
  const gente = SITIOS.map(([a, d], i) => ({ u: spriteDe(FILA[RIVAL_ES][i], conRival("tope")), x: c + a * f, y: Math.round(b - 24 + d * abre) })); gente.push({ u: r.pie, x: c - 6, y: b - 12 }, { u: `img/club/espalda_${typeof ESPALDA === "object" && mio in ESPALDA ? ESPALDA[mio] : 0}.png`, x: c - (ancho ? 80 : 62) * f, y: H + (ancho ? 0 : Math.max(0, Math.round(26 - (H - 140) * .6))), espalda: 1 });
  const yoT = ++turno, sala = await trae(r.sala || "img/platino/sala.png"), im = await Promise.all(gente.map((g) => trae(g.u))); if (yoT !== turno || !sala) { if (!sala) escena.k = ""; return; } const cojo = im.some((i) => !i); if (cojo && (escena.n = (escena.n || 0) + 1) < 5) setTimeout(() => { if (yoT === turno && seVe()) { escena.k = ""; escena(true); } }, 6000);
  const nieve = dos ? Array.from({ length: Math.round(W * H / 700) }, () => [Math.random() * W, Math.random() * H, Math.random() < .3 ? 2 : 1, .25 + Math.random() * .5]) : tres ? Array.from({ length: Math.round(W / 26) }, () => [Math.random() * W | 0, Math.random() * H, 1, 2.6 + Math.random() * 1.6]) : [], t0 = performance.now() - (seguida ? 9000 : 0), sx = sala.c.getContext("2d");
  const tono = (y) => { const d = sx.getImageData(0, y, 256, 1).data, n = [0, 0, 0]; for (let i = 0; i < 1024; i++) if (i % 4 < 3) n[i % 4] += d[i] / 256; return `rgb(${n.map(Math.round)})`; }, cielo = tono(0), suelo = tono(143), orden = gente.map((g, i) => ({ ...g, i: im[i] })).filter((g) => g.i).sort((p, q) => p.y - q.y);
  let antes = 0; const pinta = (t) => { if (yoT !== turno) return; if (!seVe()) { escena.k = ""; return; } if (antes && t - antes < 30) { requestAnimationFrame(pinta); return; } const dt = antes ? Math.min(4, (t - antes) / 16.7) : 1; antes = t; const y0 = hz - 58; x.fillStyle = cielo; x.fillRect(0, 0, W, Math.max(0, y0) + 1); x.fillStyle = suelo; x.fillRect(0, y0 + 143, W, Math.max(0, H - y0 - 143)); const c0 = Math.round(W / 2 - 128);
    for (let j = -3; j <= 3; j++) { const q = c0 + j * 256; if (q > W || q < -256) continue; if (j & 1) { x.save(); x.translate(q + 256, 0); x.scale(-1, 1); x.drawImage(sala.c, 0, y0); x.restore(); } else x.drawImage(sala.c, q, y0); }
    orden.forEach((g, n) => { const a = quieto ? 1 : Math.min(1, Math.max(0, (t - t0 - 80 - n * 50) / 220)); if (!a) return; const i = g.i, px = Math.round(g.x - i.w / 2), py = Math.round(g.y - i.h);
      if (!g.espalda) { const q = Math.round(i.w * .42); x.fillStyle = dos ? "rgba(10,10,25,.4)" : "rgba(60,40,80,.28)"; for (let v = -4; v <= 4; v++) { const m = Math.round(q * Math.sqrt(1 - v * v / 20)); x.fillRect(Math.round(g.x) - m, g.y + v - 1, m * 2, 1); } }
      x.save(); if (a < 1) x.filter = "brightness(0) invert(1)"; x.drawImage(i.c, i.x, i.y, i.w, i.h, px, py, i.w, i.h); x.restore(); });
    x.fillStyle = "#fff"; for (const n of nieve) { n[1] += n[3] * dt; if (tres) { if (n[1] > b - 40 + n[0] % 40) { n[1] = -Math.random() * H * 1.5; n[0] = Math.random() * W | 0; } x.fillStyle = "#9fd4ec"; x.fillRect(n[0], n[1] | 0, 1, 4); continue; } n[0] -= n[3] * .6 * dt; if (n[1] > H) n[1] = 0; if (n[0] < 0) n[0] = W; x.fillRect(n[0] | 0, n[1] | 0, n[2], n[2]); }
    if (!quieto && (nieve.length || t - t0 < 1500)) requestAnimationFrame(pinta); }; requestAnimationFrame(pinta);
}

// ---------- la ficha y las pestañas ----------
// 01/01 (Pau): con el mapa en grande en el móvil, una banda lleva al Discord. La frase, según cómo te haya ido hoy; cada vez que lo agrandas, la siguiente
let dcVa = -1; const fraseDc = () => { quitaDc();
  const a = $("dc-mapa"), m = conRival("tope"), n = elRival().n, gano = ALMACEN.getItem(`reto-cintia-gano-${hoy}-rapido-${m}`) === "1", juega = intentosHoy("rapido-" + m) > 0;
  const L = [gano ? ["presume", `¿Ya has ganado a ${n}?`, "Ven al Discord a presumir"] : juega ? ["consejo", `¿Se te resiste ${n}?`, "Pide consejo en el Discord"] : ["consejo", `¿Cómo se le gana a ${n}?`, "Pregunta en el Discord"], ["rival", "¿Buscas rival?", "Queda en el Discord"], ["opinion", "¿Qué le falta a la web?", "Dímelo en el Discord"]];
  const [k, t, s] = L[dcVa = (dcVa + 1) % L.length]; a.dataset.frase = k; a.querySelector("b").textContent = t; a.querySelector("small").textContent = s; if (!fraseDc.ya) { fraseDc.ya = true; contar("mapa-grande"); }
};
// La X la quita hasta el equipo del día siguiente
const quitaDc = () => B.classList.toggle("sin-dc", ALMACEN.getItem("reto-cintia-sin-dc") === hoy);
$("dc-cierra").onclick = () => { ALMACEN.setItem("reto-cintia-sin-dc", hoy); quitaDc(); contar("discord-mapa-cerrar"); };
// El mapa se pone en grande arrastrándolo o bajando la ficha por la rayita: se mira la clase, no quién la pone (01/01: por la rayita salía sin frase y sin hacer caso a la X)
// 02/01: en La Ruta, al bajar o subir la ficha el mapa se vuelve a encuadrar en cuanto la sueltas
function reencuadra() { clearTimeout(reencuadra.t); reencuadra.t = setTimeout(() => { if (B.classList.contains("tirando")) return reencuadra(); if (camRuta && camRuta.k <= RUTA_FIN && !andando && vista() === "jugar") RUTA_MAPA.mira(camRuta.k); }, 260); }
let eraMini = false; new MutationObserver(() => { const m = B.classList.contains("mini"), entra = m && !eraMini; if (m !== eraMini && camRuta && movil()) reencuadra(); eraMini = m; if (entra && movil()) fraseDc(); }).observe(B, { attributes: true, attributeFilter: ["class"] });
const encoge = (si) => { if (si && !sel.r) { sel = PTS[RIVAL_ES - 1]; pinta(); } if (movil()) { B.classList.toggle("mini", si); B.classList.remove("alta"); } };
function marca() {
  mundo.querySelectorAll(".punto[data-punto]").forEach((b, i) => { const p = PTS[i]; b.classList.toggle("si", p === sel); if (p.ruta) { b.setAttribute("aria-label", `La Ruta${p.n ? ` de ${p.n}` : ""}: sal de ${p.s} y llega hasta la Liga`); return; } if (!p.r) { b.setAttribute("aria-label", `Rival por descubrir, ${p.s}`); return; }
    const n = hoyGanan[p.r - 1], ya = yaCaido[p.r - 1], u = b.querySelector("u"), e = b.querySelector("em"); u.hidden = !ya; e.hidden = !n; e.innerHTML = `${miles(n)} ${n === 1 ? "victoria" : "victorias"}<span> hoy</span>`;
    b.setAttribute("aria-label", `${CONTRAS[p.r].n}, ${p.s}${ya ? ". Ya le has ganado" : ""}${n ? `. ${e.textContent}` : ""}`); });
}
// Su equipo: se toca uno, salta, grita y dice qué lleva. Los datos salen de las listas de index.html y app.js (#equipo-1, 2 y 3)
const LLAMA = { 468: "Togekiss", 350: "Milotic", 448: "Lucario", 442: "Spiritomb", 407: "Roserade", 445: "Garchomp", 143: "Snorlax", 131: "Lapras", 9: "Blastoise", 3: "Venusaur", 6: "Charizard", 25: "Pikachu", 227: "Skarmory", 344: "Claydol", 306: "Aggron", 346: "Cradily", 348: "Armaldo", 376: "Metagross" };
const LLEVA = { "Restos": 3, "Lodo Negro": 4, "Vidasfera": 5, "Baya Zidra": 6, "Bola Luminosa": 7, "Cinta Experto": 8 };
function dato(e) {
  $("su-equipo").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.e === e)); B.classList.toggle("con-dato", !!e);
  if (!e) { $("su-dato").textContent = RIVAL_ES === 3 ? "Tócalos y ves qué llevan. Y en Renclot y Aleatorio, encima, tormenta de arena." : RIVAL_ES === 2 ? "Tócalos y ves qué llevan. Y encima graniza todo el rato." : "Tócalos y ves qué llevan. En Renclot y Aleatorio van 22 niveles por encima del juego. Ni de coña es justo."; return; }
  const li = [...$("equipo-" + RIVAL_ES).querySelectorAll("li")].find((l) => l.querySelector("img").getAttribute("src").endsWith(`/${e}.png`)); if (!li) return; const n = li.children[2], o = li.children[3].textContent;
  $("su-dato").innerHTML = `<i style="background-position:${-32 * LLEVA[o]}px 0"></i><span><b>${li.children[1].textContent}</b> lleva ${o}. ${n.firstChild.textContent.trim()}, y ${n.querySelector("small").textContent.replace(/[()]/g, "")} en Normal.</span>`;
}
$("su-equipo").onclick = (ev) => { const b = ev.target.closest("button"); if (!b) return; const e = +b.dataset.e, ya = b.getAttribute("aria-pressed") === "true"; dato(ya ? 0 : e); if (!ya) { rebota(b, "salta"); grita(e); } };
// En la escena, al otro rival de un toque o deslizando el dedo, sin volver al mapa
function cambia(r) { if (!dentro) return; cancela(); const p = PTS[r - 1]; yo = [p.reg, p.x, p.y + 16]; ALMACEN.setItem(DONDE, JSON.stringify(yo)); ponYo(); sitio.classList.remove("dentro"); void sitio.offsetWidth; ponRival(p.r); }
const vecino = (n) => (RIVAL_ES - 1 + n + 3) % 3 + 1; $("otro-rival").onclick = (e) => { const q = e.target.closest("button"); if (q) cambia(+q.dataset.r); };
{ const s = sitio.querySelector(".escena"); let a = null; s.addEventListener("touchstart", (e) => { a = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true }); s.addEventListener("touchend", (e) => { if (!a) return; const t = e.changedTouches[0], x = t.clientX - a[0], y = t.clientY - a[1]; a = null; if (vista() === "jugar" && Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) cambia(vecino(x < 0 ? 1 : -1)); }); }
function pinta() {
  const v = vista(), r = elRival(), escenario = false; sitio.classList.toggle("dentro", escenario); B.classList.toggle("cerrada", !sel.r);
  document.querySelectorAll("[data-hoja]").forEach((h) => (h.hidden = h.dataset.hoja !== v)); $("pie").querySelectorAll("button").forEach((b) => { const si = b.dataset.va === v; b.classList.toggle("si", si); if (si) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  $("cerrada").hidden = $("cerrada-ir").hidden = !!sel.r; $("cerrada-sitio").textContent = sel.s; $("cerrada-que").textContent = sel.nube ? "Esta región llega pronto" : "Aquí irá otro rival. Aún no digo quién"; $("cerrada-ir").textContent = `Jugar ya contra ${r.n}`;
  $("ficha-cara").src = `img/vs/cara_${RIVAL_ES}.png`; $("ficha-sitio").textContent = PTS[RIVAL_ES - 1].s.split(", entre")[0];
  const eq = $("su-equipo"); if (eq.dataset.r !== String(RIVAL_ES)) { eq.dataset.r = RIVAL_ES; eq.innerHTML = FILA[RIVAL_ES].map((e) => `<button type="button" data-e="${e}" aria-pressed="false" aria-label="${LLAMA[e]}"><img src="${spriteDe(e, conRival("tope"))}" alt="" width="80" height="80" onerror="this.style.visibility='hidden'"></button>`).join(""); dato(0); }
  const o = $("otro-rival"); o.hidden = !(dentro && v === "jugar"); if (o.dataset.de !== String(RIVAL_ES)) { o.dataset.de = RIVAL_ES; o.innerHTML = LOS_TRES.filter((q) => q !== RIVAL_ES).map((q) => `<button type="button" data-r="${q}" aria-label="Cambiar a ${CONTRAS[q].n}"><img src="img/vs/cara_${q}.png" alt="" width="48" height="48"></button>`).join(""); }
  marca(); boton(); if (escenario && conMapa()) escena(); else escena.k = ""; clearTimeout(atras.t); atras.t = setTimeout(atras, 350);
}
const IBA = {}; function ponVista(v) {
  cancela(); const otra = vista() !== v, era = vista(); if (otra && location.hash && location.hash !== "#club") { const h = document.getElementById(location.hash.slice(1)); if (!h || !h.closest(`[data-hoja="${v}"]`)) history.replaceState(history.state, "", location.pathname + location.search); } if (otra) IBA[vista()] = $("hoja").scrollTop; B.dataset.ve = v; if (otra) encoge(false); if (!sel.r) sel = PTS[RIVAL_ES - 1]; pinta(); if (otra) $("hoja").scrollTop = v === "jugar" ? 0 : IBA[v] || 0; if (otra && v === "jugar" && !dentro) { dibuja(); todo(); } if (otra && era === "perfil") $("club").dispatchEvent(new Event("close")); if (otra && v === "perfil") { contar("perfil-abierto"); if (typeof verClub === "function") verClub(); }      // sin esperar al ranking
}
// 30/12 (Pau): el día del evento, el legendario sale en su sitio del juego. Al tocarlo se abre
function ponEvento() {
  const id = typeof EVENTO === "undefined" ? "" : EVENTO.deHoy(); let b = mundo.querySelector(".punto.ev"); if (!id) { if (b) b.remove(); return; } if (b && b.dataset.evento === id) return; if (b) b.remove();
  const v = EVENTOS[id], [reg, cx, cy, s] = v.en, [x, y] = pon(reg, cx, cy); b = document.createElement("button"); b.type = "button"; b.className = "punto ev" + (EVENTOS[id].en[4] ? " cuelga" : "");      // cuelga: el globo por debajo, para no quedar tapado por el contador ni tapar a nadie
   b.dataset.evento = id; b.style.cssText = `left:${x}px;top:${y}px`; b.setAttribute("aria-label", `Evento de hoy: ${v.n}, en ${s}`);
  b.innerHTML = `<i><img src="img/eventos/${id}_vs.png" alt=""></i><b>${v.n}</b><small>Solo hoy</small>`; mundo.append(b); b.classList.toggle("grupo", !!v.varios);
}
function entra(p) {
  if (p.ruta) return RUTA.abre(p.ruta);
  if (vista() !== "jugar") { const era = vista(); B.dataset.ve = "jugar"; $("hoja").scrollTop = 0; if (era === "perfil") $("club").dispatchEvent(new Event("close")); }      // 31/12: tocar un rival en el mapa enseña siempre su ficha, estés en la pestaña que estés
  cancela(); para(); encoge(false); sel = p;
  if (!p.r) { suelto = true; pinta(); const [x, y] = donde(p); centra(x, y, Math.max(cabe() * 2, 2.4)); return; }
  if (p.r !== RIVAL_ES) ponRival(p.r); else pinta();
  entrando = p; const sigue = () => entrando === p && vista() === "jugar";      // 30/12 (Pau): «que no se vaya el mapa». La cámara solo se mueve si el rival no se ve; el entrenador se para delante del punto, no detrás
  camina(p.reg, p.x, p.y + 16, false, () => sigue() && llega()); aLaVista(p); $("hoja").scrollTop = 0;      // la cámara, después: camina() para cualquier viaje al empezar
}
// Con el mapa entero, sigue entero aunque la ficha crezca; ampliado, se acerca solo si el rival no se ve
function aLaVista(p) { if (!suelto) return todo(true); const [x, y] = donde(p), X = cam.x + x * cam.z, Y = cam.y + y * cam.z; if (X < izq() + 30 || X > izq() + ancho() - 30 || Y < arriba() + 50 || Y > arriba() + alto() - 20) centra(x, y, cam.z); }
function llega() { const p = entrando; para(); entrando = null; if (andando) andando(true); if (p) { pinta(); aLaVista(p); } }
function cancela() { entrando = null; if (andando) andando(true); if (toc) { clearTimeout(toc.k); toc = null; } }      // se cambia de idea: ni entra ni llega el toque que estaba esperando
// Quien llama a scrollIntoView (ligas, combate, tarjeta…) no sabe de pestañas: antes de bajar hasta ahí se abre la suya
function hasta(id) { const h = document.getElementById(id), x = h && h.closest("[data-hoja]"); if (!x) return; ponVista(x.dataset.hoja); if (movil() && id !== "rapido" && x.dataset.hoja === "jugar") { B.classList.remove("mini"); B.classList.add("alta"); } else if (movil()) B.classList.remove("mini"); }
for (const id of ["compartir", "rapido", "vs-caja", "ranking", "liga", "dias"]) $(id).scrollIntoView = function (o) { hasta(id); Element.prototype.scrollIntoView.call(this, o); };
const ancla = () => { const id = location.hash.slice(1), x = id && id !== "club" && document.getElementById(id); if (x && x.closest("[data-hoja]")) { hasta(id); Element.prototype.scrollIntoView.call(x); } };
addEventListener("hashchange", ancla); document.addEventListener("click", (e) => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) ancla(); });

// El botón «atrás» del móvil vuelve de la escena o de una pestaña al mapa, en vez de salir de la web. Espera un poco: el combate hace su propio history.back() al cerrarse
const buscando = () => typeof V !== "undefined" && V.estado === "buscando" && !$("vs-caja").hidden;
function atras() {
  const st = history.state || {}, fuera = dentro || !!camRuta || vista() !== "jugar" || !sel.r || buscando(); if (!$("r-juego").hidden || location.hash || st.rapido) return;
  if (fuera && !st.mapa) history.pushState({ mapa: true, ve: vista() }, ""); else if (fuera && st.ve !== vista()) history.replaceState({ mapa: true, ve: vista() }, ""); else if (!fuera && st.mapa) history.back();
}
addEventListener("popstate", () => { if (atras.solo) { atras.solo = 0; clearTimeout(atras.t); atras.t = setTimeout(atras, 350); return; }      // 31/12: es la ventana que se acaba de cerrar, no el dedo: lo que hayas tocado entre medias se queda
  const st = history.state || {}; if (st.mapa || st.rapido || location.hash || !$("r-juego").hidden || document.querySelector("dialog[open]") || !(dentro || camRuta || vista() !== "jugar" || !sel.r || buscando())) return; if (vista() === "jugar" && buscando()) { dejarDeBuscarVs(); return; } dentro = false; if (vista() !== "jugar") ponVista("jugar"); else flota.onclick(); });

// Con una ventana abierta (cuenta, evento, tarjeta…), «atrás» la cierra en vez de sacar de la web. En combate no: ahí manda rapido_ui.js
if (typeof HTMLDialogElement === "function") {
  const P = HTMLDialogElement.prototype, abrir = P.showModal, otra = () => document.querySelector("dialog[open]"), conDlg = () => (history.state || {}).dlg;
  P.showModal = function () {
    abrir.call(this); if (!$("r-juego").hidden) return; if (!conDlg()) history.pushState({ ...history.state, dlg: 1 }, "");
    if (!this.dlg) { this.dlg = 1; this.addEventListener("close", () => setTimeout(() => { if (conDlg() && !otra() && $("r-juego").hidden) { atras.solo = 1; history.back(); } }, 350)); }
  };
  addEventListener("popstate", () => {
    if (!$("r-juego").hidden) return; const d = otra(); if (conDlg()) { if (!d) history.back(); return; } if (!d) return;
    if (d.dispatchEvent(new Event("cancel", { cancelable: true }))) { d.close(); if (otra()) history.pushState({ ...history.state, dlg: 1 }, ""); } else history.pushState({ ...history.state, dlg: 1 }, "");      // la que no se puede cerrar (apuntar el rescate) se queda
  });
}

// ---------- toques ----------
const asa = carta.querySelector(".asa"), pos = (e) => { const r = mapa.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let arr = 0, toc = null;
$("pie").onclick = (e) => { const b = e.target.closest("[data-va]"); if (!b) return; const v = b.dataset.va; if (v !== vista()) { ponVista(v); return; } if (v === "jugar" && !sel.r && !camRuta) { sel = PTS[RIVAL_ES - 1]; suelto = false; encoge(false); pinta(); todo(true); return; } if ($("hoja").scrollTop > 8) $("hoja").scrollTo({ top: 0, behavior: quieto ? "auto" : "smooth" }); else if (v === "jugar" && !flota.hidden) flota.onclick(); else if (v === "jugar") encoge(false); };
$("cerrada-ir").onclick = () => $("ir-rapido").click();
flota.onclick = () => { if (camRuta) return RUTA.fuera(); cancela(); mundo.querySelectorAll(".quien").forEach((e) => e.remove()); const foco = dentro && document.activeElement === flota; dentro = suelto = false; encoge(false); if (!sel.r) sel = PTS[RIVAL_ES - 1]; dibuja(); pinta(); todo(true); sube(); if (foco) mundo.querySelector(`[data-punto="${PTS.indexOf(sel)}"]`).focus({ preventScroll: true }); };
sitio.addEventListener("click", (e) => {
  if (arr) { arr = 0; return; } if (!e.target.closest(".alma, .caidos-ver, .parada")) cierraCaidos(); if (e.target.closest(".flota, .otro, #mi-boton, .quien")) return; const b = e.target.closest("[data-evento],[data-punto],[data-parada],[data-nube],[data-region],[data-zoom]");
  if (entrando) { if (!b || PTS[b.dataset.punto] === entrando) { llega(); return; } cancela(); para(); }      // tocar otra vez salta el paseo; tocar otra cosa cambia de idea
  if (b && toc) { clearTimeout(toc.k); toc = null; }
  if (!b) { if (!e.target.closest("#mapa")) return; const p = pos(e), ya = performance.now(); if (toc && ya - toc.t < 320 && Math.hypot(p[0] - toc.p[0], p[1] - toc.p[1]) < 36) { clearTimeout(toc.k); toc = null; acerca(2, ...p); return; } if (toc) clearTimeout(toc.k); toc = { t: ya, p, k: setTimeout(() => { toc = null; toque(...p); }, 260) }; return; }
  const d = b.dataset; if (d.evento) { EVENTO.abre(); } else if (d.zoom) acerca(+d.zoom); else if (d.parada) enParada(+d.parada); else if (d.punto) entra(PTS[d.punto]); else if (d.region) enfoca(d.region); else { const t = mundo.querySelector(`.rotulo[data-nube="${d.nube}"]`); if (t) { t.classList.add("dime"); clearTimeout(t.fin); t.fin = setTimeout(() => t.classList.remove("dime"), 2200); } rebota(mundo.querySelector(`.nube[data-nube="${d.nube}"]`), "toca"); }
});
// La ficha del móvil: encogida, normal o alta. Con el asa (toque o arrastre) y al mover el mapa
asa.onclick = () => { if (!asa.ya) { if (B.classList.contains("mini")) B.classList.remove("mini"); else B.classList.toggle("alta"); } asa.ya = 0; };
// La ficha va con el dedo y se queda en la parada más cercana: encogida, normal o alta
let tir = null; const paradas = () => [92, Math.min(innerHeight <= 600 ? 306 : innerHeight <= 760 ? 330 : 432, innerHeight * .62), innerHeight - 72], cual = () => (B.classList.contains("mini") ? 0 : B.classList.contains("alta") ? 2 : 1);
const tiraIni = (y) => { tir = { y, y0: y, h: carta.offsetHeight, t: performance.now(), v: 0, ya: false }; };
const tiraVa = (y) => {
  if (!tir) return false; const d = y - tir.y0; if (!tir.ya && Math.abs(d) < 6) return false; const t = performance.now(); tir.v = tir.v * .5 + (y - tir.y) / Math.max(1, t - tir.t) * .5; tir.y = y; tir.t = t; tir.ya = true;
  const h = Math.max(92, Math.min(innerHeight - 72, tir.h - d)); B.classList.add("tirando"); B.classList.toggle("mini", h < 170); B.classList.remove("alta"); carta.style.height = carta.style.maxHeight = h + "px"; return true;
};
const tiraFin = () => {
  if (!tir) return; const { ya, v } = tir; tir = null; if (!ya) return; const h = carta.offsetHeight - v * 160, p = paradas(); let i = 0; p.forEach((q, k) => { if (Math.abs(q - h) < Math.abs(p[i] - h)) i = k; });
  B.classList.remove("tirando"); carta.style.height = carta.style.maxHeight = ""; B.classList.toggle("mini", i === 0); B.classList.toggle("alta", i === 2);
};
asa.addEventListener("pointerdown", (e) => { asa.ya = 0; asa.setPointerCapture(e.pointerId); tiraIni(e.clientY); });
asa.addEventListener("pointermove", (e) => { if (tiraVa(e.clientY)) asa.ya = 1; });
for (const n of ["pointerup", "pointercancel"]) asa.addEventListener(n, tiraFin);
// Con la ficha arriba del todo, tirar de ella hacia abajo también la baja
const hoja = $("hoja"); let tHoja = null;
hoja.addEventListener("touchstart", (e) => { tHoja = movil() && vista() === "jugar" && hoja.scrollTop <= 0 && e.touches.length === 1 && !e.target.closest("input[type=text], textarea") ? e.touches[0].clientY : null; }, { passive: true });
hoja.addEventListener("touchmove", (e) => { if (tHoja == null) return; const y = e.touches[0].clientY; if (!tir) { if (y - tHoja < -4) { tHoja = null; return; } if (y - tHoja < 8 || cual() === 0) return; tiraIni(tHoja); } if (e.cancelable) e.preventDefault(); tiraVa(y); }, { passive: false });
for (const n of ["touchend", "touchcancel"]) hoja.addEventListener(n, () => { if (tHoja != null) tiraFin(); tHoja = null; });
// Arrastrar con inercia, pellizcar, doble toque, rueda y teclado
const ded = new Map(); let ini = null, vel = [0, 0], ulti = null; const empieza = () => { ini = ded.size ? { cam: { ...cam }, d: [...ded.values()].slice(0, 2).map((p) => [...p]) } : null; };
mapa.addEventListener("pointerdown", (e) => { if (e.button > 0) return; if (!ded.size) arr = 0; if (!entrando) para(); vel = [0, 0]; ulti = null; ded.set(e.pointerId, pos(e)); empieza(); });
addEventListener("pointermove", (e) => {
  if (!ded.has(e.pointerId) || !ini) return; ded.set(e.pointerId, pos(e)); const a = ini.d, b = [...ded.values()].slice(0, 2), c = ini.cam;
  if (b.length === 1) { const x = b[0][0] - a[0][0], y = b[0][1] - a[0][1]; if (!arr && Math.hypot(x, y) < 8) return; if (!arr) { arr = 1; if (entrando || toc) { cancela(); para(); empieza(); return; } mapa.classList.add("arrastra"); encoge(true); } suelto = true; const t = performance.now(); if (ulti && t > ulti[2]) { const k = t - ulti[2]; vel = [vel[0] * .6 + (b[0][0] - ulti[0]) / k * .4, vel[1] * .6 + (b[0][1] - ulti[1]) / k * .4]; } ulti = [...b[0], t]; mueve(c.x + x, c.y + y, c.z); }
  else { if (!arr) { arr = 1; if (entrando || toc) { cancela(); para(); empieza(); return; } encoge(true); } suelto = true; ulti = null; vel = [0, 0]; const l = (q) => Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1]) || 1, m = (q) => [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], z = tope(c.z * l(b) / l(a)), A = m(a), Z = m(b); mueve(Z[0] - (A[0] - c.x) * z / c.z, Z[1] - (A[1] - c.y) * z / c.z, z); }
});
const suelta = (e) => {
  if (!ded.delete(e.pointerId)) return; mapa.classList.remove("arrastra"); empieza(); if (!arr || ded.size) return; setTimeout(() => { if (!ded.size) arr = 0; }, 60);
  if (quieto || !ulti || performance.now() - ulti[2] > 70 || Math.hypot(...vel) < .08) return; let [vx, vy] = vel, t0 = performance.now();
  const paso = (t) => { const k = Math.min(40, Math.max(0, t - t0)); t0 = t; mueve(cam.x + vx * k, cam.y + vy * k, cam.z); const f = Math.exp(-k / 280); vx *= f; vy *= f; anim = Math.hypot(vx, vy) > .02 ? requestAnimationFrame(paso) : 0; }; anim = requestAnimationFrame(paso);
};
addEventListener("pointerup", suelta); addEventListener("pointercancel", suelta); mapa.addEventListener("dragstart", (e) => e.preventDefault());
mapa.addEventListener("wheel", (e) => { e.preventDefault(); if (entrando) return; para(); suelto = true; const [x, y] = pos(e), z = tope(cam.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015))); mueve(x - (x - cam.x) * z / cam.z, y - (y - cam.y) * z / cam.z, z); }, { passive: false });
addEventListener("keydown", (e) => {
  if (dentro || entrando || vista() !== "jugar" || e.ctrlKey || e.metaKey || e.altKey || !$("r-juego").hidden || document.querySelector("dialog[open]") || e.target.closest("input, textarea, select, #carta")) return; const f = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key];
  if (f) { e.preventDefault(); para(); suelto = true; mueve(cam.x + f[0], cam.y + f[1], cam.z); } else if (e.key === "+") acerca(1.4); else if (e.key === "-") acerca(.7);
});
const recoloca = () => { if (mapa.clientHeight < 150 || !forma) return; clearTimeout(recoloca.t); if (cam && (anim || entrando) && !suelto) recoloca.t = setTimeout(recoloca, 200);      // si pilla la cámara en marcha, se ajusta al acabar
  if (dentro || vista() !== "jugar") { clearTimeout(escena.t); escena.t = setTimeout(() => sitio.classList.contains("dentro") && escena(), 120); } if (cam && !anim && !entrando) { if (suelto) mueve(cam.x, cam.y, cam.z); else { clearTimeout(todo.t); todo.t = setTimeout(() => { if (!suelto && !anim && !entrando && !dentro && vista() === "jugar") { dibuja(); todo(); } }, 60); todo(); } } }; new ResizeObserver(recoloca).observe(mapa);
let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (!movil()) B.classList.remove("mini", "alta"); if (mapa.clientHeight > 40) { dibuja(); pinta(); if (!dentro) todo(); } }, 150); });

pinta(); dibuja(); pinta(); todo(); anda(); document.documentElement.classList.add("con-mapa"); if (location.hash) ancla();
// Al recargar se vuelve a la pestaña en la que estabas
{ const st = history.state || {}; if (st.mapa) { if (!location.hash && st.ve && st.ve !== "jugar") ponVista(st.ve); else history.replaceState(null, ""); } }
// El foco del teclado no puede desplazar el mapa: si cae en un punto que no se ve, va la cámara
// Un reto, una liga o un combate con un amigo: la ficha se abre del todo para que se vea el botón
for (const id of ["reto-caja", "liga-caja", "vs-caja"]) { const c = $(id), mira = () => { if (!c.hidden && movil() && vista() === "jugar") { B.classList.remove("mini"); B.classList.add("alta"); } if (id === "vs-caja") setTimeout(atras, 400); }; new MutationObserver(mira).observe(c, { attributes: true, attributeFilter: ["hidden"] }); mira(); }
sitio.addEventListener("scroll", () => { sitio.scrollLeft = sitio.scrollTop = 0; });
mundo.addEventListener("focusin", (e) => { const b = e.target; if (!b.matches(":focus-visible")) return; const r = b.getBoundingClientRect(); if (r.left < izq() || r.right > izq() + ancho() || r.top < arriba() || r.bottom > arriba() + alto()) { const l = parseFloat(b.style.left), a = parseFloat(b.style.top); suelto = true; centra(l, a, cam.z); } });
// ---------- La Ruta: sus paradas en el mapa ----------
const SUBE = 15;      // 02/01 (Pau): el cartel de a quién te toca va en su ciudad y, cuando llegas, se aparta lo justo para quedar encima de tu cabeza (ruta.css: .aqui)
const RUTA_CASA = { sinnoh: ["sinnoh", 51, 199], johto: ["johto", 196, 130], kanto: ["johto", 285, 122], hoenn: ["hoenn", 53, 115] }, regRuta = () => RUTA_CASA[camRuta.reg][0], PARADA = (i) => paradasRuta(camRuta.reg).map((p) => CIU[regRuta()].find((c) => c[0] === p.ciu))[i];
// 02/01 (Pau: «las líneas son muy poco Pokémon y cantan mucho a IA»): no se pinta ninguna línea. Se encienden los píxeles de la propia carretera del mapa, como el Mapa del juego: en rojo lo andado, y lo que toca, con luces que corren hacia el líder
const SUELO = { f6ee83: 1, decd10: 2, b4deff: 3, "8bc5ff": 4, 626262: 5, ff73bd: 6, d51873: 6, ee398b: 6, f6529c: 6, "206ab4": 6, "4a94de": 6, "73b4ff": 6, f6f6f6: 6, ee39ac: 6, "7bc5ff": 4 };
// De una parada a otra por dentro de la carretera: sus píxeles, a qué distancia quedan y por dónde se va
function carretera(D, puntos) {
  const w = D.width, h = D.height, N = w * h, q = new Uint8Array(N), co = new Uint8Array(N).fill(40), hex = (n) => n.toString(16).padStart(2, "0");
  for (let i = 0, o = 0; i < N; i++, o += 4) if (D.data[o + 3] > 200) q[i] = SUELO[hex(D.data[o]) + hex(D.data[o + 1]) + hex(D.data[o + 2])] || 0;
  const pasa = (i) => q[i] && q[i] !== 5; for (let i = 2 * w + 2; i < N - 2 * w - 2; i++) if (pasa(i)) co[i] = pasa(i - 2) && pasa(i + 2) && pasa(i - 2 * w) && pasa(i + 2 * w) ? 2 : 5;
  return puntos.slice(1).map((b, n) => {
    const a = puntos[n], A = Math.round(a[1]) * w + Math.round(a[0]), Z = Math.round(b[1]) * w + Math.round(b[0]), d = new Int32Array(N).fill(1e9), de = new Int32Array(N).fill(-1), cubos = [[A]]; d[A] = 0;
    for (let k = 0; k < cubos.length && d[Z] >= k; k++) for (const i of cubos[k] || []) { if (d[i] !== k) continue; const x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) { if (j < 0 || j >= N) continue; const v = k + co[j]; if (v < d[j]) { d[j] = v; de[j] = i; (cubos[v] = cubos[v] || []).push(j); } } }
    const va = []; for (let i = Z; i >= 0; i = de[i]) va.push(i); va.reverse(); const cerca = new Map();
    va.forEach((i, t) => { const x = i % w, y = (i - x) / w; for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const X = x + u, Y = y + v, j = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || !q[j] || q[j] > 5) continue; const l = Math.max(Math.abs(u), Math.abs(v)); if (l > (q[j] === 5 ? 5 : 3)) continue; const e = cerca.get(j); if (!e || l < e[0]) cerca.set(j, [l, t]); } });
    return { va: va.map((i) => [i % w, Math.floor(i / w)]), px: [...cerca].map(([j, [, t]]) => [j % w, Math.floor(j / w), q[j], t]), campo: va.filter((i) => !pasa(i)).length };
  });
}
// El color de cada píxel: las rayas de la carretera siguen ahí, cambiadas de tono
const TINTE = { hecha: ["", "#ff8b62", "#e5482f", "#ff9f8a", "#ea5a4c", "#6e1d1d"], luz: ["", "#ffffff", "#ffe9a8", "#ffffff", "#ffe9a8", "#6e1d1d"] };
const enciende = (g, px, f, x0 = 0, y0 = 0) => { for (const [x, y, q, t] of px) { const c = f(q, t); if (c) { g.fillStyle = c; g.fillRect(x - x0, y - y0, 1, 1); } } };
const corre = (f) => (q, t) => TINTE[q < 5 && (t - f * 3 + 1200) % 12 < 5 ? "luz" : "hecha"][q];      // cuatro dibujos: la luz avanza 3 px en cada uno
const PASOS = {};
function pasosRuta(reg) {
  if (PASOS[reg]) return PASOS[reg]; const [r, x, y] = RUTA_CASA[reg]; if (!tierra[r]) return null;
  return PASOS[reg] = carretera(tierra[r], [[x, y], ...paradasRuta(reg).slice(0, 9).map((p) => CIU[r].find((c) => c[0] === p.ciu).slice(1))]);
}
function sendas() {
  const era = mundo.querySelector(".sendas"); if (era) era.remove(); cancelAnimationFrame(sendas.f); const l = forma && camRuta && pasosRuta(camRuta.reg); if (!l) return; const va = camRuta.k, k = regRuta(), [X, Y, w, h] = caja(k), nuevo = sendas.de === camRuta.reg && va > sendas.k ? va - 1 : -1, s = document.createElement("div"); s.className = "sendas"; s.style.cssText = `left:${X}px;top:${Y}px;width:${w}px;height:${h}px`;
  const lienzo = (a, b) => { const c = document.createElement("canvas"); c.width = a; c.height = b; return c; }, base = lienzo(w, h), g = base.getContext("2d"); l.forEach((p, i) => { if (i < va && i !== nuevo) enciende(g, p.px, (q) => TINTE.hecha[q]); }); s.append(base);
  if (nuevo >= 0 && l[nuevo]) { const p = l[nuevo], T = p.va.length, t0 = performance.now() + 250; let ya = -1; const paso = (t) => { const f = quieto ? T : Math.floor(T * Math.min(1, Math.max(0, (t - t0) / 1100)) / 4) * 4, n = f >= T - 4 ? T : f; if (n > ya) { enciende(g, p.px, (q, d) => (d >= ya && d < n ? TINTE.hecha[q] : "")); ya = n; } if (n < T) sendas.f = requestAnimationFrame(paso); }; paso(t0 - 250); }
  if (l[va]) { const px = l[va].px, xs = px.map((p) => p[0]), ys = px.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), a = Math.max(...xs) - x0 + 1, b = Math.max(...ys) - y0 + 1, c = lienzo(a * 4, b), z = c.getContext("2d"), v = document.createElement("div"); for (let f = 0; f < 4; f++) enciende(z, px, corre(f), x0 - a * f, y0); v.className = "corre"; v.style.cssText = `left:${x0}px;top:${y0}px;width:${a}px;height:${b}px`; v.append(c); s.append(v); }
  sendas.de = camRuta.reg; sendas.k = va; mundo.querySelector(".luz").before(s);
}
// El cartel baja a su ciudad mientras no estás, y se aparta cuando llegas
function aqui() { const e = mundo.querySelector(".parada.toca"); if (!e || !camRuta) return; const [, x, y] = PARADA(+e.dataset.parada); e.classList.toggle("aqui", !andando && yo[0] === regRuta() && Math.hypot(yo[1] - x, yo[2] - y - 14) < 12); }
function hitos() {
  mundo.querySelectorAll(".parada, .salida").forEach((e) => e.remove()); sendas(); if (!camRuta) return; const va = camRuta.k, g = camRuta.reg;
  { const [r, x, y] = RUTA_CASA[g], [a, b] = pon(r, x, y), s = document.createElement("i"); s.className = "salida"; s.style.cssText = `left:${a}px;top:${b}px`; mundo.append(s); }
  paradasRuta(g).forEach((p, i) => { if (i > 7 && i !== Math.max(8, Math.min(RUTA_FIN, va))) return; const [n, x, y] = PARADA(i), [a, b] = pon(regRuta(), x, y), e = document.createElement("button"); e.type = "button"; e.dataset.parada = i; e.className = `parada ${i < va ? "ya" : i === va ? "toca" : "luego"}${i > 7 ? " liga" : ""}`; e.style.cssText = `left:${a}px;top:${b}px`;
    const q = i === va && camRuta.x ? i + .5 : i; e.innerHTML = i === va || i > 7 ? `<i style="--cara:url(${caraRuta(i === va ? q : RUTA_FIN, g)});--sala:url(${salaRuta(i === va ? q : RUTA_FIN, g)})"></i><b>${i === va ? paradasRuta(g)[q].n : "Liga"}</b>` : `<i><img src="${dibRuta("medalla", i, g)}" alt=""></i>`; e.setAttribute("aria-label", `${n}: ${p.n}${i < va ? ", ya pasada" : i === va ? ", tu siguiente parada" : ""}`); mundo.append(e); }); aqui(); almas();
}
// Los que han caído hoy ahí, de quien sea: uno por ciudad, y tres donde estás tú
const cierraCaidos = () => { document.querySelectorAll(".caidos-ver").forEach((e) => e.remove()); mundo.querySelectorAll(".alma[aria-expanded=true]").forEach((e) => e.setAttribute("aria-expanded", "false")); };
function almas() {
  cierraCaidos(); mundo.querySelectorAll(".alma").forEach((e) => e.remove()); if (!camRuta || camRuta.x || camRuta.k > RUTA_FIN) return;
  // En el mapa, solo cuántos han caído donde estás tú; lo de los demás líderes sale al tocarlos
  const i = camRuta.k, l = COMUN.lider(camRuta.reg, i); if (!l || !l.u.length) return; const [, x, y] = PARADA(i), [a, b] = pon(regRuta(), x, y), e = document.createElement("button"); e.type = "button"; e.className = "alma aqui"; e.style.cssText = `left:${a}px;top:${b}px`; e.setAttribute("aria-expanded", "false"); e.setAttribute("aria-label", `Hoy han caído aquí ${miles(l.caidos)}. Ver los últimos`); e.innerHTML = `<b>${miles(l.caidos)} ${l.caidos === 1 ? "caído" : "caídos"} hoy</b>`;
  e.onclick = (ev) => { ev.stopPropagation(); quienCayo(i, e); }; mundo.append(e);
}
function quienCayo(i, e) {
  const v = document.querySelector(".caidos-ver"), ya = v && v.dataset.i === String(i); cierraCaidos(); if (ya) return; const g = camRuta.reg, p = paradasRuta(g)[i], l = COMUN.lider(g, i), hay = l && l.u.length, [n, x, y] = PARADA(i), [a, b] = pon(regRuta(), x, y), d = document.createElement("div"); d.className = "caidos-ver"; d.dataset.i = i; d.style.cssText = `left:${a}px;top:${b}px`; if (e) e.setAttribute("aria-expanded", "true"); if (hay) SON.grito(l.u[0][1]);
  d.innerHTML = `<p><img src="${caraRuta(i, g)}" alt=""><span><b>${p.n}</b><br>${hay ? `${varios(p, "Se ha", "Se han")} llevado hoy a ${miles(l.caidos)}` : i < camRuta.k ? `${n}. Ya le has ganado` : `${n}. Hoy no ha caído nadie aquí`}</span></p>${hay ? `<ul>${l.u.slice(0, 3).map((u) => `<li><img src="${spriteDe(u[1], "tope")}" alt="${esc(NOMBRES_ES.pokemon[u[1]])}"><b>${esc(u[2])}</b><small>de ${esc(u[3])}</small></li>`).join("")}</ul>` : ""}`;
  if (movil()) { d.classList.add("fija"); d.style.cssText = ""; $("sitio").append(d); d.onclick = cierraCaidos; } else mundo.append(d);
}
function enParada(i) { const [n, x, y] = PARADA(i); mundo.querySelectorAll(".ciudad").forEach((q) => q.classList.toggle("dime", q.textContent === n)); clearTimeout(toque.t); toque.t = setTimeout(() => mundo.querySelectorAll(".dime").forEach((q) => q.classList.remove("dime")), 2600); suelto = true; centra(...pon(regRuta(), x, y), Math.max(cam.z, cabe() * 1.6)); quienCayo(i); }
const encuadra = () => { if (camRuta && camRuta.k <= RUTA_FIN && !andando && vista() === "jugar" && !B.classList.contains("eligiendo")) RUTA_MAPA.mira(camRuta.k); };      // la ficha cambia de alto en cada paso: el líder, siempre entero y a la vista
const salaRuta = (i, g) => (g === "sinnoh" && i === RUTA_FIN ? "img/platino/sala.png" : dibRuta("sala", i, g));
const RUTA_MAPA = {
  almas,
  abre(st) { cancela(); camRuta = st; dentro = false; sel = PTS[0]; B.classList.add("en-ruta"); if (vista() !== "jugar") ponVista("jugar"); else pinta(); encoge(false); dibuja(); hitos(); boton(); },
  cierra() { camRuta = null; B.classList.remove("en-ruta", "eligiendo", "en-viaje"); hitos(); dentro = suelto = false; sel = PTS[RIVAL_ES - 1]; encoge(false); dibuja(); pinta(); todo(true); },
  pon(st) { camRuta = st; hitos(); encoge(false); clearTimeout(encuadra.t); encuadra.t = setTimeout(encuadra, 420); clearTimeout(atras.t); atras.t = setTimeout(atras, 350); },
  casa() { cancela(); yo = [...RUTA_CASA[camRuta.reg]]; ALMACEN.setItem(DONDE, JSON.stringify(yo)); ponYo(); },
  mira(i) { i = Math.min(i, RUTA_FIN); suelto = true;
    // 31/12: si el viaje entero cabe casi igual de grande, se ve entero: tu casa, los líderes y la Liga
    const l = [RUTA_CASA[camRuta.reg].slice(1), ...paradasRuta(camRuta.reg).slice(0, 9).map((_, j) => PARADA(j).slice(1))], xs = l.map((q) => q[0]), ys = l.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys, i < 0 ? 1e9 : PARADA(i)[2] - SUBE), y1 = Math.max(...ys), zt = Math.min(3.2, (ancho() - (movil() ? 60 : 150)) / (x1 - x0), (alto() - 92) / (y1 - y0));
    if (alto() > 170 && zt > Math.max(1.25, Math.min(3.2, cabe() * 2.6) * .7)) return centra(...pon(regRuta(), (x0 + x1) / 2, (y0 + y1) / 2 - 24 / zt), zt);
    if (i < 0) {      // al elegir región: tu casa y el primer líder, los dos a la vista y sin que los botones tapen a nadie
      const [, a, b] = RUTA_CASA[camRuta.reg], [, x, yy] = PARADA(0), y = yy - SUBE, z = Math.max(cabe() * 1.2, Math.min(3.2, cabe() * 2.6, (alto() - 96) / (Math.abs(y - b) + 1))); centra(...pon(regRuta(), (a + x) / 2, (y + b) / 2 - 26 / z), z); return; }
    // tú y el cartel, juntos y centrados; con la ficha alta queda una franja y ahí va la cara del líder, entre los botones
    const [, x, y] = PARADA(i), poco = movil() && alto() < 110, z = poco ? 2 : Math.min(3.2, Math.max(1.6, Math.min(cabe() * 2.6, (alto() - 120) / 29))), [a, b] = pon(regRuta(), x, y); centra(a - (poco ? (innerWidth > 385 ? 81 : 36) / z : 0), b - (poco ? SUBE + 2 / z : (SUBE - 14 + 100 / z) / 2), z); },

  anda(i, luego) { suelto = true; const [, x, y] = PARADA(i); if (yo[0] !== regRuta()) { yo = i ? [regRuta(), PARADA(i - 1)[1], PARADA(i - 1)[2] + 14] : [...RUTA_CASA[camRuta.reg]]; ponYo(); }      // si mientras has paseado por otra región, sale de su última parada
    camina(regRuta(), x, y + 14, true, () => { luego && luego(); }); },
  salta() { if (andando) { andando(true); para(); return true; } return false; },
};
return { evento: ponEvento, ve: ponVista,
  ruta: RUTA_MAPA, luces: { pasos: pasosRuta, enciende, corre, hecha: (q) => TINTE.hecha[q] },
  rival() { hoyVan(); $("du-cara").src = `img/vs/cara_${RIVAL_ES}.png`; if (sel.r !== RIVAL_ES) { const era = dentro; sel = PTS[RIVAL_ES - 1]; if (era && !entrando) { dentro = true; escena.k = ""; } } pinta(); },
  hoyVan, viste,
  marcas() { hoyVan(); const g = LOS_TRES.map(() => new Set()); for (const f of RANKING) if (f.fecha === hoy && f.evento === "victoria" && baseDe(f.modo) === "tope") g[numRival(f.modo) - 1].add(f.quien); hoyGanan = g.map((x) => x.size); try { const c = miClub(); yaCaido = [c.ganados, c.ganados2, c.ganados3].map((q) => q.tope >= 1); } catch (e) {} marca(); viste(); gente(); sube(); if (!ancla.ya && location.hash) { ancla.ya = 1; setTimeout(ancla, 60); } },
};
})();
document.addEventListener("DOMContentLoaded", () => MUNDI.rival());
// 02/01 (Pau): pantalla completa, solo en PC, junto a los botones de acercar y alejar. Toda la página, para poder jugar sin salir
{ const b = document.getElementById("a-pantalla"), R = document.documentElement;
  if (b && document.fullscreenEnabled && R.requestFullscreen && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const mira = () => { const si = !!document.fullscreenElement, t = si ? "Salir de pantalla completa" : "Pantalla completa"; b.classList.toggle("si", si); b.title = t; b.setAttribute("aria-label", t); };
    b.hidden = false; document.addEventListener("fullscreenchange", mira);
    b.addEventListener("click", (e) => { e.stopPropagation(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); else R.requestFullscreen().then(() => contar("pantalla-completa"), () => {}); });
  } }
