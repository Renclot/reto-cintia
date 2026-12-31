// Retar a un amigo por su nombre (27/12, Pau). Busca una cuenta, le manda el código de tu reto y a él le sale una franja arriba.
// Nunca en mitad de un combate: ventana en la portada, al salir del combate o al dar a «Revancha», antes de empezarla. Hace falta cuenta en los dos lados: así nadie se hace pasar por otro.
const NV = { mandados: new Map(), mudo: false, vistos: new Set(), reloj: 0, tanda: 0, ahora: null, luego: new Set() }, AMIGOS_VS = "reto-cintia-vs-amigos";
const miFicha = () => { const c = typeof CUENTAS !== "undefined" && CUENTAS && laCuenta(); return c && c.ficha ? c.ficha : ""; };
const enCombateVs = () => !$("r-juego").hidden && !document.querySelector("#r-hoja:not([hidden]) .r-final");
const ESTA = ["Ahora no está", "En la web", "En un combate"];
const pideVs = (ruta, cuerpo) => { const f = miFicha(); return pide(ruta, cuerpo, { ficha: f }).catch((e) => { if (e.message === "sesion") caducada(f); throw e; }); };

// ---------- los dos entrenadores, cara a cara: las bandas del VS de la portada con lo que lleva puesto cada uno ----------
function ropaVs(x) {
  const t = `.${x.lleva || ""}.`, s = (/\.s(\d+)\./.exec(t) || [])[1], b = (/\.b([a-z0-9]+)\./.exec(t) || [])[1] || "azul", k = s && ALTO[s] ? s : deSerie(x.j || x.nombre || "x");
  return { s: +k, b: COSA.has("b" + b) ? b : "azul" };
}
const miRopaVs = () => { try { const l = miClub().lleva; return { s: +l.s, b: l.b }; } catch (e) { return { s: 0, b: "azul" }; } };
function dueloVs(rival, z = 2) {
  const el = rival && ropaVs(rival), yo = miRopaVs();
  return `<div class="vs-duelo" style="--z0:${z}"><div class="d el" style="${banda(el ? el.b : "am1")}"><b>${rival ? esc(rival.nombre) : "¿Quién será?"}</b>${el ? ent(el.s, z) : '<img class="nadie-aun" src="img/club/ball_poke.webp" alt="">'}</div><div class="d yo" style="${banda(yo.b)}">${ent(yo.s, z)}<b>${esc(nombreGuardado() || "Tú")}</b></div><img class="letras" src="img/vs/vs.png" alt="contra"></div>`;
}
const amigosVs = () => { const l = leeJSON(AMIGOS_VS); return Array.isArray(l) ? l.filter((x) => typeof x === "string").slice(0, 6) : []; };
const apuntaAmigoVs = (n) => ALMACEN.setItem(AMIGOS_VS, JSON.stringify([n, ...amigosVs().filter((x) => x !== n)].slice(0, 6)));

// ---------- el que reta ----------
function dialogoNombreVs() {
  let d = $("vs-nombre");
  if (!d) { d = document.createElement("dialog"); d.id = "vs-nombre"; d.className = "r-pide vs-nombre"; d.setAttribute("aria-label", "Retar por el nombre"); document.body.append(d); d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-cierra]")) d.close(); }); }
  return d;
}
const cerrarNombreVs = () => { const d = $("vs-nombre"); if (d && d.open) d.close(); };
function buscarNombreVs() {
  contar("vs-nombre");
  const d = dialogoNombreVs();
  if (!miFicha()) {
    d.innerHTML = `<h2>Retar por el nombre</h2><p>Hace falta cuenta, para que tu amigo sepa que eres tú. Tu reto sigue abierto mientras la haces.</p><div class="vs-botones"><button type="button" class="boton oro" id="vs-n-cuenta">${laCuenta() ? "Entrar" : "Crear cuenta o entrar"}</button><button type="button" class="enlace" data-cierra>Volver</button></div>`;
    $("vs-n-cuenta").onclick = () => { d.close(); conCuenta({}, () => { if (V.estado === "esperando") buscarNombreVs(); }); };
  } else {
    d.innerHTML = `<div class="vs-n-cab"><h2>¿A quién retas?</h2><button type="button" class="vs-n-x" data-cierra aria-label="Cerrar">×</button></div><form><input class="campo" id="vs-n-q" type="search" maxlength="16" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" placeholder="Escribe su nombre" aria-label="Su nombre en la web"></form>
      <p class="vs-n-nota" id="vs-n-nota" role="status"></p><ul class="vs-n-gente" id="vs-n-gente"></ul>
      <button type="button" class="enlace vs-n-mudo" id="vs-n-mudo"></button>`;
    const q = $("vs-n-q"); let espera0 = 0;
    q.oninput = () => { clearTimeout(espera0); espera0 = setTimeout(() => buscaVs(q.value), 350); };
    d.querySelector("form").onsubmit = (e) => { e.preventDefault(); clearTimeout(espera0); buscaVs(q.value); };
    $("vs-n-gente").onclick = (e) => { const b = e.target.closest("button[data-n]"); if (b) invitarVs(b); };
    const mudo = () => { $("vs-n-mudo").textContent = NV.mudo ? "Dejar que me reten por mi nombre" : "No quiero que me reten por mi nombre"; }; mudo();
    $("vs-n-mudo").onclick = async () => { try { NV.mudo = (await pideVs("vs-mudo", { mudo: !NV.mudo })).mudo; mudo(); $("vs-n-nota").textContent = NV.mudo ? "Hecho. Ya no sales al buscar." : "Hecho. Ya te pueden retar."; } catch (e) { $("vs-n-nota").textContent = pega(e); } };
  }
  if (!d.open) d.showModal ? d.showModal() : d.setAttribute("open", "");
  if ($("vs-n-q")) { buscaVs(""); if (!amigosVs().length || !matchMedia("(pointer: coarse)").matches) $("vs-n-q").focus(); }      // con rivales de otras veces, en el móvil no se abre el teclado encima
}
async function buscaVs(q) {
  const t = ++NV.tanda, nota = $("vs-n-nota"), lista = $("vs-n-gente");
  const suyos = normaCuenta(q).length < 2, l = amigosVs();
  if (suyos && !l.length) { lista.innerHTML = ""; nota.textContent = "Tiene que tener cuenta en la web. Si no, mándale el enlace."; return; }
  try {
    const { gente } = await pideVs("vs-buscar", suyos ? { nombres: l } : { q }); if (t !== NV.tanda) return;
    if (suyos) gente.sort((a, b) => l.indexOf(a.nombre) - l.indexOf(b.nombre));
    nota.textContent = !gente.length ? (suyos ? "Tiene que tener cuenta en la web. Si no, mándale el enlace." : "No hay nadie con ese nombre. Si no tiene cuenta, mándale el enlace.") : suyos ? "Con los que ya te has picado" : "";
    lista.innerHTML = gente.map((g) => { const r = ropaVs(g), ya = NV.mandados.has(g.nombre); return `<li class="vs-n-banda" style="${banda(r.b)}"><span class="t"><b>${esc(g.nombre)}</b><small class="e${g.esta}">${ESTA[g.esta]}</small></span>${ent(r.s, 1.5)}<button type="button" class="boton oro" data-n="${esc(g.nombre)}"${ya ? " disabled" : ""}>${ya ? "Retado" : "Retar"}</button></li>`; }).join("");
  } catch (e) { if (t === NV.tanda) { lista.innerHTML = ""; nota.textContent = pega(e); } }
}
async function invitarVs(b) {
  const nota = $("vs-n-nota"); if (!V.sala || V.estado !== "esperando") return cerrarNombreVs();
  b.disabled = true; b.textContent = "Retando…";
  try {
    const r = await pideVs("vs-invitar", { nombre: b.dataset.n, codigo: V.sala.codigo }); contar("vs-nombre-retado"); NV.mandados.delete(r.nombre); NV.mandados.set(r.nombre, r); apuntaAmigoVs(r.nombre); cerrarNombreVs();
    if (V.estado === "esperando") pantallaEsperaVs(); sondearVs(5000);
  } catch (e) { b.disabled = false; b.textContent = "Retar"; nota.textContent = pega(e, { no: `${b.dataset.n} ha dicho que ahora no. Prueba en 10 minutos.`, lleno: `${b.dataset.n} tiene ya muchos retos. Prueba en un rato.`, nadie: "Ya no se le puede retar por su nombre. Mándale el enlace." }); }
}
// La caja de esperar: título, texto y el cara a cara
function esperaNombreVs() {
  const r = [...NV.mandados.values()].pop();
  if (!r) return { titulo: "Esperando a tu amigo", texto: dueloVs(null, 1.5) + "Mándale el enlace o búscalo por su nombre y vuelve a esta página: el combate empieza aquí." };
  if (r.esta === "no") return { titulo: `${esc(r.nombre)} ha dicho que ahora no`, texto: dueloVs(r, 1.5) + "Tu reto sigue abierto. Mándaselo a otro." };
  return { titulo: `Esperando a ${esc(r.nombre)}`, texto: dueloVs(r, 1.5) + (r.esta === 1 ? "Le ha salido el reto en la web. En cuanto acepte, empieza." : r.esta === 2 ? "Está en un combate. Le sale tu reto en cuanto lo acabe." : "Ahora no está en la web. Le sale tu reto si entra en la próxima media hora.") };
}
function olvidarMandadosVs() { if (miFicha()) pideVs("vs-retirar").catch(() => {}); NV.mandados.clear(); cerrarNombreVs(); }

function empiezaNombreVs() { const d = $("vs-reto"); if (d) d.remove(); olvidarMandadosVs(); NV.ahora = null; pintarLlamadaVs(); }      // arranca un combate: lo que quedara pendiente ya no vale

// ---------- el retado ----------
const puedeLlamarVs = () => ["nada", "final", "esperando", "buscando"].includes(V.estado);
function contestarVs(r, si) {
  contar(si ? "vs-nombre-aceptado" : "vs-nombre-no"); NV.vistos.add(r.codigo); NV.ahora = null; if (si) apuntaAmigoVs(r.de);
  pideVs("vs-contestar", { de: r.de, si }).then(() => setTimeout(() => NV.vistos.delete(r.codigo), 15000)).catch(() => {}); pintarLlamadaVs();      // pasado un rato te puede volver a retar con el mismo reto abierto
}
// La ventana. «sigue»: lo que ibas a hacer (la revancha contra Cintia), que se hace si dices que no
function ventanaRetoVs(r, sigue) {
  let d = $("vs-reto"); if (d) d.remove();
  d = document.createElement("dialog"); d.id = "vs-reto"; d.className = "vs-reto"; d.setAttribute("aria-label", `${r.de} te reta a un combate`); d.dataset.codigo = r.codigo;
  d.innerHTML = `<p class="vs-reto-t">¡Te han retado!</p>${dueloVs({ nombre: r.de, j: r.j, lleva: r.lleva }, 2.5)}<p>En directo, con seis Pokémon al azar cada uno. 45 segundos por turno.</p><div class="vs-reto-b"><button type="button" class="boton oro">Aceptar</button><button type="button" class="boton">${sigue ? "Ahora no, sigo con " + suRival(P.modo).n : "Ahora no"}</button></div>`;
  d.sigue = sigue; let hecho = false; const fuera = (f) => { if (hecho) return; hecho = true; if (d.open) d.close(); d.remove(); f(); };
  const [a, b] = d.querySelectorAll("button"), abierta = performance.now(), aTiempo = () => performance.now() - abierta > 350;      // que un toque de antes no conteste por ti
  a.onclick = () => { if (aTiempo()) fuera(() => { contestarVs(r, true); aceptarLlamadaVs(r.codigo); }); };
  b.onclick = () => { if (aTiempo()) fuera(() => { contestarVs(r, false); if (sigue) sigue(); }); };
  const cerrada = (e) => { e.preventDefault(); fuera(() => { NV.luego.add(r.codigo); pintarLlamadaVs(); if (sigue) sigue(); }); }; d.addEventListener("cancel", cerrada); d.addEventListener("close", cerrada);      // «atrás» o Esc no es un no: queda la franja de arriba
  document.body.append(d); d.showModal(); a.focus({ preventScroll: true }); contar("vs-nombre-ventana");
}
// En la portada, la ventana. En el cartel final (o si la cerraste sin contestar), una franja arriba. En mitad de un combate, nada
function pintarLlamadaVs() {
  const f = $("vs-llama"), r = NV.ahora, d = $("vs-reto");
  if (d && !(r && d.dataset.codigo === r.codigo)) { const s = d.sigue; d.remove(); if (s) return s(); }      // lo ha retirado: si ibas a por la revancha, sigue
  const si = !!r && !$("vs-reto") && !enCombateVs() && puedeLlamarVs();
  if (si && $("r-juego").hidden && !NV.luego.has(r.codigo) && !document.querySelector("dialog[open]")) { f.hidden = true; return ventanaRetoVs(r); }
  f.hidden = !si; if (!si) return;
  f.innerHTML = `<p><b>${esc(r.de)}</b> te reta a un combate</p><button type="button" class="boton oro">Aceptar</button><button type="button" class="boton">Ahora no</button>`;
  const [a, b] = f.querySelectorAll("button"); a.onclick = () => { contestarVs(r, true); aceptarLlamadaVs(r.codigo); }; b.onclick = () => contestarVs(r, false);
}
// Lo llama empezarRapido(): si te han retado, antes de otra contra Cintia sale la ventana
function antesDeJugarVs(sigue) {
  const r = NV.ahora; if (!r || !puedeLlamarVs() || NV.luego.has(r.codigo) || $("vs-reto")) return false;
  $("vs-llama").hidden = true; ventanaRetoVs(r, sigue); return true;
}
function aceptarLlamadaVs(codigo) {
  if (V.estado === "final") limpiarVs();
  if (!$("r-juego").hidden) cerrarRapido();
  if (V.sala && !V.sala.empezado) { V.mia = V.sala; V.sala = null; }      // tú también tenías uno abierto: solo se cancela si este sale bien
  if (V.estado === "buscando") mandarVs({ t: "cancelar" });
  cerrarConexionVs(); V.otro = ""; VS_CODIGO = codigo; portadaRetoVs(true); VS.aceptar(codigo);
}
async function buzonVs() {
  if (document.visibilityState === "hidden" || !miFicha()) return;
  const r = await pideVs("vs-buzon", { ocupado: enCombateVs() });
  NV.mudo = r.mudo; const x = r.retos.find((q) => !NV.vistos.has(q.codigo) && !(V.sala && V.sala.codigo === q.codigo)) || null;
  if ((x && x.codigo) !== (NV.ahora && NV.ahora.codigo)) { NV.ahora = x; if (x) contar("vs-nombre-llega"); }
  pintarLlamadaVs();
  let cambia = false; for (const n of r.no) { const m = NV.mandados.get(n); if (m && m.esta !== "no") { m.esta = "no"; cambia = true; } }
  if (cambia && V.estado === "esperando") pantallaEsperaVs();
}
// Cada 30 s en la portada, 8 si esperas a alguien a quien has retado, 45 en un combate (que se sepa que estás y, al acabar, tenerlo ya). Con la pestaña oculta, nada
function sondearVs(ms) {
  clearTimeout(NV.reloj);
  NV.reloj = setTimeout(async () => { let mal = false; try { await buzonVs(); } catch (e) { mal = true; } sondearVs(mal ? 60000 : enCombateVs() ? 45000 : NV.ahora ? 10000 : V.estado === "esperando" && NV.mandados.size ? 8000 : 30000); }, ms);
}
document.body.append($("vs-llama"));      // fuera de la portada, que en el combate queda inerte
if (typeof CUENTAS !== "undefined" && CUENTAS) {
  sondearVs(4000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "hidden") sondearVs(800); });
  const donde = () => ($("r-juego").hidden ? "portada" : enCombateVs() ? "combate" : "final"); let antes = donde();
  new MutationObserver(() => { const a = donde(); if (a === antes) return; antes = a; pintarLlamadaVs(); sondearVs(a === "combate" ? 1500 : 600); }).observe($("r-juego"), { attributes: true, subtree: true, attributeFilter: ["hidden"] });
  document.addEventListener("close", () => setTimeout(pintarLlamadaVs, 0), true);      // había otra ventana abierta: al cerrarla
}
