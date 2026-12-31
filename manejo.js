// 29/12: tres cosas para manejar mejor el combate. Con un amigo (R.remoto) no cambia nada.
// 1) alDia(): guarda lo que se va diciendo (para repasarlo tocando el texto) y lo que ya has visto que hace cada tipo tuyo a cada uno de los suyos.
// 2) verRepaso(): el repaso de los turnos.
// 3) Arrastrar a uno de tu equipo hasta el campo lo saca, sin pasar por su ficha.
const TIPO_RARO = /^(hiddenpower|weatherball|judgment|naturalgift|technoblast)$/;      // el tipo que pone el Dex no es el que llevan
function alDia(l, t) {
  const R = P.R; if (!R || R.remoto) return; const [k, x, y] = l, v = P.visto;
  const d = v.diario = v.diario || [{ n: 0, f: [] }]; if (k === "turn") d.push({ n: +x, f: [] }); else if (t && k !== "habilidad") d[d.length - 1].f.push([t, lado(x)]);
  const e = v.efi = v.efi || {}, el = () => (R.b.sides[1].active[0] || {}).name;
  if (k === "move") { const m = R.b.dex.moves.get(y); v.mio = lado(x) === "p1" ? m : null; }
  else if (k === "upkeep" || k === "turn") v.mio = null;
  else if (k === "-start" && y === "typechange" && lado(x) === "p2") delete e[nom(x).replace(" enemigo", "")];
  else if (v.mio && lado(x) === "p2" && /^-(supereffective|resisted|immune)$/.test(k)) {
    const q = e[nom(x).replace(" enemigo", "")] = e[nom(x).replace(" enemigo", "")] || {}, n = k === "-supereffective" ? "muy" : k === "-resisted" ? "poco" : "nada";
    if (v.mio.category === "Status" || TIPO_RARO.test(v.mio.id)) q[v.mio.id] = n; else q["t" + v.mio.type] = n;
  }
}
const YA_VISTO = { muy: "Ya has visto que a este le hace mucho", poco: "Ya has visto que a este le hace poco", nada: "Ya has visto que a este no le afecta" };
function marcaEficacia(mv) {
  const R = P.R, p = R && !R.remoto && R.b.sides[1].active[0], q = p && !p.fainted && P.visto.efi && P.visto.efi[p.name], n = q && (q[mv.id] || (mv.category !== "Status" && !TIPO_RARO.test(mv.id) && q["t" + mv.type]));
  return n ? `<em class="efi ${n}" role="img" aria-label="${YA_VISTO[n]}" title="${YA_VISTO[n]}"></em>` : "";
}
const hayRepaso = () => !!(P.R && !P.R.remoto && !P.repe && !P.ocupado && !P.eligiendo && P.visto && P.visto.diario && P.visto.diario.some((g) => g.f.length));
function verRepaso() {
  if (!hayRepaso()) return; contar("repaso"); P.hoja = -2;
  abrirHoja(`<h2 class="rp-t">Lo que ha pasado</h2>${P.visto.diario.filter((g) => g.f.length).slice(-12).reverse().map((g) => `<section class="rp"><h3>${g.n ? `Turno ${g.n}` : "Al empezar"}</h3>${g.f.map(([t, L]) => `<p class="${L}">${esc(t)}</p>`).join("")}</section>`).join("")}`, [["Volver", "linea", cerrarHoja]]);
}
// ¿Puede salir ahora el número i (de 1 a 6)? Lo mismo que mira su ficha
function puedeSalir(i) { const s = P.R && P.R.b.sides[0], p = s && s.pokemon[i - 1], at = s && s.activeRequest && s.activeRequest.active && s.activeRequest.active[0]; return !!p && !P.ocupado && !P.eligiendo && !P.R.remoto && !p.fainted && !p.isActive && !!s.requestState && !(at && at.trapped); }
(() => {
  let a = null, clic = 0; const j = $("r-juego"), tx = $("r-texto"), campo = $("r-escena");
  const quita = () => { if (!a) return; if (a.f) { a.f.remove(); a.b.classList.remove("en-mano"); j.classList.remove("arrastra", "suelta"); if (P.R === a.R && !P.ocupado) tx.textContent = a.t; } a = null; };
  j.addEventListener("pointerdown", (e) => {
    const b = e.target.closest("#r-equipo [data-n], #r-ataques [data-saca]"); if (a) return quita(); if (!b || e.button > 0 || !e.isPrimary) return; const n = +(b.dataset.n || b.dataset.saca); if (!puedeSalir(n)) return;
    a = { b, n, id: e.pointerId, x: e.clientX, y: e.clientY, R: P.R, t: tx.textContent };
  });
  addEventListener("pointermove", (e) => {
    if (!a || e.pointerId !== a.id) return; const dx = e.clientX - a.x, dy = e.clientY - a.y;
    if (!a.f) {
      if (Math.hypot(dx, dy) < 12) return; if (P.ocupado || P.R !== a.R || !$("r-hoja").hidden) return quita();
      const p = a.R.b.sides[0].pokemon[a.n - 1]; a.f = document.createElement("img"); a.f.className = "r-mano"; a.f.alt = ""; a.f.src = sprEspalda(p.baseSpecies.num); j.append(a.f); a.b.classList.add("en-mano"); j.classList.add("arrastra"); a.nombre = p.name; tx.textContent = `Suéltalo en el campo para sacar a ${p.name.toUpperCase()}.`; vibrar(12);
    }
    a.f.style.transform = `translate(${e.clientX - 60}px, ${e.clientY - 96}px)`; const si = e.clientY < campo.getBoundingClientRect().bottom; if (si !== a.si) { a.si = si; j.classList.toggle("suelta", si); if (si) vibrar(18); }
  });
  addEventListener("pointerup", (e) => { if (!a || e.pointerId !== a.id) return; const { f, si, n, R } = a; if (f) clic = performance.now(); quita(); if (f && si && P.R === R && puedeSalir(n)) { contar("saca-arrastrando"); elegir("switch " + n); } });
  addEventListener("pointercancel", quita); addEventListener("blur", quita);
  j.addEventListener("click", (e) => { if (performance.now() - clic < 400) { e.stopPropagation(); e.preventDefault(); } }, true); j.addEventListener("dragstart", (e) => e.preventDefault());
  tx.addEventListener("click", () => { if (P.libre && performance.now() - P.libre > 450) verRepaso(); });
})();
