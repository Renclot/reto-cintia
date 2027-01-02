// Reto Cintia · La Ruta (29/12): un Locke entero en un rato, en Sinnoh, Johto, Kanto o Hoenn. Sales de casa con un Pokémon, te cruzas con otros por el camino y vas
// ciudad a ciudad hasta la Liga. Líderes, rutas, MT, evoluciones y ataques, los de los juegos (ruta_datos.js). Al que cae no lo vuelves a ver.
"use strict";
// ---------- las reglas, sin pantalla (también las usa reto_rojo/prueba_ruta.mjs) ----------
const RUTAS = {
  sinnoh: { n: "Sinnoh", casa: "Hojaverde", ini: [387, 390, 393], fin: "Campeona de Sinnoh", banda: ["marron", "verde", "morada", "roja", "azul", "marron", "turquesa", "amarilla", "morada"], musica: "lider", alto: "alto" },
  johto: { n: "Johto", casa: "Pueblo Primavera", ini: [152, 155, 158], fin: "Campeón de la Liga", banda: ["azul", "verde", "amarilla", "morada", "marron", "turquesa", "turquesa", "azul", "roja"], musica: "lider_johto" },
  kanto: { n: "Kanto", casa: "Pueblo Paleta", ini: [1, 4, 7], fin: "Campeón de Kanto", banda: ["marron", "azul", "amarilla", "verde", "morada", "morada", "roja", "marron", "azul"], musica: "lider_kanto" },
  hoenn: { n: "Hoenn", casa: "Villa Raíz", ini: [252, 255, 258], fin: "Campeón de Hoenn", banda: ["marron", "turquesa", "amarilla", "roja", "azul", "azul", "rosa", "turquesa", "maximo"], musica: "lider_hoenn", alto: "alto_hoenn" } };
// Trece paradas: ocho gimnasios, los cuatro del Alto Mando y el campeón, todos al nivel al que vas tú (RUTA_NIVEL, en ruta_datos.js)
Object.setPrototypeOf(RUTAS, null);      // un enlace con ?ruta=__proto__ no es una región
const RUTA_FIN = 12, enAlto = (k) => k > 7 && k < RUTA_FIN; for (const r in RUTAS) RUTAS[r].nivel = RUTA_NIVEL;
// 01/01 (Pau): el rival y el jefe de los malos, antes del líder k. Son las paradas k + .5: mismas funciones que los líderes, sin medalla ni MT
for (const r in RUTAS) { RUTAS[r].nivel = [...RUTA_NIVEL]; for (const k in RUTA_APARTE[r]) { RUTAS_DATOS[r][+k + .5] = RUTA_APARTE[r][k]; RUTAS[r].nivel[+k + .5] = RUTA_NIVEL[k]; } }
const esAparte = (k) => k % 1 > 0;
const RUTAS_ORDEN = ["kanto", "johto", "hoenn", "sinnoh"], varios = (p, uno, dos) => (/ y /.test(p.n) ? dos : uno);      // Vito y Leti son dos
// La región y el inicial del viaje que se está jugando (de él depende el equipo de Azul)
let RG = "sinnoh", RINI = 0, RDUR = 0, RVIA = ""; const ponRegionRuta = (r, ini = 0, dura = 0, via = "") => { RG = RUTAS[r] ? r : "sinnoh"; RINI = ini; RDUR = dura ? 1 : 0; RVIA = via; }, paradasRuta = (r = RG) => RUTAS_DATOS[r], nivelRuta = (k) => RUTAS[RG].nivel[k], dibRuta = (n, k, r = RG) => `img/ruta/${r === "sinnoh" ? "" : r + "/"}${n}_${k + 1}.png`, caraRuta = (k, r = RG) => (r === "sinnoh" && k === RUTA_FIN ? "img/vs/cara_1.png" : dibRuta("cara", k, r));
const sitioRuta = (k, r = RG) => { const c = paradasRuta(r)[k].ciu; if (esAparte(k)) return paradasRuta(r)[k].sitio; return k > 7 ? "la Liga Pokémon" : /^(Isla Canela|Arrecípolis)$/.test(c) ? c : `${/^(Azalea|Caoba|Azuliza|Lavacalda)$/.test(c) ? "Pueblo" : "Ciudad"} ${c}`; };
const RUTA_MOTES = "Croqueta Paquito Churro Manolo Tortilla Pepa Chusta Nacho Lola Fideo Pelusa Turrón Chispas Kevin Loles Rambo Mochi Patata Cuñao Jamón Vicente Piruleta Boquerón Conchi Bizcocho Paco Morcilla Tirillas Gamba Peque".split(" ");
const dadoRuta = (t) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
const RUTA_FIJO = { dragonrage: 45, sonicboom: 28, nightshade: 60, seismictoss: 60, superfang: 60, psywave: 45 };
const RUTA_APOYO = { hypnosis: 9, sleeppowder: 9, spore: 10, dragondance: 8, swordsdance: 8, nastyplot: 8, calmmind: 7, bulkup: 6, thunderwave: 6, willowisp: 6, toxic: 6, leechseed: 6, recover: 7, softboiled: 8, milkdrink: 7, slackoff: 7, synthesis: 5, moonlight: 5, morningsun: 5, roost: 6, stunspore: 5, yawn: 6, sing: 5, lovelykiss: 8, rockpolish: 4, agility: 4, confuseray: 4, curse: 4 };
// Los cuatro ataques: lo mejor que haya aprendido él o sus preevoluciones hasta ese nivel
const SMEARGLE = [147, 245, 402, 409];      // Esquema: ha copiado a los mejores
// gusto (01/01, Pau: dos Golem eran el mismo Golem): cada uno prefiere unos ataques u otros, siempre de los que puede saber. Sin gusto (líderes y viajes de antes), como siempre
const gustaRuta = (g, a) => { if (!g) return 1; let h = Math.imul(g ^ Math.imul(a, 2654435761), 1597334677); h ^= h >>> 15; h = Math.imul(h, 2246822519); return .4 + 1.2 * (((h ^ (h >>> 13)) >>> 0) / 4294967296); };
// Y trae sabidas tres MT de las que aprende su especie, cada uno las suyas. Las fuertes, cuando ya va alto de nivel
function suyasRuta(g, linea, nivel) {
  if (!g) return []; const de = [linea[0], linea[linea.length - 1]].find((x) => RUTA_POKES[x].m > 0) || linea[0], M = mapas(SIM.Dex.forGen(4)).ataque, tope = nivel < 30 ? 50 : nivel < 45 ? 70 : nivel < 65 ? 95 : 250;
  return RUTA_MT.filter((n, i) => Math.floor(RUTA_POKES[de].m / 2 ** i) % 2 === 1).sort((a, b) => gustaRuta(g + 7, b) - gustaRuta(g + 7, a)).filter((n) => { const m = M.get(n); return m && (m.category === "Status" ? RUTA_APOYO[m.id] || m.id === "stealthrock" : m.basePower > 1 && !m.selfdestruct && !/^(focuspunch|dreameater|naturalgift|fling)$/.test(m.id)); }).filter((n) => n !== 92 || g % 5 === 0).slice(0, 3).filter((n) => M.get(n).basePower <= tope);
}
function ataquesRuta(linea, nivel, mt = [], gusto = 0) {
  if (linea[linea.length - 1] === 235) return SMEARGLE;
  const d = SIM.Dex.forGen(4), e = linea[linea.length - 1], sp = d.species.all().find((x) => x.num === e && !x.forme && x.exists), sabe = new Set([...linea.flatMap((x) => RUTA_POKES[x].a.filter((m) => m[0] <= nivel).map((m) => m[1])), ...suyasRuta(gusto, linea, nivel)]);
  if (nivel >= RUTA_NIVEL[8]) RUTA_MT.forEach((n, i) => { if (Math.floor(RUTA_POKES[e].m / 2 ** i) % 2) sabe.add(n); });      // en la Liga hay de todo: cualquier MT que pueda aprender
  for (const n of mt) sabe.delete(n); const fijos = mt.map((n) => mapas(d).ataque.get(n)).filter(Boolean).map((m) => ({ m, v: 1, daña: m.category !== "Status" }));
  const l = [...sabe].map((n) => mapas(d).ataque.get(n)).filter(Boolean).map((m) => {
    let v = 0; if (RUTA_APOYO[m.id]) v = RUTA_APOYO[m.id]; else if (gusto && m.id === "stealthrock") v = 5; const daña = m.category !== "Status";
    if (daña) { const bp = RUTA_FIJO[m.id] || (Array.isArray(m.multihit) ? m.basePower * 3 : m.basePower * (m.multihit || 1)) || (/^(return|frustration)$/.test(m.id) ? 100 : /^(lowkick|grassknot|gyroball|flail|reversal|magnitude|hiddenpower|present)$/.test(m.id) ? 50 : 0), ac = m.accuracy === true ? 1 : m.accuracy / 100, cat = sp.baseStats[m.category === "Physical" ? "atk" : "spa"] / Math.max(sp.baseStats.atk, sp.baseStats.spa);
      v = bp * ac * (RUTA_FIJO[m.id] ? 1 : cat) * (sp.types.includes(m.type) && !RUTA_FIJO[m.id] ? 1.5 : 1); if (m.flags.charge || m.flags.recharge) v *= .55; if (m.selfdestruct) v *= .15; if (m.recoil) v *= .9; if (/^(focuspunch|dreameater|snore|lastresort|fakeout|suckerpunch|naturalgift|fling)$/.test(m.id)) v *= .3; }
    return { m, v, daña };
  });
  if (gusto) { const t = l.filter((x) => x.daña && x.v > 0 && sp.types.includes(x.m.type)).sort((a, b) => b.v - a.v)[0]; const su = suyasRuta(gusto, linea, nivel), raro = gusto % 3 && l.filter((x) => su.includes(x.m.num) && x !== t && x.v > 0 && (!x.daña || t && x.m.type !== t.m.type && x.v > t.v * .22)).sort((a, b) => gustaRuta(gusto, b.m.num) - gustaRuta(gusto, a.m.num))[0]; for (const x of l) x.v *= x === t ? 1.5 : gustaRuta(gusto, x.m.num);
    if (t && fijos.length < 2) fijos.push(t); if (raro && fijos.length < 3) fijos.push(raro); }      // el mejor de su tipo no lo suelta casi nunca: distintos, pero no tontos
  const g = l.filter((x) => x.daña && x.v > 0).sort((a, b) => b.v - a.v).filter((x) => !fijos.includes(x)), s = [...fijos], tipos = new Set(fijos.filter((x) => x.daña).map((x) => x.m.type)); for (const x of g) if (s.length < 3 && !tipos.has(x.m.type)) { s.push(x); tipos.add(x.m.type); }
  const ap = l.filter((x) => !x.daña && x.v).sort((a, b) => b.v - a.v)[0]; if (ap && s.length && s.length < 4 && !s.includes(ap)) s.push(ap);
  for (const x of [...g, ...l]) if (s.length < 4 && !s.includes(x) && x.v > 0) s.push(x); for (const x of l) if (!s.length || s.length < 4 && !s.some((y) => y.v > 0)) s.push(x); return s.map((x) => x.m.num);
}
const pegaRuta = (e, nivel) => RUTA_POKES[e].a.some(([n, a]) => { const m = mapas(SIM.Dex.forGen(4)).ataque.get(a); return n <= nivel && m && m.category !== "Status" && !m.selfdestruct; });
// Evoluciona lo que le toque a ese nivel. Devuelve los pasos que ha dado
function creceRuta(b, nivel) { const pasos = []; if (b.no) return pasos; for (;;) { const o = RUTA_POKES[b.e].v.filter(([n]) => n <= nivel); if (!o.length) return pasos; const de = b.e; b.e = o[b.u % o.length][1]; b.l.push(b.e); pasos.push([de, b.e]); } }
function nuevoRuta(e, u, nivel, dado, usados) {
  const q = RUTA_POKES[e], libres = RUTA_MOTES.filter((m) => !usados.includes(m)), b = { u, e, l: [e], mote: libres[Math.floor(dado() * libres.length)] || "Bicho", sexo: q.g === 255 ? 2 : q.g === 254 ? 1 : q.g === 0 ? 0 : dado() * 255 < q.g ? 1 : 0, hab: q.h[Math.floor(dado() * q.h.length)], nat: Math.floor(dado() * 25), iv: Array.from({ length: 6 }, () => 18 + Math.floor(dado() * 14)), ko: 0, tumba: 0 };
  if (e === 399) b.no = 1;      // 31/12: Bidoof evoluciona al 15 y la primera parada es al 15: no había manera de tener uno. Si lo quieres de Bibarel, en «Objetos y motes»
  creceRuta(b, nivel); return b;
}
// Las MT de los líderes: quién puede aprenderla, y qué olvida
const mtRuta = (k) => paradasRuta()[k].mt || null, puedeMt = (b, mov) => { const i = RUTA_MT.indexOf(mov); return i >= 0 && Math.floor(RUTA_POKES[b.e].m / 2 ** i) % 2 === 1 && !(b.mt || []).includes(mov) && (b.mt || []).length < 3; };
const ataquesDe = (b, nivel) => (b.mv && b.mv.length ? b.mv : ataquesRuta(b.l, nivel, b.mt || [], b.g));
// Todo lo que puede saber: por nivel (él y sus preevoluciones) y las MT de los líderes que ya has ganado. En la Liga, cualquier MT que pueda aprender
function puedeSaber(b, k) {
  const nv = nivelRuta(k), l = new Set(b.e === 235 ? SMEARGLE : b.l.flatMap((x) => RUTA_POKES[x].a.filter((m) => m[0] <= nv).map((m) => m[1]))), mts = new Set(), cabe = (i) => i >= 0 && Math.floor(RUTA_POKES[b.e].m / 2 ** i) % 2 === 1;
  if (b.e !== 235) { paradasRuta().slice(0, k).forEach((p) => { if (p.mt && cabe(RUTA_MT.indexOf(p.mt[1]))) mts.add(p.mt[1]); }); if (nv >= RUTA_NIVEL[8]) RUTA_MT.forEach((n, i) => { if (cabe(i)) mts.add(n); }); for (const n of [...(b.mt || []), ...suyasRuta(b.g, b.l, nv)]) mts.add(n); }
  const M = mapas(SIM.Dex.forGen(4)).ataque; return [...new Set([...l, ...mts])].map((n) => ({ n, m: M.get(n), mt: !l.has(n) })).filter((x) => x.m).sort((a, c) => (a.m.category === "Status") - (c.m.category === "Status") || c.m.basePower - a.m.basePower || a.n - c.n);
}
// Lo que sabría con la MT nueva. Si los ataques los has elegido tú, deja el más flojo de los que pegan (o el último)
function conMT(b, nv, mov) {
  if (!b.mv) return ataquesRuta(b.l, nv, [...(b.mt || []), mov], b.g); if (b.mv.includes(mov)) return b.mv; if (b.mv.length < 4) return [...b.mv, mov];
  const M = mapas(SIM.Dex.forGen(4)).ataque, f = (n) => { const x = M.get(n); return x && x.category !== "Status" ? x.basePower || 50 : 999; }, q = b.mv.reduce((a, n) => (f(n) < f(a) ? n : a), b.mv[3]); return b.mv.map((n) => (n === q ? mov : n));
}
// Lo que llevan encima los que te salen. Al principio, cosas sencillas; más adelante, lo bueno
const RUTA_TIPO = { Bug: 222, Steel: 233, Ground: 237, Rock: 238, Grass: 239, Dark: 240, Fighting: 241, Electric: 242, Water: 243, Flying: 244, Poison: 245, Ice: 246, Ghost: 247, Psychic: 248, Fire: 249, Dragon: 250, Normal: 251 };
function objetoRuta(b, k, dado) {
  const sp = SIM.Dex.forGen(4).species.all().find((x) => x.num === b.e && !x.forme && x.exists), a = dado(), c = dado(); if (a < .4) return RUTA_TIPO[sp.types[Math.floor(c * sp.types.length)]];
  const l = k < 3 ? [158, 217, 266, 267, 253, 158] : k < 6 ? [158, 157, 268, 253, 232, 266, 267, 275] : [234, 270, 275, 268, 158, 157]; return l[Math.floor(c * l.length)];
}
// Los que no pegan de primeras y aun así valen (Ditto, Wobbuffet, Smeargle, Wynaut), y las joyas: iniciales, fósiles y los que acaban siendo una bestia
const RUTA_RARITOS = new Set([132, 202, 235, 360]), RUTA_JOYAS = new Set([1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393, 138, 140, 142, 345, 347, 408, 410, 147, 246, 371, 374, 443, 447, 133, 143, 131, 137, 442]);
// Los tres que se cruzan antes de cada líder: los mismos para todos ese día
// Los viajes nuevos llevan una «b» en su número: ahí lo raro del sitio sale más a menudo y no se repite familia en todo el viaje si se puede. Los de antes siguen como estaban
// 02/01 (Pau: «que cada intento sea más único»): los viajes con «c» llevan una letra por tramo (c + 2 al azar + 9), y cada letra se elige para que no salga lo de tus últimos viajes. Además hay más fauna (RUTA_MAS),
// más visitas de fuera y dos brotes masivos por viaje. Los de antes, con «b» o sin nada, siguen saliendo igual
// MANADA: los que de verdad salen en brotes en Platino, HeartGold y Esmeralda (Doduo, Zigzagoon, Cubone, Nosepass, Larvitar, Dunsparce, Snubbull…). Nada de un brote de Rotom
const esUnico = (s) => /\.\d+c\w{11}$/.test(s), esNuevo = (s) => /\.\d+b\d+$/.test(s) || esUnico(s), BROTES = (s) => { const d = dadoRuta(s.slice(0, -9) + "/brotes"), a = Math.floor(d() * 4); return [a, 4 + Math.floor(d() * 4)]; },
  MANADA = new Set([84, 263, 104, 299, 246, 206, 209, 359, 333, 280, 96, 225, 100, 83, 300, 177, 296, 98, 327, 374, 127, 241, 123, 309, 238, 193, 183, 369, 211, 223, 132, 113, 316, 352, 343, 366, 339, 283, 273, 313, 314, 315, 311, 312]),
  trozoRuta = (s, k) => (esUnico(s) ? s.slice(0, s.length - 9 + k) : s), cuantosRuta = (s, k) => (RDUR && k === 0 && esUnico(s) ? 5 : 3), FAMILIA = {}, familiaRuta = (e) => FAMILIA[e] || (FAMILIA[e] = lineaRuta(e)[0]), SALIERON = {};
function salieronRuta(s, k) { const c = [RG, RDUR, trozoRuta(s, k), k].join(); if (SALIERON[c]) return SALIERON[c]; const l = k ? [...salieronRuta(s, k - 1), ...cruceRuta(s, k - 1, [], true).map((x) => familiaRuta(x.b.l[0]))] : RUTAS[RG].ini.map(familiaRuta); return (SALIERON[c] = l); }
function cruceRuta(dia, k, box, pelado) {
  const nuevo = esNuevo(dia), ya = nuevo ? new Set(salieronRuta(dia, k)) : null, peso = (e, w) => (nuevo ? Math.pow(w, .4) * (ya.has(familiaRuta(e)) ? .06 : 1) : w);
  const unico = esUnico(dia), brote = unico && BROTES(dia).includes(k), tres = cuantosRuta(dia, k), d = dadoRuta(unico ? `${dia.slice(0, -9)}/cruce/${k}/${dia[dia.length - 9 + k]}` : `${dia}/cruce/${k}`), nv = nivelRuta(k), vale = (e) => RUTA_RARITOS.has(e) || pegaRuta(e, nv) || RUTA_POKES[e].v.some(([n, a]) => n <= nv && pegaRuta(a, nv)), r = [];
  const mas = unico && RUTA_MAS[RG] ? RUTA_MAS[RG][k] : [], t = [...paradasRuta()[k].zonas, ...mas].map(([z, l]) => [z, l.filter(([e]) => vale(e) && !RUTAS[RG].ini.includes(e)).map(([e, w]) => [e, peso(e, w)])]).filter(([, l]) => l.length), sale = (l) => { let x = d() * l.reduce((n, q) => n + q[1], 0); for (const q of l) if ((x -= q[1]) < 0) return q[0]; return l[0][0]; };
  // 30/12 (Pau): en cada sitio, los que salen en el juego y con sus probabilidades. Y de vez en cuando, uno que no pinta nada allí: el único modo de que te toque
  const raros = RUTA_RAROS[RG].filter(vale).map((e) => [e, peso(e, RUTA_JOYAS.has(e) ? 4 : 1)]);
  const manada = brote ? [...MANADA].filter((e) => RUTA_POKES[e] && vale(e)).map((e) => [e, ya.has(familiaRuta(e)) ? .05 : 1]) : [];
  const libres = t.slice(); for (let v = 0; r.length < tres && v < 60; v++) { if (!libres.length) libres.push(...t); const [z, l] = libres.splice(Math.floor(d() * libres.length), 1)[0], sale1 = brote && !r.some((q) => q.brote), raro = d() < 1 / (unico ? (RG === "hoenn" ? 5 : 8) : nuevo ? 12 : 18) || sale1, e = sale(sale1 ? manada : raro ? raros : l); if (v < 40 && r.some((q) => (nuevo ? familiaRuta(q.b.l[0]) === familiaRuta(e) : q.b.l[0] === e))) continue;
    const b = nuevoRuta(e, (k + 1) * 10 + r.length, nv, d, [...box.map((q) => q.mote), ...r.map((q) => q.b.mote)]); if (d() < 1 / 64) b.s = 1; if (nuevo) b.g = 1 + Math.floor(d() * 1e6); r.push({ z, b, ...(sale1 ? { raro: 1, brote: 1 } : raro ? { raro: 1 } : {}) }); }
  if (pelado) return r; const o = dadoRuta(`${dia}/objetos/${k}`); for (const x of r) for (let v = 0; v < (unico ? 6 : 1); v++) { x.b.o = objetoRuta(x.b, k, o); if (!r.some((q) => q !== x && q.b.o === x.b.o)) break; } return r;      // en los viajes nuevos, no traen todos lo mismo
}
// De cada tramo se miran 36 posibilidades y se queda la que menos repite lo de tus últimos viajes (vistos: familias, de lo último a lo más viejo; brillan: los shiny que ya te han salido).
// El enlace del reto lleva el número entero, así que a tu amigo le salen los mismos
function salidaRuta(pre, vistos, brillan = []) {
  const L = "0123456789abcdefghijklmnopqrstuvwxyz", al = () => Math.floor(Math.random() * 36), fam = {}, sh = new Set(brillan), l = [], sb = []; vistos.forEach((e, i) => (fam[e] = (fam[e] || 0) + (i < 30 ? 6 : i < 60 ? 3 : 1)));
  let s = pre + "c" + L[al()] + L[al()]; for (let k = 0; k < 9; k++) { let m = null, n = 1e9; const de = al();
    for (let i = 0; i < 36; i++) { const x = s + L[(de + i) % 36], r = cruceRuta(x + "0".repeat(8 - k), k, [], true).map((q) => [familiaRuta(q.b.l[0]), q.b.s]), p = r.reduce((t, [e, b]) => t + (fam[e] || 0) + (l.includes(e) ? 8 : 0) + (b && sh.has(e) ? 60 : 0), 0); if (p < n) { n = p; m = [x, r]; if (!p) break; } }
    s = m[0]; for (const [e, b] of m[1]) { l.push(e); if (b) sb.push(e); } } return { s, l, sb };
}
// Cuántos te quedas en cada tramo: ellos cada vez traen más, tú también
const cogeRuta = (k, ap) => (k === 0 && RDUR && esUnico(RVIA) ? 5 : k === 8 || RDUR || ap && paradasRuta()[k + .5] ? 3 : 2);      // donde te espera el rival o el jefe, también los tres: son dos combates
// En la Ruta Renclot, siempre los tres: te van a hacer falta
// Los tuyos están entrenados y los de los líderes no: es lo que compensa que vayan todos al mismo nivel
const EV_RUTA = 85, evRuta = (nivel) => (nivel >= RUTA_NIVEL[8] ? 100 : EV_RUTA);
const pokeRuta = (b, nivel) => ({ especie: b.e, nivel, iv: b.iv, nat: b.nat, hab: RUTA_POKES[b.e].h.includes(b.hab) ? b.hab : RUTA_POKES[b.e].h[0], sexo: b.sexo, objeto: b.o || 0, ataques: ataquesDe(b, nivel), mote: b.mote, ev: evRuta(nivel) });
// La Ruta Renclot (30/12, Pau): los mismos líderes con el equipo lleno. Tan entrenados como los tuyos, con objeto y los mejores ataques que sepan a ese nivel. Ni un nivel más ni una trampa.
// Aquí, los siete primeros de cada región, el suyo de siempre al final; de ahí en adelante ya traen seis
const RUTA_DUROS = {
  sinnoh: [[74, 410, 95, 408], [421, 44, 70, 388, 407], [302, 353, 355, 426, 94, 429], [308, 237, 286, 214, 68, 448], [130, 195, 319, 272, 260, 419], [462, 208, 227, 306, 376, 411]],
  johto: [[333, 397, 177, 17], [12, 15, 193, 402, 123], [36, 108, 115, 128, 217, 241], [426, 477, 302, 429, 354, 94], [57, 308, 107, 106, 68, 62], [462, 376, 227, 437, 306, 208]],
  kanto: [[74, 138, 140, 95], [170, 79, 131, 130, 121], [101, 417, 82, 125, 25, 26], [71, 465, 275, 3, 103, 45], [89, 169, 454, 168, 73, 110], [122, 49, 196, 124, 80, 65]],
  hoenn: [[74, 138, 345, 299], [66, 307, 453, 447, 296], [101, 82, 26, 125, 181, 310], [323, 219, 59, 229, 78, 324], [327, 264, 242, 115, 143, 289], [357, 279, 227, 164, 398, 334]] };
// Cuántos sacan y cuánto han entrenado (los tuyos, 85): sube poco a poco, para que los primeros se puedan ganar
const DURO_SACAN = [3, 3, 4, 5, 5, 6], DURO_EV = [0, 0, 0, 4, 4, 4, 0, 0, 0, 0, 0, 0, 0], DURO_MAS = { sinnoh: 14, johto: 0, kanto: 5, hoenn: 12 };
// 02/01 (Pau): en los viajes nuevos, seis contra seis desde el primero, y cada viaje los suyos: el de siempre al final y cinco de estos
const RUTA_SEIS = {
  sinnoh: { 0: [74, 95, 410, 299, 138, 140, 111, 246, 345, 347, 408], 1: [421, 44, 70, 388, 192, 114, 455, 459, 274, 271, 407], 2: [302, 353, 355, 426, 94, 93, 292, 478, 479, 429], 3: [308, 237, 286, 214, 68, 62, 297, 106, 107, 454, 448], 4: [130, 195, 319, 272, 260, 131, 121, 230, 350, 73, 419], 5: [462, 208, 227, 306, 376, 205, 212, 437, 82, 411], 5.5: [398, 214, 143, 78, 407, 419, 0], 7.5: [169, 130, 229, 430, 476, 435, 461] },
  johto: { 0: [333, 397, 177, 163, 21, 41, 276, 278, 198, 84, 83, 17], 1: [12, 15, 193, 402, 46, 214, 127, 267, 269, 284, 168, 416, 123], 2: [36, 108, 115, 128, 217, 203, 206, 234, 335, 352, 424, 241], 3: [426, 477, 302, 429, 354, 478, 479, 356, 292, 94], 4: [57, 308, 107, 106, 68, 237, 286, 297, 214, 454, 62], 5: [462, 376, 227, 437, 306, 205, 212, 411, 82, 208], 3.5: [42, 93, 82, 215, 64, 20, 0], 7.5: [110, 24, 169, 89, 435, 430, 49, 229] },
  kanto: { 0: [74, 138, 140, 299, 410, 111, 246, 345, 347, 95], 1: [170, 79, 131, 130, 72, 90, 98, 116, 222, 54, 183, 121], 2: [101, 417, 82, 125, 25, 171, 135, 181, 310, 405, 26], 3: [71, 465, 275, 3, 103, 154, 182, 254, 272, 407, 357, 45], 4: [89, 169, 454, 168, 73, 49, 24, 435, 452, 317, 336, 110], 5: [122, 49, 196, 124, 80, 97, 199, 282, 326, 437, 178, 65], 3.5: [18, 64, 130, 59, 103, 20, 0], 5.5: [53, 115, 464, 31, 51, 28, 34] },
  hoenn: { 0: [74, 138, 345, 140, 347, 95, 246, 408, 111, 299], 1: [66, 307, 453, 447, 56, 106, 107, 237, 214, 296], 2: [101, 82, 26, 125, 181, 171, 135, 417, 405, 310], 3: [323, 219, 59, 229, 78, 38, 126, 136, 157, 324], 4: [327, 264, 242, 115, 143, 128, 217, 241, 295, 335, 352, 289], 5: [357, 279, 227, 164, 398, 18, 85, 142, 178, 226, 430, 334], 4.5: [82, 315, 334, 301, 323, 272, 282], 7.5: [262, 169, 342, 73, 224, 340, 319] } };
// Cuánto han entrenado en los viajes nuevos, por región y parada (los tuyos, 85)
const SEIS_EV = { sinnoh: 0, johto: 0, kanto: 0, hoenn: 0 }, SEIS_IV = (k) => (k < 3 || esAparte(k) ? 0 : 8 + Math.floor(k));
const seisEV = (k) => SEIS_EV[RG];
function seisRuta(k, base) { const d = dadoRuta(`${RVIA.slice(0, -9)}/suyos/${k}`), l = RUTA_SEIS[RG][k].map((e) => e || base[base.length - 1].especie), fijo = l.pop(), r = esAparte(k) ? base.slice(0, -1).map((q) => q.especie) : [], fam = (e) => (/^(106|107|237)$/.test(e) ? e : familiaRuta(e)), ya = new Set([...r, fijo].map(fam)), q = l.filter((e) => RUTA_POKES[e] && e !== fijo); while (r.length < 5 && q.length) { const e = q.splice(Math.floor(d() * q.length), 1)[0]; if (!ya.has(fam(e))) { ya.add(fam(e)); r.push(e); } } return [...r, fijo]; }
const lineaRuta = (e) => { const l = [e]; for (;;) { const de = Object.keys(RUTA_POKES).find((x) => !l.includes(+x) && RUTA_POKES[x].v.some(([, a]) => a === l[0])); if (!de) return l; l.unshift(+de); } };
function equipoDuro(k) {
  const p = paradasRuta()[k], nv = nivelRuta(k), base = p.segun ? p.segun[RINI] || p.segun[4] : p.equipo, seis = esUnico(RVIA), l = seis && RUTA_SEIS[RG][k] ? seisRuta(k, base) : k < 6 && !esAparte(k) ? RUTA_DUROS[RG][k].slice(-DURO_SACAN[k]) : base.map((q) => q.especie), d = SIM.Dex.forGen(4), M = mapas(d).ataque, m = p.mt && p.mt[1];
  return l.map((e, i) => {
    const era = base.find((q) => q.especie === e) || {}, q = RUTA_POKES[e], sp = d.species.all().find((x) => x.num === e && !x.forme && x.exists), li = lineaRuta(e), suyos = k > 7 && !esAparte(k) && era.ataques && era.ataques.length === 4 ? era.ataques : ataquesRuta(li, nv, m && puedeMt({ e }, m) && !(seis && (i && M.get(m).category === "Status" || k < 2 && i && i < l.length - 1)) ? [m] : []);
    const fis = suyos.reduce((n, a) => { const x = M.get(a); return n + (!x || x.category === "Status" ? 0 : x.category === "Physical" ? 1 : -1); }, 0) + (sp.baseStats.atk > sp.baseStats.spa ? .5 : -.5) > 0, ultimo = i === l.length - 1;
    const o = seis && (k < 2 || esAparte(k)) ? (ultimo ? 158 : 0) : !i && k > 1 ? 275 : ultimo ? (k > 6 ? 270 : 158) : i % 2 ? RUTA_TIPO[sp.types[0]] : 0;
    return { especie: e, nivel: nv, iv: Array(6).fill(seis ? SEIS_IV(k) : 8 + Math.floor(k)), nat: fis ? (sp.baseStats.spe > 84 ? 13 : 3) : sp.baseStats.spe > 84 ? 10 : 15, hab: era.hab || q.h[0], sexo: era.sexo !== undefined ? era.sexo : q.g === 255 ? 2 : q.g === 254 ? 1 : 0, objeto: k === RUTA_FIN && era.objeto ? era.objeto : o, ataques: suyos, l: li, ev: seis ? seisEV(k) : DURO_EV[Math.floor(k)] + (k > 1 ? DURO_MAS[RG] : 0) };
  });
}
const SUYOS = {}, equipoLider = (k) => {      // los del juego, con sus ataques; a los que han crecido, los mejores que sepan a ese nivel y la MT del líder
  const p = paradasRuta()[k], c = [RG, k, p.segun ? RINI : 0, RDUR, RDUR && esUnico(RVIA) ? RVIA : ""].join(); if (SUYOS[c]) return SUYOS[c]; if (RDUR && SIM) return (SUYOS[c] = equipoDuro(k)); const eq = p.segun ? p.segun[RINI] || p.segun[4] : p.equipo; if (!SIM) return eq;
  return (SUYOS[c] = eq.map((q) => { if (q.ataques.length) return q; const m = p.mt && p.mt[1], b = { e: q.especie, l: q.l }; return { ...q, ataques: ataquesRuta(q.l, q.nivel, m && puedeMt(b, m) ? [m] : []) }; }));
};
// Los seis que mejor le van a ese líder, con el que mejor abre delante: lo que pegan contra lo que reciben
function mejoresRuta(v, k) {
  const d = SIM.Dex.forGen(4), M = mapas(d).ataque, de = (e) => d.species.all().find((x) => x.num === e && !x.forme && x.exists), pinta = (e, a) => { const s = de(e); return { t: s.types, b: s.baseStats, a: a.map((n) => M.get(n)).filter((m) => m && m.category !== "Status") }; };
  const pega = (x, y) => Math.max(0, ...x.a.map((m) => (d.getImmunity(m.type, y.t) ? (RUTA_FIJO[m.id] ? 50 : (m.basePower || 40) * (Array.isArray(m.multihit) ? 3 : m.multihit || 1) * (x.t.includes(m.type) ? 1.5 : 1) * 2 ** d.getEffectiveness(m.type, y.t) * (m.selfdestruct ? .3 : m.flags.recharge || m.flags.charge ? .55 : 1)) * (m.accuracy === true ? 1 : m.accuracy / 100) * (m.category === "Physical" ? x.b.atk / y.b.def : x.b.spa / y.b.spd) / (y.b.hp + 60) : 0)));
  const R = equipoLider(k).map((q) => pinta(q.especie, q.ataques)), l = v.map((b) => { const x = pinta(b.e, ataquesDe(b, nivelRuta(k))), n = R.map((r) => Math.min(1.4, pega(x, r)) - .8 * Math.min(1.4, pega(r, x)) + (x.b.spe > r.b.spe ? .12 : 0)); return { b, n, s: n.reduce((a, q) => a + q, 0) }; }).sort((a, b) => b.s - a.s).slice(0, 6);
  const abre = l.slice().sort((a, b) => b.n[0] - a.n[0])[0]; return [abre, ...l.filter((x) => x !== abre)].filter(Boolean).map((x) => x.b);
}
// Prepara a quien toca: contrincantes.js y rapido.js lo leen como a cualquier otro rival
function ponLider(k) {
  const p = paradasRuta()[k], fin = k === RUTA_FIN, apa = esAparte(k), alto = !apa && enAlto(k), i = (n) => dibRuta(n, k), C = CONTRAS[1], eq = equipoLider(k), ult = NOMBRES_ES.pokemon[eq[eq.length - 1].especie], ro = RUTAS[RG];
  CONTRAS.ruta = fin && RG === "sinnoh" ? { ...C, equipo: () => ({ ruta: equipoLider(k) }), cara: "img/vs/cara_1.png" } : { n: p.n, equipo: () => ({ ruta: equipoLider(k) }), musica: alto ? ro.alto || ro.musica : fin ? (RG === "hoenn" ? "maximo" : "rojo") : ro.musica, banda: `img/club/${ro.banda[Math.floor(k)]}.png`, grande: i("lider"), vs: i("lider"), pie: i("lider"), cara: i("cara"), sala: i("sala"), sueloElla: i("suelo_ella"), sueloYo: i("suelo_yo"), clima: "", seis: eq.map((q) => q.especie), peligro: ult, entra: apa ? `¡${p.n} quiere luchar!` : fin ? `¡${p.n}, ${ro.fin.toLowerCase().replace("liga", "Liga").replace("kanto", "Kanto").replace("hoenn", "Hoenn")}, quiere luchar!` : alto ? `¡${p.n}, del Alto Mando, quiere luchar!` : `¡${p.n}, ${varios(p, "líder", "líderes")} de ${sitioRuta(k)}, ${varios(p, "quiere", "quieren")} luchar!`, cae: `¡Has derrotado a ${p.n}!`, carta: "", color: "🟡" };
  if (RDUR) CONTRAS.ruta.eqEv = eq;      // para el hilo que ensaya jugadas, como en Renclot (rapido_ui.js)
  DIFICULTAD.ruta = RDUR ? { ...DIFICULTAD.tope, cintia: "ruta", restaurar: fin ? 2 : k > 3 && k < 8 ? 1 : 0, nivel: nivelRuta(k) } : { cintia: "ruta", restaurar: fin ? 2 : k > 4 ? 1 : 0, ruido: fin ? .08 : apa ? .2 : Math.max(.12, .22 - k * .02), lista: true, hondo: k > 3 ? 2 : 1, nivel: nivelRuta(k) };
}
const caben = (k) => equipoLider(k).length;
// ---------- la pantalla ----------
const RUTA = (() => {
const LLAVE = "reto-ruta-", MEJOR = "reto-ruta-mejor13-", CUAL = "reto-ruta-region", CUALD = "reto-ruta-dura", cl = (r, d = RDUR) => r + (d ? "-r" : ""), caja = () => $("ruta"), A = (k) => sitioRuta(k), jefe = (r = RG) => paradasRuta(r)[RUTA_FIN].n, num = (n, u, v) => `${n} ${n === 1 ? u : v}`;
let E = null, on = false, ficha = 0, cambio = 0, toque = 0, modoEq = "elige", elegidos = [], mio = 0, ult = null, yendo = false, llega = () => {};
const lee = (r = RG, q = RDUR) => { try { const e = JSON.parse(ALMACEN.getItem(LLAVE + cl(r, q))); return e && e.v === 3 && Array.isArray(e.box) ? e : null; } catch (x) { return null; } }, graba = () => { if (E) ALMACEN.setItem(LLAVE + cl(RG), JSON.stringify(E)); else ALMACEN.removeItem(LLAVE + cl(RG)); };
const mejor = (r = RG, q = RDUR) => { try { return JSON.parse(ALMACEN.getItem(MEJOR + cl(r, q))) || { m: -1, veces: 0, gana: 0 }; } catch (x) { return { m: -1, veces: 0, gana: 0 }; } };
// La Ruta Renclot de una región se abre al pasarte la normal (también si lo hiciste en otro móvil con tu cuenta)
const abierta = (r = RG) => mejor(r, 0).m > RUTA_FIN || loMio().otros.includes("logro-ruta" + r) || EN_CASA && new URLSearchParams(location.search).has("dura");
const SKINS_DURA = { sinnoh: [65, 66, 67, 68], johto: [157, 158, 159, 160], kanto: [163, 159, 164], hoenn: [224, 225, 226, 227] };
function cambia(r, d = ALMACEN.getItem(CUALD) === "1") { if (!RUTAS[r]) r = "sinnoh"; RG = r; RDUR = d && abierta(r) ? 1 : 0; ALMACEN.setItem(CUAL, r); E = lee(); ponRegionRuta(r, E ? E.ini : 0, RDUR, E ? E.s : ""); elegidos = []; ficha = 0; tablaHoy.dura = undefined; }
function modoRuta(d) { ALMACEN.setItem(CUALD, d ? "1" : "0"); cambia(RG, d); MUNDI.ruta.pon({ k: E ? E.k : 0, x: E && E.x, reg: RG }); if (E && E.fase === "paso" && !E.fin) trasLider(); else pinta(); MUNDI.ruta.mira(E ? E.k : -1); }
const vivos = () => E.box.filter((b) => !b.ko), caidos = () => E.box.filter((b) => b.ko), img = (e, s) => shinyDe(spriteDe(e, RG === "sinnoh" ? "tope" : "tope2"), s), foto = (e, c = "", s = 0) => `<img src="${img(e, s)}" alt="" width="80" height="80" class="${c}" onerror="this.style.visibility='hidden'">`;
const tiposDe = (e) => { const s = SIM.Dex.forGen(4).species.all().find((x) => x.num === e && !x.forme); return s ? s.types.map(chipTipo).join("") : ""; }, nombreDe = (e) => NOMBRES_ES.pokemon[e], cosa = (o) => NOMBRES_ES.objetos[OBJETO[o]] || "";
const OBJ_TIRA = [158, 157, 217, 222, 233, 234, 237, 238, 239, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 253, 232, 266, 267, 268, 270, 275], icoObj = (o, c = "") => (OBJ_TIRA.includes(o) ? `<i class="ru-obj ${c}" style="--o:${OBJ_TIRA.indexOf(o)}" aria-hidden="true"></i>` : "");      // de la mochila de Platino (reto_rojo/objetos_iconos.py)
const queHace = (o) => OBJ_ES[OBJETO[o]] || "";      // rapido_textos.js
const retoRuta = () => { const q = new URLSearchParams(location.search), s = q.get("ruta") || ""; return /^[\w./-]{3,40}$/.test(s) ? { s, r: RUTAS[s.split("/")[0].replace(/-r$/, "")] ? s.split("/")[0].replace(/-r$/, "") : "sinnoh", dura: /^[a-z]+-r\//.test(s), de: limpiarNombre(q.get("de") || "") || "Tu amigo", m: Math.max(0, Math.min(13, +q.get("m") || 0)) } : null; };
const alto = (m) => (m === 8 ? "las ocho medallas" : `las ocho medallas y ${m - 8} del Alto Mando`), llego = (m) => (m > RUTA_FIN ? `le ha ganado a ${jefe()}` : m > 7 ? `sacó ${alto(m)}` : m ? `sacó ${num(m, "medalla", "medallas")}` : `no pasó de ${paradasRuta()[0].n}`), logro = (m, r = RG) => (m > RUTA_FIN ? `le ganaste a ${jefe(r)}` : m > 7 ? alto(m) : num(m, "medalla", "medallas"));

function abre(reg) {
  if (P.cargando || typeof entrandoVs === "function" && entrandoVs()) return; on = true; const reto = retoRuta(), sin = reto && !ALMACEN.getItem("reto-ruta-hecho-" + reto.s); cambia(RUTAS[reg] ? reg : sin ? reto.r : ALMACEN.getItem(CUAL) || "sinnoh", sin && !RUTAS[reg] ? reto.dura : undefined); if (!E && lee(RG, 1 - RDUR) && !(sin && !reg)) cambia(RG, !RDUR); ult = null; contar("ruta-abre"); COMUN.envia(); COMUN.mira(); motorConTope().then(() => { if (on && $("r-juego").hidden) pinta(); }).catch(() => {});
  MUNDI.ruta.abre({ k: E ? E.k : 0, x: E && E.x, reg: RG }); pinta(); $("hoja").scrollTop = 0; setTimeout(() => { if (on) MUNDI.ruta.mira(E ? E.k : -1); }, 60);
}
function fuera() { on = false; yendo = false; caja().hidden = true; MUNDI.ruta.cierra(); boton(); }
// El botón de la portada: dónde te quedaste
function boton() {
  const b = $("ir-ruta"); if (!b) return; const u = ALMACEN.getItem(CUAL) || "sinnoh", vivo = (x) => [lee(x, 0), lee(x, 1)].find((e) => e && !e.fin), r = [u, ...RUTAS_ORDEN].find(vivo), e = r && vivo(r), t = RUTAS_ORDEN.reduce((n, x) => n + Math.max(0, Math.min(8, mejor(x, 0).m)), 0);
  const v = COMUN.vengados(); b.querySelector("small").textContent = v.length ? (v.length > 1 ? `Han vengado a ${v.length} de los tuyos` : `${v[0][5]} ha vengado a tu ${v[0][4]}`) : e ? `Vas por ${sitioRuta(e.k, r)}. ${vivosDe(e) === 1 ? "Te queda uno" : `Te quedan ${vivosDe(e)}`}` : t ? `Llevas ${t} de las 32 medallas` : "Un Locke por cuatro regiones. Al que cae no lo vuelves a ver";
}
// Contra quién toca: el líder o, antes, el que te espera por el camino
const kx = () => E.k + (E.x ? .5 : 0), vivosDe = (e) => e.box.filter((b) => !b.ko).length;

// Se acuerda de lo que te salió en los tres últimos viajes de cada región
function sortea(veces) {
  const c = "reto-ruta-salieron-" + RG, b = "reto-ruta-brillan-" + RG, lee1 = (q) => { try { const l = JSON.parse(ALMACEN.getItem(q)); return Array.isArray(l) ? l : []; } catch (x) { return []; } }, l = lee1(c), sh = lee1(b);
  for (const r of [0, 1]) { const e = lee(RG, r); if (e) for (const x of e.box) if (x.s) sh.push(familiaRuta(x.l[0])); } const x = salidaRuta(`${cl(RG)}/${hoy}.${veces}`, l, sh); ALMACEN.setItem(c, JSON.stringify([...x.l, ...l].slice(0, 162))); ALMACEN.setItem(b, JSON.stringify([...new Set([...x.sb, ...sh])].slice(0, 40))); return x.s;
}
async function empieza(e) {
  if (!SIM) {      // sin el motor no hay viaje que crear: se espera con el botón marcado
    if (empieza.va) return; empieza.va = true; const n = caja().querySelector(".ru-tres + .ru-nota"), pon = (t) => { if (n && n.isConnected) n.textContent = t; }; pon(`Preparando a ${nombreDe(e)}…`); const q = caja().querySelector(`[data-ini="${e}"] b`); if (q) q.textContent = "Cargando…";
    try { await motorConTope(); } catch (x) { return pon("No carga. Mira tu conexión y toca otra vez."); } finally { empieza.va = false; if (q && q.isConnected) q.textContent = nombreDe(e); } if (!on || E) return;
  }
  const r = retoRuta(), m = mejor(), veces = m.d === hoy ? (m.hoy || 0) + 1 : 1; ALMACEN.setItem(MEJOR + cl(RG), JSON.stringify({ ...m, d: hoy, hoy: veces, veces: m.veces + 1 }));
  const s = r && r.r === RG && !ALMACEN.getItem("reto-ruta-hecho-" + r.s) ? r.s : sortea(veces); if (r && s === r.s) ALMACEN.setItem("reto-ruta-hecho-" + s, "1");
  ponRegionRuta(RG, e, RDUR, s); E = { v: 3, s, d: hoy, ini: e, bolsa: [], reto: r && s === r.s ? r : null, k: 0, fase: "cruce", box: [nuevoRuta(e, 1, 5, dadoRuta(s + "/yo/" + e), [])], turnos: 0 }; if (esNuevo(s)) E.box[0].g = 1 + Math.floor(dadoRuta(s + "/gusto/" + e)() * 1e6); if (esNuevo(s)) E.ap = 1; graba(); contar(`ruta-empieza-${cl(RG)}`); SON.abrir(); SON.grito(e); MUNDI.ruta.casa(); viaje();
}
// Andando a la siguiente ciudad: por el camino evolucionan los que toque y te salen tres al paso
function viaje() {
  yendo = true; elegidos = []; ficha = mio = 0; E.mt = null; E.x = E.ap && paradasRuta()[E.k + .5] ? 1 : 0; MUNDI.ruta.pon({ k: E.k, x: E.x, reg: RG });
  const nv = nivelRuta(E.k), evo = []; for (const b of vivos()) for (const p of creceRuta(b, nv)) evo.push([b.mote, ...p, b.u]); E.evo = evo; asegura();
  if (E.k > 8) { E.cruce = null; E.fase = "listo"; yendo = false; graba(); pinta(); if (evo.length) SON.toca("sube"); return; }      // en la Liga van seguidos: ni paseo ni nadie nuevo
  E.cruce = cruceRuta(E.s, E.k, E.box); E.fase = "cruce"; if (E.cruce.some((c) => c.b.s)) apuntaClub("logro-shiny"); if (coge() > 2) elegidos = E.cruce.map((c) => c.b.u); graba();
  pinta(); const este = viaje.n = (viaje.n || 0) + 1; llega = () => { if (!on || !yendo || este !== viaje.n) return; yendo = false; pinta(); if (E.evo.length) { SON.toca("sube"); const e = E.evo[0][2]; setTimeout(() => SON.grito(e), 700); } }; const mia = llega; setTimeout(() => yendo && este === viaje.n && MUNDI.ruta.anda(E.k, mia), quietoRuta ? 0 : 260); setTimeout(mia, 3200);      // por si el paseo no acaba (pestaña tapada, mapa sin cargar)
}
const quietoRuta = matchMedia("(prefers-reduced-motion: reduce)").matches, coge = () => cogeRuta(E.k, E.ap);
// Un viaje se puede quedar a medias en cualquier punto (cerrar la página al ganar, red lenta): aquí se recompone antes de pintarlo. true: ya se encarga
function recompone() {
  if (!E || E.fin || yendo || !$("r-juego").hidden) return false;
  if (!SIM) { esperaMotor(); return true; }
  if (E.fase === "paso") { trasLider(); return true; }
  if (E.fase === "cruce" && !E.cruce) { viaje(); return true; }
  if (!["cruce", "listo", "mt"].includes(E.fase)) E.fase = "listo";
  if (E.fase === "cruce" && coge() > 2 && !elegidos.length) elegidos = E.cruce.map((x) => x.b.u);
  return false;
}
function esperaMotor() {
  const c = caja(), pon = (t) => { c.dataset.f = "carga"; c.innerHTML = `<div class="ru-anda"><h2>${A(E.k)}</h2><p role="status">${t}</p></div>`; }; pon("Cargando tu viaje…"); if (esperaMotor.va) return; esperaMotor.va = true;
  motorConTope().then(() => { esperaMotor.va = false; if (on) pinta(); }, () => { esperaMotor.va = false; if (on && E && !SIM) pon('No carga. Mira tu conexión.</p><p><button type="button" class="boton oro" data-reintenta>Probar otra vez</button>'); });
}
function pinta() {
  if (!on) return; const c = caja(); c.hidden = false; if (recompone()) return; const y = c.dataset.f, f = !E ? "sale" : E.fin ? "fin" : yendo ? "anda" : E.fase; c.dataset.f = f; c.classList.toggle("llega", y !== f); document.body.classList.toggle("eligiendo", f === "listo" || f === "cruce"); document.body.classList.toggle("en-viaje", ["listo", "mt", "cruce", "anda"].includes(f));
  c.innerHTML = { sale, anda, cruce, listo, fin, mt }[f](); comun(); if (f === "fin") ponCarta(); const ev = c.querySelector(".ru-evos"); if (ev && f !== "anda") { ev.classList.toggle("vista", pinta.evo === E.s + E.k); pinta.evo = E.s + E.k; } if (y !== f) $("hoja").scrollTop = 0; if (y !== f && (f === "listo" || f === "cruce")) requestAnimationFrame(() => { if (on && E && !yendo && document.body.dataset.ve === "jugar") MUNDI.ruta.mira(E.k); });      // la ficha acaba de crecer: el líder, a la vista
}
const tira = () => (E.k > 7 ? `<ol class="ru-tira ru-liga" aria-label="La Liga">${paradasRuta().slice(8).map((p, i) => `<li class="${i + 8 < E.k ? "ya" : i + 8 === E.k ? "toca" : ""}"><img src="${caraRuta(i + 8)}" alt="${p.n}${i + 8 < E.k ? ", fuera" : ""}" width="56" height="56"></li>`).join("")}</ol>` : `<ol class="ru-tira" aria-label="Medallas">${paradasRuta().slice(0, 8).map((p, i) => `<li class="${i < E.k ? "ya" : i === E.k ? "toca" : ""}"><img src="${dibRuta("medalla", i)}" alt="${i < E.k ? `Medalla ${p.med}` : ""}" width="30" height="30"></li>`).join("")}</ol>`);
// Quién ha pasado por el viaje, dónde cayó y quién se lo llevó
const diario = () => { const c = caidos(); return c.length ? `<ol class="ru-diario" aria-label="Los que se quedaron por el camino">${c.map((b) => `<li>${foto(b.e, "", b.s)}<p><b>${esc(b.mote)}</b>${sitioRuta(b.ko - 1).replace(/^la /, "En la ").replace(/^(?!En)/, "En ")}${b.por ? `, contra ${esc(b.por)}` : ""}${b.tumba ? `. Se llevó a ${b.tumba} por delante` : ""}</p></li>`).join("")}</ol>` : ""; };
const regiones = () => `<div class="ru-reg" role="group" aria-label="Región">${RUTAS_ORDEN.map((r) => { const m = mejor(r), e = lee(r); return `<button type="button" data-reg="${r}" aria-pressed="${r === RG}"><b>${RUTAS[r].n}</b><small>${e && !e.fin ? "En marcha" : m.m < 0 ? "Nueva" : m.m > RUTA_FIN ? "Superada" : m.m > 7 ? "En la Liga" : `${m.m} de 8`}</small></button>`; }).join("")}</div>`;
// ---------- lo de todos: se rellena cuando llega, sin mover lo demás ----------
const en = (k, r = RG) => { const s = sitioRuta(k, r); return `en ${s}`; };
function venganza() {
  if (RDUR || E && E.x) return "";
  const l = E && !E.fin && E.fase === "listo" && COMUN.lider(RG, E.k), pelea = E && E.comb && E.comb.hechos.length; if (pelea) return E.venga ? `<p class="ru-nota">Si ganas, vengas a <b>${esc(E.venga[2])}</b>, de ${esc(E.venga[3])}.</p>` : "";
  if (!l || !l.caidos) return ""; if (l.u.length && !(E.venga && E.venga.k === E.k)) { const x = l.u[Math.floor(Math.random() * l.u.length)]; E.venga = Object.assign([...x], { k: E.k }); }
  const v = E.venga, u = v && !l.u.some((x) => x[0] === v[0]) ? [v, ...l.u].slice(0, 4) : l.u, p = paradasRuta()[E.k];
  return `<div class="ru-comun"><p><b>${p.n} se ${varios(p, "ha", "han")} llevado hoy a ${miles(l.caidos)}</b>${l.pasan ? ` y ${varios(p, "ha", "han")} perdido ${miles(l.pasan)} ${l.pasan === 1 ? "vez" : "veces"}` : ". Nadie " + varios(p, "le", "les") + " ha ganado aún"}.</p>${v ? `<div class="ru-almas" role="group" aria-label="A quién vengas">${u.map((x) => `<button type="button" data-venga="${x[0]}" aria-pressed="${x[0] === v[0]}">${foto(x[1])}<b>${esc(x[2])}</b></button>`).join("")}</div><p class="ru-nota">Si ganas, vengas a <b>${esc(v[2])}</b>, de ${esc(v[3])}${v[4] ? `. Lo tumbó ${esc(v[4])}` : ""}.</p>` : ""}</div>`;
}
const puesto = ([n, m, c]) => `${m > RUTA_FIN ? "Campeón" : m > 8 ? `Alto Mando ${m - 8}/4` : `${m} de 8`}<small>${c === 1 ? "1 caído" : `${c} caídos`}</small>`;
// 01/01 (Pau): la Ruta Renclot tiene su propia tabla. Se abre en la que estás jugando
function tablaHoy() {
  const du = tablaHoy.dura === undefined ? !!RDUR : tablaHoy.dura, hay = [0, 1].map((x) => COMUN.top(RG, x).length), t = COMUN.top(RG, du), yo = COMUN.mio(RG, du), n = RDUR ? 0 : COMUN.total(RG), w = COMUN.peor(RG); if (!hay[0] && !hay[1] && !n) return ""; const l = tablaHoy.todo ? t : t.slice(0, 5);
  return `${n ? `<div class="ru-peor"><img src="${caraRuta(w)}" alt="" width="56" height="56"><p>Hoy ${n === 1 ? "ha" : "han"} caído <b>${miles(n)}</b> en ${RUTAS[RG].n}. ${varios(paradasRuta()[w], "Quien más se lleva es", "Quienes más se llevan son")} <b>${paradasRuta()[w].n}</b>, con ${miles(COMUN.lider(RG, w).caidos)}.</p></div>` : ""}
    <h3>Los mejores viajes de hoy</h3><div class="ru-modo ru-cual" role="group" aria-label="Qué ranking">${["Normal", "Renclot"].map((x, i) => `<button type="button" data-tabla="${i}" aria-pressed="${i === +du}">${x}</button>`).join("")}</div>${t.length ? `<ol class="ru-top">${l.map((x, i) => `<li class="${yo && yo[0] === i + 1 ? "yo" : ""}"><i>${i + 1}</i><b>${esc(x[0])}</b><span>${puesto(x)}</span></li>`).join("")}${yo && (yo[0] > l.length || !yo[0]) ? `<li class="yo"><i>${yo[0] ? miles(yo[0]) : "+1.000"}</i><b>${esc(nombreGuardado() || "Tú")}</b><span>${puesto(yo)}</span></li>` : ""}</ol>${t.length > 5 && !tablaHoy.todo ? `<button type="button" class="enlace" data-todos>Ver los ${t.length} primeros</button>` : ""}` : `<p class="ru-nota">${du ? "Hoy nadie ha salido todavía en la Ruta Renclot. El primer puesto está gratis." : "Hoy no ha salido nadie todavía."}</p>`}`;
}
function vengadores() { const v = COMUN.vengados(); if (!v.length) return ""; if (!vengadores.ya) vengadores.ya = v.slice(0, 3); COMUN.vistos(v.map((x) => x[0])); return vengadores.html(); }
vengadores.html = () => (vengadores.ya || []).map((x) => `<p class="ru-vengado">${foto(x[3])}<span><b>${esc(x[5])}</b> ha vengado a tu <b>${esc(x[4])}</b> ${en(x[2], x[1])}.</span></p>`).join("");
function comun() {
  if (!on) return; const c = caja(); vengadores(); for (const [q, f] of [["venga", venganza], ["hoy", tablaHoy], ["vengado", vengadores.html]]) { const d = c.querySelector(`[data-comun=${q}]`); if (d) { const h = f(); if (d.h !== h) { d.innerHTML = d.h = h; } d.hidden = !h; } }
}
COMUN.cuando((id) => { if (id && ult && ult.id === id) { ult.vengado = true; const p = $("ru-vengo"); if (p) p.hidden = false; } if (on) { comun(); MUNDI.ruta.almas(); } else boton(); });
function sale() {
  const r = retoRuta(), si = r && r.r === RG && !ALMACEN.getItem("reto-ruta-hecho-" + r.s), m = mejor(), ro = RUTAS[RG];
  const ab = abierta(); return `${regiones()}${ab ? `<div class="ru-modo ru-dura" role="group" aria-label="Dificultad"><button type="button" data-dura="0" aria-pressed="${!RDUR}">Normal</button><button type="button" data-dura="1" aria-pressed="${!!RDUR}">Renclot</button></div>` : ""}<div data-comun="vengado" hidden></div><h2>${si ? `${esc(r.de)} ${llego(r.m)}. ¿Y tú?` : `${RDUR ? "La Ruta Renclot" : "La Ruta"} de ${ro.n}`}</h2><p class="ru-que">${si && r.dura && !RDUR ? `${esc(r.de)} se hizo la Ruta Renclot. Tú, primero la normal. ` : ""}${si ? "Te saldrán sus mismos Pokémon. " : ""}${RDUR ? `<b>Seis contra seis desde el primer líder</b>, y todos piensan como en modo Renclot. En cada viaje traen un equipo distinto. A cambio, por el camino te llevas a todos los que te salen.` : `Sales de ${ro.casa} con uno y pillas más por el camino. Ocho líderes, el Alto Mando y ${jefe()}: empiezas al 15 y acabas al 100. <b>Al que cae no lo vuelves a ver.</b>`}</p>
    <p class="ru-toca">Toca con quién sales</p><div class="ru-tres">${ro.ini.map((e) => `<button type="button" data-ini="${e}">${foto(e)}<b>${nombreDe(e)}</b></button>`).join("")}</div>${m.m >= 0 ? `<p class="ru-nota">Tu mejor viaje aquí: ${logro(m.m)}.</p>` : ""}<div class="ru-vitrina" aria-label="Medallas de tu mejor viaje">${paradasRuta().slice(0, 8).map((p, i) => `<img src="${dibRuta("medalla", i)}" alt="${i < m.m ? `Medalla ${p.med}` : ""}" class="${i < m.m ? "" : "no"}" width="30" height="30">`).join("")}</div>${ab && !RDUR ? "" : `<div class="ru-abre">${premioDura(RG)}<p>${RDUR ? m.m > RUTA_FIN ? `<b>Ya te la has pasado.</b> ${nombresDura(RG)} son tuyos.` : loQueDa(RG) : `<b>Pásatela y se abre la Ruta Renclot.</b> ${loQueDa(RG)}`}</p></div>`}<div data-comun="hoy" hidden></div>`;
}
// El líder te da su MT: se la enseñas a uno y ves qué olvida
// Los que acaban de aprenderla en esta pantalla: siguen en la lista, por si te has equivocado de dedo
const APRENDEN = new Set();
function mt() {
  const k = E.k - 1, [n, mov] = mtRuta(k), nv = nivelRuta(E.k), M = mapas(SIM.Dex.forGen(4)).ataque.get(mov), flojo = (x) => { const y = mapas(SIM.Dex.forGen(4)).ataque.get(x), f = (q) => q.basePower * (q.accuracy === true ? 100 : q.accuracy); return M.category !== "Status" && y && y.type === M.type && y.category !== "Status" && f(y) >= f(M); }, pueden = vivos().filter((b) => puedeMt(b, mov)),
    v = vivos().filter((b) => { if (APRENDEN.has(b.u)) return true; if (!puedeMt(b, mov)) return false; const d = conMT(b, nv, mov); return !ataquesDe(b, nv).some((x) => !d.includes(x) && flojo(x)); }), nom = (x) => NOMBRES_ES.ataques[x];
  return `<div class="ficha-r"><span class="cara-r"><img src="${caraRuta(k)}" alt="" width="56" height="56"></span><div><p class="sitio">${paradasRuta()[k].n} te ${varios(paradasRuta()[k], "da", "dan")} la MT${String(n).padStart(2, "0")}</p><h2>${nom(mov)}</h2><p class="tipos">${chipTipo(M.type)}<small>${M.category === "Status" ? "No hace daño" : M.basePower > 1 ? `Potencia ${M.basePower}` : "Potencia variable"}</small></p></div></div><p class="ru-que">${v.length ? "Enséñasela a todos los que quieras." : pueden.length ? "Los que pueden aprenderla ya tienen un ataque mejor de ese tipo." : "Ya la saben todos los que pueden."}</p>
    <div class="ru-lista">${v.map((b) => { if (APRENDEN.has(b.u)) return `<button type="button" class="sabe" data-ensena="${b.u}">${foto(b.e, "", b.s)}<span><b>${esc(b.mote)}</b><small>Ha aprendido ${nom(mov)}. <u>Deshacer</u></small></span></button>`; const a = ataquesDe(b, nv), d = conMT(b, nv, mov), o = a.filter((x) => !d.includes(x)); return `<button type="button" data-ensena="${b.u}">${foto(b.e, "", b.s)}<span><b>${esc(b.mote)}</b><small>${o.length ? `Olvida ${o.map(nom).join(" y ")}` : "No olvida nada"}</small></span></button>`; }).join("")}</div><div class="ru-pie"><button type="button" class="boton oro" data-ensena="0">Seguir hacia ${A(E.k)}</button></div>`;
}
function anda() { return `<div class="ru-anda"><p>De camino a</p><h2>${A(E.k)}</h2>${tira()}<button type="button" class="enlace" data-ya>Saltar el paseo</button></div>`; }
// Quien ha evolucionado, y el botón para que no lo haga (30/12, Pau: así puedes llevar a tu Bidoof hasta el final)
const evos = () => { const l = []; for (const [m, de, a, u] of E.evo || []) { const x = l.find((q) => q[3] === u); if (x) x[2] = a; else l.push([m, de, a, u]); }      // si evoluciona dos veces seguidas, una sola tarjeta: del primero al último
  return l.length ? `<div class="ru-evos${l.length > 1 ? " varias" : ""}">${l.map(([m, de, a, u]) => { const b = E.box.find((x) => x.u === u), no = b && b.no; return `<div class="ru-evo${no ? " no" : ""}"><span>${no ? foto(de) : foto(de, "de") + foto(a, "a")}</span><b>${no ? `${esc(m)} se queda en ${nombreDe(de)}` : l.length > 1 ? `${esc(m)}, ahora ${nombreDe(a)}` : `¡${esc(m)} ha evolucionado en ${nombreDe(a)}!`}</b>${b ? `<button type="button" data-evo="${u}">${no ? "Que evolucione" : `Dejarlo en ${nombreDe(de)}`}</button>` : ""}</div>`; }).join("")}</div>` : ""; };
const puedeCrecer = (b) => RUTA_POKES[b.e].v.length > 0, tocaCrecer = (b, nv) => RUTA_POKES[b.e].v.some(([n]) => n <= nv);
const enSitio = (z) => `en ${/^(Ciudad|Pueblo|Villa|Isla |Arrecípolis|Malvalanova)/.test(z) ? "" : /^(Islas|Cataratas|Ruinas)/.test(z) ? "las " : /^(Ruta|Cueva|Mina|Puerta|Torre|Galería|Fuente|Zona|Calle|Mansión|Senda |Guarida|Forja|Central|Cascada|Caverna|Nao|Orilla)/.test(z) ? "la " : "el "}${z}`;
// 02/01 (Pau): con quién vas ya, para decidir a quién te llevas. Tocas a uno y ves qué sabe
const yaLlevas = () => { const v = vivos(); return `<section class="ru-llevas"><h3>${v.length === 1 ? "Ya llevas a uno" : `Ya llevas a ${v.length}`}</h3><div role="group" aria-label="Los que ya llevas">${v.map((b) => `<button type="button" data-mio="${b.u}" aria-pressed="${mio === b.u}" aria-label="${esc(b.mote)}, ${nombreDe(b.e)}">${foto(b.e, "", b.s)}<span class="tipos">${tiposDe(b.e)}</span></button>`).join("")}</div></section>`; };
function cruce() {
  if (!SIM) return `<div class="ru-anda"><h2>${A(E.k)}</h2><p>Cargando…</p></div>`; const n = coge(), nv = nivelRuta(E.k), u = elegidos.length ? E.cruce.find((c) => c.b.u === elegidos[elegidos.length - 1]) : null, ve = vivos().find((b) => b.u === mio) || (u && u.b), br = E.cruce.find((c) => c.brote);
  return `${suReto()}${evos()}
    <h2>${n > 3 ? "Te salen cinco, y te los llevas a todos" : n > 2 ? E.k === 8 ? "Los tres últimos, y te los llevas todos" : E.x && !RDUR ? "Te salen tres, y hoy te los llevas todos" : "Te salen tres, y te llevas a los tres" : "Te salen tres. Quédate con dos"}</h2>${br ? `<p class="ru-que ru-hay">Hay un brote masivo de <b>${nombreDe(br.b.e)}</b> ${enSitio(br.z)}.</p>` : ""}${E.k === 8 ? `<p class="ru-que">En la Liga van cinco combates seguidos y ya no sale nadie más. A cambio, los tuyos usan <b>cualquier MT que puedan aprender</b>.</p>` : E.x ? `<p class="ru-que">Te van a hacer falta: antes de ${paradasRuta()[E.k].n} te espera <b>${paradasRuta()[kx()].n}</b>.</p>` : n > 3 ? `<p class="ru-que">Con el tuyo, seis. ${paradasRuta()[0].n} también trae seis.</p>` : ""}
    <div class="ru-tres${n > 3 ? " cinco" : ""}">${E.cruce.map(({ z, b, raro, brote }) => `<button type="button" data-coge="${b.u}" aria-pressed="${elegidos.includes(b.u)}"${brote || b.s ? ` class="${brote ? "brote " : ""}${b.s ? "brilla" : ""}"` : ""}>${brote ? foto(b.e, "mana uno") + foto(b.e, "mana dos") : ""}${foto(b.e, "", b.s)}${icoObj(b.o, "suyo")}<b>${nombreDe(b.e)}</b><span class="tipos">${tiposDe(b.e)}</span><small>${z}</small>${b.s ? '<i class="ru-luz">¡Es shiny!</i>' : brote ? '<i class="ru-raro ru-brote">Brote</i>' : raro ? '<i class="ru-raro">No es de aquí</i>' : ""}</button>`).join("")}</div>
    <p class="ru-ata" aria-live="polite">${ve ? `<em>${ve.u === mio ? `${esc(ve.mote)}, tu ${nombreDe(ve.e)},` : nombreDe(ve.e)} ${ve.o ? `lleva ${cosa(ve.o)}` : "no lleva objeto"}</em>${ve.o ? `<small class="ru-hace">${icoObj(ve.o)}<span>${queHace(ve.o)}</span></small>` : ""}<small>${habDe(ve)}. ${naturaDe(ve)}</small>${ataquesDe(ve, nv).map((a) => `<span>${NOMBRES_ES.ataques[a]}</span>`).join("")}` : "Toca uno y ves cómo es, qué ataques sabe y qué lleva encima."}</p>${yaLlevas()}
    <div class="ru-pie"><button type="button" class="boton oro" data-llevo ${elegidos.length === n ? "" : "disabled"}>${elegidos.length ? E.k === 8 ? "Entrar en la Liga" : n > 2 ? "Me los llevo" : elegidos.length < n ? "Elige uno más" : `Me llevo a ${elegidos.map((x) => nombreDe(E.cruce.find((c) => c.b.u === x).b.e)).join(" y ")}` : n > 1 ? "Elige dos" : "Elige uno"}</button></div>`;
}
// Tus seis para este combate, por el orden en que salen. Los que caen dejan el sitio al siguiente del banco
function asegura() { const v = vivos().map((b) => b.u), s = (E.sel || []).filter((u) => v.includes(u)); for (const u of v) if (s.length < 6 && !s.includes(u)) s.push(u); E.sel = s; cambio = 0; }
// El último que has tocado: qué ataques lleva, sin salir de la lista
const sabeQue = (nv, no) => { const b = !no && toque && vivos().find((x) => x.u === toque); return b ? `<p class="ru-sabe"><b>${esc(b.mote)}</b> ${ataquesDe(b, nv).map((a) => NOMBRES_ES.ataques[a]).join(", ")}${b.o ? `. Lleva ${cosa(b.o)}` : ""}</p>` : ""; };
// Cómo es cada uno: su naturaleza y su habilidad
const NATURAS = "Fuerte Huraña Audaz Firme Pícara Osada Dócil Plácida Agitada Floja Miedosa Activa Seria Alegre Ingenua Modesta Afable Mansa Tímida Alocada Serena Amable Grosera Cauta Rara".split(" "), DE_NATURA = ["Ataque", "Defensa", "Velocidad", "At. Esp.", "Def. Esp."];
const naturaDe = (b) => { const s = Math.floor(b.nat / 5), m = b.nat % 5; return `${NATURAS[b.nat]}${s === m ? "" : `: más ${DE_NATURA[s]}, menos ${DE_NATURA[m]}`}`; }, habDe = (b) => NOMBRES_ES.habilidades[RUTA_POKES[b.e].h.includes(b.hab) ? b.hab : RUTA_POKES[b.e].h[0]] || "";
const suReto = () => { const r = retoRuta(); return r && r.r === RG && E.s !== r.s && !ALMACEN.getItem("reto-ruta-hecho-" + r.s) ? `<p class="ru-nota">${esc(r.de)} ${llego(r.m)}. Acaba este viaje, o déjalo, y te pones con el suyo.</p>` : ""; };
function listo() {
  if (!E.sel) asegura(); const x = kx(), p = paradasRuta()[x], v = vivos(), eq = equipoLider(x), peleando = E.comb && E.comb.hechos.length, n = E.sel.length, elige = modoEq === "elige" || peleando, q = cambio && E.box.find((b) => b.u === cambio), nv = nivelRuta(E.k), suyo = peleando ? "" : suReto();
  return `${suyo}<div class="ficha-r"><span class="cara-r"><img src="${caraRuta(x)}" alt="" width="56" height="56"></span><div><p class="sitio">${E.x ? `${p.q}, en ${p.sitio}` : E.k === RUTA_FIN ? RUTAS[RG].fin : enAlto(E.k) ? `Alto Mando, ${E.k - 7} de 4` : `${varios(p, "Líder", "Líderes")} de ${A(E.k)}`}</p><h2>${p.n}</h2><p class="ru-nivel">Nivel ${nv} para los dos ${RDUR ? '<b class="ru-sello">Ruta Renclot</b>' : ""}</p></div></div>${E.x && !peleando ? `<p class="ru-que ru-dice">${p.t}</p><p class="ru-hace ru-premio">${icoObj(p.o)}<span><b>Si le ganas, te da ${cosa(p.o)}.</b> ${queHace(p.o)}</span></p>` : ""}
    <div class="ru-suyos n${eq.length}" aria-label="El equipo de ${p.n}">${eq.map((q) => `<span>${foto(q.especie)}<small>${nombreDe(q.especie)}</small><span class="tipos">${tiposDe(q.especie)}</span></span>`).join("")}</div>
    ${peleando ? "" : `<div class="ru-modo" role="group" aria-label="Qué quieres hacer"><button type="button" data-modoeq="elige" aria-pressed="${elige}">Elegir equipo</button><button type="button" data-modoeq="prepara" aria-pressed="${!elige}">Ataques y objetos</button></div>`}
    ${peleando || !elige ? "" : q ? `<p class="ru-quien" role="status"><b>¿Por quién entra ${esc(q.mote)}?</b> Toca al que se queda fuera.</p>` : ""}
    <div class="ru-eq${q ? " cambia" : ""}${v.length < 5 ? " pocos" : ""}" role="group" aria-label="${elige ? "Tus Pokémon: toca por el orden en que salen" : "Tus Pokémon"}">${v.map((b) => { const i = E.sel.indexOf(b.u); return elige ? `<button type="button" class="${i < 0 ? "banco" : ""}${cambio === b.u ? " entra" : ""}" data-elige="${b.u}" aria-pressed="${i >= 0}" ${peleando ? "disabled" : ""}>${i < 0 ? "" : `<i>${i + 1}</i>`}${foto(b.e, "", b.s)}<b>${esc(b.mote)}</b><span class="tipos">${tiposDe(b.e)}</span></button>` : `<button type="button" data-ficha="${b.u}" aria-label="${esc(b.mote)}${b.o ? `, lleva ${cosa(b.o)}` : ", sin objeto"}" aria-expanded="${ficha === b.u}">${foto(b.e, "", b.s)}<b>${esc(b.mote)}</b>${icoObj(b.o, "suyo")}</button>`; }).join("")}</div>
    ${peleando ? "" : elige ? `<p class="ru-nota" aria-live="polite">${n ? `${v.length === 1 ? "Solo te queda uno. Sin presión." : `Van ${n} de ${Math.min(6, v.length)}, por ese orden. Toca a uno para quitarlo o ponerlo.`}${v.length > n ? " Los que se quedan fuera no pueden caer." : ""}` : "Tócalos por el orden en que quieres que salgan."}</p>` : ficha ? prepara(E.box.find((b) => b.u === ficha)) : `<p class="ru-nota">Toca a uno para cambiarle los ataques, el objeto o el mote.</p>`}
    ${peleando || elige ? "" : mochila()}
    ${peleando || !elige || q ? "" : `<div class="ru-haz"><button type="button" data-auto>Elígelos por mí</button><button type="button" data-vacia ${n ? "" : "disabled"}>Quitar a todos</button></div>`}
    <div data-comun="venga" hidden></div><div class="ru-pie">${sabeQue(nv, peleando || !elige || q)}<button type="button" class="boton oro" data-lucha ${n || peleando ? "" : "disabled"}>${peleando ? `Seguir contra ${p.n}` : !n ? "Elige a alguien" : E.k === RUTA_FIN ? `A por ${p.n}` : `Luchar contra ${p.n}`}</button></div><p class="aviso-carga" id="ruta-aviso" role="status"></p>${tira()}${diario()}<button type="button" class="enlace" data-deja>Dejar este viaje y empezar otro</button>${abierta() ? `<button type="button" class="enlace" data-dura="${RDUR ? 0 : 1}">${RDUR ? "Ir a la Ruta normal" : "Ir a la Ruta Renclot"} (este viaje se guarda)</button>` : ""}`;
}
// Uno de los tuyos: qué sabe, qué lleva y qué puedes cambiarle
function prepara(b) {
  if (!b || b.ko) return ""; const otros = montones().filter((x) => x.b || x.q.some((q) => q !== b)).sort((p, q) => !p.b - !q.b).map((x) => { const q = x.q.find((z) => z !== b); return x.b ? [x.o, `b${E.bolsa.indexOf(x.o)}`, x.b > 1 ? `${x.b} en la mochila` : "en la mochila"] : [x.o, q.u, `lo lleva ${q.mote}`]; });      // los iguales, una sola vez: primero el de la mochila
  return `<div class="ru-prepara"><p><b>${esc(b.mote)}</b>, ${nombreDe(b.e)} <span class="tipos">${tiposDe(b.e)}</span><small class="ru-como">${habDe(b)}. ${naturaDe(b)}</small></p><p class="ru-ata">${ataquesDe(b, nivelRuta(E.k)).map((a) => `<span>${NOMBRES_ES.ataques[a]}</span>`).join("")}</p>
    <button type="button" class="ru-cambia" data-ataques="${b.u}">Cambiar ataques</button><div class="ru-haz"><button type="button" data-mote="${b.u}">Cambiarle el mote</button>${puedeCrecer(b) ? `<button type="button" data-crece="${b.u}" aria-pressed="${!!b.no}">${b.no ? (tocaCrecer(b, nivelRuta(E.k)) ? "Que evolucione ya" : "Dejar que evolucione") : "Que no evolucione"}</button>` : ""}</div>
    <label>Objeto <select data-objeto><option value="">${b.o ? cosa(b.o) : "Nada"}</option>${otros.map(([o, q, d]) => `<option value="${q}">${cosa(o)} (${esc(d)})</option>`).join("")}${b.o ? '<option value="nada">Quitárselo</option>' : ""}</select></label>${b.o ? `<p class="ru-hace">${icoObj(b.o)}<span>${queHace(b.o)}</span></p>` : ""}</div>`;
}
// 02/01 (Pau): todo lo que tienes y para qué sirve. Cada objeto sale una vez, con cuántos tienes y quién los lleva
function montones() { const l = new Map(), m = (o) => l.get(o) || l.set(o, { o, n: 0, b: 0, q: [] }).get(o); for (const o of E.bolsa) { const x = m(o); x.n++; x.b++; } for (const b of vivos()) if (b.o) { const x = m(b.o); x.n++; x.q.push(b); } return [...l.values()]; }
function mochila() {
  const l = montones().sort((a, b) => !a.b - !b.b || cosa(a.o).localeCompare(cosa(b.o), "es")), y = (q) => q.map((b) => esc(b.mote)).join(", ").replace(/, ([^,]*)$/, " y $1");
  const donde = (x) => [x.b ? (x.q.length ? `${x.b} en la mochila` : "En la mochila") : "", x.q.length ? `${x.b ? "lo" : "Lo"} ${x.q.length > 1 ? "llevan" : "lleva"} ${y(x.q)}` : ""].filter(Boolean).join(", ");
  return `<section class="ru-mochila"><h3>Tus objetos</h3>${l.length ? `<ul>${l.map((x) => `<li><span class="ru-monton">${icoObj(x.o)}${x.n > 1 ? `<em>x${x.n}</em>` : ""}</span><b>${cosa(x.o)}</b><small>${donde(x)}</small><p>${queHace(x.o)}</p></li>`).join("")}</ul>` : `<p class="ru-nota">Todavía no tienes ninguno. Los traen los Pokémon que te salen por el camino.</p>`}</section>`;
}
const siguiente = () => { const i = RUTAS_ORDEN.indexOf(RG), l = [1, 2, 3].map((n) => RUTAS_ORDEN[(i + n) % 4]); return l.find((r) => (!RDUR || abierta(r)) && mejor(r).m <= RUTA_FIN) || null; };
// Al pasarte una región se abre su Ruta Renclot: se dice ahí mismo
const seAbre = () => (E.fin === "gana" && !RDUR && mejor(RG, 1).m <= RUTA_FIN ? `<div class="ru-abre">${premioDura(RG)}<p><b>${mejor(RG, 0).gana > 1 ? "Te espera" : "Se ha abierto"} la Ruta Renclot de ${RUTAS[RG].n}.</b> ${loQueDa(RG)}</p><button type="button" class="boton" data-dura="1">Jugar la Ruta Renclot</button></div>` : E.fin === "gana" && RDUR ? `<div class="ru-abre">${premioDura(RG)}<p><b>El Alto Mando de ${RUTAS[RG].n} es tuyo.</b> Lo tienes en tu perfil, para ponértelo.</p></div>` : "");
const premioDura = (r) => `<span class="ru-skins" aria-hidden="true">${SKINS_DURA[r].map((s) => ent(s, 1)).join("")}</span>`, nombresDura = (r) => SKINS_DURA[r].map((s) => COSA.get("s" + s).n).join(", ").replace(/, (?=[^,]*$)/, " y "), loQueDa = (r) => `Si te la pasas, te llevas de skin a ${nombresDura(r)}.`;
function fin() { const sig = E.fin === "gana" && siguiente(); return `<h2>${titulo()}</h2><p class="ru-que">${resumen()}</p><div class="ru-carta"><img id="ruta-carta" alt="La tarjeta de tu viaje"></div><button type="button" class="boton oro" data-comparte>Compartir mi viaje</button>${seAbre()}<button type="button" class="boton" data-otro="${sig || ""}">${sig ? `Ahora, ${RUTAS[sig].n}` : `Salir otra vez de ${RUTAS[RG].casa}`}</button>${diario()}<div data-comun="hoy" hidden></div>`; }
const titulo = () => (E.fin === "gana" ? `Has llegado y le has ganado a ${jefe()}` : E.x ? `Se acabó contra ${paradasRuta()[kx()].n}` : E.k > 7 ? `Se acabó contra ${paradasRuta()[E.k].n}` : E.k ? `Se acabó en ${A(E.k)}` : `No has pasado de ${paradasRuta()[0].n}`), resumen = () => { const c = caidos().length, t = E.box.slice().sort((a, b) => b.tumba - a.tumba)[0]; return `${E.fin === "gana" ? `Con ${num(vivos().length, "Pokémon vivo", "Pokémon vivos")}.` : E.k > 8 ? `Has tumbado a ${E.k - 8} del Alto Mando. ${num(c, "caído", "caídos")}.` : `${num(E.k, "medalla", "medallas")} y ${num(c, "caído", "caídos")}.`}${t && t.tumba ? ` ${esc(t.mote)} tumbó a ${t.tumba}.` : ""}${E.antes !== undefined && E.fin !== "gana" ? (E.k > E.antes ? E.antes >= 0 ? " Es tu mejor viaje." : "" : E.k < E.antes && E.antes <= RUTA_FIN ? ` Te has quedado a ${num(E.antes - E.k, "combate", "combates")} de tu mejor viaje.` : "") : ""}`; };

// ---------- los combates ----------
async function lucha() {
  if (P.cargando) return; SON.abrir(); nombreSiFalta(); const vez = cargando(true, ""), avisa = (t) => { const a = $("ruta-aviso"); if (a) a.textContent = t; }, k = kx(), b0 = caja().querySelector("[data-lucha]"); if (b0) b0.disabled = true; avisa(`Buscando a ${paradasRuta()[k].n}…`);
  try {
    await motorConTope(); if (P.vez !== vez) return; ponLider(k); const van = E.sel.map((u) => E.box.find((b) => b.u === u)), sigue = E.comb && E.comb.hechos.length, eq = sigue || E.comb ? E.comb.eq : van.map((b) => pokeRuta(b, nivelRuta(k)));
    const R = E.comb ? rehacerCombate({ ...E.comb, modo: "ruta" }) : crearCombate(eq, "ruta"); R.brillan = new Set(E.box.filter((b) => b.s).map((b) => b.e)); R.ruta = true; R.dura = !!RDUR; R.hg = RG !== "sinnoh";
    if (!E.comb) { E.comb = { eq, van: van.map((b) => b.u), semilla: R.semilla, reglas: R.reglas, hechos: [], huella: huella(R) }; graba(); contar(`ruta-lucha-${cl(RG)}-${k + 1}`); }
    Object.assign(P, { modo: "ruta", reto: null, sorteo: null, eq, equipo: eq.map((p) => ({ n: p.mote, especie: p.especie, t: [], ataques: p.ataques.map((a) => NOMBRES_ES.ataques[a] || "") })), R, guardado: null, ver: {}, visto: {}, ocupado: true, clima: null, campo: null, roto: false }); ponerClima();
    if (sigue) { P.callado = true; for (const l of novedades(R)) { alDia(l, frase(l)); mirarHabilidad(l); if (l[0] === "move") apuntarVisto(l[1], l[2]); } P.callado = false; }
    const C = CONTRAS.ruta; await Promise.all([traerSprites(R), Promise.race([Promise.all([C.vs, C.pie, C.sala, C.sueloElla, C.sueloYo].filter(Boolean).map((u) => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); })), new Promise((ok) => setTimeout(ok, 2500))])]); if (P.R !== R) return; avisa("");
    if (!sigue) { abrirRapido(); return; }
    abrirPantalla(2); ponerClima(); $("r-texto").textContent = "Vuelves justo donde lo dejaste."; ponerBolas(); pintarBotones(); bloquear();
    for (const [i, s] of R.b.sides.entries()) { const p = s.active[0], L = "p" + (i + 1); if (!await ponerPoke(L, p.species.num, { nombre: p.name, nivel: p.level, sexo: p.gender, ps: p.hp, max: p.maxhp, estado: p.fainted ? "" : p.status, tipos: p.getTypes() })) return; if (p.fainted) { document.getElementById(i ? "r-ella" : "r-yo").classList.add("vacia"); } }
    await espera(900); if (P.R === R) pedirJugada();
  } catch (e) {
    console.error(e); P.callado = false; if (P.vez !== vez) return; const mal = /guardado/.test(e.message); if (mal && E) { E.comb = null; graba(); } if (!$("r-juego").hidden) cerrarRapido(); else P.R = null; pinta(); $("ruta-aviso") && ($("ruta-aviso").textContent = mal ? "Ese combate ya no se puede recuperar. Empiézalo otra vez." : "No se ha podido cargar. Mira tu conexión y prueba otra vez: tu viaje está guardado.");
  } finally { cargando(false); const b = caja().querySelector("[data-lucha]"); if (b) b.disabled = false; }
}
// El mismo viaje en dos pestañas: manda la última donde se ha jugado, y esta se pone al día
function otra(R) {
  const g = lee(); if (!E || g && g.s === E.s && g.k === E.k && g.comb && String(g.comb.semilla) === String(R.semilla) && g.comb.hechos.length === R.hechos.length - (R.sobra || 0)) return false;
  E = g; elegidos = []; yendo = false; cerrarRapido(); if (on) pinta(); const a = $("ruta-aviso"); if (a) a.textContent = "Este viaje lo has seguido en otra pestaña. Aquí tienes cómo está ahora."; return true;
}
addEventListener("storage", (e) => { if (on && !yendo && $("r-juego").hidden && e.key === LLAVE + cl(RG)) { E = lee(); elegidos = []; pinta(); } });
function guarda(R) { if (!E || !E.comb) return; Object.assign(E.comb, { hechos: R.hechos.slice(), huella: huella(R) }); graba(); }
function suelta() { if (E) { E.comb = null; graba(); } }
// El resultado se apunta en cuanto se sabe: cerrar la página no salva a nadie
function final(R) {
  if (!E || !E.comb) return; const kk = kx(), apa = !!E.x, gano = R.b.winner === "Tú", r = resumenCombate(R), van = E.comb.van.map((u) => E.box.find((b) => b.u === u)), nuevos = []; for (const b of van) { const p = R.b.sides[0].pokemon.find((q) => q.name === b.mote), c = r.mios.find((o) => o.n === b.mote); if (c) b.tumba += c.ko; if (p && p.fainted) { b.ko = kk + 1; const x = r.caen.find((q) => q[0] === b.mote); b.por = x && x[1] || ""; if (b.o) { E.bolsa.push(b.o); b.o = 0; } nuevos.push(b); } }
  E.turnos += r.turnos; E.comb = null; sumaPartida(); const id = [...crypto.getRandomValues(new Uint8Array(8))].map((x) => x.toString(16).padStart(2, "0")).join(""), venga = gano && !apa && E.venga && E.venga.k === E.k ? E.venga : null;
  COMUN.apunta({ id, ...(RDUR ? { o: 1 } : {}), ...(apa ? { e: 1 } : {}), d: E.d || "2000-01-01", v: E.s, r: RG, k: E.k, g: gano ? 1 : 0, t: Math.max(1, Math.min(999, r.turnos)), x: nuevos.sort((a, b) => b.tumba - a.tumba).map((b) => [b.e, b.mote, b.por || ""]), q: venga ? venga[0] : 0 });
  ult = { id, venga, gano, k: kk, nuevos, quedan: vivos().length }; if (gano && apa) { E.x = 0; E.fase = "listo"; E.bolsa.push(paradasRuta()[kk].o); } else if (gano) { E.k++; E.fase = "paso"; if (E.k > RUTA_FIN) E.fin = "gana"; else E.mt = 1; } asegura(); if (!vivos().length && !E.fin) E.fin = "cae"; if (E.fin) cierraViaje(); graba();
  ult.pb = gano ? ganaPB("ruta", PB_RUTA(ult.k) * (RDUR ? 2 : 1)) : 0; const ini = E.box[0], caidos = E.box.filter((b) => b.ko).length, conUno = (n) => E.fin === "gana" && vivos().some((b) => b.e === n); ult.logros = logrosAparte([gano && "ruta1", E.k >= 4 && "ruta4", conUno(399) && "bidoofgana", conUno(317) && "moco", conUno(370) && "quiereme", mejor("hoenn", 0).gana >= 5 && "rutahoenn5", E.k >= 8 && "ruta8", gano && !apa && E.k === 8 && caidos <= 3 && "pocos", gano && !apa && E.k === 8 && !caidos && "nadie", RDUR && gano && "duro1", RDUR && E.k >= 8 && "duro8", venga && "vengo", nuevos.includes(ini) && "adios", !gano && E.k === 0 && E.fin && "disgusto", caidos >= 15 && "entierro", gano && E.box.length >= 6 && vivos().length === 1 && "ultimo", ...RUTAS_ORDEN.flatMap((r) => [mejor(r, 0).m > RUTA_FIN && "ruta" + r, mejor(r, 1).m > RUTA_FIN && "duro" + r])].filter(Boolean));
}
function cierraViaje() { const m = mejor(), n = E.fin === "gana" ? RUTA_FIN + 1 : E.k; contar(`ruta-fin-${cl(RG)}-${n}`); E.antes = m.m; ALMACEN.setItem(MEJOR + cl(RG), JSON.stringify({ ...m, m: Math.max(m.m, n), gana: (m.gana || 0) + (n > RUTA_FIN ? 1 : 0) })); }
function cartel(gano) {
  const d = $("r-hoja-dentro"), p = paradasRuta()[ult.k], f = E.fin, sig = f === "gana" && siguiente(), da = gano && !f ? mtRuta(ult.k) : null; d.className = "ru-final" + (gano ? "" : " mal"); const quien = ult.nuevos.length > 1 ? `<p class="ru-caen">Se quedan aquí ${ult.nuevos.map((b) => `<b>${esc(b.mote)}</b>${b.por ? ` (${esc(b.por)})` : ""}`).join(", ").replace(/, (?=[^,]*$)/, " y ")}.</p>` : ult.nuevos.map((b) => `<p><b>${esc(b.mote)}</b> se queda aquí${b.por ? `. Se lo ha llevado ${esc(b.por)}` : ""}.</p>`).join("");
  d.innerHTML = f ? `<h2>${titulo()}</h2><p>${resumen()}</p>${lineaPB(ult.pb)}<div class="ru-carta"><img id="ruta-carta" alt="La tarjeta de tu viaje"></div><button type="button" class="boton oro" data-comparte>Compartir mi viaje</button>${seAbre()}<button type="button" class="boton" data-vuelve="${sig || ""}">${sig ? `Ahora, ${RUTAS[sig].n}` : `Salir otra vez de ${RUTAS[RG].casa}`}</button>${moteAuto() ? `<button type="button" class="enlace" data-nombre>Sales como ${esc(nombreGuardado())}. Ponte tu nombre</button>` : ""}<button type="button" class="enlace" data-mapa>Volver al mapa</button>${medallas(ult.logros)}${diario()}`
    : `${gano && esAparte(ult.k) ? `<div class="ru-medalla liga" style="background-image:url(${dibRuta("sala", ult.k)})"><img src="${dibRuta("lider", ult.k)}" alt=""></div><h2>${p.n}, fuera</h2><p>De premio, <b>${cosa(p.o)}</b>. ${queHace(p.o)} Dáselo a alguien en «Ataques y objetos».</p>` : gano && ult.k > 7 ? `<div class="ru-medalla liga" style="background-image:url(${dibRuta("sala", ult.k)})"><img src="${dibRuta("lider", ult.k)}" alt=""></div><h2>${p.n}, fuera</h2><p>${ult.k === 11 ? `Solo queda <b>${jefe()}</b>, al nivel 100.` : `${11 - ult.k === 1 ? "Queda uno" : `Quedan ${11 - ult.k}`} del Alto Mando, y luego ${jefe()}.`}</p>` : gano ? `<div class="ru-medalla" style="background-image:url(${dibRuta("sala", ult.k)})"><img src="${dibRuta("medalla", ult.k)}" alt=""></div><h2>Medalla ${p.med}</h2><div class="ru-vitrina gana" aria-label="${ult.k + 1} de 8 medallas">${paradasRuta().slice(0, 8).map((q, i) => `<img src="${dibRuta("medalla", i)}" alt="" class="${i > ult.k ? "no" : i === ult.k ? "nueva" : ""}" width="30" height="30">`).join("")}</div>` : `<h2>${p.n} ${varios(p, "sigue", "siguen")} en pie</h2>`}
    <div class="ru-fila${E.box.filter((b) => !b.ko || ult.nuevos.includes(b)).length > 6 ? " muchos" : ""}">${E.box.filter((b) => !b.ko || ult.nuevos.includes(b)).map((b) => `<span class="${b.ko ? "ko" : ""}">${foto(b.e, "", b.s)}<b>${esc(b.mote)}</b></span>`).join("")}</div>${quien || (gano ? "<p>No ha caído nadie. Así da gusto.</p>" : "")}${ult.venga ? `<p id="ru-vengo" class="ru-vengado"${ult.vengado ? "" : " hidden"}>${foto(ult.venga[1])}<span>Has vengado a <b>${esc(ult.venga[2])}</b>, de <b>${esc(ult.venga[3])}</b>.</span></p>` : ""}${da ? `<p>${p.n} te ${varios(p, "da", "dan")} la MT de <b>${NOMBRES_ES.ataques[da[1]]}</b>${vivos().some((b) => puedeMt(b, da[1])) ? "" : ", pero ninguno de los tuyos puede aprenderla"}.</p>` : ""}${gano ? "" : `<p>${ult.quedan === 1 ? "Te queda uno. El último." : `Te quedan ${ult.quedan}.`}</p>`}${lineaPB(ult.pb)}${medallas(ult.logros)}
    <div class="ru-pie"><button type="button" class="boton oro" data-vuelve>${gano ? (esAparte(ult.k) ? `Ahora, ${paradasRuta()[E.k].n}` : E.k > 8 ? `Siguiente: ${paradasRuta()[E.k].n}` : `Seguir hacia ${A(E.k)}`) : `Otra vez contra ${p.n}`}</button></div>`;
  d.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if ("comparte" in b.dataset) return comparte(); if ("nombre" in b.dataset) return pedirNombre(() => { if (!moteAuto()) b.remove(); ponCarta(); }, true); vuelve("mapa" in b.dataset, b.dataset.vuelve, b.dataset.dura); }; if (f) ponCarta();
  P.hoja = 0; $("r-hoja").hidden = false; detras(true); d.scrollTop = 0; d.querySelector(".boton").focus({ preventScroll: true }); d.style.pointerEvents = "none"; setTimeout(() => (d.style.pointerEvents = ""), 450);
}
function vuelve(soloMapa, otra, dura) { $("r-hoja-dentro").onclick = null; const f = E.fin; cerrarRapido(); setTimeout(() => { if (soloMapa) { E = null; graba(); fuera(); return; } if (f) { nuevo(otra); if (dura) modoRuta(true); return; } if (E.fase === "paso") trasLider(); else { E.fase = "listo"; graba(); MUNDI.ruta.pon({ k: E.k, x: E.x, reg: RG }); pinta(); } }, 80); }
// Otro viaje: en la misma región o en la siguiente
function nuevo(reg) { E = null; graba(); if (RUTAS[reg]) cambia(reg, RDUR); MUNDI.ruta.pon({ k: E ? E.k : 0, x: E && E.x, reg: RG }); pinta(); MUNDI.ruta.mira(E ? E.k : -1); }
function trasLider() { APRENDEN.clear(); if (!SIM) return pinta(); const m = E.mt && mtRuta(E.k - 1); if (m && vivos().some((b) => puedeMt(b, m[1]))) { E.fase = "mt"; graba(); MUNDI.ruta.pon({ k: E.k, x: E.x, reg: RG }); pinta(); } else viaje(); }
function sal() {
  if (P.R && P.R.b.ended) return vuelve(); dialogoRapido("¿Lo dejas aquí?", "Tu viaje se guarda tal cual: vuelves a este mismo turno cuando quieras.", [["Seguir jugando", "oro", () => {}], ["Guardar y salir", "guarda", () => { cerrarRapido(); if (on) pinta(); boton(); }]]); P.alCerrar = cerrarHoja;
}
// ---------- la tarjeta y el reto ----------
let carta = null; const datosCarta = () => ({ k: E.k, x: E.x && E.fin !== "gana" ? kx() : 0, gana: E.fin === "gana", box: E.box, nombre: nombreGuardado(), turnos: E.turnos, s: E.s, reg: RG, dura: RDUR });
function ponCarta() { const i = $("ruta-carta"); carta = cartaRuta(datosCarta()).catch((e) => { console.error(e); return null; }); carta.then((b) => { if (b && i && i.isConnected) i.src = URL.createObjectURL(b); }); }
async function comparte() {
  contar("ruta-comparte"); if (!carta) ponCarta(); const b = await Promise.race([carta, new Promise((ok) => setTimeout(ok, 3000, null))]), n = E.fin === "gana" ? RUTA_FIN + 1 : E.k, r = E.reto, u = `${WEB}?ruta=${E.s}&m=${n}${moteAuto() ? "" : `&de=${encodeURIComponent(nombreGuardado())}`}`;
  const t = `${r ? `${r.de}, ${n > r.m ? "te he pasado. " : n < r.m ? "me has ganado. " : "empate. "}` : ""}${n > RUTA_FIN ? `Me he pasado ${RDUR ? "la Ruta Renclot" : "La Ruta"} de ${RUTAS[RG].n} y le he ganado a ${jefe()}.` : n > 7 ? `He caído contra ${paradasRuta()[n].n}, en la Liga de ${RUTAS[RG].n}. Se me han ido ${caidos().length}.` : n ? `He llegado hasta ${A(E.k)} con ${num(n, "medalla", "medallas")}. Se me han ido ${caidos().length}.` : `No he pasado de ${paradasRuta()[0].n}. No me juzgues.`} Te salen los mismos Pokémon, a ver tú: `; if (b) mandaImagen(b, t, u, "ruta-enviada"); else compartir(t, u, null, "ruta-enviada");
}
// Los cuatro ataques de uno, a tu gusto (01/01, Pau)
function eligeAtaques(u) {
  const b = E.box.find((x) => x.u === u), nv = nivelRuta(E.k), l = puedeSaber(b, E.k); let q = ataquesDe(b, nv).filter((n) => l.some((x) => x.n === n)), suyos = !b.mv, d = $("ru-ataques"); if (!d) { d = document.createElement("dialog"); d.id = "ru-ataques"; d.className = "r-pide"; document.body.append(d); }
  const fila = ({ n, m, mt }) => `<button type="button" data-a="${n}"><i></i><span><b>${NOMBRES_ES.ataques[n]}</b><small>${m.category === "Status" ? "No hace daño" : `${m.basePower > 1 ? `Potencia ${m.basePower}` : "Potencia variable"}, ${m.category === "Physical" ? "físico" : "especial"}`}${m.accuracy === true ? "" : `. Acierta\u00a0${m.accuracy}\u00a0%`}${mt ? ". MT" : ""}</small></span>${chipTipo(m.type)}</button>`;
  d.innerHTML = `<form method="dialog"><h2>Ataques de ${esc(b.mote)}</h2><p class="ru-van" role="status"></p><div class="ru-sabe-l" role="group" aria-label="Lo que puede saber">${l.map(fila).join("")}</div><div class="ru-haz"><button type="button" data-mejor>Elígelos por mí</button><button type="button" data-no>Cancelar</button></div><button class="boton oro">Guardar</button></form>`;
  const pon = (t) => { for (const x of d.querySelectorAll("[data-a]")) { const i = q.indexOf(+x.dataset.a); x.setAttribute("aria-pressed", i >= 0); x.querySelector("i").textContent = i < 0 ? "" : i + 1; } d.querySelector(".ru-van").textContent = t || (q.length ? `Lleva ${q.length} de 4. Toca para quitar o poner.` : "Ponle al menos uno."); d.querySelector(".oro").disabled = !q.length; }; pon();
  d.onclick = (e) => { const x = e.target.closest("button"); if (!x) return; if ("no" in x.dataset) return d.close(); if ("mejor" in x.dataset) { q = ataquesRuta(b.l, nv, b.mt || [], b.g); suyos = true; return pon(); } if (!x.dataset.a) return; const n = +x.dataset.a; if (q.includes(n)) q = q.filter((y) => y !== n); else if (q.length < 4) q.push(n); else return pon("Ya lleva cuatro. Quita uno antes."); suyos = false; pon(); };
  d.querySelector("form").onsubmit = (e) => { if (!q.length) return e.preventDefault(); if (suyos) delete b.mv; else b.mv = q.slice(); delete b.mva; E.comb = null; graba(); contar("ruta-cambia-ataques"); pinta(); }; d.showModal(); d.querySelector(".ru-sabe-l").scrollTop = 0;
}
function rebautiza(u) {
  const b = E.box.find((x) => x.u === u); let d = $("ru-mote"); if (!d) { d = document.createElement("dialog"); d.id = "ru-mote"; d.className = "r-pide"; document.body.append(d); }
  d.innerHTML = `<form method="dialog"><h2>¿Cómo se llama?</h2><input class="campo" maxlength="10" value="${esc(b.mote)}" aria-label="Mote"><p class="aviso-carga" role="status"></p><button class="boton oro">Guardar</button><button type="button" class="enlace" data-no>Cancelar</button></form>`; d.querySelector("[data-no]").onclick = () => d.close(); d.showModal(); const i = d.querySelector("input"); i.select();
  d.querySelector("form").onsubmit = (e) => { const t = i.value.replace(/[^\p{L}\p{N} .\-]/gu, "").replace(/\s+/g, " ").trim(); if (!t || equipoLider(kx()).some((p) => nombreDe(p.especie) === t) || E.box.some((x) => x !== b && x.mote.toLowerCase() === t.toLowerCase())) { e.preventDefault(); d.querySelector("p").textContent = t ? "Ese ya lo lleva otro. Pon uno distinto." : "Ponle algo."; return; } b.mote = t; E.comb = null; graba(); pinta(); };
}
document.addEventListener("click", (e) => {
  if (e.target.closest("#ir-ruta")) return abre([ALMACEN.getItem(CUAL), ...RUTAS_ORDEN].find((x) => RUTAS[x] && [0, 1].some((d) => { const q = lee(x, d); return q && !q.fin; }))); if (!on || !caja().contains(e.target)) return; const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset, peleando = E && E.comb && E.comb.hechos.length;
  if (d.reg) { if (d.reg === RG) return; cambia(d.reg, RDUR || undefined); MUNDI.ruta.pon({ k: E ? E.k : 0, x: E && E.x, reg: RG }); if (E && E.fase === "paso" && !E.fin) trasLider(); else pinta(); return MUNDI.ruta.mira(E ? E.k : -1); } if ("reintenta" in d) return pinta(); if (d.ini) return empieza(+d.ini); if ("dura" in d) { if (E && E.fin) { E = null; graba(); } return modoRuta(d.dura === "1"); }
  if (d.ensena) { const x = E.box.find((q) => q.u === +d.ensena); if (x) { const m = mtRuta(E.k - 1)[1]; if (APRENDEN.delete(x.u)) { x.mt = x.mt.filter((y) => y !== m); if (x.mva) x.mv = x.mva; delete x.mva; } else { delete x.mva; if (x.mv) { const q = conMT(x, nivelRuta(E.k), m); x.mva = x.mv; x.mv = q; } (x.mt = x.mt || []).push(m); APRENDEN.add(x.u); SON.toca("sube"); } graba(); return pinta(); } APRENDEN.clear(); return viaje(); } if ("ya" in d) { MUNDI.ruta.salta(); llega(); return; }
  if (d.mio) { mio = mio === +d.mio ? 0 : +d.mio; if (mio) SON.grito(vivos().find((b) => b.u === mio).e); const y = $("hoja").scrollTop; pinta(); $("hoja").scrollTop = y; return; }
  if (d.coge) { const u = +d.coge; mio = 0; if (coge() > 2) { elegidos = [...elegidos.filter((x) => x !== u), u]; SON.grito(E.cruce.find((c) => c.b.u === u).b.e); } else if (elegidos.includes(u)) elegidos = elegidos.filter((x) => x !== u); else { elegidos.push(u); if (elegidos.length > coge()) elegidos.shift(); SON.grito(E.cruce.find((c) => c.b.u === u).b.e); } return pinta(); }
  if ("llevo" in d) { for (const u of elegidos) E.box.push(E.cruce.find((c) => c.b.u === u).b); E.fase = "listo"; E.cruce = E.evo = null; modoEq = "elige"; asegura(); graba(); return pinta(); }
  if (d.evo) {      // deshacer la evolución de este paso, o volver a ella
    const x = E.box.find((q) => q.u === +d.evo), p = E.evo.filter((q) => q[3] === x.u); if (x.no) { x.no = 0; creceRuta(x, nivelRuta(E.k)); SON.toca("sube"); } else { x.no = 1; x.e = p[0][1]; x.l.splice(x.l.length - p.length, p.length); if (x.mv) { const s = puedeSaber(x, E.k).map((y) => y.n); x.mv = x.mv.filter((n) => s.includes(n)); if (!x.mv.length) delete x.mv; } } SON.grito(x.e); E.comb = null; graba(); return pinta();
  }
  if (d.crece) { const x = E.box.find((q) => q.u === +d.crece); if (peleando) return; x.no = x.no ? 0 : 1; if (!x.no && creceRuta(x, nivelRuta(E.k)).length) { SON.toca("sube"); SON.grito(x.e); } E.comb = null; graba(); return pinta(); }
  if (d.ficha) { if (peleando) return; ficha = ficha === +d.ficha ? 0 : +d.ficha; if (ficha) SON.grito(E.box.find((x) => x.u === ficha).e); pinta(); const p = caja().querySelector(".ru-prepara"); if (p) p.scrollIntoView({ block: "nearest", behavior: quietoRuta ? "auto" : "smooth" }); return; }
  if (d.modoeq) { modoEq = d.modoeq; cambio = ficha = 0; return pinta(); }
  if (d.elige) {      // fuera, dentro o, si ya van seis, primero el que entra y luego el que sale
    const u = toque = +d.elige, i = E.sel.indexOf(u); if (cambio) { if (i >= 0) { E.sel[i] = toque = cambio; SON.grito(E.box.find((x) => x.u === cambio).e); } cambio = i < 0 && u !== cambio ? u : 0; }
    else if (i >= 0) E.sel.splice(i, 1); else if (E.sel.length < 6) { E.sel.push(u); SON.grito(E.box.find((x) => x.u === u).e); } else cambio = u; E.comb = null; graba(); return pinta();
  }
  if ("auto" in d) { E.sel = mejoresRuta(vivos(), kx()).map((b) => b.u); cambio = 0; E.comb = null; graba(); toque = 0; SON.grito(E.box.find((x) => x.u === E.sel[0]).e); return pinta(); }
  if ("vacia" in d) { E.sel = []; cambio = 0; E.comb = null; graba(); return pinta(); }
  if (d.venga) { const x = [E.venga, ...(COMUN.lider(RG, E.k) || { u: [] }).u].find((q) => q && q[0] === +d.venga); if (x) { E.venga = Object.assign([...x], { k: E.k }); SON.grito(x[1]); graba(); comun(); } return; }
  if ("todos" in d) { tablaHoy.todo = true; return comun(); }
  if (d.ataques) return peleando ? undefined : eligeAtaques(+d.ataques); if (d.mote) return peleando ? undefined : rebautiza(+d.mote); if ("lucha" in d) return lucha(); if ("comparte" in d) return comparte(); if ("otro" in d) return nuevo(d.otro);
  if (d.tabla) { tablaHoy.dura = d.tabla === "1"; tablaHoy.todo = false; return comun(); }
  if ("deja" in d) { if (!b.classList.contains("on")) { b.classList.add("on"); b.t = Date.now(); b.textContent = "¿Seguro? Se pierde este viaje"; setTimeout(() => { if (b.isConnected) pinta(); }, 3000); return; } if (Date.now() - b.t < 700) return; E.fin = "cae"; cierraViaje(); nuevo(); }
});
document.addEventListener("change", (e) => {
  const q = e.target.closest("[data-objeto]"); if (!q || !on || !E || E.comb && E.comb.hechos.length) return; const b = E.box.find((x) => x.u === ficha), v = q.value; if (!b || !v) return; const mio = b.o || 0;
  if (v === "nada") { E.bolsa.push(mio); b.o = 0; } else if (v[0] === "b") { const i = +v.slice(1); b.o = E.bolsa[i]; E.bolsa.splice(i, 1, ...(mio ? [mio] : [])); } else { const x = E.box.find((y) => y.u === +v); b.o = x.o; x.o = mio; } E.comb = null; graba(); pinta();
});
document.addEventListener("DOMContentLoaded", () => { boton(); if (RUTAS_ORDEN.some((r) => ALMACEN.getItem(MEJOR + r))) { COMUN.envia(); COMUN.mira(); } if (new URLSearchParams(location.search).has("ruta")) setTimeout(abre, 700); });
return { abre, vuelta: () => setTimeout(() => { if (on && $("r-juego").hidden) { E = lee(); elegidos = []; yendo = false; pinta(); } }, 80), fuera, otra, guarda, suelta, final, cartel, sal, boton, campeon: () => !!(E && E.fin === "gana"), donde: () => A(ult && !E.comb ? ult.k : kx()).replace(/^(la|el) ./, (x) => x.slice(-1).toUpperCase()), get on() { return on; } };
})();
