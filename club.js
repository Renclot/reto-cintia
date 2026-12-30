// Reto Cintia · Tu entrenador (16/12): Puntos de Batalla, racha de 7 días, tienda y logros. Solo estética: ni ventajas ni dinero.
// No hay nada guardado aparte: los puntos salen del registro de partidas, así que el ranking puede comprobar lo que lleva cada uno.
// Lo que no sale de ahí se apunta en el mismo registro con modo «club»: rapido-compra-s14, rapido-lleva-s14.bazul.psuper.t3 y rapido-logro-barrida.
"use strict";
const ALTO = [66,66,55,65,56,54,66,72,48,76,69,77,71,73,68,74,72,69,66,73,51,52,49,73,75,73,67,73,44,78,73,75,71,76,75,70,72,52,74,75,70,67,62,69,55,41,73,62,53,76,77,75,74,72,70,67,73,71,77,53,56,54,75,64,79,51,64,76,79,80,76,76,78,73,74,79,73,75,60,57,76,71,71,70,68,68,80,78,78,68,80,80,77,74,63,66,65,80,67,80,71,80,80,66,65,65,65,71,74,70,67,74,74];      // lo que mide cada entrenador en la hoja (graficos/sacar_club.py)

// ---------- cuánto se gana ----------
const PREMIO_RACHA = [5, 6, 8, 10, 12, 15, 25];        // por acabar un combate cada día; al séptimo se vuelve a empezar
const PB_REPE = 2;                                     // en Aleatorio, cada victoria después de la primera del día (las 10 primeras)
const PB_MODO = { tope: [3, 50], normal: [2, 20], aleatorio: [1, 10], lloron: [0, 2] };      // cada día y modo: [por cada tumbado en tu mejor intento, por ganar]

// ---------- catálogo ----------
// [id, nombre, precio] o [id, nombre, { si: condición, como: "cómo se consigue" }]
const aVeces = (precio, t) => t.split("|").map((x) => { const k = x.indexOf(" "); return [x.slice(0, k), x.slice(k + 1), precio]; });
const CATALOGO = {
  s: [["0", "León", 0], ["1", "Maya", 0],
    ...aVeces(15, "2 Joven|3 Chica|4 Campista|5 Dominguera|6 Cazabichos|60 Escolar|61 Escolar"),
    ...aVeces(25, "11 Pescador|19 Corredor|12 Ciclista|13 Ciclista|20 Pokéfan|21 Pokéfan|59 Obrero|26 Camarera|81 Camarero"),
    ...aVeces(40, "9 Montañero|14 Karateka|10 Luchadora|15 Artista|16 Criapokémon|17 Criapokémon|18 Vaquera|71 Ranchero|46 Marinero|48 Ruinamaníaco|37 Pokécolector"),
    ...aVeces(70, "28 Chico ninja|52 Guitarrista|58 Payaso|57 Calvo|51 Jugón|38 Policía|41 Científico|55 Esquiador|56 Esquiadora|49 Médium|50 Médium|80 Dama Parasol|7 Srta. Aroma|30 Ornitóloga|22 Pokéchica"),
    ...aVeces(120, "24 Entrenador guay|25 Entrenadora guay|53 Guay de la nieve|54 Guay de la nieve|39 Ranger|40 Ranger|32 Niño bien|33 Damisela|34 Duque|35 Marquesa|29 Domadragón|27 Veterano|85 Famosa|73 Recluta Galaxia|89 Recluta Galaxia"),
    ...aVeces(180, "90 Malta|91 Quinoa|92 Sémola|93 Bulgur|94 Maiza"),
    ...aVeces(220, "62 Roco|74 Gardenia|76 Brega|75 Mananti|77 Fantina|64 Acerón|78 Inverna|79 Lectro"),
    ...aVeces(300, "72 Venus|87 Ceres|88 Saturno|65 Alecrán|66 Gaia|67 Fausto|68 Delos|99 Argenta|100 Espinal|101 Delila"),
    ...aVeces(450, "86 Helio|97 Jericor|102 Pareja de gala"),
    ["103", "León de Diamante", { si: (c) => c.mejorRacha >= 3, como: "Juega 3 días seguidos" }],
    ["104", "Maya de Perla", { si: (c) => c.mejorRacha >= 3, como: "Juega 3 días seguidos" }],
    ["82", "Los de la tele", { si: (c) => metaHecha(82) && c.dias >= 1, como: "50.000 palizas entre todos" }],
    ...[[105, "Eco"], [106, "Lira"], [107, "Lucho"], [108, "Liza"], [109, "Nancho"], [110, "Rizzo"], [84, "Reportera"], [83, "Cámara"], [23, "Novios"], [8, "Gemelas"], [70, "Rancheros"]].map(([s, n]) => [String(s), n, { si: (c) => c.metas.has(s), como: "Premio de la meta del día" }]),
    ["95", "León de viaje", { si: (c) => c.semanas >= 1, como: "Completa una racha de 7 días" }],
    ["96", "Maya de viaje", { si: (c) => c.semanas >= 1, como: "Completa una racha de 7 días" }],
    ["31", "Dúo ranger", { si: (c) => c.logros.has("cuenta"), como: "Crea tu cuenta" }],
    ["63", "El rival", { si: (c) => c.logros.size >= 20, como: "Consigue 20 logros" }],
    ["69", "Cintia", { si: (c) => c.ganados.tope >= 1, como: "Gánale en modo Renclot" }],
    ["111", "Iris", { si: (c) => c.premios.has("111"), como: "Premio al 1.º de la semana del 18 al 27 de diciembre" }],
    ["112", "Lance", { si: (c) => c.premios.has("112"), como: "Acaba 1.º la semana en Renclot, Aleatorio o Rivales" }]],      // 19/12 (Pau): premio al campeón semanal
  b: [["azul", "Azul", 0], ["verde", "Verde", 20], ["roja", "Roja", 20], ["amarilla", "Amarilla", 20], ["rosa", "Rosa", 20], ["morada", "Morada", 20], ["turquesa", "Turquesa", 20], ["marron", "Marrón", 20],
    ["pradera", "Pradera", 45], ["mar", "Mar abierto", 45], ["bosque", "Bosque", 45], ["montana", "Montaña", 45], ["nieve", "Nieve", 45], ["cueva", "Cueva", 45],
    ["am1", "Zigzag verde", 100], ["am2", "Zigzag azul", 100], ["am3", "Zigzag dorado", 100], ["am4", "Zigzag rojo", 100],
    ["sala1", "Sala verde", 160], ["sala2", "Sala dorada", 160], ["sala3", "Sala roja", 160], ["sala4", "Sala morada", 160], ["distorsion", "Distorsión", 260],
    ["sala5", "La sala de Cintia", { si: (c) => c.mejorTope >= 5, como: "Túmbale cinco en modo Renclot" }],
    ["cintia", "La banda de Cintia", { si: (c) => c.ganados.tope >= 1, como: "Gánale en modo Renclot" }]],
  p: [["poke", "Poké Ball", 0], ["super", "Super Ball", 25], ["ultra", "Ultra Ball", 60], ["safari", "Safari Ball", 90], ["turno", "Turno Ball", 120], ["ocaso", "Ocaso Ball", 120], ["veloz", "Veloz Ball", 120],
    ["master", "Master Ball", { si: (c) => c.ganados.tope >= 3, como: "Gánale tres días en modo Renclot" }]],
  t: [["0", "Sin título", 0], ["1", "Carne de Garchomp", 10], ["2", "Vengo a perder", 10], ["3", "Mucha calma", 15], ["4", "Una y me voy", 15], ["5", "Hoy sí que sí", 20], ["6", "Qué barbaridad", 25], ["7", "Esto estaba ganado", 30],
    ["8", "Culpa del equipo", 30], ["9", "Con seis Magikarp", 40], ["10", "Cintia me tiene miedo", 60],
    ...[["20", "Nadie me juzga", "sinjuicio"], ["21", "Cabeza de Shuckle", "cabezon"], ["22", "A esto he venido", "cien"], ["23", "Vivo aquí", "quinientas"], ["24", "Casi", "cinco"], ["25", "A la primera", "primera"],
      ["26", "De milagro", "milagro"], ["27", "Ni un rasguño", "intocable"], ["28", "Toda la semana", "semana"], ["29", "Pesadilla de Cintia", "tresreyes"], ["30", "A estas horas", "noche"]]
      .map(([id, n, l]) => [id, n, { si: (c) => c.logros.has(l), como: () => `Logro «${(LOGRO.get(l) || {}).n}»` }]),
    ["31", "Campeón de la semana", { si: (c) => c.campeon >= 1, como: "Acaba 1.º la semana en Renclot, Aleatorio o Rivales" }], ["32", "En el podio", { si: (c) => c.podio >= 1, como: "Acaba una semana entre los 3 primeros de Renclot, Aleatorio o Rivales" }]],
  n: [["0", "Blanco", 0], ...[["oro", "Oro"], ["naranja", "Naranja"], ["rojo", "Rojo"], ["rosa", "Rosa"], ["morado", "Morado"], ["azul", "Azul"], ["turquesa", "Turquesa"], ["verde", "Verde"]].map(([id, n]) => [id, n, { si: (c) => c.logros.has("cuenta"), como: "Con tu cuenta" }])],
};
// Colores del nombre: solo con cuenta. Los mismos, más oscuros sobre papel, en estilo.css (.nc-…)
const COLORES = { oro: "#ffe05a", naranja: "#ffb066", rojo: "#ff8f80", rosa: "#ff9fd0", morado: "#cda8ff", azul: "#8fc4ff", turquesa: "#5fe0d8", verde: "#7be093" };
// Lo que cuesta cada título: 0 común, 1 raro, 2 épico, 3 legendario
const EPICO = [["Común", "#d9d2de"], ["Raro", "#7cc4ff"], ["Épico", "#d19bff"], ["Legendario", "#ffb020"]], RAROS = { 1: "7 8 9 20 28 30", 2: "10 21 22 24 26 27 32", 3: "23 25 29 31" };
const rareza = (t) => Number(Object.keys(RAROS).find((k) => RAROS[k].split(" ").includes(String(t))) || 0);
const COSA = new Map(Object.entries(CATALOGO).flatMap(([k, l]) => l.map(([id, n, p]) => [k + id, { k, id, n, p }])));

// ---------- logros ----------
// si(c): sale solo del registro. Sin «si»: se apunta al acabar el combate (logrosDelCombate). x: secreto hasta que cae.
const GRUPOS = [
  ["Tumbar a Cintia", [
    ["paliza", 440, "Empezamos bien", "Pierde tu primer combate", 15, (c) => c.derrotas >= 1],
    ["una", 442, "Uno menos", "Túmbale uno en modo Renclot", 5, (c) => c.mejorTope >= 1],
    ["tres", 350, "A medio camino", "Túmbale tres en modo Renclot", 10, (c) => c.mejorTope >= 3],
    ["cuatro", 448, "Se pone interesante", "Túmbale cuatro en modo Renclot", 20, (c) => c.mejorTope >= 4],
    ["cinco", 445, "Por un pelo", "Túmbale cinco en modo Renclot", 40, (c) => c.mejorTope >= 5],
    ["reina", 468, "La Campeona, al suelo", "Gánale en modo Renclot", 100, (c) => c.ganados.tope >= 1],
    ["primera", 291, "A la primera", "Gánale en modo Renclot en el primer intento del día", 120, (c) => c.aLaPrimera],
    ["tresreyes", 149, "Esto ya es costumbre", "Gánale tres días en modo Renclot", 150, (c) => c.ganados.tope >= 3],
    ["sietereyes", 384, "Dame la Liga ya", "Gánale siete días en modo Renclot", 300, (c) => c.ganados.tope >= 7]]],
  ["Los otros modos", [
    ["sinjuicio", 175, "Aquí no ha pasado nada", "Gana en modo Llorón", 5, (c) => c.ganados.lloron >= 1],
    ["normal", 407, "Esto ya es otra cosa", "Gana en modo Normal", 20, (c) => c.ganados.normal >= 1],
    ["azar", 132, "Con lo que salga", "Gana en modo Aleatorio", 15, (c) => c.ganados.aleatorio >= 1],
    ["cuatromodos", 133, "De todo un poco", "Acaba un combate en los cuatro modos", 10, (c) => c.modos.size >= 4],
    ["pleno", 493, "Pleno", "Gana en los cuatro modos", 100, (c) => Object.values(c.ganados).every((n) => n)],
    ["azar5", 137, "Suerte no es", "Gana cinco días en modo Aleatorio", 40, (c) => c.ganados.aleatorio >= 5],
    ["normal5", 376, "Con cabeza", "Gana cinco días en modo Normal", 60, (c) => c.ganados.normal >= 5],
    ["lloron7", 113, "Le has cogido el gusto", "Gana siete días en modo Llorón", 20, (c) => c.ganados.lloron >= 7]]],
  ["Cabezonería", [
    ["diez", 129, "Salpicadura", "Pierde 10 combates", 5, (c) => c.derrotas >= 10],
    ["cincuenta", 185, "Y sigues", "Pierde 50 combates", 20, (c) => c.derrotas >= 50],
    ["cien", 130, "Ya es personal", "Pierde 100 combates", 40, (c) => c.derrotas >= 100],
    ["quinientas", 143, "¿Tú no duermes?", "Pierde 500 combates", 150, (c) => c.derrotas >= 500],
    ["cabezon", 213, "Cabezonería", "Gana en modo Renclot después de 50 intentos en un día", 60, (c) => c.cabezon]]],
  ["Volver cada día", [
    ["tresdias", 79, "Sin prisa", "Juega tres días distintos", 10, (c) => c.dias >= 3],
    ["semana", 483, "Semana completa", "Completa una racha de 7 días", 40, (c) => c.semanas >= 1],
    ["quincena", 324, "Constancia", "Juega 14 días distintos", 50, (c) => c.dias >= 14],
    ["mes", 389, "Echando raíces", "Juega 30 días distintos", 120, (c) => c.dias >= 30],
    ["cuatrosemanas", 487, "Mes de locos", "Completa cuatro rachas de 7 días", 200, (c) => c.semanas >= 4]]],
  ["Cosas que pasan", [
    ["barrida", 373, "Barrida", "Túmbale tres con el mismo Pokémon", 15],
    ["solo", 248, "Para qué quiero seis", "Túmbale cinco con el mismo Pokémon", 70],
    ["milagro", 202, "De milagro", "Gana con uno solo en pie", 25],
    ["hilo", 292, "Con un hilo de vida", "Gana con uno solo en pie y a menos del 10 % de vida", 50],
    ["intocable", 242, "Ni un rasguño", "Gana sin perder a ninguno, fuera del modo Llorón", 80],
    ["rapida", 101, "Tengo prisa", "Gana en 12 turnos o menos, fuera del modo Llorón", 40],
    ["maraton", 324, "¿Pero esto cuándo acaba?", "Aguanta 40 turnos en un combate", 25],
    ["visto", 63, "Visto y no visto", "Pierde en 7 turnos o menos", 5],
    ["cero", 191, "Con buena intención", "Pierde sin tumbarle ninguno", 5],
    ["juntos", 101, "Nos vamos todos", "Que tu último Pokémon y el suyo caigan a la vez", 60],
    ["gible", 443, "Ya nos conocemos", "Que Garchomp te tumbe a cuatro", 10],
    ["flor", 406, "Alergia a las flores", "Que Roserade te tumbe a tres", 10],
    ["duelo", 57, "Duelo ganado", "Gánale a Cintia con el equipo de un amigo", 15]]],
  ["Presumir", [
    ["cuenta", 233, "Con papeles", "Crea tu cuenta", 10],
    ["estreno", 235, "De estreno", "Compra algo en la tienda", 5, (c) => c.compradas >= 1],
    ["blanco", 350, "De punta en blanco", "Lleva puestos entrenador, banda, Ball y título que no sean los de serie", 20, (c) => c.completo],
    ["armario", 441, "No cabe en el armario", "Ten 10 entrenadores", 40, (c) => c.cuantos("s") >= 10],
    ["armario25", 429, "¿Y esto dónde lo meto?", "Ten 25 entrenadores", 120, (c) => c.cuantos("s") >= 25],
    ["bandas10", 352, "Cada día de un color", "Ten 10 bandas", 50, (c) => c.cuantos("b") >= 10]]],
  ["Secretos", [
    ["noche", 164, "A estas horas", "Acaba un combate entre las 2 y las 6 de la mañana", 15, null, 1],
    ["mala", 359, "Día para no salir de casa", "Pierde 25 combates el mismo día", 15, (c) => c.malDia, 1],
    ["fosil", 142, "De museo", "Gana con un fósil en el equipo, fuera del modo Llorón", 25, null, 1]]],
];
const LOGROS = GRUPOS.flatMap(([g, l]) => l.map(([id, e, n, que, pb, si, x]) => ({ id, e, n, que, pb, si, x, g }))), LOGRO = new Map(LOGROS.map((l) => [l.id, l]));
const FOSILES = new Set([139, 141, 142, 346, 348, 409, 411]);
// Lo que solo se sabe con el combate delante
function logrosDelCombate(R, gano) {
  const r = resumenCombate(R), mios = R.b.sides[0].pokemon, vivos = mios.filter((p) => !p.fainted), serio = P.modo !== "lloron", ids = [], si = (id, v) => v && ids.push(id), h = new Date().getHours();
  const tumbo = (n) => { const o = r.verdugos.find((v) => v.n === n); return o ? o.ko : 0; };
  si("barrida", r.mejor && r.mejor.ko >= 3); si("solo", r.mejor && r.mejor.ko >= 5); si("maraton", r.turnos >= 40); si("noche", h >= 2 && h < 6);
  si("gible", tumbo("Garchomp") >= 4); si("flor", tumbo("Roserade") >= 3);
  if (gano) {
    si("milagro", vivos.length === 1); si("hilo", vivos.length === 1 && vivos[0].hp / vivos[0].maxhp < 0.1); si("intocable", serio && vivos.length === mios.length);
    si("rapida", serio && r.turnos <= 12); si("fosil", serio && mios.some((p) => FOSILES.has(p.baseSpecies.num))); si("duelo", conSuEquipo());
  } else { si("visto", r.turnos <= 7); si("cero", !r.tumbados); si("juntos", r.tumbados === 6); }
  return ids;
}

// ---------- las cuentas de cada uno ----------
// filas = sus filas del registro, en orden. mio = lo apuntado en este navegador, que va por delante del registro unos minutos.
const vacio = () => ({ i: 0, d: 0, v: 0, m: -1, iv: 0, w: 0 });
const enDia = (dias, f, m) => { if (!dias.has(f)) dias.set(f, {}); const d = dias.get(f); return d[m] || (d[m] = vacio()); };
function casillas(filas, suelto = () => {}) {          // el registro, día a día y modo a modo
  const dias = new Map();
  for (const f of filas) {
    const e = (f.evento || "").replace(/^rapido-/, ""), x = /^(?:derrota|mejor)-([0-6])$/.exec(e);
    if (f.modo === "club") { suelto(e); continue; }
    if (!PB_MODO[f.modo]) continue;
    const c = enDia(dias, f.fecha, f.modo);
    if (x) c.m = Math.max(c.m, +x[1]);
    if (e === "intento") c.i += f.n; else if (e.startsWith("derrota")) c.d += f.n; else if (e === "victoria") { c.w += f.n; if (!c.v) { c.v = 1; c.m = 6; c.iv = c.i; } } else if (e.startsWith("vivos-")) c.z = c.z || +e.slice(6);
  }
  return dias;
}
// 22/12 (Pau): un premio distinto cada semana, que no se compra ni se repite. Semana que empieza -> [skin, nombre]. Al preparar la siguiente, se añade aquí
// (y en «si» de su skin); mientras no haya otro, sigue el último.
const PREMIOS_SEMANA = [["2026-12-18", 111, "Iris"], ["2026-12-27", 112, "Lance"]];
const porEstrenar = (id) => PREMIOS_SEMANA.some(([d, s]) => String(s) === String(id) && (!hoy || hoy < d));      // 22/12 (Pau): el premio que viene no se ve en la tienda hasta que empieza su semana
const premioSemana = (s) => PREMIOS_SEMANA.filter(([d]) => d <= s.slice(0, 10)).pop() || PREMIOS_SEMANA[0];
const ganadas1 = (quien) => [...campeonesSemanas()].filter(([, top]) => top[0] && top[0][0] === quien).map(([s]) => s);      // semanas en que quedó 1.º
// La corona junto al nombre: el 1.º de la semana pasada en Renclot y en Aleatorio, hasta el domingo siguiente
let CORONAS = null, CORONAS_DE = null, CORONAS_HOY = "";
function conCorona(quien) {
  if (!VIVO || !VIVO.campeones || !hoy || semanaDe(hoy) === PRIMERA_SEMANA) return false; const de = VIVO;      // solo con la foto fija del servidor
  if (CORONAS_DE !== de || CORONAS_HOY !== hoy) { const s = semanaDe(masDias(semanaDe(hoy), -1)), c = campeonesSemanas(); CORONAS = new Set([s, s + "|tope", s + "|rival"].map((k) => c.get(k)).filter((t) => t && t[0]).map((t) => t[0][0])); CORONAS_DE = de; CORONAS_HOY = hoy; }
  return CORONAS.has(quien);
}
const coronaDe = (quien) => (conCorona(quien) ? '<img class="corona" src="img/club/corona.png" width="21" height="22" alt="Campeón de la semana pasada" title="Campeón de la semana pasada">' : "");
// 19/12 (Pau): campeones de cada semana de Aleatorio que ya ha acabado: semana -> los 3 primeros (quién). Se calcula una vez por ranking leído.
let CAMPEONES = null, CAMPEONES_DE = null;
function campeonesSemanas() {
  if (VIVO && VIVO.campeones) return new Map(Object.entries(VIVO.campeones));      // 22/12: foto fija del servidor, a las 19:15 del domingo
  if (CAMPEONES && CAMPEONES_DE === RANKING) return CAMPEONES;
  const sem = new Map();      // semana -> quién -> día -> trofeos
  for (const f of RANKING) {
    if (!f.rapido || f.modo !== "aleatorio" || !f.quien || f.fecha < PRIMERA_SEMANA || !partir(f.jugador)[0] || !salePorCuenta(f.jugador)) continue;      // solo cuentas
    const s = semanaDe(f.fecha), fin = finSemana(s); if (fin > hoy || (fin === hoy && Date.now() < Date.parse(fin + "T18:15:00Z"))) continue;      // solo semanas acabadas, y 15 min de margen tras las 19:00 (el ranking del servidor va con retraso)
    const p = PUNTOS_SRV.get(`${f.jugador}|${f.fecha}|aleatorio`); if (p === undefined) continue;
    if (!sem.has(s)) sem.set(s, new Map()); const q = sem.get(s); if (!q.has(f.quien)) q.set(f.quien, { d: new Map(), w: 0, mejor: -1, intentos: 0 }); const x = q.get(f.quien);
    x.d.set(f.fecha, Math.max(x.d.get(f.fecha) ?? -1e9, p)); if (f.evento === "victoria") { x.w += f.n; x.mejor = 6; } else if (f.evento === "intento") x.intentos += f.n; if (f.tumbados > x.mejor) x.mejor = f.tumbados;
  }
  // con empate, el mismo orden que el ranking: más victorias, mejor intento y menos intentos
  CAMPEONES = new Map([...sem].map(([s, q]) => [s, [...q].map(([quien, x]) => ({ quien, p: porSemanas(x.d).get(s) ?? 1000, w: x.w, mejor: x.mejor, intentos: Math.max(x.w, x.intentos) }))
    .sort((a, b) => b.p - a.p || b.w - a.w || b.mejor - a.mejor || a.intentos - b.intentos).slice(0, 3).map((x) => [x.quien, x.p])]));
  const acabada = (s) => { const fin = finSemana(s); return fin < hoy || (fin === hoy && Date.now() >= Date.parse(fin + "T18:15:00Z")); };
  for (let s = PRIMERA_SEMANA; acabada(s); s = finSemana(s)) { const top = semanaTope(s).todos.filter((r) => r.w).slice(0, 3); if (top.length) CAMPEONES.set(s + "|tope", top.map((r) => [r.quien, r.w])); }      // 22/12 (Pau): y los de Renclot
  CAMPEONES_DE = RANKING; return CAMPEONES;
}
function clubDe(filas, mio, quien) {
  const hechos = new Set(), compras = new Set(); let lleva = {};
  const puesto = (t) => Object.fromEntries(t.split(".").filter((x) => COSA.has(x)).map((x) => [x[0], x.slice(1)]));
  const suelto = (e) => { const x = /^(compra|lleva|logro)-(.+)$/.exec(e); if (!x) return; if (x[1] === "compra") compras.add(x[2]); else if (x[1] === "logro") hechos.add(x[2]); else lleva = puesto(x[2]); };
  const dias = casillas(filas, suelto);
  if (mio) {
    for (const [f, d] of Object.entries(mio.dias)) for (const [m, x] of Object.entries(d)) {
      const c = enDia(dias, f, m); if (x.v && !c.v) c.iv = x.iv;
      c.i = Math.max(c.i, x.i); c.d = Math.max(c.d, x.d); c.m = Math.max(c.m, x.m); c.v = c.v || x.v; c.z = c.z || x.z || 0; c.w = Math.max(c.w, x.w || 0);
    }
    mio.otros.forEach(suelto); if (mio.lleva) lleva = puesto(mio.lleva);
  }
  const c = { derrotas: 0, mejorTope: 0, ganados: { tope: 0, normal: 0, aleatorio: 0, lloron: 0 }, modos: new Set(), dias: 0, semanas: 0, compradas: 0, logros: new Set(), metas: new Set(), puntos: 0, gastado: 0 };
  const jugados = [];
  c.campeon = 0; c.podio = 0; c.premios = new Set(quien && typeof RANKING !== "undefined" ? ganadas1(quien).map((s) => String(premioSemana(s)[1])) : []);
  if (quien && typeof RANKING !== "undefined") for (const top of campeonesSemanas().values()) { const k = top.findIndex(([q]) => q === quien); if (k === 0) c.campeon++; if (k >= 0) c.podio++; }
  for (const [f, d] of dias) {
    let hoyD = 0, acabado = false;
    for (const [m, x] of Object.entries(d)) { if (!PB_MODO[m]) continue;
      if (x.d || x.v || x.m >= 0) { acabado = true; c.modos.add(m); }
      hoyD += x.d; if (x.v) c.ganados[m]++;
      c.puntos += PB_MODO[m][0] * Math.max(0, x.m) + PB_MODO[m][1] * x.v + (m === "aleatorio" ? PB_REPE * Math.min(10, Math.max(0, x.w - 1)) : 0);
    }
    c.derrotas += hoyD; if (hoyD >= 25) c.malDia = true;
    if (d.tope) { c.mejorTope = Math.max(c.mejorTope, d.tope.m); if (d.tope.v && d.tope.iv === 1) c.aLaPrimera = true; if (d.tope.v && d.tope.iv >= 50) c.cabezon = true; }
    const n = numDia(f); if (acabado) { c.dias++; if (n) jugados.push(n); if (metaHecha(f)) for (const s of (premioDe(n) || [[]])[0]) c.metas.add(s); }
  }
  // la racha: días del reto seguidos (si un día no hubo reto, no se rompe); del 7 se vuelve al 1
  jugados.sort((a, b) => a - b); let pos = 0, seguidos = 0; c.mejorRacha = 0;
  jugados.forEach((n, k) => { const sigue = k && n === jugados[k - 1] + 1; pos = sigue ? pos % 7 + 1 : 1; seguidos = sigue ? seguidos + 1 : 1; c.mejorRacha = Math.max(c.mejorRacha, seguidos); c.puntos += PREMIO_RACHA[pos - 1]; if (pos === 7) c.semanas++; });
  const ultimo = jugados[jugados.length - 1], D = DIA ? DIA.dia : NaN, hechoHoy = ultimo === D;      // 27/12: al aceptar un reto, el combate puede empezar antes de que llegue el equipo del día
  c.racha = { hechoHoy, dia: hechoHoy || ultimo === D - 1 ? pos : 0, seguidos: hechoHoy || ultimo === D - 1 ? seguidos : 0 };                                // en qué día de la racha vas
  if (!hechoHoy && c.racha.dia === 7) c.racha.dia = 0;
  const cumple = () => { for (const l of LOGROS) if (!c.logros.has(l.id) && (l.si ? l.si(c) : hechos.has(l.id))) { c.logros.add(l.id); c.puntos += l.pb; } };
  const suyas = new Set(); c.completo = false;
  c.tiene = (x) => { const o = COSA.get(x); return !!o && (o.p === 0 || suyas.has(x) || (typeof o.p === "object" && !!o.p.si(c))); };
  c.cuantos = (k) => CATALOGO[k].filter(([id]) => c.tiene(k + id)).length;
  cumple();
  for (let otra = true; otra;) {                       // solo valen las compras que le llegan con sus puntos
    otra = false;
    for (const x of compras) { const o = COSA.get(x); if (o && o.p > 0 && !suyas.has(x) && c.gastado + o.p <= c.puntos) { suyas.add(x); c.gastado += o.p; c.compradas++; otra = true; } }
    c.lleva = { b: "azul", p: "poke", t: "0", n: "0", ...Object.fromEntries(Object.entries(lleva).filter(([k, id]) => c.tiene(k + id))) };
    c.completo = !!c.lleva.s && c.lleva.s !== "0" && c.lleva.s !== "1" && c.lleva.b !== "azul" && c.lleva.p !== "poke" && c.lleva.t !== "0";
    cumple();
  }
  c.saldo = c.puntos - c.gastado;
  return c;
}
const suNombre = (o) => (o.k === "b" ? `la banda «${o.n}»` : o.k === "n" ? `el nombre en ${o.n.toLowerCase()}` : o.k === "t" ? `el título «${o.n}»` : o.k === "p" ? `la ${o.n}` : esc(o.n));
const deSerie = (quien) => String([...quien].reduce((n, x) => n + x.charCodeAt(0), 0) % 2);      // sin elegir: León o Maya, siempre el mismo

// ---------- lo mío ----------
const MIO = "reto-cintia-club";
let FILAS_DE = new Map(), OBJETIVO = ALMACEN.getItem("reto-cintia-objetivo") || "";
const loMio = () => { try { const m = JSON.parse(ALMACEN.getItem(MIO)); if (m && m.dias) return m; } catch (e) {} return { dias: {}, otros: [], lleva: "" }; };
const guardaMio = (m) => { ALMACEN.setItem(MIO, JSON.stringify(m)); if (typeof cuentaSucia === "function") cuentaSucia(); };      // cuenta.js
const ponObjetivo = (x) => { OBJETIVO = x; if (x) ALMACEN.setItem("reto-cintia-objetivo", x); else ALMACEN.removeItem("reto-cintia-objetivo"); guardaMio({ ...loMio(), ot: Date.now() }); };
function miClub() {
  const c = clubDe(FILAS_DE.get(idJugador()) || [], loMio(), idJugador());
  if (ALMACEN.getItem(MIAS) === null || !RANKING.length) for (const x of (loMio().lleva || "").split(".")) if (COSA.has(x)) c.lleva[x[0]] = x.slice(1);      // 22/12: aún no han llegado tus primeros días y faltan PB: no se te quita la ropa
  if (!c.lleva.s) c.lleva.s = deSerie(idJugador()); return c; }
// 22/12: de los demás solo hace falta lo que llevan, y se enseña lo que dice el registro (que solo escribe su cuenta). Lo del campeón, solo a quien lo es.
function clubDeOtro(quien) {
  if (quien === idJugador()) return miClub();
  const f = (FILAS_DE.get(quien) || []).filter((x) => x.modo === "club" && x.evento.startsWith("rapido-lleva-")).pop(), v = { b: "azul", p: "poke", t: "0", n: "0" };
  if (f) for (const x of f.evento.slice(13).split(".")) if (COSA.has(x) && (!/^(s111|s112|t31|t32)$/.test(x) || (x[0] === "s" ? ganadas1(quien).some((s) => "s" + premioSemana(s)[1] === x) : [...campeonesSemanas().values()].some((top) => top.slice(0, x === "t32" ? 3 : 1).some(([q]) => q === quien))))) v[x[0]] = x.slice(1);
  if (!v.s) v.s = deSerie(quien); return { lleva: v };
}
// Cada cosa que se apunta en el registro desde rapido_ui.js pasa antes por aquí
const enRegistro = (modo) => ((casillas(FILAS_DE.get(idJugador()) || []).get(hoy) || {})[modo] || {}).w || 0;      // lo que hayas ganado hoy en otro aparato
function apuntaMio(evento, modo) {
  if (!PB_MODO[modo]) return;
  const m = loMio(), d = (m.dias[hoy] = m.dias[hoy] || {}), c = (d[modo] = d[modo] || vacio()), x = /-([0-6])$/.exec(evento);
  if (evento === "intento") c.i++; else if (evento === "victoria") { if (c.v && !c.w) c.w = 1; if (!c.v) c.iv = Math.max(intentosHoy("rapido-" + modo), c.i); c.v = 1; c.m = 6; c.w = Math.max(c.w || 0, enRegistro(modo)) + 1; } else if (evento.startsWith("derrota")) { c.d++; c.m = Math.max(c.m, x ? +x[1] : -1); } else if (evento.startsWith("vivos-")) c.z = c.z || +evento.slice(6);
  guardaMio(m);
}
const teFaltan = (n) => `Te ${n === 1 ? "falta" : "faltan"} ${n} PB`;
// Lo que falta por mandar se queda en m.faltan hasta que tenga nombre; de los cambios de ropa solo se manda el último
let envio = 0;
function apuntaClub(evento) {
  const m = loMio(), ropa = evento.startsWith("lleva-"); if (!ropa && m.otros.includes(evento)) return;
  m.faltan = (m.faltan || []).filter((x) => !ropa || !x.startsWith("lleva-")).concat(evento);
  if (ropa) { m.lleva = evento.slice(6); m.t = Date.now(); } else m.otros.push(evento);
  guardaMio(m); clearTimeout(envio); envio = setTimeout(mandarClub, 5000);
}
function mandarClub() {
  if (!RAPIDO_ABIERTO || !nombreGuardado()) return;
  const m = loMio(), van = m.faltan || []; if (!van.length) return;
  m.faltan = []; guardaMio(m); van.forEach((e) => registrar("rapido-" + e, "club"));
}
addEventListener("pagehide", mandarClub);

// Al acabar un combate: cuánto te llevas
function premioDelCombate(antes, R, gano) {
  logrosDelCombate(R, gano).filter((id) => !antes.logros.has(id)).forEach((id) => apuntaClub("logro-" + id));
  const c = miClub(), logros = [...c.logros].filter((id) => !antes.logros.has(id)).map((id) => LOGRO.get(id)), racha = c.racha.hechoHoy && !antes.racha.hechoHoy ? PREMIO_RACHA[c.racha.dia - 1] : 0;
  verClub();
  return { total: c.puntos - antes.puntos, saldo: c.saldo, logros, racha, dia: c.racha.dia, combate: c.puntos - antes.puntos - racha - logros.reduce((n, l) => n + l.pb, 0) };
}
function cartelPremio(p, oferta = "") {
  if (!p) return oferta;
  const x = COSA.get(OBJETIVO), falta = x && x.p > 0 ? x.p - p.saldo : 0, partes = [p.racha ? `Día ${p.dia} de racha: ${p.racha}` : "", p.combate ? `Combate: ${p.combate}` : "", p.logros.length ? `Logros: ${p.logros.reduce((n, l) => n + l.pb, 0)}` : ""].filter(Boolean).join(". ");
  const meta = x ? (falta > 0 ? `${teFaltan(falta)} para ${suNombre(x)}.` : `Ya te llega para ${suNombre(x)}.`) : "", ver = p.logros.slice(0, 1), mas = p.logros.length - ver.length;
  if (!p.total) return `${meta ? `<p class="r-premio r-meta">${meta}</p>` : ""}${oferta}`;
  return `<div class="r-premio"><p><b>+${p.total} PB</b><span>${partes}.${meta ? ` ${meta}` : ` Tienes ${p.saldo}.`}</span></p>
    ${typeof medallas === "function" ? medallas(p.logros) : ""}${oferta}</div>`;
}

// ---------- dibujos ----------
const ent = (s, z = 2, clase = "") => `<i class="ent ${clase}" style="--z:${z};--c:${s % 15};--f:${Math.floor(s / 15)};--a:${ALTO[s]}"></i>`;
const banda = (b) => `background-image:url(img/club/${b}.png)`;
addEventListener("error", (e) => { if (e.target.matches && e.target.matches("img.bola, .bolas img, .corona")) e.target.style.visibility = "hidden"; }, true);      // 22/12: si una Ball no carga, hueco y no el icono de imagen rota
const ballDe = (p) => `<img class="bola" src="img/club/ball_${p}.webp" alt="">`;
const tituloDe = (t) => (t && t !== "0" ? COSA.get("t" + t).n : ""), tituloHtml = (t) => (tituloDe(t) ? `<em class="ep${rareza(t)}">${tituloDe(t)}</em>` : "");
const colorDe = (v) => (COLORES[v.n] ? "nc-" + v.n : "");
let HOJA;
// En cada modo, cómo vas hoy o lo que puedes ganar (solo si ya has jugado algo)
function verModos(c) {
  for (const i of document.querySelectorAll("input[name=rmodo]")) {
    const m = i.value, d = (loMio().dias[hoy] || {})[m], s = i.nextElementSibling; let e = s.querySelector("small"); if (!e) s.append(e = document.createElement("small"));
    e.hidden = !c.dias; e.textContent = !d || (!d.v && d.m < 0) ? `Hoy sin jugar. Hasta ${6 * PB_MODO[m][0] + PB_MODO[m][1]} PB` : d.v ? (m === "aleatorio" && d.w > 1 ? `Hoy le has ganado ${d.w} veces` : "Hoy ya le has ganado") : `Hoy llevas ${d.m} de 6`;
  }
}
const vestirBoton = () => { const v = miClub().lleva; $("rk-viste").innerHTML = `<span class="cara" aria-hidden="true">${ent(+v.s, 2)}</span><span>Personalizar mi entrenador</span>`; };      // junto al ranking (Pau, 17/12)
const hojaEnt = () => HOJA || (HOJA = new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = "img/club/frente.webp?v=1235a"; }));
async function recorte(s, alto) {                      // un entrenador suelto, para la pantalla de combate
  const i = await hojaEnt(), c = document.createElement("canvas"), h = alto ? Math.min(alto, ALTO[s]) : 80; c.width = 80; c.height = h;
  c.getContext("2d").drawImage(i, s % 15 * 80, Math.floor(s / 15) * 80 + (alto ? 80 - ALTO[s] : 0), 80, h, 0, 0, 80, h);
  return c.toDataURL();
}
const ESPALDA = { 0: 0, 1: 1, 63: 2, 90: 3, 91: 4, 92: 5, 93: 6, 94: 7, 95: 8, 96: 9 };
async function vestirPortada() {                       // y en el VS de la portada, si ha elegido algo (17/12)
  const m = document.querySelector(".vs-portada .tu"), i = m.querySelector("img"), { s, b } = miClub().lleva, k = /(^|\.)s\d/.test(loMio().lleva) ? s : "0"; if (m.dataset.va === k + b) return; m.dataset.va = k + b;
  try { const src = k === "0" ? "img/vs/lucas.png" : await recorte(k, 54); if (m.dataset.va !== k + b) return; i.src = src; i.classList.toggle("cuerpo", k !== "0"); m.style.cssText = b === "azul" ? "" : banda(b); } catch (e) { m.dataset.va = ""; }
}
async function vestirCombate() {                       // tu entrenador y tu banda, en la entrada del combate
  const { s, b } = miClub().lleva, vs = $("r-juego").querySelector(".r-vs .tu"), lucas = $("r-juego").querySelector(".r-lucas");
  vs.style.cssText = b === "azul" ? "" : banda(b); vs.querySelector("img").classList.toggle("cuerpo", s !== "0");
  try {
    vs.querySelector("img").src = s === "0" ? "img/vs/lucas.png" : await recorte(s, 57);
    lucas.src = s in ESPALDA ? `img/club/espalda_${ESPALDA[s]}.png` : await recorte(s); lucas.classList.toggle("de-frente", !(s in ESPALDA));
  } catch (e) { /* se queda León */ }
}

// ---------- el perfil: se abre encima de la web con #club, así que «atrás» en el móvil lo cierra ----------
let vistaClub = "tienda", abiertoAqui = false, pestana = "s", queMiro = "", todoAbierto = false;
function fichaCosa(x, c) {
  const key = x.k + x.id, mio = c.tiene(key), puesto = c.lleva[x.k] === x.id, especial = typeof x.p === "object";
  const dibujo = { s: () => ent(+x.id, 1), b: () => `<span class="muestra" style="${banda(x.id)}"></span>`, p: () => `<img src="img/club/ball_${x.id}.webp" alt="">`, t: () => (x.id === "0" ? "" : `<em class="ep${rareza(x.id)}">${EPICO[rareza(x.id)][0]}</em>`), n: () => "" }[x.k]();
  const pie = puesto ? "Puesto" : mio ? "Tuyo" : especial ? (typeof x.p.como === "function" ? x.p.como() : x.p.como) : `${x.p} PB`;
  return `<button type="button" data-cosa="${key}" class="${[mio ? "mio" : especial ? "cerrado" : c.saldo >= x.p ? "llega" : "", puesto ? "puesto" : "", queMiro === key ? "miro" : ""].join(" ")}" aria-pressed="${puesto}">${dibujo}<b class="${x.k === "n" && x.id !== "0" ? "nc-" + x.id : x.k === "t" && x.id !== "0" ? "ep" + rareza(x.id) : ""}">${x.n}</b><small>${pie}</small>${OBJETIVO === key && !mio ? "<small>Tu objetivo</small>" : ""}</button>`;
}
function verClub() {
  if (!DIA) return;
  const c = miClub(), v = c.lleva, nombre = nombreGuardado(), x = COSA.get(queMiro), meta = COSA.get(OBJETIVO);
  $("club-ficha").style.cssText = banda(v.b);
  $("club-ficha").innerHTML = `${ent(+v.s, 2)}<div><b class="${colorDe(v)}">${coronaDe(idJugador())}${esc(nombre || "Sin nombre")}</b>${tituloHtml(v.t)}</div>${ballDe(v.p)}`;
  $("club-saldo").innerHTML = `<strong>${miles(c.saldo)}</strong> PB`;
  document.querySelectorAll("#club-vistas button").forEach((b) => b.setAttribute("aria-selected", b.dataset.v === vistaClub));
  document.querySelectorAll("#club [data-vista]").forEach((d) => { d.hidden = d.dataset.vista !== vistaClub; });
  const va = c.racha.dia, hecho = c.racha.hechoHoy, toca = hecho ? va : va + 1;
  $("club-racha").innerHTML = PREMIO_RACHA.map((n, k) => `<li class="${k < va ? "si" : ""}${k + 1 === toca ? " hoy" : ""}"><small>Día ${k + 1}</small>${k < va ? ballDe(v.p) : ""}<b>+${n}</b></li>`).join("");
  $("club-racha-que").textContent = hecho ? (va === 7 ? "Semana completa. Con el próximo equipo empieza otra." : `Día ${va} hecho. Con el próximo equipo, ${PREMIO_RACHA[va]} PB más.`) : va ? `Acaba un combate hoy y sigues la racha: +${PREMIO_RACHA[va]} PB.` : "Acaba un combate hoy y empiezas una racha. Vale perder, que nos conocemos.";
  $("club-meta").hidden = !meta || c.tiene(OBJETIVO);
  if (meta && meta.p > 0) $("club-meta").innerHTML = `<p>${c.saldo >= meta.p ? `Ya te llega para ${suNombre(meta)}.` : `Tu objetivo: ${suNombre(meta)}. ${teFaltan(meta.p - c.saldo)}.`}</p><span class="barra-meta"><i style="width:${Math.min(100, c.saldo / meta.p * 100)}%"></i></span>`;
  document.querySelectorAll("#club-pestanas button").forEach((b) => b.setAttribute("aria-selected", b.dataset.p === pestana));
  if (vistaClub === "logros") {
    $("club-logros").innerHTML = `<p class="nota">Llevas ${c.logros.size} de ${LOGROS.length} logros. Cada uno da PB.</p>` + GRUPOS.map(([g, l]) => `<h3>${g}</h3><ul>${l.map(([id]) => LOGRO.get(id)).map((q) => { const si = c.logros.has(q.id), oculto = q.x && !si;
      return `<li class="${si ? "si" : ""}"><img src="${sprite(q.e)}" alt="" loading="lazy" width="80" height="80"><div><b>${oculto ? "???" : q.n}</b><small>${oculto ? "Ya lo descubrirás" : q.que}</small></div><span>${si ? "Hecho" : `+${q.pb} PB`}</span></li>`; }).join("")}</ul>`).join("");
  } else if (vistaClub === "tienda") {
    const l = CATALOGO[pestana].filter(([id]) => pestana !== "s" || !porEstrenar(id)).map(([id]) => COSA.get(pestana + id)), corto = pestana === "s" && !todoAbierto ? l.filter((o, k) => k < 15 || o.k + o.id === OBJETIVO || v.s === o.id || typeof o.p === "object") : l;
    $("club-cosas").className = "tienda t-" + pestana; $("club-cosas").innerHTML = corto.map((o) => fichaCosa(o, c)).join("");
    $("club-mas").hidden = corto.length === l.length; $("club-mas").textContent = `Ver los ${l.length} entrenadores`;
  }
  const a = $("club-elige"); a.hidden = !x || c.tiene(queMiro) || typeof x.p === "object";
  if (!a.hidden) a.innerHTML = c.saldo >= x.p ? `<p><b>${x.n}</b>Te ${c.saldo - x.p === 1 ? "quedará" : "quedarán"} ${c.saldo - x.p} PB.</p><button type="button" class="boton oro" data-compra="${queMiro}">Comprar por ${x.p} PB</button>`
    : `<p><b>${x.n}</b>${teFaltan(x.p - c.saldo)}.</p>${OBJETIVO === queMiro ? "<p>Ya es tu objetivo.</p>" : `<button type="button" class="boton oro" data-meta="${queMiro}">Ponerlo de objetivo</button>`}`;
  $("ir-club").hidden = false; $("ir-club").innerHTML = `<span class="cara" style="${banda(v.b)}">${ent(+v.s, 2)}</span><span>${!c.compradas && typeof alcance === "function" && alcance(c).length ? "Vístete" : "Tu perfil"}${c.puntos ? `<b>${c.saldo} PB</b>` : ""}</span>`;
  verModos(c); vestirPortada(); if (typeof verBarra === "function") verBarra();      // cuenta.js
  if (typeof rachaPortada === "function") rachaPortada();      // presumir.js
  verPerfil();
}
function verPerfil() {
  const d = $("club"), toca = location.hash === "#club"; if (!d.showModal || !DIA) return;
  if (toca && !d.open) { d.showModal(); d.scrollTop = 0; contar("perfil-abierto"); } else if (!toca && d.open) { d.close(); if ($("mi-cuenta").open && !$("mi-cuenta-cerrar").hidden) $("mi-cuenta").close(); }
}
function abrePerfil(v) { vistaClub = v || "tienda"; queMiro = ""; if (location.hash !== "#club") location.hash = "club"; verClub(); }
addEventListener("hashchange", () => { abiertoAqui = true; verPerfil(); });
$("club").addEventListener("close", () => { if (location.hash !== "#club") return; if (abiertoAqui) history.back(); else history.replaceState(null, "", location.pathname + location.search); });
$("club").addEventListener("click", (e) => { if (e.target === $("club")) $("club").close(); });      // tocar fuera, en el PC
const ponerse = (x) => { const v = { ...miClub().lleva, [x[0]]: x.slice(1) }; apuntaClub("lleva-" + Object.entries(v).map(([k, id]) => k + id).join(".")); };
$("club").onclick = (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  if (b.id === "club-cerrar") return $("club").close();
  if (d.v) { vistaClub = d.v; queMiro = ""; $("club").scrollTop = Math.min($("club").scrollTop, $("club-ficha").offsetHeight); }
  else if (d.p) { pestana = d.p; queMiro = ""; }
  else if (b.id === "club-mas") todoAbierto = true;
  else if ((d.cosa === "s31" || /^n[a-z]/.test(d.cosa || "")) && CUENTAS && !laCuenta()) { contar("cuenta-desde-tienda"); return abreCuenta("crear"); }      // el que regala la cuenta
  else if (d.cosa) { if (miClub().tiene(d.cosa)) { ponerse(d.cosa); queMiro = ""; } else queMiro = queMiro === d.cosa ? "" : d.cosa; }
  else if (d.compra) {
    if (!nombreGuardado()) return pedirNombre(() => verClub());
    const x = COSA.get(d.compra); if (miClub().saldo < x.p) return verClub();
    apuntaClub("compra-" + d.compra); ponerse(d.compra); if (OBJETIVO === d.compra) ponObjetivo(""); queMiro = ""; contar("club-compra-" + x.k); trasComprar();
  } else if (d.meta) { ponObjetivo(d.meta); queMiro = ""; }
  else return;
  verClub(); if (RANKING.length) verRanking();
};
mandarClub(); if (DIA) { verClub(); if (RANKING.length) verRanking(); }
