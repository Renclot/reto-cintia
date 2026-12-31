// Reto Cintia · música de la Campeona, golpes y gritos. Dos volúmenes (0-100): la música y los sonidos se ajustan por separado (20/12, Pau).
"use strict";
const SON = (() => {
  const CLAVE = { musica: "reto-cintia-musica", efectos: "reto-cintia-sonidos" }, BASE = { musica: 0.4, efectos: 0.6 }, on = {}, nivel = {}, pedidos = {};
  for (const k in CLAVE) {                            // antes se guardaba "1"/"0" (puesto o quitado); ahora el volumen de 0 a 100
    const g = ALMACEN.getItem(CLAVE[k]), n = g === null || g === "1" ? 100 : g === "0" ? 0 : Math.max(0, Math.min(100, Math.round(+g) || 0));
    nivel[k] = n; on[k] = n > 0;
  }
  const ganancia = (k) => BASE[k] * (nivel[k] / 100) ** 2;      // al cuadrado: el oído nota más los cambios a volumen bajo
  // Entrada y principio y final del trozo que se repite, en segundos (los da la propia secuencia del juego)
  const BUCLE = { cintia: [7.9583, 84.9635], victoria: [10.5938, 34.5938], rojo: [23.4792, 67.8281], maximo: [13.3796, 67.9347], lider: [13.3333, 92], medalla: [0, 39.9], lider_johto: [16.4896, 76.1667], lider_kanto: [6.1667, 68.7604], lider_hoenn: [14.3, 78.2433], alto: [13.3333, 92], alto_hoenn: [13.2624, 63.9351] };
  const IGUALA = { rojo: 0.72, lider: 1.24 }, ENTRA = { rojo: [1.5, 9.5, 11] };      // 28/12: su tema viene 2,9 dB más alto que el de Cintia, pero los 10 primeros segundos, mucho más flojos: se suben y se baja al llegar el golpe
  let ctx = null, vol = {}, suena = null, tema = null;
  function abrir() {                                  // el navegador solo deja sonar después de un toque
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return false;
      ctx = new C();
      for (const k in BASE) { vol[k] = ctx.createGain(); vol[k].gain.value = ganancia(k); vol[k].connect(ctx.destination); }
    }
    if (ctx.state !== "running" && !document.hidden) ctx.resume().catch(() => {});
    return true;
  }
  const traer = (n) => pedidos[n] || (pedidos[n] = traePesado(`son/${n}.mp3?v=${n === "rojo" ? "1302r" : "1228a"}`).then((r) => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); })
    .then((b) => new Promise((ok, mal) => ctx.decodeAudioData(b, ok, mal))).catch(() => { delete pedidos[n]; return null; }));
  async function toca(n, ritmo = 1) {
    if (!on.efectos || !ctx) return;
    const pedido = performance.now(), b = await traer(n);
    if (!b || !on.efectos || performance.now() - pedido > 700) return;      // si llega tarde, mejor callado que a destiempo
    const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = ritmo; s.connect(vol.efectos); s.start();
  }
  function callar(seg = 0.5) {
    if (!suena) return;
    const { s, g } = suena; suena = null;
    g.gain.setTargetAtTime(0, ctx.currentTime, seg / 4); s.stop(ctx.currentTime + seg);
  }
  async function musica(n) {
    tema = n;
    if (!on.musica || !ctx) return;
    if (suena && suena.n === n) return;
    callar(0.2);
    const b = await traer(n);
    if (!b || tema !== n || !on.musica || (suena && suena.n === n)) return;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; [s.loopStart, s.loopEnd] = BUCLE[n];
    const t0 = ctx.currentTime; const entra = ENTRA[n]; g.gain.value = entra ? ENTRA[n][0] : IGUALA[n] || 1; if (entra) { g.gain.setValueAtTime(ENTRA[n][0], t0 + ENTRA[n][1]); g.gain.linearRampToValueAtTime(IGUALA[n], t0 + ENTRA[n][2]); } s.connect(g); g.connect(vol.musica); s.start(); suena = { n, s, g };
  }
  document.addEventListener("visibilitychange", () => { if (ctx) (document.hidden ? ctx.suspend() : tema ? ctx.resume() : Promise.resolve()).catch(() => {}); });
  return {
    on, nivel, abrir, toca, musica,
    grito: (n, ritmo) => { if (n > 0 && n < 494) toca("gritos/" + n, ritmo); },
    preparar: (numeros) => { if (ctx && on.efectos) {
      const gritos = numeros.map((n) => "gritos/" + n);
      for (const n in pedidos) if (n.startsWith("gritos/") && !gritos.includes(n)) delete pedidos[n];      // 27/12: los gritos de otros combates se sueltan, o la memoria no para de crecer
      ["golpe", "golpazo", "golpecito", "boton", "ball", "sube", "baja", "psn", "par", "brn", "frz", "slp", "confuso", "pocosps", "cura", ...gritos].forEach(traer);
    } },
    baja: (f) => { if (!suena) return; const p = suena.g.gain, t = ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime((IGUALA[suena.n] || 1) * f, t, f < 1 ? 0.06 : 0.25); },      // 28/12: se aparta un momento (0) y vuelve (1)
    para: () => { tema = null; callar(); },
    volumen(k, n) {                                   // la barra: se oye al momento, sin cortes; a 0 se calla del todo
      n = Math.max(0, Math.min(100, Math.round(n))); const antes = on[k];
      nivel[k] = n; on[k] = n > 0; ALMACEN.setItem(CLAVE[k], String(n)); abrir();
      if (vol[k]) vol[k].gain.setTargetAtTime(ganancia(k), ctx.currentTime, 0.03);
      if (k === "musica") { if (!on[k]) callar(0.15); else if (!antes && tema) musica(tema); }
    },
    cambia(k) { on[k] = !on[k]; ALMACEN.setItem(CLAVE[k], on[k] ? "1" : "0"); abrir(); if (k === "musica") { if (!on[k]) callar(0.15); else if (tema) musica(tema); } else if (on[k]) toca("boton"); },
  };
})();
