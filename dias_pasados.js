// 30/12 (Pau): jugar en modo Renclot con el equipo de cualquier día anterior, contra el rival que quieras. No cuenta para el ranking, los puntos ni la racha:
// va por el mismo camino que «con el equipo de un amigo» (conSuEquipo). El equipo de cada día está en dias/pk/N.json, y solo cuando ya ha pasado.
const OTRODIA = { dia: 0, trae: {} };
const diasDeAntes = () => (DIA ? INDICE.filter((d) => d.dia < DIA.dia).sort((a, b) => b.dia - a.dia) : []);
const unDia = (n) => ({ pasado: true, dia: n, modo: conRival("tope"), codigo: String(n), de: "", n: 0, gano: false });
function traerDia(n) {
  if (!(n > 0 && n < DIA.dia)) return Promise.reject(new Error("día mal"));
  return OTRODIA.trae[n] || (OTRODIA.trae[n] = fetch(`dias/pk/${n}.json`).then(async (r) => { if (!r.ok) throw new Error("día mal"); const eq = (await r.json()).pk.map((x) => leerPK4(b64(x), 0)), d = INDICE.find((q) => q.dia === n); if (!d || eq.map((p) => p.especie).join() !== d.especies.join()) throw new Error("día mal"); return eq; }).catch((e) => { delete OTRODIA.trae[n]; throw e; }));
}
// Lo mejor que le has hecho a ese rival con el equipo de ese día, lo jugaras entonces o después
const claveAntes = (n, m) => `reto-cintia-otrodia-${m}-${n}`;
function mejorDeAntes(d, m = conRival("tope")) {
  const l = ((loMio().dias[d.fecha] || {})[m]) || {}, x = ALMACEN.getItem(claveAntes(d.dia, m)), y = ALMACEN.getItem(`reto-cintia-mejor-${d.fecha}-rapido-${m}`);
  return Math.max(-1, x === null ? -1 : +x, y === null ? -1 : +y, l.v || ALMACEN.getItem(`reto-cintia-gano-${d.fecha}-rapido-${m}`) === "1" ? 6 : l.m ?? -1);
}
function apuntaAntes(n) { const k = claveAntes(P.reto.dia, P.modo); const m = P.modo, ya = Math.max(0, mejorDeAntes(INDICE.find((q) => q.dia === P.reto.dia) || { dia: P.reto.dia, fecha: "" }, m)); if (n > +(ALMACEN.getItem(k) ?? -1)) ALMACEN.setItem(k, String(n)); if (n > ya) ganaPB("antes", 2 * (n - ya) + (n === 6 ? 15 : 0)); verAntes(); }
const sigueDia = (g) => !!(g && g.reto && g.reto.pasado && g.reto.dia === diaElegido() && g.modo === conRival("tope"));
// La tira: hoy a la derecha y, hacia la izquierda, los demás (el orden lo da premios.css con rtl). Con uno elegido se ve su equipo y el botón de siempre lo juega
function verAntes() {
  const l = diasDeAntes(), t = $("tira-dias"), o = $("otro-dia"), tope = RK("rmodo") === "tope", n = diaElegido(); t.hidden = !tope || !l.length; $("modo-que").hidden = !t.hidden; try { if (typeof MUNDI !== "undefined") MUNDI.hoyVan(); } catch (e) { /* el mapa aún se está montando: lo pinta él al acabar */ } o.hidden = !n; document.body.classList.toggle("otro-dia-si", !!n); if (t.hidden) return;
  const h = `<button type="button" data-dia="0" aria-pressed="${!n}">Hoy</button>` + l.map((x) => { const m = mejorDeAntes(x); return `<button type="button" data-dia="${x.dia}" aria-pressed="${x.dia === n}">Día ${x.dia}${m === 6 ? '<img src="img/platino/ball.png" alt=", ganado" width="16" height="16">' : ""}</button>`; }).join("");
  if (t.h !== h) { const x = t.scrollLeft; t.innerHTML = t.h = h; t.scrollLeft = x; }
  if (!n) return; const d = l.find((x) => x.dia === n), hizo = mejorDeAntes(d);
  o.innerHTML = `<div>${d.especies.map((e) => `<img src="${sprite(e)}" alt="${esc(typeof NOMBRES_ES === "object" ? NOMBRES_ES.pokemon[e] : "")}" width="80" height="80">`).join("")}</div><p>${hizo === 6 ? "Ya le ganaste con estos. " : hizo >= 0 ? `Tu mejor intento: ${hizo} de 6. ` : ""}No cuenta para el ranking.</p>`;
}
function eligeDia(n) { OTRODIA.dia = n; pintarIntentos(); $("ir-rapido-aviso").textContent = ""; const b = $("tira-dias").querySelector("[aria-pressed=true]"), t = $("tira-dias"); if (b) t.scrollTo({ left: b.offsetLeft - (t.clientWidth - b.offsetWidth) / 2, behavior: "smooth" }); const h = $("hoja"), baja = $("ir-rapido").getBoundingClientRect().bottom + 12 - h.getBoundingClientRect().bottom; if (n && baja > 0) h.scrollBy({ top: baja, behavior: "smooth" }); if (n) traerDia(n).then((eq) => eq.forEach((p) => { traerImg(spriteDe(p.especie, conRival("tope"))); traerImg(espaldaDe(p.especie, conRival("tope"))); }), () => {}); }
$("tira-dias").onclick = (e) => { const b = e.target.closest("[data-dia]"); if (!b) return; const n = +b.dataset.dia; if (n) contar("dia-pasado-elige"); eligeDia(n); const q = $("tira-dias").querySelector(`[data-dia="${n}"]`); if (q) q.focus({ preventScroll: true }); };
function juegaDia(n) {
  const g = combateGuardado(); if (sigueDia(g)) return seguirCombate();
  if (g && g.hechos.length && OTRODIA.avisado !== g.semilla + "") { OTRODIA.avisado = g.semilla + ""; $("ir-rapido-aviso").textContent = "Tienes otro combate a medias. Toca otra vez y lo das por perdido."; $("ir-rapido-aviso").scrollIntoView({ block: "nearest" }); return; }
  contar("dia-pasado"); empezarRapido(unDia(n));
}
// Desde el Muro, donde se ve el equipo de cada día
$("dias-lista").addEventListener("click", (e) => { const b = e.target.closest("[data-jugar-dia]"); if (!b) return; marcaModo(conRival("tope")); eligeDia(+b.dataset.jugarDia); $("rapido").scrollIntoView({ block: "start" }); });
if (DIA) pintarIntentos();
