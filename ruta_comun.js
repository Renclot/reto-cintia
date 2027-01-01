// La Ruta en común (29/12): los caídos de todos se quedan en su ciudad, los puede vengar otro y hay ranking del día (ruta.js del servidor).
// Si el servidor no contesta, La Ruta se juega igual: aquí nada espera ni avisa de errores. Lo que no se haya podido mandar sale la próxima vez.
"use strict";
const COMUN = (() => {
  const COLA = "reto-ruta-cola", VISTAS = "reto-ruta-vengados"; let D = null, M = null, t = 0, trae = null, manda = null, avisa = () => {};
  const lee = (k) => { try { const x = JSON.parse(ALMACEN.getItem(k)); return Array.isArray(x) ? x : []; } catch (e) { return []; } };
  async function pideLo() { if (!SERVIDOR) return; const j = ALMACEN.getItem("reto-cintia-jugador"), [a, b] = await Promise.all([baja(SERVIDOR + "/ruta-hoy", 8000).catch(() => null), j ? baja(`${SERVIDOR}/ruta-mia?j=${j}`, 8000).catch(() => null) : null]); if (a && a.r) D = a; if (b && b.v) M = b; if (a || b) avisa(); }
  const mira = (ya) => { if (trae) return trae; if (!ya && Date.now() - t < 30000) return Promise.resolve(); t = Date.now(); return (trae = pideLo().catch(() => {}).finally(() => (trae = null))); };
  // En orden y de uno en uno: el servidor lleva la cuenta de por dónde va cada viaje
  async function vacia() { let l; while ((l = lee(COLA)).length) { const x = l[0]; let r = null; try { const q = await fetch(SERVIDOR + "/ruta-apunta", { method: "POST", keepalive: true, body: JSON.stringify({ ...x, j: idJugador(), n: nombreGuardado(), s: miFicha() || undefined }) }); if (q.status >= 500 || q.status === 429 || q.status === 401) return; r = q.ok ? await q.json() : {}; } catch (e) { return; } ALMACEN.setItem(COLA, JSON.stringify(lee(COLA).filter((y) => y.id !== x.id))); if (r.vengado) avisa(x.id); } mira(true); }
  const envia = () => { if (!SERVIDOR) return; if (manda) return manda; return (manda = vacia().finally(() => (manda = null))); };
  const de = (r) => D && D.r[r] || null;
  return {
    mira, envia, cuando(f) { avisa = f; }, apunta(x) { const l = lee(COLA); l.push(x); ALMACEN.setItem(COLA, JSON.stringify(l.slice(-40))); (manda || Promise.resolve()).then(envia); },
    lider: (r, k) => { const x = de(r); return x ? { caidos: x.l[k][0], vengados: x.l[k][1], pasan: x.l[k][2], luchas: x.l[k][3], u: x.u[k].filter((q) => q[3] !== nombreGuardado()) } : null; },
    total: (r) => { const x = de(r); return x ? x.l.reduce((n, l) => n + l[0], 0) : 0; }, peor: (r) => { const x = de(r); if (!x) return -1; const m = Math.max(...x.l.map((l) => l[0])); return m ? x.l.findIndex((l) => l[0] === m) : -1; },
    top: (r, dura) => { const x = de(r) || {}; return (dura ? x.topd : x.top) || []; }, mio: (r, dura) => (M && M.r[r + (dura ? "-r" : "")]) || null,
    vengados: () => { const v = lee(VISTAS); return M ? M.v.filter((x) => !v.includes(x[0])) : []; }, vistos(l) { ALMACEN.setItem(VISTAS, JSON.stringify([...lee(VISTAS), ...l].slice(-60))); },
  };
})();
