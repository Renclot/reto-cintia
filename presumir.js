// Reto Cintia · Presumir (17/12): al acabar, por delante de cuántos vas hoy, tu resultado para pegarlo donde quieras y la racha de días.
const NUM_MINIMO = 30;                                  // con menos gente, un porcentaje no dice nada
// Lo mejor de hoy de cada uno en ese modo, sin ti: cuantos[k] = personas cuyo mejor intento es k (7 = le ha ganado)
function repartoHoy(modo) {
  const mejor = new Map(), yo = idJugador(), cuantosHay = Array(8).fill(0);
  for (const f of RANKING) {
    if (!f.rapido || f.modo !== modo || f.fecha !== hoy || !f.quien || f.quien === yo) continue;
    mejor.set(f.quien, Math.max(mejor.get(f.quien) ?? -1, f.evento === "victoria" ? 7 : f.tumbados));
  }
  for (const k of mejor.values()) if (k >= 0) cuantosHay[k]++;
  const total = cuantosHay.reduce((a, b) => a + b, 0);
  return { total, ganan: cuantosHay[7], pct: (n) => Math.floor(100 * cuantosHay.slice(0, n).reduce((a, b) => a + b, 0) / total) };
}
// Lo que se enseña y se comparte: lo mejor que llevas hoy en ese modo. Con el equipo de un colega, este combate.
function comoVas(gano, tumbados) {
  if (conSuEquipo()) return { gano, n: gano ? 6 : tumbados, intentos: intentosHoy(claveLocal()) };
  const ya = gano || ALMACEN.getItem(`reto-cintia-gano-${hoy}-${claveLocal()}`) === "1", d = ((loMio().dias[hoy] || {})[P.modo]) || {};
  return { gano: ya, n: ya ? 6 : Math.max(tumbados, Number(ALMACEN.getItem(claveMejor()) || 0)), intentos: ya && d.iv ? d.iv : intentosHoy(claveLocal()) };
}
function porDelante(v) {
  const m = P.modo, r = conSuEquipo() ? { total: 0 } : repartoHoy(m); if (r.total < NUM_MINIMO) return null;
  if (v.gano) {
    const somos = r.ganan + 1, de = r.total + 1; if (somos / de > 0.2) return null;
    return { grande: miles(somos), texto: `${somos === 1 ? "persona le ha ganado hoy, y eres tú. Han jugado" : "le habéis ganado hoy en modo " + NOMBRE_CORTO[m] + ". Lo han intentado"} ${miles(de)}.`, corto: somos === 1 ? "Hoy no le ha ganado nadie más" : `Solo le hemos ganado ${miles(somos)} de ${miles(de)} hoy` };
  }
  const p = r.pct(v.n);
  if (p >= 50) return { grande: `${p} %`, texto: `Llevas ${v.n} de 6: vas por delante del ${p} % de los que han jugado hoy en modo ${NOMBRE_CORTO[m]}.`, corto: `Por delante del ${p} % de hoy` };
  for (let k = v.n + 1; k < 7; k++) { const q = r.pct(k); if (q >= 25 && q >= p + 10) return { grande: `${v.n} de 6`, texto: `Túmbale a ${k} y pasas por delante del ${q} % de hoy.`, corto: "" }; }
  return null;
}
function textoPresumir(gano, tumbados, esteCombate) {
  const azar = alAzar(P.modo), v = esteCombate ? { gano, n: gano ? 6 : tumbados, intentos: 0 } : comoVas(gano, tumbados), p = esteCombate ? null : porDelante(v);
  const veces = v.gano && v.intentos === 1 ? ", a la primera" : v.intentos ? `, ${cuantos(v.intentos)}` : "";
  return [`Reto Cintia, día ${DIA.dia}${P.modo === "tope" ? "" : `, modo ${NOMBRE_CORTO[P.modo]}`}`,
    `${"🟣".repeat(v.n)}${"⚫".repeat(6 - v.n)} ${v.gano ? "Le he ganado" : `${v.n} de 6`}${veces}`, p && p.corto,
    esteCombate && azar ? "Te dejo mi mismo equipo. ¿Le ganas tú?" : azar ? "¿Le ganas tú?" : "Es el mismo equipo para todos. ¿Le ganas tú?"].filter(Boolean).join("\n") + "\n";
}
function cartelPresumir(gano, tumbados) {
  const v = comoVas(gano, tumbados), p = porDelante(v);
  return `<div class="r-presume">${p ? `<p><b>${p.grande}</b><span>${p.texto}</span></p>` : ""}<button type="button" class="boton linea" id="r-copiar">Copiar mi resultado</button></div>`;
}
async function copiarResultado(gano, tumbados) {
  const b = $("r-copiar"), v = comoVas(gano, tumbados), bien = await alPortapapeles(textoPresumir(gano, tumbados) + (alAzar(P.modo) ? WEB : enlaceReto(v.gano, v.n)), b);
  contar("resultado-copiar"); b.textContent = bien ? "Copiado. Pégalo donde quieras" : "Cópialo de aquí abajo";
}
// La racha, al acabar: en qué día vas y qué cae si vuelves
function cartelRacha() {
  const c = miClub(), r = c.racha; if (!r.hechoHoy) return `<p class="r-cuando">${cuandoHayEquipo()}</p>`;
  const sig = r.seguidos + 1, premio = r.seguidos < 3 && !c.tiene("s103") ? { en: 3 - r.seguidos, que: "León de Diamante y Maya de Perla, solo para los que vuelven", ver: ent(103, 1) + ent(104, 1) } : r.dia < 7 && !c.tiene("s95") ? { en: 7 - r.dia, que: "León y Maya de viaje", ver: ent(95, 1) + ent(96, 1) } : null;
  return `<div class="r-racha"><ol>${PREMIO_RACHA.map((_, k) => `<li>${k < r.dia ? ballDe(c.lleva.p) : `<img class="bola" src="img/platino/ball.png" alt="">`}</li>`).join("")}</ol>
    <p><b>${r.seguidos === 1 ? "Primer día de racha" : `Llevas ${r.seguidos} días seguidos`}</b>${cuandoHayEquipo()} Vuelve y son ${sig}: +${PREMIO_RACHA[r.dia % 7]} PB.</p>
    ${premio ? `<p class="r-racha-premio"><span>${premio.ver}</span>Te ${premio.en === 1 ? "falta 1 día" : `faltan ${premio.en} días`} para ${premio.que}.</p>` : ""}</div>`;
}
// En la portada, si vuelves
function rachaPortada() {
  const r = miClub().racha, p = document.querySelector(".jugar-ya > p:last-child"); if (!p) return;
  p.textContent = !r.seguidos ? "Sin instalar nada y sin cuenta." : r.hechoHoy ? (r.seguidos > 1 ? `Llevas ${r.seguidos} días seguidos. Hoy ya cuenta.` : "Hoy ya cuenta para tu racha.") : `Llevas ${r.seguidos} ${r.seguidos === 1 ? "día" : "días seguidos"}. Acaba un combate hoy y son ${r.seguidos + 1}.`;
}
if (DIA) rachaPortada();
