// Reto Cintia · cómo piensa Cintia en modo Renclot (reglas 5, 24/12). Va en un hilo aparte (Worker): mientras ves el turno y eliges,
// ensaya cada jugada unas cuantas veces en copias del combate y, si alguna es claramente mejor que la normal (decideCintia), la propone.
// Cada ensayo lleva un azar nuevo: no ve la suerte de verdad ni lo que vas a elegir. Si no le da tiempo o falla, juega la normal.
function clonar(b) {
  const visto = new Map(), dex = b.dex;
  const fijo = (o) => o === dex || o === b.format || o === b.ruleTable || (o.constructor && o.constructor === dex.constructor) || (o.exists !== undefined && o.effectType !== undefined && Object.isFrozen(o));
  const c = (x) => {
    if (x === null || typeof x !== "object") return x;
    const y = visto.get(x); if (y) return y;
    if (fijo(x)) return x;
    let n;
    if (Array.isArray(x)) { n = new Array(x.length); visto.set(x, n); for (let i = 0; i < x.length; i++) n[i] = c(x[i]); return n; }
    if (x instanceof Map) { n = new Map(); visto.set(x, n); for (const [k, v] of x) n.set(c(k), c(v)); return n; }
    if (x instanceof Set) { n = new Set(); visto.set(x, n); for (const v of x) n.add(c(v)); return n; }
    n = Object.create(Object.getPrototypeOf(x)); visto.set(x, n);
    for (const k of Object.keys(x)) { const v = x[k]; n[k] = v !== null && typeof v === "object" ? c(v) : v; }
    return n;
  };
  const log = b.log, il = b.inputLog, ml = b.messageLog; b.log = []; b.inputLog = []; if (ml) b.messageLog = [];
  let n; try { n = c(b); } finally { b.log = log; b.inputLog = il; if (ml) b.messageLog = ml; }
  if (Object.hasOwn(n, "runEvent")) delete n.runEvent; if (Object.hasOwn(n, "chainModify")) delete n.chainModify;
  conRestaurar(n);
  return n;
}
const azar16 = () => Math.floor(Math.random() * 65536);
// Un jugador sensato y rápido para los ensayos (lado 0): pega con lo que más quita, remata si puede y a veces cambia
function jugadaSuya(b, suelto) {
  const s = b.sides[0], el = b.sides[1].active[0], rq = s.activeRequest, relevo = (entra) => {
    let m = 0, n = -9; s.pokemon.forEach((p, i) => { if (p.fainted || p.isActive) return; const v = duelo(b, p, el, entra, true) + Math.random() * 0.1; if (v > n) { n = v; m = i + 1; } }); return [m, n]; };
  if (s.requestState === "switch") return "switch " + relevo(false)[0];
  const yo = s.active[0], act = rq.active[0]; let m = "default", n = -1, mx = 0;
  act.moves.forEach((x, i) => { if (x.disabled || x.pp === 0) return; const mv = b.dex.moves.get(x.id), pr = acierto(b, mv), d = danoFino(b, yo, el, mv); mx = Math.max(mx, d);
    let v = Math.min(1, d / el.hp) * pr + (d * 0.92 >= el.hp ? 0.2 + (mv.priority > 0 ? 0.2 : 0) : 0); if (mv.category === "Status") v = 0.12 + (mv.flags.heal && yo.hp < yo.maxhp * 0.5 ? 0.5 : 0); v += Math.random() * suelto; if (v > n) { n = v; m = "move " + (i + 1); } });
  if (!act.trapped && s.pokemonLeft > 1 && yo.activeTurns > 1 && mx * 0.92 < el.hp) { const aqui = duelo(b, yo, el, false, true); if (aqui < -0.2) { const [k, v] = relevo(true); if (v > 0.1 && v - aqui > 0.6) return "switch " + k; } }
  return m;
}
const cuenta = (b) => { if (b.ended) { const v = b.sides[1].pokemonLeft; return v ? 3 + v * 0.3 : -3 - b.sides[0].pokemonLeft * 0.3; } let v = 0; b.sides.forEach((s, k) => s.pokemon.forEach((p) => { if (!p.fainted) v += (k ? 1 : -1) * (0.4 + 0.6 * p.hp / p.maxhp - (p.status ? 0.08 : 0)); })); return v; };
function ensayo(R, que, hondo, semilla) {
  const z = clonar(R.b); z.prng.rng.seed = semilla.slice();
  const idx = R.curados.map((p) => R.b.sides[1].pokemon.indexOf(p)), Q = { b: z, modo: R.modo, reglas: R.reglas, restaurar: R.restaurar, curados: idx.map((i) => z.sides[1].pokemon[i]), ruido: R.ruido, hechos: [], ensayo: true };
  if (que === "restaurar") { if (!restaurarTodo(Q)) return -99; } else if (!z.choose("p2", que)) return -99;
  const fin = z.turn + hondo;
  if (z.sides[0].requestState && !z.sides[0].isChoiceDone() && !z.choose("p1", jugadaSuya(z, 0.25))) z.choose("p1", "default");
  let n = 0;
  while (!z.ended && z.turn < fin && n++ < 200) {
    if (z.sides[1].requestState && !z.sides[1].isChoiceDone()) turnoDeCintia(Q);
    if (z.ended) break;
    if (z.sides[0].requestState && !z.sides[0].isChoiceDone()) { if (!z.choose("p1", jugadaSuya(z, 0.15))) z.choose("p1", "default"); }
  }
  return R.reglas > 5 && !z.ended ? valeMesa(...enMesa(Q)) : cuenta(z);
}
const enMesa = (Q) => { const M = montaMesa(Q), s = mesaDe(M); for (const l of [0, 1]) if (s.i[l] < 0 || !(s.h[l][s.i[l]] > 0)) sacaMesa(M, s, l); return [M, s]; };
let ENS = { rondas: 12, hondo: 5, z: 1.5, min: 0.1 };
function opcionesDeCintia(R) {
  const b = R.b, s = b.sides[1], p = s.active[0], yo = b.sides[0].active[0], entra = s.requestState !== "switch";
  const rel = (k) => s.pokemon.map((x, i) => (x.fainted || x.isActive || seGuarda(b, x) ? 0 : { q: "switch " + (i + 1), v: yo && yo.hp > 0 ? duelo(b, x, yo, entra, true) : 0 })).filter(Boolean).sort((x, y) => y.v - x.v).slice(0, k).map((x) => x.q);
  if (!entra) return rel(5);
  // 28/12, solo el segundo rival: fuera los ataques que no hacen nada o se quedan en menos de la mitad que otro, salvo que rematen o peguen antes. Pensando elegía alguno y parecía tonto
  const act = s.activeRequest.active[0], da = b.nieve && yo && act.moves.length > 1 ? act.moves.map((m) => { const mv = b.dex.moves.get(m.id); return m.disabled || m.pp === 0 ? 0 : danoFino(b, p, yo, mv) * acierto(b, mv); }) : null;
  const mx = da ? Math.max(...da.map((d, i) => (b.dex.moves.get(act.moves[i].id).flags.recharge ? d / 2 : d))) : 0;
  const tonto = (i) => { if (!da) return false; const mv = b.dex.moves.get(act.moves[i].id); return mv.category !== "Status" && (da[i] <= 0 || (da[i] < mx * 0.5 && da[i] < yo.hp && !(mv.priority > 0))); };
  const o = act.moves.map((m, i) => (m.disabled || m.pp === 0 || tonto(i) ? 0 : "move " + (i + 1))).filter(Boolean);
  if (act.moves.length < 2) return o.length ? o : ["move 1"];
  if (R.restaurar > 0 && !R.curados.includes(p) && p.hp < p.maxhp * 0.6 && puedeCurar(p)) o.push("restaurar");
  if (!act.trapped && p.activeTurns > 1) o.push(...rel(2));
  return o;
}
// Reglas 6 (29/12): solo ensaya las que la mesa ya da por buenas (rapido.js), y las compara en pocos turnos. Así llega a una respuesta también en el móvil
const ENS6 = { rondas: 24, hondo: 3, top: 4, corte: 0.7, z: 0.8, min: 0.05, mesa: 0.35, primera: 3 };
function* pensar6(R) {
  const l = notasMesa(R, DIFICULTAD[R.modo].hondo || 2).slice(0, ENS6.top); if (!l.length) return yield decideCintia(R); const base = l[0]; yield base[0];
  let vivas = l.slice(1).filter((x) => base[1] - x[1] < ENS6.corte).map((x) => ({ q: x[0], antes: (x[1] - base[1]) * ENS6.mesa, d: [] })), mejor = base[0];
  for (let r = 0; r < ENS6.rondas && vivas.length; r++) {
    const sem = [azar16(), azar16(), azar16(), azar16()], vb = ensayo(R, base[0], ENS6.hondo, sem); yield null;
    for (const o of vivas) { o.d.push(ensayo(R, o.q, ENS6.hondo, sem) - vb); yield null; }
    if (r + 1 < ENS6.primera) continue;
    let top = 0; mejor = base[0]; vivas = vivas.filter((o) => { const n = o.d.length, m = o.d.reduce((a, x) => a + x, 0) / n, e = Math.sqrt(o.d.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, n - 1) / n), v = m + o.antes - ENS6.z * e; if (v > ENS6.min && v > top) { top = v; mejor = o.q; } return m + o.antes + 1.5 * e > ENS6.min; });
    yield mejor;
  }
}
// Ensaya cada jugada con la misma suerte para todas y solo deja la normal (base) si otra es claramente mejor. Va por rondas para poder cortar
function* pensar(R) {
  if (R.reglas > 5) return yield* pensar6(R);
  const base = decideCintia(R); let vivas = opcionesDeCintia(R).filter((q) => q !== base).map((q) => ({ q, d: [] }));
  const nota = (o) => { const n = o.d.length, m = o.d.reduce((a, x) => a + x, 0) / n, s = Math.sqrt(o.d.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, n - 1) / n); return { m, s }; };
  let mejor = base;
  for (let r = 0; r < ENS.rondas && vivas.length; r++) {
    const sem = [azar16(), azar16(), azar16(), azar16()], vb = ensayo(R, base, ENS.hondo, sem); yield null;
    for (const o of vivas) { o.d.push(ensayo(R, o.q, ENS.hondo, sem) - vb); yield null; }
    if (r < 3) continue;
    vivas = vivas.filter((o) => { const { m, s } = nota(o); return m + 1.2 * s > ENS.min; });
    let top = 0; mejor = base; for (const o of vivas) { const { m, s } = nota(o), v = m - ENS.z * s; if (m > ENS.min && v > top) { top = v; mejor = o.q; } }
    if (r >= 5) yield mejor;                           // a partir de aquí ya se puede usar, aunque siga afinando
  }
  yield mejor;
}
if (typeof importScripts === "function") {             // dentro del hilo
  let turno = 0, listo = null;
  const cede = new MessageChannel(), cola = []; cede.port1.onmessage = () => cola.shift()(); const respira = () => new Promise((ok) => { cola.push(ok); cede.port2.postMessage(0); });
  self.onmessage = async ({ data: x }) => {
    const mio = ++turno; if (!x) return;               // sin nada: para de pensar
    try {
      if (!listo) listo = (async () => { if (!x.guiones.some((g) => /contrincantes\.js/.test(g))) { const r = x.guiones.find((g) => /\/rapido\.js/.test(g)) || ""; x.guiones = ["contrincantes.js", "rival2_equipo.js", "rival3_equipo.js"].map((f) => r.replace("rapido.js", f)).concat(x.guiones); }      // 31/12: páginas abiertas desde antes de haber tres rivales
        importScripts(...x.guiones); SIM = await import(x.motor); })();
      await listo; if (mio !== turno) return;
      if (x.ev) { CONTRAS.ruta = { n: x.ev.n, equipo: () => ({ ruta: x.ev.eq }), estrella: x.ev.estrella }; DIFICULTAD.ruta = { ...DIFICULTAD.tope, cintia: "ruta", restaurar: x.ev.res || 0 }; }      // los eventos (eventos.js)
      const R = rehacerCombate(x.g);
      const t0 = performance.now();                    // como mucho 3 s por turno: que no caliente el móvil
      for (const que of pensar(R)) { if (que) self.postMessage({ id: x.id, que }); await respira(); if (mio !== turno || performance.now() - t0 > 3000) return; }
    } catch (e) { self.postMessage({ id: x.id, mal: String(e && e.message) }); }
  };
}
