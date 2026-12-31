// Reto Cintia · Tu entrenador (16/12): Puntos de Batalla, racha de 7 días, tienda y logros. Solo estética: ni ventajas ni dinero.
// No hay nada guardado aparte: los puntos salen del registro de partidas, así que el ranking puede comprobar lo que lleva cada uno.
// Lo que no sale de ahí se apunta en el mismo registro con modo «club»: rapido-compra-s14, rapido-lleva-s14.bazul.psuper.t3 y rapido-logro-barrida.
"use strict";
const ALTO = [66,66,55,65,56,54,66,72,48,76,69,77,71,73,68,74,72,69,66,73,51,52,49,73,75,73,67,73,44,78,73,75,71,76,75,70,72,52,74,75,70,67,62,69,55,41,73,62,53,76,77,75,74,72,70,67,73,71,77,53,56,54,75,64,79,51,64,76,79,80,76,76,78,73,74,79,73,75,60,57,76,71,71,70,68,68,80,78,78,68,80,80,77,74,63,66,65,80,67,80,71,80,80,66,65,65,65,71,74,70,67,74,74,0,0,0,0,0,0,69,64,74,69,79,71,70,0,69,73,0,0,74,0,65,67,0,0,0,0,0,0,58,69,69,80,74,78,75,76,59,72,80,73,68,76,80,0,77,66,68,77,0,0,62,57,48,54,45,52,50,49,50,52,55,57,61,62,63,62,64,61,60,61,53,59,60,51,58,57,45,60,55,58,60,57,61,58,41,61,59,56,60,54,63,57,60,60,46,55,55,62,58,73,71,67,72,54,61,60,61,63,60,54,64,54,57,60,63];      // lo que mide cada entrenador en la hoja (graficos/sacar_club.py)

// ---------- cuánto se gana ----------
// 30/12 (Pau: «regula el sistema de PB con lo que juega la gente»). De 61.000 jugadores, dos de cada tres juegan un día y se iban con 14 PB: ni para la skin más barata.
// SOLO se sube lo que se gana y se baja lo que cuesta. Al revés no: las compras valen si los PB de cada uno llegan, y se le caerían a quien ya las tiene.
const PREMIO_RACHA = [10, 12, 14, 16, 20, 24, 40];     // por acabar un combate cada día; al séptimo se vuelve a empezar
const PB_REPE = 2;                                     // en Aleatorio, cada victoria después de la primera del día (las 10 primeras)
const PB_MODO = { tope: [5, 60], normal: [3, 25], aleatorio: [2, 15], lloron: [0, 2], tope2: [5, 60], normal2: [3, 25], aleatorio2: [2, 15], tope3: [5, 60], normal3: [3, 25], aleatorio3: [2, 15] };      // cada día y modo: [por cada tumbado en tu mejor intento, por ganar]

// 30/12 (Pau: «que se ganen PB por todo»). Lo de fuera de los retos se apunta sumado, una fila por clase: rapido-pb-ruta-340. Entre paréntesis, el tope de cada día
const PB_DIA = { ruta: 150, evento: 60, rivales: 100, amigos: 30, antes: 120 };
const PB_RUTA = (k) => (k < 4 ? 5 : k < 8 ? 8 : k < 12 ? 12 : 40), PB_VS = { rivales: [12, 4], amigos: [6, 3] };      // [ganar, perder]
const PB_ES = /^pb-([a-z]+)-(\d{1,6})$/, soloMayor = (l) => { const m = {}, r = l.filter((e) => { const x = PB_ES.exec(e); if (x) m[x[1]] = Math.max(m[x[1]] || 0, +x[2]); return !x; }); return r.concat(Object.entries(m).map(([k, n]) => `pb-${k}-${n}`)); };

// ---------- catálogo ----------
// [id, nombre, precio] o [id, nombre, { si: condición, como: "cómo se consigue" }]. «l» es el logro que lo da: la lista de logros lo enseña. «era»: lo que costaba cuando se vendía, para quien lo compró
const aVeces = (precio, t) => t.split("|").map((x) => { const k = x.indexOf(" "); return [x.slice(0, k), x.slice(k + 1), precio]; });
const porLogro = (l, como) => ({ l, si: (c) => c.logros.has(l), como: como || (() => (LOGRO.get(l).x ? "Es un logro secreto" : LOGRO.get(l).que)) });
const porMeta = (s, era = 0) => ({ era, si: (c) => c.metas.has(s), como: () => cuandoMeta(s) });
const porEvento = (e) => ({ l: "ev-" + e, evento: e, si: (c) => c.logros.has("ev-" + e), como: () => LOGRO.get("ev-" + e).que });
const LIDERES = [[149, "Brock"], [150, "Misty"], [151, "Teniente Surge"], [152, "Erika"], [153, "Sachiko"], [154, "Sabrina"], [155, "Blaine"], [141, "Pegaso"], [142, "Antón"], [143, "Blanca"], [144, "Morti"], [145, "Aníbal"], [146, "Yasmina"], [147, "Fredo"], [148, "Débora"],
  [62, "Roco"], [74, "Gardenia"], [76, "Brega"], [75, "Mananti"], [77, "Fantina"], [64, "Acerón"], [78, "Inverna"], [79, "Lectro"],
  [216, "Petra"], [217, "Marcial"], [218, "Erico"], [219, "Candela"], [220, "Norman"], [221, "Alana"], [222, "Vito y Leti"], [223, "Galano"]];
const CATALOGO = {
  s: [["0", "León", 0], ["1", "Maya", 0],
    ...aVeces(15, "2 Joven|3 Chica|4 Campista|5 Dominguera|6 Cazabichos|60 Escolar|61 Escolar"),
    ...aVeces(25, "11 Pescador|19 Corredor|12 Ciclista|13 Ciclista|20 Pokéfan|21 Pokéfan|59 Obrero|26 Camarera|81 Camarero"),
    ...aVeces(40, "9 Montañero|14 Karateka|10 Luchadora|15 Artista|16 Criapokémon|17 Criapokémon|18 Vaquera|71 Ranchero|46 Marinero|48 Ruinamaníaco|37 Pokécolector|122 Ornitólogo|125 Maestra|124 Pokémaníaco"),
    ...aVeces(60, "28 Chico ninja|52 Guitarrista|58 Payaso|57 Calvo|51 Jugón|38 Policía|41 Científico|55 Esquiador|56 Esquiadora|49 Médium|50 Médium|80 Dama Parasol|7 Srta. Aroma|30 Ornitóloga|22 Pokéchica|123 Motorista|121 Malabarista|127 Mentalista|128 Ladrón|131 Científico loco|84 Reportera|83 Cámara"),
    ...aVeces(90, "24 Entrenador guay|25 Entrenadora guay|53 Guay de la nieve|54 Guay de la nieve|39 Ranger|40 Ranger|32 Niño bien|33 Damisela|34 Duque|35 Marquesa|29 Domadragón|27 Veterano|85 Famosa|73 Recluta Galaxia|89 Recluta Galaxia|133 Recluta Rocket|134 Recluta Rocket|98 Doncella|36 Modelo|23 Novios|8 Gemelas|70 Rancheros|82 Los de la tele"),
    // Hoenn (30/12, Pau): las clases de Rubí, Zafiro y Esmeralda
    ...aVeces(15, "165 Joven de Hoenn|166 Chica de Hoenn|167 Campista de Hoenn|168 Dominguera de Hoenn|169 Cazabichos de Hoenn|170 Escolar de Hoenn|171 Escolar de Hoenn"),
    ...aVeces(25, "172 Pescador de Hoenn|173 Pokéfan de Hoenn|174 Pokéfan de Hoenn|175 Triatleta|176 Triatleta"),
    ...aVeces(40, "177 Montañero de Hoenn|178 Karateka de Hoenn|179 Luchadora de Hoenn|180 Criapokémon de Hoenn|181 Criapokémon de Hoenn|182 Marinero de Hoenn|183 Ruinamaníaco de Hoenn|184 Pokécolector de Hoenn|185 Ornitólogo de Hoenn|186 Pokémaníaco de Hoenn|187 Bichomaníaco|188 Fogonero"),
    ...aVeces(60, "189 Chico ninja de Hoenn|190 Guitarrista de Hoenn|191 Médium de Hoenn|192 Médium de Hoenn|193 Dama Parasol de Hoenn|194 Srta. Aroma de Hoenn|195 Brujita|196 Pokéabuelo|197 Pokéabuela"),
    ...aVeces(90, "198 Entrenador guay de Hoenn|199 Entrenadora guay de Hoenn|200 Pokéguarda|201 Pokéguarda|202 Niño bien de Hoenn|203 Damisela de Hoenn|204 Caballero|205 Domadragón de Hoenn|206 Bella|207 Gemelas de Hoenn|208 Estudiantes|209 Pareja joven|210 Pareja mayor|211 Periodistas|212 Recluta Aqua|213 Recluta Aqua|214 Recluta Magma|215 Recluta Magma"),
    ...aVeces(180, "90 Malta|91 Quinoa|92 Sémola|93 Bulgur|94 Maiza"),
    ...aVeces(300, "72 Venus|87 Ceres|88 Saturno|99 Argenta|100 Espinal|101 Delila"),
    ...aVeces(450, "86 Helio|97 Jericor|102 Pareja de gala"),
    ["103", "León de Diamante", { si: (c) => c.mejorRacha >= 3, como: "Juega 3 días seguidos" }],
    ["104", "Maya de Perla", { si: (c) => c.mejorRacha >= 3, como: "Juega 3 días seguidos" }],
    ...LIDERES.map(([s, n]) => [String(s), n, porMeta(s, s < 80 ? 220 : 0)]), ...[[105, "Eco"], [106, "Lira"], [107, "Lucho"], [108, "Liza"], [109, "Nancho"], [110, "Rizzo"]].map(([s, n]) => [String(s), n, porMeta(s)]),
    ["95", "León de viaje", porLogro("semana")], ["96", "Maya de viaje", porLogro("semana")], ["31", "Dúo guay", porLogro("cuenta")],
    // 30/12 (Pau): el Alto Mando, por pasarse la Ruta Renclot de su región. Lance no: ya es el premio de una semana. Bruno está en dos
    ...[[65, "Alecrán"], [66, "Gaia"], [67, "Fausto"], [68, "Delos"]].map(([s, n]) => [String(s), n, { ...porLogro("durosinnoh"), era: 300 }]), ["157", "Mento", porLogro("durojohto")], ["158", "Koga", porLogro("durojohto")],
    ["159", "Bruno", { l: "durojohto", l2: "durokanto", si: (c) => c.logros.has("durojohto") || c.logros.has("durokanto"), como: "Pásate la Ruta Renclot de Johto o la de Kanto" }], ["160", "Karen", porLogro("durojohto")], ["163", "Lorelei", porLogro("durokanto")], ["164", "Agatha", porLogro("durokanto")],
    ...[[224, "Sixto"], [225, "Fátima"], [226, "Nívea"], [227, "Dracón"]].map(([s, n]) => [String(s), n, porLogro("durohoenn")]),
    ["63", "El rival", porLogro("rutasinnoh")],
    ["69", "Cintia", porLogro("tresreyes", "Gánale 3 días distintos en modo Renclot")], ["119", "Rojo", porLogro("trescimas", "Gánale 3 días distintos en modo Renclot")], ["120", "Máximo", porLogro("tresaceros", "Gánale 3 días distintos en modo Renclot")],
    ["111", "Iris", { si: (c) => c.premios.has("111"), como: "Premio al 1.º de la semana del 18 al 27 de diciembre" }],
    ["112", "Lance", { si: (c) => c.premios.has("112"), como: "Premio al 1.º de la semana del 27 de diciembre al 3 de enero" }]],      // 19/12 (Pau): premio al campeón semanal
  b: [["azul", "Azul", 0], ["verde", "Verde", 20], ["roja", "Roja", 20], ["amarilla", "Amarilla", 20], ["rosa", "Rosa", 20], ["morada", "Morada", 20], ["turquesa", "Turquesa", 20], ["marron", "Marrón", 20],
    ["pradera", "Pradera", 45], ["mar", "Mar abierto", 45], ["bosque", "Bosque", 45], ["montana", "Montaña", 45], ["nieve", "Nieve", 45], ["cueva", "Cueva", 45],
    ["am1", "Zigzag verde", 60], ["am2", "Zigzag azul", 60], ["am3", "Zigzag dorado", 60], ["am4", "Zigzag rojo", 60],
    ["sala1", "Sala verde", 110], ["sala2", "Sala dorada", 110], ["sala3", "Sala roja", 110], ["sala4", "Sala morada", 110], ["distorsion", "Distorsión", 200],
    ["sala5", "La sala de Cintia", porLogro("cinco", "Túmbale cinco a Cintia en modo Renclot")], ["cintia", "La banda de Cintia", porLogro("reina", "Gánale a Cintia en modo Renclot")],
    ["nieve2", "La cima", porLogro("cinco2", "Túmbale cinco a Rojo en modo Renclot")], ["rojo2", "La banda de Rojo", porLogro("cima", "Gánale a Rojo en modo Renclot")],
    ["meteoro", "Cascada Meteoro", porLogro("cinco3", "Túmbale cinco a Máximo en modo Renclot")], ["maximo", "La banda de Máximo", porLogro("acero", "Gánale a Máximo en modo Renclot")],
    // las que hacemos nosotros (reto_rojo/bandas.py). Se compran las de Pokémon de diario
    ["montemoon", "Verbena en el Monte Moon", 150], ["snorlax", "Aquí no pasa nadie", 150], ["gengar", "¿Hay alguien?", 180], ["electrode", "Se ha ido la luz", 150], ["tauros", "Primer día de rebajas", 180], ["charizard", "Barbacoa en el volcán", 250],
    ["ampharos", "El faro de Olivo", 180], ["sudowoodo", "Yo soy un árbol", 120], ["wooper", "Tarde de charco", 120],
    ["wailord", "Cabe justo", 180], ["ludicolo", "Fiesta en el río", 150], ["slaking", "Domingo por la tarde", 150], ["flygon", "Arena hasta en los dientes", 220],
    ["luxray", "Alguien me mira", 220], ["drifloon", "Viernes en el Valle Eólico", 150], ["mamoswine", "Hoy refresca", 180], ["lapras", "Paseo en barco", 200],
    // logros
    ["bidoof", "Territorio Bidoof", porLogro("bidoofgana")], ["swalot", "Respeto para Moco", porLogro("moco")], ["magikarp", "Mi equipo ideal", porLogro("cien")], ["lagofuria", "Lunes por la mañana", porLogro("cabezon")], ["garchomp", "Mi peor pesadilla", porLogro("quinientas")],
    // La Ruta
    ["dragonite", "El cartero de Kanto", porLogro("rutakanto")], ["tyranitar", "Se ha levantado aire", porLogro("rutajohto")], ["salamence", "Por fin tengo alas", porLogro("rutahoenn")], ["metagross", "Cuatro cerebros y ni uno mío", porLogro("rutahoenn5")], ["lucario", "Yo eso lo noto", porLogro("rutasinnoh")],
    ["arceus", "El que lo empezó todo", porLogro("todo")],
    // la única legendaria que se compra: el equipo con el que Pau tumbó a Cintia el Día 17
    ["articuno", "Con estos seis la tumbé", 1000],
    // 30/12 (Pau): las de legendarios, solo el día de su evento (eventos.js)
    ["darkrai", "No duermo bien", porEvento("darkrai")], ["aves", "Tres pájaros de un tiro", porEvento("aves")], ["lugia", "Con el agua al cuello", porEvento("lugia")], ["encinar", "Perdido en el Encinar", porEvento("celebi")], ["kyogre", "Hoy no tiendo la ropa", porEvento("kyogre")], ["groudon", "Agosto en Sevilla", porEvento("groudon")],
    ["jirachi", "Pide un deseo, anda", porEvento("jirachi")], ["shaymin", "Alergia segura", porEvento("shaymin")],
    ...[["mewtwo", "El del sótano"], ["mew", "Debajo del camión"], ["hooh", "Pollo de oro"], ["perros", "Que los pasee otro"], ["rayquaza", "El vecino de arriba"], ["regis", "Punto, punto, punto"], ["deoxys", "Este no es de aquí"], ["lati", "Discusión de hermanos"], ["dialga", "Llego tarde otra vez"], ["palkia", "Aquí no cabe nadie más"], ["giratina", "Mundo Distorsión de verdad"], ["lagos", "Tres consejos gratis"], ["cresselia", "Por fin he dormido"], ["manaphy", "Se lo llevó la marea"], ["heatran", "Café recién hecho"], ["regigigas", "Cinco turnitos más"]].map(([id, n]) => [id, n, porEvento(id)])],
  p: [["poke", "Poké Ball", 0], ["super", "Super Ball", 25], ["honor", "Honor Ball", 40], ["sana", "Sana Ball", 40], ["ultra", "Ultra Ball", 60], ["nido", "Nido Ball", 60], ["malla", "Malla Ball", 60], ["buceo", "Buceo Ball", 60], ["safari", "Safari Ball", 80], ["acopio", "Acopio Ball", 80], ["turno", "Turno Ball", 100], ["ocaso", "Ocaso Ball", 100], ["veloz", "Veloz Ball", 100], ["rapid", "Rapid Ball", 120], ["nivel", "Nivel Ball", 120], ["cebo", "Cebo Ball", 120], ["peso", "Peso Ball", 120], ["amor", "Amor Ball", 120], ["luna", "Luna Ball", 120], ["lujo", "Lujo Ball", 200],
    ["parque", "Parque Ball", porLogro("ruta1", "Gana una medalla en La Ruta")], ["amigo", "Amigo Ball", porLogro("gente1", "Gánale a otra persona")], ["competi", "Competi Ball", porLogro("intocable")],
    ["gloria", "Gloria Ball", { si: (c) => c.premios.has("gloria"), como: () => (porEstrenar("gloria") ? "Próximamente" : "Fue el premio de una semana del ranking") }],
    ["master", "Master Ball", porLogro("maestro", "Gánales a los tres en modo Renclot, 3 días a cada uno")]],
  // [id, nombre, PB] o [id, nombre, "logro"]. La rareza, en RAROS
  t: [["0", "Sin título", 0], ["1", "Carne de Garchomp", 10], ["2", "Vengo a perder", 10], ["49", "No era mi día", 10], ["50", "Hoy tampoco", 10], ["3", "Mucha calma", 15], ["4", "Una y me voy", 15], ["51", "Yo solo miraba", 15], ["5", "Hoy sí que sí", 20], ["52", "Un crítico y adiós", 20], ["58", "Ni de coña", 20], ["6", "Qué barbaridad", 25], ["53", "Lo tenía controlado", 25], ["59", "Primer Pokémon de ruta", 25],
    ["7", "Esto estaba ganado", 30], ["8", "Culpa del equipo", 30], ["54", "Culpa de Garchomp", 30], ["60", "Con toda la calma del mundo", 30], ["67", "Vengo por la banda", 30], ["68", "Pierdo, pero con estilo", 35], ["9", "Con seis Magikarp", 40], ["55", "Con Bidoof me sobra", 40], ["56", "Esta es la última", 40], ["69", "Sin miedo", 50], ["61", "God tier", 50], ["70", "Corazón de campeón", 60], ["71", "Modo serio", 60],
    ["10", "Cintia me tiene miedo", 60], ["57", "Mi abuela le gana", 60], ["72", "Alma de dragón", 100], ["73", "Sombra de la Liga", 100], ["74", "Nacido para esto", 120], ["75", "Élite", 150], ["76", "Aquí mando yo", 150], ["77", "Leyenda en camino", 200],
    // 30/12 (Pau: «haz muchos de los otros, que los legendarios sean los que menos haya»)
    ...aVeces(20, "118 Todavía me lo explico|119 Yo solo pasaba por aquí|120 He venido a por la Ball|121 Pulso el que brilla|122 Me he equivocado de botón|123 Se me ha escapado el dedo|124 No sabía que era Volador|125 Eso no lo vi venir|126 Luego miro la tabla de tipos|127 Me lo ha dicho mi primo|128 Se juega con una mano|129 Era broma, otra|130 Un día de estos gano|131 Estoy calentando|132 Mañana será otro día"),
    ...aVeces(25, "133 El del Magikarp|134 Ministro de Bidoof|135 Pesco y no pico|136 Catador de Bayas|137 Sin Repelente|138 Atascado en la cueva|139 Perdí la Bici|140 Mamá, cinco minutos|141 Curo y vuelvo|142 Vecino de Hojaverde|143 Me quedo en la hierba|144 Tengo cincuenta Zubat|145 Cazabichos de toda la vida|146 Abuelo del Parque Safari|147 Dueño de un Metapod"),
    ...aVeces(30, "148 Se me ha dormido el equipo|149 Fallo con un 95 %|150 Creía que iba primero|151 Vivo a un PS|152 Cambié en el peor momento|153 He sacado al Agua contra Planta|154 Pobre, pero con Ball bonita|155 Guardé tarde|156 Me ha tocado el Quilava|157 Atacó él antes, claro|158 Con el cargador puesto|159 Desde el baño|160 Jugando en clase, seguro|161 A escondidas en el curro|162 Con un ojo cerrado"),
    ...aVeces(50, "163 Mi Wobbuffet manda|164 Coleccionista de derrotas|165 Doctor en excusas|166 Aguanto con la Banda Focus|167 Se lo dejo al azar|168 Un Splash más y me voy|169 Domador de Psyduck|170 Me sé el cartel de memoria|171 El de la última Poción|172 Paso por el Centro Pokémon|173 Amigo de los Slowpoke|174 Cambio cromos por medallas|175 Cero Restaurar Todo"),
    ...aVeces(70, "176 Leo la mente, a veces|177 Rey del doble cambio|178 Siempre queda un Protección|179 Explosión y a casa|180 Trampa Rocas y paciencia|181 Tóxico y a esperar|182 Yo ya sabía tu ataque|183 Danza Dragón y rezar|184 El 30 % siempre me toca|185 Guardo al bueno para el final|186 Mi Blissey no se cansa|187 Donde pongo el Hielo|188 Juego con lo que me gusta"),
    ...aVeces(90, "189 Terror de los gimnasios|190 Cinturón negro en paralizar|191 Capitán de los suplentes|192 Nunca huyo del combate|193 El que cuenta los PP|194 Se acabó la paciencia|195 Profesor sin laboratorio|196 Hijo de la Ruta 210|197 Le he visto las costuras|198 Mi equipo tiene nombre"),
    ...aVeces(120, "199 Tormenta en camino|200 Colmillo de hielo|201 El silencio antes del golpe|202 Lobo del Monte Corona|203 Guardián de la última Ball|204 Puño de Rocavelo|205 Hereda la voluntad"),
    ...aVeces(160, "206 Marea negra|207 Aliento de Garchomp|208 Nadie sale de aquí|209 Bajo la luna de Iris|210 Trueno sin aviso|211 Rompe la formación|212 El sexto nunca cae"),
    ...aVeces(200, "213 Señor de la arena|214 Corona de espinas|215 Donde acaba el mapa|216 Mirada de Gyarados|217 El que no necesita suerte|218 Cicatrices de la Liga"),
    ...[["20", "Nadie me juzga", "sinjuicio"], ["21", "Cabeza de Shuckle", "cabezon"], ["22", "A esto he venido", "cien"], ["23", "Vivo aquí", "quinientas"], ["24", "Casi", "cinco"], ["25", "A la primera", "primera"],
      ["26", "De milagro", "milagro"], ["27", "Ni un rasguño", "intocable"], ["28", "Toda la semana", "semana"], ["29", "Pesadilla de Cintia", "tresreyes"], ["33", "Le he dejado sin palabras", "cima"], ["34", "Vecino del Monte Plateado", "trescimas"], ["35", "Cara de piedra", "acero"], ["36", "Los tres, y en un día", "triple"], ["30", "A estas horas", "noche"], ["37", "Campeón de Sinnoh", "rutasinnoh"], ["38", "Campeón de Johto", "rutajohto"], ["39", "Campeón de Kanto", "rutakanto"], ["40", "Campeón de Hoenn", "rutahoenn"], ["41", "Me sé el mapa entero", "rutacuatro"], ["42", "Vengador de Pokémon", "vengo"], ["219", "Con todo el brilli", "shiny"], ["43", "Sin despeinarme", "limpio"], ["44", "Mil palizas en el cuerpo", "mil"], ["45", "Cien días aquí metido", "ciendias"], ["46", "Que pase el siguiente", "gente10"], ["47", "Atragantado con las uvas", "uvas"], ["48", "Lo quiero todo", "medio"], ["62", "La vida es durísima", "durisima"], ["63", "No me metas un crítico", "critico"], ["64", "Calma todo el mundo", "calma"], ["65", "Quiéreme, ámame", "quiereme"], ["66", "Respeto para Moco", "moco"],
      ["78", "Verdugo de campeones", "trio"], ["79", "Maestro Pokémon", "maestro"], ["80", "Rey de la Liga", "sietereyes"], ["81", "La cima es mía", "sietecimas"], ["82", "Forjado en acero", "sieteaceros"], ["83", "Sangre fría", "nidecona"], ["84", "Un ejército de uno", "solo"], ["85", "El último en pie", "ultimo"], ["86", "Relámpago", "locura"], ["87", "Muy superior", "sobrado"], ["88", "Nadie se queda atrás", "pocos"], ["89", "Ya no me tiembla el pulso", "hilo"],
      ["90", "Señor de las pesadillas", "ev-darkrai"], ["91", "Domador de tormentas", "ev-aves"], ["92", "Guardián del mar", "ev-lugia"], ["93", "Voz del bosque", "ev-celebi"], ["94", "El que paró la lluvia", "ev-kyogre"], ["95", "El que apagó el sol", "ev-groudon"], ["96", "Deseo cumplido", "ev-jirachi"], ["97", "Dueño del tiempo", "ev-dialga"], ["98", "Flor de invierno", "ev-shaymin"], ["99", "Cazador de leyendas", "cazador"], ["100", "Leyenda viva", "cazatodo"],
      ["101", "Dueño del espacio", "ev-palkia"], ["102", "He vuelto del otro lado", "ev-giratina"], ["103", "Más terco que Mewtwo", "ev-mewtwo"], ["104", "El que movió el camión", "ev-mew"], ["105", "Hijo del arcoíris", "ev-hooh"], ["106", "Más rápido que el trueno", "ev-perros"], ["107", "Rey del cielo", "ev-rayquaza"], ["108", "El que leyó las paredes", "ev-regis"], ["109", "Caído del espacio", "ev-deoxys"], ["110", "Compañero de vuelo", "ev-lati"], ["111", "Listo, valiente y cabezón", "ev-lagos"], ["112", "Luz de luna", "ev-cresselia"], ["113", "Príncipe del mar", "ev-manaphy"], ["114", "Corazón de lava", "ev-heatran"], ["115", "El que despertó al gigante", "ev-regigigas"], ["116", "Empadronado en Hoenn", "rutahoenn5"], ["117", "No me queda nada por hacer", "todo"],
      ["220", "Terror de Sinnoh", "durosinnoh"], ["221", "Terror de Johto", "durojohto"], ["222", "Terror de Kanto", "durokanto"], ["223", "Terror de Hoenn", "durohoenn"], ["224", "La Liga soy yo", "durocuatro"], ["225", "Aquí no se muere nadie", "nadie"], ["226", "Treinta coronas", "treinta"], ["227", "El que nunca falla", "cuatrosemanas"], ["228", "Me levanto siempre", "dosmil"], ["229", "Historia de esta página", "cienlogros"], ["230", "Cinturón negro de Ruta", "duro8"]]
      .map(([id, n, l]) => [id, n, porLogro(l)]),
    ["31", "Campeón de la semana", { si: (c) => c.campeon >= 1, como: "Acaba 1.º la semana en Renclot, Aleatorio o Rivales" }], ["32", "En el podio", { si: (c) => c.podio >= 1, como: "Acaba una semana entre los 3 primeros de Renclot, Aleatorio o Rivales" }]],
  n: [["0", "Blanco", 0], ...[["oro", "Oro"], ["naranja", "Naranja"], ["rojo", "Rojo"], ["rosa", "Rosa"], ["morado", "Morado"], ["azul", "Azul"], ["turquesa", "Turquesa"], ["verde", "Verde"]].map(([id, n]) => [id, n, porLogro("cuenta", "Con tu cuenta")])],
};
// 30/12: lo que cambió de precio o de condición al abrir los rivales nuevos. Quien ya se lo había ganado antes, se lo queda (los días de antes están en c.antes)
// 31/12: «El rival» salía con 20 logros de estos. Quien jugaba antes y los tiene, no lo pierde, abra o no el perfil
const LOGROS_ANTES = new Set("paliza una tres cuatro cinco reina primera tresreyes sietereyes sinjuicio normal azar cuatromodos pleno azar5 normal5 lloron7 diez cincuenta cien quinientas cabezon tresdias semana quincena mes cuatrosemanas barrida solo milagro hilo intocable rapida maraton visto cero juntos gible flor duelo cuenta estreno blanco armario armario25 bandas10 noche mala fosil".split(" "));
const PB_ANTES = { tope: [3, 50], normal: [2, 20], aleatorio: [1, 10], lloron: [0, 2] }, RACHA_ANTES = [5, 6, 8, 10, 12, 15, 25];      // lo que daba cada partida y la racha hasta el 31/12
const PRECIO_ANTES = new Map(Object.entries({ 70: "s28 s52 s58 s57 s51 s38 s41 s55 s56 s49 s50 s80 s7 s30 s22", 90: "psafari", 100: "bam1 bam2 bam3 bam4", 120: "s24 s25 s53 s54 s39 s40 s32 s33 s34 s35 s29 s27 s85 s73 s89 pturno pocaso pveloz", 160: "bsala1 bsala2 bsala3 bsala4", 260: "bdistorsion" }).flatMap(([p, l]) => l.split(" ").map((x) => [x, +p])));      // las que han bajado de precio
const DE_ANTES = { s69: (c) => c.antes.tope >= 1, pmaster: (c) => c.antes.tope >= 3, s63: (c) => c.hechos.has("ya63") || c.antes.dias >= 1 && c.antes.logros >= 20, s82: (c) => c.antes.dias >= 1 && metaHecha(82), ...Object.fromEntries([98, 36, 84, 83, 23, 8, 70].map((s) => ["s" + s, (c) => c.metas.has(s)])) };
const costo = (o) => (typeof o.p === "object" ? o.p.era || 0 : o.p);
// Colores del nombre: solo con cuenta. Los mismos, más oscuros sobre papel, en estilo.css (.nc-…)
const COLORES = { oro: "#ffe05a", naranja: "#ffb066", rojo: "#ff8f80", rosa: "#ff9fd0", morado: "#cda8ff", azul: "#8fc4ff", turquesa: "#5fe0d8", verde: "#7be093" };
// Lo que cuesta cada título: 0 común, 1 raro, 2 épico, 3 legendario
const EPICO = [["Común", "#d9d2de"], ["Raro", "#7cc4ff"], ["Épico", "#d19bff"], ["Legendario", "#ffb020"]], RAROS = { 1: "7 8 9 20 28 30 42 47 54 55 56 60 63 65 67 68 69 26 62 21 22 24 32 48 57 61 64 66 70 71 89 163 164 165 166 167 168 169 170 171 172 173 174 175 176 177 178 179 180 181 182 183 184 185 186 187 188 189 190 191 192 193 194 195 196 197 198", 2: "10 27 33 35 72 73 74 83 84 85 86 88 116 23 25 29 34 36 37 38 39 40 43 46 75 76 77 78 80 81 82 87 99 219 199 200 201 202 203 204 205 206 207 208 209 210 211 212 213 214 215 216 217 218 230", 3: "31 41 44 45 79 90 91 92 93 94 95 96 97 98 100 101 102 103 104 105 106 107 108 109 110 111 112 113 114 115 117 220 221 222 223 224 225 226 227 228 229" };
const rareza = (t) => Number(Object.keys(RAROS).find((k) => RAROS[k].split(" ").includes(String(t))) || 0);
// La rareza de cada cosa: los títulos, en RAROS; lo demás, por lo que cuesta conseguirlo
const LEGENDARIAS = new Set("s69 s119 s120 s111 s112 s63 s65 s66 s67 s68 s157 s158 s159 s160 s163 s164 s224 s225 s226 s227 barceus barticuno pgloria pmaster".split(" "));
const raroDe = (o) => (o.k === "t" ? rareza(o.id) : LEGENDARIAS.has(o.k + o.id) || o.p.evento ? 3 : typeof o.p === "object" ? 2 : o.p > { s: 40, p: 80, b: 110 }[o.k] ? 1 : 0);
const COSA = new Map(Object.entries(CATALOGO).flatMap(([k, l]) => l.map(([id, n, p]) => [k + id, { k, id, n, p }])));

// ---------- logros ----------
// si(c): sale solo del registro. Sin «si»: se apunta al acabar el combate (logrosDelCombate). x: secreto hasta que cae.
const GRUPOS = [
  ["Tumbar a Cintia", [
    ["paliza", 440, "Empezamos bien", "Pierde tu primer combate", 15, (c) => c.derrotas >= 1],
    ["una", 442, "Uno menos", "Túmbale uno a Cintia en modo Renclot", 5, (c) => c.mejorTope >= 1],
    ["tres", 350, "A medio camino", "Túmbale tres a Cintia en modo Renclot", 10, (c) => c.mejorTope >= 3],
    ["cuatro", 448, "Se pone interesante", "Túmbale cuatro a Cintia en modo Renclot", 20, (c) => c.mejorTope >= 4],
    ["cinco", 445, "Por un pelo", "Túmbale cinco a Cintia en modo Renclot", 40, (c) => c.mejorTope >= 5],
    ["reina", 468, "La Campeona, al suelo", "Gánale a Cintia en modo Renclot", 100, (c) => c.ganados.tope >= 1],
    ["primera", 291, "A la primera", "Gánale a Cintia en modo Renclot en el primer intento del día", 120, (c) => c.aLaPrimera],
    ["tresreyes", 149, "Esto ya es costumbre", "Gánale a Cintia tres días en modo Renclot", 150, (c) => c.ganados.tope >= 3],
    ["sietereyes", 384, "Dame la Liga ya", "Gánale a Cintia siete días en modo Renclot", 300, (c) => c.ganados.tope >= 7]]],
  ["Tumbar a Rojo", [
    ["frio", 459, "Hace un poco de frío", "Acaba un combate contra Rojo", 15, (c) => c.dias2 >= 1],
    ["una2", 25, "Uno menos en la cima", "Túmbale uno a Rojo en modo Renclot", 5, (c) => c.mejorTope2 >= 1],
    ["tres2", 143, "Media montaña", "Túmbale tres a Rojo en modo Renclot", 10, (c) => c.mejorTope2 >= 3],
    ["cuatro2", 131, "Ya se ve la cima", "Túmbale cuatro a Rojo en modo Renclot", 20, (c) => c.mejorTope2 >= 4],
    ["cinco2", 6, "A un paso de la cima", "Túmbale cinco a Rojo en modo Renclot", 40, (c) => c.mejorTope2 >= 5],
    ["cima", 3, "Sin palabras", "Gánale a Rojo en modo Renclot", 100, (c) => c.ganados2.tope >= 1],
    ["primera2", 9, "Subir y besar el santo", "Gánale a Rojo en modo Renclot en el primer intento del día", 120, (c) => c.aLaPrimera2],
    ["trescimas", 473, "Otra vez aquí arriba", "Gánale a Rojo tres días en modo Renclot", 150, (c) => c.ganados2.tope >= 3],
    ["sietecimas", 144, "Ponle calefacción a esto", "Gánale a Rojo siete días en modo Renclot", 300, (c) => c.ganados2.tope >= 7],
    ["normal22", 77, "El Rojo de siempre", "Gánale a Rojo en modo Normal", 20, (c) => c.ganados2.normal >= 1],
    ["azar22", 235, "Con lo puesto y nevando", "Gánale a Rojo en modo Aleatorio", 15, (c) => c.ganados2.aleatorio >= 1],
    ["chispa", 26, "Era pequeño, sí", "Que su Pikachu te tumbe a cuatro", 10]]],
  ["Tumbar a Máximo", [
    ["piedras", 74, "Vaya pedrada", "Acaba un combate contra Máximo", 15, (c) => c.dias3 >= 1],
    ["una3", 227, "Ya hay una abolladura", "Túmbale uno a Máximo en modo Renclot", 5, (c) => c.mejorTope3 >= 1],
    ["tres3", 304, "Picando piedra", "Túmbale tres a Máximo en modo Renclot", 10, (c) => c.mejorTope3 >= 3],
    ["cuatro3", 344, "Se empieza a oxidar", "Túmbale cuatro a Máximo en modo Renclot", 20, (c) => c.mejorTope3 >= 4],
    ["cinco3", 375, "Solo queda el gordo", "Túmbale cinco a Máximo en modo Renclot", 40, (c) => c.mejorTope3 >= 5],
    ["acero", 376, "Ni el acero aguanta", "Gánale a Máximo en modo Renclot", 100, (c) => c.ganados3.tope >= 1],
    ["primera3", 385, "Como un meteorito", "Gánale a Máximo en modo Renclot en el primer intento del día", 120, (c) => c.aLaPrimera3],
    ["tresaceros", 306, "Chatarrero", "Gánale a Máximo tres días en modo Renclot", 150, (c) => c.ganados3.tope >= 3],
    ["sieteaceros", 379, "Te regalo la colección", "Gánale a Máximo siete días en modo Renclot", 300, (c) => c.ganados3.tope >= 7],
    ["normal33", 346, "El Máximo de siempre", "Gánale a Máximo en modo Normal", 20, (c) => c.ganados3.normal >= 1],
    ["azar33", 348, "A pedradas", "Gánale a Máximo en modo Aleatorio", 15, (c) => c.ganados3.aleatorio >= 1],
    ["garra", 374, "Ese sí que pesa", "Que su Metagross te tumbe a cuatro", 10]]],
  ["Los tres", [
    ["trio", 145, "He estado en los tres sitios", "Gánales a Cintia, a Rojo y a Máximo en modo Renclot", 200, (c) => [c.ganados, c.ganados2, c.ganados3].every((g) => g.tope >= 1)],
    ["sobrado", 143, "Me sobraba medio equipo", "Gana en modo Renclot con cuatro o más en pie", 80, (c) => c.enPie >= 4],
    ["limpio", 249, "Sin despeinarme", "Gana en modo Renclot sin perder a ninguno", 250, (c) => c.enPie >= 6],
    ["maestro", 151, "Maestro Pokémon", "Gánales a los tres en modo Renclot, 3 días a cada uno", 500, (c) => LOS_TRES.every((r) => deRival(c, r).tope >= 3)],
    ["treinta", 149, "Treinta coronas", "Suma treinta días ganados en modo Renclot, contra quien sea", 600, (c) => LOS_TRES.reduce((n, r) => n + deRival(c, r).tope, 0) >= 30],
    ["triple", 493, "Los tres, y en un día", "Gánales a los tres el mismo día en modo Renclot", 400, (c) => c.triple]]],
  ["La Ruta", [
    ["ruta1", 399, "La primera siempre hace ilusión", "Gana una medalla en La Ruta", 15],
    ["ruta4", 77, "Ya pesa la chaqueta", "Consigue cuatro medallas en un viaje", 40],
    ["ruta8", 448, "No me caben en la chaqueta", "Consigue las ocho medallas de una región", 80],
    ["rutasinnoh", 392, "Sinnoh, hecha", "Pásate La Ruta de Sinnoh", 150],
    ["rutajohto", 157, "Johto, hecha", "Pásate La Ruta de Johto", 150],
    ["rutakanto", 6, "Kanto, hecha", "Pásate La Ruta de Kanto", 150],
    ["rutahoenn", 257, "Hoenn, hecha", "Pásate La Ruta de Hoenn", 150],
    ["rutahoenn5", 376, "Me quedo a vivir", "Pásate La Ruta de Hoenn cinco veces", 200],
    ["rutacuatro", 493, "Me sé el mapa entero", "Pásate La Ruta en las cuatro regiones", 400, (c) => ["sinnoh", "johto", "kanto", "hoenn"].every((r) => c.logros.has("ruta" + r))],
    // la Ruta Renclot (30/12, Pau): se abre al pasarte la normal de esa región
    ["duro1", 246, "Esto ya no es un paseo", "Gana una medalla en la Ruta Renclot", 40], ["duro8", 248, "Me tiemblan las medallas", "Consigue las ocho medallas de una región en la Ruta Renclot", 200],
    ["durosinnoh", 475, "Sinnoh, a lo Renclot", "Pásate la Ruta Renclot de Sinnoh", 400], ["durojohto", 197, "Johto, a lo Renclot", "Pásate la Ruta Renclot de Johto", 400],
    ["durokanto", 131, "Kanto, a lo Renclot", "Pásate la Ruta Renclot de Kanto", 400], ["durohoenn", 373, "Hoenn, a lo Renclot", "Pásate la Ruta Renclot de Hoenn", 400],
    ["durocuatro", 250, "¿Hay otra Liga por ahí?", "Pásate la Ruta Renclot en las cuatro regiones", 1000, (c) => ["sinnoh", "johto", "kanto", "hoenn"].every((r) => c.logros.has("duro" + r))],
    ["nadie", 242, "Aquí no se muere nadie", "Llega a las ocho medallas sin que caiga ninguno", 300],
    ["pocos", 113, "Los cuido como a mis hijos", "Llega a las ocho medallas con tres caídos o menos", 120],
    ["shiny", 130, "Uno de cada sesenta y cuatro", "Crúzate con un shiny en La Ruta", 60],
    ["vengo", 260, "Esto va por ti", "Venga al Pokémon de otra persona", 30],
    ["adios", 354, "Se me ha ido el mejor", "Pierde a tu inicial en La Ruta", 10],
    ["disgusto", 194, "Primera parada, primer disgusto", "Cae contra el primer líder de La Ruta", 10],
    ["entierro", 355, "Esto ya parece un entierro", "Pierde 15 Pokémon en un mismo viaje", 30],
    ["ultimo", 105, "El último en pie", "Llega a un líder con seis o más, gánale y que solo quede uno vivo", 60]]],
  ["Eventos de legendarios", [
    ["ev-darkrai", 491, "Buenas noches", "Gánale a Darkrai el día de su evento", 100], ["ev-aves", 145, "Pajarería cerrada", "Gánales a las tres aves el día de su evento", 100], ["ev-lugia", 249, "Se me han mojado los pies", "Gánale a Lugia el día de su evento", 100],
    ["ev-celebi", 251, "Este bosque me suena", "Gánale a Celebi el día de su evento", 100], ["ev-kyogre", 382, "Con paraguas y a lo loco", "Gánale a Kyogre el día de su evento", 100], ["ev-groudon", 383, "Crema solar del 50", "Gánale a Groudon el día de su evento", 100],
    ["ev-jirachi", 385, "Le he pedido una banda", "Gánale a Jirachi el día de su evento", 100], ["ev-shaymin", 492, "He pisado las flores", "Gánale a Shaymin el día de su evento", 100],
    ["ev-mewtwo", 150, "No me mires así", "Gánale a Mewtwo el día de su evento", 100], ["ev-mew", 151, "Pues sí que estaba", "Gánale a Mew el día de su evento", 100], ["ev-hooh", 250, "Una pluma de recuerdo", "Gánale a Ho-Oh el día de su evento", 100],
    ["ev-perros", 244, "Sentados los tres", "Gánales a Raikou, Entei y Suicune el día de su evento", 100], ["ev-rayquaza", 384, "Bájate de ahí", "Gánale a Rayquaza el día de su evento", 100], ["ev-regis", 379, "He aprendido braille", "Gánales a Regirock, Regice y Registeel el día de su evento", 100],
    ["ev-deoxys", 386, "Vuelve a tu planeta", "Gánale a Deoxys el día de su evento", 100], ["ev-lati", 380, "Asunto de familia", "Gánales a Latias y Latios el día de su evento", 100], ["ev-dialga", 483, "En hora", "Gánale a Dialga el día de su evento", 100],
    ["ev-palkia", 484, "Haz sitio", "Gánale a Palkia el día de su evento", 100], ["ev-giratina", 487, "Todo del revés", "Gánale a Giratina el día de su evento", 100], ["ev-lagos", 481, "De lago en lago", "Gánales a Uxie, Mesprit y Azelf el día de su evento", 100],
    ["ev-cresselia", 488, "Dulces sueños", "Gánale a Cresselia el día de su evento", 100], ["ev-manaphy", 490, "Salta como un delfín", "Gánale a Manaphy el día de su evento", 100], ["ev-heatran", 485, "Me he quemado la lengua", "Gánale a Heatran el día de su evento", 100],
    ["ev-regigigas", 486, "Perdona, sigue durmiendo", "Gánale a Regigigas el día de su evento", 100],
    ["cazador", 250, "Cazador de leyendas", "Gana tres eventos distintos", 150, (c) => c.eventos >= 3], ["cazatodo", 493, "No me queda ni uno", "Gana todos los eventos", 500, (c) => c.eventos >= CUANTOS_EV]]],
  ["Contra otras personas", [
    ["gente1", 57, "No era tan bueno", "Tumba a todo el equipo de otra persona", 25],
    ["gente10", 68, "Que pase el siguiente", "Tumba al equipo entero de otra persona diez veces", 120]]],
  ["Los otros modos", [
    ["sinjuicio", 175, "Aquí no ha pasado nada", "Gana en modo Llorón", 5, (c) => c.ganados.lloron >= 1],
    ["normal", 407, "Esto ya es otra cosa", "Gana en modo Normal", 20, (c) => conTodos(c, "normal") >= 1],
    ["azar", 132, "Con lo que salga", "Gana en modo Aleatorio", 15, (c) => conTodos(c, "aleatorio") >= 1],
    ["cuatromodos", 133, "De todo un poco", "Acaba un combate en los tres modos", 10, (c) => ["tope", "aleatorio", "normal"].every((m) => c.modos.has(m))],
    ["pleno", 493, "Pleno", "Gana en los tres modos", 100, (c) => ["tope", "aleatorio", "normal"].every((m) => conTodos(c, m))],
    ["otrodia", 251, "Yo esto ya lo he vivido", "Gana con el equipo de un día anterior", 25],
    ["bidoofgana", 399, "Bidoof es god tier", "Gana un reto con un Bidoof en el equipo, o pásate La Ruta con uno vivo", 40],
    ["moco", 317, "Respeto para Moco", "Gana un reto con un Swalot en el equipo, o pásate La Ruta con uno vivo", 40],
    ["quiereme", 370, "Quiéreme, ámame", "Gana un reto con un Luvdisc en el equipo, o pásate La Ruta con uno vivo", 40],
    ["sinsentido", 201, "No tiene ningún tipo de sentido", "Gana con un Magikarp, un Unown o un Wynaut en el equipo", 60],
    ["canas", 57, "Me los he merendado a los tres", "Gánales a Cintia, a Rojo y a Máximo en modo Normal", 80, (c) => [c.ganados, c.ganados2, c.ganados3].every((g) => g.normal >= 1)],
    ["azar5", 137, "Suerte no es", "Gana cinco retos en modo Aleatorio, uno por rival y día", 40, (c) => conTodos(c, "aleatorio") >= 5],
    ["normal5", 376, "Con cabeza", "Gana cinco retos en modo Normal, uno por rival y día", 60, (c) => conTodos(c, "normal") >= 5],
    ["lloron7", 113, "Le has cogido el gusto", "Gana siete días en modo Llorón", 20, (c) => c.ganados.lloron >= 7]]],
  ["Cabezonería", [
    ["diez", 129, "Salpicadura", "Pierde 10 combates", 5, (c) => c.derrotas >= 10],
    ["cincuenta", 185, "Y sigues", "Pierde 50 combates", 20, (c) => c.derrotas >= 50],
    ["cien", 130, "Ya es personal", "Pierde 100 combates", 40, (c) => c.derrotas >= 100],
    ["quinientas", 143, "¿Tú no duermes?", "Pierde 500 combates", 150, (c) => c.derrotas >= 500],
    ["mil", 366, "Mil palizas en el cuerpo", "Pierde 1.000 combates", 300, (c) => c.derrotas >= 1000],
    ["dosmil", 143, "Me levanto siempre", "Pierde 2.500 combates", 600, (c) => c.derrotas >= 2500],
    ["cabezon", 213, "Cabezonería", "Gana en modo Renclot después de 50 intentos en un día", 60, (c) => c.cabezon]]],
  ["Volver cada día", [
    ["tresdias", 79, "Sin prisa", "Juega tres días distintos", 10, (c) => c.dias >= 3],
    ["semana", 483, "Semana completa", "Completa una racha de 7 días", 40, (c) => c.semanas >= 1],
    ["quincena", 324, "Constancia", "Juega 14 días distintos", 50, (c) => c.dias >= 14],
    ["mes", 389, "Echando raíces", "Juega 30 días distintos", 120, (c) => c.dias >= 30],
    ["cuatrosemanas", 487, "Mes de locos", "Completa cuatro rachas de 7 días", 200, (c) => c.semanas >= 4],
    ["cana", 66, "Vamos a darle un poquito de caña", "Pierde 10 combates en un día", 10, (c) => c.diaMalo >= 10],
    ["meloco", 54, "Me vuelvo loco", "Acaba un combate contra los tres el mismo día", 25, (c) => c.losTres],
    ["ciendias", 384, "Cien días aquí metido", "Juega 100 días distintos", 400, (c) => c.dias >= 100],
    ["arrimo", 417, "Arrimar el hombro", "Llévate el premio de una meta de palizas", 15, (c) => c.metas.size >= 1]]],
  ["Cosas que pasan", [
    ["barrida", 373, "Barrida", "Túmbale tres con el mismo Pokémon", 15],
    ["solo", 248, "Para qué quiero seis", "Túmbale cinco con el mismo Pokémon", 70],
    ["milagro", 202, "De milagro", "Gana con uno solo en pie", 25],
    ["hilo", 292, "Con un hilo de vida", "Gana con uno solo en pie y a menos del 10 % de vida", 50],
    ["intocable", 242, "Ni un rasguño", "Gana sin perder a ninguno", 80],
    ["rapida", 101, "Tengo prisa", "Gana en 12 turnos o menos", 40],
    ["maraton", 324, "¿Pero esto cuándo acaba?", "Aguanta 40 turnos en un combate", 25],
    ["visto", 63, "Visto y no visto", "Pierde en 7 turnos o menos", 5],
    ["cero", 191, "Con buena intención", "Pierde sin tumbarle ninguno", 5],
    ["juntos", 101, "Nos vamos todos", "Que tu último Pokémon y el suyo caigan a la vez", 60],
    ["gible", 443, "Ya nos conocemos", "Que Garchomp te tumbe a cuatro", 10],
    ["flor", 406, "Alergia a las flores", "Que Roserade te tumbe a tres", 10],
    ["bebe", 172, "Que crezca cuando quiera", "Gana con uno sin evolucionar en pie", 25],
    ["clones", 132, "Todos cortados igual", "Gana con tres del mismo tipo en el equipo", 20],
    ["durisima", 292, "La vida es durísima", "Pierde y que al último le quede menos de un 10 % de vida", 30],
    ["critico", 53, "No me metas un crítico", "Que te metan tres críticos en un combate", 15],
    ["calma", 143, "Calma todo el mundo", "Gana con uno solo cuando al rival aún le quedaban tres", 100],
    ["nidecona", 183, "¿Que me mata? Ni de coña", "Gana con uno en pie a 5 PS o menos", 60],
    ["locura", 101, "Hermano, qué locura", "Gana en 8 turnos o menos", 90],
    ["despacio", 79, "Con toda la calma del mundo", "Gana un combate de 60 turnos o más", 50],
    ["mania", 471, "Hasta el tiempo me tiene manía", "Que el granizo o la arena rematen a uno de los tuyos", 10],
    ["epoca", 25, "En mi época había 151", "Gana con cinco o más de Kanto en el equipo", 30],
    ["duelo", 57, "Duelo ganado", "Gana con el equipo de un amigo", 15]]],
  ["Presumir", [
    ["cuenta", 233, "Con papeles", "Crea tu cuenta", 10],
    ["estreno", 235, "De estreno", "Compra algo en la tienda", 5, (c) => c.compradas >= 1],
    ["blanco", 350, "De punta en blanco", "Lleva skin, banda, Ball y título, y que ninguno sea de los de serie", 20, (c) => c.completo],
    ["armario", 441, "No cabe en el armario", "Ten 10 skins", 40, (c) => c.cuantos("s") >= 10],
    ["armario25", 429, "¿Y esto dónde lo meto?", "Ten 25 skins", 120, (c) => c.cuantos("s") >= 25],
    ["bandas10", 352, "Cada día de un color", "Ten 10 bandas", 50, (c) => c.cuantos("b") >= 10],
    ["balls10", 101, "Tengo para capturarlos a todos", "Ten 10 Poké Balls", 60, (c) => c.cuantos("p") >= 10],
    ["medio", 53, "Lo quiero todo", "Consigue 50 logros", 200, (c) => c.logros.size >= 50],
    ["cienlogros", 385, "Historia de esta página", "Consigue 100 logros", 500, (c) => c.logros.size >= 100]]],
  ["Secretos", [
    ["noche", 164, "A estas horas", "Acaba un combate entre las 2 y las 6 de la mañana", 15, null, 1],
    ["mala", 359, "Día para no salir de casa", "Pierde 25 combates el mismo día", 15, (c) => c.malDia, 1],
    ["fosil", 142, "De museo", "Gana con un fósil en el equipo", 25, null, 1],
    ["siesta", 143, "¿Y la siesta?", "Acaba un combate entre las tres y media y las cuatro de la tarde", 10, null, 1],
    ["directo", 137, "Y yo en directo, hablando solo", "Acaba un combate entre las seis y las siete de la tarde", 15, null, 1],
    ["uvas", 420, "Con las uvas en la boca", "Acaba un combate entre las doce menos cuarto y las doce y cuarto en Nochevieja", 40, null, 1],
    ["resaca", 327, "¿Tú no estabas de resaca?", "Acaba un combate el 1 de enero antes de las 12 de la mañana", 25, null, 1]]],
  // siempre el último: mira que estén todos los demás (30/12, Pau: «para alguien que consiga TODOS»)
  ["Todo", [
    ["todo", 493, "Y ahora qué hago yo", "Consigue todos los demás logros, los secretos y los de eventos también", 1000, (c) => LOGROS.every((l) => l.id === "todo" || DEL_LLORON.test(l.id) || c.logros.has(l.id))]]],
];
const DEL_LLORON = /^(sinjuicio|lloron7)$/;      // ese modo ya no está
const LOGROS = GRUPOS.flatMap(([g, l]) => l.map(([id, e, n, que, pb, si, x]) => ({ id, e, n, que, pb, si, x, g }))), LOGRO = new Map(LOGROS.map((l) => [l.id, l]));
const FOSILES = new Set([139, 141, 142, 346, 348, 409, 411]);
const CUANTOS_EV = LOGROS.filter((l) => l.id.startsWith("ev-")).length, vecesRuta = (r) => { try { return JSON.parse(ALMACEN.getItem("reto-ruta-mejor13-" + r)).gana || 0; } catch (e) { return 0; } };
// Lo que solo se sabe con el combate delante
function logrosDelCombate(R, gano) {
  const r = resumenCombate(R), mios = R.b.sides[0].pokemon, vivos = mios.filter((p) => !p.fainted), serio = P.modo !== "lloron", ids = [], si = (id, v) => v && ids.push(id), h = new Date().getHours();
  const tumbo = (n) => { const o = r.verdugos.find((v) => v.n === n); return o ? o.ko : 0; };
  si("barrida", r.mejor && r.mejor.ko >= 3); si("solo", r.mejor && r.mejor.ko >= 5); si("maraton", r.turnos >= 40); si("noche", h >= 2 && h < 6);
  const D = new Date(), md = (D.getMonth() + 1) * 100 + D.getDate(), mi = h * 60 + D.getMinutes(); si("uvas", (md === 1231 && mi >= 1425) || (md === 101 && mi < 15)); si("resaca", md === 101 && mi >= 15 && h < 12); si("siesta", mi >= 930 && mi < 960); si("directo", h === 18);
  const log = R.b.log || [], caen = [0, 0]; let apuro = false; for (const l of log) { const x = /^\|faint\|p([12])/.exec(l); if (x) { caen[x[1] - 1]++; if (caen[0] === mios.length - 1 && 6 - caen[1] >= 3) apuro = true; } }
  si("critico", log.filter((l) => /^\|-crit\|p1/.test(l)).length >= 3); si("mania", log.some((l) => /^\|-damage\|p1[^|]*\|0 fnt\|\[from\] ?(Hail|Sandstorm)/i.test(l)));
  si("gible", tumbo("Garchomp") >= 4); si("flor", tumbo("Roserade") >= 3); si("chispa", numRival(P.modo) === 2 && tumbo("Pikachu") >= 4); si("garra", numRival(P.modo) === 3 && tumbo("Metagross") >= 4);
  if (gano) {
    si("milagro", vivos.length === 1); si("hilo", vivos.length === 1 && vivos[0].hp / vivos[0].maxhp < 0.1); si("intocable", serio && vivos.length === mios.length);
    si("rapida", serio && r.turnos <= 12); si("fosil", serio && mios.some((p) => FOSILES.has(p.baseSpecies.num))); si("duelo", !!colega() && conSuEquipo()); si("otrodia", deAntes()); const hay = (...n) => mios.some((p) => n.includes(p.baseSpecies.num));
    si("calma", apuro && mios.length === 6); si("nidecona", vivos.some((p) => p.hp <= 5)); si("locura", serio && r.turnos <= 8); si("despacio", r.turnos >= 60); si("epoca", mios.filter((p) => p.baseSpecies.num <= 151).length >= 5);
    si("bidoofgana", hay(399)); si("moco", hay(317)); si("quiereme", hay(370)); si("sinsentido", hay(129, 201, 360));
    si("bebe", vivos.some((p) => p.baseSpecies.nfe)); const ts = {}; mios.forEach((p) => p.baseSpecies.types.forEach((t) => (ts[t] = (ts[t] || 0) + 1))); si("clones", serio && Object.values(ts).some((n) => n >= 3));
  } else { si("visto", r.turnos <= 7); si("cero", !r.tumbados); si("juntos", r.tumbados === 6); const u = R.b.sides[1].pokemon.filter((p) => !p.fainted); si("durisima", u.length === 1 && u[0].hp / u[0].maxhp < 0.1); }
  return ids;
}

// Qué da cada logro, además de PB: sale del catálogo, para no apuntarlo dos veces
const REGALA = new Map(); for (const o of COSA.values()) for (const q of [o.p && o.p.l, o.p && o.p.l2]) if (q && !/^s9[56]$/.test(o.k + o.id)) REGALA.set(q, [...(REGALA.get(q) || []), o]);
const deRival = (c, r) => (r > 1 ? c["ganados" + r] : c.ganados), conTodos = (c, m) => LOS_TRES.reduce((n, r) => n + (deRival(c, r)[m] || 0), 0);
// Por dónde vas en los que se cuentan: [llevas, hacen falta]
const PROGRESO = { diez: ["derrotas", 10], cincuenta: ["derrotas", 50], cien: ["derrotas", 100], quinientas: ["derrotas", 500], mil: ["derrotas", 1000], dosmil: ["derrotas", 2500], cienlogros: [(c) => c.logros.size, 100], treinta: [(c) => LOS_TRES.reduce((n, r) => n + deRival(c, r).tope, 0), 30], durocuatro: [(c) => RUTAS_ORDEN.filter((r) => c.logros.has("duro" + r)).length, 4], tresdias: ["dias", 3], quincena: ["dias", 14], mes: ["dias", 30], ciendias: ["dias", 100], cuatrosemanas: ["semanas", 4], cana: ["diaMalo", 10], cazador: ["eventos", 3], cazatodo: ["eventos", CUANTOS_EV], rutahoenn5: [() => vecesRuta("hoenn"), 5], todo: [(c) => LOGROS.filter((l) => l.id !== "todo" && !DEL_LLORON.test(l.id) && c.logros.has(l.id)).length, LOGROS.filter((l) => l.id !== "todo" && !DEL_LLORON.test(l.id)).length],
  ...Object.fromEntries(["", "2", "3"].flatMap((r) => [["una", 1], ["tres", 3], ["cuatro", 4], ["cinco", 5]].map(([id, n]) => [id + r, ["mejorTope" + r, n]]))),
  tresreyes: [(c) => c.ganados.tope, 3], sietereyes: [(c) => c.ganados.tope, 7], trescimas: [(c) => c.ganados2.tope, 3], sietecimas: [(c) => c.ganados2.tope, 7], tresaceros: [(c) => c.ganados3.tope, 3], sieteaceros: [(c) => c.ganados3.tope, 7], azar5: [(c) => conTodos(c, "aleatorio"), 5], normal5: [(c) => conTodos(c, "normal"), 5],
  semana: [(c) => c.racha.dia, 7], armario: [(c) => c.cuantos("s"), 10], armario25: [(c) => c.cuantos("s"), 25], bandas10: [(c) => c.cuantos("b"), 10], balls10: [(c) => c.cuantos("p"), 10], medio: [(c) => c.logros.size, 50], sobrado: [(c) => c.enPie, 4], limpio: [(c) => c.enPie, 6],
  trio: [(c) => LOS_TRES.filter((r) => deRival(c, r).tope >= 1).length, 3], canas: [(c) => LOS_TRES.filter((r) => deRival(c, r).normal >= 1).length, 3], maestro: [(c) => LOS_TRES.reduce((n, r) => n + Math.min(3, deRival(c, r).tope), 0), 9], rutacuatro: [(c) => RUTAS_ORDEN.filter((r) => c.logros.has("ruta" + r)).length, 4] };
const vaDe = (id, c) => { const p = PROGRESO[id]; if (!p) return null; const n = Math.max(0, typeof p[0] === "function" ? p[0](c) : c[p[0]] || 0); return [Math.min(n, p[1]), p[1]]; };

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
const PREMIOS_SEMANA = [["2026-12-18", 111, "Iris"], ["2026-12-27", 112, "Lance"], ["2027-01-03", "gloria", "la Gloria Ball"]];      // un número, una skin; un nombre, una Ball (30/12, Pau: la Gloria Ball, solo para el ranking semanal)
const premioClave = (s) => (typeof s === "number" ? "s" : "p") + s, premioDibujo = (s, z) => (typeof s === "number" ? ent(s, z) : ballDe(s)), teLlevas = (s, n) => (typeof s === "number" ? "a " : "") + n;
const porEstrenar = (id) => PREMIOS_SEMANA.some(([d, s]) => String(s) === String(id) && (!hoy || hoy < d));      // 22/12 (Pau): el premio que viene no se ve en la tienda hasta que empieza su semana
const premioSemana = (s) => PREMIOS_SEMANA.filter(([d]) => d <= s.slice(0, 10)).pop() || PREMIOS_SEMANA[0];
const ganadas1 = (quien) => [...campeonesSemanas()].filter(([, top]) => top[0] && top[0][0] === quien).map(([s]) => s);      // semanas en que quedó 1.º
// La corona junto al nombre: el 1.º de la semana pasada en Renclot y en Aleatorio, hasta el domingo siguiente
let CORONAS = null, CORONAS_DE = null, CORONAS_HOY = "";
function conCorona(quien) {
  if (!VIVO || !VIVO.campeones || !hoy || semanaDe(hoy) === PRIMERA_SEMANA) return false; const de = VIVO;      // solo con la foto fija del servidor
  if (CORONAS_DE !== de || CORONAS_HOY !== hoy) { const s = semanaDe(masDias(semanaDe(hoy), -1)), c = campeonesSemanas(); CORONAS = new Set([s, s + "|tope", s + "|tope2", s + "|aleatorio2", s + "|tope3", s + "|aleatorio3", s + "|rival"].map((k) => c.get(k)).filter((t) => t && t[0]).map((t) => t[0][0])); CORONAS_DE = de; CORONAS_HOY = hoy; }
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
  for (let s = PRIMERA_SEMANA; acabada(s); s = finSemana(s)) { for (const mt of ["tope", "tope2", "tope3"]) { const top = semanaTope(s, false, mt).todos.filter((r) => r.w).slice(0, 3); if (top.length) CAMPEONES.set(s + "|" + mt, top.map((r) => [r.quien, r.w])); } }      // 22/12 (Pau): y los de Renclot
  CAMPEONES_DE = RANKING; return CAMPEONES;
}
function clubDe(filas, mio, quien) {
  const hechos = new Set(), compras = new Set(), pb = {}; let lleva = {};
  const puesto = (t) => Object.fromEntries(t.split(".").filter((x) => COSA.has(x)).map((x) => [x[0], x.slice(1)]));
  const suelto = (e) => { const q = PB_ES.exec(e); if (q) { if (PB_DIA[q[1]]) pb[q[1]] = Math.max(pb[q[1]] || 0, +q[2]); return; } const x = /^(compra|lleva|logro)-(.+)$/.exec(e); if (!x) return; if (x[1] === "compra") compras.add(x[2]); else if (x[1] === "logro") hechos.add(x[2]); else lleva = puesto(x[2]); };
  const dias = casillas(filas, suelto);
  if (mio) {
    for (const [f, d] of Object.entries(mio.dias)) for (const [m, x] of Object.entries(d)) {
      const c = enDia(dias, f, m); if (x.v && !c.v) c.iv = x.iv;
      c.i = Math.max(c.i, x.i); c.d = Math.max(c.d, x.d); c.m = Math.max(c.m, x.m); c.v = c.v || x.v; c.z = c.z || x.z || 0; c.w = Math.max(c.w, x.w || 0);
    }
    mio.otros.forEach(suelto); if (mio.lleva) lleva = puesto(mio.lleva);
  }
  const c = { derrotas: 0, mejorTope: 0, ganados: { tope: 0, normal: 0, aleatorio: 0, lloron: 0 }, ganados2: { tope: 0, normal: 0, aleatorio: 0 }, mejorTope2: 0, ganados3: { tope: 0, normal: 0, aleatorio: 0 }, mejorTope3: 0, enPie: 0, antes: { dias: 0, tope: 0, logros: 0, nuevos: 0 }, hechos, eventos: [...hechos].filter((h) => h.startsWith("ev-")).length, diaMalo: 0, losTres: false, modos: new Set(), dias: 0, semanas: 0, compradas: 0, logros: new Set(), metas: new Set(), pb, puntos: Object.values(pb).reduce((n, x) => n + x, 0), gastado: 0 };
  c.antes.nuevos = c.puntos; const jugados = [];
  c.campeon = 0; c.podio = 0; c.premios = new Set(quien && typeof RANKING !== "undefined" ? ganadas1(quien).map((s) => String(premioSemana(s)[1])) : []);
  if (quien && typeof RANKING !== "undefined") for (const top of campeonesSemanas().values()) { const k = top.findIndex(([q]) => q === quien); if (k === 0) c.campeon++; if (k >= 0) c.podio++; }
  for (const [f, d] of dias) {
    let hoyD = 0, acabado = false; const acabados = new Set();
    for (const [m, x] of Object.entries(d)) { if (!PB_MODO[m]) continue;
      if (x.d || x.v || x.m >= 0) { acabado = true; acabados.add(numRival(m)); c.modos.add(baseDe(m)); }
      if (baseDe(m) === "tope" && x.v) c.enPie = Math.max(c.enPie, x.z || 0);
      hoyD += x.d; if (x.v) (numRival(m) > 1 ? c["ganados" + numRival(m)] : c.ganados)[baseDe(m)]++;
      const era = PB_ANTES[m] || [0, 0]; c.antes.nuevos += (PB_MODO[m][0] - era[0]) * Math.max(0, x.m) + (PB_MODO[m][1] - era[1]) * x.v + (PB_ANTES[m] ? 0 : baseDe(m) === "aleatorio" ? PB_REPE * Math.min(10, Math.max(0, x.w - 1)) : 0);
      c.puntos += PB_MODO[m][0] * Math.max(0, x.m) + PB_MODO[m][1] * x.v + (baseDe(m) === "aleatorio" ? PB_REPE * Math.min(10, Math.max(0, x.w - 1)) : 0);
    }
    for (const r of LOS_NUEVOS) if (acabados.has(r)) c["dias" + r] = (c["dias" + r] || 0) + 1; if (LOS_TRES.every((r) => (d[claveRival("tope", r)] || {}).v)) c.triple = true;
    c.derrotas += hoyD; c.diaMalo = Math.max(c.diaMalo, hoyD); if (LOS_TRES.every((r) => acabados.has(r))) c.losTres = true; if (hoyD >= 25) c.malDia = true;
    for (const r of LOS_NUEVOS) { const t = d["tope" + r]; if (!t) continue; c["mejorTope" + r] = Math.max(c["mejorTope" + r], t.m); if (t.v && t.iv === 1) c["aLaPrimera" + r] = true; if (t.v && t.iv >= 50) c.cabezon = true; }
    if (d.tope) { c.mejorTope = Math.max(c.mejorTope, d.tope.m); if (d.tope.v && d.tope.iv === 1) c.aLaPrimera = true; if (d.tope.v && d.tope.iv >= 50) c.cabezon = true; }
    const n = numDia(f); if (f < METAS_DESDE) { if (acabado) c.antes.dias++; if (d.tope && d.tope.v) c.antes.tope++; } if (acabado) { c.dias++; if (n) jugados.push(n); if (f < METAS_DESDE) { if (metaHecha(f)) for (const s of (premioDe(n) || [[]])[0]) c.metas.add(s); } else for (const h of METAS.hechas) if (f >= h.de && f <= h.a) c.metas.add(premioMeta(h.k)[0][0]); }
  }
  for (const h of hechos) if (h.startsWith("hito-")) c.metas.add(premioMeta(+h.slice(5))[0][0]); else if (h.startsWith("meta-") && h.slice(5) < METAS_DESDE && metaHecha(h.slice(5))) for (const s of (premioDe(numDia(h.slice(5))) || [[]])[0]) c.metas.add(s);
  // la racha: días del reto seguidos (si un día no hubo reto, no se rompe); del 7 se vuelve al 1
  jugados.sort((a, b) => a - b); let pos = 0, seguidos = 0; c.mejorRacha = 0;
  jugados.forEach((n, k) => { const sigue = k && n === jugados[k - 1] + 1; pos = sigue ? pos % 7 + 1 : 1; seguidos = sigue ? seguidos + 1 : 1; c.mejorRacha = Math.max(c.mejorRacha, seguidos); c.puntos += PREMIO_RACHA[pos - 1]; c.antes.nuevos += PREMIO_RACHA[pos - 1] - RACHA_ANTES[pos - 1]; if (pos === 7) c.semanas++; });
  const ultimo = jugados[jugados.length - 1], D = DIA ? DIA.dia : NaN, hechoHoy = ultimo === D;      // 27/12: al aceptar un reto, el combate puede empezar antes de que llegue el equipo del día
  c.racha = { hechoHoy, dia: hechoHoy || ultimo === D - 1 ? pos : 0, seguidos: hechoHoy || ultimo === D - 1 ? seguidos : 0 };                                // en qué día de la racha vas
  if (!hechoHoy && c.racha.dia === 7) c.racha.dia = 0;
  const cumple = () => { for (const l of LOGROS) if (!c.logros.has(l.id) && (l.si ? l.si(c) : hechos.has(l.id))) { c.logros.add(l.id); c.puntos += l.pb; if (LOGROS_ANTES.has(l.id)) c.antes.logros++; else c.antes.nuevos += l.pb; } };
  const suyas = new Set(); c.completo = false;
  c.tiene = (x) => { const o = COSA.get(x); return !!o && (o.p === 0 || suyas.has(x) || (typeof o.p === "object" && !!o.p.si(c)) || (!!DE_ANTES[x] && !!DE_ANTES[x](c))); };
  c.cuantos = (k) => CATALOGO[k].filter(([id]) => c.tiene(k + id)).length;
  cumple();
  // 31/12: primero, lo que ya te llegaba con los PB de siempre; después, lo que dan los nuevos. Si no, entraba antes una compra vieja más cara y te quedabas sin lo que ya tenías
  let gastadoAntes = 0; for (const nuevos of [false, true]) for (let otra = true; otra;) {                       // solo valen las compras que le llegan con sus puntos
    otra = false;
    for (const x of compras) { const o = COSA.get(x), y = o && (PRECIO_ANTES.get(x) || costo(o)); if (o && costo(o) > 0 && !suyas.has(x) && (nuevos ? c.gastado + costo(o) <= c.puntos : gastadoAntes + y <= c.puntos - c.antes.nuevos)) { suyas.add(x); gastadoAntes += y; c.gastado += costo(o); c.compradas++; otra = true; } }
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
  if (f) for (const x of f.evento.slice(13).split(".")) if (COSA.has(x) && (!/^(s111|s112|pgloria|t31|t32)$/.test(x) || (x[0] !== "t" ? ganadas1(quien).some((s) => premioClave(premioSemana(s)[1]) === x) : [...campeonesSemanas().values()].some((top) => top.slice(0, x === "t32" ? 3 : 1).some(([q]) => q === quien))))) v[x[0]] = x.slice(1);
  if (!v.s) v.s = deSerie(quien); return { lleva: v };
}
// Cada cosa que se apunta en el registro desde rapido_ui.js pasa antes por aquí
const enRegistro = (modo) => ((casillas(FILAS_DE.get(idJugador()) || []).get(hoy) || {})[modo] || {}).w || 0;      // lo que hayas ganado hoy en otro aparato
// 30/12 (Pau): toda partida acabada suma a las palizas. Aquí, las que no apunta nadie más: La Ruta, los combates entre personas y volver a ganar.
// Con «manda» en falso solo se guarda que hoy has jugado, para el premio del día (los retos y los días anteriores ya se apuntan ellos).
function sumaPartida(manda = true) { if (!RAPIDO_ABIERTO) return; if (typeof sumaMia === "function") sumaMia(false); if (manda) registrar("rapido-derrota", "suma"); if (hoy) apuntaClub("logro-meta-" + hoy); }
function apuntaMio(evento, modo) {
  if (!PB_MODO[modo]) return;
  const m = loMio(), d = (m.dias[hoy] = m.dias[hoy] || {}), c = (d[modo] = d[modo] || vacio()), x = /-([0-6])$/.exec(evento);
  if (evento === "intento") c.i++; else if (evento === "victoria") { if (c.v && !c.w) c.w = 1; if (!c.v) c.iv = Math.max(intentosHoy("rapido-" + modo), c.i); c.v = 1; c.m = 6; c.w = Math.max(c.w || 0, enRegistro(modo)) + 1; } else if (evento.startsWith("derrota")) { c.d++; c.m = Math.max(c.m, x ? +x[1] : -1); } else if (evento.startsWith("vivos-")) c.z = c.z || +evento.slice(6);
  guardaMio(m);
}
const teFaltan = (n) => `Te ${n === 1 ? "falta" : "faltan"} ${miles(n)} PB`;
// Lo que falta por mandar se queda en m.faltan hasta que tenga nombre; de los cambios de ropa solo se manda el último
let envio = 0;
function apuntaClub(evento) {
  const m = loMio(), ropa = evento.startsWith("lleva-"); if (!ropa && m.otros.includes(evento)) return;
  m.faltan = (m.faltan || []).filter((x) => !ropa || !x.startsWith("lleva-")).concat(evento);
  if (ropa) { m.lleva = evento.slice(6); m.t = Date.now(); } else m.otros.push(evento);
  guardaMio(m); clearTimeout(envio); envio = setTimeout(mandarClub, 5000);
}
function ganaPB(clase, n) {      // devuelve lo que te llevas de verdad, con el tope del día
  if (!RAPIDO_ABIERTO || !hoy) return 0; let d; try { d = JSON.parse(ALMACEN.getItem("reto-pb-hoy")); } catch (e) {} if (!d || d.f !== hoy) d = { f: hoy };
  n = Math.min(n, PB_DIA[clase] - (d[clase] || 0)); if (n <= 0) return 0; const e = `pb-${clase}-${(miClub().pb[clase] || 0) + n}`, otra = (x) => !x.startsWith(`pb-${clase}-`), m = loMio();
  d[clase] = (d[clase] || 0) + n; ALMACEN.setItem("reto-pb-hoy", JSON.stringify(d)); m.otros = m.otros.filter(otra).concat(e); m.faltan = (m.faltan || []).filter(otra).concat(e); guardaMio(m); clearTimeout(envio); envio = setTimeout(mandarClub, 5000); verClub(); return n;
}
const lineaPB = (n) => (n > 0 ? `<p class="pb-gana"><b>+${miles(n)} PB</b><span>Tienes ${miles(miClub().saldo)}.</span></p>` : "");
function mandarClub() {
  if (!RAPIDO_ABIERTO || !nombreGuardado()) return;
  const m = loMio(), van = m.faltan || []; if (!van.length) return;
  m.faltan = []; guardaMio(m); van.forEach((e) => registrar("rapido-" + e, "club"));
}
addEventListener("pagehide", mandarClub);

// Al acabar un combate: cuánto te llevas
// Los de fuera de los retos (La Ruta, los combates entre personas): apunta los que falten y devuelve los nuevos
function logrosAparte(ids) { const antes = miClub().logros; ids.filter((id) => !antes.has(id)).forEach((id) => apuntaClub("logro-" + id)); const l = [...miClub().logros].filter((id) => !antes.has(id)).map((id) => LOGRO.get(id)); if (l.length) verClub(); return l; }
function premioDelCombate(antes, R, gano) {
  logrosDelCombate(R, gano).filter((id) => !antes.logros.has(id)).forEach((id) => apuntaClub("logro-" + id));
  const c = miClub(), logros = [...c.logros].filter((id) => !antes.logros.has(id)).map((id) => LOGRO.get(id)), racha = c.racha.hechoHoy && !antes.racha.hechoHoy ? PREMIO_RACHA[c.racha.dia - 1] : 0;
  verClub();
  return { total: c.puntos - antes.puntos, saldo: c.saldo, logros, racha, dia: c.racha.dia, combate: c.puntos - antes.puntos - racha - logros.reduce((n, l) => n + l.pb, 0) };
}
function cartelPremio(p, oferta = "") {
  if (!p) return oferta;
  const x = cosaMeta(), falta = x && x.p > 0 ? x.p - p.saldo : 0, partes = [p.racha ? `Racha: ${p.racha}` : "", p.combate ? `Combate: ${p.combate}` : "", p.logros.length ? `Logros: ${miles(p.logros.reduce((n, l) => n + l.pb, 0))}` : ""].filter(Boolean).join(". ");
  const meta = x ? (falta > 0 ? `${teFaltan(falta)} para ${suNombre(x)}.` : `Ya te llega para ${suNombre(x)}.`) : "", ver = p.logros.slice(0, 1), mas = p.logros.length - ver.length;
  if (!p.total) return `${meta ? `<p class="r-premio r-meta">${meta}</p>` : ""}${oferta}`;
  return `<div class="r-premio"><p><b>+${miles(p.total)} PB</b><span>${partes}.${meta ? ` ${meta}` : ` Tienes ${miles(p.saldo)}.`}</span></p>
    ${typeof medallas === "function" ? medallas(p.logros) : ""}${oferta}</div>`;
}

// ---------- dibujos ----------
const ent = (s, z = 2, clase = "") => `<i class="ent ${clase}" style="--z:${z};--c:${s % 15};--f:${Math.floor(s / 15)};--a:${ALTO[s]}"></i>`;
// 30/12 (Pau: «que tengan mucha importancia»): las épicas y las legendarias se mueven (reto_rojo/bandas.py vivas). Quien pide menos movimiento, la quieta
const QUIETO = matchMedia("(prefers-reduced-motion: reduce)"), banda = (b) => `background-image:url(img/club/${b}.${!QUIETO.matches && COSA.has("b" + b) && raroDe(COSA.get("b" + b)) > 1 ? "webp" : "png"}?v=3121p)`;
addEventListener("error", (e) => { if (e.target.matches && e.target.matches("img.bola, .bolas img, .corona")) e.target.style.visibility = "hidden"; }, true);      // 22/12: si una Ball no carga, hueco y no el icono de imagen rota
const ballDe = (p) => `<img class="bola" src="img/club/ball_${p}.webp" alt="">`;
const tituloDe = (t) => (t && t !== "0" ? COSA.get("t" + t).n : ""), tituloHtml = (t) => (tituloDe(t) ? `<em class="tplaca mini pl${rareza(t)}">${tituloDe(t)}</em>` : "");
const colorDe = (v) => (COLORES[v.n] ? "nc-" + v.n : "");
let HOJA;
// En cada modo, cómo vas hoy o lo que puedes ganar (solo si ya has jugado algo)
function verModos(c) {
  for (const i of document.querySelectorAll("input[name=rmodo]")) {
    const m = conRival(i.value), d = (loMio().dias[hoy] || {})[m], s = i.nextElementSibling; let e = s.querySelector("small"); if (!e) s.append(e = document.createElement("small"));
    e.hidden = !c.dias; e.textContent = !d || (!d.v && d.m < 0) ? `Hoy sin jugar. Hasta ${6 * PB_MODO[m][0] + PB_MODO[m][1]} PB` : d.v ? (baseDe(m) === "aleatorio" && d.w > 1 ? `Hoy le has ganado ${d.w} veces` : "Hoy ya le has ganado") : `Hoy llevas ${d.m} de 6`;
  }
  if (typeof pintaModoQue === "function") pintaModoQue();
}
const vestirBoton = () => { const v = miClub().lleva; $("rk-viste").innerHTML = `<span class="cara" aria-hidden="true">${ent(+v.s, 2)}</span><span>Personalizar mi entrenador</span>`; };      // junto al ranking (Pau, 17/12)
const hojaEnt = () => HOJA || (HOJA = new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = "img/club/frente.webp?v=3121p"; }));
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
// 30/12 (Pau): la tienda, por generaciones: la del juego en que salió cada clase, cada Ball y el sitio de cada banda (comprobado en WikiDex)
const POR_GEN = { s: { 1: "159 163 164 2 3 4 5 6 9 11 14 24 25 30 34 36 41 46 49 50 51 53 54 57 112 121 122 123 124 128 131 133 134 119 149 150 151 152 153 154 155", 2: "157 158 160 8 20 21 38 52 56 60 61 125 127 105 106 141 142 143 144 145 146 147 148", 3: "224 225 226 227 165 166 167 168 169 170 171 172 173 174 175 176 177 178 179 180 181 182 183 184 185 186 187 188 189 190 191 192 193 194 195 196 197 198 199 200 201 202 203 204 205 206 207 208 209 210 211 212 213 214 215 216 217 218 219 220 221 222 223 7 10 16 17 23 28 29 31 32 33 37 39 40 48 80 120", 5: "107 108 109 110 111" },
  p: { 1: "poke super ultra safari master", 2: "rapid nivel cebo peso amor amigo luna competi", 3: "honor nido malla buceo acopio turno lujo" }, b: { 1: "montemoon snorlax gengar electrode tauros charizard lapras aves mewtwo mew dragonite rojo2 nieve2 magikarp", 2: "ampharos sudowoodo wooper encinar lagofuria lugia hooh perros tyranitar", 3: "wailord ludicolo slaking flygon jirachi kyogre groudon rayquaza regis lati deoxys salamence metagross maximo meteoro swalot", 4: "articuno distorsion sala5 cintia luxray drifloon mamoswine bidoof shaymin garchomp darkrai cresselia dialga palkia giratina lagos heatran manaphy regigigas lucario arceus" } };
const genDe = (k, id) => { for (const [g, l] of Object.entries(POR_GEN[k])) if (l.split(" ").includes(id)) return +g; return k === "b" ? 0 : 4; };
const GENES = ["Para todas", "Primera generación", "Segunda generación", "Tercera generación", "Cuarta generación", "Quinta generación"], REGIONES = ["Lisas y paisajes", "Kanto", "Johto", "Hoenn", "Sinnoh"];
const GUARDADAS = new Set("95 96 72 86 87 88 90 91 92 93 94 97 99 100 101 102".split(" "));      // no se dan: solo las ve quien ya las tiene. 95 y 96 (León y Maya de viaje) son el mismo dibujo que 103 y 104
let genTienda = 0, ordenar = ALMACEN.getItem("reto-orden") || "gen", soloMias = false;
// Cuándo has conseguido cada cosa: se apunta la primera vez que se ve tuya; lo de antes, por el orden en que se guardó
function cuandoTuyo(c) {
  let q; try { q = JSON.parse(ALMACEN.getItem("reto-cuando")); } catch (e) {} const nuevo = !q, o = loMio().otros, t = Date.now(); q = q || {}; let toca = nuevo;
  for (const [k, x] of COSA) if (!(k in q) && c.tiene(k)) { q[k] = nuevo ? Math.max(o.indexOf("compra-" + k), x.p.l ? o.indexOf("logro-" + x.p.l) : -1, x.p === 0 ? -2 : -1) + 2 : t; toca = true; }
  if (toca) ALMACEN.setItem("reto-cuando", JSON.stringify(q)); return q;
}
const cosaMeta = () => (OBJETIVO[0] === "s" && GUARDADAS.has(OBJETIVO.slice(1)) ? null : COSA.get(OBJETIVO));
let vistaClub = "tienda", pestana = "s", queMiro = "";
function fichaCosa(x, c) {
  const key = x.k + x.id, mio = c.tiene(key), puesto = c.lleva[x.k] === x.id, especial = typeof x.p === "object";
  const dibujo = { s: () => ent(+x.id, 1), b: () => `<span class="muestra" style="${banda(x.id)}"></span>`, p: () => `<img src="img/club/ball_${x.id}.webp" alt="">`, t: () => (x.id === "0" ? "" : `<em class="ep${rareza(x.id)}">${EPICO[rareza(x.id)][0]}</em>`), n: () => "" }[x.k]();
  const pie = puesto ? "Puesto" : mio ? "Tuyo" : especial ? (typeof x.p.como === "function" ? x.p.como() : x.p.como) : `${miles(x.p)} PB`;
  return `<button type="button" data-cosa="${key}" class="ra${raroDe(x)} ${[mio ? "mio" : especial ? "cerrado" : c.saldo >= x.p ? "llega" : "", puesto ? "puesto" : "", queMiro === key ? "miro" : ""].join(" ")}" aria-pressed="${puesto}">${dibujo}<span class="co-t"><b class="${x.k === "n" && x.id !== "0" ? "nc-" + x.id : x.k === "t" && x.id !== "0" ? "ep" + rareza(x.id) : ""}">${x.n}</b><small>${pie}</small>${OBJETIVO === key && !mio ? "<small>Tu objetivo</small>" : ""}</span></button>`;
}
// ---------- un logro ----------
const ABIERTOS = new Set(); let verLogros = "temas";
document.addEventListener("toggle", (e) => { const g = e.target.dataset && e.target.dataset.grupo; if (g) ABIERTOS[e.target.open ? "add" : "delete"](g); }, true);
// Lo que te llevas además de los PB, con su dibujo
const premiosDe = (id) => { const l = REGALA.get(id) || [], n = l.filter((o) => o.k === "n"); return [...l.filter((o) => o.k !== "n"), ...(n.length ? [{ k: "n", id: "", n: "Tu nombre en color" }] : [])]; };
const dibujaPremio = (o) => `<span class="lo-da lo-${o.k}">${{ s: () => `<i class="lo-cara">${ent(+o.id, 1)}</i>`, b: () => `<i class="lo-banda" style="${banda(o.id)}"></i>`, p: () => ballDe(o.id), t: () => "", n: () => '<i class="lo-colores"></i>' }[o.k]()}<span>${o.k === "t" ? `<em class="tplaca mini pl${rareza(o.id)}">${o.n}</em>` : `<small>${{ s: "Skin", b: "Banda", p: "", n: "" }[o.k]}</small> ${o.n}`}</span></span>`;
function filaLogro(q, c) {
  const si = c.logros.has(q.id), oculto = q.x && !si, va = si || oculto ? null : vaDe(q.id, c), da = oculto ? [] : premiosDe(q.id);
  return `<li class="${si ? "si" : ""}${da.length ? " da" : ""}"><img src="${oculto ? "img/platino/ball.png" : sprite(q.e)}" alt="" loading="lazy" width="80" height="80"${oculto ? ' class="lo-oculto"' : ""}><div><b>${oculto ? "???" : q.n}</b><small>${oculto ? "Ya lo descubrirás" : q.que}</small>${va && va[1] > 1 ? `<span class="lo-va"><i class="barra-meta"><i style="width:${va[0] / va[1] * 100}%"></i></i><small>${miles(va[0])} de ${miles(va[1])}</small></span>` : ""}${da.length ? `<span class="lo-premios">${da.map(dibujaPremio).join("")}</span>` : ""}</div><span>${si ? "Hecho" : `+${miles(q.pb)} PB`}</span></li>`;
}
// ---------- los títulos: una placa por fila, y por rarezas ----------
let rarezaVer = -1;
function placaTitulo(o, c) {
  const key = "t" + o.id, mio = c.tiene(key), puesto = c.lleva.t === o.id, especial = typeof o.p === "object", r = rareza(o.id), va = !mio && especial && o.p.l ? vaDe(o.p.l, c) : null;
  return `<button type="button" data-cosa="${key}" class="ti ti${r} ${mio ? "mio" : especial ? "cerrado" : c.saldo >= o.p ? "llega" : ""}${puesto ? " puesto" : ""}${queMiro === key ? " miro" : ""}" aria-pressed="${puesto}"><em class="tplaca pl${o.id === "0" ? 0 : r}">${o.id === "0" ? "Sin título" : o.n}</em><small>${puesto ? "Puesto" : mio ? "Toca para ponértelo" : especial ? (typeof o.p.como === "function" ? o.p.como() : o.p.como) : `${miles(o.p)} PB`}</small>${va && va[1] > 1 ? `<span class="lo-va"><i class="barra-meta"><i style="width:${va[0] / va[1] * 100}%"></i></i><small>${miles(va[0])} de ${miles(va[1])}</small></span>` : ""}</button>`;
}
function verTitulos(l, c) {
  const n = (r) => l.filter((o) => o.id !== "0" && rareza(o.id) === r), hay = EPICO.map((_, r) => r).filter((r) => n(r).length), r0 = hay.includes(rarezaVer) ? rarezaVer : c.lleva.t !== "0" ? rareza(c.lleva.t) : hay[0], q = n(r0), mios = (x) => x.filter((o) => c.tiene("t" + o.id)).length;
  const mio = (o) => c.tiene("t" + o.id), monton = [["Tuyos", q.filter(mio).sort((x, y) => (c.lleva.t === y.id) - (c.lleva.t === x.id))], ["En venta", q.filter((o) => !soloMias && !mio(o) && typeof o.p === "number").sort((x, y) => x.p - y.p)], ["Se ganan jugando", q.filter((o) => !soloMias && !mio(o) && typeof o.p !== "number")]];
  return `<div class="ti-vista" style="${banda(c.lleva.b)}"><small>Así te ven en el ranking</small><b class="${colorDe(c.lleva)}">${esc(nombreGuardado() || "Tu nombre")}</b>${c.lleva.t !== "0" ? `<em class="tplaca pl${rareza(c.lleva.t)}">${tituloDe(c.lleva.t)}</em>` : '<em class="tplaca pl0">Sin título</em>'}</div>
    <div class="gens ti-rarezas" role="group" aria-label="Rareza">${hay.map((r) => `<button type="button" data-rareza="${r}" class="ra${r}" aria-pressed="${r === r0}">${EPICO[r][0]}<small>${mios(n(r))} de ${n(r).length}</small></button>`).join("")}</div>${monton.map(([n2, x]) => (x.length ? `<h3>${n2}</h3>${x.map((o) => placaTitulo(o, c)).join("")}` : "")).join("")}${c.lleva.t !== "0" ? placaTitulo(COSA.get("t0"), c) : ""}`;
}
let recienMia = "";      // lo que acabas de comprar: se queda un momento a la vista
function verClub() {
  if (!DIA) return;
  const c = miClub(), v = c.lleva, nombre = nombreGuardado(), x = COSA.get(queMiro), meta = cosaMeta();
  $("club-ficha").style.cssText = banda(v.b);
  $("club-ficha").innerHTML = `${ent(+v.s, 2)}<div><b class="${colorDe(v)}">${coronaDe(idJugador())}${nombre ? esc(nombre) : '<button type="button" class="pon-nombre" data-p="n">Ponte un nombre</button>'}</b>${tituloHtml(v.t)}</div>${ballDe(v.p)}`;
  $("club-saldo").innerHTML = `<strong>${miles(c.saldo)}</strong> PB`;
  if (!$("pb-como").firstChild) $("pb-como").innerHTML = `<dl>${[["Modo Renclot", "5 por cada uno que tumbes y 60 por ganar. Con cada rival, cada día", "Hasta 90"], ["Modo Normal", "3 por cada uno y 25 por ganar", "Hasta 43"], ["Modo Aleatorio", "2 por cada uno y 15 por ganar. Y 2 más por cada victoria después", "Hasta 47"], ["La Ruta", "De 5 a 40 por cada líder que ganes. En la Ruta Renclot, el doble", `Hasta ${PB_DIA.ruta} al día`], ["Eventos", "3 por cada uno que tumbes y 100 la primera vez que ganas", "Hasta 118"], ["Rivales al azar", "12 por ganar y 4 por perder peleando", `Hasta ${PB_DIA.rivales} al día`], ["Contra amigos", "6 por ganar y 3 por perder peleando", `Hasta ${PB_DIA.amigos} al día`], ["Días anteriores", "2 por cada uno nuevo que tumbes y 15 por ganar", "Hasta 27"], ["Racha", "Por acabar un combate cada día", "10 a 40"], ["Logros", "Cada uno dice lo que da", "5 a 1.000"]].map(([a, b, d]) => `<dt>${a}<small>${b}</small></dt><dd>${d}</dd>`).join("")}</dl>`;
  document.querySelectorAll("#club-vistas button").forEach((b) => b.setAttribute("aria-selected", b.dataset.v === vistaClub));
  $("club").dataset.v = vistaClub;
  document.querySelectorAll("#club [data-vista]").forEach((d) => { d.hidden = d.dataset.vista !== vistaClub; });
  const va = c.racha.dia, hecho = c.racha.hechoHoy, toca = hecho ? va : va + 1;
  $("club-racha").innerHTML = PREMIO_RACHA.map((n, k) => `<li class="${k < va ? "si" : ""}${k + 1 === toca ? " hoy" : ""}"><small>Día ${k + 1}</small>${k < va ? ballDe(v.p) : ""}<b>+${n}</b></li>`).join("");
  $("club-racha-que").textContent = hecho ? (va === 7 ? "Semana completa. Con el próximo equipo empieza otra." : `Día ${va} hecho. Con el próximo equipo, ${PREMIO_RACHA[va]} PB más.`) : va ? `Acaba un combate hoy y sigues la racha: +${PREMIO_RACHA[va]} PB.` : "Acaba un combate hoy y empiezas una racha. Vale perder, que nos conocemos.";
  $("club-meta").hidden = !meta || c.tiene(OBJETIVO);
  if (meta && meta.p > 0) $("club-meta").innerHTML = `<p>${c.saldo >= meta.p ? `Ya te llega para ${suNombre(meta)}.` : `Tu objetivo: ${suNombre(meta)}. ${teFaltan(meta.p - c.saldo)}.`}</p><span class="barra-meta"><i style="width:${Math.min(100, c.saldo / meta.p * 100)}%"></i></span>`;
  document.querySelectorAll("#club-pestanas button").forEach((b) => b.setAttribute("aria-selected", b.dataset.p === pestana));
  const sale = (q) => c.logros.has(q.id) || !DEL_LLORON.test(q.id);      // 30/12: los del Llorón, que ya no está, solo para quien los tenga
  if (vistaClub === "logros") {
    const todos = LOGROS.filter(sale), hay = todos.filter((q) => c.logros.has(q.id)).length, cerca = !c.dias && !c.compradas ? [] : todos.filter((q) => !q.x && !c.logros.has(q.id) && vaDe(q.id, c)).map((q) => { const [n, de] = vaDe(q.id, c); return { q, p: n / de }; }).filter((x) => x.p > 0).sort((x, y) => y.p - x.p || x.q.pb - y.q.pb).slice(0, 3);
    const conPremio = todos.filter((q) => REGALA.has(q.id) && !q.x), grupo = (n, l, id) => { const van = l.filter((q) => c.logros.has(q.id)).length; return l.length ? `<details data-grupo="${id}"${ABIERTOS.has(id) ? " open" : ""}><summary><b>${n}</b><span>${van} de ${l.length}</span><i class="barra-meta"><i style="width:${van / l.length * 100}%"></i></i><span class="lo-tira" aria-hidden="true">${[...l].sort((a, b) => c.logros.has(b.id) - c.logros.has(a.id)).slice(0, 6).map((q) => `<img src="${q.x && !c.logros.has(q.id) ? "img/platino/ball.png" : sprite(q.e)}" alt="" loading="lazy"${c.logros.has(q.id) ? ' class="si"' : ""}>`).join("")}${l.length > 6 ? `<em>+${l.length - 6}</em>` : ""}</span></summary><ul>${l.map((q) => filaLogro(q, c)).join("")}</ul></details>` : ""; };
    const empieza = cerca.length ? cerca : (c.dias ? todos.filter((q) => !q.x && !c.logros.has(q.id)).sort((x, y) => x.pb - y.pb) : ["paliza", "una", "ruta1"].map((id) => LOGRO.get(id)).filter((q) => q && !c.logros.has(q.id))).slice(0, 3).map((q) => ({ q }));
    $("club-logros").innerHTML = `<div class="lo-resumen"><p><strong>${hay}</strong> de ${todos.length} logros</p><i class="barra-meta"><i style="width:${hay / todos.length * 100}%"></i></i></div>
      ${empieza.length ? `<h3>${cerca.length ? "Los que tienes más cerca" : "Por dónde empezar"}</h3><ul class="lo-cerca">${empieza.map((x) => filaLogro(x.q, c)).join("")}</ul>` : ""}
      <div class="gens lo-filtro" role="group" aria-label="Qué logros">${[["temas", "Por temas"], ["premio", "Los que dan algo"]].map(([k, n]) => `<button type="button" data-lo="${k}" aria-pressed="${k === verLogros}">${n}</button>`).join("")}</div>
      ${verLogros === "premio" ? [["s", "Skins"], ["b", "Bandas"], ["p", "Balls"], ["t", "Títulos"], ["n", "Nombre en color"]].map(([k, n]) => grupo(n, conPremio.filter((q) => REGALA.get(q.id).some((o) => o.k === k)), "da" + k)).join("") : GRUPOS.map(([g, l]) => grupo(g, l.map(([id]) => LOGRO.get(id)).filter(sale), g)).join("")}`;
  } else if (vistaClub === "tienda") {
    const l = CATALOGO[pestana].map(([id]) => COSA.get(pestana + id)).filter((o) => { const mia = c.tiene(o.k + o.id); return mia || !(pestana === "s" && (porEstrenar(o.id) || GUARDADAS.has(o.id)) || o.k + o.id === "t20"); }), caja = $("club-cosas"); caja.className = "tienda t-" + pestana; $("club-mas").hidden = true;
    const valor = (o) => (typeof o.p === "number" ? o.p : o.k === "s" ? 1e4 + (PREMIOS_METAS.findIndex(([l]) => l[0] === +o.id) + 1 || 99) : 1e4), porValor = (q) => q.sort((x, y) => valor(x) - valor(y)), tengo = (o) => c.tiene(o.k + o.id), cuando = cuandoTuyo(c);
    const son = (q) => (soloMias ? q.filter(tengo) : q), cuenta = (q) => `<small>${q.filter(tengo).length} de ${q.length}</small>`, lista = (q) => q.map((o) => fichaCosa(o, c)).join(""), nada = '<p class="ti-nada">Aquí todavía no tienes nada. Quita «Solo lo mío» y mira qué hay.</p>';
    const mandos = pestana === "n" ? "" : `<div class="ti-mandos">${pestana === "t" ? "" : `<div class="ti-orden" role="group" aria-label="Ordenar">${[["gen", pestana === "b" ? "Región" : "Generación"], ["raro", "Rareza"], ["nuevo", "Lo último"]].map(([k, n]) => `<button type="button" data-orden="${k}" aria-pressed="${k === ordenar}">${n}</button>`).join("")}</div>`}<button type="button" class="ti-solo" data-solo="1" role="switch" aria-checked="${soloMias}"><i></i>Solo lo mío</button></div>`;
    if (pestana === "t") caja.innerHTML = mandos + verTitulos(l, c);
    else if (pestana === "n") caja.innerHTML = lista(l);
    else if (ordenar === "nuevo") { const m = l.filter(tengo).sort((x, y) => cuando[y.k + y.id] - cuando[x.k + x.id]), r = porValor(l.filter((o) => !tengo(o))); caja.innerHTML = `${mandos}<h3>Las tuyas<small>${m.length} de ${l.length}</small></h3>${lista(m)}${!soloMias && r.length ? `<h3>Las que te faltan</h3>${lista(r)}` : ""}`; }
    else if (ordenar === "raro") caja.innerHTML = mandos + (EPICO.map(([n], r) => { const t = l.filter((o) => raroDe(o) === r), q = porValor(son(t)); return q.length ? `<h3 class="ti-r ra${r}"><span>${n}</span>${cuenta(t)}</h3>${lista(q)}` : ""; }).join("") || nada);
    else if (pestana === "s") { const g = genTienda || genDe("s", v.s), de = (n) => l.filter((o) => genDe("s", o.id) === n), hay = [...new Set(l.map((o) => genDe("s", o.id)))].sort(), q = porValor(son(de(g))); caja.innerHTML = `${mandos}<div class="gens" role="group" aria-label="Generación">${hay.map((n) => `<button type="button" data-gen="${n}" aria-pressed="${n === g}">${n}.ª<small>gen</small></button>`).join("")}</div><h3>${GENES[g]}${cuenta(de(g))}</h3>${lista(q) || nada}`; }
    else { const T = pestana === "b" ? REGIONES : GENES; caja.innerHTML = mandos + (T.map((n, g) => { const t = l.filter((o) => genDe(pestana, o.id) === g), q = porValor(son(t)); return q.length ? `<h3>${n}${cuenta(t)}</h3>${lista(q)}` : ""; }).join("") || nada); }
  }
  // 30/12 (Pau: «quiero ver cómo se ven puestas»): toques lo que toques, te lo pruebas en tu fila del ranking
  const a = $("club-elige"), ya = COSA.get(recienMia); a.hidden = vistaClub !== "tienda" || (!ya && (!x || c.tiene(queMiro))); a.classList.toggle("ya", !!ya);
  if (!a.hidden && ya) { const o = /[tn]/.test(ya.k) ? "o" : "a"; a.innerHTML = `<div class="banda prueba" style="${banda(v.b)}"><span class="pos">1</span><div class="t"><b class="${colorDe(v)}">${esc(nombre || "Tu nombre")}</b>${tituloHtml(v.t)}</div>${ent(+v.s, 2)}${ballDe(v.p)}</div><p><b>¡Tuy${o}!</b>Ya l${o} llevas puest${o}.</p>`; }
  if (!a.hidden && !ya) {
    const w = { ...v, [x.k]: x.id }, libre = typeof x.p === "object", como = libre ? (typeof x.p.como === "function" ? x.p.como() : x.p.como) + (x.p.evento && !(CONFIG.eventos || []).length ? ". Aún sin fecha: lo aviso en el mapa." : "") : "";
    a.innerHTML = `<div class="banda prueba" style="${banda(w.b)}"><span class="pos">1</span><div class="t"><b class="${colorDe(w)}">${esc(nombre || "Tu nombre")}</b>${tituloHtml(w.t)}<small>Así te verían</small></div>${ent(+w.s, 2)}${ballDe(w.p)}</div><p><b>${x.n}</b><span class="ra-n ra${raroDe(x)}">${EPICO[raroDe(x)][0]}</span>${libre ? como : c.saldo >= x.p ? `Te ${c.saldo - x.p === 1 ? "quedará" : "quedarán"} ${miles(c.saldo - x.p)} PB.` : teFaltan(x.p - c.saldo) + "."}${OBJETIVO === queMiro ? " Es tu objetivo." : ""}</p>${libre ? "" : c.saldo >= x.p ? `<button type="button" class="boton oro" data-compra="${queMiro}">Comprar por ${miles(x.p)} PB</button>` : OBJETIVO === queMiro ? "" : `<button type="button" class="boton oro" data-meta="${queMiro}">Ponerlo de objetivo</button>`}`;
  }
  if (RANKING.length && !ALMACEN.getItem("reto-ya63")) { ALMACEN.setItem("reto-ya63", "1"); if (c.antes.dias && c.antes.logros >= 20) apuntaClub("logro-ya63"); }      // antes «El rival» salía con 20 logros: quien ya lo tenía, lo conserva
  $("ir-club").hidden = false; $("ir-club").innerHTML = `<span class="cara" style="${banda(v.b)}">${ent(+v.s, 2)}</span><span>${!c.compradas && typeof alcance === "function" && alcance(c).length ? "Vístete" : "Tu perfil"}${c.puntos ? `<b>${miles(c.saldo)} PB</b>` : ""}</span>`;
  verModos(c); vestirPortada(); if (typeof verBarra === "function") verBarra();      // cuenta.js
  if (typeof rachaPortada === "function") rachaPortada();      // presumir.js
  if (typeof MUNDI === "object" && MUNDI.viste) MUNDI.viste();      // el muñeco del mapa y el de la barra, al día
  verPerfil();
}
// 31/12 (Pau): el perfil es una pestaña más de la ficha, como Jugar o Ranking. Los enlaces a #club de siempre abren esa pestaña
Object.defineProperty($("club"), "open", { get: () => document.body.dataset.ve === "perfil" });
$("club").close = () => { if ($("club").open) MUNDI.ve("jugar"); };
function verPerfil() { if (location.hash !== "#club" || !DIA) return; history.replaceState(history.state, "", location.pathname + location.search); MUNDI.ve("perfil"); }
function abrePerfil(v) { vistaClub = v || "tienda"; queMiro = ""; MUNDI.ve("perfil"); $("hoja").scrollTop = 0; verClub(); }
addEventListener("hashchange", verPerfil);
const ponerse = (...l) => { const v = { ...miClub().lleva, ...Object.fromEntries(l.map((x) => [x[0], x.slice(1)])) }; apuntaClub("lleva-" + Object.entries(v).map(([k, id]) => k + id).join(".")); };
$("club").onclick = (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset; if (recienMia && !d.compra) { recienMia = ""; clearTimeout(ponerse.t); }
  if (d.v) { vistaClub = d.v; queMiro = ""; const h = $("hoja"); h.scrollTop = Math.min(h.scrollTop, $("club-ficha").offsetHeight); }
  else if (d.p) { pestana = d.p; queMiro = ""; }
  else if (d.rareza) { rarezaVer = +d.rareza; queMiro = ""; }
  else if (d.lo) verLogros = d.lo;
  else if (d.orden) { ordenar = d.orden; ALMACEN.setItem("reto-orden", ordenar); queMiro = ""; }
  else if (d.solo) { soloMias = !soloMias; queMiro = ""; }
  else if (d.gen) { genTienda = +d.gen; queMiro = ""; }
  else if ((d.cosa === "s31" || /^n[a-z]/.test(d.cosa || "")) && CUENTAS && !laCuenta()) { contar("cuenta-desde-tienda"); return abreCuenta("crear"); }      // el que regala la cuenta
  else if (d.cosa) { if (miClub().tiene(d.cosa)) { ponerse(d.cosa); queMiro = ""; } else queMiro = queMiro === d.cosa ? "" : d.cosa; }
  else if (d.compra) {
    if (!nombreGuardado()) return pedirNombre(() => verClub());
    const x = COSA.get(d.compra); if (miClub().saldo < x.p) return verClub();
    apuntaClub("compra-" + d.compra); ponerse(d.compra); if (OBJETIVO === d.compra) ponObjetivo(""); queMiro = ""; contar("club-compra-" + x.k); trasComprar();
    if (typeof SON === "object") { SON.abrir(); SON.toca("medalla"); }      // 31/12: que comprar se note
    recienMia = d.compra; clearTimeout(ponerse.t); ponerse.t = setTimeout(() => { recienMia = ""; verClub(); }, 2600);
  } else if (d.meta) { ponObjetivo(d.meta); queMiro = ""; }
  else return;
  verClub(); if (RANKING.length) verRanking();
};
mandarClub(); if (DIA) { verClub(); if (RANKING.length) verRanking(); }
// 31/12 (Pau): el premio de la semana, entero y en grande
function verPremio() {
  const [, s, n] = premioSemana(semanaDe(hoy)), d = $("ve-skin"), skin = typeof s === "number"; contar("premio-visto");
  d.innerHTML = `<div class="ve-arriba" style="${banda("sala2")}">${skin ? ent(s, 4) : ballDe(s)}<button type="button" class="ve-cierra">Cerrar</button></div><div class="ve-pie"><h2 id="ve-skin-n">${n[0].toUpperCase() + n.slice(1)}</h2><p>${skin ? "Skin" : "Ball"} exclusiva de esta semana. Se la lleva quien acabe 1.º en Renclot, en Aleatorio o en Rivales. Con título y corona.</p><p>No se compra ni se repite. Acaba el domingo a las 19:00.</p></div>`;
  d.onclick = (e) => { if (e.target === d || e.target.closest(".ve-cierra")) d.close(); }; d.showModal();
}
