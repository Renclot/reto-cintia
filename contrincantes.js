// Los rivales (27/12; 29/12, el tercero, con un 3). Cada modo contra el segundo lleva su propia clave («tope2», «aleatorio2», «normal2»): así sus intentos, récords,
// trofeos y rankings van aparte sin tocar nada de los de Cintia. Llorón solo existe contra Cintia. También lo carga el hilo que piensa (piensa_cintia.js).
"use strict";
const CONTRAS = {
  1: { n: "Cintia", equipo: () => NOMBRES_ES.cintia, musica: "cintia", banda: "img/vs/banda_cintia.png", grande: "img/vs/cintia_hd.webp", vs: "img/vs/cintia.png", pie: "img/platino/cintia.png",
    sala: "", sueloElla: "img/platino/suelo_ella.png", sueloYo: "img/platino/suelo_yo.png", clima: "", seis: [442, 407, 468, 350, 448, 445], peligro: "Garchomp",
    entra: "¡Cintia, la Campeona, quiere luchar!", cae: "¡Has derrotado a Cintia, la Campeona!", carta: "La campeona ha caído", color: "🟣" },
  2: { n: "Rojo", equipo: () => EQUIPO_2, musica: "rojo", banda: "img/vs/banda_rojo.png", grande: "img/vs/rojo_hd.webp", vs: "img/vs/rojo.png", pie: "img/platino/rojo.png",
    sala: "img/platino/sala_rojo.png", sueloElla: "img/platino/suelo_ella_rojo.png", sueloYo: "img/platino/suelo_yo_rojo.png", clima: "hail", seis: [25, 131, 143, 3, 6, 9], peligro: "Pikachu",
    entra: "¡Rojo quiere luchar!", cae: "¡Has derrotado a Rojo!", carta: "Rojo ha caído. No ha dicho nada", color: "🔴", estrella: "Pikachu", ultima: "......" },
  3: { n: "Máximo", equipo: () => EQUIPO_3, musica: "maximo", banda: "img/vs/banda_maximo.png", grande: "img/vs/maximo_hd.webp", vs: "img/vs/maximo.png", pie: "img/platino/maximo.png",
    sala: "img/platino/sala_maximo.png", sueloElla: "img/platino/suelo_ella_maximo.png", sueloYo: "img/platino/suelo_yo_maximo.png", clima: "", climaDuro: "sandstorm", seis: [227, 344, 306, 346, 348, 376], peligro: "Metagross",
    entra: "¡Máximo quiere luchar!", cae: "¡Has derrotado a Máximo!", carta: "Máximo ha caído. Con mucha clase, eso sí", color: "🔵", estrella: "Metagross", ultima: "«Has llegado lejos. Me queda el mejor.»" },
};
const baseDe = (m) => String(m).replace(/[23]$/, ""), numRival = (m) => (/[23]$/.test(m) ? +String(m).slice(-1) : 1), suRival = (m) => CONTRAS[m === "ruta" ? "ruta" : numRival(m)];      // «ruta»: el líder que toque (ruta.js)
const claveRival = (m, r) => (r > 1 && m !== "lloron" ? baseDe(m) + r : baseDe(m)), LOS_TRES = [1, 2, 3], LOS_NUEVOS = [2, 3];
// « a Rojo», « contra Máximo»… Desde que son tres se dice siempre, también con Cintia
const conQuien = (que, r) => (CONTRAS[r] ? ` ${que} ${CONTRAS[r].n}` : "");
// 27/12 (Pau): contra el segundo rival, los sprites de los dos equipos son los de HeartGold. El resto de la web sigue con los de Platino
const shinyDe = (u, s) => (s ? u.replace(/(platinum|heartgold-soulsilver)\/(back\/)?(\d+\.png)/, "$1/$2shiny/$3") : u);
const spriteDe = (e, m) => (numRival(m) > 1 ? sprite(e).replace("/platinum/", "/heartgold-soulsilver/") : sprite(e)), espaldaDe = (e, m) => spriteDe(e, m).replace(/(\d+\.png)$/, "back/$1");
