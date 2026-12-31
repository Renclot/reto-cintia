// Reto Cintia · combate rápido: pantalla, textos en español y resultado. El motor está en rapido.js.
"use strict";

const P = { R: null, modo: "tope", equipo: null, ocupado: false, rapida: ALMACEN.getItem("reto-cintia-rapida") === "1", saltar: null, hoja: 0, ver: {} };
const TIPO_ES = { Normal: "Normal", Fire: "Fuego", Water: "Agua", Electric: "Eléctrico", Grass: "Planta", Ice: "Hielo", Fighting: "Lucha", Poison: "Veneno", Ground: "Tierra",
  Flying: "Volador", Psychic: "Psíquico", Bug: "Bicho", Rock: "Roca", Ghost: "Fantasma", Dragon: "Dragón", Dark: "Siniestro", Steel: "Acero", "???": "???" };
const ESTADO_ES = { par: "PAR", brn: "QUE", psn: "ENV", tox: "ENV", slp: "DOR", frz: "CON" };
const STAT_ES = { atk: "el Ataque", def: "la Defensa", spa: "el At. Especial", spd: "la Def. Especial", spe: "la Velocidad", accuracy: "la Precisión", evasion: "la Evasión" };
const CLASE_ES = { Physical: "Físico", Special: "Especial", Status: "Estado" };
const chipClase = (c) => `<img class="tipo" src="img/platino/clase_${c.toLowerCase()}.png" alt="${CLASE_ES[c]}" title="${CLASE_ES[c]}" width="64" height="28">`;      // los iconos del juego
// Los del combate que se está jugando; contra un amigo, los de siempre
const modoSprite = (R = P.R) => (R && !R.remoto ? (R.hg ? "tope2" : R.modo) : "tope"), spr = (e, R, mio) => shinyDe(spriteDe(e, modoSprite(R)), mio && esShiny(e, R)), sprEspalda = (e, R) => shinyDe(espaldaDe(e, modoSprite(R)), esShiny(e, R)), esShiny = (e, R = P.R) => !!(R && R.brillan && R.brillan.has(e));      // los shiny de La Ruta
const mayus = (t) => t[0].toUpperCase() + t.slice(1);

// ---------- textos ----------
const lado = (id) => (id || "").slice(0, 2);
const nom = (id) => { const n = (id || "").replace(/^p\d\w?: /, ""); return lado(id) === "p2" ? `${n} enemigo` : n; };
const el = (id) => (lado(id) === "p2" ? "el " : "") + nom(id);
const El = (id) => (lado(id) === "p2" ? "El " : "") + nom(id);
const de = (id) => (lado(id) === "p2" ? "del " : "de ") + nom(id);
const a = (id) => (lado(id) === "p2" ? "al " : "a ") + nom(id);
const rivalDe = (R = P.R) => (R && R.remoto ? R.rival : suRival(R ? R.modo : "tope").n);      // contra un amigo (vs_vista.js), su nombre
function efecto(t) {                                  // «move: Leech Seed», «ability: Levitate», «item: Leftovers», «Thrash»
  const n = (t || "").replace(/^(move|ability|item): ?/, ""), d = P.R.b.dex, id = n.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (NOMBRES_ES.objetos[id]) return NOMBRES_ES.objetos[id];
  if (!/^ability/.test(t)) { const m = d.moves.get(n); if (m.exists && NOMBRES_ES.ataques[m.num]) return NOMBRES_ES.ataques[m.num]; }
  const h = d.abilities.get(n);
  return (h.exists && NOMBRES_ES.habilidades[h.num]) || n;
}
const CLIMA = {
  RainDance: ["¡Ha empezado a llover!", "Sigue lloviendo.", "Ha dejado de llover."],
  SunnyDay: ["¡El sol pega fuerte!", "Sigue pegando el sol.", "El sol vuelve a lo normal."],
  Sandstorm: ["¡Se ha levantado una tormenta de arena!", "La tormenta de arena arrecia.", "La tormenta de arena amaina."],
  Hail: ["¡Ha empezado a granizar!", "Sigue granizando.", "Ha dejado de granizar."] };
// Lo que hace cada efecto, dicho como en el juego. Antes salía «X: Mofa.» justo después de «¡Y usó Mofa!» y parecía repetido (26/12)
const DICE = {
  "-start": { taunt: (x) => `¡${El(x)} ha caído en la provocación!`, torment: (x) => `¡${El(x)} no puede repetir ataque!`, embargo: (x) => `¡${El(x)} no puede usar objetos!`, healblock: (x) => `¡${El(x)} no puede curarse!`,
    magnetrise: (x) => `¡${El(x)} levita!`, aquaring: (x) => `¡${El(x)} se rodea de un manto de agua!`, ingrain: (x) => `¡${El(x)} ha echado raíces!`, focusenergy: (x) => `¡${El(x)} se está concentrando!`, charge: (x) => `¡${El(x)} se carga de energía!`,
    powertrick: (x) => `¡${El(x)} cambia su Ataque por su Defensa!`, foresight: (x) => `¡${El(x)} ha sido identificado!`, miracleeye: (x) => `¡${El(x)} ha sido identificado!`, futuresight: (x) => `¡${El(x)} ha previsto un ataque!`, doomdesire: (x) => `¡${El(x)} ha pedido un deseo oculto!`,
    bide: (x) => `¡${El(x)} está acumulando energía!`, uproar: (x, l) => (l.includes("[upkeep]") ? "" : `¡${El(x)} ha montado un alboroto!`), slowstart: (x) => `¡${El(x)} no está a tope!`, watersport: () => "¡El fuego pierde fuerza!", mudsport: () => "¡La electricidad pierde fuerza!",
    nightmare: (x) => `¡${El(x)} tiene una pesadilla!`, curse: (x) => `¡${El(x)} está maldito!`, imprison: (x) => `¡${El(x)} ha sellado ataques del rival!`, stockpile1: (x) => `¡${El(x)} ha reservado 1!`, stockpile2: (x) => `¡${El(x)} ha reservado 2!`, stockpile3: (x) => `¡${El(x)} ha reservado 3!` },
  "-end": { taunt: (x) => `${El(x)} ya no está provocado.`, magnetrise: (x) => `${El(x)} ha dejado de levitar.`, uproar: (x) => `${El(x)} se ha calmado.`, slowstart: (x) => `¡${El(x)} ya está a tope!`, bide: (x) => `¡${El(x)} suelta la energía!`, stockpile: () => "",
    futuresight: (x) => `¡${El(x)} recibe la Premonición!`, doomdesire: (x) => `¡${El(x)} recibe el Deseo Oculto!`, powertrick: (x) => `${El(x)} recupera su Ataque y su Defensa.`, encore: (x) => `${El(x)} ya puede cambiar de ataque.`, disable: (x) => `${El(x)} ya puede usar todos sus ataques.`,
    embargo: (x) => `${El(x)} ya puede usar objetos.`, healblock: (x) => `${El(x)} ya puede curarse.`, torment: (x) => `${El(x)} ya puede repetir ataque.` },
  "-activate": { trapped: (x) => `¡${El(x)} no puede huir!`, beatup: (x, l) => { const o = (l.find((z) => z.startsWith("[of]")) || "").slice(4).trim(); return o ? `¡Ataca ${o.replace(/^p\d\w?: /, "")}!` : ""; }, magnitude: (x, l) => `¡Magnitud ${l[3]}!`, bide: (x) => `¡${El(x)} está acumulando energía!`,
    trick: () => "¡Se han cambiado los objetos!", switcheroo: () => "¡Se han cambiado los objetos!", healbell: () => "¡Suena una campana!", skillswap: () => "¡Se han cambiado las habilidades!", mindreader: (x) => `¡${El(x)} ha fijado el blanco!`, lockon: (x) => `¡${El(x)} ha fijado el blanco!`,
    mimic: (x, l) => `¡${El(x)} ha aprendido ${efecto(l[3])}!`, sketch: (x, l) => `¡${El(x)} ha aprendido ${efecto(l[3])}!`, spite: (x, l) => (l[3] && l[4] ? `¡${efecto(l[3])} pierde ${l[4]} PP!` : ""), quickclaw: (x) => `¡${El(x)} se adelanta con su Garra Rápida!`, custapberry: (x) => `¡${El(x)} se adelanta con su Baya Chiri!`,
    pursuit: () => "", safeguard: (x) => `¡Velo Sagrado protege ${a(x)}!`, mist: (x) => `¡Neblina protege ${a(x)}!`, ingrain: (x) => `¡${El(x)} no se mueve: ha echado raíces!`, shedskin: (x) => `¡${El(x)} ha mudado la piel!`, grudge: (x, l) => (l[3] ? `¡${efecto(l[3])} se queda sin PP!` : ""),
    endure: (x) => `¡${El(x)} ha aguantado el golpe!`, destinybond: (x) => `¡${El(x)} se lleva a su rival con él!`, snatch: (x) => `¡${El(x)} ha robado el movimiento!`, magiccoat: (x) => `¡${El(x)} devuelve el movimiento!` },
  "-singleturn": { protect: () => "", detect: () => "", roost: () => "", endure: (x) => `¡${El(x)} se prepara para aguantar!`, focuspunch: (x) => `¡${El(x)} se está concentrando!`, magiccoat: (x) => `¡${El(x)} se cubre con una capa!`, snatch: (x) => `¡${El(x)} espera para robar un movimiento!`, followme: () => "" },
  "-singlemove": { destinybond: (x) => `¡${El(x)} quiere llevarse a su rival con él!`, grudge: (x) => `¡${El(x)} guarda rencor!`, rage: (x) => `¡${El(x)} se está enfureciendo!` } };
for (const q of ["wrap", "bind", "clamp", "whirlpool", "firespin", "sandtomb", "magmastorm"]) DICE["-activate"][q] = (x) => `¡${El(x)} ha quedado atrapado!`;
function dice(k, l) {
  const [, x, y] = l, id = aId(y), f = DICE[k] && DICE[k][id];
  if (f) return f(x, l);
  if (k === "-end") return `${El(x)} se ha librado de ${efecto(y)}.`;
  return P.campo && P.campo.ult === id ? "" : `${El(x)}: ${efecto(y)}.`;      // si es el ataque que se acaba de anunciar, no se repite
}
const TRAMPA_ES = { spikes: ["¡Hay púas", "Las púas"], toxicspikes: ["¡Hay púas tóxicas", "Las púas tóxicas"], stealthrock: ["¡Hay rocas afiladas", "Las rocas afiladas"] };
const deQuien = (x) => (lado(x) === "p1" ? "tu equipo" : `el equipo de ${rivalDe()}`);
function frase(l) {
  if (seguirCampo(l) === false) return "";
  const [k, x, y] = l;
  const desde = (l.find((z) => z.startsWith("[from]")) || "").slice(6).trim(), of = (l.find((z) => z.startsWith("[of]")) || "").slice(4).trim();
  if (l.includes("[silent]")) return "";
  const hab = desde.startsWith("ability") ? ` (${efecto(desde)}${of && of !== x ? " " + de(of) : ""})` : "", ef = (y || "").replace(/^(move|ability|item): ?/, "");
  switch (k) {
    case "drag": return `¡${El(x)} sale a la fuerza!`;
    case "switch": return lado(x) === "p1" ? `¡Adelante, ${nom(x)}!` : P.R && P.R.ev ? `¡Aparece ${nom(x).replace(" enemigo", "")}!` : `¡${rivalDe()} ${/ y /.test(rivalDe()) && P.R && P.R.ruta ? "sacan" : "saca"} a ${nom(x).replace(" enemigo", "")}!`;
    case "move": return `¡${El(x)} usó ${efecto(y)}!`;
    case "faint": return `¡${El(x)} se ha debilitado!`;
    case "restaurar": return `¡${rivalDe()} usó Restaurar Todo!${y ? (y === "0" ? " No le quedan más." : ` Le queda${y === "1" ? "" : "n"} ${y}.`) : ""}`;
    case "-supereffective": return "¡Es supereficaz!";
    case "-resisted": return "No es muy eficaz…";
    case "-crit": return "¡Un golpe crítico!";
    case "-miss": return /^p\d/.test(y || "") ? `¡${El(y)} lo ha esquivado!` : `¡El ataque ${de(x)} ha fallado!`;
    case "-immune": return `No afecta ${a(x)}…${hab}`;
    case "-fail": return /^unboost/.test(y || "") ? `Las estadísticas ${de(x)} no bajan.` : { par: `${El(x)} ya está paralizado.`, brn: `${El(x)} ya está quemado.`, psn: `${El(x)} ya está envenenado.`, tox: `${El(x)} ya está envenenado.`, slp: `${El(x)} ya está dormido.`, frz: `${El(x)} ya está congelado.`, heal: `${El(x)} ya tiene todos los PS.` }[y] || "Pero ha fallado…";
    case "-hint": return /first turn out/i.test(x || "") ? "Solo sale en el primer turno que está fuera." : "";
    case "-notarget": return "Pero ha fallado…";
    case "-hitcount": return `Golpes: ${y}.`;
    case "-ohko": return "¡Es un K.O. en un golpe!";
    case "-damage":
      if (!desde) return "";
      if (desde === "psn" || desde === "tox") return `El veneno resta PS ${a(x)}.`;
      if (desde === "brn") return `${El(x)} se resiente de las quemaduras.`;
      if (desde === "confusion") return "¡Está tan confuso que se ha hecho daño!";
      if (/recoil/i.test(desde)) return `¡${El(x)} también se ha hecho daño!`;
      if (/Life Orb/.test(desde)) return `${El(x)} pierde PS por la Vidasfera.`;
      if (/Sandstorm/.test(desde)) return `¡La tormenta de arena zarandea ${a(x)}!`;
      if (/Hail/.test(desde)) return `¡El granizo golpea ${a(x)}!`;
      if (/Leech Seed/.test(desde)) return `¡Las drenadoras restan PS ${a(x)}!`;
      return `${El(x)} pierde PS por ${efecto(desde)}.`;
    case "-heal":
      if (!desde) return `${El(x)} ha recuperado PS.`;
      if (/drain/.test(desde)) return `¡${El(x)} ha absorbido energía!`;
      return `${El(x)} recupera PS con ${efecto(desde)}.`;
    case "-status": { const e = { par: "está paralizado", brn: "se ha quemado", psn: "se ha envenenado", tox: "se ha envenenado gravemente", slp: "se ha dormido", frz: "se ha congelado" }[y]; return e ? `¡${El(x)} ${e}${hab}!` : ""; }
    case "-curestatus": return { slp: `¡${El(x)} se ha despertado!`, frz: `¡${El(x)} ya no está congelado!` }[y] || `${El(x)} se ha curado.`;
    case "-cureteam": return "¡El equipo se ha curado!";
    case "cant": return { par: `¡${El(x)} está paralizado! ¡No se puede mover!`, slp: `${El(x)} está dormido como un tronco.`, frz: `¡${El(x)} está congelado!`,
      flinch: `¡${El(x)} ha retrocedido!`, recharge: `${El(x)} necesita descansar.`, Attract: `¡El enamoramiento no deja atacar ${a(x)}!`, nopp: "¡No quedan PP!", "Focus Punch": `¡${El(x)} ha perdido la concentración!`,
      "ability: Truant": `${El(x)} está holgazaneando.` }[y] || `${El(x)} no puede usar ${l[3] ? efecto(l[3]) : "ese ataque"}${y ? ` (${efecto(y)})` : ""}.`;
    case "-boost": case "-unboost": {
      const n = +l[3], sube = k === "-boost";
      if (!n) return `${mayus(STAT_ES[y])} ${de(x)} no puede ${sube ? "subir" : "bajar"} más.`;
      return `¡${mayus(STAT_ES[y])} ${de(x)} ha ${sube ? "subido" : "bajado"}${n > 1 ? " mucho" : ""}!`;
    }
    case "-setboost": return `¡${mayus(STAT_ES[y])} ${de(x)} está al máximo!`;
    case "-clearallboost": return "¡Todos los cambios de estadísticas se han anulado!";
    case "-copyboost": case "-swapboost": case "-invertboost": case "-clearboost": case "-clearnegativeboost": return `Cambian las estadísticas ${de(x)}.`;
    case "-weather": {
      if (x === "none") { const v = CLIMA[P.clima]; P.clima = null; return v ? v[2] : ""; }
      P.clima = x;
      return CLIMA[x] && !l.includes("[upkeep]") ? CLIMA[x][0] + hab : "";
    }
    case "-ability": return desde ? `¡${El(x)} tiene ahora ${efecto("ability:" + y)}!` : `${El(x)}: ¡${efecto("ability:" + y)}!`;
    case "-item": return `${of ? El(of) + " ve que " + el(x) : El(x)} lleva ${efecto("item:" + y)}.`;
    case "-enditem": return ef === "Focus Sash" ? `¡${El(x)} ha aguantado con ${efecto("item:" + y)}!` : l.includes("[eat]") ? `¡${El(x)} se ha comido su ${efecto("item:" + y)}!` : `¡${El(x)} se ha quedado sin ${efecto("item:" + y)}!`;
    case "-start":
      if (ef === "confusion") return `¡${El(x)} está confuso${hab}!`;
      if (ef === "typechange") return `${El(x)} es ahora de tipo ${(l[3] || "").split("/").map((t) => TIPO_ES[t] || t).join("/")}${hab}.`;
      if (ef === "Attract") return `¡${El(x)} se ha enamorado${hab}!`;
      if (ef === "Substitute") return `¡${El(x)} ha creado un sustituto!`;
      if (ef === "Leech Seed") return `¡${El(x)} tiene drenadoras!`;
      if (ef === "Yawn" || ef === "yawn") return `¡${mayus(a(x))} le está entrando sueño!`;
      if (ef === "Encore") return `¡${El(x)} tiene que repetir ataque!`;
      if (ef === "Disable") return `¡${El(x)} no puede usar ${efecto(l[3])}!`;
      if (/^perish/.test(ef)) return `${mayus(a(x))} ${+ef.slice(6) === 1 ? "le queda 1 turno" : `le quedan ${ef.slice(6)} turnos`}.`;
      return dice(k, l);
    case "-end": return ef === "confusion" ? `${El(x)} ya no está confuso.` : ef === "Substitute" ? `¡El sustituto ${de(x)} se ha roto!` : dice(k, l);
    case "-activate":
      if (ef === "confusion") return `${El(x)} está confuso…`;
      if (ef === "Attract") return `${El(x)} está enamorado…`;
      if (ef === "Protect" || ef === "Detect") return `¡${El(x)} se ha protegido!`;
      if (ef === "Substitute") return "¡El sustituto se lleva el golpe!";
      if (ef === "Forewarn") return `${El(x)} se huele ${efecto(l[3])} (${efecto(y)}).`;
      return dice(k, l);
    case "-singleturn": case "-singlemove": return dice(k, l);
    case "-prepare": return `¡${El(x)} se prepara para ${efecto(y)}!`;
    case "-sidestart": if (TRAMPA_ES[aId(y)]) return `${TRAMPA_ES[aId(y)][0]} alrededor de${deQuien(x).startsWith("el ") ? "l" + deQuien(x).slice(2) : " " + deQuien(x)}!`;
      if (aId(y) === "tailwind") return `¡Sopla viento a favor de${deQuien(x).startsWith("el ") ? "l" + deQuien(x).slice(2) : " " + deQuien(x)}!`;
      return `${efecto(y)} protege ${lado(x) === "p1" ? "a tu equipo" : `al equipo de ${rivalDe()}`}.`;
    case "-sideend": return TRAMPA_ES[aId(y)] ? `${TRAMPA_ES[aId(y)][1]} de${deQuien(x).startsWith("el ") ? "l" + deQuien(x).slice(2) : " " + deQuien(x)} han desaparecido.` : `Se ha acabado el efecto de ${efecto(y)} en ${deQuien(x)}.`;
    case "-fieldstart": return `¡${efecto(x)}!`;
    case "-fieldend": return `Se acaba ${efecto(x)}.`;
    case "-formechange": return `¡${El(x)} ha cambiado de forma${hab}!`;
    case "-transform": return `¡${El(x)} se ha transformado en ${nom(y).replace(" enemigo", "")}!`;
    case "-nothing": return "¡Pero no pasa nada!";
    default: return "";
  }
}

// ---------- animación ----------
const espera = async (ms) => { await pasa(ms); while (P.pausa) await P.pausa; };      // la pausa es del visor privado de victorias
const pasa = (ms) => new Promise((ok) => {             // un toque en la pantalla salta la espera
  if (P.alFinal) return ok();
  const fin = () => { clearTimeout(t); P.saltar = null; $("r-texto").classList.remove("sigue"); ok(); };
  $("r-texto").classList.add("sigue");
  const t = setTimeout(fin, (P.rapida ? ms * 0.45 : ms) * (P.prisa ? 0.5 : 1));
  P.saltar = fin;
});
const IMGS = new Map();                                 // se guardan para que no se vuelvan a bajar a mitad de combate
function traerImg(src) {
  if (!IMGS.has(src)) IMGS.set(src, new Promise((ok) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => { IMGS.delete(src); ok(null); }; i.src = src; }));
  return Promise.race([IMGS.get(src), new Promise((ok) => setTimeout(ok, 4000, null))]);
}
const caja = (id) => $(lado(id) === "p1" ? "r-yo" : "r-ella");
// 21/12 (Pau): la barra baja seguida, no de golpe, pero RÁPIDA (nada de la lentitud de Platino): como mucho 0,35 s aunque el golpe
// sea enorme. El número de PS cuenta a la vez y el color cambia justo cuando la barra pasa del 50 % o del 20 %, como en el juego.
const PINTA_PS = {};
function pintarPS(l, ps, max) {
  const c = caja(l), b = c.querySelector(".ps i"), n = c.querySelector(".ps-num");
  const v = max ? Math.max(ps > 0 ? 1 : 0, Math.round(ps * 48 / max)) / 48 * 100 : 0;      // por píxeles de la barra (48), como el juego
  b.style.width = v + "%"; b.parentElement.style.setProperty("--v", v + "%"); b.className = v > 50 ? "" : v > 20 ? "medio" : "poco";
  PINTA_PS[l + "v"] = ps;                              // lo que se ve ahora, por si llega otro cambio a media animación
  n.innerHTML = l === "p1" ? `<b>${ps}</b>/${max}` : "";      // 20/12: <b> para alinear los PS en «/», como el juego
}
function animarPS(l, ps, max) {
  let antes = P.ver[l] && P.ver[l].max === max && typeof P.ver[l].ps === "number" ? P.ver[l].ps : ps;
  if (PINTA_PS[l + "a"] && typeof PINTA_PS[l + "v"] === "number" && typeof P.ver[l].ps === "number") antes = PINTA_PS[l + "v"];      // a media animación, sigue desde donde está
  cancelAnimationFrame(PINTA_PS[l]); PINTA_PS[l + "a"] = false;
  if (antes === ps || !max || matchMedia("(prefers-reduced-motion: reduce)").matches) return pintarPS(l, ps, max);
  const dura = Math.min(350, 150 + 200 * Math.abs(ps - antes) / max), t0 = performance.now();
  const paso = (t) => { const f = Math.min(1, (t - t0) / dura); pintarPS(l, Math.round(antes + (ps - antes) * f), max); PINTA_PS[l + "a"] = f < 1; if (f < 1) PINTA_PS[l] = requestAnimationFrame(paso); };
  PINTA_PS[l + "a"] = true; PINTA_PS[l] = requestAnimationFrame(paso);
}
function ponerPS(l, ps, max, estado) {
  const c = caja(l), por = max ? ps / max * 100 : 0;
  animarPS(l, ps, max);
  if (estado !== undefined) { const e = c.querySelector(".estado-poke"); e.textContent = ESTADO_ES[estado] || ""; e.className = "estado-poke " + (estado || ""); }
  P.ver[l] = { ...P.ver[l], ps, max };
  c.querySelector(".placa").setAttribute("aria-label", `${c.querySelector(".nombre").textContent}, ${l === "p1" ? `${ps} de ${max} PS` : `${Math.ceil(por)} % de PS`}. Ver ficha`);
}
const leerPS = (t) => {
  const [v, estado] = (t || "0").split(" "), [x, m] = v.split("/").map(Number);
  return { ps: x || 0, max: m || 0, estado: estado === "fnt" ? "" : estado || "" };
};
// Arriba, a cuántos le has tumbado, que es lo que cuenta en el ranking
// En plena animación, uno que aún no se ha visto caer no cuenta
const caidosVistos = (aMedias) => P.R.b.sides[1].pokemon.filter((p) => { const q = aMedias && P.visto.fila && P.visto.fila.get(p.name); return p.fainted && !(q && !q.ko); }).length;
function ponerTanteoCombate(aMedias) {
  const n = caidosVistos(aMedias);
  if (P.repe) { $("r-num").innerHTML = `<b>${n}/6</b><span>Repetición<small>${esc(P.repe.nombre)}</small></span>`; return; }
  if (P.R.remoto) { $("r-num").innerHTML = `<b>${n}/6</b><span>tumbados<small>${esc(P.R.rival)}</small></span>`; return; }
  if (P.R.ruta) { $("r-num").innerHTML = `<b>${n}/${P.R.b.sides[1].pokemon.length}</b><span>tumbados<small>${esc(deRuta(P.R).donde())}</small></span>`; return; }
  const mejor = Number(ALMACEN.getItem(claveMejor()) || 0), suyo = !aMedias && pistaFantasma(P.R) || P.R.suyo; P.R.suyo = suyo;      // 29/12: la marca de quien te reta, al acabar cada turno
  const enModo = baseDe(P.modo) === "tope" || P.reto ? "" : `${NOMBRE_CORTO[P.modo]}, `;      // 30/12: fuera de Renclot, la cabecera dice el modo
  $("r-num").innerHTML = `<b>${n}/6</b><span>tumbados${suyo ? `<small class="suyo">${esc(suyo)}</small>` : mejor > n ? `<small>${enModo}récord: ${mejor}</small>`.replace(">récord", ">Tu récord") : `<small>${deAntes() ? `Día ${P.reto.dia}` : `${enModo}intento ${intentosHoy(claveLocal())}`.replace(/^i/, "I")}</small>`}</span>`;
}
// 23/12 (Pau): la pestañita de un Pokémon del rival ya visto: al pasar el ratón o al mantenerlo pulsado en el móvil. Tocarlo abre su ficha entera
function abrirMini(n) {
  const q = P.visto.fila && P.visto.fila.get(n), h = [...$("r-bolas-ella").children].find((x) => x.dataset.rival === n);
  if (!q || !h || !P.R || !$("r-hoja").hidden) return cerrarMini();
  const d = P.R.b.dex, v = P.visto["p2" + n] || { movs: new Set() }, act = q.on && P.ver.p2 && P.ver.p2.max && P.ocupado ? P.ver.p2.ps / P.ver.p2.max : q.v ?? 1;
  const pc = q.ko ? 0 : Math.max(1, Math.round(act * 100)), hab = v.hab && efecto(v.hab), obj = v.obj && (v.obj.gastado ? `<s>${efecto("item:" + v.obj.n)}</s> gastado` : efecto("item:" + v.obj.n));
  const m = $("r-mini"); P.mini = n;
  m.innerHTML = `<p class="m-cab"><b>${esc(n)}</b>${q.nv ? `<span>Nv ${q.nv}</span>` : ""}</p>
    <p class="m-tipos">${(q.t || []).map(chipTipo).join("")}${q.st && !q.ko ? `<span class="estado-poke ${q.st}">${ESTADO_ES[q.st] || ""}</span>` : ""}</p>
    <p class="m-ps">${q.ko ? "<b>Debilitado</b>" : `<span class="ps"><i class="${pc > 50 ? "" : pc > 20 ? "medio" : "poco"}" style="width:${pc}%"></i></span><b>${pc} %</b>`}</p>
    <dl><dt>Habilidad</dt><dd>${hab || "<em>sin ver</em>"}</dd><dt>Objeto</dt><dd>${obj || "<em>sin ver</em>"}</dd></dl>
    ${v.movs.size ? `<ul>${[...v.movs].map((x) => d.moves.get(x)).map((x) => `<li>${chipTipo(x.type)}<span>${nombreAtaque(x)}</span></li>`).join("")}</ul>` : "<p><em>Aún no le has visto ningún ataque</em></p>"}`;
  m.hidden = false;
  const e = $("r-escena").getBoundingClientRect(), r = h.getBoundingClientRect(), w = m.offsetWidth, x = r.left + r.width / 2;
  const izq = Math.max(6, Math.min(innerWidth - w - 6, x - w / 2)); m.style.left = izq + "px"; m.style.top = Math.min(r.bottom + 7, innerHeight - m.offsetHeight - 6) + "px"; m.style.setProperty("--pico", x - izq + "px");
}
function cerrarMini() { P.mini = null; $("r-mini").hidden = true; }
function ponerBolas(aMedias) {                         // aMedias: en plena animación; el motor ya sabe cómo acaba el turno y no se puede adelantar
  const pk = P.R.b.sides[1].pokemon, vivos = pk.length - caidosVistos(aMedias);
  const fila = [...(P.visto.fila || new Map())];      // 23/12 (Pau): el que ya has visto sale con su icono del juego, en el orden en que salieron, y en gris si ha caído
  if (!aMedias) for (const [n, q] of fila) { const p = pk.find((x) => x.name === n); if (p) Object.assign(q, { ko: p.fainted, v: p.maxhp ? p.hp / p.maxhp : 0, on: p.isActive && !p.fainted, st: p.status, nv: p.level, t: p.getTypes() }); }
  $("r-bolas-ella").innerHTML = pk.map((_, i) => {
    if (!fila[i]) return '<span class="hueco"><img src="img/platino/ball.png" alt=""></span>';
    const [n, q] = fila[i], v = q.ko ? 0 : Math.max(1, Math.round((q.v ?? 1) * 100));
    return `<button type="button" class="hueco${q.ko ? " fuera" : q.on ? " este" : ""}" data-rival="${esc(n)}" aria-label="${esc(n)}, ${q.ko ? "debilitado" : v + " % de PS"}. Ver ficha"><i class="ico" style="--cx:${q.num % 32};--cy:${q.num >> 5}"></i></button>`;
  }).join("");
  if (P.mini) abrirMini(P.mini);                       // con la pestañita abierta, se pone al día
  $("r-bolas-ella").setAttribute("aria-label", `A ${rivalDe()} le quedan ${vivos}${fila.length ? ". Has visto a " + fila.map(([n, q]) => n + (q.ko ? " (debilitado)" : "")).join(", ") : ""}`);
  ponerTanteoCombate(aMedias);
}
// Subidas, bajadas y estados que duran, siempre a la vista en la placa
const CORTO = { atk: "Ataque", def: "Defensa", spa: "At. Esp.", spd: "Def. Esp.", spe: "Velocidad", accuracy: "Precisión", evasion: "Evasión" };
const DURAN = { confusion: ["Confuso", 0, 120, 46], attract: ["Enamorado", 47, 120, 28], leechseed: ["Drenadoras", 76, 120, 46], substitute: ["Sustituto", 123, 120, 56], encore: ["Otra vez", 180, 120, 49], disable: ["Anulado", 0, 130, 46], flashfire: ["Fuego potenciado", 47, 130, 34], uproar: ["Alboroto", 82, 130, 52], destinybond: ["Mismo destino", 135, 130, 44],
  taunt: ["Mofa: solo ataques que hagan daño", 180, 130, 28], yawn: ["Bostezo: se va a dormir", 209, 130, 46], perish3: ["Canto Mortal: 3 turnos", 0, 140, 43], perish2: ["Canto Mortal: 2 turnos", 44, 140, 43], perish1: ["Canto Mortal: 1 turno", 88, 140, 42],
  curse: ["Maldito", 131, 140, 44], torment: ["Tormento: no puede repetir ataque", 176, 140, 52], partiallytrapped: ["Atrapado", 0, 150, 52], nightmare: ["Pesadilla", 53, 150, 56] };      // 27/12
// Lo que lleva encima según el motor. Los turnos del Canto Mortal, contra un amigo, salen del último aviso del combate
function loQueLleva(vol, L) {
  const s = new Set(Object.keys(vol));
  if (s.has("perishsong")) { let n = vol.perishsong.duration || 0; const log = P.R.b.log || []; for (let i = log.length - 1; i >= 0 && !n; i--) n = +(new RegExp(`^\\|-start\\|${L}\\w: [^|]*\\|perish(\\d)`).exec(log[i]) || [])[1] || 0; s.add("perish" + Math.min(3, n || 3)); }
  return s;
}
const CLIMA_ES = { RainDance: ["Lluvia", "water"], SunnyDay: ["Sol", "fire"], Sandstorm: ["Tormenta de arena", "ground"], Hail: ["Granizo", "ice"] };
const CLIMA_IMG = { RainDance: "lluvia", SunnyDay: "sol", Sandstorm: "arena", Hail: "granizo" };
const conSigno = (n) => (n > 0 ? "+" : "−") + Math.abs(n);
// 23/12 (Pau: «más estilo Pokémon»): chapas como las del juego (ENV, PAR…), cortas y con flecha. La hoja la hace _claude/cintia/graficos_batalla.py
const chapa = (t, x, y, w) => `<i class="chapa" role="img" aria-label="${t}" title="${t}" style="--cx:${x};--cy:${y};--w:${w}"></i>`;
const chapaStat = (k, n) => { const i = Object.keys(CORTO).indexOf(k), a = Math.abs(n); return chapa(`${CORTO[k]} ${conSigno(n)}`, i * 38, ((n < 0 ? 6 : 0) + a - 1) * 10, (a === 1 ? [35, 35, 37, 37, 35, 35, 35] : [36, 36, 38, 38, 36, 36, 36])[i]); };
const etiquetas = (boosts, duran) => Object.keys(CORTO).filter((k) => boosts[k]).map((k) => chapaStat(k, boosts[k]))
  .concat([...duran].filter((v) => DURAN[v]).map((v) => chapa(...DURAN[v]))).join("");
function ponerEtiquetas(L) { const v = P.ver[L]; caja(L).querySelector(".etiquetas").innerHTML = etiquetas(v.boosts, v.duran); }
// 21/12 (Pau: «nuestras partículas no me acaban de convencer»): el clima tiene dos capas. Detrás de los Pokémon, el fondo de
// Pokémon Showdown (img/clima, #r-cielo); delante, estas partículas, pintadas a la resolución real de la pantalla y con
// profundidad (las lejanas, pequeñas, lentas y tenues; las cercanas, grandes, rápidas y vivas). Lluvia en trazos con estela y
// salpicaduras en el suelo; granizo de hielo que gira y rebota partiéndose; arena en granos con estela y nubes de polvo que
// barren; sol con destellos de lente y motas de luz que suben. Con «reducir movimiento» se pinta un fotograma quieto.
const TIEMPO = { tipo: "", raf: 0 };
// 28/12: la cima del segundo rival. Nieve y granizo a los píxeles del juego, que arrecian con cada Pokémon suyo que cae (P.tormenta, 0-5); al ganarle, amaina (-1)
const FURIA = [.12, .22, .36, .52, .72, 1];
function nevar(cv) {
  const esc = $("r-escena"), x = cv.getContext("2d"), quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, A = (a, b) => a + Math.random() * (b - a), N = 300, B = 40;
  let W = 0, H = 0, F = 0, antes = 0, f = 0, visto = "", rafaga = 0; const ps = [], salta = [];
  const meta = () => (P.tormenta < 0 ? .02 : FURIA[Math.min(5, P.tormenta || 0)]);
  const medir = () => {      // un píxel del lienzo = un píxel del juego
    const r = cv.getBoundingClientRect(), s = esc.querySelector(".r-suelo-ella"), k = (s && s.offsetWidth / 126) || 2; if (r.width < 2) return;
    const w = Math.ceil(r.width / k), h = Math.ceil(r.height / k); if (w === W && h === H) return;
    for (const p of ps) { p.x *= w / (W || w); p.y *= h / (H || h); } cv.width = W = w; cv.height = H = h;
  };
  const nace = (p, arriba) => { const z = Math.random(); p.z = z < .45 ? 0 : z < .82 ? 1 : 2; p.x = A(-.05, 1.5) * W; p.y = arriba ? -A(1, 24) : A(0, 1) * H; p.v = A(.8, 1.2); p.s = A(.55, 1.05) * H; return p; };
  const COLOR = ["#7f8fb8", "#c3d2ee", "#ffffff"];
  const pinta = (dt, real = dt) => {
    F += (meta() - F) * Math.min(1, real * 1.4); rafaga += dt * (.7 + F);
    const viento = (14 + 210 * F * F) * (1 + .35 * Math.sin(rafaga) + .2 * Math.sin(rafaga * 2.7)), n = Math.round(B + (N - B) * F), cola = Math.round(F * 4);
    x.clearRect(0, 0, W, H);
    ps.forEach((p, i) => {
      if (p.y > H + 4 && i >= n) return;               // al amainar, los que sobran acaban de caer y no vuelven
      const px = Math.round(p.x), py = Math.round(p.y); x.fillStyle = COLOR[p.z];
      if (p.z === 2) { x.fillRect(px, py, 2, 2); x.fillStyle = "#9db6e0"; x.fillRect(px + 1, py + 1, 1, 1); if (cola > 1) { x.fillStyle = "#dfe9fb"; x.fillRect(px + 2, py - 1, cola, 1); } }
      else { x.fillRect(px, py, 1 + (p.z && cola > 2 ? 1 : 0), 1); if (p.z && cola) x.fillRect(px + 1, py - 1, cola, 1); }
      if (quieto) return;
      p.y += (46 + 34 * p.z) * p.v * (1 + F * .9) * dt; p.x -= viento * (.55 + .3 * p.z) * dt;
      if (p.z === 2 && p.y >= p.s && F > .05) { salta.push({ x: px, y: py, t: 0 }); p.y = H + 9; }
      if ((p.y > H + 4 || p.x < -8) && i < n) nace(p, p.y > H + 4); 
    });
    x.fillStyle = "#e8f0ff";
    for (let i = salta.length - 1; i >= 0; i--) { const s = salta[i], d = Math.round(s.t * 26); x.fillRect(s.x - d, s.y - d, 1, 1); x.fillRect(s.x + 1 + d, s.y - d, 1, 1); if ((s.t += dt) > .13) salta.splice(i, 1); }
  };
  const vuelta = (t) => {
    if (TIEMPO.tipo !== "Nevada" || !cv.isConnected) return;
    if ($("r-juego").hidden) { TIEMPO.raf = 0; TIEMPO.tipo = ""; return; }
    if (!W || f % 30 === 0) medir();
    if (W && !ps.length) for (let i = 0; i < N; i++) { nace(ps[ps.push({}) - 1], false); if (i >= B + (N - B) * meta()) ps[i].y = H + 9; F = meta(); }
    const real = antes ? Math.min(1, (t - antes) / 1000) : 1 / 60, dt = Math.min(.05, real); antes = t; f++;
    if (W && !quieto) pinta(dt, real);
    else if (W && visto !== W + "," + H + "," + P.tormenta) { visto = W + "," + H + "," + P.tormenta; F = meta(); ps.forEach((p, i) => { nace(p, false); if (i >= B + (N - B) * F) p.y = H + 9; }); pinta(0); }      // «reducir movimiento»: quieta, y solo se repinta si cambia
    TIEMPO.raf = requestAnimationFrame(vuelta);
  };
  TIEMPO.raf = requestAnimationFrame(vuelta);
}
const arrecia = (n) => { P.tormenta = n; $("r-escena").dataset.t = n; };
function tiempo(tipo) {
  if (tipo === "Hail" && $("r-juego").classList.contains("rival2")) tipo = "Nevada";
  let cv = $("r-tiempo");
  if (!cv) { cv = document.createElement("canvas"); cv.id = "r-tiempo"; cv.className = "r-tiempo"; cv.setAttribute("aria-hidden", "true"); $("r-escena").prepend(cv); }
  let cielo = $("r-cielo");                           // el fondo de cada clima es el de Pokémon Showdown (img/clima)
  if (!cielo) { cielo = document.createElement("div"); cielo.id = "r-cielo"; cielo.setAttribute("aria-hidden", "true"); $("r-escena").prepend(cielo); }
  if (TIEMPO.tipo === tipo && (tipo === "" || TIEMPO.raf)) return;
  TIEMPO.tipo = tipo; cancelAnimationFrame(TIEMPO.raf); TIEMPO.raf = 0;
  cielo.className = "r-cielo " + tipo;
  cv.classList.toggle("hay", !!tipo); if (!tipo) return;
  if (tipo === "Nevada") return nevar(cv);
  const x = cv.getContext("2d"), quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, A = (a, b) => a + Math.random() * (b - a);
  let W = 0, H = 0, E = 1, ps = [], extra = [], antes = 0, f = 0;
  const medir = () => {      // revisión 21/12: con la escena oculta no se mide (daba 1x1); si cambia de tamaño (girar el móvil), las partículas se reescalan
    const r = cv.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return;
    const d = Math.min((navigator.hardwareConcurrency || 8) <= 4 ? 1 : 2, devicePixelRatio || 1), w = Math.round(r.width * d), h = Math.round(r.height * d);
    if (w === W && h === H) return;
    if (w !== cv.width || h !== cv.height) { cv.width = w; cv.height = h; }
    if (W) {
      const kx = w / W, ky = h / H, ke = (w / 512) / E;
      for (const o of [...ps, ...extra, ...nubes]) for (const c in o) { const v = o[c]; if (typeof v !== "number") continue; if (c === "x") o[c] = v * kx; else if (c === "y" || c === "suelo") o[c] = v * ky; else if (/^(v|l|g|r|vx|vy)$/.test(c)) o[c] = v * ke; }
    }
    W = w; H = h; E = W / 512;                          // E: escala, 1 = escena de 512 px de ancho
  };
  medir();
  const capa = () => { const z = Math.random(); return z < .45 ? .45 : z < .8 ? .75 : 1.1; };      // lejos, medio, cerca
  const nuevo = (arriba) => {
    const z = capa();
    if (tipo === "RainDance") return { z, x: A(-.1, 1.25) * W, y: arriba ? A(-.3, -.05) * H : A(-.2, 1) * H, v: A(1500, 2100) * z * E, l: A(26, 46) * z * E, g: A(.8, 1.3) * z * E * 2, suelo: A(.6, 1.02) * H };
    if (tipo === "Hail") return { z, x: A(-.1, 1.2) * W, y: arriba ? A(-.3, -.05) * H : A(-.2, 1) * H, v: A(520, 720) * z * E, r: A(3.2, 5.4) * z * E, a: A(0, 6.28), va: A(-6, 6), suelo: A(.62, 1.02) * H, vy: 0 };
    if (tipo === "Sandstorm") return { z, x: arriba ? A(1, 1.15) * W : A(0, 1) * W, y: A(0, 1) * H, v: A(700, 1300) * z * E, r: A(.8, 2) * z * E, o: A(0, 6.28), c: ["255,232,180", "236,196,128", "214,164,96", "255,246,214"][Math.floor(A(0, 4))] };
    return { z, x: A(0, 1) * W, y: arriba ? H * A(1, 1.1) : A(0, 1) * H, v: A(14, 34) * z * E, r: A(1.5, 4) * z * E, o: A(0, 6.28), vida: A(0, 1) };      // sol: motas de luz que suben
  };
  const cuantos = { RainDance: 170, Hail: 60, Sandstorm: 260, SunnyDay: 38 }[tipo];
  let nubes = [];
  const poblar = () => {      // cuando ya se sabe el tamaño de la escena
  for (let i = 0; i < cuantos; i++) ps.push(nuevo(false));
  ps.sort((a, b) => a.z - b.z);                        // primero las lejanas
  nubes = tipo === "Sandstorm" ? Array.from({ length: 7 }, () => ({ x: A(0, 1.4) * W, y: A(.05, .95) * H, r: A(90, 190) * E, v: A(260, 460) * E, a: A(.12, .24) })) : [];
  };
  if (W) poblar();
  const pinta = (dt) => {
    x.clearRect(0, 0, W, H);
    if (tipo === "RainDance") {
      x.lineCap = "round";
      const dx = -.26;                                  // la lluvia cae un poco inclinada, de derecha a izquierda
      for (const z of [.45, .75, 1.1]) {               // revisión 21/12: sin un degradado por gota (móviles flojos): cada capa de una vez, cabeza blanca y estela tenue
        x.lineWidth = 2.1 * z * E;
        x.strokeStyle = `rgba(225,238,255,${.25 + .2 * Math.min(1, z)})`; x.beginPath();
        for (const p of ps) if (p.z === z) { x.moveTo(p.x, p.y); x.lineTo(p.x - dx * p.l, p.y - p.l); }
        x.stroke();
        x.strokeStyle = `rgba(250,252,255,${.55 + .4 * Math.min(1, z)})`; x.beginPath();
        for (const p of ps) if (p.z === z) { x.moveTo(p.x, p.y); x.lineTo(p.x - dx * p.l * .45, p.y - p.l * .45); }
        x.stroke();
      }
      for (const p of ps) {
        if (!quieto) {
          p.y += p.v * dt; p.x += dx * p.v * dt;
          if (p.z > .6 && p.y >= p.suelo) { extra.push({ x: p.x, y: p.suelo, t: 0, z: p.z, gotas: [0, 1, 2].map(() => ({ vx: A(-90, 90) * E, vy: A(-170, -90) * E })) }); Object.assign(p, nuevo(true)); }
          else if (p.y - p.l > H || p.x < -40 * E) Object.assign(p, nuevo(true));
        }
      }
      extra = extra.filter((s) => {                     // salpicadura: un anillo que se abre en el suelo y tres gotitas que saltan
        const k = s.t / .38, a = (1 - k) * .75;
        x.strokeStyle = `rgba(225,238,255,${a})`; x.lineWidth = 1.1 * E * s.z * 1.6;
        x.beginPath(); x.ellipse(s.x, s.y, (3 + 13 * k) * E * s.z, (1 + 3.5 * k) * E * s.z, 0, 0, 6.28); x.stroke();
        x.fillStyle = `rgba(235,244,255,${a})`;
        for (const q of s.gotas) { const px = s.x + q.vx * s.t, py = s.y + q.vy * s.t + 520 * E * s.t * s.t; x.beginPath(); x.arc(px, py, 1.3 * E * s.z * 1.4, 0, 6.28); x.fill(); }
        s.t += dt; return s.t < .38;
      });
    } else if (tipo === "Hail") {
      for (const p of ps) {
        x.save(); x.translate(p.x, p.y); x.rotate(p.a);
        const r = p.r, g = x.createLinearGradient(-r, -r, r, r);
        g.addColorStop(0, "#ffffff"); g.addColorStop(.55, "#dff2ff"); g.addColorStop(1, "#9cc8ee");
        x.globalAlpha = .55 + .45 * Math.min(1, p.z);
        x.fillStyle = g; x.strokeStyle = "rgba(90,140,200,.85)"; x.lineWidth = Math.max(1, .8 * E * p.z * 1.5);
        x.beginPath(); for (let i = 0; i < 6; i++) { const an = i * 1.047, rr = i % 2 ? r * .78 : r; x.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } x.closePath(); x.fill(); x.stroke();
        x.fillStyle = "rgba(255,255,255,.95)"; x.beginPath(); x.arc(-r * .3, -r * .32, r * .28, 0, 6.28); x.fill();      // brillo
        x.restore(); x.globalAlpha = 1;
        if (!quieto) {
          p.a += p.va * dt;
          if (p.vy) { p.vy += 1400 * E * dt; p.y += p.vy * dt; p.x -= 60 * E * dt; if (p.y > p.suelo + 2) Object.assign(p, nuevo(true)); }
          else { p.y += p.v * dt; p.x -= p.v * .32 * dt; if (p.z > .6 && p.y >= p.suelo) { p.vy = -A(160, 260) * E; for (let i = 0; i < 3; i++) extra.push({ x: p.x, y: p.y, vx: A(-120, 120) * E, vy: A(-220, -80) * E, t: 0, r: p.r * .35 }); } }
          if (p.y > H + 20 || p.x < -20) Object.assign(p, nuevo(true));
        }
      }
      x.fillStyle = "rgba(230,245,255,.9)";
      extra = extra.filter((s) => { const px = s.x + s.vx * s.t, py = s.y + s.vy * s.t + 900 * E * s.t * s.t; x.globalAlpha = 1 - s.t / .45; x.fillRect(px - s.r, py - s.r, s.r * 2, s.r * 2); x.globalAlpha = 1; s.t += dt; return s.t < .45; });
    } else if (tipo === "Sandstorm") {
      for (const n of nubes) {                          // nubes de polvo que barren de lado
        const g = x.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
        g.addColorStop(0, `rgba(222,178,110,${n.a})`); g.addColorStop(1, "rgba(222,178,110,0)");
        x.fillStyle = g; x.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
        if (!quieto) { n.x -= n.v * dt; n.y += Math.sin((f + n.r) / 40) * 20 * E * dt; if (n.x + n.r < 0) Object.assign(n, { x: W + n.r, y: A(.05, .95) * H }); }
      }
      x.lineCap = "round";
      for (const p of ps) {
        const y = p.y + Math.sin(p.o) * 5 * E, l = p.v * .028;      // grano con su estela (color lleno, sin degradado por grano)
        x.strokeStyle = `rgba(${p.c},${.25 + .2 * Math.min(1, p.z)})`; x.lineWidth = p.r; x.beginPath(); x.moveTo(p.x, y); x.lineTo(p.x + l, y); x.stroke();
        x.fillStyle = `rgba(${p.c},${.6 + .4 * Math.min(1, p.z)})`; x.fillRect(p.x - p.r * .6, y - p.r * .6, p.r * 1.2, p.r * 1.2);
        if (!quieto) { p.x -= p.v * dt; p.o += 5 * dt; if (p.x + l < 0) Object.assign(p, nuevo(true)); }
      }
    } else {
      const sx = W * .9, sy = -H * .08, lat = quieto ? .5 : .5 + .5 * Math.sin(f / 50);
      x.globalCompositeOperation = "lighter";
      const g = x.createRadialGradient(sx, sy, 0, sx, sy, W * .55);       // el sol, arriba a la derecha
      g.addColorStop(0, `rgba(255,250,215,${.55 + .15 * lat})`); g.addColorStop(.35, "rgba(255,214,120,.18)"); g.addColorStop(1, "rgba(255,200,90,0)");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (const [d, r, a, c] of [[.25, 26, .22, "255,240,180"], [.42, 12, .3, "255,255,230"], [.6, 40, .1, "180,220,255"], [.78, 18, .2, "255,210,150"], [.95, 60, .07, "255,240,200"]]) {      // destellos de lente
        const px = sx + (W * .1 - sx) * d, py = sy + (H * .95 - sy) * d, rg = x.createRadialGradient(px, py, 0, px, py, r * E);
        rg.addColorStop(0, `rgba(${c},${a * (.8 + .4 * lat)})`); rg.addColorStop(.7, `rgba(${c},${a * .4})`); rg.addColorStop(1, `rgba(${c},0)`);
        x.fillStyle = rg; x.beginPath(); x.arc(px, py, r * E, 0, 6.28); x.fill();
      }
      for (const p of ps) {                             // motas de luz que suben y titilan
        const v = Math.sin(p.vida * Math.PI), px = p.x + Math.sin(p.o) * 8 * E, rg = x.createRadialGradient(px, p.y, 0, px, p.y, p.r * 2.5);
        rg.addColorStop(0, `rgba(255,252,220,${.85 * v})`); rg.addColorStop(1, "rgba(255,230,160,0)");
        x.fillStyle = rg; x.beginPath(); x.arc(px, p.y, p.r * 2.5, 0, 6.28); x.fill();
        if (!quieto) { p.y -= p.v * dt; p.o += 1.2 * dt; p.vida += dt / 3.5; if (p.vida > 1 || p.y < -10) Object.assign(p, nuevo(true), { vida: 0, y: A(.3, 1) * H }); }
      }
      x.globalCompositeOperation = "source-over";
    }
  };
  const vuelta = (t) => {
    if (TIEMPO.tipo !== tipo || !cv.isConnected) return;
    if ($("r-juego").hidden) { TIEMPO.raf = 0; TIEMPO.tipo = ""; return; }      // revisión 21/12: fuera del combate no se sigue pintando
    if (!W) { medir(); if (!W) { TIEMPO.raf = requestAnimationFrame(vuelta); return; } poblar(); }
    const dt = antes ? Math.min(.05, (t - antes) / 1000) : 1 / 60; antes = t; f++;
    if (f % 30 === 0) medir();
    pinta(dt);
    TIEMPO.raf = requestAnimationFrame(vuelta);
  };
  if (quieto) { const una = () => { if (TIEMPO.tipo !== tipo) return; medir(); if (!W) return requestAnimationFrame(una); if (!ps.length) poblar(); pinta(0); }; una(); TIEMPO.raf = -1; } else TIEMPO.raf = requestAnimationFrame(vuelta);
}
// ---------- lo que se queda en el campo ----------
// 26/12 (Pau): cuántos turnos le quedan al clima y a las pantallas, y las púas y las rocas a la vista. Se cuenta leyendo el registro, así vale igual
// contra Cintia, contra un amigo y al volver a un combate a medias. Lo del rival no chiva nada: si no se sabe si lleva la roca que alarga, salen las dos
// cuentas («4-7»), como en Showdown.
const TRAMPAS = { spikes: 3, toxicspikes: 2, stealthrock: 1 }, DURA3 = { tailwind: 1 }, CON_ROCA = { reflect: "lightclay", lightscreen: "lightclay", RainDance: "damprock", SunnyDay: "heatrock", Sandstorm: "smoothrock", Hail: "icyrock" };
const PANTALLAS = ["reflect", "lightscreen", "safeguard", "mist", "luckychant"];
const CAMPO_ES = { reflect: "Reflejo", lightscreen: "Pantalla de Luz", safeguard: "Velo Sagrado", mist: "Neblina", tailwind: "Viento Afín", luckychant: "Conjuro", trickroom: "Espacio Raro", gravity: "Gravedad" };
const CHAPAS_CAMPO = {"reflect": [0, 0, 48], "lightscreen": [49, 0, 32], "safeguard": [82, 0, 30], "mist": [113, 0, 46], "tailwind": [0, 13, 40], "luckychant": [41, 13, 48], "trickroom": [90, 13, 38], "gravity": [0, 26, 54], "1": [55, 26, 11], "2": [67, 26, 12], "3": [80, 26, 12], "4": [93, 26, 12], "5": [106, 26, 12], "6": [119, 26, 12], "7": [132, 26, 12], "8": [145, 26, 12], "1-4": [0, 39, 21], "2-5": [22, 39, 22], "3-6": [45, 39, 22], "4-7": [68, 39, 22], "5-8": [91, 39, 22], "∞": [114, 39, 16]};
const campoVacio = () => ({ p1: {}, p2: {}, todo: {}, clima: null, mueve: "", quien: "", ult: "", lleva: {} });
function cuentaNueva(que, quien) {
  const roca = CON_ROCA[que], base = DURA3[que] ? 3 : 5;
  if (!roca) return { van: 0, min: base, max: base };
  const C = P.campo, n = C.mueve === quien ? C.quien : "", ya = C.lleva[quien + n], v = P.visto["p2" + n];      // quien lo puso, no quien está ahora en el campo: al volver a un combate a medias puede ser otro
  const p = P.R.b.sides[quien === "p1" ? 0 : 1].pokemon.find((q) => q.name === n);
  const lleva = ya !== undefined ? ya : quien === "p1" ? (p ? aId(p.set.item) : null) : v && v.obj && !v.obj.gastado ? aId(v.obj.n) : null;
  if (lleva === roca && C.embargo && C.embargo[quien]) return { van: 0, min: 5, max: 5 };      // con Embargo el objeto no hace nada
  if (lleva === roca && (quien === "p1" && p ? aId(p.ability || p.set.ability) === "klutz" : /^(Buneary|Lopunny)$/.test(n))) return { van: 0, min: 5, max: quien === "p1" ? 5 : 8 };      // ni con Zoquete
  return lleva === null ? { van: 0, min: 5, max: 8 } : lleva === roca ? { van: 0, min: 8, max: 8 } : { van: 0, min: 5, max: 5 };
}
// "3", "4-7" o "∞". Si ya tendría que haberse acabado y sigue, es que llevaba la roca
function quedan(c) {
  if (c.inf) return "∞";
  const a = c.min - c.van, b = c.max - c.van;
  return a > 0 ? (a === b ? `${a}` : `${a}-${b}`) : `${Math.max(1, 8 - c.van)}`;
}
function seguirCampo([k, x, y, ...r]) {
  const C = (P.campo = P.campo || campoVacio()), id = aId(y), F = C[lado(x || "")];
  if (k === "move") { C.mueve = lado(x); C.quien = nom(x).replace(" enemigo", ""); C.ult = id; }
  else if (k === "-item") C.lleva[lado(x) + nom(x).replace(" enemigo", "")] = id;
  else if (k === "-enditem") C.lleva[lado(x) + nom(x).replace(" enemigo", "")] = "";
  else if (k === "switch" || k === "drag") { C.ult = ""; if (C.embargo) C.embargo[lado(x)] = false; }
  else if ((k === "-start" || k === "-end") && id === "embargo") (C.embargo = C.embargo || {})[lado(x)] = k === "-start";
  else if (k === "-weather") {
    if (x === "none") C.clima = null;
    else if (y === "[upkeep]") { if (C.clima) C.clima.van++; }
    else C.clima = [y, ...r].some((q) => /^\[from\] ability/.test(q || "")) || !C.mueve ? { inf: true } : cuentaNueva(x, C.mueve);      // 27/12: el que ya está antes del primer ataque es el del sitio (la cima nevada) y tampoco se acaba
         // en Platino, el que trae una habilidad no se acaba solo
  } else if (k === "-sidestart" && F) { if (TRAMPAS[id]) F[id] = Math.min(TRAMPAS[id], (F[id] || 0) + 1); else F[id] = cuentaNueva(id, lado(x)); }
  else if (k === "-sideend" && F) { if (!(id in F)) return false; delete F[id]; }      // Despejar lo dice dos veces: la segunda, callada
  else if (k === "-fieldstart") C.todo[aId(x)] = { van: 0, min: 5, max: 5 };
  else if (k === "-fieldend") delete C.todo[aId(x)];
  else if (k === "upkeep") for (const g of [C.p1, C.p2, C.todo]) for (const q in g) if (!TRAMPAS[q]) g[q].van++;
}
const chapaCampo = (q, t) => { const [x, y, w] = CHAPAS_CAMPO[q]; return `<i class="chapa de-campo" ${t ? `role="img" aria-label="${t}" title="${t}"` : 'aria-hidden="true"'} style="--cx:${x};--cy:${y};--w:${w}"></i>`; };
const turnosEs = (n) => (n === "∞" ? "hasta que lo cambien" : n === "1" ? "queda 1 turno" : `quedan ${n.replace("-", " o ")} turnos`);
const chapaTurnos = (q, c) => `<span class="turnos">${chapaCampo(q, `${CAMPO_ES[q]}: ${turnosEs(quedan(c))}`)}${chapaCampo(quedan(c))}</span>`;
// Dónde se apoya cada trampa, en píxeles del juego desde la esquina del dibujo del Pokémon: [x, y del suelo, qué roca]. Las de y pequeña quedan detrás de él
const SITIOS = {
  p2: { spikes: [[-4, 85], [74, 86], [16, 71], [58, 71], [30, 88], [48, 88]], toxicspikes: [[-18, 82], [90, 82], [8, 88], [62, 89]], stealthrock: [[-15, 73, 2], [-1, 71, 3], [78, 74, 1], [96, 73, 3]] },
  p1: { spikes: [[-3, 76], [78, 77], [96, 75], [14, 78], [60, 79], [36, 80]], toxicspikes: [[-20, 77], [112, 77], [4, 80], [86, 80]], stealthrock: [[-16, 66, 1], [6, 63, 3], [80, 66, 2], [97, 65, 3]] } };
const CUANTAS = { spikes: 2, toxicspikes: 2, stealthrock: 4 }, ANCHO_TRAMPA = { pua: 12, toxica: 15, roca1: 16, roca2: 12, roca3: 9 };
function capaCampo(c, donde) {
  let d = c.querySelector(".r-campo." + donde);
  if (!d) { d = document.createElement("div"); d.className = "r-campo " + donde; d.setAttribute("aria-hidden", "true"); const im = c.querySelector(".sprite"); if (donde === "atras") im.before(d); else im.after(d); }
  return d;
}
function igualar(d, quiero) {                          // solo se toca lo que cambia: lo demás no vuelve a aparecer
  for (const e of [...d.children]) if (!quiero.has(e.dataset.q)) { if (e.classList.contains("barrera") && e.dataset.q) { e.dataset.q = ""; e.classList.add("cae"); setTimeout(() => e.remove(), 420); } else if (e.dataset.q) e.remove(); }
  for (const [q, [clase, estilo, html]] of quiero) {
    let e = [...d.children].find((z) => z.dataset.q === q);
    if (!e) { e = document.createElement("div"); e.dataset.q = q; e.className = clase; e.innerHTML = html; d.append(e); }
    e.style.cssText = estilo;
  }
}
// 27/12: el cristal es como el que dibuja el juego en Reflejo y Pantalla de Luz (plano, con su marco y sus vetas), píxel a píxel y a la medida de cada Pokémon
const CRISTAL = { reflect: ["22,74,168", "92,168,255", "222,240,255"], lightscreen: ["158,96,0", "255,196,40", "255,247,210"], safeguard: ["24,120,92", "90,226,176", "226,255,243"], mist: ["78,96,128", "186,206,232", "246,250,255"], luckychant: ["160,48,110", "255,138,196", "255,232,244"], tailwind: ["24,92,108", "96,200,212", "222,250,252"] }, HOJAS = new Map(), MEDIDAS = new Map();
function hojaCristal(q, w, h, tipo) {                  // tipo: "delante" del Pokémon (casi limpio), "atras", o "marco" (el segundo, que solo asoma)
  const k = [q, w, h, tipo].join(); if (HOJAS.has(k)) return HOJAS.get(k);
  const l = document.createElement("canvas"), x = l.getContext("2d"), [os, me, cl] = CRISTAL[q], [fondo, veta] = { delante: [.1, .3], atras: [.24, .55], marco: [0, 0] }[tipo]; l.width = w; l.height = h;
  const pinta = (c, a, ...r) => { x.fillStyle = `rgba(${c},${a})`; x.fillRect(...r); };
  if (fondo) {
    pinta(me, fondo, 4, 2, w - 8, h - 4);
    for (const [de, a, f, c] of [[.17, .21, 1, cl], [.24, .25, 1, cl], [.42, .5, .8, cl], [.5, .51, .8, me], [.57, .582, 1, cl], [.79, .86, .7, cl]]) for (let y = 2; y < h - 2; y++) {
      const i = Math.max(4, Math.round((w + h) * de) - y), j = Math.min(w - 4, Math.max(Math.round((w + h) * a), Math.round((w + h) * de) + 1) - y); if (j > i && !(de === .57 && i < w * .6)) pinta(c, veta * f, i, y, j - i, 1);
    }
  }
  for (const [n, c, a] of [[3, me, .5], [2, me, .8]]) { pinta(c, a, n, 2, 1, h - 4); pinta(c, a, w - 1 - n, 2, 1, h - 4); }
  pinta(cl, .92, 1, 1, w - 2, 1); pinta(cl, .92, 1, h - 2, w - 2, 1); pinta(cl, .92, 1, 2, 1, h - 4); pinta(cl, .92, w - 2, 2, 1, h - 4);
  pinta(os, .92, 1, 0, w - 2, 1); pinta(os, .92, 1, h - 1, w - 2, 1); pinta(os, .92, 0, 1, 1, h - 2); pinta(os, .92, w - 1, 1, 1, h - 2);
  HOJAS.set(k, l.toDataURL()); return HOJAS.get(k);
}
function medida(im) {                                  // lo que ocupa de verdad el dibujo dentro de sus 80x80: [izquierda, arriba, derecha, abajo]
  const k = im.src, no = [8, 16, 72, 80]; if (MEDIDAS.has(k)) return MEDIDAS.get(k); if (!im.complete || !im.naturalWidth) return no;
  try {
    const l = document.createElement("canvas"), x = l.getContext("2d", { willReadFrequently: true }); l.width = l.height = 80; x.drawImage(im, 0, 0, 80, 80);
    const d = x.getImageData(0, 0, 80, 80).data, m = [80, 80, 0, 0]; for (let i = 0; i < 6400; i++) if (d[i * 4 + 3] > 40) { const a = i % 80, b = i / 80 | 0; m[0] = Math.min(m[0], a); m[1] = Math.min(m[1], b); m[2] = Math.max(m[2], a + 1); m[3] = Math.max(m[3], b + 1); }
    MEDIDAS.set(k, m[2] ? m : no); return MEDIDAS.get(k);
  } catch { return no; }
}
function sitioCristal(L, n) {
  const im = caja(L).querySelector(".sprite"), [a, b, c, d] = medida(im), baja = parseFloat(im.style.getPropertyValue("--baja")) || 0;
  const w = Math.max(50, Math.min(88, c - a + 12)), pie = L === "p1" ? 80 : Math.min(86, d + baja + 4), h = Math.max(L === "p1" ? 56 : 50, Math.min(pie - (L === "p1" ? -8 : 1) - 5 * (n - 1), pie - (b + baja) + 7));      // sin salirse de la escena por arriba
  return { w, h, x: Math.round((a + c - w) / 2), y: pie - h };
}
// El cristal brilla cuando frena un golpe: Reflejo, los físicos; Pantalla de Luz, los especiales (los críticos lo atraviesan)
function frenar(L, g) {
  const e = g && !g.critico && caja(L).querySelector(`.barrera[data-q="${{ Physical: "reflect", Special: "lightscreen" }[g.clase]}"]`);
  if (e) { e.classList.remove("frena"); void e.offsetWidth; e.classList.add("frena"); }
}
const CIFRAS = {"1": ".#.|##.|.#.|.#.|.#.|.#.|###", "2": ".###.|#...#|....#|..##.|.#...|#....|#####", "3": "####.|....#|....#|.###.|....#|....#|####.", "4": "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.", "5": "#####|#....|####.|....#|....#|#...#|.###.", "6": ".###.|#....|#....|####.|#...#|#...#|.###.", "7": "#####|....#|...#.|..#..|..#..|.#...|.#...", "8": ".###.|#...#|#...#|.###.|#...#|#...#|.###."};
CIFRAS["-"] = "...|...|...|###|...|...|...";
// 27/12 (Pau): los turnos van en una placa en el borde del propio cristal, de su color: a la izquierda en el del rival, a la derecha en el tuyo
const PLACAS = new Map();
function placaTurnos(q, t) {                           // [dibujo, ancho]
  const k = q + t; if (PLACAS.has(k)) return PLACAS.get(k);
  const f = [...t].map((n) => CIFRAS[n].split("|")), w = f.reduce((n, c) => n + c[0].length + 1, 7), l = document.createElement("canvas"), x = l.getContext("2d"), [os, , cl] = CRISTAL[q].map((v) => `rgb(${v})`); l.width = w; l.height = 13;
  x.fillStyle = os; x.fillRect(1, 0, w - 2, 13); x.fillRect(0, 1, w, 11); x.fillStyle = cl; x.fillRect(1, 1, w - 2, 11); x.fillStyle = os; x.fillRect(2, 2, w - 4, 9); x.fillStyle = "#fff";
  let a = 4; for (const c of f) { c.forEach((r, j) => [...r].forEach((v, i) => { if (v === "#") x.fillRect(a + i, 3 + j, 1, 1); })); a += c[0].length + 1; }
  PLACAS.set(k, [l.toDataURL(), w]); return PLACAS.get(k);
}
function ponerPlacas(L, c, F, pant) {                  // detrás de las del cristal, las de lo que no lo lleva (Viento Afín), con su dibujo
  const todos = [...pant, ...Object.keys(F).filter((q) => CRISTAL[q] && !pant.includes(q))], z = todos.length ? sitioCristal(L, pant.length || 1) : null, s = L === "p1" ? 1 : -1;
  let d = c.querySelector(".r-placas"); if (!d) { d = document.createElement("div"); d.className = "r-campo r-placas"; d.setAttribute("aria-hidden", "true"); c.querySelector(".r-hab").before(d); }
  igualar(d, new Map(todos.map((q, i) => {
    const t = quedan(F[q]), [src, w] = placaTurnos(q, t), solo = !pant.includes(q);
    const x = Math.round((s > 0 ? z.x + z.w - 1 : z.x + 1) + 5 * s * Math.min(i, Math.max(0, pant.length - 1)) - w / 2), y = Math.max(s > 0 ? 12 : 4, z.y + 5) + i * 16;
    return [q + t, ["quedaturnos", `--x:${x};--y:${y};--w:${w}`, `<img src="${src}" alt="">` + (solo ? `<img class="que" src="img/platino/campo_e_${q}.png" alt="">` : "")]];
  })));
}
function ponerCampo() {
  for (const L of ["p1", "p2"]) {
    const F = P.campo ? P.campo[L] : {}, c = caja(L), atras = new Map(), delante = new Map(), lugar = L === "p1" ? "cerca" : "lejos";
    for (const t in TRAMPAS) if (F[t]) SITIOS[L][t].slice(0, CUANTAS[t] * F[t]).forEach(([x, y, n], i) => {
      const que = t === "spikes" ? "pua" : t === "toxicspikes" ? "toxica" : "roca" + n;
      (y < (L === "p1" ? 68 : 76) ? atras : delante).set(t + i, [`trampa ${t}`, `--x:${x};--y:${y};--n:${i};--w:${ANCHO_TRAMPA[que] * (L === "p1" ? 1.35 : 1)}`, `<img src="img/platino/campo_${que}_${lugar}.png" alt="">`]);
    });
    const pant = PANTALLAS.filter((q) => F[q]), z = pant.length ? sitioCristal(L, pant.length) : null;
    // el cristal está entre los dos: el del rival, delante de él; el tuyo, detrás de tu Pokémon (lo ves de espaldas), así no lo tiñe
    pant.forEach((q, i) => (L === "p1" ? atras : delante).set(q, ["barrera", `--n:${i};--x:${z.x};--y:${z.y};--w:${z.w};--h:${z.h}`, `<img alt=""><b></b>`]));
    igualar(capaCampo(c, "atras"), atras); igualar(capaCampo(c, "delante"), delante);
    ponerPlacas(L, c, F, pant);
    pant.forEach((q, i) => { const g = c.querySelector(`.barrera[data-q="${q}"] img`), s = hojaCristal(q, z.w, z.h, i ? "marco" : L === "p1" ? "atras" : "delante"); if (g.src !== s) g.src = s; });
    const hay = Object.keys(F).map((q) => (TRAMPAS[q] ? { spikes: "Púas", toxicspikes: "Púas Tóxicas", stealthrock: "Trampa Rocas" }[q] + (F[q] > 1 ? ` (${F[q]} capas)` : "") : `${CAMPO_ES[q]}: ${turnosEs(quedan(F[q]))}`));
    let r = c.querySelector(".r-duran");
    if (!r) { r = document.createElement("div"); r.className = "r-duran"; r.setAttribute("role", "img"); c.querySelector(".r-hab").before(r); }
    r.hidden = !hay.length; r.setAttribute("aria-label", hay.join(". "));
  }
}
function ponerClima() {
  tiempo(CLIMA_ES[P.clima] ? P.clima : "");          // 21/12: la lluvia, el sol, la arena o el granizo se ven en la escena
  const c = CLIMA_ES[P.clima]; const C = P.campo || campoVacio(), n = c && C.clima ? quedan(C.clima) : "", todo = Object.keys(C.todo).filter((q) => CAMPO_ES[q]);
  $("r-clima").hidden = !c && !todo.length; $("r-clima").classList.toggle("sin", !c);
  $("r-clima").innerHTML = (c ? `<img src="img/platino/clima_${CLIMA_IMG[P.clima]}.png" alt="${c[0]}" title="${c[0]}" width="34" height="34">` : "") + `<span class="r-turnos">${n ? chapaCampo(n, `${c[0]}: ${turnosEs(n)}`) : ""}${todo.map((q) => chapaTurnos(q, C.todo[q])).join("")}</span>`;
  ponerCampo(); }      // 23/12 (Pau): un dibujo en vez del letrero
const aId = (t) => (t || "").replace(/^(move|ability|item): ?/, "").toLowerCase().replace(/[^a-z0-9]/g, "");
const ATRAPAN = new Set(["wrap", "bind", "clamp", "whirlpool", "firespin", "sandtomb", "magmastorm"]);
function apuntarCambio([k, x, y, z]) {               // sigue el registro línea a línea, para que cambie a la vez que el texto
  const L = lado(x), v = P.ver[L];
  if (k === "-clearallboost") { for (const q of ["p1", "p2"]) { P.ver[q].boosts = {}; ponerEtiquetas(q); } return; }
  if (!v || !v.boosts || !/^p\d\w:/.test(x)) return;
  if (k === "-boost" || k === "-unboost") v.boosts[y] = Math.max(-6, Math.min(6, (v.boosts[y] || 0) + (k === "-boost" ? +z : -z)));
  else if (k === "-setboost") v.boosts[y] = +z;
  else if (k === "-clearboost") v.boosts = {};
  else if (k === "-transform") v.boosts = { ...(P.ver[lado(y)] || {}).boosts };
  else if (k === "-start") { if (/^perish\d/.test(y)) for (const q of [...v.duran]) if (/^perish/.test(q)) v.duran.delete(q); v.duran.add(aId(y)); }
  else if (k === "-activate" && ATRAPAN.has(aId(y))) v.duran.add("partiallytrapped");
  else if (k === "-end" && (z || "").includes("partiallytrapped")) v.duran.delete("partiallytrapped");
  else if (k === "-end") v.duran.delete(aId(y));
  else return;
  ponerEtiquetas(L);
}
// Cartel de habilidad al lado de quien la tiene
let quitaCartel = {};
function cartelHabilidad(id, hab, extra = "") {
  const L = lado(id), c = caja(L).querySelector(".r-hab"), n = nom(id).replace(" enemigo", "");
  (P.visto[L + n] = P.visto[L + n] || { movs: new Set() }).hab = hab;
  if (P.callado) return;
  c.innerHTML = `<b>${efecto(hab)}</b>${extra ? `<small>${extra}</small>` : ""}`;
  c.classList.remove("sale"); void c.offsetWidth; c.classList.add("sale");
  clearTimeout(quitaCartel[L]); quitaCartel[L] = setTimeout(() => c.classList.remove("sale"), P.rapida ? 1300 : 2200);
}
function apuntarRival([k, x, y, z]) {                     // 23/12: los suyos que ya han salido, para la fila de arriba
  if (!/^(switch|drag|faint)$/.test(k) || lado(x) !== "p2") return;
  const n = nom(x).replace(" enemigo", ""), f = (P.visto.fila = P.visto.fila || new Map());
  if (k === "faint") { if (f.has(n)) Object.assign(f.get(n), { ko: true, on: false }); return; }
  for (const q of f.values()) q.on = false;
  if (!f.has(n)) f.set(n, { num: P.R.b.dex.species.get(y.split(", ")[0]).num, ko: false });
  const e = P.R.b.dex.species.get(y.split(", ")[0]); Object.assign(f.get(n), { t: e.types, nv: +(/, L(\d+)/.exec(y) || [0, 100])[1], st: leerPS(z).estado });
  Object.assign(f.get(n), { on: true, v: leerPS(z).ps / (leerPS(z).max || 1) });
}
// 23/12 (Pau): el objeto del rival, en su ficha, si el combate lo ha enseñado («recupera PS con Restos», «pierde PS por Vidasfera»…)
function apuntarObjeto(l) {
  const [k, x, y] = l, por = (l.find((q) => /^\[from\] item: /.test(q)) || "").slice(13), of = (l.find((q) => q.startsWith("[of]")) || "").slice(5);
  const id = por && of && k !== "-heal" ? of : x, n = nom(id).replace(" enemigo", "");
  if (lado(id) !== "p2") return;
  const v = () => (P.visto["p2" + n] = P.visto["p2" + n] || { movs: new Set() });
  if (k === "-enditem") v().obj = { n: y, gastado: true }; else if (k === "-item") v().obj = { n: y }; else if (por && !(v().obj && v().obj.gastado && v().obj.n === por)) v().obj = { n: por };      // la baya cura después de gastarse
}
function mirarHabilidad(l) {
  apuntarRival(l); apuntarObjeto(l);
  const [k, x, y, z] = l, desde = (l.find((q) => q.startsWith("[from] ability")) || "").slice(7), of = (l.find((q) => q.startsWith("[of]")) || "").slice(5);
  if (k === "habilidad") return cartelHabilidad(x, y, z);
  if (k === "-ability") { const c0 = P.callado; P.callado = true; cartelHabilidad(x, "ability: " + y); P.callado = c0; return; }      // 21/12: la caja de texto ya la nombra; solo se apunta en la ficha
  if (/^(-activate|-start|-end|cant)$/.test(k) && /^ability/.test(y || "")) return cartelHabilidad(x, y);
  if (desde) return cartelHabilidad(/^-(damage|status|start|weather|item|heal|immune|unboost|boost)$/.test(k) && of ? of : /^p\d/.test(x) ? x : of, desde);
  if (k === "move") {                                  // dos que el motor mete directamente en la cuenta
    const p = P.R.b.sides[lado(x) === "p1" ? 0 : 1].pokemon.find((q) => q.name === nom(x).replace(" enemigo", "")), mv = P.R.b.dex.moves.get(y);
    if (p && mv.basePower > 1 && ((p.ability === "adaptability" && p.hasType(mv.type)) || (p.ability === "hustle" && mv.category === "Physical"))) cartelHabilidad(x, "ability: " + p.getAbility().name, "más daño");
  }
}
// El motor dice «supereficaz» y «crítico» antes del golpe; en el juego primero pega y luego lo dice. Se ordena así
// y cada golpe se lleva apuntado cómo ha sido, para que pegue con más o menos fuerza.
const COMO = { "-supereffective": "muy", "-crit": "critico", "-resisted": "poco" };
function ordenarGolpes(lineas) {
  const out = [];
  let tipo = "", clase = "";
  for (let i = 0; i < lineas.length; i++) {
    const l = lineas[i];
    if (l[0] === "move") { tipo = tipoDeAtaque(l); const mv = P.R.b.dex.moves.get(l[2]); clase = mv.basePower > 1 ? mv.category : ""; }
    let j = i;
    while (lineas[j] && (COMO[lineas[j][0]] || lineas[j][0] === "habilidad" || lineas[j][0] === "debug")) j++;
    const d = lineas[j];
    if (!d || d[0] !== "-damage" || d.some((q) => q.startsWith("[from]"))) { out.push(l); continue; }
    const antes = lineas.slice(i, j), golpe = Object.assign([...d], { golpe: { tipo, clase } });
    for (const q of antes) if (COMO[q[0]]) golpe.golpe[COMO[q[0]]] = true;
    out.push(...antes.filter((q) => !COMO[q[0]]), golpe, ...antes.filter((q) => COMO[q[0]]));
    i = j;
  }
  // Los de varios golpes decían «No es muy eficaz…» en cada golpe: ahora una vez, tras el último, como en el juego (26/12)
  const dicho = new Set();
  for (let i = out.length - 1; i >= 0; i--) {
    const l = out[i], q = l[0] === "-supereffective" || l[0] === "-resisted" ? l[0] + l[1] : l[0] === "-activate" && l[2] === "Substitute" ? "sust" + l[1] : "";
    if (l[0] === "move") dicho.clear(); else if (q) { if (dicho.has(q)) out.splice(i, 1); else dicho.add(q); }
  }
  return out;
}
// Poder Oculto: con su tipo y su potencia de verdad (los sets de Showdown lo traen de Fuego, de Roca…)
const conHP = (mv, p) => (mv.id === "hiddenpower" && p && p.hpType ? { ...mv, id: mv.id, name: mv.name, type: p.hpType, basePower: p.hpPower || mv.basePower, category: mv.category, accuracy: mv.accuracy } : mv);
function tipoDeAtaque([, x, y]) {
  const mv = P.R.b.dex.moves.get(y), p = P.R.b.sides[lado(x) === "p1" ? 0 : 1].active[0];
  return mv.id === "hiddenpower" && p ? p.hpType || "Normal" : mv.type;
}
const vibrar = (v) => { try { if (navigator.vibrate) navigator.vibrate(v); } catch (e) {} };      // solo Android: el iPhone no deja
// Cada dibujo pisa donde en el juego: se baja lo que tenga vacío debajo y se sube lo que flote
function vestir(L, e) {
  const im = caja(L).querySelector(".sprite");
  im.crossOrigin = "anonymous"; im.dataset.e = e; im.src = L === "p1" ? sprEspalda(e) : spr(e);      // mismo modo que traerImg: si no, el navegador lo bajaba dos veces y se veía el de antes
  const A = numRival(modoSprite()) > 1 ? ALTURAS_2 : ALTURAS; im.style.setProperty("--baja", L === "p1" ? A.espalda[e] || 0 : (A.frente[e] || 0) - (A.vuela[e] || 0));
}
function golpear(L, g) {
  SON.toca(!g ? "golpecito" : g.muy || g.critico ? "golpazo" : g.poco ? "golpecito" : "golpe");
  const im = caja(L).querySelector(".sprite"), escena = $("r-escena"), fuerte = g && (g.muy || g.critico), flojo = g && g.poco && !g.critico;
  im.classList.add("dano"); setTimeout(() => im.classList.remove("dano"), 420);
  if (!g || flojo) return;
  escena.classList.remove("golpe", "golpazo"); void escena.offsetWidth; escena.classList.add(fuerte ? "golpazo" : "golpe");
  setTimeout(() => escena.classList.remove("golpe", "golpazo"), 480);
  vibrar(fuerte ? (L === "p1" ? [70, 40, 110] : [60, 30, 60]) : L === "p1" ? 45 : 25);
}
// La etiqueta de cada tipo es la del juego (graficos/sacar.py)
const chipTipo = (t) => (t === "???" ? "" : `<img class="tipo" src="img/platino/tipo_${t.toLowerCase()}.png" alt="${TIPO_ES[t] || t}" title="${TIPO_ES[t] || t}" width="64" height="28">`);
// Los tipos de Cintia, en su placa: no todo el mundo se sabe los 493
const ponerTipos = (tipos) => { $("r-ella").querySelector(".tipos").innerHTML = tipos.map(chipTipo).join(""); };
async function ponerPoke(L, e, { nombre, nivel, sexo, ps, max, estado, tipos }) {
  const R = P.R, c = caja(L), im = c.querySelector(".sprite"), src = L === "p1" ? sprEspalda(e) : spr(e);
  // 26/12: primero se recoge al que está (si está), y el nuevo no asoma hasta que su dibujo está listo. Antes cambiaba de golpe, y tras un K.O. subía desde el suelo
  const estaba = !c.classList.contains("vacia") && !im.classList.contains("fuera") && !im.classList.contains("ko"), foto = traerImg(src);
  if (typeof ANIM !== "undefined") await Promise.race([ANIM.fin(), new Promise((ok) => setTimeout(ok, 700))]);      // Rugido, Ida y Vuelta…: que acabe de fundirse
  if (P.R !== R) return false;
  im.classList.add("fuera"); c.querySelector(".r-hab").classList.remove("sale");
  if (estaba && !P.alFinal) await new Promise((ok) => setTimeout(ok, P.rapida || P.prisa ? 120 : 240));
  await foto;
  if (P.R !== R) return false;
  im.classList.add("quieto"); im.classList.remove("ko", "dano", "salta", "pega-yo", "pega-ella"); im.style.visibility = "";
  vestir(L, e); im.alt = nombre; await Promise.race([im.decode().catch(() => {}), new Promise((ok) => setTimeout(ok, 1500))]);
  if (P.R !== R) return false;
  if (!im.naturalWidth) setTimeout(() => { if (P.R === R && +im.dataset.e === e && !im.naturalWidth) { im.removeAttribute("src"); vestir(L, e); } }, 2500);      // sin red en ese momento: se vuelve a pedir
  void im.offsetWidth; im.classList.remove("quieto"); SON.toca("ball"); setTimeout(() => { if (P.R === R) SON.grito(e); }, 260);
  c.querySelector(".nombre").textContent = nombre; c.querySelector(".nivel").textContent = "Nv" + nivel;
  const s = c.querySelector(".sexo"); s.textContent = { F: "♀", M: "♂" }[sexo] || ""; s.className = "sexo " + (sexo || "").toLowerCase();
  P.ver[L] = { ...P.ver[L], ps: undefined }; ponerPS(L, ps, max, estado); if (L === "p2") ponerTipos(tipos);      // 21/12: el que entra no anima desde los PS del anterior
  Object.assign(P.ver[L], { boosts: {}, duran: new Set() }); ponerEtiquetas(L);
  c.classList.remove("vacia"); im.classList.remove("fuera", "ko"); if (P.campo) ponerCampo();      // el cristal se ajusta al que entra
  return true;
}
const apuntarVisto = (x, y) => { const n = lado(x) + nom(x).replace(" enemigo", ""); (P.visto[n] = P.visto[n] || { movs: new Set() }).movs.add(y); };
function mover(L, como) { const im = caja(L).querySelector(".sprite"); im.classList.add(como); setTimeout(() => im.classList.remove(como), 340); }
// 21/12: como en la 4.ª generación, los nombres de los Pokémon van en MAYÚSCULAS en la caja de texto («¿Qué debería hacer CLOYSTER?»)
function nombresMayus(t, R = P.R) {
  try {
    const ns = [...new Set(R.b.sides.flatMap((s) => s.pokemon.map((p) => p.name)))].sort((a, b) => b.length - a.length);
    if (!ns.length) return t;
    const re = new RegExp(`(^|[^\\p{L}])(${ns.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}])`, "gu");
    return t.replace(re, (m, a, n) => a + n.toUpperCase());
  } catch (e) { return t; }
}
// 21/12: si una frase no cabe en las 2 líneas de la caja, va por páginas de 2 líneas (como el juego), en vez de encoger la letra
async function decir(t, R = P.R) {
  const tx = $("r-texto"); t = nombresMayus(t, R);
  tx.classList.remove("largo"); tx.textContent = t;
  if (tx.scrollHeight <= tx.clientHeight + 1) return true;
  const pags = []; let va = "";
  for (const w of t.split(" ")) { const prueba = va ? va + " " + w : w; tx.textContent = prueba; if (va && tx.scrollHeight > tx.clientHeight + 1) { pags.push(va); va = w; } else va = prueba; }
  pags.push(va);
  for (let i = 0; i < pags.length; i++) { tx.textContent = pags[i]; if (i < pags.length - 1) { await espera(1100); if (P.R !== R) return false; } }
  return true;
}
// ¿El ataque de la línea i llega a hacer algo? Los que fallan, no afectan o chocan con Protección no llevan animación, como en el juego
function acierta(ls, i) {
  const id = P.R.b.dex.moves.get(ls[i][2]).id;
  if (typeof ANIM === "undefined" || P.alFinal || !ANIM.tiene(id)) return false;
  for (let j = i + 1; j < ls.length && !["move", "switch", "turn", "upkeep", "faint"].includes(ls[j][0]); j++) {
    const l = ls[j], k = l[0];
    if (k === "cant") return !(P.R.b.dex.moves.get(l[3]).id === id && (l[1] === ls[i][1] || /^ability/.test(l[2])));      // Puño Certero sin concentración, Explosión con Humedad…
    if (k === "-prepare" && ls[j + 1] && ls[j + 1][0] === "-anim") continue;      // con sol o Hierba Única carga y dispara en el mismo turno
    if (["-miss", "-fail", "-immune", "-notarget", "-prepare"].includes(k) || (k === "-activate" && /Protect|Detect/.test(l[2]))) return false;
  }
  return true;
}
const esGranizo = (l) => l[0] === "-damage" && l.some((q) => /^\[from\] ?Hail$/.test(q));
// 28/12: la última Ball del segundo rival. Vuelve a salir él, callan la música y el viento un segundo, «…», y la lanza
async function ultimaBall(R) {
  P.visto.ultima = true; const j = $("r-juego"); SON.baja(0); j.classList.add("ultima"); $("r-texto").textContent = suRival(R.modo).ultima;
  await espera(R.b.nieve ? 1500 : 2100); j.classList.remove("ultima"); if (P.R !== R) return false;
  if (R.b.nieve) arrecia(5); SON.baja(1); return true;
}
async function mostrar(lineas) {
  const R = P.R;
  const todas = ordenarGolpes(lineas); let animado = false;
  for (const [nl, l] of todas.entries()) {
    if (P.R !== R) return;
    const [k, x, y, z] = l, t = frase(l), mia = lado(x) === "p1", L = lado(x);
    mirarHabilidad(l); alDia(l, t);
    if (k === "habilidad") continue;
    if (k === "switch" || k === "drag") {
      const [esp, ...mas] = y.split(", "), p = leerPS(z), e = R.b.dex.species.get(esp);
      const jefe = !mia && !R.remoto && suRival(R.modo).ultima && caidosVistos(true) === 5 && !P.visto.ultima; if (jefe && !await ultimaBall(R)) return;
      if (!await decir(t, R)) return;
      if (!await ponerPoke(L, e.num, { nombre: nom(x).replace(" enemigo", ""), nivel: (mas.find((q) => /^L\d/.test(q)) || "L100").slice(1), sexo: mas.find((q) => /^[MF]$/.test(q)), ...p, tipos: e.types })) return;
      if (!mia) ponerBolas(true);
      if (jefe && e.name === suRival(R.modo).estrella) { const z = $("r-escena"); z.classList.remove("chispa"); void z.offsetWidth; z.classList.add("chispa"); vibrar([40, 60, 40, 60, 160]); setTimeout(() => z.classList.remove("chispa"), 900); }
      await espera(900); continue;
    }
    // 28/12: en la cima el granizo pega cada turno. Si os da a los dos, un aviso y las dos barras a la vez
    if (l.junto) continue;
    const otro = R.b.nieve && esGranizo(l) && todas[nl + 1] && esGranizo(todas[nl + 1]) && lado(todas[nl + 1][1]) !== L ? todas[nl + 1] : null;
    if (otro) {
      otro.junto = true; if (!await decir("¡El granizo os golpea a los dos!", R)) return;
      for (const q of [l, otro]) { const M = lado(q[1]), v = leerPS(q[2]); golpear(M); ponerPS(M, v.ps, v.max || P.ver[M].max, v.ps ? v.estado : undefined); }
      const visto = P.visto.granizo; P.visto.granizo = true; await espera(visto ? 420 : 1050); continue;
    }
    if (t && !await decir(t, R)) return;
    apuntarCambio(l);
    if (k === "upkeep" || /^-(weather|side(start|end)|field(start|end))$/.test(k)) ponerClima();
    if (k === "-start" && y === "typechange" && L === "p2" && z) ponerTipos(z.split("/"));
    if (k === "move") {
      apuntarVisto(x, y);
      animado = false;
      if (acierta(todas, nl)) {                        // 23/12: la animación del ataque, como en el juego (animaciones.js). Si no hay, como siempre
        await espera(260); if (P.R !== R) return;
        animado = await ANIM.jugar(R.b.dex.moves.get(y).id, mia ? "yo" : "ella", { escena: $("r-escena"), yo: $("r-yo").querySelector(".sprite"), ella: $("r-ella").querySelector(".sprite"), sigo: () => P.R === R && !P.alFinal, rapidez: () => (P.rapida ? 2.2 : 1) * (P.prisa ? 2 : 1), saltador: (f) => { P.saltar = f; } });
        P.saltar = null; if (P.R !== R) return;
        if (animado) continue;
      }
      if (R.b.dex.moves.get(y).category === "Status") mover(L, "salta");      // los que pegan embisten justo con el daño
      await espera(650);
    } else if (k === "-damage" || k === "-heal" || k === "-sethp") {
      const p = leerPS(y);
      if (l.golpe && !animado) { mover(mia ? "p2" : "p1", mia ? "pega-ella" : "pega-yo"); await espera(200); if (P.R !== R) return; }
      if (k === "-damage") { golpear(L, l.golpe); frenar(L, l.golpe); }
      ponerPS(L, p.ps, p.max || P.ver[L].max, p.ps ? p.estado : undefined);
      // 27/12: lo que se repite cada turno (Restos, veneno, arena…) se lee entero la primera vez del combate; después, más rápido
      const cada = (l.find((q) => /^\[from\]/.test(q)) || "").slice(6).trim(), va = /^(psn|tox|brn|Sandstorm|Hail|Leech Seed|item: (Leftovers|Black Sludge|Life Orb))$/.test(cada) && cada + L;
      if (k === "-damage" && /^(psn|tox|brn)$/.test(cada)) SON.toca(cada === "brn" ? "brn" : "psn");
      const visto = va && (P.visto.cada = P.visto.cada || new Set()).has(va); if (va) P.visto.cada.add(va);
      await espera(visto ? 650 : t ? 1050 : 750);
    } else if (k === "faint") {
      caja(x).querySelector(".sprite").classList.add("ko"); if (mia) { const b = [...$("r-equipo").children].find((q) => q.dataset.poke === nom(x)); if (b) { b.classList.add("caido"); b.classList.remove("activo"); const i = b.querySelector(".ps i"); if (i) i.style.width = 0; } } vibrar(130); SON.grito((R.b.sides[mia ? 0 : 1].pokemon.find((p) => p.name === nom(x).replace(" enemigo", "")) || { species: {} }).species.num, 0.82);
      await espera(mia ? 1100 : 750); if (P.R !== R) return;
      caja(x).classList.add("vacia");                  // 21/12: como en Platino, su caja de vida se va con él (ponerPoke la vuelve a sacar)
      if (!mia && (R.b.sides[1].pokemonLeft || !R.remoto)) {
        const c = $("r-cae"), p = R.b.sides[1].pokemon.find((q) => q.name === nom(x).replace(" enemigo", ""));
        c.querySelector("img").src = spr(p.species.num); c.querySelector("b").textContent = `${R.b.sides[1].pokemon.length - R.b.sides[1].pokemonLeft} de ${R.b.sides[1].pokemon.length}`;
        const ultimo = !R.b.sides[1].pokemonLeft; if (ultimo) SON.baja(0); c.classList.add("sale"); ponerBolas(true); if (R.b.nieve) arrecia(caidosVistos(true)); await espera(1150); c.classList.remove("sale"); if (P.R !== R) return;
      }
    } else {
      const enCampo = /^p\d\w:/.test(x || "") && P.ver[L] && P.ver[L].max;
      const suena = k === "-boost" ? +z && "sube" : k === "-unboost" ? +z && "baja" : k === "-status" ? (y === "tox" ? "psn" : y) : k === "cant" ? (/^(par|slp|frz)$/.test(y) ? y : "") : (k === "-start" || k === "-activate") && y === "confusion" ? "confuso" : k === "restaurar" ? "cura" : "";
      if (suena) SON.toca(suena);                      // 27/12: el sonido que pone el juego
      if (k === "-status" && enCampo) ponerPS(L, P.ver[L].ps, P.ver[L].max, y);
      if (k === "-curestatus" && enCampo) ponerPS(L, P.ver[L].ps, P.ver[L].max, "");
      if (k === "-transform") { const e = R.b.dex.species.get((R.b.sides[mia ? 0 : 1].active[0] || {}).species).num; if (e) vestir(L, e); }
      if (t) await espera(k === "-ability" ? 900 : /boost$|^-(status|start|weather|formechange)$/.test(k) ? 1350 : 1000);   // lo que cambia el combate, más rato; la habilidad ya sale en su cartel
    }
  }
}

// ---------- botones ----------
const barra = (p) => { const v = p.maxhp ? Math.max(p.hp > 0 ? 1 : 0, Math.round(p.hp * 48 / p.maxhp)) / 48 * 100 : 0; return `<span class="ps"><i class="${v > 50 ? "" : v > 20 ? "medio" : "poco"}" style="width:${v}%"></i></span>`; };
// 21/12: barra() redondea como la escena (48 píxeles), para que cambie de color en el mismo punto
// 27/12: el estado de cada uno de los tuyos, con las etiquetas del juego, sin abrir su ficha
const ESTADO_LARGO = { par: "paralizado", brn: "quemado", psn: "envenenado", tox: "gravemente envenenado", slp: "dormido", frz: "congelado" };
const suEstado = (p) => (p.status && !p.fainted && ESTADO_LARGO[p.status] ? `<i class="r-est ${p.status}" title="${ESTADO_LARGO[p.status]}"></i>` : "");
const nombreAtaque = (mv) => NOMBRES_ES.ataques[mv.num] || mv.name;
function pintarBotones() {
  const { b } = P.R, s = b.sides[0], act = s.active[0], pet = s.activeRequest, cambio = s.requestState === "switch";
  const ops = !cambio && pet && pet.active ? pet.active[0].moves : [];
  // la fila de abajo y la lista para sacar a otro, siempre en el mismo orden: el motor los cambia de sitio en cada cambio
  const orden = P.eq.map((p) => NOMBRES_ES.pokemon[p.especie]), equipo = s.pokemon.map((p, i) => ({ p, n: i + 1 })).sort((x, y) => orden.indexOf(x.p.name) - orden.indexOf(y.p.name));
  $("r-juego").classList.toggle("cambia", cambio);      // al elegir a quién sacar, el equipo entero ocupa el sitio de los ataques
  $("r-ataques").innerHTML = cambio ? equipo.map(({ p, n }) => `<button class="r-saca${p.fainted ? " caido" : ""}" data-saca="${n}" ${p.isActive ? "disabled" : ""}${p.fainted ? ' aria-label="' + esc(p.name) + ', debilitado: ver su ficha"' : ""}><img src="${spr(p.baseSpecies.num, undefined, 1)}" alt=""><span><b>${esc(p.name)}</b>
      ${p.fainted ? "<small>Debilitado</small>" : `<span class="tipos">${p.getTypes().map(chipTipo).join("")}</span>${barra(p)}<small>${p.hp}/${p.maxhp}${suEstado(p)}</small>`}</span></button>`).join("") : ops.map((m, i) => {
    const mv = conHP(b.dex.moves.get(m.id), act), sl = act.moveSlots.find((q) => q.id === m.id), descansa = m.id === "recharge", falla = mv.accuracy !== true && mv.accuracy < 100;
    return `<button data-mov="${i + 1}" class="t-${mv.type.toLowerCase()}" ${m.disabled ? "disabled" : ""}><b>${descansa ? "Descansar" : nombreAtaque(mv)}</b>${descansa ? "" : marcaEficacia(mv)}
      <small>${descansa ? "" : chipTipo(mv.type) + chipClase(mv.category)}${sl ? `<span class="r-pp">PP ${sl.pp}/${sl.maxpp}</span>` : ""}${descansa ? "" : `<span class="r-pot">${[mv.basePower > 1 ? `Potencia ${mv.basePower}` : "", falla ? `acierta ${mv.accuracy}&nbsp;%` : ""].filter(Boolean).join(", ")}</span>`}</small>
      ${descansa ? "" : `<span class="r-que"><i>${sl ? `<span class="q-pp">PP ${sl.pp}/${sl.maxpp}${mv.basePower > 1 || falla ? ", " : ""}</span>` : ""}${[mv.basePower > 1 ? `Potencia ${mv.basePower}` : "", falla ? `acierta ${mv.accuracy}&nbsp;%` : ""].filter(Boolean).join(", ")}</i> <span class="q-ef">${efectoAtaque(mv, act)}</span></span>`}</button>`;
  }).join("") + (ops.length ? '<button class="r-explica" data-explica="1">¿Qué hace cada ataque?</button>' : "");      // solo se ve en pantallas bajitas, donde la explicación no cabe en los botones
  $("r-equipo").innerHTML = equipo.map(({ p, n }) => `<button data-poke="${esc(p.name)}" data-n="${n}" class="${p.fainted ? "caido" : p.isActive ? "activo" : ""}"
    aria-label="${esc(p.name)}, ${p.fainted ? "debilitado" : `${p.hp} de ${p.maxhp} PS${ESTADO_LARGO[p.status] ? ", " + ESTADO_LARGO[p.status] : ""}`}"><img src="${spr(p.baseSpecies.num, undefined, 1)}" alt="">${suEstado(p)}${barra(p)}<span class="r-nom"><b>${esc(p.name)}</b><small>${p.fainted ? "Debilitado" : `${p.hp}/${p.maxhp}`}</small></span></button>`).join("");
}
function bloquear() { $("r-juego").classList.add("mira"); document.querySelectorAll("#r-ataques button, #r-equipo button").forEach((x) => (x.disabled = true)); }
const detras = (quieto) => { if (quieto) cerrarMini(); for (const x of $("r-juego").children) if (x.id !== "r-hoja") x.inert = quieto; };      // con un cartel abierto, el teclado no llega a los botones de detrás
const aparte = (si) => { for (const x of document.querySelectorAll("#sitio, #carta")) x.inert = si; };      // y en el combate, ni a la portada
function cerrarHoja() { $("r-hoja").hidden = true; P.hoja = 0; P.alCerrar = null; detras(false); if (TECLAS && P.R && !P.ocupado) { const b = $("r-ataques").querySelector("button:not(:disabled):not(.caido)"); if (b) b.focus({ preventScroll: true }); } }
const STATS_FICHA = [["hp", "PS"], ["spe", "Velocidad"], ["atk", "Ataque"], ["def", "Defensa"], ["spa", "At. Esp."], ["spd", "Def. Esp."]];
function filaAtaque(mv, pp, de) {
  const ef = efectoAtaque(mv, de);
  return `<li><div><b>${nombreAtaque(mv)}</b></div><span>${mv.basePower > 1 ? mv.basePower : "—"}</span><span>${mv.accuracy === true ? "—" : mv.accuracy}</span><span>${pp}</span><p><span class="r-chips">${chipTipo(mv.type)}${chipClase(mv.category)}</span><span>${ef || ""}</span></p></li>`;
}
const CAB_MOVS = '<li class="cab"><span>Ataque</span><span>Potencia</span><span>Precisión</span><span>PP</span></li>';
const cabecera = (p, vida, hab, extra, obj) => `<div class="r-ficha"><img src="${spr(p.species.num)}" alt=""><div>
    <h2>${esc(p.name)} <small>Nv ${p.level} ${{ F: "hembra", M: "macho" }[p.gender] || ""}</small></h2>
    <p class="r-tipos">${p.getTypes().map(chipTipo).join("")}${suEstado(p)}</p>
    <div class="r-vida">${barra(p)}<b>${vida}</b></div></div></div>
  ${extra ? `<div class="etiquetas">${extra}</div>` : ""}<p class="r-habilidad">${hab}</p>${obj ? `<p class="r-habilidad r-objeto">${obj}</p>` : ""}`;
const textoHab = (h) => `<b>${efecto("ability:" + h.name)}</b>${HAB_ES[h.num] || ""}`;
const textoObj = (p) => (p.item ? `<b>${efecto("item:" + p.item)}</b>${OBJ_ES[p.item] || ""}` : p.set.item ? `<b>Sin objeto</b>Ya ha gastado ${efecto("item:" + p.set.item)}.` : "");
const misEtiquetas = (p) => (p.isActive && !p.fainted ? etiquetas(p.boosts, loQueLleva(p.volatiles, P.R.b.sides[0].pokemon.includes(p) ? "p1" : "p2")) : "");
function abrirHoja(html, botones) {
  cerrarMini();
  $("r-hoja-dentro").className = "";
  $("r-hoja-dentro").innerHTML = html + '<div class="r-pie"></div>';
  const pie = $("r-hoja-dentro").querySelector(".r-pie");
  for (const [t, clase, f] of botones) { const x = document.createElement("button"); x.className = "boton " + clase; x.textContent = t; x.onclick = f; pie.append(x); }
  $("r-hoja").hidden = false; detras(true); $("r-hoja-dentro").scrollTop = 0; pie.lastElementChild.focus({ preventScroll: true });
}
function verPoke(i) {
  const { b } = P.R, s = b.sides[0], p = s.pokemon[i - 1], at = s.activeRequest && s.activeRequest.active && s.activeRequest.active[0];
  const otro = !p.fainted && !p.isActive && s.requestState, puede = otro && !(at && at.trapped);
  const M = P.R.muestra, ahora = (q, k) => (M && k !== "hp" ? q.storedStats[k] : statAhora(b, q, k));      // antes de empezar, como si nadie hubiera salido (Intimidación, Rastro, Descarga…)
  const tope = Math.max(...s.pokemon.flatMap((q) => STATS_FICHA.map(([k]) => ahora(q, k))));      // la barra más larga es la mejor estadística del equipo
  const orden = P.eq.map((q) => NOMBRES_ES.pokemon[q.especie]);      // los demás, arriba: se comparan sin cerrar la ficha
  const otros = s.pokemon.map((q, k) => ({ q, n: k + 1 })).sort((x, y) => orden.indexOf(x.q.name) - orden.indexOf(y.q.name));
  P.hoja = i;
  abrirHoja(`${otros.length > 1 ? `<div class="r-otros">${otros.map(({ q, n }) => `<button data-ver="${n}" class="${[q === p ? "este" : "", q.fainted ? "caido" : ""].join(" ").trim()}" aria-label="Ver a ${esc(q.name)}${q.fainted ? ", debilitado" : ""}"><img src="${spr(q.baseSpecies.num)}" alt="">${barra(q)}</button>`).join("")}</div>` : ""}${cabecera(p, p.fainted ? "Debilitado" : `${p.hp}/${p.maxhp} PS`, textoHab(M ? b.dex.abilities.get(p.baseAbility) : p.getAbility()), M ? "" : misEtiquetas(p), textoObj(p))}
    <dl class="r-stats" aria-label="Estadísticas">${STATS_FICHA.map(([k, n]) => {
      const v = ahora(p, k), base = k === "hp" ? v : p.storedStats[k];
      return `<div class="${v > base ? "sube" : v < base ? "baja" : ""}"><dt>${n}</dt><dd>${v !== base ? `<s aria-label="antes ${base}">${base}</s>` : ""}<b>${v}</b></dd><i><u style="width:${Math.min(100, v / tope * 100)}%"></u></i></div>`;
    }).join("")}</dl>
    <ul class="r-movs" aria-label="Ataques">${CAB_MOVS}${(p.isActive ? p.moveSlots : p.baseMoveSlots).map((m) => filaAtaque(conHP(b.dex.moves.get(m.id), p), `${m.pp}/${m.maxpp}`, p)).join("")}</ul>${palabras((p.isActive ? p.moveSlots : p.baseMoveSlots).map((m) => b.dex.moves.get(m.id)))}${p.fainted ? '<p class="r-ko">Está debilitado: no puede volver a salir en este combate.</p>' : otro && !puede && !P.eligiendo ? "<p>Ahora mismo no puedes cambiar.</p>" : ""}`,
  [["Volver", "linea", cerrarHoja], ...(P.eligiendo ? [[`Abrir con ${p.name}`, "oro", () => P.eligiendo && P.eligiendo.ok(i - 1)]] : puede ? [[`Sacar a ${p.name}`, "oro", () => { cerrarHoja(); elegir("switch " + i); }]] : [])]);
}
function verRival(cual) {                              // de Cintia solo se enseña lo que ya se ha visto en el combate. Con nombre, uno de los que ya sacó
  const { b } = P.R, s = b.sides[1], p = s.pokemon.find((q) => q.name === cual && !q.oculto) || s.active[0]; if (!p || p.oculto) return;
  const fila = [...(P.visto.fila || new Map()).keys()].map((n) => s.pokemon.find((q) => q.name === n)).filter(Boolean), v = P.visto["p2" + p.name] || { movs: new Set() };
  P.hoja = -1;
  const o = v.obj && b.dex.items.get(v.obj.n), obj = !o ? "" : v.obj.gastado ? `<b>Sin objeto</b>Ya ha gastado ${efecto("item:" + v.obj.n)}.` : `<b>${efecto("item:" + v.obj.n)}</b>${OBJ_ES[o.id] || ""}`;
  abrirHoja(`${fila.length > 1 ? `<div class="r-otros">${fila.map((q) => `<button data-rival="${esc(q.name)}" class="${[q === p ? "este" : "", q.fainted ? "caido" : ""].join(" ").trim()}" aria-label="Ver a ${esc(q.name)}${q.fainted ? ", debilitado" : ""}"><img src="${spr(q.species.num)}" alt="">${barra(q)}</button>`).join("")}</div>` : ""}${cabecera(p, p.fainted ? "Debilitado" : Math.max(1, Math.round(p.hp / p.maxhp * 100)) + " %", v.hab ? textoHab(b.dex.abilities.get(v.hab.replace(/^ability: ?/, ""))) : "<b>Habilidad</b>Todavía no la has visto.", misEtiquetas(p), obj)}
    <h3>Ataques que ya ha usado</h3>${v.movs.size ? `<ul class="r-movs">${CAB_MOVS}${[...v.movs].map((m) => filaAtaque(b.dex.moves.get(m), "?")).join("")}</ul>${palabras([...v.movs].map((m) => b.dex.moves.get(m)))}` : "<p>De momento, ninguno.</p>"}`, [["Volver", "linea", cerrarHoja]]);
}
// 26/12: con ataques apagados por un objeto Elección, Mofa u Otra Vez, se dice por qué (parecía un fallo)
function porQueApagados(s) {
  const p = s.active[0], pet = s.activeRequest && s.activeRequest.active && s.activeRequest.active[0];
  if (!pet || !pet.moves.some((m) => m.disabled)) return "";
  const libres = pet.moves.filter((m) => !m.disabled), v = p.volatiles;
  if (v.taunt && libres.length) return `${p.name} no puede usar ataques de estado: le han hecho Mofa.`;
  if (libres.length !== 1) return "";
  const solo = nombreAtaque(P.R.b.dex.moves.get(libres[0].id));
  if (v.encore) return `Le han hecho Otra Vez: ${p.name} solo puede repetir ${solo}.`;
  if (v.choicelock && /^choice/.test(p.item)) return `Con ${efecto("item:" + p.item)} solo puede repetir ${solo}.${pet.trapped ? "" : " Si cambias de Pokémon, se le quita."}`;
  return "";
}
let TECLAS = false; addEventListener("keydown", () => { TECLAS = true; }, true); addEventListener("pointerdown", () => { TECLAS = false; }, true);      // quien juega con teclado no pierde el sitio en cada turno
// 29/12: en pantallas grandes, a los lados del combate, su equipo (lo que ya ha enseñado) y el tuyo con nombre y PS. Se pone al día entre turno y turno, para no adelantar nada
function pintarPanel() {
  const R = P.R, j = $("r-juego"), si = !!R && !R.remoto; j.classList.toggle("a-lo-ancho", si); if (!si) return; let d = $("r-panel"); if (!d) { d = document.createElement("div"); d.id = "r-panel"; d.setAttribute("aria-hidden", "true"); j.append(d); }
  const s = R.b.sides[1], fila = [...(P.visto.fila || new Map()).keys()].map((n) => s.pokemon.find((q) => q.name === n)).filter(Boolean); for (const p of s.active) if (p && !fila.includes(p)) fila.push(p);
  d.innerHTML = `<p><img src="${suRival(R.modo).cara || `img/vs/cara_${numRival(R.modo)}.png`}" alt="">${esc(suRival(R.modo).n)}</p>` + Array.from({ length: s.pokemon.length }, (_, i) => { const p = fila[i]; return p ? `<div class="${p.fainted ? "caido" : p.isActive ? "activo" : ""}"><img src="${spr(p.baseSpecies.num)}" alt=""><span><b>${esc(p.name)}</b>${p.fainted ? "<small>Debilitado</small>" : barra(p) + `<small>${Math.max(1, Math.round(p.hp / p.maxhp * 100))} %</small>`}</span></div>` : '<div class="no"><img src="img/platino/ball.png" alt=""></div>'; }).join("");
}
function pedirJugada() {
  const s = P.R.b.sides[0];
  quePiense(P.R);
  $("r-juego").classList.remove("mira"); P.ocupado = false; P.libre = performance.now(); ponerBolas(); pintarBotones();
  if (typeof ANIM !== "undefined") ANIM.traer(((P.R.b.sides[0].active[0] || {}).moveSlots || []).map((m) => m.id));      // solo las del tuyo: pedir las de Cintia por adelantado chivaría sus ataques
  P.R.b.sides.forEach((q, k) => { const p = q.active[0]; if (!p || p.fainted) return;
    const L = "p" + (k + 1); ponerPS(L, p.hp, p.maxhp, p.status); Object.assign(P.ver[L], { boosts: { ...p.boosts }, duran: loQueLleva(p.volatiles, L) }); ponerEtiquetas(L); if (k) ponerTipos(p.getTypes());
    const im = caja(L).querySelector(".sprite"); if (+im.dataset.e !== p.species.num) vestir(L, p.species.num); im.classList.remove("fuera", "ko"); im.style.visibility = ""; caja(L).classList.remove("vacia"); });   // por si alguna línea rara no movió la barra
  const nuevo = !ALMACEN.getItem("reto-cintia-rapido-sabe") && P.R.b.turn;      // en el primer combate de cada uno, dos pistas
  $("r-texto").textContent = s.requestState === "switch" ? P.R.remoto ? "¿A quién sacas? Tócalo y te enseño lo que tiene." : "¿A quién sacas? Arrástralo al campo, o tócalo y ves qué tiene." : nuevo === 1 ? "Elige un ataque, o toca a uno de tu equipo para verlo y sacarlo." :
    nuevo === 2 ? "Si tocas aquí mientras pelean, va más rápido. ¿Qué ataque ahora?" : nuevo === 3 && !P.R.remoto ? "Para sacar a otro, arrástralo al campo. Y si tocas aquí, repasas el turno." : porQueApagados(s) || `¿Qué debería hacer ${s.active[0].name.toUpperCase()}?`;
  if (nuevo > 3) ALMACEN.setItem("reto-cintia-rapido-sabe", "1");
  if (TECLAS && [document.body, $("r-juego")].includes(document.activeElement)) { const b = $("r-ataques").querySelector("button:not(:disabled):not(.caido)"); if (b) b.focus({ preventScroll: true }); }
  pintarPanel();
  const mio = s.active[0]; if (mio && !mio.fainted && s.requestState === "move" && mio.hp <= mio.maxhp / 5) SON.toca("pocosps");      // 27/12: el aviso de pocos PS, una vez por turno
}
// 24/12 (Pau): Cintia piensa en un hilo aparte desde que se juega un turno hasta que eliges el siguiente. Nunca se la espera
// 25/12: la marca está puesta solo mientras piensa con la página a la vista. Si al cargar sigue ahí, el móvil cerró la página de golpe (memoria): esta vez, sin ese hilo
const MARCA_PIENSA = "reto-cintia-piensa", marcaPiensa = (si) => { try { if (si) sessionStorage.setItem(MARCA_PIENSA, "1"); else sessionStorage.removeItem(MARCA_PIENSA); } catch (e) {} };
let PENSADOR = null, piensaEn = "";
try { if (sessionStorage.getItem(MARCA_PIENSA)) { PENSADOR = false; setTimeout(() => { if (typeof contar === "function") contar("piensa-caida"); }, 3000); } } catch (e) {}
addEventListener("pagehide", () => marcaPiensa(false));
document.addEventListener("visibilitychange", () => marcaPiensa(!document.hidden && !!PENSADOR));
function quePiense(R) {
  if (PENSADOR === false || navigator.deviceMemory <= 2 || !R || R.reglas < 5 || (baseDe(R.modo) !== "tope" && !R.ev && !R.dura) || R.remoto || R.muestra || R.b.ended || R.b.sides[1].requestState !== "move") return;
  const n = R.hechos.length, id = R.semilla + "/" + n; if (id === piensaEn) return;
  try {
    if (!PENSADOR) {
      PENSADOR = new Worker(document.querySelector('script[src^="rapido_ui.js"]').getAttribute("src").replace("rapido_ui.js", "piensa_cintia.js"));
      PENSADOR.onmessage = ({ data: x }) => { const R = P.R; if (x.mal) { PENSADOR.terminate(); PENSADOR = false; marcaPiensa(false); contar("piensa-mal"); console.error(x.mal); } else if (R && x.id === piensaEn && x.id === R.semilla + "/" + R.hechos.length) R.pensado = { n: R.hechos.length, que: x.que }; };
      PENSADOR.onerror = () => { PENSADOR = false; marcaPiensa(false); };
      marcaPiensa(!document.hidden);
    }
    piensaEn = id;
    const u = (x) => new URL(x, document.baseURI).href;
    PENSADOR.postMessage({ id, ev: R.ev || R.dura ? { n: CONTRAS.ruta.n, eq: CONTRAS.ruta.eqEv, estrella: CONTRAS.ruta.estrella, res: DIFICULTAD.ruta.restaurar } : null, motor: u(MOTOR_USADO), guiones: [...document.querySelectorAll('script[src^="contrincantes.js"], script[src^="rival2_equipo.js"], script[src^="rival3_equipo.js"], script[src^="rapido_nombres.js"], script[src^="rapido.js"], script[src^="rapido_textos.js"]')].map((s) => s.src).filter((s, i, l) => l.findIndex((o) => o.split("?")[0] === s.split("?")[0]) === i), g: { eq: P.eq, modo: R.modo, semilla: R.semilla, reglas: R.reglas, hechos: R.hechos, huella: huella(R) } });
  } catch (e) { PENSADOR = false; }
}
// 27/12: el porqué del fallo, en corto y sin nombres (motivoVs, de vs.js)
// 28/12: al ganar al segundo rival, como en el juego: amaina, «…», un fogonazo blanco y allí ya no hay nadie
async function seVa(R) {
  const j = $("r-juego"); SON.para(); arrecia(-1); $("r-texto").textContent = "......";
  await espera(1700); if (P.R !== R) return;
  j.classList.add("seva"); await espera(900); if (P.R !== R) return;
  $("r-clima").hidden = true; $("r-texto").textContent = "Se ha ido."; await espera(1100);
}
const porQue = (e) => { try { return motivoVs(e); } catch (x) { return "sin-motivo"; } };
async function elegir(que) {
  if (P.R && P.R.remoto) return VS.elegir(que);      // contra un amigo, el turno lo juega el servidor (vs.js)
  if (P.ocupado || !P.R || !$("r-hoja").hidden) return;
  cerrarMenu();
  const R = P.R;
  if (enOtraPestana(R)) return;
  let l;
  try { l = jugarTurno(R, que); } catch (e) {
    console.error(e); bloquear(); contar("rapido-error"); contar("rapido-motivo-turno-" + porQue(e)); borrarCombate();
    $("r-texto").textContent = "El combate se ha roto. Sal y empieza otro, que esto no es culpa tuya."; P.roto = true; return;
  }
  if (!l) { pintarBotones(); $("r-texto").textContent = "Eso ahora no se puede. Elige otra cosa."; return; }
  guardarCombate(R);                                   // antes de enseñarlo: si se cierra la página a mitad, el turno ya está jugado
  quePiense(R);
  if (R.b.ended) (R.ruta ? deRuta(R).final : apuntarFinal)(R);                      // y el resultado también: salir durante el último golpe no te quita la victoria
  P.ocupado = true; bloquear();
  const suyo = /^move (\d)/.exec(que); if (suyo) { const x = $("r-ataques").querySelector(`[data-mov="${suyo[1]}"]`); if (x) x.classList.add("elegido"); }
  await mostrar(l);
  if (P.R !== R || P.cargando) return;                 // ha salido a mitad, o se ha rendido y ya viene otro (revisión 18/12)
  if (!R.b.ended) return pedirJugada();
  ponerBolas(); bloquear();
  const gano = R.b.winner === "Tú";
  for (const id of ["r-yo", "r-ella"]) $(id).classList.add("vacia");
  $("r-juego").classList.add("entrada");
  if (gano && R.b.nieve && !R.remoto) await seVa(R);
  if (P.R !== R || P.cargando) return;
  $("r-texto").textContent = gano ? (R.remoto ? `¡Has derrotado a ${R.rival}!` : suRival(R.modo).cae) : R.ruta ? "Se te han caído todos los que has traído." : R.b.sides[1].pokemonLeft ? (numRival(R.modo) > 1 ? rota("caida" + numRival(R.modo), numRival(R.modo) === 2 ? CAIDA_2 : CAIDA_3) : rota("caida", CAIDA)) : "Habéis caído los dos a la vez. Qué barbaridad.";
  if (gano) { vibrar([80, 50, 80, 50, 220]); SON.musica(R.ruta && !deRuta(R).campeon() ? "medalla" : "victoria"); } else SON.para();
  await espera(1700);
  if (gano && R.reglas >= 5 && baseDe(R.modo) === "tope") contar(PENSADOR === false || navigator.deviceMemory <= 2 ? "gana-sin-pensar" : "gana-pensando");      // 25/12: cuántos ganan sin la Cintia nueva por el móvil que tienen
  if (P.R === R) try { (R.ruta ? deRuta(R).cartel : acabar)(gano); } catch (e) {      // 30/12: que un fallo al montar el cartel no deje a nadie atascado: el resultado ya está apuntado
    console.error(e); contar("cartel-roto"); dialogoRapido(gano ? "¡Has ganado!" : "Has perdido", "El resultado está guardado.", [[gano ? "Otra vez" : "Revancha", "oro", () => { if (R.ruta) cerrarRapido(); else revancha(); }], ["Salir", "", () => cerrarRapido()]]);
  }
}
// Con el combate ya decidido, salir o reiniciar llevan al cartel final en vez de dejarte sin él
function irAlFinal() { P.alFinal = true; if (P.saltar) P.saltar(); }

// ---------- guardar el combate y seguirlo luego ----------
// Vale mientras el equipo sea el mismo: con el equipo nuevo del día, el combate viejo ya no cuenta.
const GUARDADO = "reto-cintia-rapido-combate";
function guardarCombate(R) {
  if (R.ruta) return deRuta(R).guarda(R);
  if (R.b.ended) return borrarCombate();
  try {
    ALMACEN.setItem(GUARDADO, JSON.stringify({ v: 1, hoy, modo: P.modo, eq: P.eq, equipo: P.equipo, semilla: R.semilla, reglas: R.reglas, hechos: R.hechos, huella: huella(R), sorteo: P.sorteo, reto: P.reto, quedan: R.b.sides.map((s) => s.pokemonLeft) }));
    P.guardado = R;
  } catch (e) { borrarCombate(); }
}
// El mismo combate abierto en dos pestañas: manda la última donde se ha tocado, y la otra se aparta sin apuntar nada
function enOtraPestana(R) {
  if (R.ruta) return deRuta(R).otra(R); if (P.guardado !== R) return false;
  const g = combateGuardado();
  if (g && String(g.semilla) === String(R.semilla) && g.hechos.length === R.hechos.length - (R.sobra || 0)) return false;
  cerrarRapido(); avisar("Ese combate lo has seguido en otra pestaña. Aquí tienes cómo está ahora.", true); $("rapido").scrollIntoView({ block: "start" });
  return true;
}
const borrarCombate = () => (P.R && P.R.ruta ? deRuta(P.R).suelta() : ALMACEN.removeItem(GUARDADO));
function combateGuardado() {
  try { const g = JSON.parse(ALMACEN.getItem(GUARDADO)); if (g && g.v === 1 && g.hoy === hoy && NOMBRE_CORTO[g.modo]) return g; } catch (e) {}
  return null;
}
const deOtroDia = () => { try { const g = JSON.parse(ALMACEN.getItem(GUARDADO)); return !!(g && g.hoy && g.hoy < hoy); } catch (e) { return false; } };
const rendirse = (g) => { if (g.hechos.length) { const { modo, reto } = P, n = 6 - g.quedan[1]; Object.assign(P, { modo: g.modo, reto: g.reto || null }); apuntar("derrota-" + n); mejorDeHoy(n); Object.assign(P, { modo, reto }); } borrarCombate(); };      // si no habías atacado, solo cuenta el intento
// 26/12: si a los 10 s no ha llegado, se pide otra vez por otra dirección (una descarga colgada no acaba nunca) y vale la primera que llegue
let motorVeces = 0, MOTOR_BUENO = null;                // el primero que llega es el que vale siempre: nunca se mezclan dos
function motorDeNuevo(uno) {
  let mal = false;
  const dos = import(`${MOTOR}&r=${++motorVeces}`).then((m) => (SIM = MOTOR_BUENO = MOTOR_BUENO || SIM || m));
  const vale = () => {                                 // la primera ha llegado tarde o ha fallado
    if (MOTOR_BUENO || SIM) { SIM = MOTOR_BUENO = MOTOR_BUENO || SIM; motorEnCamino = Promise.resolve(SIM); } else if (!motorEnCamino && !mal) motorEnCamino = dos;
  };
  motorEnCamino = dos; dos.catch(() => { mal = true; if (motorEnCamino === dos) motorEnCamino = null; });
  uno.then(vale, vale);
  return new Promise((ok, no) => { let mal = 0; for (const p of [uno, dos]) p.then(ok, (e) => { if (++mal === 2) no(e); }); });
}
async function motorListo(tope) {
  if (SIM) return;
  const relojes = [], uno = cargarMotor(), limite = new Promise((_, no) => relojes.push(setTimeout(() => no(new Error("el motor tarda")), tope)));
  try {
    const como = await Promise.race([uno.then(() => "", () => "falla"), limite, new Promise((ok) => relojes.push(setTimeout(ok, 10000, "tarda")))]);
    if (!como) return;
    contar("motor-" + como); if (como === "falla") await new Promise((ok) => setTimeout(ok, 1200));      // 27/12: si falla deprisa (un corte de red), también se pide otra vez por otra dirección
    const ya = new Promise((ok) => relojes.push(setInterval(() => SIM && ok(), 250)));      // vale cualquiera de las pedidas, también una de antes
    await Promise.race([ya, limite, motorVeces < 2 ? motorDeNuevo(uno) : uno]);      // dos de más como mucho: con internet muy lento, se estorbarían
  } finally { relojes.forEach((x) => { clearTimeout(x); clearInterval(x); }); }
}
// 26/12: a alguien le empezó un combate sin club.js (aún bajando, o cortado por la red). Antes de empezar se mira que estén todas las piezas y la que falte se pide otra vez
const PIEZAS = { "rapido_nombres.js": () => typeof NOMBRES_ES === "object" && "function", "contrincantes.js": () => typeof CONTRAS === "object" && "function", "rival2_equipo.js": () => typeof EQUIPO_2 === "object" && "function", "rival3_equipo.js": () => typeof EQUIPO_3 === "object" && "function", "rival2_alturas.js": () => typeof ALTURAS_2 !== "undefined" && "function", "victoria.js": () => typeof guardarVictoria, "club.js": () => typeof vestirCombate, "presumir.js": () => typeof cartelPresumir, "carta.js": () => typeof ponerCarta, "cuenta.js": () => typeof abreCuenta, "ligas.js": () => typeof cartelLiga, "volver.js": () => typeof ofertaModo };
async function piezasListas() {
  const faltan = () => Object.keys(PIEZAS).filter((f) => { try { return PIEZAS[f]() !== "function"; } catch (e) { return true; } });
  if (!faltan().length) return;
  contar("pieza-tarda");
  for (let i = 0; document.readyState === "loading" && faltan().length && i < 80; i++) await espera(100);      // 8 s de margen si la página aún está cargando
  for (const vez of [1, 2]) for (const f of faltan()) await new Promise((ok) => {      // dos intentos: con mala red puede fallar también el primero
    const v = document.querySelector(`script[src^="${f}"]`), s = document.createElement("script");
    s.src = `${v ? v.getAttribute("src") : f + "?v=0"}&r=${vez}`; s.onload = s.onerror = ok; setTimeout(ok, 8000); document.head.append(s);
  });
  if (typeof ponObjetos4 === "function") ponObjetos4();
}
const motorConTope = () => Promise.all([motorListo(45000), piezasListas()]);      // sigue bajando por detrás: al reintentar, ya está o le falta menos
// 26/12: mientras entra el combate contra un amigo no se abre otro encima: su reloj ya corre
function entrandoVs() {
  const si = typeof V !== "undefined" && V.estado === "jugando" && abiertoVs() && $("r-juego").hidden && !$("vs-caja").hidden;
  if (si) $("vs-caja").scrollIntoView({ block: "center" });
  return si;
}
async function seguirCombate() {
  if (entrandoVs()) return;
  P.puntosAntes = null;
  const g = combateGuardado();
  if (!g) return pintarIntentos();
  if (P.cargando) return;
  nombreSiFalta();
  const vez = cargando(true, "Volviendo a tu combate…");
  try {
    await motorConTope();
    if (P.vez !== vez) return;
    Object.assign(P, { modo: g.modo, eq: g.eq, equipo: g.equipo, sorteo: g.sorteo || null, reto: g.reto || null, R: null });
    const R = rehacerCombate(g);
    Object.assign(P, { R, guardado: R, ver: {}, visto: {}, ocupado: true, clima: null, campo: null, roto: false });
    marcaModo(g.modo);
    P.callado = true;                                  // se repasa todo sin enseñarlo: ataques y habilidades vistas, y el clima
    for (const l of novedades(R)) { alDia(l, frase(l)); mirarHabilidad(l); if (l[0] === "move") apuntarVisto(l[1], l[2]); }
    P.callado = false;
    traerSprites(R);
    abrirPantalla(intentosHoy(claveLocal())); avisar(""); ponerClima();      // revisión 21/12: el clima, con la escena ya a la vista (si no, medía 0)
    $("r-texto").textContent = "Vuelves justo donde lo dejaste."; ponerBolas(); pintarBotones(); bloquear();
    for (const [k, s] of R.b.sides.entries()) {
      const p = s.active[0], L = "p" + (k + 1);
      if (!await ponerPoke(L, p.species.num, { nombre: p.name, nivel: p.level, sexo: p.gender, ps: p.hp, max: p.maxhp, estado: p.fainted ? "" : p.status, tipos: p.getTypes() })) return;
      if (p.fainted) { caja(L).querySelector(".sprite").classList.add("ko"); caja(L).classList.add("vacia"); }
    }
    await espera(1100);
    if (P.R === R) pedirJugada();
  } catch (e) {
    console.error(e); P.callado = false; cerrarRapido();
    if (/guardado/.test(e.message)) { borrarCombate(); avisar("Ese combate ya no se puede recuperar. Empieza otro.", true); }
    else avisar(/motor tarda/.test(e.message) ? "Sigue cargando. Espera un poco y dale otra vez: tu combate está guardado." : "No se ha podido cargar. Mira tu conexión y prueba otra vez: tu combate sigue guardado.", true);
    pintarIntentos(); $("rapido").scrollIntoView({ block: "start" });
  } finally { cargando(false); }
}
// Un solo combate a la vez: mientras carga uno no se puede pedir otro, y si sales antes de que llegue, se queda en nada (P.vez)
function cargando(si, texto) {
  P.cargando = si;
  for (const id of ["r-jugar", "r-seguir", "ir-rapido", "reto-ir"]) { $(id).disabled = si; }
  if (si && texto && !RETO) $("ir-rapido").textContent = texto;      // 31/12: con mala red, el aviso de abajo no se veía y el botón parecía muerto
  if (si) { avisar(RETO ? "" : texto); if (RETO) $("reto-aviso").textContent = texto; return (P.vez = (P.vez || 0) + 1); }
  $("ir-rapido-aviso").textContent = $("reto-aviso").textContent = ""; if (DIA) pintarIntentos();
}

// ---------- empezar, salir y resultado ----------
// El nombre se pide una vez, antes del primer combate: así salen en el ranking todos, también los que pierden (Pau, 15/12)
let trasNombre = null;
// 18/12 (Pau): se juega sin pedir el nombre; sales como «Entrenador1234» y al acabar puedes ponerte el tuyo
const moteAuto = () => /^Entrenador\d{4}$/.test(nombreGuardado());
function nombreSiFalta() { if (!nombreGuardado()) { const n = `Entrenador${1000 + Math.floor(Math.random() * 9000)}`; ALMACEN.setItem("reto-cintia-nombre", n); if ($("nombre")) $("nombre").value = n; } }
function pedirNombre(luego, cambia, boton) {
  const d = $("r-pide"); trasNombre = luego; $("r-pide-mal").textContent = ""; $("r-pide-nombre").value = nombreGuardado(); $("r-pide-si").textContent = boton || (cambia ? "Guardar" : `A por ${elRival().n}`); $("r-pide-no").textContent = cambia ? "Dejarlo como está" : "Ahora no";
  if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute("open", "");
  $("r-pide-nombre").focus(); if (!cambia) contar("nombre-pedido");
  porAdelantado();                                     // mientras lo escribe, se va cargando el combate
}
function cerrarNombre() { const d = $("r-pide"); if (d.close) d.close(); else d.removeAttribute("open"); }
const NOMBRE_CORTO = { tope: "Renclot", aleatorio: "Aleatorio", normal: "Normal", lloron: "Llorón", tope2: "Renclot", aleatorio2: "Aleatorio", normal2: "Normal", tope3: "Renclot", aleatorio3: "Aleatorio", normal3: "Normal" };
const contraQuien = (m) => conQuien("contra", numRival(m));      // con Cintia no se dice: es lo de siempre
const alAzar = (m) => baseDe(m) === "aleatorio" || m === "lloron";      // modos con equipo nuevo en cada intento
const ganadas = (m) => (typeof loMio === "function" ? ((loMio().dias[hoy] || {})[m] || {}).w || 0 : 0);      // club.js llega después: en un móvil lento puede no estar aún      // victorias de hoy en ese modo
const modoElegido = () => conRival(document.querySelector("input[name=rmodo]:checked").value);
// Pone el modo y, con él, su rival (combates guardados y retos por enlace)
function marcaModo(m) { if (numRival(m) !== RIVAL_ES) ponRival(numRival(m), false); (document.querySelector(`input[name=rmodo][value=${baseDe(m)}]`) || document.querySelector("input[name=rmodo][value=tope]")).checked = true; }
// Lo que es cada modo y cómo lo llevas hoy, debajo del botón: solo el del elegido
function pintaModoQue() {
  const s = document.querySelector("input[name=rmodo]:checked").nextElementSibling, p = s.querySelector("small");
  const azar = /aleatorio|lloron/.test(RK("rmodo")); $("con-que").textContent = azar ? "con lo que te toque" : diaElegido() ? `con mi equipo del Día ${diaElegido()}` : ESPECIAL ? `con ${ESPECIAL}` : "con mi equipo de hoy"; $("especial").classList.toggle("no", azar || !!diaElegido()); if (typeof verAntes === "function") verAntes();
  $("modo-que").innerHTML = `${s.querySelector(".que").textContent}${p && !p.hidden ? ` <b>${p.textContent}.</b>` : ""}`;
}
const cuantos = (n) => `${n} ${n === 1 ? "intento" : "intentos"}`;
function pintarIntentos() {
  const m = modoElegido(), n = intentosHoy("rapido-" + m), gano = ALMACEN.getItem(`reto-cintia-gano-${hoy}-rapido-${m}`) === "1";
  $("r-quien").hidden = !nombreGuardado(); $("r-quien-n").textContent = nombreGuardado();
  $("r-intentos").textContent = n ? `Hoy llevas ${cuantos(n)} en modo ${NOMBRE_CORTO[m]}${gano ? (ganadas(m) > 1 ? ` y le has ganado ${ganadas(m)} veces` : " y ya le has ganado") : ""}.` : "";
  const g = combateGuardado();
  $("r-medias").hidden = !g;
  if (g) $("r-medias-texto").innerHTML = `<b>Tienes un combate a medias ${g.reto && g.reto.pasado ? `con el equipo del Día ${g.reto.dia}${contraQuien(g.modo)}` : g.reto ? `del reto de ${esc(g.reto.de)}` : `en modo ${NOMBRE_CORTO[g.modo]}${contraQuien(g.modo)}`}.</b> A ti ${g.quedan[0] === 1 ? "te queda 1" : `te quedan ${g.quedan[0]}`} y a ${suRival(g.modo).n} ${g.quedan[1] === 1 ? "le queda 1" : `le quedan ${g.quedan[1]}`}.<span class="r-medias-eq">${g.eq.map((p) => `<img src="${spriteDe(p.especie, g.modo)}" alt="${esc(NOMBRES_ES.pokemon[p.especie])}">`).join("")}</span>`;
  $("r-jugar").hidden = !g; $("r-jugar").textContent = g && !g.reto && numRival(g.modo) !== RIVAL_ES ? `Dejarlo y jugar contra ${elRival().n}` : "Rendirme y empezar otra"; pintaModoQue();      // 28/12: un solo sitio para jugar, la portada. Este botón, solo con un combate a medias
  // 30/12: a un amigo de Pau se le quedó puesto Normal y «Jugar ya» no lo decía. Si no es Renclot, el botón dice el modo
  const otro = g ? (g.reto ? "tope" : g.modo) : m, enEse = baseDe(otro) === "tope" ? "" : ` en modo ${NOMBRE_CORTO[otro]}`;
  $("ir-rapido").textContent = g ? (numRival(g.modo) !== RIVAL_ES ? `Seguir contra ${suRival(g.modo).n}${enEse.replace(" modo", "")}` : enEse ? `Seguir${enEse}` : "Seguir mi combate") : enEse ? `${n ? "Otra vez" : "Jugar"}${enEse}` : n ? `Otra vez contra ${elRival().n}` : "Jugar ya"; if (diaElegido()) $("ir-rapido").textContent = sigueDia(g) ? "Seguir mi combate" : `Jugar el Día ${diaElegido()}`; $("sin-nada").hidden = !!nombreGuardado();
  if (sinAbrir()) $("ir-rapido").textContent = cuandoAbre(); if (!P.cargando) $("ir-rapido").disabled = sinAbrir();
  botonReto();
}
// Va al mismo registro con su propio nombre de evento («rapido-victoria»), para que no se mezcle con el ranking del Platino real
const EN_PRUEBAS = EN_CASA;                            // en mi ordenador no se cuentan visitas, y el registro es el de pruebas (app.js)
// La derrota lleva a cuántos le tumbaste («rapido-derrota-4»). Con el equipo al azar de un colega va como modo «reto»: no entra en el ranking,
// que si no bastaría con pasarse un enlace con seis legendarios.
function apuntar(evento) { const m = conSuEquipo() ? "reto" : P.modo; apuntaMio(evento, m); if (m === "reto" && evento !== "intento") sumaPartida(false); else if (RAPIDO_ABIERTO && m !== "reto" && /^(victoria|derrota-)/.test(evento)) sumaMia(evento === "victoria" && baseDe(m) === "tope"); if (RIVAL[m] && /^(intento|victoria|derrota-[0-6])$/.test(evento)) { const antes = evento !== "intento" && P.puntosAntes && P.puntosAntes.m === m ? tras(m, P.puntosAntes.p, "intento") : misPuntos(m); if (evento === "intento" || antes !== null) { if (evento === "intento") P.puntosAntes = { m, p: antes ?? 1000 }; ponPuntos(m, tras(m, antes ?? 1000, evento)); } } if (RAPIDO_ABIERTO) registrar("rapido-" + evento, m); if (!EN_PRUEBAS) contar(`rapido-${evento.replace(/-\d$/, "")}-${m}`); }
const deAntes = () => !!(P.reto && P.reto.pasado), diaDe = () => (deAntes() ? P.reto.dia : DIA.dia);
const diaElegido = () => (typeof OTRODIA === "object" && DIA && OTRODIA.dia && OTRODIA.dia < DIA.dia && RK("rmodo") === "tope" ? OTRODIA.dia : 0);      // el de la tira de días, o 0 si es hoy
const conSuEquipo = () => !!P.reto && (alAzar(P.modo) || deAntes()), colega = () => (P.reto && P.reto.de ? P.reto : null);      // 30/12: el equipo de un día anterior tampoco cuenta (dias_pasados.js)
const claveLocal = () => "rapido-" + (deAntes() ? `dia-${P.reto.dia}-${P.modo}` : conSuEquipo() ? "reto-" + P.reto.codigo : P.modo);      // intentos y récord, aparte para cada reto
function dialogoRapido(titulo, texto, botones, extra = "") {
  $("r-hoja-dentro").className = ""; $("r-hoja-dentro").innerHTML = `<h2>${titulo}</h2><p>${texto}</p>${extra}`;
  for (const [t, clase, f] of botones) {
    const b = document.createElement("button");
    b.className = clase === "rinde" ? "enlace rinde" : "boton " + clase; b.textContent = t; b.onclick = () => { cerrarHoja(); f(); };
    $("r-hoja-dentro").append(b);
  }
  P.hoja = 0; $("r-hoja").hidden = false; detras(true); $("r-hoja").querySelector(".boton").focus({ preventScroll: true }); $("r-hoja-dentro").scrollTop = 0;
}
const avisar = (t, mal) => { $("r-estado").className = "estado" + (mal ? " mal" : ""); $("r-estado").textContent = t; };
// Se va trayendo todo mientras la gente lee, para que al darle ya esté: el motor, el equipo del modo elegido y sus dibujos
const EQUIPOS = {};
// 27/12: el equipo viene dentro de hoy.json («pk»). GitHub guarda cada archivo hasta 10 min por su cuenta y, al cambiar el día, llegaba el día nuevo con la partida vieja
const equipoJunto = (m) => { const q = DIA && DIA.pk && DIA.pk[m === "normal" ? "normal" : "tope"]; return q && q.length === DIA.equipo.length ? q.map((x) => leerPK4(b64(x), 0)) : null; };
function traerEquipo(m) {
  m = baseDe(m) === "normal" ? "normal" : "tope";      // el mismo equipo contra los dos rivales
  try { const eq = equipoJunto(m); if (eq && esDeHoy(eq)) return Promise.resolve(eq); } catch (e) {}      // si algo no cuadra, por el camino de siempre
  return EQUIPOS[m] || (EQUIPOS[m] = fresco(m === "normal" ? "hoy_normal.sav" : "hoy_tope.sav").then(async (r) => {
    if (!r.ok) throw new Error("no está el equipo de hoy");
    return leerEquipo(new Uint8Array(await r.arrayBuffer()));
  }).catch((e) => { delete EQUIPOS[m]; throw e; }));
}
function porAdelantado() {
  if (navigator.connection && navigator.connection.saveData) return;      // quien ahorra datos, solo si juega
  cargarMotor().catch(() => {});
  if (typeof NOMBRES_ES === "undefined") return;      // no ha bajado: se pide otra vez al empezar
  const m = modoElegido(), cintia = suEquipo(m);
  cintia.forEach((p) => traerImg(spriteDe(p.especie, m)));
  if (!alAzar(m)) traerEquipo(m).then((eq) => eq.forEach((p) => { traerImg(spriteDe(p.especie, m)); traerImg(espaldaDe(p.especie, m)); }), () => {});
}
// Solo se espera a los dos que salen primero; los demás llegan mientras se juega
const traerSprites = (R) => Promise.all(R.b.sides.flatMap((s, k) => s.pokemon.map((p) => {
  if (p.oculto) return null;                           // remoto: del rival, los que aún no han salido no se conocen
  const d = [traerImg(spr(p.species.num, R)), k ? null : traerImg(sprEspalda(p.species.num, R))];
  return p.isActive ? Promise.all(d) : null;
})));
// En Aleatorio solo llevan objeto tres de los seis (Pau, 17/12), sin repetir y con una roca de clima como mucho. Sale del sorteo: en un reto, el colega lleva los mismos.
function soloAlgunos(eq, sorteo) {
  const orden = eq.map((p, k) => [(sorteo.ids[k] * 7919 + sorteo.variantes[k] * 4013 + sorteo.ids[(k + 1) % eq.length] * 6101) % 9973, k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[1]), clases = new Set(), quedan = new Set();
  for (const k of orden) { const o = eq[k].objeto, c = o > 281 && o < 286 ? "clima" : o; if (o && quedan.size < 3 && !clases.has(c)) { clases.add(c); quedan.add(k); } }
  return eq.map((p, k) => (quedan.has(k) ? p : { ...p, objeto: 0 }));
}
// ---------- Aleatorio y Llorón con sets de Showdown (18/12) ----------
// Se sortean 6 especies distintas de ALEA4 (aleatorio4.js) y, de cada una, una forma y un set. El reto guarda las mismas cifras.
const formasDe = (i) => ALEA4[i][1].flatMap(([forma, nivel, sets]) => sets.map((s) => [forma, nivel, s]));
function sorteo4() {
  const r = crypto.getRandomValues(new Uint32Array(40)), ids = [], variantes = [];
  for (let k = 0; ids.length < 6; k++) { const i = r[k % 40] % ALEA4.length; if (ids.includes(i)) { r[k % 40] = crypto.getRandomValues(new Uint32Array(1))[0]; continue; } ids.push(i); variantes.push(r[(k + 20) % 40] % formasDe(i).length); }
  return { v: 4, ids, variantes };
}
const STATS = ["hp", "atk", "def", "spa", "spd", "spe"], aStats = (l, d) => Object.fromEntries(STATS.map((s, k) => [s, l ? l[k] : d]));
// Con los niveles de Showdown tal cual, el simulador gana el 45 % en Aleatorio (antes, el 2,7 %). 5 niveles menos a todos: el jugador medio gana el 16 %
// y el que solo pega el 10 % (18/12, Pau: que se gane algo más, para que enganche; con los puntos, cambiar de equipo ya no compensa)
const BAJA_ALEATORIO = -5;
function pokeDe4(i, v, baja = 0) {
  const num = ALEA4[i][0], [forma, n0, [hab, item, ataques, nat, evs, ivs]] = formasDe(i)[v], d = SIM.Dex.forGen(4), nivel = Math.min(100, n0 + baja);
  const set = { name: NOMBRES_ES.pokemon[num], species: forma, level: nivel, gender: "", ability: d.abilities.all().find((h) => h.num === hab)?.name || "",
    item: d.items.get(item).name || "", nature: nat || "Hardy", moves: ataques.map((a) => d.moves.all().find((m) => m.num === a && !/^hiddenpower./.test(m.id))?.id || "tackle"),
    evs: aStats(evs, 85), ivs: aStats(ivs, 31), happiness: 255 };
  return { especie: num, nivel, objeto: 0, set, ataques };
}
const fichaDe4 = (p) => ({ n: p.set.name, especie: p.especie, t: SIM.Dex.forGen(4).species.get(p.set.species).types.map((t) => TIPO_ES[t] || t), ataques: p.ataques.map((a) => NOMBRES_ES.ataques[a] || "") });
const numDe = (s, k) => (s.v === 4 ? ALEA4[s.ids[k]][0] : s.ids[k] + 1);
const revancha = () => empezarRapido(P.reto);           // con el equipo de un colega, siempre ese mismo equipo
// Con quién abres: el equipo en el sitio de los ataques y el elegido, ya en la escena. Viene puesto el último con el que abriste hoy,
// así repetir es un toque. Tocar al que ya está elegido enseña su ficha. Devuelve su puesto en el equipo, o -1 si se va
const ABRE = () => "reto-cintia-abre-" + hoy;
const ELIGE_ABRE = false;      // 25/12 (Pau): sin preguntar con quién abres; abre el primero del equipo, como siempre
async function elegirPrimero(eq, equipo) {
  const R = crearCombate(eq, "tope"), j = $("r-juego"); R.muestra = true;      // solo para enseñar las fichas: ni se guarda ni se apunta
  Object.assign(P, { modo: "tope", eq, equipo, R, ver: {}, visto: {}, clima: null, campo: null, roto: false }); ponerClima();
  await Promise.all(eq.map((p) => traerImg(sprEspalda(p.especie))));
  if (P.R !== R) return -1;
  let cual = Math.max(0, eq.findIndex((p) => String(p.especie) === ALMACEN.getItem(ABRE())));
  avisar(""); abrirPantalla();
  j.classList.remove("mira"); j.classList.add("cambia", "abre"); $("r-texto").textContent = "¿Con quién abres?"; { const x = $("r-num").querySelector("small"); if (/^Intento/.test(x.textContent)) x.textContent = `Intento ${intentosHoy(claveLocal()) + 1}`; }
  const pintar = (foco) => {
    const im = $("r-yo").querySelector(".sprite"); vestir("p1", eq[cual].especie); im.style.visibility = ""; im.alt = ""; im.classList.remove("fuera", "ko");
    $("r-ataques").innerHTML = R.b.sides[0].pokemon.map((p, i) => `<button class="r-saca${i === cual ? " este" : ""}" data-abre="${i}" aria-pressed="${i === cual}"><img src="${spr(p.baseSpecies.num, undefined, 1)}" alt=""><span><b>${esc(p.name)}</b><span class="tipos">${p.getTypes().map(chipTipo).join("")}</span><small>${i === cual ? "Ver ficha" : ""}</small></span></button>`).join("")
      + `<button class="r-va" data-va="1">Abrir con ${esc(R.b.sides[0].pokemon[cual].name)}</button>`;
    $("r-ataques").querySelector(foco ? ".este" : ".r-va").focus({ preventScroll: true });
  };
  pintar();
  const k = await new Promise((ok) => { P.eligiendo = { ok, toca: (i) => { if (i === cual) return verPoke(i + 1); cual = i; SON.toca("ball"); pintar(true); }, va: () => ok(cual) }; });
  P.eligiendo = null; j.classList.remove("cambia", "abre"); cerrarHoja();
  if (k >= 0) { ALMACEN.setItem(ABRE(), String(eq[k].especie)); if (k) contar("abre-otro"); bloquear(); }
  return k;
}
async function empezarRapido(reto = null) {
  if (P.cargando || entrandoVs()) return;
  if (sinAbrir(numRival(reto ? reto.modo : modoElegido()))) { const t = `${suRival(reto ? reto.modo : modoElegido()).n} ${cuandoAbre().replace("Abre", "abre")}, con el equipo nuevo.`; avisar(t); $("reto-aviso").textContent = t; return; }
  if (typeof antesDeJugarVs === "function" && antesDeJugarVs(() => empezarRapido(reto))) return;      // 27/12 (Pau): si te han retado, sale antes que la revancha
  SON.abrir();
  nombreSiFalta();
  const vez = cargando(true, `Buscando a ${suRival(reto ? reto.modo : modoElegido()).n}…`), modo = reto ? reto.modo : modoElegido();
  try {
    await Promise.all([motorConTope(), diaAlDia()]);
    if (baseDe(modo) === "aleatorio" && !reto) setTimeout(() => { if (!hayDias("semana")) traeDias("semana"); }, 3000);      // para enseñar tus trofeos de la semana al acabar
    let eq, equipo, sorteo = null;
    if (alAzar(modo) && (!reto || reto.sorteo.v === 4)) {      // 18/12 (Pau): sets de Showdown, los seis con objeto y nivel según lo fuerte que es cada uno
      const e = sorteo = reto ? reto.sorteo : sorteo4();
      if (!e.ids.every((i, k) => ALEA4[i] && formasDe(i)[e.variantes[k]])) throw new Error("ese reto no vale");
      eq = e.ids.map((i, k) => pokeDe4(i, e.variantes[k], baseDe(modo) === "aleatorio" ? BAJA_ALEATORIO : 0)); equipo = eq.map(fichaDe4);
    } else if (alAzar(modo)) {      // los retos de antes del 18/12, con su equipo de entonces
      const pokes = await cargarPokes(), esp = mapas(SIM.Dex.forFormat("gen4customgame")).especie;
      const vale = (p, i) => !esp.get(i + 1).nfe, e = sorteo = reto ? reto.sorteo : equipoAleatorio(pokes, vale);
      if (reto && !e.ids.every((i) => vale(pokes[i], i))) throw new Error("ese reto no vale");      // últimas evoluciones de la 4.ª gen. y los que no evolucionan
      eq = e.ids.map((i, k) => leerPK4(b64(pokes[i]["80"][e.variantes[k]][0]), 0)); equipo = fichaAleatoria(pokes, e);
      if (baseDe(modo) === "aleatorio") eq = soloAlgunos(eq, e);      // en Llorón, los seis
    } else if (reto && reto.pasado) { eq = await traerDia(reto.dia); equipo = [];
    } else {
      eq = await traerEquipo(modo);
      if (!esDeHoy(eq)) { for (const k in EQUIPOS) delete EQUIPOS[k]; await diaAlDia(true); eq = await traerEquipo(modo); }      // han subido el equipo nuevo con la página abierta
      if (!esDeHoy(eq)) { for (const k in EQUIPOS) delete EQUIPOS[k]; contar("rapido-equipo-mal"); throw new Error("equipo mal"); }      // 19/12 (Pau): nunca con otro equipo que el del día
      equipo = DIA.equipo;
      if (reto && reto.dia !== DIA.dia) { if (RETO) pintarReto(); cerrarRapido(); return; }      // el equipo del día ya es otro
    }
    if (P.vez !== vez) return;                         // se ha ido mientras cargaba
    eq = eq.map((p) => (p.set ? p : { ...p, nivel: DIFICULTAD[modo].nivel }));      // los de Showdown traen su nivel
    if (ELIGE_ABRE && !(reto && reto.pasado) && baseDe(modo) === "tope" && reglasDe(modo) >= 5) {      // 24/12 (Pau): en modo Renclot, antes de cada combate, con quién abres; desde el equipo del 25/12
      const dia = hoy, t0 = Date.now(), medias = () => String((combateGuardado() || {}).semilla), antes = medias(), k = await elegirPrimero(eq, equipo);
      if (k < 0 || P.vez !== vez) return;
      if (medias() !== antes) return cerrarRapido();      // ha empezado otro en otra pestaña: no se le quita
      if (Date.now() - t0 > 60000) { await diaAlDia(); if (P.vez !== vez) return; if (hoy !== dia) { cargando(false); return await empezarRapido(reto); } }      // se lo ha pensado tanto que ya hay equipo nuevo
      eq = [eq[k], ...eq.filter((p, i) => i !== k)];
    }
    const viejo = combateGuardado(); if (viejo) rendirse(viejo);
    Object.assign(P, { modo, reto, sorteo });
    const R = crearCombate(eq, modo);
    Object.assign(P, { eq, equipo, R, ver: {}, visto: {}, ocupado: true, clima: null, campo: null, roto: false }); ponerClima();
    apuntar("intento");                                // cuenta desde que empieza, y se guarda ya: aunque salgas sin atacar, tu equipo te espera
    ALMACEN.setItem(`reto-cintia-intentos-${hoy}-${claveLocal()}`, String(intentosHoy(claveLocal()) + 1));
    guardarCombate(R);
    await traerSprites(R);
    if (P.R !== R) return;
    avisar("");
    abrirRapido(); traeFantasma(P.reto);
  } catch (e) {
    console.error(e); contar("rapido-error"); contar("rapido-motivo-empezar-" + porQue(e));
    if (P.vez !== vez) return;
    cerrarRapido();
    avisar(/día mal/.test(e.message) ? "Ese día no ha cargado. Prueba otra vez en un rato." : /reto no vale/.test(e.message) ? "Ese reto no vale. Que te lo mande otra vez, o juega el de hoy." : /equipo mal/.test(e.message) ? "El equipo de hoy no ha cargado bien. Prueba otra vez en un rato." : /motor tarda/.test(e.message) ? "Sigue cargando. Espera un poco y dale otra vez." : "No se ha podido empezar. Mira tu conexión y prueba otra vez.", true); $("rapido").scrollIntoView({ block: "start" });
  } finally { cargando(false); }
}
// La página puede llevar horas abierta: antes de empezar se mira si ya hay equipo nuevo
// 23/12: quien la tenía abierta desde antes jugaba el Día 13 con las reglas viejas. Si al cambiar de día hay otra versión, se recarga (una vez por día)
async function webVieja() {
  const mia = [...document.scripts].map((s) => s.getAttribute("src")).filter((s) => /\?v=/.test(s || ""));
  try {
    if (!mia.length || document.querySelector("dialog[open]")) return false;
    const [dia, html] = await Promise.all([fresco("hoy.json").then((r) => r.json()), fresco("index.html").then((r) => r.ok ? r.text() : "")]);
    if (dia.fecha === hoy || !html.includes("rapido_ui.js?v=") || mia.every((s) => html.includes(s)) || sessionStorage.getItem("recargada") === dia.fecha) return false;
    sessionStorage.setItem("recargada", dia.fecha);
    return true;
  } catch (e) { return false; }      // sin conexión o sin sitio para apuntarlo: se sigue como siempre
}
async function diaAlDia(obligado) {
  const visto = Date.now() - diaVisto;                 // pasada la hora del equipo nuevo se mira más a menudo
  if (!obligado && hoy && visto < (tocaNuevo() ? 20000 : 600000)) return;
  if (!obligado && hoy) {      // revisión 18/12: si el día no ha cambiado, no se rehace toda la portada (ranking, vídeos…) en cada revancha
    const n = await fresco("hoy.json").then((r) => r.json()).catch(() => null);
    if (!n || n.fecha === hoy) { diaVisto = Date.now(); return; }
  }
  const antes = hoy;
  if (antes && await webVieja()) { location.reload(); return new Promise(() => {}); }      // equipo nuevo con el código de ayer: no se juega así
  await arrancar();
  if (!hoy) throw new Error("no se sabe qué día es");
  if (antes && antes !== hoy) { document.querySelector("input[name=rmodo][value=tope]").checked = true; OTRODIA.dia = 0; }      // 30/12: equipo nuevo, otra vez Renclot y el de hoy, aunque ayer acabaras en otro
  if (antes && antes !== hoy) pintarIntentos();      // los de ayer y el combate a medias de ayer ya no valen
  if (antes && antes !== hoy || obligado) for (const m in EQUIPOS) delete EQUIPOS[m];
}
const esDeHoy = (eq) => eq.map((p) => p.especie).join() === DIA.equipo.map((p) => p.especie).join();
function abrirPantalla(intento) {
  P.prisa = false; P.alFinal = false; P.abierto = performance.now(); cerrarMenu(); $("r-cae").classList.remove("sale");
  const j = $("r-juego"); j.classList.remove("entrada", "vs", "ultima", "seva"); j.classList.toggle("repe", !!P.repe);
  for (const id of ["r-yo", "r-ella"]) { $(id).classList.add("vacia"); $(id).querySelector(".sprite").className = "sprite fuera"; }
  cerrarHoja(); $("r-ataques").innerHTML = ""; $("r-equipo").innerHTML = "";
  if (j.hidden) { j.hidden = false; document.documentElement.classList.add("jugando"); aparte(true); j.tabIndex = -1; j.focus({ preventScroll: true }); if (!(history.state && history.state.rapido)) history.pushState({ rapido: true }, ""); }
  vestirRival(P.R); ponerTanteoCombate(); pintarPanel();
  P.fotos = P.fotos || ["gana", "pierde"].map((x) => Object.assign(new Image(), { src: `img/renclot_${x}.webp` }));      // la foto del cartel final, lista antes de que haga falta
  if (P.R.b.nieve) { arrecia(6 - P.R.b.sides[1].pokemonLeft); if (P.R.b.sides[1].pokemonLeft === 1) P.visto.ultima = true; } else delete $("r-escena").dataset.t;
  SON.abrir(); if (intento !== "callada") SON.musica(P.R.remoto ? "cintia" : suRival(P.R.modo).musica); SON.preparar(P.R.b.sides.flatMap((s) => s.pokemon.filter((p) => !p.oculto).map((p) => p.species.num)));      // remoto: sin los ocultos
}
// La escena, con su rival: sala, suelos, su dibujo y la presentación. Contra un amigo, la de siempre
function vestirRival(R) {
  const k = R.remoto ? 1 : numRival(R.modo), r = R.remoto ? CONTRAS[1] : suRival(R.modo), j = $("r-juego"), pon = (sel, src) => { const i = j.querySelector(sel); if (!i || i.getAttribute("src") === src) return; let v = 0; i.onerror = () => { if (v++ < 3) setTimeout(() => { if (i.getAttribute("src") === src) i.src = src; }, 700 * v); }; i.style.visibility = "hidden"; i.onload = () => (i.style.visibility = ""); i.src = src; };      // si la red falla un momento, lo vuelve a pedir
  j.classList.toggle("rival2", k === 2); j.classList.toggle("rival3", k === 3); j.classList.toggle("ruta", !!R.ruta); j.classList.toggle("evento", !!R.ev); $("r-escena").style.backgroundImage = R.ruta && r.sala ? `url(${r.sala})` : ""; for (const q of [".r-vs .ella", ".r-cae"]) j.querySelector(q).style.backgroundImage = R.ruta ? `url(${r.banda})` : "";
  pon(".r-suelo-ella", r.sueloElla); pon(".r-suelo-yo", r.sueloYo); pon(".r-cintia", r.pie); pon(".r-vs .ella img", r.vs); j.querySelector(".r-vs .n1").textContent = r.n.toUpperCase(); if (!R.remoto) j.setAttribute("aria-label", `Combate contra ${r.n}`);
}
async function abrirRapido() {
  const R = P.R, j = $("r-juego"), n = R.ruta ? 1 : intentosHoy(claveLocal()); if (!R.remoto && !R.ruta && numRival(R.modo) !== RIVAL_ES) marcaModo(R.modo);      // si cambiaste de rival mientras cargaba, la página sigue al combate
  const callada = !R.remoto && R.b.nieve && n <= 1;      // la primera subida del día a la cima: nieve, él y silencio. Las revanchas, como siempre
  abrirPantalla(callada ? "callada" : n); await vestirCombate(); if (P.R !== R) return;
  if (R.b.nieve) { P.clima = "Hail"; ponerClima(); } else if (!R.remoto && !R.ruta && R.b.field && R.b.field.weather === "sandstorm") { P.clima = "Sandstorm"; ponerClima(); }
  if (!R.remoto) { pintarBotones(); bloquear(); }      // 28/12: tu equipo y tus ataques, apagados, desde el primer momento: antes, media pantalla en negro
  const toque = new Promise((ok) => j.addEventListener("pointerdown", () => ok(true), { once: true }));
  if (callada) {
    j.classList.add("entrada", "sube"); $("r-texto").textContent = "......"; ponerBolas();
    await Promise.race([new Promise((ok) => setTimeout(ok, 1700)), toque]); j.classList.remove("sube"); if (P.R !== R) return; SON.musica(suRival(R.modo).musica);
  }
  $("r-texto").textContent = R.remoto ? `¡${R.rival} quiere luchar!` : suRival(R.modo).entra;
  j.classList.add("entrada", "vs"); ponerBolas();
  await Promise.race([espera(matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : n > 1 ? 500 : 1900), toque]);      // la revancha, casi sin ceremonia; un toque la salta (18/12)
  j.classList.remove("entrada", "vs");
  if (P.R !== R) return;
  P.prisa = n > 1; pintarBotones(); bloquear();        // para ir leyendo tus ataques mientras salen
  const ls = novedades(R), yo = ls.findIndex((l) => l[0] === "switch" && lado(l[1]) === "p1"), ella = ls.findIndex((l) => l[0] === "switch" && lado(l[1]) === "p2");
  if (yo >= 0 && ella > yo) ls.splice(yo, 0, ...ls.splice(ella, 1));      // 21/12: como en Platino, Cintia saca primero y luego tú
  await mostrar(ls);
  if (P.R === R) { P.prisa = false; pedirJugada(); }
}
function cerrarRapido() {
  cerrarMini();
  tiempo("");                                          // revisión 21/12: el clima se para al salir del combate
  if (P.prueba) { P.prueba = false; ponModo(conRival("tope")); }
  if (P.eligiendo) P.eligiendo.ok(-1);
  if (PENSADOR) { PENSADOR.terminate(); PENSADOR = null; piensaEn = ""; marcaPiensa(false); }      // al salir se cierra: su copia del motor ocupa memoria
  P.R = P.repe = P.pausa = null; if (P.sigue) P.sigue(); P.vez = (P.vez || 0) + 1; cerrarHoja(); pintarIntentos(); SON.para();
  if (P.saltar) P.saltar();
  if ($("r-juego").hidden) return;
  if (RAPIDO_ABIERTO && Date.now() - VISTO > 90000) setTimeout(() => { if ($("r-juego").hidden) verMarcador(); }, 600);
  $("r-juego").hidden = true; document.documentElement.classList.remove("jugando"); if (typeof pintaTotal === "function") pintaTotal(); aparte(false); if ($("comparte") && $("comparte").open) $("comparte").close();
  if (RANKING.length) verRanking(); if (typeof verLigas === "function") verLigas();      // lo que acabas de hacer ya sale en el ranking y en tu liga
  if (history.state && history.state.rapido) history.back();
  if (typeof MUNDI !== "undefined") MUNDI.rival();      // que la escena de la portada vuelva a moverse
}
function salirRapido() {
  if (P.eligiendo || (P.R && P.R.muestra)) return cerrarRapido();              // aún no ha empezado: no hay nada que rendir
  if (P.R && P.R.remoto) return VS.salir();           // contra un amigo: rendirse o volver, en vs.js
  if (P.repe) return cerrarRapido();
  if (P.R && P.R.ruta && !(P.R.b.ended && $("r-hoja").hidden)) return deRuta(P.R).sal();
  if (P.cargando && P.R && P.R.b.ended) return cerrarRapido();      // con mala red, entre un combate y otro
  if (P.R && P.R.b.ended && $("r-hoja").hidden) return irAlFinal();
  if (P.R && P.R.b.ended) return salirFinal();           // volver.js
  if (!P.R || P.roto) return cerrarRapido();
  if (enOtraPestana(P.R)) return;
  if (!P.R.hechos.length) { borrarCombate(); return cerrarRapido(); }      // aún no has hecho nada: no hay nada que perder
  const luego = combateGuardado() ? [["Guardar y salir", "guarda", cerrarRapido]] : [];
  dialogoRapido("¿Lo dejas?", luego.length ? "Si lo guardas, tu equipo te espera tal cual hasta que salga el equipo nuevo del día. Si te rindes, cuenta como perdido." : "Si te rindes, este combate cuenta como perdido.", [
    ["Seguir jugando", "oro", () => {}],
    ...luego,
    // 18/12: de 1.600 que tocaban Salir a mitad, 1.500 se rendían y se iban a la portada. Aquí se rinden y siguen jugando, sin pasar por ella.
    ["Rendirme y empezar otra", "rinde", () => { if (!P.R || P.cargando) return; cerrarHoja(); P.ocupado = true; bloquear(); $("r-texto").textContent = alAzar(P.modo) && !P.reto ? "Buscando otro equipo…" : "Otra vez desde el principio…"; revancha(); }],
    ["Rendirme y salir", "rinde", () => { const R = P.R; if (!R) return; if (R.hechos.length) { const n = resumenCombate(R).tumbados; apuntar("derrota-" + n); mejorDeHoy(n); } borrarCombate(); cerrarRapido(); }]]);      // 31/12: al mapa, sin bajarte hasta la tarjeta de una derrota
  P.alCerrar = cerrarHoja;
}
// Reinicio: un toque pregunta en el propio botón y el segundo lo hace. Si aún no has atacado, a la primera.
let seguro = null;
function quitarSeguro() { clearTimeout(seguro); seguro = null; $("r-otra").classList.remove("on"); $("r-otra").lastChild.textContent = "Reiniciar"; }
function cerrarMenu() { $("r-menu").hidden = true; $("r-ajustes").setAttribute("aria-expanded", "false"); quitarSeguro(); }
function reiniciar() {
  if (!P.R || P.repe || P.R.ruta || P.cargando || !$("r-hoja").hidden || performance.now() - P.abierto < 1500) return;      // varios toques seguidos son uno
  if (P.R.b.ended) return irAlFinal();
  if (P.roto) { cerrarMenu(); P.ocupado = true; bloquear(); $("r-texto").textContent = "Otra vez desde el principio…"; return revancha(); }      // 21/12: tras «El combate se ha roto» ya no hay guardado: no es de otra pestaña
  if (enOtraPestana(P.R)) return;
  if (!seguro && P.R.hechos.length) {
    $("r-otra").classList.add("on"); $("r-otra").lastChild.textContent = "¿Seguro?";
    $("r-texto").textContent = `Toca otra vez para empezar de cero${alAzar(P.modo) && !P.reto ? " con otro equipo" : ""}. Suma un intento.`;
    seguro = setTimeout(() => { quitarSeguro(); if (P.R && !P.ocupado) pedirJugada(); }, 3000);
    return;
  }
  cerrarMenu(); P.ocupado = true; bloquear();
  $("r-texto").textContent = alAzar(P.modo) && !P.reto ? "Buscando otro equipo…" : "Otra vez desde el principio…";
  revancha();                                          // da el viejo por perdido en cuanto el nuevo está listo
}
function ensenarRapido(gano, R, ya = false) {
  const v = comoVas(gano, resumenCombate(R).tumbados), m = miPuesto(gano), p = m && m.corto ? m : porDelante(v);      // lo mejor que llevas hoy
  tarjeta({ gano: v.gano, tumbados: v.n, modo: "rapido-" + P.modo, dia: DIA.dia, intentos: v.intentos, nombre: nombreGuardado(), delante: p ? p.corto : "", ya, carta: v.gano && gano ? cartaDe(R) : gano ? null : cartaCasi(R, resumenCombate(R).tumbados), enlace: alAzar(P.modo) || conSuEquipo() ? WEB : enlaceReto(v.gano, v.n) });
}
// 18/12 (Pau): mi cara cambia en cada tarjeta. Sacadas de las grabaciones de los retos (días 2 a 7); nunca la misma dos veces seguidas.
// Por cada foto, a qué altura (%) va la cara: la tarjeta la recorta a 16:9 o a 3:1 y así nunca queda cortada. La primera es la de antes.
const CARAS = { gana: [33, 12, 42, 8, 30, 31, 5, 28, 28], pierde: [38, 21, 30, 34, 38, 70, 27, 25, 30, 28, 43, 32, 21, 36, 34, 46, 33, 38, 33, 36, 30] };
function caraAlAzar(gano) {
  const q = gano ? "gana" : "pierde", n = CARAS[q].length, k = "reto-cintia-cara-" + q;
  let ant = -1; try { const v = sessionStorage.getItem(k); if (v !== null) ant = Number(v); } catch (e) {}
  let i = Math.floor(Math.random() * n); if (i === ant) i = (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
  try { sessionStorage.setItem(k, String(i)); } catch (e) {}
  return `src="${i === 0 ? `img/renclot_${q}.webp` : `img/caras/${q}_${String(i).padStart(2, "0")}.webp`}" style="object-position:50% ${CARAS[q][i]}%"`;
}
function cartelResumen(gano, deQuien = "Tu mejor Pokémon") {
  const { b } = P.R, r = resumenCombate(P.R), num = (k, n) => b.sides[k].pokemon.find((p) => p.name === n).baseSpecies.num;
  const dato = (o, k, t, tumbo, nada) => (o ? `<div><img src="${spr(num(k, o.n))}" alt=""><p>${t}<b>${esc(o.n)}</b>${o.ko ? `${tumbo} ${o.ko}` : nada}</p></div>` : "");
  return `<div class="r-resumen">
    <div class="r-suyos">${b.sides[1].pokemon.map((p) => `<span>${(r.vistos.has(p.name) ? `<img src="${spr(p.baseSpecies.num)}" alt="${esc(p.name)}${p.fainted ? ", debilitado" : ""}" class="${p.fainted ? "caido" : ""}">${gano || p.fainted ? "" : barra(p)}` : '<img src="img/platino/ball.png" alt="No lo has visto" class="bola">')}</span>`).join("")}</div>
    <div class="r-pareja">${dato(r.mejor, 0, deQuien, "tumbó a", "el que más daño hizo")}${dato(r.verdugo, 1, gano ? "Quien más guerra dio" : "Quien te barrió", "se llevó a", "el que más daño hizo")}</div></div>`;
}
const claveMejor = () => `reto-cintia-mejor-${hoy}-${claveLocal()}`;
const mejorDeHoy = (n) => { if (deAntes() && typeof apuntaAntes === "function") apuntaAntes(n); if (n > Number(ALMACEN.getItem(claveMejor()) || 0)) ALMACEN.setItem(claveMejor(), String(n)); };
function apuntarFinal(R) {
  const gano = R.b.winner === "Tú", k = `reto-cintia-gano-${hoy}-${claveLocal()}`, n = 6 - R.b.sides[1].pokemonLeft;
  const antes = miClub(); mejorDeHoy(n); if (conSuEquipo() && !deAntes()) ganaPB("amigos", PB_VS.amigos[gano ? 0 : 1]);
  if (!gano) apuntar("derrota-" + n);
  else if (ALMACEN.getItem(k) !== "1" || (cuentanTodas(P.modo) && !P.reto)) {      // en Aleatorio (17/12), Normal y Llorón (18/12) cuentan todas
    apuntar("victoria"); ALMACEN.setItem(k, "1"); if (baseDe(P.modo) === "tope" && !P.reto && R.b.sides[0].pokemonLeft > 0) apuntar("vivos-" + R.b.sides[0].pokemonLeft);      // 30/12 (Pau): desempata el ranking
    if (baseDe(P.modo) === "tope" && !deAntes() && R.reglas >= 3 && RAPIDO_ABIERTO) guardarVictoria(R, P.eq, P.modo);      // solo la puede ver Renclot (victoria.js)
    else if (baseDe(P.modo) === "aleatorio" && !P.reto && RAPIDO_ABIERTO && tengoCuenta() && P.sorteo && P.sorteo.v === 4) guardarVictoria(R, P.eq, P.modo, P.sorteo);      // 27/12: para comprobar los trofeos antes de dar el premio
  }
  else sumaPartida();      // ya le habías ganado hoy: para el ranking no, para las palizas sí
  P.premio = premioDelCombate(antes, R, gano);
  if (RAPIDO_ABIERTO && Date.now() - VISTO > 90000) setTimeout(() => { if ($("r-juego").hidden || !P.R || P.R.b.ended) verMarcador(); }, 4000);      // nunca a mitad del siguiente combate: daba tirones. Al salir se pone al día (cerrarRapido)
       // el ranking cambia cada minuto: no hace falta pedirlo en cada combate
}
// Las frases del final van rotando: no se repite ninguna hasta que han salido todas las de su montón
function rota(monton, lista) {
  let g = {}; try { g = JSON.parse(ALMACEN.getItem("reto-cintia-frases")) || {}; } catch (e) {}
  let quedan = lista.map((_, k) => k).filter((k) => !(g[monton] || []).includes(k));
  if (!quedan.length) { const ultima = g[monton][g[monton].length - 1]; g[monton] = []; quedan = lista.map((_, k) => k).filter((k) => k !== ultima || lista.length === 1); }
  const k = quedan[Math.floor(Math.random() * quedan.length)];
  (g[monton] = g[monton] || []).push(k); ALMACEN.setItem("reto-cintia-frases", JSON.stringify(g));
  return lista[k];
}
function queDecir(gano, { tumbados: n, verdugo }) {
  const m = baseDe(P.modo), rv = numRival(P.modo), F = rv > 1 ? { ...FINAL, ...(rv === 2 ? FINAL_2 : FINAL_3) } : FINAL, monton = gano ? (m === "lloron" ? "ganoLloron" : "gano") : n === 6 ? "empate" : n === 5 ? "uno" : n > 2 ? "casi" : n ? "algo" : "cero";
  const mias = !gano && n < 5 && !conSuEquipo() && F["en_" + m] || [], lista = [...F[monton], ...mias].filter((t) => !(gano && m === "tope" && suResultado() === 6 && /Yo no puedo/.test(t[1])));      // 27/12: si yo también le he ganado hoy, no se dice que no puedo
  const pon = (t) => t.replace("{n}", n).replace("{faltan}", 6 - n).replace("{verdugo}", verdugo ? verdugo.n : suRival(P.modo).peligro);
  return rota(monton + (rv > 1 ? rv : ""), lista).map(pon);
}
// Manda el reto con tu resultado: el menú de compartir del móvil o, si no hay, al portapapeles
async function retar(gano, tumbados, boton) {
  const azar = alAzar(P.modo), v = azar ? { gano, n: tumbados } : comoVas(gano, tumbados);      // con el equipo del día, lo mejor que llevas hoy
  contar("rapido-retar");
  const r = colega() || contestaA(), n = v.gano ? 6 : azar ? tumbados : v.n, otro = r && (r.gano ? 6 : r.n);
  const empieza = !r ? (v.gano ? `Le he ganado a ${rivalDe()}. A que tú no.` : n ? `Le he tumbado ${n} de 6 a ${rivalDe()}. A que no me superas.` : `${rivalDe()} me ha barrido, 0 de 6. Peor que yo no lo haces.`) : r.tarde ? `${r.de}, te contesto con el equipo de hoy: ${n} de 6. Te toca.` : n > otro ? `${r.de}, te he superado: ${n} a ${otro}. Te toca.` : n < otro ? `${r.de}, me ganas ${otro} a ${n}. Dame la revancha.` : `${r.de}, empate a ${n}. Hay que desempatar.`;
  const c = await subeCombate(v), u = enlaceReto(v.gano, v.n);      // 29/12: con tu combate dentro
  return compartir(`${empieza}\n${textoPresumir(gano, tumbados, azar)}`, c ? `${u}&v=${c}` : u, boton);
}
async function compartir(texto, enlace, boton, cuenta = "retar-enviado") {
  if (navigator.share) {
    try { await navigator.share({ text: texto, url: enlace }); contar(cuenta); contar("compartir-en-movil"); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  hojaCompartir(texto, enlace, cuenta);
}
async function alPortapapeles(todo, boton) {
  let bien = false;
  try { await navigator.clipboard.writeText(todo); bien = true; } catch (e) {
    const c = document.createElement("textarea"); c.value = todo; boton.after(c); c.select();
    try { bien = document.execCommand("copy"); } catch (e2) {}
    if (bien) c.remove(); else { c.readOnly = true; c.rows = 6; c.className = "campo r-copiar"; }      // ni eso: queda a la vista para copiarlo a mano
  }
  return bien;
}
function acabar(gano) {
  const R = P.R, { tumbados } = resumenCombate(R), n = gano ? comoVas(true, 6).intentos : intentosHoy(claveLocal()), mejor = Number(ALMACEN.getItem(claveMejor()) || 0), yaGano = ALMACEN.getItem(`reto-cintia-gano-${hoy}-${claveLocal()}`) === "1", [titulo, texto] = queDecir(gano, resumenCombate(R));
  const van = cuentanTodas(P.modo) && !P.reto ? ganadas(P.modo) : 0, carta = gano && van < 2;      // a partir de la segunda del día en Aleatorio, el cartel corto: lo suyo es seguir
  P.alFinal = P.adios = false; const otroModo = ofertaModo(contarSeguidas(gano));
  const llevas = gano && van > 1 ? `Van ${van} hoy, en modo ${NOMBRE_CORTO[P.modo]}${contraQuien(P.modo)}. ` : gano ? `${n === 1 ? "A la primera" : `Te ha costado ${cuantos(n)}`}, en ${resumenCombate(R).turnos} ${resumenCombate(R).turnos === 1 ? "turno" : "turnos"}. ` : yaGano ? "Esta no, pero hoy ya le ganaste una. " : mejor > tumbados ? `Tu récord de hoy sigue en ${mejor}. ` : "";
  // 27/12: al ganar, el nombre va pegado a la carta: casi la mitad la compartía como «Entrenador1234»
  const mote = moteAuto() && !conSuEquipo() ? `<p class="r-mote">${PUNTOS[P.modo] && !tengoCuenta() ? "Te llamas" : gano ? "Sales como" : "Sales en el ranking como"} <b>${esc(nombreGuardado())}</b>. <button type="button" class="enlace" id="r-mote">Ponte tu nombre</button></p>` : "";
  const d = $("r-hoja-dentro"); d.className = "r-final";
  d.innerHTML = `<div class="r-foto"><img ${caraAlAzar(gano)} alt="" width="528" height="400"><b aria-label="Le has tumbado a ${gano ? 6 : tumbados} de 6">${gano ? 6 : tumbados}/6</b></div>
    <div class="r-fin"><h2>${titulo}</h2><p>${llevas}${texto}</p>${otroModo}${colega() ? `<p class="r-duelo">${contraReto(gano, tumbados)}</p>` : ""}${gano ? cartelResumen(gano) + cartelPresumir(gano, tumbados, !carta) + mote : ofertaCampeon() + resumenDerrota(tumbados) + mote}
      ${gano ? cartelPremio(P.premio, otroModo ? "" : ofertaCampeon() || ofertaMeta() || ofertaRopa()) : ""}
      <div class="r-yt">${!videoVale(numRival(P.modo)) ? "" : `<a class="r-yt-dia" data-yt="final-video" href="${esc($("mi-short").href)}" target="_blank" rel="noopener" aria-label="${esc(`${$("mi-short").querySelector("b").textContent}. ${$("mi-short-titulo").textContent}`)}"><img src="${esc($("mi-short-img").src)}" alt=""></a>`}
        <p>${contraRenclot(gano, tumbados) || (gano ? (numRival(P.modo) === 3 ? "Cada día hay un equipo nuevo. Y él vuelve a la cueva a esperarte." : numRival(P.modo) === 2 ? "Cada día hay un equipo nuevo. Y él sigue ahí arriba, esperando." : "Cada día hay un equipo nuevo, y yo también me peleo con él.") : numRival(P.modo) === 3 ? rota("sigue3", SIGUE_3) : numRival(P.modo) === 2 ? rota("sigue2", SIGUE_2) : rota("sigue", SIGUE))}</p>
        <a class="boton yt" data-yt="final" href="https://www.youtube.com/@renclot?sub_confirmation=1" target="_blank" rel="noopener">Suscríbete en YouTube</a></div>
      ${!otroModo && laLiga() ? cartelLiga() : ""}
      ${gano && P.premio && P.premio.racha ? cartelRacha() : ""}<p class="r-cuando">${gano ? "" : palizaNumero()}Hoy llevas ${cuantos(n)} ${deAntes() ? `con el equipo del Día ${P.reto.dia}. No cuenta para el ranking` : conSuEquipo() ? `con el equipo de ${esc(P.reto.de)}. Aquí no cuenta para el ranking` : `en modo ${NOMBRE_CORTO[P.modo]}${contraQuien(P.modo)}`}.${gano && baseDe(P.modo) === "tope" && !deAntes() ? " Me guardo tu combate para ver cómo lo has hecho. Igual sale en un vídeo." : ""}</p></div>
    <div class="r-pie"></div>`;
  if ($("r-copiar")) $("r-copiar").onclick = () => compartirResultado(gano, tumbados);
  if ($("r-mote")) $("r-mote").onclick = () => pedirNombre(() => { const x = $("r-mote") && $("r-mote").parentNode; if (x && !moteAuto()) x.innerHTML = `Listo: ahora eres <b>${esc(nombreGuardado())}</b>.`; contar("mote-cambiado"); if (!x || moteAuto() || P.R !== R) return; if (carta) ponerCarta(R); else if (esCasi(gano, tumbados)) P.carta = cartaCasi(R, tumbados); }, true);      // 26/12: la imagen, con el nombre nuevo
  const ins = d.querySelector(".r-insta a"); if (ins) ins.onclick = () => contar("resultado-instagram");
  const pie = d.querySelector(".r-pie"), pon = (t, clase, f) => { const x = document.createElement("button"); x.className = clase; x.textContent = t; x.onclick = f; pie.append(x); return x; };
  const otra = () => pon(gano ? (van ? "A por otra" : "Otra vez") : alAzar(P.modo) && !P.reto ? "Otro equipo" : "Revancha", "boton" + (carta ? "" : " oro"), () => { cerrarHoja(); $("r-texto").textContent = alAzar(P.modo) && !P.reto ? "Buscando otro equipo…" : "Otra vez desde el principio…"; revancha(); });
  const reto = () => { const x = pon(colega() || contestaA() ? `Contestar a ${(colega() || contestaA()).de}` : "Retar a un amigo", "boton pasa", () => retar(gano, tumbados, x)); return x; };      // este no cierra el cartel
  const presume = () => pon("Compartir mi victoria", "boton oro", async () => { contar("victoria-compartir"); const b = await Promise.race([P.carta, new Promise((ok) => setTimeout(ok, 1500))]); (b ? mandaImagen : (x, ...y) => compartir(y[0], y[1], null, y[2]))(b, textoPresumir(true, 6), enlaceReto(true, 6), "victoria-enviada"); });
  if (carta) ponerCarta(R); else P.carta = null;
  if (esCasi(gano, tumbados)) { P.carta = cartaCasi(R, tumbados); const b = $("r-casi"); if (b) b.onclick = async () => { contar("casi-compartir"); const x = await Promise.race([P.carta, new Promise((ok) => setTimeout(ok, 2500))]); if (x) mandaImagen(x, textoPresumir(false, tumbados, true), alAzar(P.modo) || conSuEquipo() ? WEB : enlaceReto(false, tumbados), "casi-enviada"); else compartirResultado(gano, tumbados); }; }
  const faltaHoy = (r) => ALMACEN.getItem(`reto-cintia-gano-${hoy}-rapido-${claveRival(baseDe(P.modo), r)}`) !== "1", elOtro = [1, 2].map((k) => (numRival(P.modo) + k - 1) % 3 + 1).find(faltaHoy), modoOtro = elOtro && claveRival(baseDe(P.modo), elOtro), porCaer = elOtro && carta && !P.reto && !conSuEquipo() && baseDe(P.modo) !== "lloron" && !R.remoto;      // 29/12: tras ganar a uno, el otro con el mismo equipo
  const aPor = () => pon(`A por ${CONTRAS[elOtro].n}`, "boton", () => { contar("a-por-el-otro"); cerrarRapido(); ponRival(elOtro); marcaModo(modoOtro); setTimeout(() => $("ir-rapido").click(), 450); });
  const conReto = carta && (colega() || contestaA()), primero = conReto ? reto() : carta ? presume() : otra(); if (conReto) { primero.className = "boton oro"; presume().className = "boton"; } else if (carta) porCaer ? aPor() : otra(); else reto();      // en Aleatorio, lo primero es seguir sumando
  if (carta) { if (porCaer || conReto) otra().className = "enlace"; if (!conReto) reto().className = "enlace"; } else { const x = pon("Mi tarjeta", "enlace", async () => { contar("tarjeta-final"); x.disabled = true; if (!P.carta) P.carta = gano ? cartaDe(R) : cartaCasi(R, tumbados); const b = await Promise.race([P.carta, new Promise((ok) => setTimeout(ok, 6000, null))]); x.disabled = false; if (b) mandaImagen(b, textoPresumir(gano, tumbados, !gano), alAzar(P.modo) || conSuEquipo() ? WEB : enlaceReto(gano, tumbados), "tarjeta-enviada"); else compartirResultado(gano, tumbados); }); } pon("Salir", "enlace", salirFinal);
  P.hoja = 0; $("r-hoja").hidden = false; detras(true); d.scrollTop = 0; primero.focus({ preventScroll: true });
  d.style.pointerEvents = "none"; setTimeout(() => (d.style.pointerEvents = ""), 450);      // quien venía tocando para ir rápido no pulsa nada sin querer
}
function ponerNombre(n) { ALMACEN.setItem("reto-cintia-nombre", n); $("nombre").value = n; $("m-nombre-caja").hidden = true; }

// ---------- retos entre colegas ----------
// El enlace lleva el modo, cómo quedó quien reta y, en los modos al azar, su equipo: ?reto=a4-<6 Pokémon>&de=Nombre (7 = le ganó).
// En Renclot y Normal lleva el día: es el equipo de hoy, y solo vale mientras no salga el siguiente.
const LETRA = { tope: "t", aleatorio: "a", normal: "n", lloron: "l", tope2: "u", aleatorio2: "b", normal2: "o", tope3: "m", aleatorio3: "x", normal3: "s" };
const codigoEquipo = (s) => (s.v === 4 ? "4." + s.ids.map((i, k) => (i * 128 + s.variantes[k]).toString(36)).join(".") : s.ids.map((i, k) => (i * 2 + s.variantes[k]).toString(36)).join("."));
function enlaceReto(gano, tumbados) {
  if (alAzar(P.modo) && !P.sorteo) return WEB;         // combate guardado de antes de que hubiera retos
  return `${WEB}${numRival(P.modo) > 1 ? "reto" + numRival(P.modo) : "reto"}.html?reto=${LETRA[P.modo]}${gano ? 7 : tumbados}-${alAzar(P.modo) ? codigoEquipo(P.sorteo) : diaDe()}${deAntes() ? "&p=1" : ""}${moteAuto() ? "" : `&de=${encodeURIComponent(nombreGuardado())}`}`;
}
function leerReto(q) {
  const x = /^([tanubomxs])([0-7])-([0-9a-z.]{1,40})$/.exec(q.get("reto") || "");
  if (!x) return null;
  const modo = Object.keys(LETRA).find((m) => LETRA[m] === x[1]), gano = x[2] === "7";
  const r = { modo, gano, n: gano ? 6 : Number(x[2]), de: limpiarNombre(q.get("de")) || "Tu amigo", codigo: x[3] }; if (/^[0-9a-f]{12}$/.test(q.get("v") || "")) r.v = q.get("v");
  if (!alAzar(modo)) { r.dia = /^\d+$/.test(x[3]) ? Number(x[3]) : 0; if (q.get("p") === "1" && baseDe(modo) === "tope" && DIA && r.dia > 0 && r.dia < DIA.dia) r.pasado = true; return r.dia > 0 && (!DIA || r.dia <= DIA.dia + 1) ? r : null; }
  if (x[3].split(".").length === 7 && x[3].startsWith("4.")) {      // 18/12: equipo con sets de Showdown (los viejos tienen 6 trozos)
    const v = x[3].slice(2).split(".").map((t) => parseInt(t, 36)), ids = v.map((t) => Math.floor(t / 128));
    if (v.length !== 6 || v.some((t) => !(t >= 0)) || new Set(ids).size !== 6 || ids.some((i) => !ALEA4[i])) return null;
    r.sorteo = { v: 4, ids, variantes: v.map((t) => t % 128) }; return r;
  }
  const v = x[3].split(".").map((t) => parseInt(t, 36)), ids = v.map((t) => t >> 1);
  if (v.length !== 6 || v.some((t) => !(t >= 0 && t < 986)) || new Set(ids).size !== 6) return null;
  r.sorteo = { ids, variantes: v.map((t) => t & 1) };
  return r;
}
let TARDE = null;                                      // el reto era de otro día: juegas el de hoy y le contestas igual
const contestaA = () => (TARDE && TARDE.modo === P.modo ? TARDE : null);
let RETO = null;                                       // el del enlace con el que has entrado
// 26/12: si lo que tienes a medias es ese mismo reto, el botón lo sigue en vez de darlo por perdido
function retoAMedias() { const g = RETO && combateGuardado(), x = g && g.reto; return !!(x && x.modo === RETO.modo && x.codigo === RETO.codigo && x.de === RETO.de && x.n === RETO.n && x.gano === RETO.gano); }
function botonReto() { if (RETO && DIA) $("reto-ir").textContent = retoAMedias() ? "Seguir el reto" : !alAzar(RETO.modo) && !RETO.pasado && RETO.dia !== DIA.dia ? "Jugar el de hoy" : "Aceptar el reto"; }
function pintarReto() {
  const r = RETO, azar = alAzar(r.modo), tarde = !azar && !r.pasado && r.dia !== DIA.dia, hizo = r.gano ? (numRival(r.modo) > 1 ? "le ha ganado" : "le ha ganado a Cintia") : r.n ? `ha tumbado a ${r.n} de los 6` : "no ha tumbado ni a uno";
  $("reto-quien").textContent = `${r.de} te reta`;
  $("reto-texto").textContent = tarde && r.dia > DIA.dia ? `Es con el equipo del día ${r.dia}, que sale a las ${horaAqui().hora}. Vuelve entonces y le contestas.`
    : tarde ? `Era con el equipo del día ${r.dia}, y ya ha salido el nuevo. Juega el de hoy y le contestas.`
    : `${azar ? "Con este equipo" : r.pasado ? `Con el equipo del Día ${r.dia}` : "Con el equipo de hoy"}, en modo ${NOMBRE_CORTO[r.modo]}${contraQuien(r.modo)}, ${hizo}. ${r.gano ? "A ver si tú también." : r.n ? "A ver si tú puedes con más." : "Tampoco es tan difícil superarlo."}`;
  $("reto-equipo").innerHTML = tarde ? "" : r.pasado ? (INDICE.find((d) => d.dia === r.dia) || { especies: [] }).especies.map((e) => `<img src="${spriteDe(e, r.modo)}" alt="">`).join("") : (azar ? r.sorteo.ids.map((i, k) => `<img src="${spriteDe(numDe(r.sorteo, k), r.modo)}" alt="${esc(NOMBRES_ES.pokemon[numDe(r.sorteo, k)])}">`) : Array(6).fill('<img src="img/platino/ball.png" alt="" class="bola">')).join("");
  botonReto(); $("reto-ver").hidden = !r.v; $("reto-ver").textContent = `Ver cómo le fue a ${r.de}`; $("reto-ver").onclick = () => verCombateDe(r);
  let avisado = false;
  $("reto-ir").onclick = () => {
    const g = combateGuardado();
    if (retoAMedias()) return seguirCombate();
    if (g && g.hechos.length && !avisado) { avisado = true; $("reto-aviso").textContent = "Tienes un combate a medias. Toca otra vez y lo das por perdido."; return; }
    contar("reto-aceptado"); if (tarde || numRival(r.modo) !== RIVAL_ES) marcaModo(r.modo);
    TARDE = tarde ? { ...r, tarde: true } : null; empezarRapido(tarde ? null : r);
  };
  $("ir-rapido").className = "boton linea"; document.body.classList.add("con-reto");
  $("reto-caja").hidden = false;
}
function contraReto(gano, n) {
  const r = P.reto, de = esc(r.de);
  if (gano) return r.gano ? `Empate con ${de}: una victoria cada uno. Qué nivel.` : `${de} se quedó en ${r.n} de 6 y tú le has ganado. Que se entere.`;
  if (r.gano) return `${de} le ganó con este equipo. De momento, va por delante.`;
  if (n === r.n) return `Empate con ${de}: ${n} de 6 cada uno. Esto hay que desempatarlo.`;
  return n > r.n ? `${de} le tumbó a ${r.n} y tú a ${n}. Reto superado.` : `${de} le tumbó a ${r.n} y tú a ${n}. Le toca a ${de} reírse.`;
}
// Los récords de antes de que la derrota llevara el número (15/12) se mandan una vez, cada uno con su día, para que salgan en el ranking
function mandarRecords() {
  if (!RAPIDO_ABIERTO || !nombreGuardado() || ALMACEN.getItem("reto-cintia-records") === "1") return;
  for (const k of ALMACEN.claves()) { const x = /^reto-cintia-mejor-(\d{4}-\d\d-\d\d)-rapido-(tope|aleatorio|normal|lloron)$/.exec(k); if (x) registrar("rapido-mejor-" + Number(ALMACEN.getItem(k)), x[2], x[1]); }
  ALMACEN.setItem("reto-cintia-records", "1");
}

// ---------- arranque ----------
(() => {
  Object.assign(NOMBRE_MODO, { "rapido-tope2": "Combate rápido, Renclot", "rapido-aleatorio2": "Combate rápido, Aleatorio", "rapido-normal2": "Combate rápido, Normal", "rapido-tope3": "Combate rápido, Renclot", "rapido-aleatorio3": "Combate rápido, Aleatorio", "rapido-normal3": "Combate rápido, Normal", "rapido-tope": "Combate rápido, Renclot", "rapido-aleatorio": "Combate rápido, Aleatorio", "rapido-normal": "Combate rápido, Normal", "rapido-lloron": "Combate rápido, modo Llorón" });
  if (!RAPIDO_ABIERTO && !new URLSearchParams(location.search).has("rapido")) { $("rapido").hidden = true; return; }
  $("rapido").hidden = false;
  document.querySelectorAll(".solo-rapido").forEach((x) => (x.hidden = false));
  $("r-prueba").hidden = RAPIDO_ABIERTO;
  $("r-pide-form").onsubmit = async (e) => {
    e.preventDefault(); const si = $("r-pide-si"); if (si.disabled) return;
    const n = limpiarNombre($("r-pide-nombre").value);
    if (!n) { $("r-pide-mal").textContent = "De 3 a 16 letras o números."; $("r-pide-nombre").focus(); return; }
    if (n !== nombreGuardado()) {                       // los nombres con cuenta son de su dueño (cuenta.js)
      si.disabled = true; const de = await nombreOcupado(n); si.disabled = false;
      if (!$("r-pide").open) return;
      if (de) { $("r-pide-mal").textContent = "Ese nombre ya tiene dueño. Si eres tú, entra en tu cuenta desde la pestaña Perfil."; $("r-pide-nombre").focus(); return; }
    }
    ponerNombre(n); cerrarNombre(); if (trasNombre) trasNombre();
  };
  $("r-pide-no").onclick = cerrarNombre;
  $("r-cambiar").onclick = () => (CUENTAS && laCuenta() ? (laCuenta().ficha ? abrePerfil("cuenta") : abreCuenta("entrar")) : pedirNombre(pintarIntentos, true));
  const vel = () => { $("r-vel").classList.toggle("on", P.rapida); $("r-vel").setAttribute("aria-pressed", P.rapida); };
  vel();
  // 20/12 (Pau): barras de volumen en vez de poner/quitar. Al soltar la de sonidos suena un golpe de prueba.
  for (const [id, k] of [["r-musica", "musica"], ["r-sonidos", "efectos"]]) {
    const r = $(id), pinta = () => { $(id + "-n").textContent = r.value == 0 ? "No" : r.value; r.style.setProperty("--v", r.value + "%"); };
    r.value = SON.nivel[k]; pinta();
    r.oninput = () => { SON.volumen(k, +r.value); pinta(); };
    r.onchange = () => { if (k === "efectos" && SON.on.efectos) SON.toca("golpe"); };
  }
  $("r-juego").addEventListener("pointerdown", () => SON.abrir());      // al volver de otra app, o si se recargó la página, el primer toque lo despierta
  $("r-juego").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && !b.disabled) SON.toca("boton"); }, true);
  const jugando = history.state && history.state.rapido;      // la página se ha recargado con el combate abierto
  (function alLlegarElDia() {                          // el día lo trae app.js; hasta entonces no se sabe cuántos intentos llevas
    if (!hoy || document.readyState === "loading") return setTimeout(alLlegarElDia, 60);      // 28/12: y que estén ya todos los archivos (club.js): con mala red, el reto de un amigo no salía
    pintarIntentos(); mandarRecords();
    RETO = leerReto(new URLSearchParams(location.search));
    if (RETO) { ponRival(numRival(RETO.modo), false); pintarReto(); contar("reto-abierto"); }
    if (jugando && !(typeof VS !== "undefined" && VS.aMedias())) { if (combateGuardado()) seguirCombate(); else { history.replaceState(null, ""); if (deOtroDia()) { borrarCombate(); $("ir-rapido-aviso").textContent = "Ha salido el equipo nuevo. El combate que tenías a medias era del anterior."; } } }      // remoto: al recargar a mitad de un combate contra un amigo, lo recupera vs.js
  })();
  // «Jugar ya» se ve desde el principio: si lo tocan antes de estar listo, entra en cuanto se pueda
  (function toqueGuardado() { if (!window.QUIERE_JUGAR) return; if (!hoy || document.readyState === "loading") return setTimeout(toqueGuardado, 80); window.QUIERE_JUGAR = 0; pintarIntentos(); if ($("r-juego").hidden) $("ir-rapido").click(); })();
  const cerca = new IntersectionObserver((v) => { if (v.some((q) => q.isIntersecting)) { cerca.disconnect(); porAdelantado(); } }, { rootMargin: "900px" });
  cerca.observe($("rapido")); cerca.observe($("ir-rapido"));      // revisión 18/12: el motor empieza a bajar en cuanto se ve «Jugar ya»
  $("ir-rapido").addEventListener("pointerdown", porAdelantado, { once: true });
  document.querySelectorAll("input[name=rmodo]").forEach((x) => (x.onchange = () => { pintarIntentos(); porAdelantado(); }));
  $("r-seguir").onclick = seguirCombate;
  $("r-jugar").onclick = () => empezarRapido();
  $("ir-rapido").onclick = () => { contar("jugar-ya"); if (diaElegido()) return juegaDia(diaElegido()); if (combateGuardado()) seguirCombate(); else empezarRapido(); };      // de la portada al combate, de un toque
  $("r-salir").onclick = salirRapido;
  $("r-otra").onclick = reiniciar;
  // 20/12 (Pau): en el móvil en vertical la escena va con las proporciones de la DS: todo a ancho / 256 (con el campeón de otro juego, lo mismo)
  const escalaDS = () => { const j = $("r-juego"), w = innerWidth, d = devicePixelRatio || 1;
    for (const v of ["--ab", "--pie", "--aire"]) j.style.removeProperty(v);
    if (!(w < 800 && innerHeight > w)) { j.style.removeProperty("--k"); j.style.removeProperty("--kc"); return; }
    // 20/12 (Pau): nítida como en el emulador. Las cajas y el texto (--kc), a un número entero de puntos por píxel de la DS;
    // si así quedan demasiado estrechos (menos del 85 % del ancho), al ancho entero.
    const entera = Math.floor(w * d / 256) / d, kc = entera * 256 >= w * 0.85 ? entera : w / 256; j.style.setProperty("--kc", String(kc));
    // 27/12 (Pau): el combate, más grande. La escena (--k) ocupa todo el ancho y el alto que dejan libre los ataques, que miden siempre lo
    // mismo (--ab): así no cambia de tamaño de un turno a otro ni al sacar a otro. Los lados del fondo se recortan; los Pokémon, nunca.
    const alto = (x) => (x ? x.getBoundingClientRect().height : 0), ab = parseFloat(getComputedStyle(j).getPropertyValue("--ab")) || 90, pie = parseFloat(getComputedStyle(j).getPropertyValue("--pie")) || 66;
    const libre = innerHeight - (alto(j.querySelector(".r-arriba")) || 52) - 47 * kc - (2 * ab + 18) - pie, tope = Math.min(libre / 144, w / 166), nitida = Math.floor(tope * d) / d;
    const k = Math.max(1, nitida >= tope * .93 ? nitida : tope); j.style.setProperty("--k", String(k));
    // 28/12: en los móviles altos sobraba un hueco negro abajo. Se reparte: ataques y equipo más grandes y, lo que quede, por encima de ellos
    const sobra = Math.floor(libre - 144 * k); if (sobra > 6) { const a = Math.min(26, Math.floor(sobra * .35)), q = Math.min(20, sobra - 2 * a); j.style.setProperty("--ab", ab + a + "px"); j.style.setProperty("--pie", pie + q + "px"); j.style.setProperty("--aire", Math.max(0, sobra - 2 * a - q) + "px"); } };
  addEventListener("resize", escalaDS); escalaDS();
  if (window.ResizeObserver) new ResizeObserver(() => escalaDS()).observe($("r-juego").querySelector(".r-arriba"));
  { const tx = $("r-texto"), ajusta = () => { tx.classList.remove("largo"); if (tx.scrollHeight > tx.clientHeight + 1) tx.classList.add("largo"); };      // 20/12: si no cabe en 2 líneas, letra algo menor
    new MutationObserver(ajusta).observe(tx, { childList: true, characterData: true, subtree: true }); addEventListener("resize", ajusta); }      // 20/12: fuera de Ajustes, a la vista en la barra de arriba
  $("r-ajustes").onclick = () => { if (!$("r-menu").hidden) return cerrarMenu(); $("r-menu").hidden = false; $("r-ajustes").setAttribute("aria-expanded", "true"); };
  $("r-juego").addEventListener("pointerdown", (e) => { if (!$("r-menu").hidden && !e.target.closest(".r-menu, #r-ajustes")) cerrarMenu(); });
  $("r-vel").onclick = () => { P.rapida = !P.rapida; ALMACEN.setItem("reto-cintia-rapida", P.rapida ? "1" : "0"); vel(); };
  $("r-ataques").onclick = (e) => {
    const b = e.target.closest("button");
    if (P.eligiendo) { if (performance.now() - P.abierto < 450) return; if (b && b.dataset.va) P.eligiendo.va(); else if (b) P.eligiendo.toca(+b.dataset.abre); return; }
    if (b && b.dataset.explica) { if (!P.ocupado) verPoke(P.R.b.sides[0].pokemon.findIndex((p) => p.isActive) + 1); return; }
    if (b && b.dataset.saca) { if (!P.ocupado) verPoke(+b.dataset.saca); }      // primero la ficha (estadísticas y ataques) y desde ahí se saca
    else if (b) elegir("move " + b.dataset.mov);
  };
  $("r-hoja").onclick = (e) => {
    const v = e.target.closest("[data-ver]"), r = e.target.closest("[data-rival]");
    if (v) verPoke(+v.dataset.ver); else if (r) verRival(r.dataset.rival); else if (e.target === $("r-hoja") && P.hoja) cerrarHoja();
  };      // la ficha, también tocando fuera
  $("r-equipo").onclick = (e) => { const b = e.target.closest("[data-poke]"); if (b && !P.ocupado) verPoke(+b.dataset.n); };
  [["r-yo", () => { const i = P.R.b.sides[0].pokemon.findIndex((p) => p.isActive && !p.fainted); if (i >= 0) verPoke(i + 1); }], ["r-ella", () => verRival()]].forEach(([id, f]) => {
    $(id).querySelector(".placa").onclick = (e) => { if (P.R && !P.ocupado) { e.stopPropagation(); if (performance.now() - P.libre > 450) f(); } };      // si venías tocando para ir rápido, no abre la ficha
  });
  const fila = $("r-bolas-ella"), deQuien = (e) => { const x = e && e.closest && e.closest("#r-bolas-ella [data-rival]"); return x ? x.dataset.rival : ""; };
  let dedo = 0, desde = null, larga = 0;               // larga: cuándo se soltó una pulsación larga (ese clic no abre la ficha)
  const soltar = () => { clearTimeout(dedo); if (desde && desde.abierta) { larga = performance.now(); cerrarMini(); } desde = null; };
  fila.addEventListener("pointerover", (e) => { if (e.pointerType === "mouse" && P.R) { const n = deQuien(e.target); if (n) abrirMini(n); } });
  fila.addEventListener("pointerout", (e) => { if (e.pointerType === "mouse" && !deQuien(e.relatedTarget)) cerrarMini(); });
  fila.addEventListener("pointerdown", (e) => {
    const n = deQuien(e.target); if (e.pointerType === "mouse" || !n || !P.R) return;
    if (fila.releasePointerCapture && e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
    desde = { x: e.clientX, y: e.clientY, abierta: false }; clearTimeout(dedo);
    dedo = setTimeout(() => { if (desde) { desde.abierta = true; abrirMini(n); vibrar(12); } }, 320);
  });
  addEventListener("pointermove", (e) => {             // con la pestañita abierta, arrastrando el dedo se pasa de uno a otro
    if (!desde || e.pointerType === "mouse") return;
    if (desde.abierta) { const n = deQuien(document.elementFromPoint(e.clientX, e.clientY)); if (n && n !== P.mini) abrirMini(n); }
    else if (Math.hypot(e.clientX - desde.x, e.clientY - desde.y) > 14) { clearTimeout(dedo); desde = null; }
  });
  addEventListener("pointerup", soltar); addEventListener("pointercancel", soltar);
  fila.addEventListener("contextmenu", (e) => e.preventDefault());
  fila.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) abrirMini(deQuien(e.target)); }); fila.addEventListener("focusout", cerrarMini);
  $("r-bolas-ella").onclick = (e) => { const x = e.target.closest("[data-rival]"); if (performance.now() - larga < 500) { e.stopPropagation(); return; } if (x && P.R && !P.ocupado) { e.stopPropagation(); if (performance.now() - P.libre > 450) { cerrarMini(); verRival(x.dataset.rival); } } };
  $("r-escena").onclick = $("r-texto").onclick = () => { if (P.saltar) P.saltar(); };
  // 28/12: y tocando los ataques o el equipo, que es donde está el pulgar. El toque de más, justo al acabar el turno, no elige ataque (contra un amigo, como siempre)
  for (const id of ["r-ataques", "r-equipo"]) $(id).addEventListener("click", (e) => {
    if (!P.R || P.R.remoto) return;
    if (P.ocupado && P.saltar) { P.prisaDedo = performance.now(); P.saltar(); e.stopImmediatePropagation(); } else if (!P.ocupado && performance.now() - P.libre < 350 && P.libre - (P.prisaDedo || 0) < 900) e.stopImmediatePropagation();
  }, true);
  addEventListener("keydown", (e) => {
    if ($("r-juego").hidden) return;
    const hoja = !$("r-hoja").hidden;
    if (!hoja && /^(Enter| )$/.test(e.key) && e.target.classList && e.target.classList.contains("placa")) { e.preventDefault(); e.target.click(); }
    if (e.key === "Escape") { if (!$("r-menu").hidden) cerrarMenu(); else if (hoja && (P.hoja || P.alCerrar)) cerrarHoja(); else if (!hoja) salirRapido(); }      // 21/12: con el menú del volumen abierto, Escape solo lo cierra
    else if (!hoja && /^[1-6]$/.test(e.key) && !e.target.closest("input")) { const b = $("r-ataques").querySelector(`[data-mov="${e.key}"]`) || $("r-ataques").querySelectorAll(".r-saca")[e.key - 1]; if (b && !b.disabled) b.click(); }
  });
  addEventListener("popstate", () => { 
                    // botón «atrás» del móvil: pregunta antes de tirar el combate
    if ($("r-juego").hidden) return; const encima = document.querySelector("dialog[open]");
    if (encima) { encima.close(); history.pushState({ rapido: true }, ""); return; }      // atrás cierra lo de encima, no el cartel de haber ganado
    if (P.R && !P.roto && !(P.R.b.ended && !$("r-hoja").hidden)) history.pushState({ rapido: true }, "");
    else { const ruta = P.R && P.R.ruta && !P.R.ev; cerrarRapido(); if (ruta) RUTA.vuelta(); return; }      // en el cartel final, atrás es irse; en La Ruta hay que repintar, o se queda la ficha de antes del combate
    salirRapido();
  });
})();

// La letra del combate, antes de que haga falta: en el primer combate salía un momento la del navegador
addEventListener("load", () => setTimeout(() => { if (document.fonts) for (const f of ["PlatinoNum", "PlatinoTexto"]) document.fonts.load(`16px "${f}"`).catch(() => {}); }, 2500));
