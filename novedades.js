// El tutorial de la primera visita (02/01, Pau): se desliza, cuenta qué hay y qué viene, y al cerrarlo no vuelve a salir nunca.
// Para contar otra actualización grande: cambia las hojas y NOVEDADES_ES. A todo el mundo le saldrá una vez más.
"use strict";
const NOVEDADES_ES = "2027-01";
(() => {
  const CLAVE = "reto-novedades", sobre = (suelo, img, c = "") => `<span class="nv-uno ${c}"><img class="nv-suelo" src="${suelo}" alt=""><img class="nv-gente" src="${img}" alt=""></span>`, rival = (n) => `<img class="nv-rival" src="img/vs/${n}_hd.webp" alt="">`;
  const medallas = () => `<span class="nv-medallas">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<img src="img/ruta/medalla_${n}.png" alt="">`).join("")}</span>`, fila = (b, s) => `<span class="nv-banda"><img src="img/club/${b}.webp" alt="">${ent(s, 1)}</span>`;
  // Título, texto, fondo, lo que sale delante y la clase de la escena. Todo, de los juegos
  const HOJAS = [
    ["Ya no es solo Cintia", "Rojo y Máximo también te esperan, y no vienen de paseo. En <b>modo Renclot</b> juegas con mi equipo del día y cuentas para el ranking. Para ir más suave, Aleatorio y Normal.", "img/platino/sala.png", () => rival("cintia") + rival("rojo") + rival("maximo"), "tres"],
    ["Un Locke entero en un rato", "Es <b>La Ruta</b>: sales de casa con uno, pillas más por el camino y vas a por las ocho medallas y la Liga. Ningún viaje se parece al anterior. Al que cae no lo vuelves a ver, así que no te encariñes.", "img/mapa/sinnoh.png", () => `<i class="nv-anda"></i>${medallas()}`, "mapa"],
    ["¿Te sabe a poco?", "Pásate una región y se abre su <b>Ruta Renclot</b>: seis contra seis desde el primer líder. Es una barbaridad, pero si llegas al final te quedas con las skins del Alto Mando.", "img/ruta/sala_9.png", () => [9, 10, 11, 12].map((n) => `<img class="nv-gente" src="img/ruta/lider_${n}.png" alt="">`).join("")],
    ["Pica a tus colegas", "Rétalos con un enlace o busca rival si te han dejado tirado. Y móntate una <b>liga</b>: lo que ganáis cada día suma para todos. El que no gane, invita a cenar.", "img/ruta/sala_5.png", () => `${sobre("img/ruta/suelo_ella_5.png", "img/ruta/lider_6.5.png")}<b class="nv-vs">VS</b>${sobre("img/ruta/suelo_ella_5.png", "img/ruta/kanto/lider_4.5.png")}`],
    ["Hasta perdiendo sumas", "Cada Pokémon que tumbas da <b>PB</b>, para skins, Balls y bandas. Lo más épico no se compra: se gana con logros. Está todo en tu perfil.", "img/ruta/sala_3.png", () => `<span class="nv-bandas">${fila("dragonite", 66)}${fila("articuno", 65)}</span>`],
    ["Y lo que viene", "El día menos pensado habrá un <b>legendario</b> suelto en el mapa. Solo ese día: si le ganas, su banda es tuya para siempre. Y después le toca a Teselia, con rivales nuevos.", "img/eventos/darkrai_sala.png", () => '<img class="nv-poke nv-sombra" src="img/eventos/mewtwo_vs.png" alt=""><img class="nv-poke nv-sombra gran" src="img/eventos/darkrai_vs.png" alt=""><img class="nv-poke nv-sombra" src="img/eventos/lugia_vs.png" alt="">'] ];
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
    const yo = document.querySelector(".yo-mapa"), an = d.querySelector(".nv-anda"); if (yo && an) an.style.backgroundImage = yo.lastChild.style.backgroundImage;      // el que anda por el mapa eres tú
    d.showModal(); pon(); d.querySelector(".boton").focus({ preventScroll: true }); contar("novedades-abre");
  }
  const luego = () => setTimeout(abre, 700); if (document.readyState === "complete") luego(); else addEventListener("load", luego);
})();
