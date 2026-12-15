// Reto Cintia · combate rápido: pantalla, textos en español y resultado. El motor está en rapido.js.
"use strict";

const P = { R: null, modo: "tope", equipo: null, ocupado: false, rapida: localStorage.getItem("reto-cintia-rapida") === "1", saltar: null, empezado: false, hoja: 0, ver: {} };
const TIPO_ES = { Normal: "Normal", Fire: "Fuego", Water: "Agua", Electric: "Eléctrico", Grass: "Planta", Ice: "Hielo", Fighting: "Lucha", Poison: "Veneno", Ground: "Tierra",
  Flying: "Volador", Psychic: "Psíquico", Bug: "Bicho", Rock: "Roca", Ghost: "Fantasma", Dragon: "Dragón", Dark: "Siniestro", Steel: "Acero", "???": "???" };
const ESTADO_ES = { par: "PAR", brn: "QUE", psn: "ENV", tox: "ENV", slp: "DOR", frz: "CON" };
const STAT_ES = { atk: "el Ataque", def: "la Defensa", spa: "el At. Especial", spd: "la Def. Especial", spe: "la Velocidad", accuracy: "la Precisión", evasion: "la Evasión" };
const CLASE_ES = { Physical: "Físico", Special: "Especial", Status: "Estado" };
const spriteEspalda = (e) => sprite(e).replace("/platinum/", "/platinum/back/");
const mayus = (t) => t[0].toUpperCase() + t.slice(1);

// ---------- textos ----------
const lado = (id) => (id || "").slice(0, 2);
const nom = (id) => { const n = (id || "").replace(/^p\d\w?: /, ""); return lado(id) === "p2" ? `${n} enemigo` : n; };
const el = (id) => (lado(id) === "p2" ? "el " : "") + nom(id);
const El = (id) => (lado(id) === "p2" ? "El " : "") + nom(id);
const de = (id) => (lado(id) === "p2" ? "del " : "de ") + nom(id);
const a = (id) => (lado(id) === "p2" ? "al " : "a ") + nom(id);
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
function frase(l) {
  const [k, x, y] = l;
  const desde = (l.find((z) => z.startsWith("[from]")) || "").slice(6).trim(), of = (l.find((z) => z.startsWith("[of]")) || "").slice(4).trim();
  if (l.includes("[silent]")) return "";
  const hab = desde.startsWith("ability") ? ` (${efecto(desde)})` : "", ef = (y || "").replace(/^(move|ability|item): ?/, "");
  switch (k) {
    case "switch": case "drag": return lado(x) === "p1" ? `¡Adelante, ${nom(x)}!` : `¡Cintia saca a ${nom(x).replace(" enemigo", "")}!`;
    case "move": return `¡${El(x)} usó ${efecto(y)}!`;
    case "faint": return `¡${El(x)} se ha debilitado!`;
    case "restaurar": return "¡Cintia usó Restaurar Todo!";
    case "-supereffective": return "¡Es supereficaz!";
    case "-resisted": return "No es muy eficaz…";
    case "-crit": return "¡Un golpe crítico!";
    case "-miss": return /^p\d/.test(y || "") ? `¡${El(y)} lo ha esquivado!` : `¡El ataque ${de(x)} ha fallado!`;
    case "-immune": return `No afecta ${a(x)}…${hab}`;
    case "-fail": return /^unboost/.test(y || "") ? `Las características ${de(x)} no bajan.` : "Pero ha fallado…";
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
    case "-status": return { par: `¡${El(x)} está paralizado! Quizá no se pueda mover.`, brn: `¡${El(x)} se ha quemado!`, psn: `¡${El(x)} se ha envenenado!`,
      tox: `¡${El(x)} se ha envenenado gravemente!`, slp: `¡${El(x)} se ha dormido!`, frz: `¡${El(x)} se ha congelado!` }[y] || "";
    case "-curestatus": return { slp: `¡${El(x)} se ha despertado!`, frz: `¡${El(x)} ya no está congelado!` }[y] || `${El(x)} se ha curado.`;
    case "-cureteam": return "¡El equipo se ha curado!";
    case "cant": return { par: `¡${El(x)} está paralizado! ¡No se puede mover!`, slp: `${El(x)} está dormido como un tronco.`, frz: `¡${El(x)} está congelado!`,
      flinch: `¡${El(x)} ha retrocedido!`, recharge: `${El(x)} necesita descansar.`, Attract: `¡El enamoramiento no deja atacar ${a(x)}!`, nopp: "¡No quedan PP!",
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
      return CLIMA[x] ? (l.includes("[upkeep]") ? CLIMA[x][1] : CLIMA[x][0] + hab) : "";
    }
    case "-ability": return desde ? `¡${El(x)} tiene ahora ${efecto("ability:" + y)}!` : `${El(x)}: ¡${efecto("ability:" + y)}!`;
    case "-item": return `${of ? El(of) + " ve que " + el(x) : El(x)} lleva ${efecto("item:" + y)}.`;
    case "-enditem": return l.includes("[eat]") ? `¡${El(x)} se ha comido su ${efecto("item:" + y)}!` : `¡${El(x)} se ha quedado sin ${efecto("item:" + y)}!`;
    case "-start":
      if (ef === "confusion") return `¡${El(x)} está confuso!`;
      if (ef === "typechange") return `${El(x)} es ahora de tipo ${(l[3] || "").split("/").map((t) => TIPO_ES[t] || t).join("/")}${hab}.`;
      if (ef === "Attract") return `¡${El(x)} se ha enamorado!`;
      if (ef === "Substitute") return `¡${El(x)} ha creado un sustituto!`;
      if (ef === "Leech Seed") return `¡${El(x)} tiene drenadoras!`;
      if (ef === "Encore") return `¡${El(x)} tiene que repetir ataque!`;
      if (ef === "Disable") return `¡${El(x)} no puede usar ${efecto(l[3])}!`;
      if (/^perish/.test(ef)) return `A ${nom(x)} le quedan ${ef.slice(6)} turnos.`;
      return `${El(x)}: ${efecto(y)}.`;
    case "-end": return ef === "confusion" ? `${El(x)} ya no está confuso.` : ef === "Substitute" ? `¡El sustituto ${de(x)} se ha roto!` : `${El(x)} se ha librado de ${efecto(y)}.`;
    case "-activate":
      if (ef === "confusion") return `${El(x)} está confuso…`;
      if (ef === "Attract") return `${El(x)} está enamorado…`;
      if (ef === "Protect" || ef === "Detect") return `¡${El(x)} se ha protegido!`;
      if (ef === "Substitute") return "¡El sustituto se lleva el golpe!";
      if (ef === "Forewarn") return `${El(x)} se huele ${efecto(l[3])} (${efecto(y)}).`;
      return `${El(x)}: ${efecto(y)}.`;
    case "-singleturn": return /Protect|Detect/.test(y) ? `${El(x)} se protege.` : `${El(x)}: ${efecto(y)}.`;
    case "-singlemove": return `${El(x)}: ${efecto(y)}.`;
    case "-prepare": return `¡${El(x)} se prepara para ${efecto(y)}!`;
    case "-sidestart": return `${efecto(y)} protege ${lado(x) === "p1" ? "a tu equipo" : "al equipo de Cintia"}.`;
    case "-sideend": return `Se acaba ${efecto(y)}.`;
    case "-fieldstart": return `¡${efecto(x)}!`;
    case "-fieldend": return `Se acaba ${efecto(x)}.`;
    case "-transform": return `¡${El(x)} se ha transformado en ${nom(y).replace(" enemigo", "")}!`;
    case "-nothing": return "¡Pero no pasa nada!";
    default: return "";
  }
}

// ---------- animación ----------
const espera = (ms) => new Promise((ok) => {           // un toque en la pantalla salta la espera
  const fin = () => { clearTimeout(t); P.saltar = null; ok(); };
  const t = setTimeout(fin, P.rapida ? ms * 0.45 : ms);
  P.saltar = fin;
});
const IMGS = new Map();                                 // se guardan para que no se vuelvan a bajar a mitad de combate
function traerImg(src) {
  if (!IMGS.has(src)) IMGS.set(src, new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { IMGS.delete(src); ok(null); }; i.src = src; }));
  return Promise.race([IMGS.get(src), new Promise((ok) => setTimeout(ok, 4000, null))]);
}
const caja = (id) => $(lado(id) === "p1" ? "r-yo" : "r-ella");
function ponerPS(l, ps, max, estado) {
  const c = caja(l), por = max ? ps / max * 100 : 0, b = c.querySelector(".ps i");
  b.style.width = por + "%"; b.className = por > 50 ? "" : por > 20 ? "medio" : "poco";
  c.querySelector(".ps-num").textContent = l === "p1" ? `${ps}/${max}` : "";
  if (estado !== undefined) { const e = c.querySelector(".estado-poke"); e.textContent = ESTADO_ES[estado] || ""; e.className = "estado-poke " + (estado || ""); }
  P.ver[l] = { ps, max };
}
const leerPS = (t) => {
  const [v, estado] = (t || "0").split(" "), [x, m] = v.split("/").map(Number);
  return { ps: x || 0, max: m || 0, estado: estado === "fnt" ? "" : estado || "" };
};
function ponerBolas() {
  [["r-bolas-yo", 0], ["r-bolas-ella", 1]].forEach(([id, k]) => {
    const pk = P.R.b.sides[k].pokemon, vivos = pk.filter((p) => !p.fainted).length;
    $(id).innerHTML = pk.map((_, i) => `<img src="img/pokeball.png" alt="" class="${i < vivos ? "" : "fuera"}">`).join("");
    $(id).setAttribute("aria-label", `${k ? "Cintia" : "Tú"}: quedan ${vivos}`);
  });
}
async function mostrar(lineas) {
  const R = P.R;
  for (const l of lineas) {
    if (P.R !== R) return;
    const [k, x, y, z] = l, t = frase(l), mia = lado(x) === "p1", L = lado(x);
    if (k === "switch" || k === "drag") {
      const [esp, nv] = y.split(", "), p = leerPS(z), c = caja(x), im = c.querySelector(".sprite"), e = R.b.dex.species.get(esp).num, src = mia ? spriteEspalda(e) : sprite(e);
      im.classList.add("fuera"); $("r-texto").textContent = t;
      await traerImg(src);
      if (P.R !== R) return;
      im.src = src; im.alt = nom(x);
      c.querySelector(".nombre").textContent = nom(x).replace(" enemigo", "");
      c.querySelector(".nivel").textContent = "Nv " + (/^L\d/.test(nv || "") ? nv.slice(1) : 100);
      const sexo = /, F/.test(y) ? "♀" : /, M/.test(y) ? "♂" : "", s = c.querySelector(".sexo");
      s.textContent = sexo; s.className = "sexo " + (sexo === "♀" ? "f" : "m");
      ponerPS(L, p.ps, p.max, p.estado);
      c.classList.remove("vacia"); im.classList.remove("fuera", "ko");
      await espera(900); continue;
    }
    if (t) $("r-texto").textContent = t;
    if (k === "move") {
      const im = caja(x).querySelector(".sprite");
      im.classList.add(mia ? "pega-yo" : "pega-ella"); setTimeout(() => im.classList.remove("pega-yo", "pega-ella"), 260);
      await espera(850);
    } else if (k === "-damage" || k === "-heal" || k === "-sethp") {
      const p = leerPS(y);
      if (k === "-damage") { const im = caja(x).querySelector(".sprite"); im.classList.add("dano"); setTimeout(() => im.classList.remove("dano"), 420); }
      ponerPS(L, p.ps, p.max || P.ver[L].max, p.ps ? p.estado : undefined);
      await espera(t ? 1050 : 750);
    } else if (k === "faint") {
      caja(x).querySelector(".sprite").classList.add("ko");
      await espera(1100);
    } else {
      const enCampo = /^p\d\w:/.test(x || "") && P.ver[L] && P.ver[L].max;
      if (k === "-status" && enCampo) ponerPS(L, P.ver[L].ps, P.ver[L].max, y);
      if (k === "-curestatus" && enCampo) ponerPS(L, P.ver[L].ps, P.ver[L].max, "");
      if (k === "-transform") { const e = R.b.dex.species.get((R.b.sides[mia ? 0 : 1].active[0] || {}).species).num; if (e) caja(x).querySelector(".sprite").src = mia ? spriteEspalda(e) : sprite(e); }
      if (t) await espera(950);
    }
  }
}

// ---------- botones ----------
const barra = (p) => { const v = p.hp / p.maxhp * 100; return `<span class="ps"><i class="${v > 50 ? "" : v > 20 ? "medio" : "poco"}" style="width:${v}%"></i></span>`; };
const nombreAtaque = (mv) => NOMBRES_ES.ataques[mv.num] || mv.name;
function pintarBotones() {
  const { b } = P.R, s = b.sides[0], act = s.active[0], pet = s.activeRequest, cambio = s.requestState === "switch";
  const ops = !cambio && pet && pet.active ? pet.active[0].moves : [];
  $("r-ataques").innerHTML = cambio ? '<p class="r-elige">¿A quién sacas?</p>' : ops.map((m, i) => {
    const mv = b.dex.moves.get(m.id), sl = act.moveSlots.find((q) => q.id === m.id), descansa = m.id === "recharge";
    return `<button data-mov="${i + 1}" class="t-${mv.type.toLowerCase()}" ${m.disabled ? "disabled" : ""}><b>${descansa ? "Descansar" : nombreAtaque(mv)}</b>
      <small><span>${descansa ? "" : TIPO_ES[mv.type]}</span>${sl ? `<span>PP ${sl.pp}/${sl.maxpp}</span>` : ""}</small></button>`;
  }).join("");
  $("r-equipo").innerHTML = s.pokemon.map((p, i) => `<button data-poke="${p.name}" data-n="${i + 1}" class="${p.fainted ? "caido" : p.isActive ? "activo" : ""}"
    aria-label="${esc(p.name)}, ${p.fainted ? "debilitado" : `${p.hp} de ${p.maxhp} PS`}"><img src="${sprite(p.baseSpecies.num)}" alt="">${barra(p)}</button>`).join("");
}
function bloquear() { document.querySelectorAll("#r-ataques button, #r-equipo button").forEach((x) => (x.disabled = true)); }
function cerrarHoja() { $("r-hoja").hidden = true; P.hoja = 0; }
const STATS_FICHA = [["hp", "PS"], ["atk", "Ataque"], ["def", "Defensa"], ["spa", "At. Especial"], ["spd", "Def. Especial"], ["spe", "Velocidad"]];
function verPoke(i) {
  const { b } = P.R, s = b.sides[0], p = s.pokemon[i - 1], at = s.activeRequest && s.activeRequest.active && s.activeRequest.active[0];
  const otro = !p.fainted && !p.isActive && s.requestState, puede = otro && !(at && at.trapped);
  const valor = (q, k) => (k === "hp" ? q.maxhp : q.storedStats[k]);
  const tope = Math.max(...s.pokemon.flatMap((q) => STATS_FICHA.map(([k]) => valor(q, k))));      // la barra más larga es la mejor estadística del equipo
  $("r-hoja-dentro").innerHTML = `<div class="r-ficha"><img src="${sprite(p.baseSpecies.num)}" alt=""><div>
      <h2>${esc(p.name)} <small>Nv ${p.level}</small></h2>
      <p class="r-tipos">${p.getTypes().map((t) => `<span class="t-${t.toLowerCase()}">${TIPO_ES[t]}</span>`).join("")}${p.status && !p.fainted ? `<span class="estado-poke ${p.status}">${ESTADO_ES[p.status]}</span>` : ""}</p>
      <div class="r-vida">${barra(p)}<b>${p.fainted ? "Debilitado" : `${p.hp}/${p.maxhp} PS`}</b></div>
      <p>Habilidad: <b>${efecto("ability:" + p.getAbility().name)}</b></p></div></div>
    <h3>Ataques</h3>
    <ul class="r-movs">${p.baseMoveSlots.map((m) => {
      const mv = b.dex.moves.get(m.id), mm = p.moveSlots.find((q) => q.id === m.id) || m;
      const dato = (n, v) => `<span><small>${n}</small><b>${v}</b></span>`;
      return `<li class="t-${mv.type.toLowerCase()}"><div><b>${nombreAtaque(mv)}</b><small>${TIPO_ES[mv.type]}, ${CLASE_ES[mv.category].toLowerCase()}</small></div>
        ${dato("Potencia", mv.basePower > 1 ? mv.basePower : "—")}${dato("Precisión", mv.accuracy === true ? "—" : mv.accuracy)}${dato("PP", `${mm.pp}/${mm.maxpp}`)}</li>`;
    }).join("")}</ul>
    <h3>Estadísticas</h3>
    <dl class="r-stats">${STATS_FICHA.map(([k, n]) => {
      const v = valor(p, k), e = k === "hp" || !p.isActive ? 0 : p.boosts[k];
      return `<dt>${n}</dt><dd><i><u style="width:${v / tope * 100}%"></u></i><b>${v}</b><em class="${e > 0 ? "sube" : e < 0 ? "baja" : ""}">${e ? (e > 0 ? "+" : "−") + Math.abs(e) : ""}</em></dd>`;
    }).join("")}</dl>
    <div class="r-pie">${otro && !puede ? "<p>Ahora mismo no puedes cambiar.</p>" : ""}</div>`;
  const pie = $("r-hoja-dentro").querySelector(".r-pie");
  const boton = (t, clase, f) => { const x = document.createElement("button"); x.className = "boton " + clase; x.textContent = t; x.onclick = f; pie.append(x); };
  boton("Volver", "linea", cerrarHoja);
  if (puede) boton(`Sacar a ${p.name}`, "oro", () => { cerrarHoja(); elegir("switch " + i); });
  P.hoja = i; $("r-hoja").hidden = false; $("r-hoja-dentro").scrollTop = 0; pie.querySelector("button:last-child").focus({ preventScroll: true });
}
function pedirJugada() {
  const s = P.R.b.sides[0];
  P.ocupado = false; ponerBolas(); pintarBotones();
  P.R.b.sides.forEach((q, k) => { const p = q.active[0]; if (p && !p.fainted) ponerPS("p" + (k + 1), p.hp, p.maxhp, p.status); });   // por si alguna línea rara no movió la barra
  $("r-texto").textContent = s.requestState === "switch" ? "Elige a tu siguiente Pokémon." : `¿Qué debería hacer ${s.active[0].name}?`;
}
async function elegir(que) {
  if (P.ocupado || !P.R) return;
  const R = P.R;
  let l;
  try { l = jugarTurno(R, que); } catch (e) {
    console.error(e); bloquear(); contar("rapido-error");
    $("r-texto").textContent = "El combate se ha roto. Sal y empieza otro, que esto no es culpa tuya."; P.roto = true; return;
  }
  if (!l) { pintarBotones(); $("r-texto").textContent = "Eso ahora no se puede. Elige otra cosa."; return; }
  if (!P.empezado) {
    P.empezado = true; apuntar("intento");
    localStorage.setItem(`reto-cintia-intentos-${hoy}-rapido-${P.modo}`, String(intentosHoy("rapido-" + P.modo) + 1));
  }
  P.ocupado = true; bloquear();
  await mostrar(l);
  if (P.R !== R) return;                               // ha salido a mitad
  if (R.b.ended) { ponerBolas(); return acabar(R.b.winner === "Tú"); }
  pedirJugada();
}

// ---------- empezar, salir y resultado ----------
const NOMBRE_CORTO = { tope: "Renclot", aleatorio: "Aleatorio", normal: "Normal" };
const modoElegido = () => document.querySelector("input[name=rmodo]:checked").value;
const cuantos = (n) => `${n} ${n === 1 ? "intento" : "intentos"}`;
function pintarIntentos() {
  const m = modoElegido(), n = intentosHoy("rapido-" + m), gano = localStorage.getItem(`reto-cintia-gano-${hoy}-rapido-${m}`) === "1";
  $("r-intentos").textContent = n ? `Hoy llevas ${cuantos(n)} en ${NOMBRE_CORTO[m]}${gano ? " y ya le has ganado" : ""}.` : `Hoy todavía no lo has intentado en ${NOMBRE_CORTO[m]}.`;
  $("r-jugar").textContent = n ? "Otra vez" : "A por Cintia";
}
// Va a la misma hoja con su propio nombre de evento («rapido-victoria»), para que no se mezcle con el ranking del Platino real
function apuntar(evento) { if (RAPIDO_ABIERTO) registrar("rapido-" + evento, P.modo); contar(`rapido-${evento}-${P.modo}`); }
function dialogoRapido(titulo, texto, botones) {
  $("r-hoja-dentro").innerHTML = `<h2>${titulo}</h2><p>${texto}</p>`;
  for (const [t, clase, f] of botones) {
    const b = document.createElement("button");
    b.className = "boton " + clase; b.textContent = t; b.onclick = () => { cerrarHoja(); f(); };
    $("r-hoja-dentro").append(b);
  }
  P.hoja = 0; $("r-hoja").hidden = false; $("r-hoja").querySelector("button").focus();
}
const avisar = (t, mal) => { $("r-estado").className = "estado" + (mal ? " mal" : ""); $("r-estado").textContent = t; };
async function empezarRapido() {
  if (!nombreGuardado()) {
    const n = limpiarNombre($("r-nombre").value);
    if (!n) { avisar("Pon primero tu nombre: de 3 a 16 letras o números.", true); $("r-nombre").focus(); return; }
    localStorage.setItem("reto-cintia-nombre", n); $("nombre").value = n;
    $("r-nombre-caja").hidden = true; $("m-nombre-caja").hidden = true;
  }
  P.modo = modoElegido();
  $("r-jugar").disabled = true; avisar("Buscando a Cintia…");
  try {
    await cargarMotor();
    let eq;
    if (P.modo === "aleatorio") {
      const pokes = await cargarPokes(), e = equipoAleatorio(pokes);
      eq = e.ids.map((i, k) => leerPK4(b64(pokes[i]["80"][e.variantes[k]][0]), 0)); P.equipo = fichaAleatoria(pokes, e);
    } else {
      const r = await fresco(P.modo === "normal" ? "hoy_normal.sav" : "hoy_tope.sav");
      if (!r.ok) throw new Error("no está el equipo de hoy");
      eq = leerEquipo(new Uint8Array(await r.arrayBuffer())); P.equipo = DIA.equipo;
    }
    Object.assign(P, { R: crearCombate(eq, P.modo), ver: {}, empezado: false, ocupado: true, clima: null, roto: false });
    await Promise.all(P.R.b.sides.flatMap((s, k) => s.pokemon.flatMap((p) => [traerImg(sprite(p.species.num)), k ? null : traerImg(spriteEspalda(p.species.num))])));
    avisar("");
    abrirRapido();
  } catch (e) {
    console.error(e); P.R = null; contar("rapido-error"); cerrarRapido();
    avisar("No se ha podido empezar. Mira tu conexión y prueba otra vez.", true);
  }
  $("r-jugar").disabled = false;
}
async function abrirRapido() {
  const R = P.R, j = $("r-juego");
  for (const id of ["r-yo", "r-ella"]) { $(id).classList.add("vacia"); $(id).querySelector(".sprite").className = "sprite fuera"; }
  cerrarHoja(); $("r-ataques").innerHTML = ""; $("r-equipo").innerHTML = "";
  if (j.hidden) { j.hidden = false; document.documentElement.classList.add("jugando"); history.pushState({ rapido: true }, ""); }
  $("r-num").innerHTML = `Intento <b>${intentosHoy("rapido-" + P.modo) + 1}</b>`;
  $("r-texto").textContent = "¡Cintia, la Campeona, quiere luchar!";
  j.classList.add("entrada"); ponerBolas();
  await espera(1700);
  j.classList.remove("entrada");
  if (P.R !== R) return;
  await mostrar(novedades(R));
  if (P.R === R) pedirJugada();
}
function cerrarRapido() {
  P.R = null; pintarIntentos();
  if (P.saltar) P.saltar();
  if ($("r-juego").hidden) return;
  $("r-juego").hidden = true; document.documentElement.classList.remove("jugando");
  if (history.state && history.state.rapido) history.back();
}
function salirRapido() {
  if (!P.R || !P.empezado || P.roto || P.R.b.ended) return cerrarRapido();
  dialogoRapido("¿Te rindes?", "Este combate cuenta como perdido. Puedes repetir todas las veces que quieras.", [
    ["Seguir jugando", "oro", () => {}],
    ["Me rindo y otra vez", "linea", () => { apuntar("derrota"); empezarRapido(); }],
    ["Me rindo y salgo", "linea", () => { apuntar("derrota"); cerrarRapido(); ensenarRapido(false); }]]);
}
function ensenarRapido(gano) {
  tarjeta({ gano, modo: "rapido-" + P.modo, dia: DIA.dia, intentos: intentosHoy("rapido-" + P.modo), equipo: P.equipo, nombre: nombreGuardado() });
}
function acabar(gano) {
  const quedan = P.R.b.sides[1].pokemonLeft, k = `reto-cintia-gano-${hoy}-rapido-${P.modo}`;
  if (!gano) apuntar("derrota");
  else if (localStorage.getItem(k) !== "1") { apuntar("victoria"); localStorage.setItem(k, "1"); }
  if (RAPIDO_ABIERTO) setTimeout(verMarcador, 4000);
  const tarj = ["Ver mi tarjeta", gano ? "oro" : "linea", () => { cerrarRapido(); ensenarRapido(gano); }], otra = ["Otra vez", gano ? "linea" : "oro", empezarRapido];
  const n = intentosHoy("rapido-" + P.modo), llevas = `<b class="r-llevas">${gano ? (n === 1 ? "¡A la primera!" : `Te ha costado ${cuantos(n)}`) : `Llevas ${cuantos(n)} hoy`} en ${NOMBRE_CORTO[P.modo]}</b>`;
  dialogoRapido(gano ? "¡Le has ganado a Cintia!" : "Cintia te ha barrido",
    llevas + (gano ? "Estoy flipando. Saca la tarjeta y que se entere todo el mundo." : quedan === 1 ? "¡Le quedaba uno! Qué barbaridad. Otra y cae." : `Le quedaban ${quedan}. No pasa nada, mucha calma y otra vez.`),
    [...(gano ? [tarj, otra] : [otra, tarj]), ["Salir", "linea", cerrarRapido]]);
}

// ---------- arranque ----------
(() => {
  Object.assign(NOMBRE_MODO, { "rapido-tope": "Combate rápido, Renclot", "rapido-aleatorio": "Combate rápido, Aleatorio", "rapido-normal": "Combate rápido, Normal" });
  if (!RAPIDO_ABIERTO && !new URLSearchParams(location.search).has("rapido")) return;
  $("rapido").hidden = false;
  document.querySelectorAll(".solo-rapido").forEach((x) => (x.hidden = false));
  $("r-prueba").hidden = RAPIDO_ABIERTO;
  $("r-nombre-caja").hidden = !!nombreGuardado();
  const vel = () => { $("r-vel").classList.toggle("on", P.rapida); $("r-vel").setAttribute("aria-pressed", P.rapida); };
  vel();
  pintarIntentos();
  document.querySelectorAll("input[name=rmodo]").forEach((x) => (x.onchange = pintarIntentos));
  $("r-jugar").onclick = empezarRapido;
  $("r-salir").onclick = salirRapido;
  $("r-vel").onclick = () => { P.rapida = !P.rapida; localStorage.setItem("reto-cintia-rapida", P.rapida ? "1" : "0"); vel(); };
  $("r-ataques").onclick = (e) => { const b = e.target.closest("[data-mov]"); if (b) elegir("move " + b.dataset.mov); };
  $("r-equipo").onclick = (e) => { const b = e.target.closest("[data-poke]"); if (b && !P.ocupado) verPoke(+b.dataset.n); };
  $("r-escena").onclick = $("r-texto").onclick = () => { if (P.saltar) P.saltar(); };
  addEventListener("keydown", (e) => {
    if ($("r-juego").hidden) return;
    const hoja = !$("r-hoja").hidden;
    if (e.key === "Escape") { if (hoja && P.hoja) cerrarHoja(); else if (!hoja) salirRapido(); }
    else if (!hoja && /^[1-4]$/.test(e.key)) { const b = $("r-ataques").querySelector(`[data-mov="${e.key}"]`); if (b && !b.disabled) b.click(); }
  });
  addEventListener("popstate", () => {                 // botón «atrás» del móvil: pregunta antes de tirar el combate
    if ($("r-juego").hidden) return;
    if (P.R && P.empezado && !P.R.b.ended) history.pushState({ rapido: true }, "");
    salirRapido();
  });
})();
