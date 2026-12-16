// Reto Cintia · música de la Campeona, golpes y gritos. Dos interruptores: la música y los sonidos se callan por separado.
"use strict";
const SON = (() => {
  const CLAVE = { musica: "reto-cintia-musica", efectos: "reto-cintia-sonidos" }, on = {}, pedidos = {};
  for (const k in CLAVE) on[k] = ALMACEN.getItem(CLAVE[k]) !== "0";
  // Entrada y principio y final del trozo que se repite, en segundos (los da la propia secuencia del juego)
  const BUCLE = { cintia: [7.9583, 84.9635], victoria: [10.5938, 34.5938] };
  let ctx = null, vol = {}, suena = null, tema = null;
  function abrir() {                                  // el navegador solo deja sonar después de un toque
    if (!ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return false;
      ctx = new C();
      for (const [k, v] of [["musica", 0.4], ["efectos", 0.6]]) { vol[k] = ctx.createGain(); vol[k].gain.value = v; vol[k].connect(ctx.destination); }
    }
    if (ctx.state !== "running" && !document.hidden) ctx.resume().catch(() => {});
    return true;
  }
  const traer = (n) => pedidos[n] || (pedidos[n] = fetch(`son/${n}.mp3`).then((r) => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); })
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
    s.connect(g); g.connect(vol.musica); s.start(); suena = { n, s, g };
  }
  document.addEventListener("visibilitychange", () => { if (ctx) (document.hidden ? ctx.suspend() : tema ? ctx.resume() : Promise.resolve()).catch(() => {}); });
  return {
    on, abrir, toca, musica,
    grito: (n, ritmo) => { if (n > 0 && n < 494) toca("gritos/" + n, ritmo); },
    preparar: (numeros) => { if (ctx && on.efectos) ["golpe", "golpazo", "golpecito", "boton", "ball", ...numeros.map((n) => "gritos/" + n)].forEach(traer); },
    para: () => { tema = null; callar(); },
    cambia(k) { on[k] = !on[k]; ALMACEN.setItem(CLAVE[k], on[k] ? "1" : "0"); abrir(); if (k === "musica") { if (!on[k]) callar(0.15); else if (tema) musica(tema); } else if (on[k]) toca("boton"); },
  };
})();
