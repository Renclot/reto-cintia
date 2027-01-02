// El tutorial de la primera visita (02/01, Pau): se desliza, cuenta qué hay y qué viene, y al cerrarlo no vuelve a salir nunca.
// Para contar otra actualización grande: cambia las hojas y NOVEDADES_ES. A todo el mundo le saldrá una vez más.
"use strict";
const NOVEDADES_ES = "2027-01";
(() => {
  const CLAVE = "reto-novedades", rival = (n) => `<img class="nv-rival" src="img/vs/${n}_hd.webp" alt="">`, sp = (e, c = "") => `<img class="nv-poke ${c}" src="${spriteDe(e, "tope")}" alt="">`, gente = (r, ...k) => k.map((n) => `<img class="nv-gente" src="img/ruta/${r}lider_${n}.png" alt="">`).join("");
  const HOJAS = [
    ["Ya no es solo Cintia", "Rojo y Máximo también te esperan. En <b>modo Renclot</b> juegas con mi equipo del día y cuentas para el ranking. Si quieres algo más suave, tienes Aleatorio y Normal.", "img/platino/sala.png", () => rival("cintia") + rival("rojo") + rival("maximo"), "tres"],
    ["La Ruta: un Locke entero", "Sales con uno, pillas más por el camino y vas líder a líder hasta la Liga. Hay cuatro regiones y cada viaje es distinto. <b>Al que cae no lo vuelves a ver.</b>", "img/ruta/sala_1.png", () => sp(390) + sp(387) + sp(393)],
    ["¿Se te queda corta?", "Pásate una región y se abre su <b>Ruta Renclot</b>: seis contra seis desde el primer líder. Si llegas al final, las skins del Alto Mando son tuyas.", "img/ruta/sala_9.png", () => gente("", 9, 10, 11, 12)],
    ["Pica a tus colegas", "Busca rival o reta a un amigo con un enlace. Y entra en una <b>liga</b>, o móntate la tuya: tus victorias de cada día suman para todos.", "img/ruta/sala_5.png", () => gente("", "6.5") + '<b class="nv-vs">VS</b>' + gente("kanto/", "4.5")],
    ["Todo lo que juegas da PB", "Gástalos en skins, Balls y bandas para salir guapo en el ranking. Lo mejor no se vende: <b>se gana con logros</b>. Lo tienes todo en tu perfil.", "img/ruta/sala_3.png", () => '<span class="nv-bandas"><img src="img/club/dragonite.webp" alt=""><img src="img/club/articuno.webp" alt=""></span>'],
    ["Y lo que viene", "Cualquier día aparecerá un <b>legendario</b> en el mapa. Solo estará ese día, y si le ganas te llevas su banda. Después le toca a Teselia, con rivales nuevos.", "img/eventos/darkrai_sala.png", () => '<img class="nv-poke nv-sombra" src="img/eventos/mewtwo_vs.png" alt=""><img class="nv-poke nv-sombra gran" src="img/eventos/darkrai_vs.png" alt=""><img class="nv-poke nv-sombra" src="img/eventos/lugia_vs.png" alt="">'] ];
  let d = null, va = 0;
  // Quien llega con el enlace de un amigo va a lo suyo: le saldrá la próxima vez que entre
  const libre = () => { const q = new URLSearchParams(location.search); return !["ruta", "reto", "liga", "sala", "vs", "evento"].some((x) => q.has(x)) && !location.hash && document.body.dataset.ve === "jugar" && $("r-juego").hidden && !document.body.classList.contains("en-ruta") && !document.querySelector("dialog[open]") && !(typeof entrandoVs === "function" && entrandoVs()); };
  function abre() {
    if (ALMACEN.getItem(CLAVE) === NOVEDADES_ES || !libre()) return;
    d = document.createElement("dialog"); d.id = "novedades"; d.className = "cuenta nv"; d.setAttribute("aria-label", "Lo que puedes hacer aquí");
    d.innerHTML = `<button type="button" class="nv-x" data-nv="cierra" aria-label="Cerrar">\u00d7</button><div class="nv-tira" tabindex="-1">${HOJAS.map(([t, p, f, m, c], i) => `<section aria-label="${i + 1} de ${HOJAS.length}"><div class="nv-sala ${c || ""}" style="background-image:url(${f})" aria-hidden="true">${m()}</div><h2>${t}</h2><p>${p}</p></section>`).join("")}</div><div class="nv-pie"><div class="nv-puntos" role="group" aria-label="Hojas">${HOJAS.map((h, i) => `<button type="button" data-nv="${i}" aria-label="${h[0]}"></button>`).join("")}</div><button type="button" class="boton oro" data-nv="sigue"></button></div>`;
    document.body.append(d); const tira = d.querySelector(".nv-tira"), quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, ir = (i) => tira.scrollTo({ left: i * tira.clientWidth, behavior: quieto ? "auto" : "smooth" });
    const pon = () => { va = Math.max(0, Math.min(HOJAS.length - 1, Math.round(tira.scrollLeft / (tira.clientWidth || 1)))); d.querySelectorAll(".nv-puntos button").forEach((b, i) => b.setAttribute("aria-current", i === va)); d.querySelector(".boton").textContent = va === HOJAS.length - 1 ? "¡A jugar!" : "Siguiente"; d.querySelectorAll("section").forEach((x, i) => (x.inert = i !== va)); };
    tira.onscroll = pon; d.onclick = (e) => { const b = e.target.closest("[data-nv]"); if (!b) return; const v = b.dataset.nv; if (v === "cierra" || v === "sigue" && va === HOJAS.length - 1) return d.close(); ir(v === "sigue" ? va + 1 : +v); };
    d.onkeydown = (e) => { if (e.key === "ArrowRight") ir(Math.min(HOJAS.length - 1, va + 1)); else if (e.key === "ArrowLeft") ir(Math.max(0, va - 1)); };
    d.onclose = () => { ALMACEN.setItem(CLAVE, NOVEDADES_ES); contar(`novedades-cierra-${va + 1}`); d.remove(); };      // en qué hoja se van
    d.showModal(); pon(); d.querySelector(".boton").focus({ preventScroll: true }); contar("novedades-abre");
  }
  const luego = () => setTimeout(abre, 700); if (document.readyState === "complete") luego(); else addEventListener("load", luego);
})();
