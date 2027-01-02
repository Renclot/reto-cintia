// Reto Cintia · combate rápido sin ROM (15/12). Motor: @pkmn/sim (Pokémon Showdown, licencia MIT), reglas de 4.ª generación.
// El equipo sale de la partida del día que ya publica la web (hoy_tope.sav / hoy_normal.sav) o de datos.js (Aleatorio):
// mismos ataques, naturaleza, IV y habilidad que en el juego. Cintia sale de la ROM con web_rapido.py (rapido_nombres.js).
// Este archivo: datos, Cintia y textos. La pantalla está en rapido_ui.js. Usa las funciones de app.js.
"use strict";

// false = solo se ve con ?rapido en la dirección y no apunta nada en el ranking. true = abierto a todos.
const RAPIDO_ABIERTO = true;
// 19/12: el motor va en la propia web y sin los datos que el combate no usa (434 KB en vez de 1 MB; motor.mjs). Si fallara, el de siempre.
const MOTOR = "./motor.mjs?v=1232i", MOTOR_RESERVA = "https://esm.sh/@pkmn/sim@0.11.3?bundle";
// 27/12: lo pesado sale de Cloudflare para no pasar el límite de tráfico de GitHub. Se le pregunta una vez, con 2,5 s de margen: hay compañías
// que lo bloquean los días de fútbol. Si no contesta, o si luego falla algo, se sigue con GitHub y no se le vuelve a preguntar en esa visita
const COSAS = typeof CONFIG === "undefined" ? "" : /^(localhost|127\.)/.test(location.hostname) ? (location.search.match(/[?&]cosas=(\d+)/) ? `http://127.0.0.1:${location.search.match(/[?&]cosas=(\d+)/)[1]}/` : "") : CONFIG.cosas || "";
let cosasDonde = null, MOTOR_USADO = MOTOR;
function dondeCosas() {
  return cosasDonde || (cosasDonde = !COSAS ? Promise.resolve("") : new Promise((ok) => {
    const c = new AbortController(), t = setTimeout(() => { c.abort(); ok(""); }, 2500);
    fetch(COSAS + "ok.txt", { cache: "no-store", signal: c.signal }).then((r) => r.ok ? r.text() : "").then((x) => ok(x.trim() === "ok" ? COSAS : ""), () => ok("")).finally(() => clearTimeout(t));
  }));
}
const sinCosas = () => { cosasDonde = Promise.resolve(""); };
// Un archivo pesado: de Cloudflare y, si falla o tarda más de 12 s en empezar, de aquí
async function traePesado(ruta) {
  const de = await dondeCosas();
  if (de) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
    try { const r = await fetch(de + ruta, { signal: c.signal }); if (r.ok) return r; if (r.status !== 404) sinCosas(); } catch (e) { sinCosas(); } finally { clearTimeout(t); }      // 404: falta ese archivo; ese, de aquí, y los demás siguen igual
  }
  return fetch(ruta);
}
let SIM = null;
let motorEnCamino = null;                            // se puede pedir por adelantado; si falla, la próxima vez se vuelve a intentar
function cargarMotor() {
  return motorEnCamino || (motorEnCamino = dondeCosas().then((de) => (de ? import(de + MOTOR.slice(2)).then((m) => { MOTOR_USADO = de + MOTOR.slice(2); return m; }).catch(() => { sinCosas(); return import(MOTOR); }) : import(MOTOR))).catch(() => import(MOTOR_RESERVA)).then((m) => (SIM = SIM || m), (e) => { motorEnCamino = null; throw e; }));
}

// ---------- leer un Pokémon de la partida (236 bytes cifrados de la 4.ª gen.) ----------
const ORDEN = ["0123", "0132", "0213", "0312", "0231", "0321", "1023", "1032", "2013", "3012", "2031", "3021",
  "1203", "1302", "2103", "3102", "2301", "3201", "1230", "1320", "2130", "3120", "2310", "3210"];
function leerPK4(d, o) {
  const pid = u32(d, o), suma = d[o + 6] | (d[o + 7] << 8), e = new Uint8Array(d.slice(o, o + 236));
  const quita = (ini, fin, sem) => {
    for (let i = ini; i < fin; i += 2) {
      sem = (Math.imul(sem, 0x41C64E6D) + 0x6073) >>> 0;
      e[i] ^= (sem >>> 16) & 0xFF; e[i + 1] ^= sem >>> 24;
    }
  };
  quita(8, 136, suma); quita(136, 236, pid);
  const p = new Uint8Array(e), ord = ORDEN[((pid >>> 13) & 31) % 24];
  for (let b = 0; b < 4; b++) p.set(e.subarray(8 + 32 * +ord[b], 40 + 32 * +ord[b]), 8 + 32 * b);
  const w = (x) => p[x] | (p[x + 1] << 8);
  let c = 0; for (let i = 8; i < 136; i += 2) c = (c + w(i)) & 0xFFFF;
  if (c !== suma) throw new Error("no se ha podido leer el equipo");
  const iv = u32(p, 0x38), v = (n) => (iv >>> (5 * n)) & 31;
  return { especie: w(8), objeto: w(10), pid, nat: pid % 25, hab: p[0x15], sexo: p[0x40] & 4 ? 2 : p[0x40] & 2 ? 1 : 0, nivel: p[0x8C],
    iv: [v(0), v(1), v(2), v(4), v(5), v(3)], ataques: [0x28, 0x2A, 0x2C, 0x2E].map(w).filter((x) => x) };
}
// 31/12: una página guardada de antes de haber tres rivales, con este archivo nuevo, no puede empezar combates: pide la de ahora y se recarga sola. 01/01: al abrirse, y como mucho una vez por minuto; antes, una por pestaña, y el móvil la recordaba al recuperarla
if (typeof document !== "undefined" && typeof baseDe === "undefined") { try { if (Date.now() - (+sessionStorage.getItem("recargada-rivales") || 0) > 60000) { sessionStorage.setItem("recargada-rivales", Date.now()); fetch(location.pathname + location.search, { cache: "reload" }).then(() => location.reload(), () => {}); } } catch (e) { /* sin memoria: se queda como estaba */ } }
const leerEquipo = (sav) => Array.from({ length: sav[OFF_N] }, (_, k) => leerPK4(sav, OFF_EQ + k * TAM));

// ---------- pasar esos datos al motor ----------
const NATURALEZAS = ["Hardy", "Lonely", "Brave", "Adamant", "Naughty", "Bold", "Docile", "Relaxed", "Impish", "Lax", "Timid", "Hasty", "Serious",
  "Jolly", "Naive", "Modest", "Mild", "Quiet", "Bashful", "Rash", "Calm", "Gentle", "Sassy", "Careful", "Quirky"];
const OBJETO = { 234: "leftovers", 281: "blacksludge", 270: "lifeorb", 158: "sitrusberry", 157: "lumberry", 275: "focussash", 268: "expertbelt", 285: "damprock", 284: "heatrock",
  283: "smoothrock", 282: "icyrock", 272: "toxicorb", 273: "flameorb", 236: "lightball", 258: "thickclub", 259: "stick", 257: "metalpowder",
  217: "quickclaw", 232: "scopelens", 266: "muscleband", 267: "wiseglasses", 265: "widelens", 253: "shellbell", 155: "oranberry", 156: "persimberry", 222: "silverpowder", 233: "metalcoat", 237: "softsand", 238: "hardstone", 239: "miracleseed", 240: "blackglasses", 241: "blackbelt", 242: "magnet", 243: "mysticwater", 244: "sharpbeak", 245: "poisonbarb", 246: "nevermeltice", 247: "spelltag", 248: "twistedspoon", 249: "charcoal", 250: "dragonfang", 251: "silkscarf", 150: "chestoberry", 214: "whiteherb", 269: "lightclay", 296: "bigroot" };
const OBJETO_7 = [150, 214, 269, 296];      // 31/12: faltaban y esos Pokémon salían sin objeto. Solo desde las reglas 7: lo guardado antes se rehace igual
let MAPA = null;
function mapas(dex) {
  if (MAPA) return MAPA;
  const por = (t, vale = () => true) => new Map(t.all().filter((x) => x.num > 0 && vale(x)).map((x) => [x.num, x]).reverse());
  return (MAPA = { ataque: por(dex.moves, (x) => x.id !== "hiddenpower" + x.type.toLowerCase()), habilidad: por(dex.abilities),
    especie: por(dex.species, (x) => x.baseSpecies === x.name) });
}
function aSet(p, dex, reglas = 7) {
  if (p.set) return p.set;                           // Aleatorio y Llorón desde el 18/12: el set de Showdown, ya hecho
  const m = mapas(dex), [hp, atk, def, spa, spd, spe] = p.iv;
  return { name: p.mote || NOMBRES_ES.pokemon[p.especie], species: m.especie.get(p.especie).name, level: p.nivel, gender: "MFN"[p.sexo],
    ability: m.habilidad.get(p.hab).name, nature: NATURALEZAS[p.nat], item: (reglas > 6 || !OBJETO_7.includes(p.objeto)) && OBJETO[p.objeto] || "",
    moves: p.ataques.map((a) => m.ataque.get(a).id), ivs: { hp, atk, def, spa, spd, spe }, evs: { hp: p.ev || 0, atk: p.ev || 0, def: p.ev || 0, spa: p.ev || 0, spd: p.ev || 0, spe: p.ev || 0 }, happiness: 255 };
}
function conRestaurar(b) {
  const orig = b.runEvent;                           // Cintia gasta el turno en un Restaurar Todo: entra como un «evento» antes de los ataques
  b.runEvent = function (id, objetivo, ...r) {
    if (id !== "RestaurarTodo") return orig.call(this, id, objetivo, ...r);
    if (b.quedanCuras === undefined) b.add("restaurar", objetivo); else b.add("restaurar", objetivo, String(b.quedanCuras));      // reglas 4: se dice cuántas le quedan
    objetivo.cureStatus(true); objetivo.removeVolatile("confusion");
    objetivo.sethp(objetivo.maxhp); b.add("-heal", objetivo, objetivo.getHealth, "[silent]");
    return true;
  };
}
// El motor aplica las habilidades que cambian el daño (Espesura, Potencia, Sebo…) sin decir nada. Aquí se apunta una línea
// «habilidad|quién|cuál|más o menos» una vez por ataque, para que la pantalla lo enseñe. No cambia ningún cálculo.
const EV_DANO = ["BasePower", "ModifyAtk", "ModifySpA", "ModifyDef", "ModifySpD", "ModifyDamage"];
function conHabilidades(b) {
  const orig = b.chainModify;
  let ataque = null, dichas = null;
  b.chainModify = function (n, d) {
    const e = this.effect, quien = this.effectState && this.effectState.target, f = Array.isArray(n) ? n[0] / n[1] : n / (d || 1), mov = this.activeMove;
    if (e && e.effectType === "Ability" && quien && quien.side && mov && this.activePokemon && !this.mirando && f !== 1 && EV_DANO.includes(this.event.id)) {
      if (ataque !== mov) { ataque = mov; dichas = new Set(); }
      const k = quien.side.id + e.id;
      if (!dichas.has(k)) {
        dichas.add(k);
        const sube = f > 1 !== /ModifyDef|ModifySpD/.test(this.event.id);
        this.add("habilidad", quien, "ability: " + e.name, sube ? "más daño" : "menos daño");
      }
    }
    return orig.call(this, n, d);
  };
}
// Estadística de verdad en este momento: con subidas, bajadas, estado, clima, objeto y habilidad
function statAhora(b, p, k) {
  if (b.remoto) return k === "hp" ? p.maxhp : p.stats[k];      // combate contra un amigo: las calcula el servidor (vs_vista.js)
  if (k === "hp") return p.maxhp;
  if (!p.isActive || p.fainted) return p.storedStats[k];
  const { eventDepth, event, effect, effectState } = b;      // solo se mira: pase lo que pase, el motor se queda como estaba
  b.mirando = true;
  try { return Math.floor(p.getStat(k)) || p.storedStats[k]; } catch (e) { b.falloStat = `${p.ability} ${k} ${e.message}`; return p.calculateStat(k, p.boosts[k]); } finally { Object.assign(b, { mirando: false, eventDepth, event, effect, effectState }); }
}
// Cada modo: qué Cintia sale («tope» = Nv 80-84 con objetos; «normal» = la del juego, Nv 58-62), cuántos Restaurar Todo lleva,
// cuánto se equivoca al elegir ataque (ruido), si cambia cuando no te hace nada (lista) y a qué nivel va tu equipo.
const DIFICULTAD = {
  tope: { cintia: "tope", restaurar: 4, ruido: 0.04, lista: true, hondo: 2, nivel: 80 },
  aleatorio: { cintia: "tope", restaurar: 4, ruido: 0.18, lista: true, hondo: 1, nivel: 80 },
  normal: { cintia: "normal", restaurar: 2, ruido: 0.1, hondo: 1, nivel: 67 },
  lloron: { cintia: "normal", restaurar: 0, ruido: 0.6, nivel: 72 },
  // 27/12: contra el segundo rival (contrincantes.js). En Renclot y Aleatorio, sus niveles van de 80 a 84, como los de Cintia (rival2_equipo.js). El nivel de Normal sale de simulaciones (reto_rojo/prueba_rojo.mjs)
  tope2: { cintia: "tope", restaurar: 3, ruido: 0.04, lista: true, hondo: 2, nivel: 80 },
  aleatorio2: { cintia: "tope", restaurar: 3, ruido: 0.06, lista: true, hondo: 2, nivel: 80 },
  normal2: { cintia: "normal", restaurar: 4, ruido: 0.1, hondo: 1, nivel: 88 },
  tope3: { cintia: "tope", restaurar: 3, ruido: 0.04, lista: true, hondo: 2, nivel: 80 },
  aleatorio3: { cintia: "tope", restaurar: 3, ruido: 0.08, lista: true, hondo: 2, nivel: 80 },
  normal3: { cintia: "normal", restaurar: 4, ruido: 0.1, hondo: 1, nivel: 77 },      // reto_rojo/simula.mjs normal3
};
// 4 = desde el 23/12 en modo Renclot: 3 Restaurar Todo, uno por Pokémon. Entra con el equipo del día, no antes.
// 5 = desde el 25/12 en modo Renclot: lo mismo y Cintia juega mejor (calcula bien tus objetos y habilidades, se cura a tiempo y saca al que mejor deja el resto del combate)
const suEquipo = (modoC) => suRival(modoC).equipo()[DIFICULTAD[modoC].cintia].map((p) => ({ ...p }));
// 6 = 29/12, en todos menos Llorón: mira varios turnos por delante (decideMesa). «hondo» = cuántos; «ruido» = cuánto se equivoca. Renclot además lo ensaya con el motor (piensa_cintia.js)
// 7 = 01/01: los objetos que faltaban (OBJETO_7). Lo demás, igual que la 6
// 8 = 01/01, solo Renclot: Milotic ya no regala turnos con Manto Espejo a quien se está preparando (sinCebo)
const reglasDe = (modoC) => (baseDe(modoC) === "lloron" ? 3 : baseDe(modoC) === "tope" ? 8 : 7);
function crearCombate(equipo, modoC, semilla, reglas = reglasDe(modoC)) {
  const b = new SIM.Battle({ formatid: "gen4customgame", seed: semilla });
  b.setPlayer("p1", { name: "Tú", team: equipo.map((p) => aSet(p, b.dex, reglas)) });
  const { n: suNom, climaDuro, estrella } = suRival(modoC), clima = suRival(modoC).clima || (baseDe(modoC) !== "normal" && climaDuro) || "";      // climaDuro: solo en Renclot y Aleatorio
  if (estrella && baseDe(modoC) !== "normal") b.estrella = estrella;
  if (clima) { b.field.weather = clima; b.field.weatherState = b.initEffectState({ id: clima }); b.nieve = clima === "hail"; }      // el de la cima: ya está al empezar y no se acaba. Otro clima lo quita, como en el juego
  b.setPlayer("p2", { name: suNom, team: suEquipo(modoC).map((p) => aSet(p, b.dex, reglas)) });
  if (b.requestState === "teampreview") b.makeChoices("default", "default");
  for (const p of b.getAllPokemon()) for (const s of new Set([...p.baseMoveSlots, ...p.moveSlots])) s.pp = s.maxpp = b.dex.moves.get(s.id).pp;   // sin Más PP, como en la partida
  if (clima && b.field.weather === clima) b.add("-weather", b.dex.conditions.get(clima).name, "[upkeep]");      // 28/12: «[upkeep]»: allí graniza siempre, no «ha empezado a granizar»
  conRestaurar(b); conHabilidades(b);
  const { restaurar, ruido } = DIFICULTAD[modoC];
  return { b, modo: modoC, reglas, restaurar: reglas > 5 && /^(normal|ruta)/.test(modoC) ? Math.min(3, restaurar) : reglas > 3 ? 3 : restaurar, curados: [], ruido, pos: 0, semilla: b.prngSeed, hechos: [] };   // semilla + jugadas = combate entero
}

// ---------- guardar y rehacer un combate ----------
// No se guarda el motor: se apunta el sorteo inicial y cada jugada, y se vuelve a jugar de golpe (milésimas).
// La huella comprueba que ha quedado exactamente igual; si no (p. ej. he cambiado el motor entre medias), no se usa.
const huella = (R) => R.b.getAllPokemon().map((p) => [p.name, p.hp, p.status, ...p.moveSlots.map((m) => m.pp)].join()).join("|") + "|" + R.b.turn + "|" + R.b.prng.getSeed() + "|" + R.restaurar;
function rehacerCombate(g) {
  const R = crearCombate(g.eq, g.modo, g.semilla, g.reglas || 1);
  if (R.reglas < 3) R.restaurar = 4;      // los de antes de repartir la dificultad por modos (15/12)
  for (const [quien, que] of g.hechos) {
    if (!(que === "restaurar" ? restaurarTodo(R) : R.b.choose(quien, que))) throw new Error("el combate guardado no cuadra");
    R.hechos.push([quien, que]);
  }
  if (huella(R) !== g.huella) throw new Error("el combate guardado ha quedado distinto");
  return R;
}

// ---------- cómo piensa Cintia ----------
const INMUNE = { levitate: "Ground", waterabsorb: "Water", dryskin: "Water", voltabsorb: "Electric", motordrive: "Electric", flashfire: "Fire" };
// Daño medio que haría un ataque (cuenta de la 4.ª gen., sin críticos)
function dano(b, at, df, mv) {
  if (mv.category === "Status" || !mv.basePower) return 0;
  const hab = at.hasAbility("moldbreaker") ? "" : df.ability;
  if (!b.dex.getImmunity(mv.type, df.getTypes()) || INMUNE[hab] === mv.type) return 0;
  const ef = df.getTypes().reduce((s, t) => s + b.dex.getEffectiveness(mv.type, t), 0);
  if (hab === "wonderguard" && ef <= 0) return 0;
  const fis = mv.category === "Physical", A = fis ? "atk" : "spa", D = fis ? "def" : "spd";
  let d = Math.floor(Math.floor(Math.floor(2 * at.level / 5 + 2) * mv.basePower * at.calculateStat(A, at.boosts[A]) / df.calculateStat(D, df.boosts[D])) / 50);
  if (fis && at.status === "brn" && at.ability !== "guts") d /= 2;
  if (df.side.sideConditions[fis ? "reflect" : "lightscreen"]) d /= 2;
  if (hab === "thickfat" && (mv.type === "Fire" || mv.type === "Ice")) d /= 2;
  const clima = b.field.effectiveWeather();
  if (clima === "raindance") d *= mv.type === "Water" ? 1.5 : mv.type === "Fire" ? 0.5 : 1;
  if (clima === "sunnyday") d *= mv.type === "Fire" ? 1.5 : mv.type === "Water" ? 0.5 : 1;
  if (at.hasItem("lifeorb")) d *= 1.3;
  if (at.hasItem("expertbelt") && ef > 0) d *= 1.2;
  if (b.nieve && at.item === "lightball" && at.species.name === "Pikachu") d *= 2;      // 28/12: contra el segundo rival, para que sepa lo que pega el suyo. A Cintia no se le toca
  if (at.hasType(mv.type)) d *= at.ability === "adaptability" ? 2 : 1.5;
  const golpes = Array.isArray(mv.multihit) ? 3 : mv.multihit || 1;
  return (d + 2) * Math.pow(2, ef) * 0.925 * golpes;
}
// Lo que acierta un ataque. En la cima nevada, Ventisca no falla (solo se mira contra el segundo rival: Cintia piensa como siempre)
const acierto = (b, mv) => (mv.accuracy === true || (b.nieve && mv.id === "blizzard" && b.field.effectiveWeather() === "hail") ? 1 : mv.accuracy / 100);
const mejorDano = (b, at, df, fino) => Math.max(0, ...at.moveSlots.filter((s) => s.pp > 0).map((s) => (fino ? danoFino : dano)(b, at, df, b.dex.moves.get(s.id)) * 1));
// ---------- reglas 5: cuentas más finas ----------
const DE_TIPO = { silverpowder: "Bug", metalcoat: "Steel", softsand: "Ground", hardstone: "Rock", miracleseed: "Grass", blackglasses: "Dark", blackbelt: "Fighting", magnet: "Electric", mysticwater: "Water", sharpbeak: "Flying",
  poisonbarb: "Poison", nevermeltice: "Ice", spelltag: "Ghost", twistedspoon: "Psychic", charcoal: "Fire", dragonfang: "Dragon", silkscarf: "Normal", seaincense: "Water", waveincense: "Water", oddincense: "Psychic", rockincense: "Rock", roseincense: "Grass" };
const EN_APUROS = { overgrow: "Grass", blaze: "Fire", torrent: "Water", swarm: "Bug" };
// Como dano(), con lo que allí falta: potencia que cambia, daño fijo, objetos y habilidades que pegan más
function danoFino(b, at, df, mv) {
  const id = mv.id, con = (n, type) => ({ ...mv, id, type: type || mv.type, category: mv.category, multihit: mv.multihit, basePower: n });
  if (id === "seismictoss" || id === "nightshade") return b.dex.getImmunity(mv.type, df.getTypes()) ? at.level : 0;
  if (id === "superfang") return b.dex.getImmunity(mv.type, df.getTypes()) ? df.hp / 2 : 0;
  if (id === "dreameater" && df.status !== "slp") return 0;
  if (id === "return" || id === "frustration") mv = con(102);
  else if (id === "lowkick" || id === "grassknot") { const w = df.getWeight() / 10; mv = con(w >= 200 ? 120 : w >= 100 ? 100 : w >= 50 ? 80 : w >= 25 ? 60 : w >= 10 ? 40 : 20); }
  else if (id === "brine" && b.nieve && df.hp * 2 <= df.maxhp) mv = con(130);
  else if (id === "gyroball") mv = con(Math.max(1, Math.min(150, Math.floor(25 * df.getStat("spe") / Math.max(1, at.getStat("spe"))))));
  else if (id === "flail" || id === "reversal") { const r = Math.floor(at.hp * 48 / at.maxhp); mv = con(r < 2 ? 200 : r < 5 ? 150 : r < 10 ? 100 : r < 17 ? 80 : r < 33 ? 40 : 20); }
  else if (id === "hiddenpower" && at.hpType) mv = con(at.hpPower || 70, at.hpType);
  let d = dano(b, at, df, mv); if (!d) return 0;
  const fis = mv.category === "Physical", it = at.item, h = at.ability;
  if (fis && (h === "hugepower" || h === "purepower")) d *= 2;
  if (fis && (h === "hustle" || (h === "guts" && at.status))) d *= 1.5;
  if (h === "technician" && mv.basePower <= 60) d *= 1.5;
  if (EN_APUROS[h] === mv.type && at.hp <= at.maxhp / 3) d *= 1.5;
  if ((it === "choiceband" && fis) || (it === "choicespecs" && !fis)) d *= 1.5;
  if ((it === "muscleband" && fis) || (it === "wiseglasses" && !fis)) d *= 1.1;
  if (DE_TIPO[it] === mv.type) d *= 1.2;
  if (mv.selfdestruct) d *= 2;
  return d * (id === "suckerpunch" || id === "focuspunch" ? 0.6 : 1);
}
// Lo que quita de media el mejor ataque por turno, contando fallos, recargas y cargas
function mejorGolpe(b, at, df) {
  let m = 0;
  for (const s of at.moveSlots) if (s.pp > 0) { const mv = b.dex.moves.get(s.id); if (!mv.selfdestruct) m = Math.max(m, Math.min(df.maxhp, danoFino(b, at, df, mv)) * acierto(b, mv) * (mv.flags.recharge || mv.flags.charge ? 0.5 : 1)); }
  return m;
}
const veloz = (p) => p.getStat("spe") * (p.status === "par" ? 0.25 : 1);
// 28/12, solo en la cima nevada: lo que el granizo le quita cada turno a cada uno (menos lo que devuelven Restos o Lodo Negro)
const loDelGranizo = (b, p) => (!b.nieve ? 0 : (b.field.effectiveWeather() === "hail" && !p.hasType("Ice") && !p.hasAbility(["snowcloak", "icebody", "magicguard"]) ? p.maxhp / 16 : 0) - (p.item === "leftovers" || (p.item === "blacksludge" && p.hasType("Poison")) ? p.maxhp / 16 : 0));
// 28/12: en Renclot y Aleatorio, Rojo se guarda a su Pikachu para el final (y Máximo, a Metagross). Solo sale cuando no queda nadie más
const seGuarda = (b, p) => !!b.estrella && p.side.id === "p2" && p.species.name === b.estrella && p.side.pokemon.some((q) => q !== p && !q.fainted);
// Tumban a uno de Cintia: saca al que, si todos se quedan pegándose hasta el final, deja mejor el combate
function relevoDeCintia(R) {
  const b = R.b, A = b.sides[1].pokemon, B = b.sides[0].pokemon, ib0 = B.findIndex((p) => p.isActive);
  const am = A.map((p) => p.maxhp), bm = B.map((p) => p.maxhp), va = A.map(veloz), vb = B.map(veloz), golpe = (X, Y) => X.map((p) => Y.map((q) => (p.hp && q.hp ? mejorGolpe(b, p, q) : 0))), ab = golpe(A, B), ba = golpe(B, A);
  const ultimo = b.estrella ? A.findIndex((p) => p.species.name === b.estrella) : -1, nA = A.map((p) => loDelGranizo(b, p)), nB = B.map((p) => loDelGranizo(b, p));
  const saca = (x, y, xy, yx, vx, vy, j) => { let m = -1, n = -1e9; for (let i = 0; i < x.length; i++) if (x[i] > 0 && !(xy === ab && i === ultimo && x.some((v, k) => k !== i && v > 0))) { const k = Math.min(9, x[i] / (yx[j][i] || 0.01)) - Math.min(9, y[j] / (xy[i][j] || 0.01)) + (vx[i] > vy[j] ? 0.5 : -0.5); if (k > n) { n = k; m = i; } } return m; };
  const acaba = (ia) => {
    const a = A.map((p) => p.hp), z = B.map((p) => p.hp), curado = A.map((p) => R.curados.includes(p)); let ib = ib0, curas = R.restaurar;
    for (let t = 0; t < 40; t++) {
      if (!(a[ia] > 0)) { ia = saca(a, z, ab, ba, va, vb, ib); if (ia < 0) break; }
      if (!(z[ib] > 0)) { ib = saca(z, a, ba, ab, vb, va, ia); if (ib < 0) break; }
      const doy = Math.max(ab[ia][ib] + nB[ib], 0.5), dan = Math.max(ba[ib][ia] + nA[ia], 0.5);
      if (curas > 0 && !curado[ia] && a[ia] <= dan * 1.05 && dan * 1.6 < am[ia] && doy < z[ib]) { curas--; curado[ia] = true; a[ia] = am[ia] - dan; continue; }
      if (va[ia] > vb[ib]) { z[ib] -= doy; if (z[ib] > 0) a[ia] -= dan; } else { a[ia] -= dan; if (a[ia] > 0) z[ib] -= doy; }
    }
    return a.reduce((v, x, i) => v + (x > 0 ? 0.45 + 0.55 * x / am[i] : 0), 0) - z.reduce((v, x, i) => v + (x > 0 ? 0.45 + 0.55 * x / bm[i] : 0), 0);
  };
  let mejor = 0, nota = -1e9;
  A.forEach((p, i) => { if (p.fainted || p.isActive || seGuarda(b, p)) return; const n = acaba(i) + (Math.random() - 0.5) * 6 * R.ruido; if (n > nota) { nota = n; mejor = i + 1; } });
  return "switch " + mejor;
}
// Quién gana el uno contra uno si se quedan los dos pegándose: más de 0 = gana Cintia. «entra» = antes se come un golpe al salir.
function duelo(b, p, yo, entra, fino) {
  const doy = mejorDano(b, p, yo, fino) + loDelGranizo(b, yo), dan = mejorDano(b, yo, p, fino) + loDelGranizo(b, p), ps = p.hp - (entra ? dan : 0);
  if (ps <= 0) return -2;
  const mios = doy > 0 ? Math.ceil(yo.hp / doy) : 9, suyos = dan > 0 ? Math.ceil(ps / dan) : 9;
  const antes = p.getStat("spe") * (p.status === "par" ? 0.25 : 1) > yo.getStat("spe") * (yo.status === "par" ? 0.25 : 1) ? 0.5 : -0.5;
  return Math.max(-1, Math.min(1, (suyos - mios + antes) / 3)) + 0.25 * Math.min(1, doy / yo.hp);
}
function cambioDeCintia(b, entra, fino) {                  // quien mejor lo tenga contra el tuyo
  const yo = b.sides[0].active[0], ella = b.sides[1];
  let mejor = 0, nota = -9;
  ella.pokemon.forEach((p, i) => {
    if (p.fainted || p.isActive || seGuarda(b, p)) return;
    const n = duelo(b, p, yo, entra, fino) + Math.random() * 0.05;
    if (n > nota || !mejor) { nota = n; mejor = i + 1; }
  });
  return entra ? { que: "switch " + mejor, nota } : "switch " + mejor;
}
// 02/01 (Pau): un entrenador no puede usar un objeto cuando su Pokémon tiene el turno comprometido (descansa de un Hidrocañón, va por la mitad de un Enfado o de un ataque
// de dos turnos) ni con Embargo. Se mira al decidir y al jugar; las repeticiones viejas no pasan por aquí, así que se siguen viendo igual
const puedeCurar = (p) => !!p && !p.fainted && !p.getLockedMove() && !p.volatiles.embargo;
function decideCintia(R) {
  if (R.reglas > 5 && !R.ensayo) { let q = null; try { q = decideMesa(R); } catch (e) { R.b.falloMesa = String(e && e.stack); } if (q) return q; }
  const b = R.b, ella = b.sides[1], p = ella.active[0], yo = b.sides[0].active[0], pet = ella.activeRequest, D = DIFICULTAD[R.modo], fino = R.reglas > 4;
  if (ella.requestState === "switch") return fino && yo && yo.hp > 0 ? relevoDeCintia(R) : cambioDeCintia(b, false, fino);
  const ops = pet.active[0].moves.map((m, i) => ({ ...m, n: i + 1 })).filter((m) => !m.disabled);
  if (ops.length < 2) return "move " + (ops[0] ? ops[0].n : 1);      // forzada (recarga, Forcejeo)
  const ruido = R.ruido, lenta = p.getStat("spe") < yo.getStat("spe"), dan = mejorDano(b, yo, p, fino), duerme = yo.status === "slp" || yo.status === "frz";
  let mejor = ops[0], nota = -1, maximo = 0;
  for (const m of ops) maximo = Math.max(maximo, m.d = (fino ? danoFino : dano)(b, p, yo, b.dex.moves.get(m.id)));
  const remata = maximo * 0.92 >= yo.hp && (!lenta || ops.some((m) => m.d * 0.92 >= yo.hp && b.dex.moves.get(m.id).priority > 0));
  // Restaurar Todo: con menos de 1/4 de PS, y los guarda para el final como el juego. Si tira a matar (lista), no lo gasta cuando
  // ya te va a tumbar antes, ni cuando de un golpe la tumbarías igual con la vida llena.
  const usados = R.reglas > 3 ? R.curados.length : D.restaurar - R.restaurar, cura = R.restaurar > 0 && !(R.reglas > 3 && R.curados.includes(p)) && puedeCurar(p);
  // Reglas 5: se cura cuando el siguiente golpe la tumba, si llena aguanta y no te va a rematar antes
  if (fino && cura && !remata && !duerme && p.hp < p.maxhp * 0.55 && dan * 1.08 >= p.hp && dan * 1.35 < p.maxhp && maximo * 3 >= yo.hp) return "restaurar";
  if (cura && p.hp < p.maxhp / 4 && (usados <= 0 || ella.pokemonLeft <= R.restaurar + 1) && !(D.lista && (remata || dan * 0.95 >= p.maxhp))) return "restaurar";
  const subido = ["atk", "spa", "spe", "def", "spd"].reduce((t, k) => t + Math.max(0, yo.boosts[k]), 0), dormida = p.status === "slp" || p.status === "frz";
  if (D.lista && cura && dormida && maximo > yo.hp * 0.3 && p.hp < p.maxhp * 0.8 && p.statusState.time !== 1 && dan < p.maxhp) return "restaurar";
  for (const m of ops) {
    const mv = b.dex.moves.get(m.id), prec = acierto(b, mv);
    let n = Math.min(1, m.d / yo.hp) * prec;
    if (m.d * 0.92 >= yo.hp) n = prec + (mv.priority > 0 && lenta ? 0.6 : 0.2) - (mv.flags.recharge ? 0.5 : 0);   // lo tumba
    else if (mv.flags.recharge) n *= 0.5;
    if (D.lista && mv.priority > 0 && lenta && dan >= p.hp && m.d * 0.92 < yo.hp && m.d > 0) n += 0.25;              // último golpe antes de caer
    if (m.id === "toxic") n = !yo.status && !yo.hasType(["Poison", "Steel"]) && !yo.hasAbility(["immunity", "magicguard", "poisonheal"]) && !yo.volatiles.substitute && yo.hp > yo.maxhp * 0.6 && maximo < yo.hp * 0.5 ? (D.lista && yo.moveSlots.some((x) => b.dex.moves.get(x.id).flags.heal && x.pp > 0) ? 0.7 : 0.45) : 0;
    if (m.id === "sleeppowder") n = !yo.status && !yo.hasAbility(["insomnia", "vitalspirit"]) && !yo.volatiles.substitute && !remata && yo.hp > yo.maxhp * 0.35 ? 0.6 : 0;
    if (m.id === "confuseray") n = !yo.volatiles.confusion && !yo.hasAbility("owntempo") && !yo.volatiles.substitute && maximo < yo.hp * 0.4 ? 0.35 : 0;
    if (m.id === "mirrorcoat") n = yo.lastMove && yo.lastMove.category === "Special" && p.hp > p.maxhp * 0.5 && maximo < yo.hp * 0.5 ? 0.4 : 0;
    if (D.lista && mv.secondary && mv.secondary.chance && m.d > 0 && n < 1) n += mv.secondary.chance / 100 * (mv.secondary.volatileStatus === "flinch" && !lenta ? 0.25 : 0.1);
    if (D.lista && yo.hasItem("focussash") && yo.hp === yo.maxhp && mv.priority > 0 && m.d * 0.92 >= yo.hp) n -= 0.3;
    n *= 1 + (Math.random() - 0.5) * 2 * ruido;
    if (n > nota) { nota = n; mejor = m; }
  }
  if (D.lista && !pet.active[0].trapped && ella.pokemonLeft > 1) {
    if (maximo === 0) { const c = cambioDeCintia(b, false, fino); if (c !== "switch 0") return c; }      // no le hace nada
    // Sale de un duelo perdido si alguien de atrás aguanta el golpe y lo gana, sin marear: no dos turnos seguidos
    if (p.activeTurns > 1 && !remata && !duerme && p.hp > p.maxhp * 0.2) {
      const aqui = duelo(b, p, yo, false, fino) - (dormida ? 0.8 : 0) - (subido > 1 ? 0.2 : 0), otro = cambioDeCintia(b, true, fino);
      if (aqui < -0.2 && otro.nota > 0.1 && otro.nota - aqui > 0.6) return otro.que;
    }
  }
  return "move " + mejor.n;
}

// ---------- reglas 6 (29/12): mira varios turnos por delante ----------
// En vez de copiar el motor, monta una «mesa»: los PS de los doce, lo que pega cada ataque de cada uno a cada otro y quién va antes. Ahí prueba sus jugadas
// contra lo que tú harías (pegar con lo mejor o sacar a quien mejor lo tenga) y se queda con la que mejor deja el combate. Sabe curarse, dormir, paralizar, quemar, subirse…
// DIFICULTAD: hondo = turnos que mira; ruido = cuánto se equivoca. No ve la suerte ni lo que vas a elegir.
const IA6 = { cam: 0.1, aqui: 0.75, tuya: 0.3, peor: 0.15, veo: 1.5 };
const ESTADOS_IA = { slp: 1, par: 1, brn: 1, tox: 1, psn: 1 };
const RECUPERA = new Set(["recover", "softboiled", "roost", "slackoff", "milkdrink", "moonlight", "synthesis", "morningsun", "healorder"]), PIEDRAS = { stealthrock: 0.5, spikes: 0.35, toxicspikes: 0.3 };
function restoTurno(b, p) {      // lo que pierde al acabar cada turno por clima, estado y drenadoras, menos Restos
  const c = b.field.effectiveWeather(), m = p.maxhp; let n = 0; if (p.hasAbility("magicguard")) return p.hasItem("leftovers") ? -m / 16 : 0;
  if (c === "hail" && !p.hasType("Ice") && !p.hasAbility(["snowcloak", "icebody"])) n += m / 16; if (c === "sandstorm" && !p.hasType(["Rock", "Ground", "Steel"]) && !p.hasAbility("sandveil")) n += m / 16;
  if (p.status === "brn" || p.status === "psn") n += m / 8; if (p.status === "tox") n += m / 16 * Math.min(8, (p.statusState.stage || 1) + 1); if (p.volatiles.leechseed) n += m / 8;
  if (p.item === "leftovers" || (p.item === "blacksludge" && p.hasType("Poison"))) n -= m / 16; return n;
}
function cabeEstado(b, p, est, mv) {      // ¿le entra ese problema de estado?
  if (p.status || p.volatiles.substitute || p.side.sideConditions.safeguard) return false; const t = (x) => p.hasType(x), h = (x) => p.hasAbility(x);
  if (h(["shielddust"]) && mv.category !== "Status") return false; if (h("leafguard") && b.field.effectiveWeather() === "sunnyday") return false;
  if (est === "slp") return !h(["insomnia", "vitalspirit"]); if (est === "par") return !h("limber") && !(mv.id === "thunderwave" && !b.dex.getImmunity("Electric", p.getTypes())); if (est === "brn") return !t("Fire") && !h("waterveil"); return !t(["Poison", "Steel"]) && !h(["immunity", "poisonheal", "magicguard"]);
}
function montaMesa(R) {
  const b = R.b, L = [b.sides[1], b.sides[0]], M = { R, b, L, lee: R.reglas > 7, estrella: b.estrella ? L[0].pokemon.findIndex((p) => p.species.name === b.estrella) : -1 };
  M.max = L.map((s) => s.pokemon.map((p) => p.maxhp)); M.vel = L.map((s) => s.pokemon.map(veloz)); M.resto = L.map((s) => s.pokemon.map((p) => restoTurno(b, p)));
  // jug[lado][quién][contra quién] = sus jugadas: d = daño medio, pr = acierto, pri = prioridad
  M.jug = L.map((s, l) => s.pokemon.map((p) => L[1 - l].pokemon.map((q) => {
    if (p.fainted || q.fainted) return []; const o = [];
    p.moveSlots.forEach((x, n) => { if (x.pp < 1) return; const mv = b.dex.moves.get(x.id), pr = acierto(b, mv), j = { n: n + 1, id: x.id, d: Math.min(q.maxhp * 2, danoFino(b, p, q, mv)), pr, pri: mv.priority || 0, fis: mv.category === "Physical", tras: mv.flags.recharge ? 1 : 0, carga: mv.flags.charge && !(x.id === "solarbeam" && b.field.effectiveWeather() === "sunnyday") ? 1 : 0, boom: !!mv.selfdestruct, afloja: mv.self && mv.self.boosts ? [0, 0, 1, 1].map((_, z) => { const q = mv.self.boosts, n = [q.atk, q.spa, Math.min(q.def || 0, q.spd || 0), q.spe][z] || 0; return n < 0 ? 2 / (2 - n) : 1; }) : null, chupa: mv.drain ? mv.drain[0] / mv.drain[1] : 0, daña: mv.recoil ? mv.recoil[0] / mv.recoil[1] : 0 };
      if (x.id === "fakeout" && !(p.isActive && p.activeTurns < 1)) return; if ((x.id === "suckerpunch" || x.id === "focuspunch") && j.d) j.pr *= 0.8;
      if (mv.category === "Status") {
        const est = mv.status || (x.id === "yawn" ? "slp" : ""); if (est && ESTADOS_IA[est]) { if (!cabeEstado(b, q, est, mv)) return; j.est = est; }
        else if (mv.volatileStatus === "confusion") { if (q.volatiles.confusion || q.hasAbility("owntempo") || q.volatiles.substitute) return; j.lia = 1; }
        else if (x.id === "leechseed") { if (q.hasType("Grass") || q.volatiles.leechseed || q.volatiles.substitute || q.hasAbility("magicguard")) return; j.dren = 1; }
        else if (RECUPERA.has(x.id)) j.cura = 0.5; else if (x.id === "rest") { if (p.hasAbility(["insomnia", "vitalspirit"])) return; j.cura = 1; j.duerme = 2; }
        else if (mv.boosts && (mv.target === "self")) { const z = mv.boosts, B = p.boosts, k = (e) => (z[e] > 0 && B[e] < 4 ? z[e] : 0); j.fA = 1 + k("atk") / 2; j.fE = 1 + k("spa") / 2; j.def = 1 + (k("def") + k("spd")) / 4; j.rap = 1 + k("spe") / 2; if (j.fA + j.fE + j.def + j.rap <= 4) return; }
        else if (PIEDRAS[x.id]) { if (q.side.sideConditions[x.id] || q.side.pokemonLeft < 2) return; j.pone = PIEDRAS[x.id] * 0.16 * (q.side.pokemonLeft - 1); }
        else if (x.id === "reflect" || x.id === "lightscreen") { if (p.side.sideConditions[x.id]) return; j.muro = x.id === "reflect" ? 1 : 2; }
        else if (x.id === "destinybond") j.lazo = 1; else return;
      } else if (x.id === "mirrorcoat" || x.id === "counter") j.devuelve = x.id === "counter" ? 1 : 2; else if (!j.d) return;
      else if (mv.secondary && mv.secondary.status && mv.secondary.chance >= 30 && cabeEstado(b, q, mv.secondary.status, mv)) { j.est = mv.secondary.status; j.prob = mv.secondary.chance / 100; }
      o.push(j); }); return o; })));
  const medio = (j) => j.d * j.pr * (j.tras || j.carga ? 0.5 : 1) * (j.boom ? 0.4 : 1);
  M.golpe = M.jug.map((x, l) => x.map((y) => y.map((o, k) => Math.max(0, ...o.map((j) => Math.min(M.max[1 - l][k], medio(j)))))));
  return M;
}
// Una situación: PS, quién está, y lo que le pasa a cada uno (dor = turnos dormido, lio = confuso, fu = [físico, especial, aguante, velocidad] de quien está fuera, q = lo que pierde por turno)
function mesaDe(M) {
  const { R, L } = M, nada = () => [1, 1, 1, 1], dor = L.map((s) => s.pokemon.map((p) => (p.status === "slp" ? Math.max(1, Math.min(3, (p.statusState.time || 2) * 0.6 + 0.4)) : p.status === "frz" ? 3 : p.volatiles.mustrecharge ? 1 : 0)));
  return { h: L.map((s) => s.pokemon.map((p) => (p.fainted ? 0 : p.hp))), i: L.map((s) => s.pokemon.findIndex((p) => p.isActive)), dor, lio: L.map((s) => s.pokemon.map((p) => (p.volatiles.confusion ? 2 : 0))), fu: [nada(), nada()], par: L.map((s) => s.pokemon.map((p) => (p.status === "par" ? 1 : 0))), q: M.resto.map((x) => x.slice()), curas: R.restaurar, ya: L[0].pokemon.map((p) => R.reglas > 3 && R.curados.includes(p)), muro: [[0, 0], [0, 0]], extra: 0, tieso: L.map((s) => s.pokemon.findIndex((p) => p.isActive && p.volatiles.mustrecharge)) };
}
const copiaMesa = (s) => ({ h: [s.h[0].slice(), s.h[1].slice()], i: [s.i[0], s.i[1]], dor: [s.dor[0].slice(), s.dor[1].slice()], lio: [s.lio[0].slice(), s.lio[1].slice()], fu: [s.fu[0].slice(), s.fu[1].slice()], par: [s.par[0].slice(), s.par[1].slice()], q: [s.q[0].slice(), s.q[1].slice()], curas: s.curas, ya: s.ya.slice(), muro: [s.muro[0].slice(), s.muro[1].slice()], extra: s.extra });
// «tieso» = quién descansa el turno que viene. No se copia a propósito: solo vale para el turno siguiente
const descansa = (s, l) => !!s.tieso && s.tieso[l] >= 0 && s.tieso[l] === s.i[l] && s.h[l][s.i[l]] > 0, NADA = { nada: 1, d: 0, pr: 1, pri: 0, n: -1 };
const quedaAlguien = (s, l) => s.h[l].some((x) => x > 0);
function fuerza(s, l, j) { return (j.fis ? s.fu[l][0] : s.fu[l][1]) / s.fu[1 - l][2] * (s.muro[1 - l][j.fis ? 0 : 1] > 0 ? 0.5 : 1); }
function valeDuelo(M, s, l, k, r) {      // cómo le va a k contra r, quedándose los dos
  const doy = M.golpe[l][k][r] || 0.01, dan = M.golpe[1 - l][r][k] || 0.01; return Math.min(9, s.h[l][k] / dan) - Math.min(9, s.h[1 - l][r] / doy) + (M.vel[l][k] > M.vel[1 - l][r] ? 0.5 : -0.5);
}
function sacaMesa(M, s, l) {      // tumban a uno: sale el que mejor lo tenga
  let m = -1, n = -1e9; const r = s.i[1 - l], solo = s.h[l].filter((x) => x > 0).length < 2; for (let k = 0; k < s.h[l].length; k++) { if (!(s.h[l][k] > 0) || (!l && k === M.estrella && !solo)) continue; const v = r >= 0 && s.h[1 - l][r] > 0 ? valeDuelo(M, s, l, k, r) : 0; if (v > n) { n = v; m = k; } }
  s.i[l] = m; s.fu[l] = [1, 1, 1, 1];
}
function ataqueSuyo(M, s, l) {      // el golpe que elegiría el lado l con lo que tiene delante
  const o = M.jug[l][s.i[l]][s.i[1 - l]], vida = s.h[1 - l][s.i[1 - l]]; let m = null, n = -1; for (const j of o) { if (!j.d) continue; const d = j.d * fuerza(s, l, j), v = Math.min(1, d / vida) * j.pr + (d * 0.92 >= vida ? 0.2 + (j.pri > 0 ? 0.2 : 0) : 0) - (j.tras || j.carga ? 0.25 : 0) - (j.boom ? 0.4 : 0); if (v > n) { n = v; m = j; } } return m;
}
function pegaMesa(M, s, l, j, recibido) {
  const k = s.i[l], r = s.i[1 - l]; if (!(s.h[l][k] > 0) || !j) return 0; let sale = 1; if (s.dor[l][k] > 0) { sale = 1 - Math.min(1, s.dor[l][k]); s.dor[l][k] = Math.max(0, s.dor[l][k] - 1); } if (s.lio[l][k] > 0) { sale *= 0.55; s.lio[l][k]--; } if (s.par[l][k]) sale *= 0.75; if (sale <= 0) return 0;
  const otro = 1 - l;
  if (j.cura) { s.h[l][k] = Math.min(M.max[l][k], s.h[l][k] + M.max[l][k] * j.cura * sale); if (j.duerme) s.dor[l][k] = j.duerme; return 0; }
  if (j.fA) { const f = s.fu[l]; f[0] = Math.min(4, f[0] * (1 + (j.fA - 1) * sale)); f[1] = Math.min(4, f[1] * (1 + (j.fE - 1) * sale)); f[2] = Math.min(3, f[2] * (1 + (j.def - 1) * sale)); f[3] = Math.min(3, f[3] * (1 + (j.rap - 1) * sale)); return 0; }
  if (j.pone) { s.extra += (l ? -1 : 1) * j.pone * sale; return 0; } if (j.muro) { s.muro[l][j.muro - 1] = 5; return 0; }
  if (!(s.h[otro][r] > 0)) return 0;
  let d = 0; if (j.devuelve) d = recibido && recibido.fis === (j.devuelve === 1) && s.h[l][k] > 0 ? recibido.d * 2 * sale : 0;
  else if (j.d) { d = j.d * fuerza(s, l, j) * (j.carga ? 0.5 : 1); if (d * 0.92 >= s.h[otro][r] && j.pr * sale >= 0.8) { s.extra -= (l ? -1 : 1) * (1 - j.pr * sale) * 0.7; d = s.h[otro][r]; } else d = Math.min(d, s.h[otro][r] * 1.1) * j.pr * sale; }
  d = Math.min(d, s.h[otro][r]); s.h[otro][r] -= d; if (s.h[otro][r] < 1) s.h[otro][r] = 0;
  if (j.chupa) s.h[l][k] = Math.min(M.max[l][k], s.h[l][k] + d * j.chupa); if (j.daña) s.h[l][k] = Math.max(0, s.h[l][k] - d * j.daña); if (j.boom) s.h[l][k] = 0; if (j.tras && s.h[otro][r] >= 0) { s.dor[l][k] = Math.max(s.dor[l][k], 1); (s.tieso = s.tieso || [-1, -1])[l] = k; }
  if (j.afloja) j.afloja.forEach((v, z) => (s.fu[l][z] *= 1 - (1 - v) * j.pr * sale));
  const p = j.pr * sale * (j.prob || 1);
  if (s.h[otro][r] > 0) { if (j.est === "slp" && !(s.dor[otro][r] > 0)) s.dor[otro][r] = 2.2 * p; else if (j.est === "par" && !s.par[otro][r]) { if (p > 0.6) s.par[otro][r] = 1; s.extra += (l ? -1 : 1) * 0.12 * p; } else if (j.est === "brn") { s.fu[otro][0] *= 1 - 0.5 * p; s.q[otro][r] += M.max[otro][r] / 8 * p; } else if (j.est) s.q[otro][r] += M.max[otro][r] * (j.est === "tox" ? 0.17 : 0.125) * p; if (j.lia) s.lio[otro][r] = p > 0.6 ? 2 : 1; if (j.dren) { s.q[otro][r] += M.max[otro][r] / 8 * p; s.q[l][k] -= M.max[otro][r] / 8 * p; } }
  return d;
}
// Se juega un turno: x = la suya, y = la tuya. { cambia: k } | { restaura: 1 } | un ataque
function turnoMesa(M, s0, x, y) {
  const s = copiaMesa(s0), J = [x, y];
  for (const l of [1, 0]) if (J[l] && J[l].cambia !== undefined) { s.i[l] = J[l].cambia; s.fu[l] = [1, 1, 1, 1]; s.lio[l][s.i[l]] = 0; }
  if (x && x.restaura) { const k = s.i[0]; s.h[0][k] = M.max[0][k]; s.dor[0][k] = 0; s.lio[0][k] = 0; s.par[0][k] = 0; s.curas--; s.ya[k] = true; }
  const A = [0, 1].map((l) => { const j = J[l]; if (!j || j.cambia !== undefined || j.restaura) return null; const t = J[1 - l] && J[1 - l].cambia !== undefined ? M.jug[l][s.i[l]][s.i[1 - l]].find((q) => q.n === j.n) : j; return t || null; });      // si el otro ha cambiado, el golpe se lo come el que entra
  const v = [0, 1].map((l) => M.vel[l][s.i[l]] * s.fu[l][3] * (s.par[l][s.i[l]] && !(M.L[l].pokemon[s.i[l]].status === "par") ? 0.25 : 1)), pri = A.map((a) => (a ? (a.devuelve ? -5 : a.pri) : -9)), uno = pri[0] !== pri[1] ? (pri[0] > pri[1] ? 0 : 1) : v[0] > v[1] ? 0 : 1;
  const lazo = [false, false]; let rec = null;
  for (const l of [uno, 1 - uno]) { if (!A[l]) continue; const vivo = s.h[l][s.i[l]] > 0; if (!vivo) continue; if (A[l].lazo) { lazo[l] = true; continue; } const d = pegaMesa(M, s, l, A[l], rec); rec = { d, fis: A[l].fis }; if (lazo[1 - l] && !(s.h[1 - l][s.i[1 - l]] > 0)) s.h[l][s.i[l]] = 0; }
  for (const l of [0, 1]) { const k = s.i[l]; if (s.h[l][k] > 0) { s.h[l][k] = Math.min(M.max[l][k], s.h[l][k] - s.q[l][k]); if (s.h[l][k] < 1) s.h[l][k] = 0; } s.muro[l][0]--; s.muro[l][1]--; }
  for (const l of [0, 1]) if (!(s.h[l][s.i[l]] > 0) && quedaAlguien(s, l)) sacaMesa(M, s, l);
  return s;
}
// Cómo acaba si desde aquí los dos se pegan hasta el final, sacando cada vez al que mejor lo tenga
function acabaMesa(M, s0) {
  const G = M.golpe, a = s0.h[0].slice(), z = s0.h[1].slice(), s = { h: [a, z], i: [s0.i[0], s0.i[1]], fu: s0.fu }, ya = s0.ya.slice(); let curas = s0.curas, d0 = s0.dor[0][s.i[0]] || 0, d1 = s0.dor[1][s.i[1]] || 0, f0 = Math.max(s0.fu[0][0], s0.fu[0][1]) / s0.fu[1][2], f1 = Math.min(s0.fu[1][0], s0.fu[1][1]) / s0.fu[0][2], rap = s0.fu[0][3];
  for (let t = 0; t < 30; t++) {
    if (!(a[s.i[0]] > 0)) { sacaMesa(M, s, 0); if (s.i[0] < 0) break; d0 = s0.dor[0][s.i[0]] || 0; f0 = rap = 1; f1 = 1; } if (!(z[s.i[1]] > 0)) { sacaMesa(M, s, 1); if (s.i[1] < 0) break; d1 = s0.dor[1][s.i[1]] || 0; f1 = 1; }
    const i = s.i[0], j = s.i[1], da = 1 - Math.min(1, d0), db = 1 - Math.min(1, d1), doy = G[0][i][j] * f0 * da + Math.max(0, s0.q[1][j]) + 0.5, dan = G[1][j][i] * f1 * db + Math.max(0, s0.q[0][i]) + 0.5; d0 = Math.max(0, d0 - 1); d1 = Math.max(0, d1 - 1);
    if (curas > 0 && !ya[i] && !(t === 0 && descansa(s0, 0)) && a[i] <= dan * 1.05 && dan * 1.6 < M.max[0][i] && doy < z[j]) { curas--; ya[i] = true; a[i] = M.max[0][i] - dan; continue; }
    if (M.vel[0][i] * rap > M.vel[1][j]) { z[j] -= doy; if (z[j] > 0) a[i] -= dan; } else { a[i] -= dan; if (a[i] > 0) z[j] -= doy; }
  }
  return pesa(M, a, 0) - pesa(M, z, 1);
}
const pesa = (M, h, l) => { let v = 0, n = 0; for (let i = 0; i < h.length; i++) if (h[i] > 0) { n++; v += 0.45 + 0.55 * h[i] / M.max[l][i]; } return v + (n ? 1 : 0); };
const valeMesa = (M, s) => { const a = quedaAlguien(s, 0), z = quedaAlguien(s, 1), aqui = pesa(M, s.h[0], 0) - pesa(M, s.h[1], 1) + s.extra; return !a || !z ? aqui + (a ? 2 : z ? -2 : 0) : IA6.aqui * aqui + (1 - IA6.aqui) * (acabaMesa(M, s) + s.extra); };
function misJugadas(M, s, raiz) { if (!raiz && descansa(s, 0)) return [NADA];
  const k = s.i[0], r = s.i[1], o = M.jug[0][k][r].slice(); if (s.curas > 0 && !s.ya[k] && s.h[0][k] < M.max[0][k] * 0.6) o.push({ restaura: 1 });
  const solo = s.h[0].filter((x) => x > 0).length; if (solo > 1) { const c = []; for (let i = 0; i < s.h[0].length; i++) if (i !== k && s.h[0][i] > 0 && i !== M.estrella) c.push([valeDuelo(M, s, 0, i, r), i]); c.sort((a, b) => b[0] - a[0]); for (const [, i] of c.slice(0, raiz ? 5 : 2)) o.push({ cambia: i }); } return o;
}
function tusJugadas(M, s) { if (descansa(s, 1)) return [[NADA, 1]];      // lo que harías tú: casi siempre pegar; si lo tienes perdido, a veces cambiar
  const g = ataqueSuyo(M, s, 1), k = s.i[1], r = s.i[0], v = valeDuelo(M, s, 1, k, r); let m = -1, n = -1e9; for (let i = 0; i < s.h[1].length; i++) if (i !== k && s.h[1][i] > 0) { const q = valeDuelo(M, s, 1, i, r); if (q > n) { n = q; m = i; } }
  const cura = M.jug[1][k][r].find((j) => j.cura), l = [[g || { nada: 1, d: 0, pr: 1, pri: 0, n: -1 }, 1]]; if (m >= 0 && n - v > IA6.veo) l.push([{ cambia: m }, g && g.d * 0.92 >= s.h[0][r] ? 0.1 : IA6.tuya]); if (cura && s.h[1][k] < M.max[1][k] * 0.5) l.push([cura, 0.4]); return l;
}
function miraMesa(M, s, hondo) {      // lo mejor que puede sacar desde aquí mirando «hondo» turnos
  if (hondo < 1 || !quedaAlguien(s, 0) || !quedaAlguien(s, 1)) return valeMesa(M, s);
  const T = tusJugadas(M, s); let L = misJugadas(M, s, false).map((x) => { const q = turnoMesa(M, s, x, T[0][0]); return [valeMesa(M, q), x, q]; }).sort((a, b) => b[0] - a[0]).slice(0, 4); let m = -1e9;
  for (const [, x, q] of L) { const v = juntaMesa(M, s, x, T, hondo - 1, q); if (v > m) m = v; } return L.length ? m : valeMesa(M, s);
}
// Manto Espejo y Contraataque solo valen si le pegas, y quien se conoce al rival no le pega: se prepara, cambia o va por el otro lado
function sinCebo(M, s, T) {
  const p = M.L[1].pokemon[s.i[1]], ult = p && p.isActive && p.lastMove, pica = ult ? (ult.category === "Status" ? 0.1 : 0.6) : 0.35;
  return [[T[0][0], pica], ...T.slice(1), [{ nada: 1, d: 0, pr: 1, pri: 0, n: -1 }, 1 - pica]];
}
function juntaMesa(M, s, x, T, hondo, q0) { if (M.lee && x.devuelve) { T = sinCebo(M, s, T); q0 = null; } let v = 0, p = 0, peor = 1e9; T.forEach(([y, w], i) => { const n = miraMesa(M, i || !q0 ? turnoMesa(M, s, x, y) : q0, hondo); v += n * w; p += w; if (w > 0.2 && n < peor) peor = n; }); return (1 - IA6.peor) * v / p + IA6.peor * peor; }
function notasMesa(R, hondo) {      // [jugada como la escribe el motor, nota], de mejor a peor
  const b = R.b, ella = b.sides[1], M = montaMesa(R), s = mesaDe(M), p = ella.active[0], out = [];
  if (ella.requestState === "switch") {
    ella.pokemon.forEach((x, i) => { if (x.fainted || x.isActive || seGuarda(b, x)) return; const q = copiaMesa(s); q.i[0] = i; q.h[0][s.i[0]] = Math.max(0, p && !p.fainted ? p.hp : 0); if (!(q.h[1][q.i[1]] > 0)) { if (!quedaAlguien(q, 1)) return out.push(["switch " + (i + 1), 0]); sacaMesa(M, q, 1); } out.push(["switch " + (i + 1), miraMesa(M, q, hondo)]); });
    return out.sort((a, b) => b[1] - a[1]);
  }
  const act = ella.activeRequest.active[0], T = tusJugadas(M, s), k = s.i[0], vale = (j) => { const m = act.moves[j.n - 1]; return m && m.id === j.id && !m.disabled && m.pp !== 0; };
  const manda = b.dex.moves, quieto = !act.trapped && p.activeTurns > 1;
  for (const x of misJugadas(M, s, true)) {
    if (x.n && !vale(x)) continue; if (x.restaura && !puedeCurar(p)) continue; if (x.cambia !== undefined && (act.trapped || !(quieto || !M.golpe[0][k][s.i[1]]))) continue;
    if (x.n && x.d && manda.get(x.id).category !== "Status" && x.d < 1) continue;
    out.push([x.restaura ? "restaurar" : x.cambia !== undefined ? "switch " + (x.cambia + 1) : "move " + x.n, juntaMesa(M, s, x, T, hondo - 1) - (x.cambia !== undefined ? IA6.cam : x.restaura ? 0.05 : 0)]);
  }
  return out.sort((a, b) => b[1] - a[1]);
}
function decideMesa(R) {
  const pet = R.b.sides[1].activeRequest, D = DIFICULTAD[R.modo]; if (R.b.sides[1].requestState === "move" && pet.active[0].moves.filter((m) => !m.disabled).length < 2) return null;
  const l = notasMesa(R, D.hondo || 2); if (!l.length) return null; const e = R.ruido * 1.2; for (const x of l) x[1] += (Math.random() - 0.5) * 2 * e; return l.sort((a, b) => b[1] - a[1])[0][0];
}

// ---------- turno ----------
function turnoDeCintia(R) {
  const { b } = R, ella = b.sides[1];
  if (b.ended || !ella.requestState || ella.isChoiceDone()) return;
  const p = R.pensado, que = p && p.n === R.hechos.length && ella.requestState === "move" ? p.que : decideCintia(R);      // lo que ha pensado aparte (piensa_cintia.js) o lo de siempre
  // siempre elige antes que el jugador, así el turno no arranca a medias
  if (que === "restaurar" && puedeCurar(ella.active[0]) && !b.sides[0].isChoiceDone() && restaurarTodo(R)) return R.hechos.push(["p2", que]);
  if (b.choose("p2", que)) return R.hechos.push(["p2", que]);
  if (R.reglas > 5 && ella.requestState === "move" && !/^move/.test(que)) for (const [q] of notasMesa(R, 1)) if (/^move/.test(q) && b.choose("p2", q)) return R.hechos.push(["p2", q]);      // no la dejan cambiar: su mejor ataque
  if (b.choose("p2", "default")) R.hechos.push(["p2", "default"]);
}
function restaurarTodo(R) {
  const ella = R.b.sides[1];
  if (!R.b.choose("p2", "default")) return false;
  // Como en el juego (TrainerAI_ShouldUseItem): al curarse se gastan también los huecos que ya podía usar por los pocos que le quedan vivos.
  // Así no se cura cuatro veces seguidas con el último. Los combates guardados antes del cambio siguen con la cuenta vieja.
  R.curados.push(ella.active[0]);
  R.restaurar = R.reglas > 3 ? R.restaurar - 1 : R.reglas === 1 ? R.restaurar - 1 : Math.max(0, Math.min(R.restaurar - 1, ella.pokemonLeft - 2));
  if (R.reglas > 3) R.b.quedanCuras = R.restaurar;
  ella.choice.actions = [{ choice: "event", event: "RestaurarTodo", pokemon: ella.active[0], order: 110, priority: 0, speed: 1 }];
  return true;
}
// Juega lo que elige el jugador («move 1», «switch 3») y devuelve lo que ha pasado. null = no se puede elegir eso.
// Si tumbas a uno de los suyos, Cintia saca al siguiente directamente, sin dejarte cambiar (Pau, 15/12).
function jugarTurno(R, mia) {
  const { b } = R, antes = R.hechos.length;
  turnoDeCintia(R);
  if (!b.choose("p1", mia)) { R.sobra = (R.sobra || 0) + R.hechos.length - antes; return null; }      // la del rival ya está apuntada y aún sin guardar: que no parezca otra pestaña
  R.sobra = 0;
  R.hechos.push(["p1", mia]);
  for (let i = 0; i < 10 && !b.ended && !b.sides[0].requestState && b.sides[1].requestState; i++) turnoDeCintia(R);   // solo le toca a ella
  return novedades(R);
}
function novedades(R) {
  const log = R.b.log, out = [];
  for (; R.pos < log.length; R.pos++) {
    let l = log[R.pos];
    if (l.startsWith("|split|")) { l = log[R.pos + 1]; R.pos += 2; }       // línea con los PS exactos
    if (l) out.push(l.split("|").slice(1));
  }
  return out;
}
// Cuentas del combate para el cartel final: a cuántos tumbó cada uno y quién hizo más daño
function resumenCombate(R) {
  const act = {}, vida = {}, propio = {}, cuenta = { p1: {}, p2: {} }, caen = [];
  const suma = (l, n, k, v) => { const o = (cuenta[l][n] = cuenta[l][n] || { n, dano: 0, ko: 0 }); o[k] += v; };
  for (const l of novedades({ b: R.b, pos: 0 })) {
    const [k, x, y, z] = l, L = (x || "").slice(0, 2), n = (x || "").replace(/^p\d\w?: /, ""), otro = L === "p1" ? "p2" : "p1", id = L + n;
    if (k === "faint" && L === "p1") caen.push([n, act.p2]);      // quién se llevó a quién (La Ruta)
    if (k === "switch" || k === "drag") { act[L] = n; vida[id] = +z.split("/")[0]; suma(L, n, "ko", 0); }
    else if (k === "-heal" || k === "-sethp") vida[id] = parseInt(y, 10) || 0;
    else if (k === "-damage") {
      const ps = parseInt(y, 10) || 0, desde = (l.find((q) => q.startsWith("[from]")) || "").slice(7);
      const p = R.b.sides[L === "p1" ? 0 : 1].pokemon.find((q) => q.name === n);
      if (!desde && act[otro] && p) suma(otro, act[otro], "dano", Math.max(0, vida[id] - ps) / p.maxhp);
      vida[id] = ps; propio[id] = /recoil|confusion|life ?orb|jump kick/i.test(desde);      // se lo hizo él solo
    } else if (k === "faint" && act[otro] && vida[id] === 0 && !propio[id]) suma(otro, act[otro], "ko", 1);
  }
  const top = (l) => Object.values(cuenta[l]).filter((o) => o.ko || o.dano).sort((a, b) => b.ko - a.ko || b.dano - a.dano)[0] || null;
  return { tumbados: R.b.sides[1].pokemon.filter((p) => p.fainted).length, mejor: top("p1"), verdugo: top("p2"), verdugos: Object.values(cuenta.p2), mios: Object.values(cuenta.p1), caen, vistos: new Set(Object.keys(cuenta.p2)), turnos: R.b.turn };
}
