// Reto Cintia · combate contra un amigo: convierte lo que manda el servidor de combates en un objeto con la forma de P.R,
// para que la escena de rapido_ui.js lo pinte como el combate contra Cintia. Funciones puras, sin DOM ni red (eso va en vs.js).
// La vista llega siempre desde tu lado: tú eres p1 y el rival p2, con sus PS en tanto por ciento (maxhp 100).
// De los suyos solo llegan los que ya han salido; los demás son { oculto: true }.

// Nombre en inglés de la especie por su número (species.name): se busca una vez por dex
const especiesVs = new WeakMap();
function especieVs(dex, num) {
  let m = especiesVs.get(dex);
  if (!m) {
    m = new Map();
    for (const s of dex.species.all()) if (s.num > 0 && !m.has(s.num) && s.name === s.baseSpecies) m.set(s.num, s.name);
    especiesVs.set(dex, m);
  }
  return m.get(num) || "";
}
const volatilesVs = (ids) => Object.fromEntries((ids || []).map((id) => [id, { id }]));
const tiposVs = (tipos) => ({ getTypes: () => tipos, hasType: (t) => (typeof t === "string" ? [t] : t).some((x) => tipos.includes(x)) });

function fichaPropiaVs(f, dex) {
  const hab = dex.abilities.get(f.habilidad || "");
  return {
    name: f.name, species: { num: f.num, name: especieVs(dex, f.num) }, baseSpecies: { num: f.numBase }, level: f.nivel, gender: f.sexo,
    hp: f.hp, maxhp: f.maxhp, status: f.status, fainted: f.fainted, isActive: f.isActive, boosts: { ...f.boosts }, volatiles: volatilesVs(f.volatiles),
    moveSlots: f.moveSlots, baseMoveSlots: f.baseMoveSlots, storedStats: f.storedStats, stats: f.stats, item: f.item, set: { item: f.itemSet },
    hpType: f.hpType, hpPower: f.hpPower, ability: hab.id, getAbility: () => hab, ...tiposVs(f.tipos || []),
  };
}
// Del rival no se sabe la habilidad, el objeto ni los ataques: la escena los va apuntando al verlos (P.visto)
function fichaRivalVs(f, dex) {
  if (f.oculto) return { oculto: true, fainted: false, name: "" };
  return {
    name: f.name, species: { num: f.num, name: especieVs(dex, f.num) }, baseSpecies: { num: f.num }, level: f.nivel, gender: f.sexo,
    hp: f.hp, maxhp: f.maxhp, status: f.status, fainted: f.fainted, isActive: f.isActive, boosts: { ...f.boosts }, volatiles: volatilesVs(f.volatiles),
    moveSlots: [], baseMoveSlots: [], storedStats: {}, stats: {}, item: "", set: { item: "" }, ability: "", getAbility: () => dex.abilities.get(""),
    ...tiposVs(f.tipos || []),
  };
}

// Cambia los lados, el turno y el resultado por los de la vista
function ponerVistaVs(R, vista) {
  const b = R.b, dex = b.dex;
  const mios = vista.yo.pokemon.map((f) => fichaPropiaVs(f, dex)), suyos = vista.rival.pokemon.map((f) => fichaRivalVs(f, dex));
  b.sides = [
    { pokemon: mios, active: [mios.find((p) => p.isActive)], pokemonLeft: mios.filter((p) => !p.fainted).length,
      requestState: vista.yo.pide || "", activeRequest: vista.yo.peticion || null },
    { pokemon: suyos, active: [suyos.find((p) => p.isActive)], pokemonLeft: vista.rival.quedan },
  ];
  b.turn = vista.turno;
  b.ended = !!vista.ended;
  // Empate («|tie», o los dos sin nadie en pie): nadie gana. Un rival que se llame «Tú» no puede pasar por victoria tuya.
  const empate = b.log.includes("|tie") || (!b.sides[0].pokemonLeft && !b.sides[1].pokemonLeft);
  b.winner = !b.ended ? null : vista.gano === true ? "Tú" : empate ? null : R.rival === "Tú" ? "Tú (rival)" : R.rival;
}

// Un combate remoto nuevo (o recuperado con {t:"todo"}): todas las líneas quedan por leer con novedades(R)
function remotoDesde(vista, lineas, nombres, dex) {
  const R = { remoto: true, rival: nombres.rival, yo: nombres.yo, pos: 0, hechos: [],
    b: { remoto: true, log: (lineas || []).filter((l) => typeof l === "string" && l), dex, turn: 0, ended: false, winner: null, sides: [] } };
  ponerVistaVs(R, vista);
  return R;
}

// Con cada {t:"turno"}: apunta las líneas nuevas, pone los lados al día y devuelve las nuevas troceadas como novedades()
function ponerAlDia(R, vista, lineasNuevas) {
  const nuevas = (lineasNuevas || []).filter((l) => typeof l === "string" && l);      // "" = un |-hint| que solo era para el otro
  R.b.log.push(...nuevas);
  R.pos = R.b.log.length;
  ponerVistaVs(R, vista);
  return nuevas.map((l) => l.split("|").slice(1));
}
