// Reto Cintia · tu combate, dentro del reto (29/12). Quien recibe el enlace puede ver cómo te fue y, al jugar, sabe a cuántos llevabas tú en ese turno.
// Solo se guarda si mandas el reto, y sin tu nombre: 5~modo~reglas~sorteo~jugadas~equipo~huella. Al abrirlo se vuelve a jugar entero y, si no cuadra, no se enseña.
"use strict";
const jugadaDe = (c) => (/[a-d]/.test(c) ? ["p1", "move " + ("abcd".indexOf(c) + 1)] : /[1-6]/.test(c) ? ["p1", "switch " + c] : /[A-D]/.test(c) ? ["p2", "move " + ("ABCD".indexOf(c) + 1)] : /[J-O]/.test(c) ? ["p2", "switch " + ("JKLMNO".indexOf(c) + 1)] : ["p2", c === "Z" ? "restaurar" : "default"]);
function empaquetaReto(R, eq, modo, sorteo) {
  const num = (l) => l.map((n) => n.toString(36)).join("."), cambio = R.hechos.some(([q, x]) => q === "p1" && x === "default"); if (cambio) return "";
  const e = sorteo ? "s" + num(sorteo.ids.flatMap((i, k) => [i, sorteo.variantes[k]])) : eq.map((p) => num([p.objeto || 0, p.especie, p.nat, p.hab, p.sexo, ...p.iv, ...p.ataques])).join("_");
  const t = ["5", LETRA[modo], R.reglas, String(R.semilla).replace(/,/g, "_"), R.hechos.map(letraDe).join(""), e, huellaCorta(R)].join("~"); return /^[\w.~-]{40,1500}$/.test(t) ? t : "";
}
function abrePaquete(t) {
  const [v, m, reglas, sem, jug, e, h] = String(t).split("~"), modo = Object.keys(LETRA).find((k) => LETRA[k] === m), mal = () => { throw new Error("esa repetición no vale"); };
  if (v !== "5" || !modo || !/^[a-d1-6A-DJ-OZY]+$/.test(jug || "") || !(+reglas > 0) || !h) mal();
  const num = (s) => s.split(".").map((x) => parseInt(x, 36)); let eq, sorteo = null;
  if (e[0] === "s" && !e.includes("_")) { const l = num(e.slice(1)); if (l.length !== 12) mal(); sorteo = { v: 4, ids: l.filter((x, i) => !(i % 2)), variantes: l.filter((x, i) => i % 2) }; if (!sorteo.ids.every((i, k) => ALEA4[i] && formasDe(i)[sorteo.variantes[k]])) mal(); eq = sorteo.ids.map((i, k) => pokeDe4(i, sorteo.variantes[k], baseDe(modo) === "aleatorio" ? BAJA_ALEATORIO : 0)); }
  else eq = e.split("_").map((x) => { const l = num(x); if (l.length < 12 || l.length > 15 || l.some((n) => !(n >= 0)) || !(l[1] > 0 && l[1] < 494)) mal(); return { objeto: l[0], especie: l[1], nat: l[2], hab: l[3], sexo: l[4], iv: l.slice(5, 11), ataques: l.slice(11), nivel: DIFICULTAD[modo].nivel }; });
  return { modo, reglas: +reglas, semilla: sem.replace(/_/g, ","), hechos: [...jug].map(jugadaDe), eq, sorteo, h };
}
const haz = (R, [quien, que]) => { if (!(que === "restaurar" ? restaurarTodo(R) : R.b.choose(quien, que))) throw new Error("esa repetición no cuadra"); R.hechos.push([quien, que]); };
// Se comprueba entera antes de enseñar nada, y de paso sale a cuántos llevaba en cada turno
function repasaPaquete(g) {
  const R = crearCombate(g.eq, g.modo, g.semilla, g.reglas), lleva = [];
  for (const x of g.hechos) { haz(R, x); if (x[0] === "p1") lleva.push(6 - R.b.sides[1].pokemonLeft); }
  if (!R.b.ended || huellaCorta(R) !== g.h) throw new Error("esa repetición no cuadra");
  return { lleva, gano: R.b.winner === "Tú" };
}
// Al mandar el reto: se guarda y va su código en el enlace. Sin red o si tarda, el reto sale igual, sin combate
async function subeCombate(v) {
  const R = P.R; if (!R || R.remoto || P.repe || !R.b.ended || conSuEquipo() || (alAzar(P.modo) && !(P.sorteo && P.sorteo.v === 4))) return "";
  if (6 - R.b.sides[1].pokemonLeft < v.n || (v.gano && R.b.winner !== "Tú")) return "";      // el reto lleva lo mejor de hoy y este combate no lo es
  if (R.enlaceV) return R.enlaceV; const t = empaquetaReto(R, P.eq, P.modo, P.sorteo); if (!t || !SERVIDOR) return "";
  const manda = fetch(SERVIDOR + "/combate", { method: "POST", body: t }).then((r) => (r.ok ? r.json() : {})).then((x) => (R.enlaceV = /^[0-9a-f]{12}$/.test(x.c || "") ? x.c : "")).catch(() => "");
  return Promise.race([manda, new Promise((ok) => setTimeout(ok, 1300, ""))]);
}
const traePaquete = async (r) => r.paquete || (r.paquete = abrePaquete((await baja(`${SERVIDOR}/combate?c=${r.v}`, 9000)).t));
// Mientras juegas su reto: «Chuy llevaba 2». Se prepara con el combate ya en marcha y, si no llega, no se nota
async function traeFantasma(r) {
  if (!r || !r.v || r.lleva) return; const R = P.R;
  try { const g = await traePaquete(r); await new Promise((ok) => setTimeout(ok, 2500)); if (P.R !== R) return; r.lleva = repasaPaquete(g).lleva; if (!P.ocupado) ponerTanteoCombate(); } catch (e) { /* sin su marca se juega igual */ }
}
function pistaFantasma(R) {
  const r = P.reto, l = r && r.lleva; if (!l || !l.length) return "";
  const t = R.hechos.filter((x) => x[0] === "p1").length; if (!t) return "";
  return t >= l.length ? `${r.de} acabó con ${r.n}` : `${r.de} llevaba ${l[t - 1]}`;
}
async function verCombateDe(r) {
  if (P.cargando || entrandoVs()) return; SON.abrir(); contar("repe-ver");
  const vez = cargando(true, `Trayendo el combate de ${r.de}…`); $("reto-aviso").textContent = "Un momento";
  try {
    const [g] = await Promise.all([traePaquete(r), motorConTope()]); if (P.vez !== vez) return;
    const { gano, lleva } = repasaPaquete(g); r.lleva = lleva;
    const R = crearCombate(g.eq, g.modo, g.semilla, g.reglas);
    Object.assign(P, { modo: g.modo, reto: null, sorteo: g.sorteo, eq: g.eq, equipo: null, R, ver: {}, visto: {}, ocupado: true, clima: null, campo: null, roto: false, repe: { nombre: r.de } });
    await traerSprites(R); if (P.R !== R) return; $("reto-aviso").textContent = "";
    if (numRival(R.modo) !== RIVAL_ES) marcaModo(R.modo);
    abrirPantalla("repe"); await vestirCombate(); if (P.R !== R) return; if (R.b.nieve) { P.clima = "Hail"; ponerClima(); }
    cargando(false); ponerBolas(); pintarBotones(); bloquear(); P.prisa = true; $("r-texto").textContent = `Así le fue a ${r.de}.`; await espera(900);
    if (P.R === R) await mostrar(novedades(R));
    for (const x of g.hechos) { if (P.R !== R) return; haz(R, x); const l = novedades(R); if (!l.length) continue; await mostrar(l); if (P.R !== R) return; ponerTanteoCombate(); pintarBotones(); bloquear(); pintarPanel(); }
    if (P.R !== R) return; ponerBolas(); if (gano) SON.musica("victoria"); else SON.para(); await espera(700); if (P.R !== R) return; contar("repe-entera");
    const n = 6 - R.b.sides[1].pokemonLeft, otra = (f) => { cerrarRapido(); setTimeout(f, 450); };
    dialogoRapido(gano ? `${esc(r.de)} ganó` : `${esc(r.de)} le tumbó a ${n} de 6`, gano ? "Así se hace. A ver si te sale a ti." : n ? "Tampoco es para tanto. A ver tú." : "Peor que esto no lo vas a hacer.", [["Ahora me toca", "oro", () => otra(() => $("reto-ir").click())], ["Verlo otra vez", "", () => otra(() => verCombateDe(r))], ["Salir", "rinde", cerrarRapido]]);
    P.alCerrar = cerrarRapido;
  } catch (e) {
    console.error(e); contar("repe-mal"); if (P.vez !== vez && !P.repe) return; if (P.repe) cerrarRapido(); $("reto-ver").hidden = true; $("reto-aviso").textContent = "Ese combate ya no se puede ver, pero el reto sigue en pie.";
  } finally { cargando(false); }
}
