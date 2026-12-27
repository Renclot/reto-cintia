// Retar a un amigo por su nombre (27/12, Pau). Busca una cuenta, le manda el código de tu reto y a él le sale una franja arriba.
// Nunca en mitad de un combate: en la portada o en el cartel final. Hace falta cuenta en los dos lados: así nadie se hace pasar por otro.
const NV = { mandados: new Map(), mudo: false, vistos: new Set(), reloj: 0, tanda: 0, ahora: null };
const miFicha = () => { const c = typeof CUENTAS !== "undefined" && CUENTAS && laCuenta(); return c && c.ficha ? c.ficha : ""; };
const enCombateVs = () => !$("r-juego").hidden && !document.querySelector("#r-hoja:not([hidden]) .r-final");
const ESTA = ["", "En la web", "En un combate"];
const pideVs = (ruta, cuerpo) => { const f = miFicha(); return pide(ruta, cuerpo, { ficha: f }).catch((e) => { if (e.message === "sesion") caducada(f); throw e; }); };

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
    d.innerHTML = `<h2>¿A quién retas?</h2><form><input class="campo" id="vs-n-q" type="search" maxlength="16" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" placeholder="Su nombre en la web" aria-label="Su nombre en la web"></form>
      <p class="vs-n-nota" id="vs-n-nota" role="status">Salen los que tienen cuenta.</p><ul class="vs-n-gente" id="vs-n-gente"></ul>
      <div class="vs-botones"><button type="button" class="enlace" data-cierra>Volver</button><button type="button" class="enlace" id="vs-n-mudo"></button></div>`;
    const q = $("vs-n-q"); let espera0 = 0;
    q.oninput = () => { clearTimeout(espera0); espera0 = setTimeout(() => buscaVs(q.value), 350); };
    d.querySelector("form").onsubmit = (e) => { e.preventDefault(); clearTimeout(espera0); buscaVs(q.value); };
    $("vs-n-gente").onclick = (e) => { const b = e.target.closest("button[data-n]"); if (b) invitarVs(b); };
    const mudo = () => { $("vs-n-mudo").textContent = NV.mudo ? "Dejar que me reten por mi nombre" : "No quiero que me reten por mi nombre"; }; mudo();
    $("vs-n-mudo").onclick = async () => { try { NV.mudo = (await pideVs("vs-mudo", { mudo: !NV.mudo })).mudo; mudo(); $("vs-n-nota").textContent = NV.mudo ? "Hecho. Ya no sales al buscar." : "Hecho. Ya te pueden retar."; } catch (e) { $("vs-n-nota").textContent = pega(e); } };
  }
  if (!d.open) d.showModal ? d.showModal() : d.setAttribute("open", "");
  if ($("vs-n-q")) $("vs-n-q").focus();
}
async function buscaVs(q) {
  const t = ++NV.tanda, nota = $("vs-n-nota"), lista = $("vs-n-gente");
  if (normaCuenta(q).length < 2) { lista.innerHTML = ""; nota.textContent = "Salen los que tienen cuenta."; return; }
  try {
    const { gente } = await pideVs("vs-buscar", { q }); if (t !== NV.tanda) return;
    nota.textContent = gente.length ? "" : "No hay nadie con ese nombre. Si no tiene cuenta, mándale el enlace.";
    lista.innerHTML = gente.map((g) => `<li><span><b>${esc(g.nombre)}</b>${g.esta ? `<small class="${g.esta === 1 ? "si" : ""}">${ESTA[g.esta]}</small>` : ""}</span><button type="button" class="boton oro" data-n="${esc(g.nombre)}"${NV.mandados.has(g.nombre) ? " disabled" : ""}>${NV.mandados.has(g.nombre) ? "Retado" : "Retar"}</button></li>`).join("");
  } catch (e) { if (t === NV.tanda) { lista.innerHTML = ""; nota.textContent = pega(e); } }
}
async function invitarVs(b) {
  const nota = $("vs-n-nota"); if (!V.sala || V.estado !== "esperando") return cerrarNombreVs();
  b.disabled = true; b.textContent = "Retando…";
  try {
    const r = await pideVs("vs-invitar", { nombre: b.dataset.n, codigo: V.sala.codigo }); contar("vs-nombre-retado"); NV.mandados.set(r.nombre, r.esta); cerrarNombreVs();
    if (V.estado === "esperando") pantallaEsperaVs(); sondearVs(5000);
  } catch (e) { b.disabled = false; b.textContent = "Retar"; nota.textContent = pega(e, { no: `${b.dataset.n} ha dicho que ahora no. Prueba en 10 minutos.`, lleno: `${b.dataset.n} tiene ya muchos retos. Prueba en un rato.`, nadie: "Ya no se le puede retar por su nombre. Mándale el enlace." }); }
}
// Lo que pone la caja de esperar si has retado a alguien
function textoMandadosVs() {
  const l = [...NV.mandados]; if (!l.length) return "";
  const [n, e] = l[l.length - 1];
  return `<b class="vs-n-mandado">${e === "no" ? `${esc(n)} ha dicho que ahora no.` : `Reto enviado a ${esc(n)}. ${e === 1 ? "Le sale ahora en la web." : e === 2 ? "Está en un combate: le sale al acabar." : "Le sale en cuanto entre en la web."}`}</b>`;
}
function olvidarMandadosVs() { if (NV.mandados.size && miFicha()) pideVs("vs-retirar").catch(() => {}); NV.mandados.clear(); cerrarNombreVs(); }

function empiezaNombreVs() { olvidarMandadosVs(); NV.ahora = null; pintarLlamadaVs(); }      // arranca un combate: lo que quedara pendiente ya no vale

// ---------- el retado: la franja de arriba ----------
function pintarLlamadaVs() {
  const f = $("vs-llama"), r = NV.ahora, si = !!r && !enCombateVs() && ["nada", "final", "esperando"].includes(V.estado);
  f.hidden = !si; if (!si) return;
  f.innerHTML = `<p><b>${esc(r.de)}</b> te reta a un combate</p><button type="button" class="boton oro">Aceptar</button><button type="button" class="boton">Ahora no</button>`;
  const [a, b] = f.querySelectorAll("button");
  a.onclick = () => { contar("vs-nombre-aceptado"); NV.vistos.add(r.codigo); NV.ahora = null; pintarLlamadaVs(); pideVs("vs-contestar", { de: r.de, si: true }).catch(() => {}); aceptarLlamadaVs(r.codigo); };
  b.onclick = () => { contar("vs-nombre-no"); NV.vistos.add(r.codigo); NV.ahora = null; pintarLlamadaVs(); pideVs("vs-contestar", { de: r.de }).catch(() => {}); };
}
function aceptarLlamadaVs(codigo) {
  if (V.estado === "final") limpiarVs();
  if (!$("r-juego").hidden) cerrarRapido();
  if (V.sala && !V.sala.empezado) { V.mia = V.sala; V.sala = null; }      // tú también tenías uno abierto: solo se cancela si este sale bien
  cerrarConexionVs(); V.otro = ""; VS_CODIGO = codigo; portadaRetoVs(true); VS.aceptar(codigo);
}
async function buzonVs() {
  if (document.visibilityState === "hidden" || !miFicha()) return;
  const r = await pideVs("vs-buzon", { ocupado: enCombateVs() });
  NV.mudo = r.mudo; const x = r.retos.find((q) => !NV.vistos.has(q.codigo) && !(V.sala && V.sala.codigo === q.codigo)) || null;
  if ((x && x.codigo) !== (NV.ahora && NV.ahora.codigo)) { NV.ahora = x; if (x) contar("vs-nombre-llega"); }
  pintarLlamadaVs();
  let cambia = false; for (const n of r.no) if (NV.mandados.has(n) && NV.mandados.get(n) !== "no") { NV.mandados.set(n, "no"); cambia = true; }
  if (cambia && V.estado === "esperando") pantallaEsperaVs();
}
// Cada 30 s en la portada, 8 si esperas a alguien a quien has retado, 90 en un combate (solo para que se sepa que estás). Con la pestaña oculta, nada
function sondearVs(ms) {
  clearTimeout(NV.reloj);
  NV.reloj = setTimeout(async () => { let mal = false; try { await buzonVs(); } catch (e) { mal = true; } sondearVs(mal ? 60000 : enCombateVs() ? 90000 : V.estado === "esperando" && NV.mandados.size ? 8000 : 30000); }, ms);
}
if (typeof CUENTAS !== "undefined" && CUENTAS) {
  sondearVs(4000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "hidden") sondearVs(800); });
  let antes = enCombateVs(); new MutationObserver(() => { const a = enCombateVs(); if (a === antes) return; antes = a; pintarLlamadaVs(); sondearVs(a ? 1500 : 600); }).observe($("r-juego"), { attributes: true, subtree: true, attributeFilter: ["hidden"] });
}
