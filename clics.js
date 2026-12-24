// Qué botones se usan, para saber qué mejorar (GoatCounter, sin cookies ni datos personales). Solo cuenta: no cambia nada de lo que hace cada botón.
const tramo = () => { const t = P.R ? P.R.b.turn : 0; return t <= 3 ? "turno-1-3" : t <= 8 ? "turno-4-8" : "turno-9-o-mas"; };
const PULSA = [
  // empezar
  ["#r-jugar", () => "jugar-seccion"],
  ["#r-seguir", () => "jugar-seguir"],
  ["#ir-rapido", () => combateGuardado() && "jugar-seguir"],
  ["#reto-ir", () => "jugar-reto"],
  ["#r-pide-si", () => $("r-pide-si").textContent !== "Guardar" && $("r-pide-nombre").value.trim() && "nombre-puesto"],
  ["#r-pide-no", () => $("r-pide-si").textContent !== "Guardar" && "nombre-no"],
  // dentro del combate
  ["[data-explica]", () => "ayuda-ataques"],
  ["#r-salir", () => P.R && !P.R.muestra && !P.R.b.ended && !P.repe && "salir-pregunta-" + tramo()],
  ["#r-hoja-dentro button", (b) => ({ "Guardar y salir": "salir-guardando-" + tramo(), "Rendirme y salir": "salir-rindiendose-" + tramo(), "Rendirme y empezar otra": "salir-otra-" + tramo(), "Seguir jugando": "salir-no", "Revancha": "revancha", "Otra vez": "revancha", "A por otra": "revancha" })[b.textContent.trim()]],
  // por dónde comparten (con el menú del móvil no se sabe a qué aplicación va)
  ["#comparte a", (a) => "compartir-en-" + (/wa\.me/.test(a.href) ? "whatsapp" : /t\.me/.test(a.href) ? "telegram" : "x")],
  ["#comparte-copia", () => "compartir-en-copiar"],
  ["#comparte-img", () => "compartir-en-copiar-imagen"],
  // ranking y perfil
  ["#ranking-mas", () => "ranking-ver-mas"],
  ["#dias-mas", () => "dias-ver-mas"],
  ["#mi-boton", () => "cabecera-perfil"],
  ["#ir-club", () => "portada-perfil"],
  ["#club-vistas [data-v]", (b) => "perfil-" + b.dataset.v],
  ["#club-pestanas [data-p]", (b) => "tienda-" + ({ s: "skins", b: "bandas", p: "balls", t: "titulos", n: "nombre" })[b.dataset.p]],
  ["#club [data-meta]", () => "club-objetivo"],
];
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("a, button"); if (!b || b.disabled) return;
  try { for (const [cual, que] of PULSA) if (b.matches(cual)) { const n = que(b); if (n) contar(n); } } catch (x) {}
  if (b.id === "r-otra") contar(b.classList.contains("on") ? "reiniciar-confirma" : "reiniciar-pregunta");
  if (b.id === "r-vel") setTimeout(() => contar(`ajuste-${b.id === "r-vel" ? "x2" : b.id.slice(2)}-${b.getAttribute("aria-pressed") === "true" ? "si" : "no"}`));
}, true);
document.addEventListener("change", (e) => { const n = e.target.name, id = e.target.id; if (id === "r-musica" || id === "r-sonidos") return contar(`ajuste-${id.slice(2)}-${e.target.value == 0 ? "no" : +e.target.value >= 100 ? "max" : "si"}`); if (n === "rk-cuando" || n === "rk-modo") contar("ranking-" + e.target.value); else if (n === "rmodo") contar("modo-elegido-" + e.target.value); });
