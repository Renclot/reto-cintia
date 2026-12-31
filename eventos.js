// Eventos de legendarios (30/12, Pau): un día suelto, un legendario con su equipo. Si le ganas ese día, te llevas su banda, su título y 100 PB, y ya no se consigue de otra forma.
// Se lucha con el equipo del día, las veces que quieras. No cuenta para el ranking, pero sí para las palizas. Las fechas, en config.js (eventos). El equipo (eventos/<id>.json) se sube el mismo día, para que no se vea antes.
"use strict";
const EVENTOS = {      // n: cómo se llama; q: quiénes salen en grande; t: la frase; e: al empezar; m: la música; en: dónde sale en el mapa
  darkrai: { en: ["sinnoh", 6, 122, "la Isla Lunanueva"], n: "Darkrai", q: "Darkrai", b: "darkrai", tit: "La noche de Darkrai", t: "Hoy no duerme nadie. Trae a los que dan mal sueño, y él sale el último.", m: "rojo" },
  aves: { en: ["johto", 307, 155, "las Islas Espuma"], n: "Las tres aves", q: "Articuno, Zapdos y Moltres", b: "aves", tit: "Tres pájaros de un tiro", t: "Las tres en el mismo equipo, y ninguna viene a posar para la foto.", m: "lider_kanto", ultima: "Zapdos", varios: 1 },
  lugia: { en: ["johto", 84, 117, "las Islas Remolino"], n: "Lugia", q: "Lugia", b: "lugia", tit: "Lugia ha subido a la superficie", t: "Aguanta más que un lunes. Llévate algo que pegue fuerte de verdad.", m: "lider_johto" },
  celebi: { en: ["johto", 118, 140, "el Encinar"], n: "Celebi", q: "Celebi", b: "encinar", tit: "Algo se mueve en el Encinar", t: "Muy mono todo hasta que sale el Ursaring.", m: "lider_johto" },
  kyogre: { en: ["hoenn", 205, 92, "la Cueva Ancestral"], n: "Kyogre", q: "Kyogre", b: "kyogre", tit: "Alerta por lluvias", t: "Va a llover, y mucho. Si traes uno de Fuego, mis condolencias.", m: "alto_hoenn" },
  groudon: { en: ["hoenn", 64, 40, "el Monte Cenizo"], n: "Groudon", q: "Groudon", b: "groudon", tit: "Ola de calor", t: "Cuarenta grados a la sombra, y no hay sombra.", m: "alto_hoenn" },
  jirachi: { en: ["hoenn", 217, 60, "Algaria"], n: "Jirachi", q: "Jirachi", b: "jirachi", tit: "Jirachi se ha despertado", t: "Pasa una vez cada mil años. Yo no lo dejaría para la siguiente.", m: "maximo" },
  shaymin: { en: ["sinnoh", 263, 98, "el Paraíso Floral"], n: "Shaymin", q: "Shaymin", b: "shaymin", tit: "El jardín de Shaymin", t: "Parece un erizo con flores. Ya me contarás luego.", m: "lider" },
  mewtwo: { en: ["johto", 338, 52, "la Cueva Celeste"], n: "Mewtwo", q: "Mewtwo", b: "mewtwo", tit: "Mewtwo no quiere visitas", t: "Lleva años solo en una cueva y se le nota en el carácter.", m: "rojo" },
  mew: { en: ["johto", 353, 120, "el puerto de Carmín"], n: "Mew", q: "Mew", b: "mew", tit: "Pues sí, estaba debajo del camión", t: "Todo el mundo decía que era mentira. Pues ahí lo tienes.", m: "lider_kanto" },
  hooh: { en: ["johto", 127, 62, "la Torre Campana"], n: "Ho-Oh", q: "Ho-Oh", b: "hooh", tit: "Ho-Oh vuelve a su torre", t: "Muy bonito el arcoíris. Lo que viene detrás ya quema un poco más.", m: "lider_johto" },
  perros: { en: ["johto", 113, 64, "la Torre Quemada"], n: "Los tres perros", q: "Raikou, Entei y Suicune", b: "perros", tit: "Los tres perros, sin correa", t: "Por una vez no salen corriendo. Casi que lo prefería.", m: "lider_johto", ultima: "Suicune", varios: 1 },
  rayquaza: { en: ["hoenn", 181, 99, "el Pilar Celeste"], n: "Rayquaza", q: "Rayquaza", b: "rayquaza", tit: "Rayquaza baja a poner orden", t: "Cuando los otros dos se pelean, baja él. Imagínate cómo viene.", m: "alto_hoenn" },
  regis: { en: ["hoenn", 98, 50, "las ruinas de Hoenn"], n: "Los tres regis", q: "Regirock, Regice y Registeel", b: "regis", tit: "Se han abierto las tres cuevas", t: "No hablan, no se mueven y no se caen. Trae paciencia.", m: "lider_hoenn", ultima: "Registeel", varios: 1 },
  deoxys: { en: ["hoenn", 117, 139, "la Isla Origen"], n: "Deoxys", q: "Deoxys", b: "deoxys", tit: "Ha caído algo del cielo", t: "Pega muchísimo y aguanta poquísimo. A ver quién pega antes.", m: "maximo" },
  lati: { en: ["hoenn", 170, 128, "la Isla del Sur"], n: "Latias y Latios", q: "Latias y Latios", b: "lati", tit: "Dos hermanos y ninguna prisa", t: "Vienen juntos, vuelan rapidísimo y se ríen de tus ataques de Tierra.", m: "lider_hoenn", ultima: "Latios", varios: 1 },
  dialga: { en: ["sinnoh", 122, 98, "la Columna Lanza"], n: "Dialga", q: "Dialga", b: "dialga", tit: "Se ha parado el tiempo", t: "Tienes todo el tiempo del mundo. Él también.", m: "alto" },
  palkia: { en: ["sinnoh", 122, 98, "la Columna Lanza"], n: "Palkia", q: "Palkia", b: "palkia", tit: "Aquí hay una grieta", t: "Ha abierto un agujero para venir. Espero que sepa cerrarlo.", m: "alto" },
  giratina: { en: ["sinnoh", 150, 130, "la Cueva Retorno"], n: "Giratina", q: "Giratina", b: "giratina", tit: "Todo está del revés", t: "Lo echaron de casa por violento. Yo solo te aviso.", m: "alto" },
  lagos: { en: ["sinnoh", 185, 169, "el Lago Valor", 1], n: "Los tres de los lagos", q: "Uxie, Mesprit y Azelf", b: "lagos", tit: "Han salido los tres del lago", t: "Uno sabe mucho, otra siente mucho y el tercero pega mucho.", m: "lider", ultima: "Azelf", varios: 1 },
  cresselia: { en: ["sinnoh", 6, 122, "la Isla Plenilunio"], n: "Cresselia", q: "Cresselia", b: "cresselia", tit: "La noche buena de Cresselia", t: "Quita las pesadillas. Las tuyas con este combate, no.", m: "lider" },
  manaphy: { en: ["sinnoh", 228, 212, "el mar de Sinnoh"], n: "Manaphy", q: "Manaphy", b: "manaphy", tit: "Manaphy ha venido con la marea", t: "Es una monada. Le ha dado igual a todos los que ha tumbado.", m: "lider" },
  heatran: { en: ["sinnoh", 192, 40, "el Monte Dureza", 1], n: "Heatran", q: "Heatran", b: "heatran", tit: "El Monte Dureza está que arde", t: "Vive en un volcán y sube por las paredes. Literal.", m: "alto" },
  regigigas: { en: ["sinnoh", 111, 28, "el Templo de Puntaneva", 1], n: "Regigigas", q: "Regigigas", b: "regigigas", tit: "Han despertado a Regigigas", t: "Tarda cinco turnos en despejarse. No le dejes llegar al sexto.", m: "alto" },
};
const EVENTO = (() => {
const LLAVE = "reto-evento", foto = (id, k) => `img/eventos/${id}_${k}.png`, equipos = {};
const PRUEBA = EN_CASA && EVENTOS[new URLSearchParams(location.search).get("evento")] ? new URLSearchParams(location.search).get("evento") : "";      // ?evento=darkrai, solo en mi ordenador o en el wifi de casa
const deHoy = () => { if (PRUEBA) return PRUEBA; const x = hoy && (CONFIG.eventos || []).find(([f]) => f === hoy); return x && EVENTOS[x[1]] ? x[1] : ""; };
const vacio = (id) => ({ id, f: hoy, n: 0, mejor: 0, gano: false, comb: null });
const lee = (id) => { try { const e = JSON.parse(ALMACEN.getItem(LLAVE)); return e && e.id === id && e.f === hoy ? e : vacio(id); } catch (x) { return vacio(id); } }, graba = (e) => ALMACEN.setItem(LLAVE, JSON.stringify(e));
const trae = (id) => equipos[id] || (equipos[id] = fresco(`eventos/${id}.json`).then((r) => { if (!r.ok) throw new Error("evento"); return r.json(); }).catch((e) => { delete equipos[id]; throw e; }));
const tengo = (id) => miClub().logros.has("ev-" + id);
function pon(id, eq) {
  const v = EVENTOS[id], ult = v.ultima || NOMBRES_ES.pokemon[eq[eq.length - 1].especie];
  CONTRAS.ruta = { n: v.n, equipo: () => ({ ruta: eq }), musica: v.m, banda: foto(id, "sala"), grande: foto(id, "vs"), vs: foto(id, "vs"), pie: foto(id, "vs"), cara: foto(id, "cara"), sala: foto(id, "sala"), sueloElla: foto(id, "ella"), sueloYo: foto(id, "yo"), clima: "", seis: eq.map((p) => p.especie), peligro: ult, estrella: ult, eqEv: eq, entra: `¡${v.n} ${v.varios ? "no te dejan" : "no te deja"} pasar!`, cae: `¡Has derrotado a ${/^L[ao]s /.test(v.n) ? v.n[0].toLowerCase() + v.n.slice(1) : v.n}!`, carta: "", color: "🟡" };
  DIFICULTAD.ruta = { ...DIFICULTAD.tope, cintia: "ruta", restaurar: 0 };      // 30/12 (Pau): tan difícil como Renclot. Misma cabeza y ensayando jugadas; sin Restaurar Todo, que es un Pokémon salvaje
}
let E = null, fin = null;
async function lucha() {
  if (P.cargando) return; const id = deHoy(); if (!id) return cierra(); SON.abrir(); nombreSiFalta(); const vez = cargando(true, ""), avisa = (t) => { const a = $("ev-aviso"); if (a) a.textContent = t; }, b0 = $("ev-ir"); if (b0) b0.disabled = true; avisa("Un momento…");
  try {
    const [suyo, mio] = await Promise.all([trae(id), traerEquipo("tope"), motorConTope()]); if (P.vez !== vez) return; pon(id, suyo); E = lee(id); const sigue = E.comb && E.comb.hechos.length, eq = E.comb ? E.comb.eq : mio;
    const R = E.comb ? rehacerCombate({ ...E.comb, modo: "ruta" }) : crearCombate(eq, "ruta"); R.ruta = R.hg = true; R.ev = id;
    if (!E.comb) { E.comb = { eq, semilla: R.semilla, reglas: R.reglas, hechos: [], huella: huella(R) }; E.n++; graba(E); contar("evento-lucha-" + id); }
    Object.assign(P, { modo: "ruta", reto: null, sorteo: null, eq, equipo: eq.map((p) => ({ n: p.mote, especie: p.especie, t: [], ataques: p.ataques.map((a) => NOMBRES_ES.ataques[a] || "") })), R, guardado: null, ver: {}, visto: {}, ocupado: true, clima: null, campo: null, roto: false }); ponerClima();
    if (sigue) { P.callado = true; for (const l of novedades(R)) { alDia(l, frase(l)); mirarHabilidad(l); if (l[0] === "move") apuntarVisto(l[1], l[2]); } P.callado = false; }
    const C = CONTRAS.ruta; await Promise.all([traerSprites(R), Promise.race([Promise.all([C.vs, C.sala, C.sueloElla, C.sueloYo].map((u) => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); })), new Promise((ok) => setTimeout(ok, 2500))])]); if (P.R !== R) return; avisa(""); cierra();
    if (!sigue) return void abrirRapido();
    abrirPantalla(2); ponerClima(); $("r-texto").textContent = "Vuelves justo donde lo dejaste."; ponerBolas(); pintarBotones(); bloquear();
    for (const [i, s] of R.b.sides.entries()) { const p = s.active[0], L = "p" + (i + 1); if (!await ponerPoke(L, p.species.num, { nombre: p.name, nivel: p.level, sexo: p.gender, ps: p.hp, max: p.maxhp, estado: p.fainted ? "" : p.status, tipos: p.getTypes() })) return; if (p.fainted) $(i ? "r-ella" : "r-yo").classList.add("vacia"); }
    await espera(900); if (P.R === R) pedirJugada();
  } catch (e) {
    console.error(e); P.callado = false; if (P.vez !== vez) return; const mal = /guardado/.test(e.message); if (mal && E) suelta(); if (!$("r-juego").hidden) cerrarRapido(); else P.R = null; abre();
    if ($("ev-aviso")) $("ev-aviso").textContent = mal ? "Ese combate ya no se puede recuperar. Empiézalo otra vez." : "No se ha podido cargar. Mira tu conexión y prueba otra vez.";
  } finally { cargando(false); const b = $("ev-ir"); if (b) b.disabled = false; }
}
function otra(R) { const g = E && lee(E.id); if (!E || g && g.comb && String(g.comb.semilla) === String(R.semilla) && g.comb.hechos.length === R.hechos.length - (R.sobra || 0)) return false; cerrarRapido(); abre(); const a = $("ev-aviso"); if (a) a.textContent = "Este combate lo has seguido en otra pestaña. Aquí tienes cómo está ahora."; return true; }      // en dos pestañas manda la última
function guarda(R) { if (!E || !E.comb) return; Object.assign(E.comb, { hechos: R.hechos.slice(), huella: huella(R) }); graba(E); }
function suelta() { if (E) { E.comb = null; graba(E); } }
// Se apunta en cuanto se sabe: cerrar la página en el último golpe no te quita la banda
function final(R) {
  if (!E || !E.comb) return; const gano = R.b.winner === "Tú", n = 6 - R.b.sides[1].pokemonLeft, id = R.ev, ya = tengo(id); E.comb = null; const suma = 3 * Math.max(0, n - E.mejor); E.mejor = Math.max(E.mejor, n); E.gano = E.gano || gano; graba(E); sumaPartida(); if (gano) contar("evento-gana-" + id);
  const antes = miClub().puntos; ganaPB("evento", suma); const logros = gano && !ya ? logrosAparte(["ev-" + id]) : []; fin = { id, gano, n, ya, logros, vivos: R.b.sides[0].pokemonLeft, pb: miClub().puntos - antes };
}
const premio = (id) => { const v = EVENTOS[id], t = premiosDe("ev-" + id).find((o) => o.k === "t"); return `<div class="ev-premio"><i class="ev-banda" style="${banda(v.b)}"></i><p><b>${COSA.get("b" + v.b).n}</b><small>Banda</small></p><p>${t ? `<em class="tplaca pl${rareza(t.id)}">${t.n}</em>` : ""}<small>Título</small></p></div>`; };
function cartel(gano) {
  const d = $("r-hoja-dentro"), { id, n, ya, logros, vivos, pb } = fin, v = EVENTOS[id]; d.className = "ru-final ev-final" + (gano ? "" : " mal");
  d.innerHTML = `<div class="ev-escena" style="background-image:url(${foto(id, "sala")})"><img src="${foto(id, "vs")}" alt="${v.q}" class="${gano ? "cae" : ""}"></div>${gano ? `<h2>¡${v.varios ? "Han caído" : "Ha caído"}!</h2><p>Le has ganado a <b>${v.q}</b> con ${vivos} en pie.${ya ? ` Su banda ya era tuya.` : ` Te llevas todo esto y ${pb} PB:`}</p>${premio(id)}` : `<h2>${n} de 6</h2><p>${n === 5 ? "Por uno. Qué rabia." : n > 2 ? "No ibas mal." : `${v.q} ${v.varios ? "siguen" : "sigue"} ahí, tan ${v.varios ? "tranquilos" : "tranquilo"}.`} Puedes volver las veces que quieras hasta que cambie el día.</p>`}${!gano || ya ? lineaPB(pb) : ""}
    <div class="ru-pie">${gano ? `${ya ? "" : '<button type="button" class="boton oro" data-ev="ponme">Ponerme la banda y el título</button>'}<button type="button" class="boton" data-ev="comparte">Contárselo a alguien</button>` : '<button type="button" class="boton oro" data-ev="otra">Otra vez</button>'}<button type="button" class="enlace" data-ev="fuera">Salir</button></div>${medallas(logros.filter((l) => l.id !== "ev-" + id))}`;
  d.onclick = (e) => { const b = e.target.closest("[data-ev]"), q = b && b.dataset.ev; if (!q) return; if (q === "comparte") return comparte(id); if (q === "ponme") { ponerse("b" + v.b, "t" + premiosDe("ev-" + id).find((o) => o.k === "t").id); verClub(); b.textContent = "Puesto. Así te ven todos"; b.disabled = true; return; } d.onclick = null; cerrarRapido(); boton(); if (q === "otra") setTimeout(lucha, 120); };
  P.hoja = 0; $("r-hoja").hidden = false; detras(true); d.scrollTop = 0; d.querySelector(".boton").focus({ preventScroll: true }); d.style.pointerEvents = "none"; setTimeout(() => (d.style.pointerEvents = ""), 450);
}
const comparte = (id) => compartir(`Le he ganado a ${EVENTOS[id].q} en el reto de Renclot y me he llevado su banda. Solo se puede hoy: `, WEB, null, "evento-comparte");
function sal() { if (P.R && P.R.b.ended) { cerrarRapido(); return boton(); } dialogoRapido("¿Lo dejas aquí?", "Se guarda este turno, pero solo hasta que cambie el día.", [["Seguir jugando", "oro", () => {}], ["Guardar y salir", "guarda", () => { cerrarRapido(); boton(); }]]); P.alCerrar = cerrarHoja; }
// ---------- en la página: una sola entrada, y solo el día que toca ----------
function boton() {
  if (typeof MUNDI !== "undefined") MUNDI.evento(); const id = deHoy(); let b = $("ir-evento"); if (!id) { if (b) b.remove(); return; } const v = EVENTOS[id], e = lee(id);
  if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "ir-evento"; b.className = "ir-evento"; b.onclick = abre; $("hoja").querySelector("[data-hoja=jugar] .rival-abierto").prepend(b); }
  const h = `<img src="${foto(id, "vs")}" alt=""><span><small>Solo hoy, en ${v.en[3]}</small><b>${v.tit}</b><em>${tengo(id) ? "Ya tienes su banda" : e.comb && e.comb.hechos.length ? "Tienes el combate a medias" : e.mejor ? `Le has tumbado ${e.mejor} de 6` : "Gánale y llévate su banda"}</em></span>`; if (b.h !== h) { b.innerHTML = b.h = h; b.style.backgroundImage = `url(${foto(id, "sala")})`; }
}
const cierra = () => { const d = $("evento"); if (d && d.open) d.close(); };
function abre() {
  const id = deHoy(); if (!id) return; const v = EVENTOS[id], e = lee(id), a = tengo(id); let d = $("evento"); if (!d) { d = document.createElement("dialog"); d.id = "evento"; d.className = "r-pide evento"; document.body.append(d); d.onclick = (x) => { if (x.target === d || x.target.closest("[data-cierra]")) d.close(); else if (x.target.closest("#ev-ir")) lucha(); }; }
  const m = $("cuenta").textContent.replace("Equipo nuevo en", "Se va en"); contar("evento-abre-" + id);
  d.innerHTML = `<div class="ev-escena" style="background-image:url(${foto(id, "sala")})"><img src="${foto(id, "vs")}" alt="${v.q}"><button type="button" class="ev-x" data-cierra aria-label="Cerrar">Cerrar</button></div><div class="ev-dentro"><h2>${v.tit}</h2><p>${v.t}</p><h3>${a ? "Ya es tuyo" : "Si le ganas hoy, te llevas"}</h3>${premio(id)}<p class="ev-nota">${a ? "" : "Solo se consigue el día del evento. "}Juegas con mi equipo de hoy, las veces que quieras. ${/Se va en/.test(m) ? m + "." : ""}</p><button type="button" id="ev-ir" class="boton oro">${e.comb && e.comb.hechos.length ? "Seguir el combate" : a ? "Otra vez, por gusto" : e.n ? "Otra vez" : "Luchar"}</button><p class="ev-nota">${e.mejor && !a ? `Tu mejor intento: ${e.mejor} de 6.` : ""}</p><p id="ev-aviso" class="aviso-carga" role="status"></p></div>`;
  if (!d.open) d.showModal(); trae(id).then((eq) => eq.forEach((p) => traerImg(spriteDe(p.especie, "tope2"))), () => {}); d.scrollTop = 0;
}
document.addEventListener("DOMContentLoaded", () => { boton(); setInterval(boton, 20000); });
return { boton, abre, otra, guarda, suelta, final, cartel, sal, deHoy, campeon: () => true, donde: () => "Evento de hoy" };
})();
// Quién lleva este combate: La Ruta o un evento
const deRuta = (R) => (R.ev ? EVENTO : RUTA);
