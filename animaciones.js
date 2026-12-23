/* Animaciones de los ataques, como en Platino (prueba, 23/12). Tres piezas:
   1) leerSpa: lee los efectos del juego tal cual (img/anim/*.spa: emisores de partículas y sus texturas)
   2) Emisor: mueve las partículas con las mismas cuentas que la consola
   3) GUIONES: qué pasa en cada ataque y cuándo (30 pasos por segundo en el juego; aquí van más rápido, RITMO)
   Solo se dibuja mientras dura un ataque. Si el navegador no puede (sin WebGL) o falta algo, jugar() devuelve false y el combate sigue como antes. */
const ANIM = (() => {
  "use strict";
  const RITMO = 75, F = 4096, r8 = () => Math.floor(Math.random() * 256), rango = (n) => n * (Math.random() * 2 - 1);
  const doble = (n, r) => n * (255 + r - 2 * r * Math.random()) / 256, baja = (n, r) => n * (255 - ((r * r8()) >> 8)) / 256;
  const norma = (v) => { const m = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / m, v[1] / m, v[2] / m]; };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const azar3 = () => norma([rango(1), rango(1), rango(1)]), azar2 = () => { const v = norma([rango(1), rango(1), 0]); return v; };
  const rgb = (c) => [c & 31, c >> 5 & 31, c >> 10 & 31], ang = (a) => a * Math.PI / 32768;

  // ---------- 1) el archivo ----------
  function leerSpa(buf) {
    const d = new DataView(buf), u8 = (o) => d.getUint8(o), u16 = (o) => d.getUint16(o, true), s16 = (o) => d.getInt16(o, true), u32 = (o) => d.getUint32(o, true), fx = (o) => d.getInt32(o, true) / F, f16 = (o) => s16(o) / F;
    const v3 = (o) => [fx(o), fx(o + 4), fx(o + 8)], v16 = (o) => [f16(o), f16(o + 2), f16(o + 4)], res = [], tex = [];
    let o = 32;
    for (let i = 0; i < u16(8); i++) {
      const f = u32(o), b = (n) => f >>> n & 1, m = o + 68, w = u32(m + 4), w2 = u32(m + 8);
      const r = { emi: f & 15, dib: f >> 4 & 3, circ: f >> 6 & 3, gira: b(12), azarAng: b(13), solo: b(14), sigue: b(15), ejePol: f >> 17 & 3, plano: b(19), desfase: b(20), hijosAntes: b(21), sinPadre: b(22), vista: b(23), junto: b(30), juntoH: b(31),
        base: v3(o + 4), n: fx(o + 16), radio: fx(o + 20), largo: fx(o + 24), eje: v16(o + 28), color: rgb(u16(o + 34)), vPos: fx(o + 36), vEje: fx(o + 40), escala: fx(o + 44), aspecto: f16(o + 48), espera: u16(o + 50),
        rMin: s16(o + 52), rMax: s16(o + 54), ang: u16(o + 56), vidaE: u16(o + 60), vidaP: u16(o + 62), aEsc: u8(o + 64), aVida: u8(o + 65), aVel: u8(o + 66),
        cada: u8(m) || 1, alfa: u8(m + 1), aire: u8(m + 2), tex: u8(m + 3), bucle: (w & 255) || 1, estira: (w >> 8 & 65535) / F, tS: 1 << (w >> 24 & 3), tT: 1 << (w >> 26 & 3), dirEsc: w >>> 28 & 7, cara: w >>> 31, px: f16(o + 80), py: f16(o + 82), fuerzas: [] };
      if (w2 & 1) r.tS *= -1; if (w2 & 2) r.tT *= -1;
      o += 88;
      if (b(8)) { r.aS = { a: f16(o), m: f16(o + 2), z: f16(o + 4), i: u8(o + 6), o: u8(o + 7), loop: u16(o + 8) & 1 }; o += 12; }
      if (b(9)) { const q = u16(o + 8); r.aC = { a: rgb(u16(o)), z: rgb(u16(o + 2)), i: u8(o + 4), p: u8(o + 5), o: u8(o + 6), azar: q & 1, loop: q >> 1 & 1, suave: q >> 2 & 1 }; o += 12; }
      if (b(10)) { const q = u16(o), g = u16(o + 2); r.aA = { a: q & 31, m: q >> 5 & 31, z: q >> 10 & 31, r: g & 255, loop: g >> 8 & 1, i: u8(o + 4), o: u8(o + 5) }; o += 8; }
      if (b(11)) { const q = u32(o + 8); r.aT = { t: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => u8(o + k)), n: q & 255, paso: q >> 8 & 255, azar: q >> 16 & 1, loop: q >> 17 & 1 }; o += 12; }
      if (b(16)) {
        const q = u16(o), w3 = u32(o + 16);
        r.h = { fuerzas: q & 1, esc: q >> 1 & 1, alfa: q >> 2 & 1, rot: q >> 3 & 3, sigue: q >> 5 & 1, suyo: q >> 6 & 1, dib: q >> 7 & 3, ejePol: q >> 9 & 3, plano: q >> 11 & 1, vAzar: f16(o + 2), fin: f16(o + 4), vida: u16(o + 6), vel: u8(o + 8) / 256, prop: u8(o + 9), color: rgb(u16(o + 10)),
          n: u8(o + 12), espera: u8(o + 13), cada: u8(o + 14) || 1, tex: u8(o + 15), tS: (1 << (w3 & 3)) * (w3 & 16 ? -1 : 1), tT: (1 << (w3 >> 2 & 3)) * (w3 & 32 ? -1 : 1), cara: w3 >> 6 & 1 };
        o += 20;
      }
      if (b(24)) { r.fuerzas.push({ k: "g", v: v16(o) }); o += 8; }
      if (b(25)) { r.fuerzas.push({ k: "r", v: v16(o), cada: u16(o + 6) || 1 }); o += 8; }
      if (b(26)) { r.fuerzas.push({ k: "m", v: v3(o), f: f16(o + 12) }); o += 16; }
      if (b(27)) { r.fuerzas.push({ k: "s", a: ang(u16(o)), eje: u16(o + 2) }); o += 4; }
      if (b(28)) { r.fuerzas.push({ k: "c", y: fx(o), e: f16(o + 4), t: u16(o + 6) & 3 }); o += 8; }
      if (b(29)) { r.fuerzas.push({ k: "v", v: v3(o), f: f16(o + 12) }); o += 16; }
      res.push(r);
    }
    o = u32(24);
    for (let i = 0; i < u16(10); i++) {
      const q = u32(o + 4), fmt = q & 15, w = 8 << (q >> 4 & 15), h = 8 << (q >> 8 & 15), po = o + u32(o + 12), c0 = q >> 16 & 1, px = new Uint8Array(w * h * 4), t = o + 32;
      for (let k = 0; k < w * h; k++) {
        let c, a = 31;
        if (fmt === 6) { c = u8(t + k) & 7; a = u8(t + k) >> 3; } else if (fmt === 1) { c = u8(t + k) & 31; a = u8(t + k) >> 5; a = (a << 2) + (a >> 1); }
        else { const bits = { 2: 2, 3: 4, 4: 8 }[fmt]; c = u8(t + (k * bits >> 3)) >> (k * bits & 7) & (1 << bits) - 1; if (!c && c0) a = 0; }
        const [r, g, b] = rgb(u16(po + 2 * c)); px.set([r * 8, g * 8, b * 8, a * 255 / 31], k * 4);      // colores de la consola: el blanco es 248, como en los dibujos de los Pokémon
      }
      tex.push({ w, h, px, rS: q >> 12 & 1, rT: q >> 13 & 1, fS: q >> 14 & 1, fT: q >> 15 & 1 });
      o += u32(o + 28);
    }
    return { res, tex };
  }

  // ---------- 2) las partículas ----------
  const EJES = [[0, 0, 1], [0, 1, 0], [1, 0, 0]], en = Math.trunc, tramo = (v, a, u) => (v < a.i ? a.a + en(v * (a.m - a.a) * u / a.i) / u : v < a.o ? a.m : a.z + en((v - 255) * (a.z - a.m) * u / (255 - a.o || 1)) / u);
  class Emisor {
    constructor(r, pos = [0, 0, 0], eje) { this.r = r; this.poner(pos[0], pos[1], pos[2]); this.eje = eje || r.eje; this.edad = 0; this.resto = 0; this.va = false; this.p = []; this.h = []; }
    poner(x, y, z) { const b = this.r.base; this.pos = [x + b[0], y + b[1], z === undefined ? this.pos[2] : z + b[2]]; }
    get acabado() { const r = this.r; return this.quitado || (r.solo && this.va && r.vidaE && this.edad > r.vidaE && !this.p.length && !this.h.length); }
    soltar() {
      const r = this.r, total = this.resto + r.n, n = Math.floor(total); this.resto = total - n;
      let a, b, c; if (r.emi >= 2 && r.emi !== 4) {
        const e = r.circ === 3 ? norma(this.eje) : EJES[r.circ]; let up = [0, 1, 0]; if (Math.abs(e[1]) > 0.9998) up = [1, 0, 0];
        a = norma(cruz(e, up)); b = norma(cruz(e, a)); c = norma(cruz(a, b));
      }
      const echar = (v) => [0, 1, 2].map((k) => v[0] * a[k] + v[1] * b[k] + v[2] * c[k]);
      for (let i = 0; i < n; i++) {
        let p = [0, 0, 0], u = null;
        if (r.emi === 1) p = azar3().map((x) => x * r.radio);
        else if (r.emi === 2) { u = azar2(); p = echar([u[0] * r.radio, u[1] * r.radio, 0]); }
        else if (r.emi === 3) { const t = 2 * Math.PI * i / n; p = echar([Math.sin(t) * r.radio, Math.cos(t) * r.radio, 0]); }
        else if (r.emi === 4) p = azar3().map((x) => x * r.radio * rango(1));
        else if (r.emi === 5) { u = azar2(); p = echar([u[0] * r.radio * rango(1), u[1] * r.radio * rango(1), 0]); }
        else if (r.emi === 6) { u = azar2(); p = echar([u[0] * r.radio, u[1] * r.radio, rango(r.largo)]); }
        else if (r.emi === 7) { u = azar2(); p = echar([u[0] * r.radio * rango(1), u[1] * r.radio * rango(1), rango(r.largo)]); }
        else if (r.emi >= 8) { p = azar3(); if (punto(p, c) < 0) p = p.map((x) => -x); p = p.map((x) => x * r.radio * (r.emi === 9 ? Math.random() : 1)); }
        const mp = doble(r.vPos, r.aVel), me = doble(r.vEje, r.aVel), d = r.emi === 6 ? norma([0, 1, 2].map((k) => u[0] * a[k] + u[1] * b[k])) : p[0] || p[1] || p[2] ? norma(p) : azar3();
        const q = { p, v: [0, 1, 2].map((k) => d[k] * mp + this.eje[k] * me), e: this.pos.slice(), esc: doble(r.escala, r.aEsc), s: 1, c: r.color, a0: r.alfa, a: 31, ang: r.azarAng ? Math.random() * 65536 : r.ang, giro: r.gira ? r.rMin + Math.random() * (r.rMax - r.rMin) : 0,
          vida: Math.floor(baja(r.vidaP, r.aVida)) + 1, t: 0, x: r.tex, des: r.desfase ? r8() : 0 };
        if (r.aC && r.aC.azar) q.c = [r.aC.a, r.color, r.aC.z][Math.floor(Math.random() * 3)];
        if (r.aT) q.x = r.aT.t[r.aT.azar ? Math.floor(Math.random() * r.aT.n) : 0];
        this.p.unshift(q);
      }
    }
    mover(q, fuerzas) {
      const ac = [0, 0, 0], aire = (this.r.aire + 384) / 512;
      for (const f of fuerzas) for (let k = 0; k < 3; k++) {
        if (f.k === "g") ac[k] += f.v[k]; else if (f.k === "r") { if (q.t % f.cada === 0) ac[k] += rango(f.v[k]); }
        else if (f.k === "m") ac[k] += f.f * (f.v[k] - q.p[k] - q.v[k]); else if (f.k === "v") q.p[k] += f.f * (f.v[k] - q.p[k]);
        else if (f.k === "s" && !k) { const [x, y, z] = q.p, c = Math.cos(f.a), s = Math.sin(f.a); q.p = f.eje === 0 ? [x, y * c - z * s, y * s + z * c] : f.eje === 1 ? [x * c + z * s, y, z * c - x * s] : [x * c - y * s, x * s + y * c, z]; }
        else if (f.k === "c" && !k) { const e = q.e[1], y = e + q.p[1]; if ((e < f.y && y > f.y) || (e >= f.y && y < f.y)) { q.p[1] = f.y - e; if (f.t) q.v[1] *= -f.e; else q.t = q.vida; } }
      }
      q.ang += q.giro;
      for (let k = 0; k < 3; k++) { q.v[k] = q.v[k] * aire + ac[k]; q.p[k] += q.v[k]; }
    }
    paso() {
      const r = this.r;
      if (!this.va && this.edad >= r.espera) { this.va = true; this.edad = 0; }
      if (this.va && !this.corta && (!r.vidaE || this.edad < r.vidaE) && this.edad % r.cada === 0) this.soltar();
      for (const q of this.p) {
        const v0 = Math.floor(65535 / q.vida) * q.t >> 8 & 255, v1 = q.des + (Math.floor(65535 / r.bucle) * q.t >> 8) & 255;   // con enteros, como la consola: los cambios caen en el mismo paso
        if (r.aS) q.s = tramo(r.aS.loop ? v1 : v0, r.aS, F);
        if (r.aC && !r.aC.azar) {
          const A = r.aC, v = A.loop ? v1 : v0, mez = (x, y, t) => x.map((n, k) => n + en((y[k] - n) * t + 1e-9 * Math.sign(y[k] - n)));
          q.c = v < A.i ? A.a : v < A.p ? (A.suave ? mez(A.a, r.color, (v - A.i) / (A.p - A.i)) : r.color) : v < A.o ? (A.suave ? mez(r.color, A.z, (v - A.p) / (A.o - A.p)) : A.z) : A.z;
        }
        if (r.aA) q.a = Math.floor(baja(tramo(r.aA.loop ? v1 : v0, r.aA, 1), r.aA.r));
        if (r.aT && !r.aT.azar) { const v = r.aT.loop ? v1 : v0; for (let k = 0; k < r.aT.n; k++) if (v < r.aT.paso * (k + 1)) { q.x = r.aT.t[k]; break; } }
        if (r.sigue) q.e = this.pos.slice();
        this.mover(q, r.fuerzas);
        if (r.h) { const dif = Math.floor(q.t - q.vida * r.h.espera / 256); if (q.t - q.vida * r.h.espera / 256 >= 0 && dif % r.h.cada === 0) this.criar(q); }
        q.t++;
      }
      this.p = this.p.filter((q) => q.t <= q.vida);
      if (r.h) {
        for (const q of this.h) {
          const v = Math.floor(q.t * 256 / q.vida) & 255;
          if (r.h.esc) q.s = r.h.fin + (r.h.fin - 1) * (v - 255) / 255;
          if (r.h.alfa) q.a = Math.floor((255 - v) * 31 / 255);
          if (r.h.sigue) q.e = this.pos.slice();
          this.mover(q, r.h.fuerzas ? r.fuerzas : []); q.t++;
        }
        this.h = this.h.filter((q) => q.t <= q.vida);
      }
      this.edad++;
    }
    criar(q) {
      const h = this.r.h;
      for (let i = 0; i < h.n; i++) this.h.unshift({ p: q.p.slice(), v: q.v.map((x) => x * h.vel + rango(h.vAzar)), e: q.e.slice(), esc: q.esc * q.s * (h.prop + 1) / 64, s: 1, c: h.suyo ? h.color : q.c, a0: q.a0 * (q.a + 1) >> 5, a: 31,
        ang: h.rot ? q.ang : 0, giro: h.rot === 2 ? q.giro : 0, vida: h.vida, t: 0, x: h.tex, des: 0 });
    }
  }

  // ---------- el dibujo (WebGL) ----------
  let gl = null, lienzo = null, prog, buf, roto = false;
  function abrirGL() {
    if (gl || roto) return !!gl;
    try {
      lienzo = document.createElement("canvas"); lienzo.className = "r-anim"; lienzo.setAttribute("aria-hidden", "true");
      gl = lienzo.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false, depth: false, stencil: true });
      if (!gl) { roto = true; return false; }
      lienzo.addEventListener("webglcontextlost", () => { roto = true; gl = null; });
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, "attribute vec2 p,t;attribute vec4 c;uniform vec2 z;varying vec2 u;varying vec4 k;void main(){gl_Position=vec4(p.x/z.x*2.-1.,1.-p.y/z.y*2.,0.,1.);u=t;k=c;}"));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, "precision mediump float;uniform sampler2D s;uniform float m;varying vec2 u;varying vec4 k;void main(){vec4 x=texture2D(s,u);vec4 y=m>.5?vec4(k.rgb,x.a*k.a):x*k;if(y.a<.02)discard;gl_FragColor=y;}"));
      gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("programa");
      gl.useProgram(prog); buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      [["p", 2, 0], ["t", 2, 8], ["c", 4, 16]].forEach(([n, k, o]) => { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 32, o); });
      const mx = gl.getExtension("EXT_blend_minmax"); gl.enable(gl.STENCIL_TEST); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, mx ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA); if (mx) gl.blendEquationSeparate(gl.FUNC_ADD, mx.MAX_EXT);
      return true;
    } catch (e) { roto = true; gl = null; return false; }
  }
  function textura(t) {
    if (t.gl) return t.gl;
    const x = t.gl = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    if (t.img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, t.w, t.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, t.px);
    const env = (r, f) => (r ? (f ? gl.MIRRORED_REPEAT : gl.REPEAT) : gl.CLAMP_TO_EDGE);
    [[gl.TEXTURE_WRAP_S, env(t.rS, t.fS)], [gl.TEXTURE_WRAP_T, env(t.rT, t.fT)], [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    return x;
  }
  /* Mezcla como la consola: lo primero que pinta un punto se lo queda con su color y su opacidad; lo siguiente mezcla el color, pero la opacidad no se suma,
     se queda la mayor. Y las partículas de un emisor «junto» no se mezclan entre ellas. La plantilla guarda qué hay en cada punto: 0 nada, 1 pintado, 2 pintado por un «junto». */
  let junto = 0, lote = [], de = null; const grupo = (j) => { volcar(); junto = j; };
  const volcar = () => {
    if (!lote.length) return;
    const n = lote.length / 8; gl.bindTexture(gl.TEXTURE_2D, textura(de)); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lote), gl.STREAM_DRAW); lote = [];
    for (let i = 0; i < n; i += 6) {
      gl.enable(gl.BLEND);
      if (junto) { gl.stencilFunc(gl.EQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); } else { gl.stencilFunc(gl.LEQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); }
      gl.drawArrays(gl.TRIANGLES, i, 6);
      gl.disable(gl.BLEND); gl.stencilFunc(gl.GREATER, junto ? 2 : 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE); gl.drawArrays(gl.TRIANGLES, i, 6);
    }
  };
  function cuadro(t, v, s, tt, col) {                  // v: cuatro esquinas en píxeles del lienzo (arriba izq., arriba der., abajo der., abajo izq.)
    if (de !== t) { volcar(); de = t; }
    const uv = [[0, 0], [s, 0], [s, tt], [0, tt]];
    for (const i of [0, 1, 2, 0, 2, 3]) lote.push(v[i][0], v[i][1], uv[i][0], uv[i][1], ...col);
  }
  const RAIZ = Math.sqrt(1 / 3), PPU = 24;              // la cámara del juego en los ataques es plana: 24 píxeles por unidad, centrada en 128,96
  function giroPol(tipo, a) {
    const s = Math.sin(a), c = Math.cos(a);
    if (!tipo) return [[c, 0, -s], [0, 1, 0], [s, 0, c]];
    const C = (1 - c) / 3, m = C + s * RAIZ, p = C - s * RAIZ, k = C + c; return [[k, p, m], [m, k, p], [p, m, k]];
  }
  const por = (A, B) => A.map((f) => [0, 1, 2].map((k) => f[0] * B[0][k] + f[1] * B[1][k] + f[2] * B[2][k]));
  function pintar(q, r, d, tex, mapa) {
    const alfa = Math.floor(q.a0 * (q.a + 1) / 32); if (alfa <= 0) return;
    let sy = q.esc, sx = sy * r.aspecto; if (r.dirEsc !== 2) sx *= q.s; if (r.dirEsc !== 1) sy *= q.s;
    const px = d === r ? r.px : 0, py = d === r ? r.py : 0, esq = [[px - 1, py + 1], [px + 1, py + 1], [px + 1, py - 1], [px - 1, py - 1]], an = ang(q.ang);
    let X, Y;                                          // hacia dónde van los lados del dibujo (solo cuentan x e y: la cámara es plana)
    if (d.dib === 0) { const s = Math.sin(an), c = Math.cos(an); X = [c * sx, s * sx]; Y = [-s * sy, c * sy]; }
    else if (d.dib === 1) {
      const [vx, vy] = q.v, m = Math.hypot(vx, vy); if (!m) return;
      const dx = vy / m, dy = -vx / m, z = Math.abs(q.v[2]) / Math.hypot(...q.v), e = sy * ((1 - z) * r.estira + 1); X = [dx * sx, dy * sx]; Y = [-dy * e, dx * e];
    } else {
      let M = giroPol(d.ejePol, an);
      if (d.dib === 3) {
        const u = norma(d.cara ? q.p.map((x) => -x) : q.v), e = Math.abs(u[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], d1 = cruz(u, e), d2 = cruz(u, d1);
        M = por(M, [d1, u, d2]); X = M[0].map((x) => x * sx); Y = (d.plano ? M[2] : M[1]).map((x) => x * sy);
      } else { X = [M[0][0] * sx, M[0][1] * (d.plano ? sy : sy)]; Y = d.plano ? [M[2][0] * sx, M[2][1] * sy] : [M[1][0] * sx, M[1][1] * sy]; }
    }
    const [cx, cy] = mapa(129 + PPU * (q.p[0] + q.e[0]), 96.5 - PPU * (q.p[1] + q.e[1]));
    const esc = PPU * mapa.z, col = [...q.c.map((c) => c / 31), alfa / 31];
    cuadro(tex, esq.map(([a, b]) => [cx + (a * X[0] + b * Y[0]) * esc, cy - (a * X[1] + b * Y[1]) * esc]), d.tS, d.tT, col);
  }

  // ---------- 3) los guiones ----------
  const SITIO = { yo: { normal: [-2.5, -1.5625, 0.0156], rayo: [-1.6035, -0.9766, 0.0156], rayo2: [-1.6406, -1.414, 0.0156], bomba: [-1.5254, -0.7188, 0] }, ella: { normal: [2.5, 0.75, -1.2812], rayo: [2.1484, 1.5781, -1.2812], rayo2: [3.5469, 1.961, -1.2812], bomba: [2.0215, 1.3262, 0] } };
  const EJE = { recto: { yo: [0.9219, 0.5156, 0.374], ella: [-1.0322, -0.666, 0.374] }, chorro: { yo: [0.7754, 0.4785, -0.0723], ella: [-0.7754, -0.4785, 0.0723] } };
  const ROJO2 = "#5c0c0c", NEGRO = "#000", CELESTE = "#b5d5f4", BLANCO = "#f8f8f8";
  const GUIONES = {
    flamethrower: function* (e) { yield* e.velo(ROJO2, 12); e.sale(1, "yo", "rayo", "recto"); yield 52; e.sale(0, "rival"); e.sacude("yo", 2, 14); yield 5; e.tine("rival", [1, 0, 0], 10, 25); e.sacude("rival", 2, 14); yield e.fin; yield* e.velo(ROJO2, 0); },
    thunderbolt: function* (e) { yield* e.velo(NEGRO, 12); e.sale(2, "rival"); yield 7; e.tine("rival", [0, 0, 0], 15, 0); e.sale(0, "rival"); e.sale(1, "rival"); e.sacude("rival", 1, 4); yield 7; e.sale(3, "rival"); e.sacude("rival", 1, 2); yield e.fin; yield* e.velo(NEGRO, 0); },
    icebeam: function* (e) { yield* e.velo(CELESTE, 8); e.sale(1, "yo", "rayo", "recto"); yield 17; e.sale(2, "rival"); e.sale(0, "rival"); e.sacude("rival", 1, 2); yield e.fin; yield* e.velo(CELESTE, 0); },
    hydropump: function* (e) { yield* e.fondo("hydro_pump", NEGRO, -32); e.tiemblaFondo(3, 20); e.sale(3, "yo", "bomba", "recto"); yield 4; e.sale(4, "yo", "rayo2", "chorro"); e.sale(1, "yo", "rayo2", "chorro"); yield 10; e.sacude("yo", 2, 14); e.sale(2, "rival"); e.sale(0, "rival"); e.tine("rival", [0.32, 0.77, 0.52], 10, 25); e.sacude("rival", 2, 14); yield e.fin; yield* e.quitaFondo(NEGRO); },
    shadowball: function* (e) { e.sale(4); e.sale(0); e.sale(1); yield 57; const b = e.sale(2, "yo"); e.lleva(b, 8, 4); e.sale(3, "rival"); e.sacude("rival", 2, 2); e.tine("rival", [0.26, 0.1, 0.26], 14, 0); yield e.fin; },
    energyball: function* (e) { yield* e.velo(NEGRO, 12); e.sale(1, "yo"); yield 32; const b = e.sale(0, "yo"); e.lleva(b, 17); yield 18; e.sale(2, "rival"); e.sacude("rival", 1, 2); e.tine("rival", [0.65, 1, 0.32], 14, 0); yield e.fin; yield* e.velo(NEGRO, 0); },
    closecombat: function* (e) { yield* e.fondo("close_combat", NEGRO, -32, true); e.sale(0, "rival"); e.sale(1, "rival"); e.sale(2, "rival"); e.sacude("rival", 2, 10); yield e.fin; yield* e.quitaFondo(BLANCO); },
    stoneedge: function* (e) { e.sale(2, "rival"); e.sale(3, "rival"); e.sale(1, "rival"); e.sale(0, "rival"); yield 27; e.sacude("rival", 2, 6); yield e.fin; },
    earthquake: function* (e) { e.hacer((function* () { yield 5; e.sale(0, "rival"); })()); yield* e.velo(NEGRO, 10, 2, 0); for (const [n, x] of [12, 10, 8, 6, 4, 2, 1].entries()) { if (n === 5) e.pega(); e.destello(n % 2 ? BLANCO : NEGRO); yield* e.terremoto(x); } yield e.fin; },
    fireblast: function* (e) { e.sale(5, "yo"); yield 22; const b = e.sale(6, "yo"); e.lleva(b, 19); yield 27; for (const k of [0, 1, 2, 3, 4]) e.sale(k, "rival"); yield 7; e.hacer(e.fondo("fire_blast_" + e.quien, NEGRO, 0)); yield 12; e.tine("rival", [1, 0, 0], 10, 0, 2); e.sacude("rival", 2, 8); yield e.quietos; yield e.fin; yield* e.quitaFondo(BLANCO); },
    swordsdance: function* (e) { e.sale(1, "yo"); e.sale(0, "yo"); yield e.fin; },
  };
  const ARCHIVO = { flamethrower: "flamethrower", thunderbolt: "thunderbolt", icebeam: "ice_beam", hydropump: "hydro_pump", shadowball: "shadow_ball", energyball: "energy_ball", closecombat: "close_combat", stoneedge: "stone_edge", earthquake: "earthquake", fireblast: "fire_blast", swordsdance: "swords_dance" };
  const FONDO = { hydropump: ["hydro_pump"], closecombat: ["close_combat"], fireblast: ["fire_blast_yo", "fire_blast_ella"] };
  const cache = {};
  const traer = (id) => (cache[id] = cache[id] || Promise.all([fetch(`img/anim/${ARCHIVO[id]}.spa?v=1`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(leerSpa),
    ...(FONDO[id] || []).map((f) => new Promise((si) => { const i = new Image(); i.onload = i.onerror = si; i.src = `img/anim/fondo_${f}.webp`; }))]).then((x) => x[0]).catch(() => { delete cache[id]; return null; }));
  const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  let enCurso = null;
  // Se resuelve al acabar el golpe; el fondo termina de aclararse solo mientras ya baja la vida.
  // quien: "yo" (ataca el de abajo) o "ella". rapidez: 1 normal, 2 en ×2. sigo(): false si el combate ha cambiado
  async function jugar(id, quien, { escena, yo, ella, rapidez = () => 1, sigo = () => true, saltador } = {}) {
    if (enCurso) await enCurso;                       // la salida del ataque anterior aún se está fundiendo
    if (!GUIONES[id] || quieto() || document.hidden || !abrirGL()) return false;
    const spa = await Promise.race([traer(id), new Promise((s) => setTimeout(s, 900, null))]);
    if (!spa || !sigo()) return false;
    const otro = quien === "yo" ? "ella" : "yo", cual = (x) => (x === "yo" ? quien : otro), im = { yo, ella };
    let velo = escena.querySelector(".r-velo"); if (!velo) { velo = document.createElement("div"); velo.className = "r-velo"; velo.setAttribute("aria-hidden", "true"); velo.innerHTML = "<i></i><b></b>"; }
    escena.insertBefore(velo, escena.querySelector(".r-cintia")); const [cuadroF, tapa] = velo.children;
    escena.insertBefore(lienzo, escena.querySelector(".r-bolas"));
    // el lienzo va en píxeles del juego (los de los Pokémon), para que se vea con el mismo grano
    const R = escena.getBoundingClientRect(), k = yo.offsetWidth / 80 || 2, W = lienzo.width = Math.ceil(R.width / k), H = lienzo.height = Math.ceil(R.height / k);
    const fx = (yo.offsetLeft / k) % 1; lienzo.style.left = fx * k + "px"; lienzo.style.width = W * k + "px";   // cuadrado con los píxeles de los Pokémon
    lienzo.style.height = H * k + "px"; gl.viewport(0, 0, W, H); gl.uniform2f(gl.getUniformLocation(prog, "z"), W, H);
    const modo = gl.getUniformLocation(prog, "m"), sitio = (i, dy) => [i.offsetLeft / k - fx + 40, i.offsetTop / k + 40 - dy], baja = (i) => parseFloat(getComputedStyle(i).getPropertyValue("--baja")) || 0;
    const A = sitio(yo, baja(yo)), B = sitio(ella, baja(ella)), a = [64, 112], b = [192, 48], L2 = 128 * 128 + 64 * 64;
    const mapa = (x, y) => { const t = Math.max(0, Math.min(1, ((x - a[0]) * 128 - (y - a[1]) * 64) / L2)); return [(A[0] + x - a[0]) * (1 - t) + (B[0] + x - b[0]) * t, (A[1] + y - a[1]) * (1 - t) + (B[1] + y - b[1]) * t]; }; mapa.z = 1;
    const sil = {}, copia = {}; for (const n of ["yo", "ella"]) { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => { sil[n] = { img: i }; }; i.src = im[n].src; const g = getComputedStyle(im[n]); copia[n] = +g.opacity === 1 && g.visibility === "visible" && g.filter === "none" && g.transform === "none" && (!g.scale || g.scale === "none"); }
    const suelos = [...escena.querySelectorAll(".r-suelo-ella, .r-suelo-yo")], tierra = (dx) => { escena.style.backgroundPositionX = dx ? `calc(50% + ${dx * k}px)` : ""; for (const x of suelos) x.style.translate = dx ? `${dx * k}px 0` : ""; };
    let emisores = [], tareas = [], tinte = [], corta = false;
    const e = {
      quien,
      sale(i, x, s = "normal", eje) { const q = x && cual(x === "rival" ? "rival" : "yo"), m = new Emisor(spa.res[i], q ? SITIO[q][s] : [0, 0, 0], eje && EJE[eje][quien]); emisores.push(m); return m; },
      *velo(c, hasta, cada = 2, cola = cada - 1) { tapa.style.background = c; let v = +tapa.dataset.v || 0; yield 1; while (v !== hasta) { v += Math.sign(hasta - v) * Math.min(2, Math.abs(hasta - v)); tapa.dataset.v = v; tapa.style.opacity = v / 16; yield cada; } if (cola) yield cola; },
      destello(c) { tapa.style.background = c; tapa.style.opacity = 10 / 16; tapa.dataset.v = 0; e.hacer((function* () { yield 2; tapa.style.opacity = 0; })()); },
      *fondo(f, c, paso, igual) {
        yield* e.velo(c, 16, 1); cuadroF.style.backgroundImage = `url(img/anim/fondo_${f}.webp)`; cuadroF.style.opacity = 1; cuadroF.style.backgroundPositionX = "0px";
        if (paso) e.hacer((function* () { let x = 0; const d = igual || quien === "yo" ? 1 : -1; while (cuadroF.style.opacity === "1") { x -= paso * d; cuadroF.style.backgroundPositionX = `calc(${x} * var(--p))`; yield 1; } })(), true);
        yield* e.velo(c, 0, 1); yield 2;
      },
      *quitaFondo(c) { yield* e.velo(c, 16, 1); cuadroF.style.opacity = 0; yield* e.velo(c, 0, 1); },
      sacude(x, dx, veces, cada = 1) { e.hacer((function* () { const i = im[cual(x)]; yield 1; for (let n = 0; n < veces; n++) for (const s of [1, 0, -1, 0]) { i.style.translate = `${s * dx * k}px 0`; yield cada || 1; } i.style.translate = ""; })()); },
      // tiembla el suelo: los dos Pokémon y, un paso por detrás, el fondo con las bases
      *terremoto(dx) { for (let n = 0; n <= 20; n++) { const s = n < 20 ? [1, 0, -1, 0][n % 4] * dx : 0; for (const i of [yo, ella]) i.style.translate = s ? `${s * k}px 0` : ""; yield 1; tierra(s); } },
      tiemblaFondo(dy, veces) { e.hacer((function* () { for (let n = 0; n < veces; n++) for (const s of [1, -1]) { cuadroF.style.backgroundPositionY = `${-s * dy * k}px`; yield 2; } cuadroF.style.backgroundPositionY = ""; })()); },
      tine(x, c, hasta, rato, veces = 1) { const t = { n: cual(x), c, v: 0 }; tinte.push(t); e.hacer((function* () { for (let n = 0; n < veces; n++) { yield 2; while (t.v < hasta) { t.v++; yield 1; } yield 1 + rato; while (t.v > 0) { t.v--; yield 1; } yield 2; } })()); },
      lleva(m, n, salta = 0) { const S = SITIO[quien].normal, D = SITIO[otro].normal, u = 172 / F, p = (i) => [0, 1].map((q) => Math.trunc(Math.trunc(S[q] / u) + (Math.trunc(D[q] / u) - Math.trunc(S[q] / u)) * i / n) * u); m.poner(...p(salta)); e.hacer((function* () { for (let i = salta + 1; i <= n; i++) { yield 1; m.poner(...p(i)); } while (m.p.length || !m.va) yield 1; m.quitado = true; })()); },
      hacer(g, fondo) { tareas.push({ g, n: 0, fondo }); },
      quietos: () => !tareas.some((x) => !x.fondo), pega() { golpeado = true; },
      fin: () => { const ya = !emisores.some((m) => !m.acabado); if (ya) golpeado = true; return ya; },
    };
    const avanza = (t) => { if (typeof t.n === "function") { if (!t.n()) return true; t.n = 0; } if (t.n > 1) { t.n--; return true; } const s = t.g.next(); t.n = s.value; return !s.done; };
    let golpeado = false; const guion = { g: GUIONES[id](e), n: 0 }; let vivo = true, tope = 420;
    const paso = () => { if (vivo) vivo = avanza(guion); tareas = tareas.filter(avanza); for (const m of emisores) m.paso(); emisores = emisores.filter((m) => !m.acabado); tope--; };
    const dibuja = () => {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); de = null; grupo(0);
      // los Pokémon van en la misma capa que los efectos, como en la consola: encima de ellos el humo se acumula; sobre el fondo, no
      for (const n of ["ella", "yo"]) if (!golpeado && sil[n] && copia[n]) { const i = im[n], x = i.offsetLeft / k + (parseFloat(i.style.translate) || 0) / k - fx, y = i.offsetTop / k; cuadro(sil[n], [[x, y], [x + 80, y], [x + 80, y + 80], [x, y + 80]], 1, 1, [1, 1, 1, 1]); }
      for (const t of tinte) if (t.v && sil[t.n]) { const i = im[t.n], x = i.offsetLeft / k + (parseFloat(i.style.translate) || 0) / k - fx, y = i.offsetTop / k, o = sil[t.n]; volcar(); gl.uniform1f(modo, 1); cuadro(o, [[x, y], [x + 80, y], [x + 80, y + 80], [x, y + 80]], 1, 1, [...t.c, t.v / 16]); volcar(); gl.uniform1f(modo, 0); }
      for (const m of emisores.slice().reverse()) { const r = m.r, padres = () => { grupo(r.junto); if (!r.sinPadre) for (const q of m.p) pintar(q, r, r, spa.tex[q.x], mapa); }, hijos = () => { grupo(r.juntoH); if (r.h) for (const q of m.h) pintar(q, r, r.h, spa.tex[q.x], mapa); }; if (r.hijosAntes) { hijos(); padres(); } else { padres(); hijos(); } }
      volcar();
    };
    let hecho; const golpe = new Promise((ok) => { hecho = ok; });
    if (saltador) saltador(() => { corta = true; });
    enCurso = (async () => { try {
      await new Promise((ya) => {
        let antes = 0, cuenta = 0;
        const tic = (t) => {
          if (!gl || !sigo() || document.hidden || (!vivo && !tareas.some((x) => !x.fondo)) || tope <= 0 || corta) return ya();
          if (ANIM.aMano) { ANIM.aMano = { paso, dibuja, seguir: () => requestAnimationFrame(tic), acabado: () => !vivo && !tareas.some((x) => !x.fondo), emisores: () => emisores }; return ANIM.listo && ANIM.listo(); }
          cuenta += antes ? Math.min(150, t - antes) * RITMO * rapidez() / 1000 : 1; antes = t;
          while (cuenta >= 1) { paso(); cuenta--; }
          dibuja(); if (golpeado) hecho(true); requestAnimationFrame(tic);
        };
        requestAnimationFrame(tic); setTimeout(ya, 9000);
      });
    } finally {
      for (const i of [yo, ella]) i.style.translate = ""; tierra(0); cuadroF.style.backgroundPositionY = "";
      tapa.style.opacity = 0; tapa.dataset.v = 0; cuadroF.style.opacity = 0; if (gl) { gl.clear(gl.COLOR_BUFFER_BIT); for (const s of [sil.yo, sil.ella]) if (s && s.gl) gl.deleteTexture(s.gl); }
      lienzo.remove(); velo.remove(); enCurso = null; hecho(true);
    } })();
    if (ANIM.aMano) await enCurso;
    return golpe;
  }
  return { jugar, GUIONES, tiene: (id) => !!GUIONES[id], traer: (ids) => { if (!quieto()) for (const id of ids) if (GUIONES[id]) traer(id); }, leerSpa };
})();
