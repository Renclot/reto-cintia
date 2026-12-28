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
const leerEquipo = (sav) => Array.from({ length: sav[OFF_N] }, (_, k) => leerPK4(sav, OFF_EQ + k * TAM));

// ---------- pasar esos datos al motor ----------
const NATURALEZAS = ["Hardy", "Lonely", "Brave", "Adamant", "Naughty", "Bold", "Docile", "Relaxed", "Impish", "Lax", "Timid", "Hasty", "Serious",
  "Jolly", "Naive", "Modest", "Mild", "Quiet", "Bashful", "Rash", "Calm", "Gentle", "Sassy", "Careful", "Quirky"];
const OBJETO = { 234: "leftovers", 281: "blacksludge", 270: "lifeorb", 158: "sitrusberry", 157: "lumberry", 275: "focussash", 268: "expertbelt", 285: "damprock", 284: "heatrock",
  283: "smoothrock", 282: "icyrock", 272: "toxicorb", 273: "flameorb", 236: "lightball", 258: "thickclub", 259: "stick", 257: "metalpowder",
  217: "quickclaw", 232: "scopelens", 266: "muscleband", 267: "wiseglasses", 265: "widelens", 253: "shellbell", 155: "oranberry", 156: "persimberry", 222: "silverpowder", 233: "metalcoat", 237: "softsand", 238: "hardstone", 239: "miracleseed", 240: "blackglasses", 241: "blackbelt", 242: "magnet", 243: "mysticwater", 244: "sharpbeak", 245: "poisonbarb", 246: "nevermeltice", 247: "spelltag", 248: "twistedspoon", 249: "charcoal", 250: "dragonfang", 251: "silkscarf" };
let MAPA = null;
function mapas(dex) {
  if (MAPA) return MAPA;
  const por = (t, vale = () => true) => new Map(t.all().filter((x) => x.num > 0 && vale(x)).map((x) => [x.num, x]).reverse());
  return (MAPA = { ataque: por(dex.moves, (x) => x.id !== "hiddenpower" + x.type.toLowerCase()), habilidad: por(dex.abilities),
    especie: por(dex.species, (x) => x.baseSpecies === x.name) });
}
function aSet(p, dex) {
  if (p.set) return p.set;                           // Aleatorio y Llorón desde el 18/12: el set de Showdown, ya hecho
  const m = mapas(dex), [hp, atk, def, spa, spd, spe] = p.iv;
  return { name: NOMBRES_ES.pokemon[p.especie], species: m.especie.get(p.especie).name, level: p.nivel, gender: "MFN"[p.sexo],
    ability: m.habilidad.get(p.hab).name, nature: NATURALEZAS[p.nat], item: OBJETO[p.objeto] || "",
    moves: p.ataques.map((a) => m.ataque.get(a).id), ivs: { hp, atk, def, spa, spd, spe }, evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }, happiness: 255 };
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
  tope: { cintia: "tope", restaurar: 4, ruido: 0.04, lista: true, nivel: 80 },
  aleatorio: { cintia: "tope", restaurar: 4, ruido: 0.04, lista: true, nivel: 80 },
  normal: { cintia: "normal", restaurar: 2, ruido: 0.1, nivel: 67 },
  lloron: { cintia: "normal", restaurar: 0, ruido: 0.6, nivel: 72 },
};
// 4 = desde el 23/12 en modo Renclot: 3 Restaurar Todo, uno por Pokémon. Entra con el equipo del día, no antes.
// 5 = desde el 25/12 en modo Renclot: lo mismo y Cintia juega mejor (calcula bien tus objetos y habilidades, se cura a tiempo y saca al que mejor deja el resto del combate)
const reglasDe = (modoC) => (modoC === "tope" && typeof hoy === "string" && hoy >= "2026-12-23" ? (hoy >= "2026-12-25" ? 5 : 4) : 3);
function crearCombate(equipo, modoC, semilla, reglas = reglasDe(modoC)) {
  const b = new SIM.Battle({ formatid: "gen4customgame", seed: semilla });
  b.setPlayer("p1", { name: "Tú", team: equipo.map((p) => aSet(p, b.dex)) });
  b.setPlayer("p2", { name: "Cintia", team: NOMBRES_ES.cintia[DIFICULTAD[modoC].cintia].map((p) => aSet(p, b.dex)) });
  if (b.requestState === "teampreview") b.makeChoices("default", "default");
  for (const p of b.getAllPokemon()) for (const s of new Set([...p.baseMoveSlots, ...p.moveSlots])) s.pp = s.maxpp = b.dex.moves.get(s.id).pp;   // sin Más PP, como en la partida
  conRestaurar(b); conHabilidades(b);
  const { restaurar, ruido } = DIFICULTAD[modoC];
  return { b, modo: modoC, reglas, restaurar: reglas > 3 ? 3 : restaurar, curados: [], ruido, pos: 0, semilla: b.prngSeed, hechos: [] };   // semilla + jugadas = combate entero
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
  if (at.hasType(mv.type)) d *= at.ability === "adaptability" ? 2 : 1.5;
  const golpes = Array.isArray(mv.multihit) ? 3 : mv.multihit || 1;
  return (d + 2) * Math.pow(2, ef) * 0.925 * golpes;
}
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
  for (const s of at.moveSlots) if (s.pp > 0) { const mv = b.dex.moves.get(s.id); if (!mv.selfdestruct) m = Math.max(m, Math.min(df.maxhp, danoFino(b, at, df, mv)) * (mv.accuracy === true ? 1 : mv.accuracy / 100) * (mv.flags.recharge || mv.flags.charge ? 0.5 : 1)); }
  return m;
}
const veloz = (p) => p.getStat("spe") * (p.status === "par" ? 0.25 : 1);
// Tumban a uno de Cintia: saca al que, si todos se quedan pegándose hasta el final, deja mejor el combate
function relevoDeCintia(R) {
  const b = R.b, A = b.sides[1].pokemon, B = b.sides[0].pokemon, ib0 = B.findIndex((p) => p.isActive);
  const am = A.map((p) => p.maxhp), bm = B.map((p) => p.maxhp), va = A.map(veloz), vb = B.map(veloz), golpe = (X, Y) => X.map((p) => Y.map((q) => (p.hp && q.hp ? mejorGolpe(b, p, q) : 0))), ab = golpe(A, B), ba = golpe(B, A);
  const saca = (x, y, xy, yx, vx, vy, j) => { let m = -1, n = -1e9; for (let i = 0; i < x.length; i++) if (x[i] > 0) { const k = Math.min(9, x[i] / (yx[j][i] || 0.01)) - Math.min(9, y[j] / (xy[i][j] || 0.01)) + (vx[i] > vy[j] ? 0.5 : -0.5); if (k > n) { n = k; m = i; } } return m; };
  const acaba = (ia) => {
    const a = A.map((p) => p.hp), z = B.map((p) => p.hp), curado = A.map((p) => R.curados.includes(p)); let ib = ib0, curas = R.restaurar;
    for (let t = 0; t < 40; t++) {
      if (!(a[ia] > 0)) { ia = saca(a, z, ab, ba, va, vb, ib); if (ia < 0) break; }
      if (!(z[ib] > 0)) { ib = saca(z, a, ba, ab, vb, va, ia); if (ib < 0) break; }
      const doy = Math.max(ab[ia][ib], 0.5), dan = Math.max(ba[ib][ia], 0.5);
      if (curas > 0 && !curado[ia] && a[ia] <= dan * 1.05 && dan * 1.6 < am[ia] && doy < z[ib]) { curas--; curado[ia] = true; a[ia] = am[ia] - dan; continue; }
      if (va[ia] > vb[ib]) { z[ib] -= doy; if (z[ib] > 0) a[ia] -= dan; } else { a[ia] -= dan; if (a[ia] > 0) z[ib] -= doy; }
    }
    return a.reduce((v, x, i) => v + (x > 0 ? 0.45 + 0.55 * x / am[i] : 0), 0) - z.reduce((v, x, i) => v + (x > 0 ? 0.45 + 0.55 * x / bm[i] : 0), 0);
  };
  let mejor = 0, nota = -1e9;
  A.forEach((p, i) => { if (p.fainted || p.isActive) return; const n = acaba(i) + (Math.random() - 0.5) * 6 * R.ruido; if (n > nota) { nota = n; mejor = i + 1; } });
  return "switch " + mejor;
}
// Quién gana el uno contra uno si se quedan los dos pegándose: más de 0 = gana Cintia. «entra» = antes se come un golpe al salir.
function duelo(b, p, yo, entra, fino) {
  const doy = mejorDano(b, p, yo, fino), dan = mejorDano(b, yo, p, fino), ps = p.hp - (entra ? dan : 0);
  if (ps <= 0) return -2;
  const mios = doy > 0 ? Math.ceil(yo.hp / doy) : 9, suyos = dan > 0 ? Math.ceil(ps / dan) : 9;
  const antes = p.getStat("spe") * (p.status === "par" ? 0.25 : 1) > yo.getStat("spe") * (yo.status === "par" ? 0.25 : 1) ? 0.5 : -0.5;
  return Math.max(-1, Math.min(1, (suyos - mios + antes) / 3)) + 0.25 * Math.min(1, doy / yo.hp);
}
function cambioDeCintia(b, entra, fino) {                  // quien mejor lo tenga contra el tuyo
  const yo = b.sides[0].active[0], ella = b.sides[1];
  let mejor = 0, nota = -9;
  ella.pokemon.forEach((p, i) => {
    if (p.fainted || p.isActive) return;
    const n = duelo(b, p, yo, entra, fino) + Math.random() * 0.05;
    if (n > nota || !mejor) { nota = n; mejor = i + 1; }
  });
  return entra ? { que: "switch " + mejor, nota } : "switch " + mejor;
}
function decideCintia(R) {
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
  const usados = R.reglas > 3 ? R.curados.length : D.restaurar - R.restaurar, cura = R.restaurar > 0 && !(R.reglas > 3 && R.curados.includes(p));
  // Reglas 5: se cura cuando el siguiente golpe la tumba, si llena aguanta y no te va a rematar antes
  if (fino && cura && !remata && !duerme && p.hp < p.maxhp * 0.55 && dan * 1.08 >= p.hp && dan * 1.35 < p.maxhp && maximo * 3 >= yo.hp) return "restaurar";
  if (cura && p.hp < p.maxhp / 4 && (usados <= 0 || ella.pokemonLeft <= R.restaurar + 1) && !(D.lista && (remata || dan * 0.95 >= p.maxhp))) return "restaurar";
  const subido = ["atk", "spa", "spe", "def", "spd"].reduce((t, k) => t + Math.max(0, yo.boosts[k]), 0), dormida = p.status === "slp" || p.status === "frz";
  if (D.lista && cura && dormida && maximo > yo.hp * 0.3 && p.hp < p.maxhp * 0.8 && p.statusState.time !== 1 && dan < p.maxhp) return "restaurar";
  for (const m of ops) {
    const mv = b.dex.moves.get(m.id), prec = mv.accuracy === true ? 1 : mv.accuracy / 100;
    let n = Math.min(1, m.d / yo.hp) * prec;
    if (m.d * 0.92 >= yo.hp) n = prec + (mv.priority > 0 && lenta ? 0.6 : 0.2) - (mv.flags.recharge ? 0.5 : 0);   // lo tumba
    else if (mv.flags.recharge) n *= 0.5;
    if (D.lista && mv.priority > 0 && lenta && dan >= p.hp && m.d * 0.92 < yo.hp && m.d > 0) n += 0.25;              // último golpe antes de caer
    if (m.id === "toxic") n = !yo.status && !yo.hasType(["Poison", "Steel"]) && !yo.hasAbility(["immunity", "magicguard", "poisonheal"]) && !yo.volatiles.substitute && yo.hp > yo.maxhp * 0.6 && maximo < yo.hp * 0.5 ? (D.lista && yo.moveSlots.some((x) => b.dex.moves.get(x.id).flags.heal && x.pp > 0) ? 0.7 : 0.45) : 0;
    if (m.id === "confuseray") n = !yo.volatiles.confusion && !yo.hasAbility("owntempo") && !yo.volatiles.substitute && maximo < yo.hp * 0.4 ? 0.35 : 0;
    if (m.id === "mirrorcoat") n = yo.lastMove && yo.lastMove.category === "Special" && p.hp > p.maxhp * 0.5 && maximo < yo.hp * 0.5 ? 0.4 : 0;
    if (D.lista && mv.secondary && mv.secondary.chance && m.d > 0 && n < 1) n += mv.secondary.chance / 100 * (mv.secondary.volatileStatus === "flinch" && !lenta ? 0.25 : 0.1);
    if (D.lista && yo.hasItem("focussash") && yo.hp === yo.maxhp && mv.priority > 0 && m.d * 0.92 >= yo.hp) n -= 0.3;
    n *= 1 + (Math.random() - 0.5) * 2 * ruido;
    if (n > nota) { nota = n; mejor = m; }
  }
  if (D.lista && !pet.active[0].trapped && ella.pokemonLeft > 1) {
    if (maximo === 0) return cambioDeCintia(b, false, fino);                      // no le hace nada
    // Sale de un duelo perdido si alguien de atrás aguanta el golpe y lo gana, sin marear: no dos turnos seguidos
    if (p.activeTurns > 1 && !remata && !duerme && p.hp > p.maxhp * 0.2) {
      const aqui = duelo(b, p, yo, false, fino) - (dormida ? 0.8 : 0) - (subido > 1 ? 0.2 : 0), otro = cambioDeCintia(b, true, fino);
      if (aqui < -0.2 && otro.nota > 0.1 && otro.nota - aqui > 0.6) return otro.que;
    }
  }
  return "move " + mejor.n;
}

// ---------- turno ----------
function turnoDeCintia(R) {
  const { b } = R, ella = b.sides[1];
  if (b.ended || !ella.requestState || ella.isChoiceDone()) return;
  const p = R.pensado, que = p && p.n === R.hechos.length && ella.requestState === "move" ? p.que : decideCintia(R);      // lo que ha pensado aparte (piensa_cintia.js) o lo de siempre
  // siempre elige antes que el jugador, así el turno no arranca a medias
  if (que === "restaurar" && !b.sides[0].isChoiceDone() && restaurarTodo(R)) return R.hechos.push(["p2", que]);
  if (b.choose("p2", que)) return R.hechos.push(["p2", que]);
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
  const { b } = R;
  turnoDeCintia(R);
  if (!b.choose("p1", mia)) return null;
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
  const act = {}, vida = {}, propio = {}, cuenta = { p1: {}, p2: {} };
  const suma = (l, n, k, v) => { const o = (cuenta[l][n] = cuenta[l][n] || { n, dano: 0, ko: 0 }); o[k] += v; };
  for (const l of novedades({ b: R.b, pos: 0 })) {
    const [k, x, y, z] = l, L = (x || "").slice(0, 2), n = (x || "").replace(/^p\d\w?: /, ""), otro = L === "p1" ? "p2" : "p1", id = L + n;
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
  return { tumbados: R.b.sides[1].pokemon.filter((p) => p.fainted).length, mejor: top("p1"), verdugo: top("p2"), verdugos: Object.values(cuenta.p2), vistos: new Set(Object.keys(cuenta.p2)), turnos: R.b.turn };
}
