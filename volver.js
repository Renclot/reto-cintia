// Reto Cintia · Volver (17/12, idea de Pau: que nada corte el ritmo). Entre combates, como mucho una línea y solo si hay algo nuevo; lo demás, al darle a «Salir».
const EN_APP = /Instagram|FBAN|FBAV|FB_IAB|musical_ly|TikTok/i.test(navigator.userAgent);      // el navegador de dentro de Instagram, Facebook o TikTok guarda lo suyo aparte
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
const unaVezHoy = (k) => { const c = "reto-cintia-hoy-" + k; if (ALMACEN.getItem(c) === hoy) return false; ALMACEN.setItem(c, hoy); return true; };
const cuantasHoy = () => { const [f, n] = (ALMACEN.getItem("reto-cintia-adios") || "").split("|"); return f === hoy ? +n : 0; };

// ---------- ropa ----------
const alcance = (c) => CATALOGO.s.map(([id]) => COSA.get("s" + id)).filter((o) => o.p > 0 && o.p <= c.saldo && !c.tiene("s" + o.id)).sort((a, b) => b.p - a.p);
function vestirse(x) {
  const o = COSA.get(x), c = miClub(); if (!c.tiene(x) && c.saldo < o.p) return false;
  if (!c.tiene(x)) apuntaClub("compra-" + x); ponerse(x); if (OBJETIVO === x) ponObjetivo(""); contar("club-compra-" + o.k);
  verClub(); if (RANKING.length) verRanking(); return true;
}
// En el cartel final: solo cuando le llega para algo más caro que lo último que se le ofreció. Si está ahorrando para otra cosa, nada.
function ofertaRopa() {
  const c = miClub(), meta = COSA.get(OBJETIVO), ya = Number(ALMACEN.getItem("reto-cintia-ofrecido") || 0), l = alcance(c);
  if (!l.length || (meta && !c.tiene(OBJETIVO) && c.saldo < meta.p)) return "";
  const suyo = meta && meta.k === "s" && l.includes(meta) ? meta : null, p = l[0].p; if (!suyo && p <= ya) return "";
  if (intentosHoy(claveLocal()) < 2 || !unaVezHoy("ropa-final")) return "";      // ni en el primer combate ni dos veces el mismo día (Pau, 17/12: nada intrusivo)
  const caros = l.filter((o) => o.p === p), o = suyo || caros[Math.floor(Math.random() * caros.length)];
  ALMACEN.setItem("reto-cintia-ofrecido", String(Math.max(ya, o.p)));
  return `<div class="r-oferta">${ent(+o.id, 1)}<p>Ya te llega para <b>${suNombre(o)}</b></p><button type="button" class="enlace" data-viste="s${o.id}" aria-label="Ponérmelo por ${o.p} PB">Ponérmelo (${o.p} PB)</button></div>`;
}

// La meta de un día que jugaste ha caído: una vez, en el cartel final
// 19/12 (Pau): al acabar una semana de Aleatorio, el campeón y el podio se enteran en su próximo combate (una vez)
function ofertaCampeon() {
  if (!VIVO) return "";      // solo con la foto fija del servidor: con la copia de reserva se podría felicitar a otro
  const c = miClub(), n = c.campeon * 1000 + c.podio, visto = +(ALMACEN.getItem("reto-cintia-campeon-visto") || 0); if (!n || n <= visto) return "";
  ALMACEN.setItem("reto-cintia-campeon-visto", String(n));
  return c.campeon && n - visto >= 1000 ? (([, s, quien]) => `<div class="r-oferta">${premioDibujo(s, 1)}<p><b>¡Campeón de la semana!</b> Te llevas ${teLlevas(s, quien)}${conCorona(idJugador()) ? ", el título «Campeón de la semana» y la corona junto a tu nombre hasta el domingo" : " y el título «Campeón de la semana»"}.</p><button type="button" class="enlace" data-viste="${premioClave(s)}">Ponérmelo</button></div>`)(premioSemana(ganadas1(idJugador()).sort().pop()))
    : `<div class="r-oferta sin"><p><b>Acabaste la semana en el podio.</b> Te llevas el título «En el podio».</p><button type="button" class="enlace" data-viste="t32">Ponérmelo</button></div>`;
}
function ofertaMeta() {
  const h = loMio().otros.filter((x) => x.startsWith("logro-hito-")).map((x) => +x.slice(11)).sort((x, y) => y - x)[0];      // 30/12: la última meta del total que te has llevado
  if (h >= 0 && h > Number(ALMACEN.getItem("reto-cintia-hito-visto") ?? -1)) {
    ALMACEN.setItem("reto-cintia-hito-visto", String(h)); const [[s], quien] = premioMeta(h);
    if (miClub().tiene("s" + s) && String(miClub().lleva.s) !== String(s)) return `<div class="r-oferta">${ent(s, 1)}<p>${miles(cifraMeta(h))} palizas entre todos. Te llevas ${aQuien(quien).replace(/^(a la |al |a los |a las |a )(.+)$/, "$1<b>$2</b>")}</p><button type="button" class="enlace" data-viste="s${s}">Ponérmelo</button></div>`;
  }
  const c = miClub(), vista = ALMACEN.getItem("reto-cintia-meta-vista") || "";
  const f = [...new Set([...Object.keys(loMio().dias), ...loMio().otros.filter((x) => x.startsWith("logro-meta-")).map((x) => x.slice(11))])].filter((x) => x > vista && x < METAS_DESDE && metaHecha(x) && premioDe(numDia(x))).sort().pop(); if (!f) return "";
  const [skins, quien] = premioDe(numDia(f)), s = skins[0]; if (!c.tiene("s" + s) || skins.includes(+c.lleva.s)) return "";
  ALMACEN.setItem("reto-cintia-meta-vista", f);
  return `<div class="r-oferta">${ent(s, 1)}<p>${miles(metaDe(f))} palizas entre todos. Te llevas ${aQuien(quien).replace(/^(a la |al |a los |a las |a )(.+)$/, "$1<b>$2</b>")}</p><button type="button" class="enlace" data-viste="s${s}">Ponérmelo</button></div>`;
}

// ---------- tres seguidas en modo Renclot: otro modo, una vez al día ----------
// Primero donde más se gana: el Día 6 ganó el 84 % en Llorón, el 25 % en Aleatorio y el 10 % en Normal
const OTROS_MODOS = [["aleatorio", "En Aleatorio te tocan seis distintos en cada combate, legendarios incluidos."], ["normal", "En Normal llevas este mismo equipo contra la Cintia del juego, que perdona más."]];
const OTROS_MODOS_2 = [["aleatorio", "En Aleatorio te tocan seis distintos en cada combate, legendarios incluidos."], ["normal", "En Normal es el Rojo del juego, tal cual. Tú vas con más nivel."]];
const OTROS_MODOS_3 = [["aleatorio", "En Aleatorio te tocan seis distintos en cada combate, legendarios incluidos."], ["normal", "En Normal es el Máximo del juego, tal cual. Tú vas con más nivel."]];
function contarSeguidas(gano) {
  if (baseDe(P.modo) !== "tope" || P.reto) return 0;
  const [f, n] = (ALMACEN.getItem("reto-cintia-seguidas" + (numRival(P.modo) > 1 ? numRival(P.modo) : "")) || "").split("|"), va = gano ? 0 : (f === hoy ? +n : 0) + 1;
  ALMACEN.setItem("reto-cintia-seguidas" + (numRival(P.modo) > 1 ? numRival(P.modo) : ""), `${hoy}|${va}`); return va;
}
function ofertaModo(n) {
  if (n < 3 || ALMACEN.getItem("reto-cintia-hoy-modo") === hoy) return "";
  const ya = loMio().dias[hoy] || {}, r = numRival(P.modo), o = [OTROS_MODOS, OTROS_MODOS_2, OTROS_MODOS_3][r - 1].map(([m, t]) => [claveRival(m, r), t]).find(([m]) => !ya[m]); if (!o || !unaVezHoy("modo")) return "";
  return `<div class="r-oferta sin"><p><b>Van ${n} derrotas seguidas. ¿Un respiro?</b>${o[1]}</p><button type="button" class="boton linea" data-prueba="${o[0]}">Probar el modo ${NOMBRE_CORTO[o[0]]}</button></div>`;
}
const ponModo = (m) => { marcaModo(m); pintarIntentos(); };
function tocaOferta(e) {
  const b = e.target.closest("[data-viste], [data-prueba], [data-abre-cuenta]"); if (!b) return;
  if (b.hasAttribute("data-abre-cuenta")) { const v = b.dataset.abreCuenta === "entrar" ? "entrar" : "crear"; contar("cuenta-desde-trofeos-" + v); return abreCuenta(v); }
  if (b.dataset.prueba) { contar("modo-otro"); ponModo(b.dataset.prueba); P.prueba = true; return empezarRapido(); }      // al salir vuelve a estar elegido el modo Renclot
  if (vestirse(b.dataset.viste)) { contar("vestir-final"); document.querySelectorAll(".r-premio > p:first-child span").forEach((x) => (x.textContent = x.textContent.replace(/Tienes .*/, `Te quedan ${miClub().saldo}.`))); b.parentElement.querySelector("p").textContent = "Puesto. Así sales en el combate y en el ranking."; b.remove(); }
}

// ---------- al darle a «Salir» ----------
const FIN_AVISO = "20261231";
function enlaceAviso() {                                // el calendario de Google, o el archivo que abre el de Apple
  if (IOS) return "equipo-nuevo.ics";
  const d = horaMadrid(proximoEquipo()).fecha.replace(/-/g, ""), q = new URLSearchParams({ action: "TEMPLATE", text: "Reto de Renclot: equipo nuevo", dates: `${d}T190000/${d}T191500`, ctz: "Europe/Madrid", recur: `RRULE:FREQ=DAILY;UNTIL=${FIN_AVISO}T180000Z`, details: WEB });
  return "https://calendar.google.com/calendar/render?" + q;
}
const AVISO_ABIERTO = false;                            // lo del calendario, guardado para más adelante (Pau, 17/12)
const hayAviso = () => AVISO_ABIERTO && horaCambio() === 19 && horaMadrid(proximoEquipo()).fecha.replace(/-/g, "") <= FIN_AVISO;
function siVuelves() { const r = miClub().racha; return `${cuandoHayEquipo()}${r.hechoHoy ? ` Vuelve y son ${r.seguidos + 1} días seguidos: +${PREMIO_RACHA[r.dia % 7]} PB.` : ""}`; }
const ADIOS = {
  ropa: {
    toca: (c) => !c.compradas && "01".includes(c.lleva.s) && alcance(c).length > 0,
    pinta(c) {
      const l = alcance(c).slice(0, 6); let elige = null;
      hojaAdios("Antes de irte, vístete", `Tienes ${miles(c.saldo)} PB. Elige skin y sales así en el ranking.`,
        `<div class="r-percha">${l.map((o) => `<button type="button" data-x="s${o.id}" aria-pressed="false">${ent(+o.id, 1)}<b>${o.n}</b><small>${o.p} PB</small></button>`).join("")}</div>`, "Ponérmelo", (b) => {
          if (!elige || !vestirse(elige)) return; contar("adios-si-ropa");
          cerrarRapido();
        });
      const si = $("r-adios-si"); si.disabled = true;
      $("r-hoja-dentro").querySelector(".r-percha").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; elige = b.dataset.x; si.disabled = false; si.textContent = `Ponérmelo por ${COSA.get(elige).p} PB`; for (const x of b.parentElement.children) x.setAttribute("aria-pressed", x === b); };
    },
  },
  cuenta: {
    toca: () => !!CUENTAS && !laCuenta() && !!nombreGuardado() && tieneAlgo(),
    pinta(c, titulo = "Que no se te pierda") {
      hojaAdios(titulo, EN_APP ? "Todo lo que has ganado está en el navegador de esta app. Si mañana entras desde otro sitio, empiezas de cero." : "Todo lo que has ganado está solo en este navegador. Con una cuenta lo tienes en cualquier móvil o PC.",
        `<div class="r-regalo">${ent(31, 2)}<p><b>Dúo guay</b>Solo lo llevan los que tienen cuenta. Nombre y contraseña, sin correo.</p></div>`, "Crear mi cuenta", () => { contar("adios-si-cuenta"); cerrarRapido(); setTimeout(() => abreCuenta("crear"), 60); });
    },
  },
  liga: {
    toca: () => !!CUENTAS && baseDe(P.modo) === "tope" && !P.reto && !laLiga(),
    pinta() {
      hojaAdios("¿Cuál de tus colegas aguanta más?", "Monta una liga y pásales el enlace. Cada día, el mismo equipo para todos y un ranking solo vuestro.", "", "Montar una liga", () => { contar("adios-si-liga"); cerrarRapido(); setTimeout(() => irALiga(true), 100); });
    },
  },
  aviso: {
    toca: () => hayAviso() && ALMACEN.getItem("reto-cintia-aviso") !== "1",
    pinta() {
      const h = horaAqui();
      hojaAdios(`Te espero ${h.cuando} a las ${h.corta}`, "¿Lo apuntas en tu calendario? Cada día a esa hora hay equipo nuevo. Queda puesto hasta fin de año.", "", "Apuntarlo", null, enlaceAviso());
      $("r-adios-si").addEventListener("click", () => { contar("adios-si-aviso"); ALMACEN.setItem("reto-cintia-aviso", "1"); });
    },
  },
};
function hojaAdios(titulo, texto, dentro, boton, f, enlace) {
  const d = $("r-hoja-dentro"); d.className = "r-adios";
  d.innerHTML = `<h2 tabindex="-1">${titulo}</h2><p>${texto}</p>${dentro}<p class="r-cuando">${siVuelves()}</p><div class="r-pie">${enlace ? `<a id="r-adios-si" class="boton oro" href="${esc(enlace)}" ${IOS ? "" : 'target="_blank" rel="noopener"'}>${boton}</a>` : `<button type="button" id="r-adios-si" class="boton oro">${boton}</button>`}<button type="button" id="r-adios-no" class="boton">Salir</button></div>`;
  if (f) $("r-adios-si").onclick = (e) => f(e.currentTarget);
  $("r-adios-no").onclick = cerrarRapido; d.scrollTop = 0; d.querySelector("h2").focus({ preventScroll: true });
}
// Una al día como mucho, y cada cosa dos veces en la vida: si ha dicho que no dos veces, no se insiste (Pau, 17/12: nada intrusivo). Va antes lo que menos se le ha enseñado.
const vecesAdios = (k) => Number(ALMACEN.getItem("reto-cintia-veces-" + k) || 0);
function salirFinal() {
  if (P.adios || !P.R || P.repe || cuantasHoy() >= 1) return cerrarRapido();
  const c = miClub(), k = ["aviso", "ropa", "cuenta", "liga"].filter((x) => vecesAdios(x) < 2 && ADIOS[x].toca(c)).sort((a, b) => (EN_APP ? (b === "cuenta") - (a === "cuenta") : 0) || vecesAdios(a) - vecesAdios(b))[0]; if (!k) return cerrarRapido();
  P.adios = true; unaVezHoy(k); ALMACEN.setItem("reto-cintia-veces-" + k, String(vecesAdios(k) + 1)); ALMACEN.setItem("reto-cintia-adios", `${hoy}|${cuantasHoy() + 1}`); contar("adios-" + k); ADIOS[k].pinta(c);
}
$("r-hoja").addEventListener("click", tocaOferta);
