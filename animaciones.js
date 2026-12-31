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
    constructor(r, pos = [0, 0, 0], eje) { this.r = r; this.poner(pos[0], pos[1], pos[2]); this.eje = eje || r.eje; this.edad = 0; this.resto = 0; this.va = false; this.p = []; this.h = []; this.fz = r.fuerzas; this.libre = 200; }
    poner(x, y, z) { const b = this.r.base; this.pos = [x + b[0], y + b[1], z === undefined ? this.pos[2] : z + b[2]]; }
    // un proyectil que ya ha llegado se corta de golpe cuando se acaba su partícula más vieja, como en la consola
    get llego() { const r = this.r, q = this.p[this.p.length - 1]; return q ? q.t >= q.vida : this.va && !(r.vidaE && this.edad < r.vidaE); }
    get acabado() { const r = this.r; return this.quitado || (r.solo && this.va && r.vidaE && this.edad > r.vidaE && !this.p.length && !this.h.length); }
    soltar() {
      const r = this.r, total = this.resto + r.n, n = Math.floor(total); this.resto = total - n;
      let a, b, c; if (r.emi >= 2 && r.emi !== 4) {
        const e = r.circ === 3 ? norma(this.eje) : EJES[r.circ]; let up = [0, 1, 0]; if (Math.abs(e[1]) > 0.9998) up = [1, 0, 0];
        a = norma(cruz(e, up)); b = norma(cruz(e, a)); c = norma(cruz(a, b));
      }
      const echar = (v) => [0, 1, 2].map((k) => v[0] * a[k] + v[1] * b[k] + v[2] * c[k]);
      for (let i = 0; i < n; i++) {
        if (this.libre-- <= 0) return;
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
        this.mover(q, this.fz);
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
          this.mover(q, r.h.fuerzas ? this.fz : []); q.t++;
        }
        this.h = this.h.filter((q) => q.t <= q.vida);
      }
      this.edad++;
    }
    criar(q) {
      const h = this.r.h;
      for (let i = 0; i < h.n && this.libre-- > 0; i++) this.h.unshift({ p: q.p.slice(), v: q.v.map((x) => x * h.vel + rango(h.vAzar)), e: q.e.slice(), esc: q.esc * q.s * (h.prop + 1) / 64, s: 1, c: h.suyo ? h.color : q.c, a0: q.a0 * (q.a + 1) >> 5, a: 31,
        ang: h.rot ? q.ang : 0, giro: h.rot === 2 ? q.giro : 0, vida: h.vida, t: 0, x: h.tex, des: 0 });
    }
  }

  // ---------- el dibujo (WebGL) ----------
  const VER = "?v=1227r";                               // sube a la vez para guiones, partículas, fondos y dibujos: así nadie mezcla versiones
  let gl = null, lienzo = null, prog, buf, perdidas = 0, roto = !(window.CSS && CSS.supports && CSS.supports("translate", "1px"));      // sin translate suelto (Android de antes de 2022) saldría doble: sin animación
  function abrirGL() {
    if (gl || roto) return !!gl;
    try {
      lienzo = document.createElement("canvas"); lienzo.className = "r-anim"; lienzo.setAttribute("aria-hidden", "true");
      gl = lienzo.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false, depth: false, stencil: true });
      if (!gl) { roto = true; return false; }
      const este = gl; lienzo.addEventListener("webglcontextlost", () => { if (gl === este) { gl = null; if (++perdidas > 3) roto = true; } });      // el iPhone lo tira en segundo plano: el siguiente ataque hace otro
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
    if (t.gl && t.con === gl) return t.gl;
    t.con = gl; const x = t.gl = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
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
    const u = r.persp ? 250 / (9.28 - q.p[2] - q.e[2]) : PPU;      // unos pocos ataques van con perspectiva: lo lejano, más pequeño (medido en el juego)
    const [cx, cy] = mapa(129 + u * (q.p[0] + q.e[0]), 96.5 - u * (q.p[1] + q.e[1]));
    const esc = u * mapa.z, col = [...q.c.map((c) => c / 31), alfa / 31];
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
  /* Los demás ataques se leen del propio guión del juego (img/anim/guiones.json, lo saca guiones.py): una lista de órdenes por ataque.
     Aquí cada orden hace lo mismo que en la consola. Las posiciones, por bando: dónde nace cada cosa según el código de sitio del juego. */
  const POS = { 1: "normal", 6: "rayo", 8: "bomba", 10: "rayo2", 14: "rayo3", 16: "hipno", 18: "tri", 20: "canon", 22: "voz", 24: "silbo", 26: "dragon", 30: "relevo", 31: "burbuja", 32: "aliento" };
  const mas = (n, yo, ella) => { SITIO.yo[n] = yo; SITIO.ella[n] = ella; };
  mas("rayo3", [-2.1074, -1.6934, 0], [3.1504, 1.247, 0]); mas("hipno", [-3.0625, -0.9375, 0], [1.3262, 1.6309, 0]); mas("tri", [-2.3516, -1.4297, 0], [3.209, 2.752, 0]); mas("canon", [-1.0117, -1.2695, 0], [4.0508, 1.2617, 0]);
  mas("voz", [-3.0469, -1.0469, 0], [3.2188, 1.8594, 0]); mas("silbo", [-0.4375, -1.0312, 0], [4.125, 0.8125, 0]); mas("dragon", [-2.0312, -1.0156, 0], [2.6562, 1.0938, 0]); mas("relevo", [-2.6904, -0.8516, 0], [2.6562, 1.8691, 0]); mas("burbuja", [-1.4063, -1.0625, 0], [2.3164, -0.4844, 0]); mas("aliento", [-1.125, -1.0938, 0], [1.8613, 0.5488, 0]);
  const RECTO = [EJE.recto.yo, EJE.recto.ella], CHORRO = [EJE.chorro.yo, EJE.chorro.ella], EJ = { 1: RECTO, 2: RECTO, 4: RECTO, 5: RECTO, 6: CHORRO, 7: CHORRO, 8: [[0.588, 0.3047, 0], [-0.377, -0.2285, 0]], 10: [[0.3438, 0.3047, 0], [-0.295, -0.2285, 0]], 12: [[0.6172, 0.3877, 0], [-1.041, -1.2344, 0]], 14: [[0.4766, 0.2676, 0], [-0.4922, -0.2363, 0]],
    16: [[0.7812, 0.42, 0], [-0.8594, -0.4824, 0]], 18: [[0.3906, -0.0156, 0], [-0.4531, -0.3926, 0]], 20: [[0.875, 0.5, 0], [-0.8281, -0.4336, 0]], 3: [[-0.1953, 0.293, 0.122], [-0.1953, 0.293, 0.122]], 22: [[-0.8325, -0.6455, 0], [-0.8325, -0.6455, 0]], 24: [[0.6992, 0.916, 0], [-0.7188, 0.3555, 0]], 25: [[-0.8398, 0.4766, 0], [-0.8398, 0.4766, 0]], 26: [[0.9219, 0.5156, 0], [-1.4648, -0.537, 0]] };
  const ejeDe = (n, b) => { const e = EJ[n] || EJ[n - 1]; return e && e[b === "yo" ? 0 : 1]; };
  const col16 = (c) => rgb(c).map((x) => x / 31), css16 = (c) => { const v = rgb(c).map((x) => x * 8); return `rgb(${v})`; }, S = Math.sin, C = Math.cos, V = 2 * Math.PI;
  const recta = (a, b, n) => { const p = en((b - a) * F / n); return (i) => Math.floor((a * F + p * i) / F); };      // de a hasta b en n pasos, con los redondeos de la consola
  function* leerGuion(e, G) {
    const P = G.p, v = Array(8).fill(0), pila = [], lazos = [], cop = e.cop, yo = e.quien, otro = G.u ? yo : yo === "yo" ? "ella" : "yo", em = {};
    const rol = (r) => (r === 0 ? yo : r === 1 ? otro : r === 4 ? "yo" : r === 5 ? "ella" : null);
    const cuales = (m) => (m & 2048 ? [m & 2 ? "yo" : 0, m & 8 ? "ella" : 0] : m & 64 ? ["yo", "ella"] : m & 32 ? [otro] : [m & 2 ? yo : 0, m & 8 ? otro : 0]).filter(Boolean);
    const quedan = (i) => { for (; i < P.length; i++) { if (/^(CreateE|em2|Shake$|MoveBattler)/.test(P[i][0])) return true; if (P[i][0] === "End") return false; if (P[i][0] === "ir") return quedan(P[i][1]); } return false; };
    const nace = (ps, r, cb, ex) => {
      if (!e.hay(ps, r)) return null;
      const lejos = e.persp(ps), N = (b, s = "normal") => (lejos && s === "normal" ? (b === "yo" ? [-2.34, -1.33, 0.146] : [2.7, 1.07, -1.28]) : SITIO[b][s].slice()), fijo = { 1: "ella", 2: "yo", 3: yo, 4: otro, 19: yo, 20: otro, 21: yo }[cb];
      if (cb !== 17) return e.nace(ps, r, fijo ? N(fijo) : [0, 0, 0]);
      const [prio, tgt, pos, eje, bhv] = ex.shift(), ini = tgt === 1 || tgt === 3 ? otro : yo, fin = ini === yo ? otro : yo, fx = (x) => x / F; let p = [0, 0, 0];
      const lee = (dir1) => { const q = ex.shift() || [1, 0, 0, 0], d = q[0] === 1 || ini === "yo" ? 1 : -1; return [q[1], q[2], dir1 ? q[3] : q[3] * d].map((x, i) => fx(x) * (i < 2 ? d : 1)); };
      if (pos === 3) p = lee(true); else if (pos === 4 || pos === 5 || pos === 12 || pos === 13) { const o = lee(); p = N(pos === 4 ? ini : pos === 5 ? fin : pos === 12 ? yo : otro).map((x, i) => x + o[i]); }
      else if (pos === 34) p = N(ini); else if (pos) p = POS[pos] ? N(ini, POS[pos]) : N(fin, POS[pos - 1]);
      const m = e.nace(ps, r, p, eje ? ejeDe(eje, ini) : null, !pos); if (prio) m.atras = prio === 2;
      for (let b = 1; b < 14; b++) if (bhv >> b & 1) {
        const q = ex.shift(); if (!q) break;
        const d = q[1] === 1 || ini === "yo" ? 1 : -1, k = b === 1 ? "g" : b < 6 ? "m" : b < 8 ? "s" : "v", f = m.fz.find((x) => x.k === k); if (!f) continue;
        if (b === 4 || b === 12) { let t = q[0] === 0 ? f.v.map((x) => x * d) : q[0] === 1 ? [2, 3, 4].map((i) => fx(q[i]) * d) : q[0] === 2 ? N(ini) : q[0] === 3 ? N(fin) : q[0] === 4 ? N(fin).map((x) => x * q[2] / q[3]) : [0, 0, 0]; f.v = t.map((x, i) => (b === 4 && i === 2 ? x : x - p[i])); }
        else if (b === 5 || b === 13) f.f = (q[0] ? fx(q[2]) : f.f) * d; else if (b === 6) f.a = (q[0] ? ang(q[2]) : f.a) * d; else if (b === 7) f.eje = q[0] ? q[2] : f.eje; else if (b === 1) f.v = q[0] === 1 ? [2, 3, 4].map((i) => fx(q[i]) * d) : p.map((x) => -x);
      }
      return m;
    };
    for (const p of [0, 1, 2, 3]) e.persp(p, false);
    const lado = (b) => (b === "yo" ? 1 : -1), st = e.st;
    const mueve = (b, dx, dy, n, pre) => e.hacer((function* () { if (!b) return; const s = st[b], X = recta(s.x, s.x + dx * lado(b), n), Y = recta(s.y, s.y + dy * lado(b), n); if (pre) yield pre; for (let i = 1; i <= n; i++) { s.x = X(i); s.y = Y(i); yield 1; } yield 1; })());
    // escala desde el suelo: h es lo que queda vacío por debajo del dibujo
    const escala = function* (s, a, b, a2, b2, n, h) { const X = recta(a * 256, b * 256, n), Y = recta(a2 * 256, b2 * 256, n); for (let i = 1; i <= n; i++) { s.sx = X(i) / 256; s.sy = Y(i) / 256; s.oy = en((80 - 2 * h) * (1 - s.sy) / 2); yield 1; } yield 1; };
    const lleva = (id, A, B, n, sal, frena, antes, arco, curva) => { const m = em[id]; if (!m) return; const u = 172 / F, w = (x) => en(x / u), X = recta(w(A[0]), w(B[0]), n), Y = recta(w(A[1]), w(B[1]), n), r = arco ? (i) => Math.floor(C(V * (0.25 + 0.5 * i / n)) * -arco) : () => 0, pon = (i) => m.poner(X(i) * u, (Y(i) + (i ? r(i) : 0)) * u + (curva ? S(V * i / n) : 0));
      pon(sal); e.hacer((function* () { if (antes) yield antes; for (let i = sal + 1; i <= n; i++) { yield 1; if (!frena) pon(i); } while (!m.llego) yield 1; m.quitado = true; })()); };
    // dibujos sueltos (vasos, garras, manos, ojos): x e y en píxeles de la pantalla de la consola
    const dibujo = (cual, hoja) => {
      const D = LIBRO.d[hoja], pone = (x, y, o) => { const d = { h: hoja, S: D.s[0], x, y, sx: 1, sy: 1, a: 1, v: true, t: 0, cada: 1, ...o }; e.dib.push(d); return d; }, quita = (...L) => { e.dib = e.dib.filter((d) => !L.includes(d)); };
      const l = lado(yo), cx = (b) => (b === "yo" ? 64 : 192), cy = (b) => (b === "yo" ? 112 : 48) + e.baja(b);
      if (cual === "TRICK") e.hacer((function* () {
        const s = st[yo], B = e.baja(yo); for (const [p, q, n] of [[1, 0.7, 8], [0.7, 1.2, 3], [1.2, 1, 3]]) { yield 1; yield* escala(s, 1, 1, p, q, n, B); } s.sy = 1; s.oy = 0; yield 1; yield 27;
        const V2 = [pone(100, 106, { tras: true }), pone(180, 91)]; yield 2;
        for (const z of [1, -1, 1, 1, 1]) { const P0 = V2.map((d) => [d.x, d.y]); yield 1; for (let t = 1; t <= 10; t++) { V2.forEach((d, n) => { const A0 = P0[n], B0 = P0[1 - n], m = t / 10; d.x = A0[0] + (B0[0] - A0[0]) * m; d.y = A0[1] + (B0[1] - A0[1]) * m - 40 * z * (n ? -1 : 1) * S(Math.PI * m); d.tras = d.y >= 80 && d.x <= 128; }); yield 1; } yield 1; }
        for (let t = 7; t >= 0; t--) { V2[0].a = V2[1].a = t / 8; yield 1; } quita(...V2); yield 2; })());
      else if (cual === "FRENZY_PLANT") e.hacer((function* () {      // 27/12: ocho raíces del atacante al rival, una cada 4 tiques
        const q = yo === "yo" ? 2 : 4, R = [...Array(8)].map((_, i) => { const m = (q + 2 * i) / 20; return pone(cx(yo) + (cx(otro) - cx(yo)) * m, cy(yo) + (cy(otro) - cy(yo)) * m, { flip: i % 2 === 1, cada: 0, tras: yo === "yo" ? i > 3 : i < 4 }); });
        for (let t = 0; t < 160; t++) { R.forEach((d, i) => { if (t === 4 * i) d.cada = 1; if (t === 128 + 4 * i) d.v = false; }); yield 1; }
        quita(...R); })());
      else if (cual === "METAL_CLAW") e.hacer((function* () {
        const X = cx(otro), Y = cy(otro), G4 = [[-32, 0, 1], [-32, 32, 1], [32, 0, 0], [32, 32, 0]].map(([x, y, fl]) => pone(X + x, Y + y, { flip: !!fl, cada: fl ? 1 : 0 }));
        yield 10; G4[2].cada = G4[3].cada = 1; yield 30; quita(...G4); yield 1; })());
      else if (cual === "TAUNT") e.hacer((function* () { const d = pone(128, 80, { S: D.s[yo === "yo" ? 0 : 1], a: 0 }); for (let t = 1; t <= 45; t++) { d.a = Math.min(15, t) / 15; yield 1; } for (let t = 14; t >= 0; t--) { d.a = t / 15; yield 1; } quita(d); yield 1; })());
      else if (cual === "SWAGGER") e.hacer((function* () {
        const d = pone(0, 0, { v: false });
        for (const [x, y, w] of [[24 * l, -16, 0], [-24 * l, -24, 5]]) { if (w) yield w; d.x = cx(otro) + x; d.y = cy(otro) + y; d.sx = d.sy = 1; d.v = true; yield 1; for (const [p, q, n] of [[1, 1.4, 4], [1.4, 1.2, 2]]) { for (let t = 1; t <= n; t++) { d.sx = d.sy = p + (q - p) * t / n; yield 1; } yield 1; } d.v = false; }
        quita(d); yield 2; })());
      else if (cual === "SCARY_FACE") {
        e.hacer((function* () { const s = st[yo]; for (const [p, q] of [[1, 1.5], [1.5, 1]]) { for (let t = 1; t <= 12; t++) { s.sy = p + (q - p) * t / 12; yield 1; } yield 1; } s.sy = 1; })());
        e.hacer((function* () { const d = pone(cx(yo) + 32 * l, cy(yo), { sx: 0.5, sy: 0.5, cada: 2 }), m = yo === "yo" ? -24 : 8; for (let t = 1; t <= 32; t++) { d.sx = d.sy = 0.5 + 0.7 * t / 32; d.y = cy(yo) + m * t / 32; yield 1; } yield 1; for (let t = 7; t >= 0; t--) { d.a = t / 8; yield 1; } quita(d); yield 2; })());
      } else if (cual === "FAKE_OUT") e.hacer((function* () { const d = pone(cx(otro), cy(otro), { a: 0, cada: 2 }); yield 1; for (let t = 1; t <= 8; t++) { d.a = t / 8; yield 1; } while (d.t < 93) yield 1; for (let t = 7; t >= 0; t--) { d.a = t / 8; yield 1; } quita(d); yield 1; })());
    };
    // gira w grados apoyado en un punto (medido desde el centro del dibujo)
    const apoya = (s, px, py, w) => { const r = w * Math.PI / 180; s.r = w; s.dx = px - (px * C(r) - py * S(r)); s.dy = py - (px * S(r) + py * C(r)); };
    const espera = (n) => e.hacer((function* () { yield n; })());
    for (let i = 0, tope = 0; i < P.length && tope < 5000; tope++) {
      const o = P[i++], [c, a, b, d, f, g, h, j, k] = o;
      if (/^[A-Z]/.test(c) && !/^(Create|SetV|Set[EB]|Wait|Delay|Begin|End|Switch|Restore|Reset|Add|Remove|SetPokemonSpriteV|SetCam|Return$)/.test(c)) { const w = c === "MoveBattler" ? [f, b, d, a] : o.slice(1); for (let q = 0; q < 8; q++) v[q] = w[q] || 0; }
      switch (c) {
        case "End": if (a) yield e.fin; return;
        case "ir": i = a; break;
        case "llama": pila.push(i); i = a; break;
        case "vuelve": i = pila.pop(); break;
        case "lado": i = (a === 0 ? yo : otro) === "yo" ? b : d; break;
        case "Delay": yield a + 2; break;
        case "BeginLoop": lazos.push([i, a]); break;
        case "EndLoop": { const l = lazos[lazos.length - 1]; if (--l[1] > 0) i = l[0]; else lazos.pop(); break; }
        case "SetVar": v[a] = b; break;
        case "ResetVars": v.fill(0); break;
        case "SetBgSwitchVar": e.pasoFondo(a, b); break;
        case "WaitForAnimTasks": yield e.quietos; break;
        case "WaitForAllEmitters": yield quedan(i) ? e.vacio : e.fin; break;
        case "WaitForBgSwitch": yield e.fondoListo; break;
        case "CreateEmitter": case "CreateEmitterEx": case "em2": {
          const ex = []; let q = i; while (P[q] && P[q][0] === "SetExtraParams") ex.push(P[q++].slice(1)); i = q;
          const x = c === "CreateEmitterEx" ? [a, d, f, b] : c === "em2" ? [a, yo === "yo" ? b : d, f, 0] : [a, b, d, 0]; em[x[3]] = nace(x[0], x[1], x[2], ex); break; }
        case "SwitchBg": e.hacer(e.fondoJ(a, v.slice(), b >> 16), true); break;
        case "RestoreBg": e.hacer(e.quitaFondoJ(v[4] ? BLANCO : NEGRO), true); break;
        case "FadeBg": e.hacer(e.veloJ(css16(g), b, d, f, a === 0 && e.tapado())); break;
        case "FadeBattlerSprite": { const q = cuales(a)[0]; if (q) e.tine(q, col16(f), g, h || 0, Math.max(1, d), b); break; }
        case "Shake": e.sacudeJ(cuales(g), a, b, d, f, g & 1024); break;
        case "ShakeBg": e.tiemblaJ(a, b, d, f, g, h === 1); break;
        case "HideBattler": for (const q of cuales(a)) st[q].h = !!b; break;
        case "MoveBattler": mueve(cuales(a)[0], b, d, f); break;
        case "MoveBattlerX": case "MoveBattlerX2": mueve(cuales(d)[0], b, 0, a, 1); break;
        case "MoveBattlerOffScreen": { const q = cuales(a)[0]; if (q) { const s = st[q], X = recta(s.x, q === "yo" ? -144 : 144, b); e.hacer((function* () { for (let n = 1; n <= b; n++) { s.x = X(n); yield 1; } yield 1; })()); } break; }
        case "MoveBattlerToDefaultPos": for (const q of cuales(a)) st[q].x = st[q].y = 0; break;
        case "MoveEmitterA2BLinear": case "MoveEmitterA2BParabolic": { const w = j === 1 ? [otro, yo] : [yo, otro], u = 172 / F * lado(yo), B = SITIO[w[1]].normal; lleva(a, SITIO[w[0]].normal, [B[0] + b * u, B[1] + d * u], g, (k || 0) >>> 16, (k & 65535) > 0, c.endsWith("r") ? f : 0, c.endsWith("c") ? h : 0, o[9]); break; }
        case "ScaleBattlerSprite": { const q = cuales(a)[0], [, , x1, x2, y1, y2, ref, cic, fr] = o; if (q) e.hacer((function* () { const s = st[q]; let n = Math.max(1, cic & 65535), hold = cic >>> 16; yield 1; while (n--) { yield* escala(s, x1 / ref, x2 / ref, y1 / ref, y2 / ref, fr >>> 16, 16); if (hold) { yield hold; hold = 0; } yield* escala(s, x2 / ref, x1 / ref, y2 / ref, y1 / ref, fr & 65535, 16); } s.sx = s.sy = 1; s.oy = 0; })()); break; }
        case "BulkUp": e.hacer((function* () { const s = st[yo]; for (const [x1, x2, y1, y2, n] of [[1, 1.5, 1, 0.5, 10], [1.5, 0.5, 0.5, 1.5, 10], [0.5, 1, 1.5, 1, 5], [1, 1.5, 1, 1.5, 5], [1.5, 1, 1.5, 1, 5]]) yield* escala(s, x1, x2, y1, y2, n, e.baja(yo)); s.sx = s.sy = 1; s.oy = 0; })()); break;
        case "Return": e.hacer((function* () { const s = st[yo], y0 = s.y; for (const [p, q] of [[0, 32], [32, 0], [0, 32], [32, 0]]) { yield 1; const Y = recta(p, q, 6); for (let n = 1; n <= 6; n++) { s.y = y0 + Y(n); yield 1; } yield 1; } s.y = y0; })()); break;
        case "Teleport": e.hacer((function* () { const s = st[yo], B = e.baja(yo); yield 1; yield* escala(s, 1, 0.1, 1, 1.8, 10, B); yield 1; const y0 = s.y + s.oy, Y = recta(y0, y0 - 112, 5); s.oy = 0; for (let n = 1; n <= 5; n++) { s.y = Y(n); yield 1; } yield 1; s.h = true; s.sx = s.sy = 1; s.y = 0; yield 6; })()); break;
        case "RevolveBattler": case "QuickAttack": {
          const q = c === "QuickAttack" ? yo : cuales(a)[0]; if (!q) break; const n = c === "QuickAttack" ? 8 : d, rev = c === "QuickAttack" ? 1 : b, rx = c === "QuickAttack" ? 32 * lado(yo) : 16, ry = c === "QuickAttack" ? -8 : -4, s = st[q], x0 = s.x, y0 = s.y;
          e.hacer((function* () { for (let t = 1; t <= n * rev; t++) { s.x = x0 + Math.floor(S(V * t / n) * rx); s.y = y0 + 8 + Math.floor(C(V * t / n) * ry); yield 1; } s.x = x0; s.y = y0; yield 1; })());
          if (c === "QuickAttack") [0, 1].forEach((z) => { const K = cop[z]; if (!K) return; K.v = false; K.mas = true; e.hacer((function* () { yield 2 + 2 * z + 1; K.v = true; for (let t = 1; t <= 10; t++) { K.x = Math.floor(S(V * t / 10) * 32 * lado(yo)); K.y = 8 + Math.floor(C(V * t / 10) * -8); yield 1; } K.v = false; })()); });
          break; }
        case "BlinkAttacker": e.hacer((function* () { const s = st[yo]; for (let n = 0; n < a * 2; n++) { yield b + 1; s.h = !s.h; } yield b + 1; s.h = false; })()); break;
        case "MegahornAttacker": e.hacer((function* () { const s = st[yo]; yield 1; for (let n = 0; n < 4; n++) for (const x of [4, 0, -4, 0]) { s.dx = x; yield 1; } s.dx = 0; yield 1; for (const [p, q] of [[0, 1], [1, 0]]) { for (let t = 1; t <= 4; t++) { const z = p + (q - p) * t / 4; s.x = en(40 * z) * lado(yo); s.y = en(-7 * z) * lado(yo); yield 1; } yield p ? 1 : 10; } s.x = s.y = 0; })()); break;
        case "MegahornDefender": e.hacer((function* () { const s = st[otro]; yield 1; for (let t = 1; t <= 4; t++) { s.x = -10 * t * lado(otro); s.y = 4 * t * lado(otro); yield 1; } yield 1; for (let n = 0; n < 4; n++) for (const x of [4, 0, -4, 0]) { s.dx = x; yield 1; } s.dx = 0; yield 1; for (let t = 3; t >= 0; t--) { s.x = -10 * t * lado(otro); s.y = 4 * t * lado(otro); yield 1; } yield 1; })()); break;
        case "DrillPeck": e.hacer((function* () { const s = st[yo], gira = (g) => { const a = g * lado(yo) * Math.PI / 180, p = -40 * lado(yo); s.r = g * lado(yo); s.dx = p - (p * C(a) - 40 * S(a)); s.dy = 40 - (p * S(a) + 40 * C(a)); };      // gira apoyado en su esquina de atrás
          for (let t = 1; t <= 3; t++) { s.x = Math.floor(-32 * t / 3) * lado(yo); yield 1; } yield 1; for (let t = 1; t <= 8; t++) { gira(20 * t / 8); yield 1; } yield 4; for (let t = 1; t >= 0; t--) { s.x = -16 * t * lado(yo); yield 1; } yield 34; for (let t = 3; t >= 0; t--) { gira(5 * t); yield 1; } yield 1; })()); break;
        case "Confusion": e.hacer((function* () { const s = st[otro], K = cop[0]; if (K) { K.brillo = 31 / 16; K.x = 0; } for (const [n, x1, x2, y1, y2] of [[7, 1, 1.2, 1, 1.5], [4, 1.2, 1, 1.5, 1]]) for (let t = 1; t <= n + 1; t++) { const z = Math.min(1, t / n); s.dx = [2, 0, -2, 0][(t + (n === 4 ? 8 : 0) - 1) % 4]; if (K) { K.x = s.dx; K.sx = x1 + (x2 - x1) * z + (t % 2 ? 0.1 : -0.1); K.sy = y1 + (y2 - y1) * z; } yield 1; } s.dx = 0; yield 1; })()); break;
        case "Superpower": espera(1); break;
        case "FakeOutCurtain": e.hacer(e.telon()); break;
        case "FakeOut": e.sacudeJ([otro], 2, 0, 1, 2); e.hacer((function* () { const s = st[otro], B = e.baja(otro); yield 1; yield* escala(s, 1, 0.7, 1, 3, 4, B); yield 1; yield* escala(s, 0.7, 1, 3, 1, 3, B); s.sx = s.sy = 1; s.oy = 0; yield 1; })()); break;
        case "Grito": case "SetExtraParams": break;
        case "SetCameraProjection": e.persp(a, !b); break;
        case "RevolveEmitter": { const m = em[o[1]]; if (!m) break; const [, , x1, x2, y1, y2, rx, ry, n, w] = o, B = SITIO[w ? otro : yo].normal, u = 172 / F, gr = Math.PI / 180;      // 27/12: Anillo Ígneo, el fuego da vueltas alrededor
          const pon = (i) => m.poner(B[0] + Math.floor(Math.sin((x1 + (x2 - x1) * i / n) * gr) * rx) * u, B[1] + Math.floor(Math.cos((y1 + (y2 - y1) * i / n) * gr) * ry) * u);
          pon(1); e.hacer((function* () { for (let i = 2; i <= n; i++) { yield 1; pon(i); } while (!m.llego) yield 1; m.quitado = true; })()); break; }
        case "WaitForPartialBgSwitch": yield e.fondoMedio; break;
        case "ScrollSwitchedBg": e.hacer(e.onda(a), true); break;
        // Forcejeo y Azote: se bambolea cada vez menos; con a distinto de 0, tiembla el rival
        case "Flail": if (a) { e.sacudeJ([otro], b, d, f, g); break; } e.hacer((function* () { const s = st[yo]; for (const [w, n] of [[20, 3], [15, 3], [10, 2], [5, 2], [0, 1]]) for (const z of [-1, 1]) { for (let t = 1; t <= n; t++) { apoya(s, 0, 100, z * w * (1 - 2 * (1 - t / n))); yield 1; } yield 1; } apoya(s, 0, 0, 0); yield 1; })()); break;
        case "RotateMon": { const q = f === 1 ? yo : otro, z = lado(q), w = (b - a) * 360 / 65535 * z, px = f === 1 ? g : 40 * (f === 2 ? -z : z), py = f === 1 ? h : 40, s = st[q]; e.hacer((function* () { for (const vuelve of [0, 1]) { for (let t = 1; t <= d; t++) { apoya(s, px, py, w * (vuelve ? 1 - t / d : t / d)); yield 1; } yield 1; } apoya(s, 0, 0, 0); yield 1; })()); break; }
        case "PlayfulHops": { const q = a ? otro : yo, s = st[q]; e.hacer((function* () { let z = lado(q) === 1 ? 1 : -1; for (let n = 0; n < 4; n++) { const px = -16 * z, W = [5, 10, 15, 15, 10, 5, 0, 0], Y = [0, 1, 2, 2, 1, 0, 0, 0]; for (let t = 0; t < 8; t++) { apoya(s, px, 50, W[t] * z); s.oy = Y[t]; yield 1; } z = -z; } apoya(s, 0, 0, 0); s.oy = 0; yield 1; })()); break; }
        case "Growth": e.hacer((function* () { const s = st[yo], B = e.brilla(yo, [1, 1, 1]); for (let n = 0; n < 4; n++) { yield 1; for (let t = 1; t <= 6; t++) { const z = n % 2 ? 1 - t / 6 : t / 6; s.sx = s.sy = 1 + 0.15 * z; B.v = Math.round(6 * z); yield 1; } yield 1; } B.v = 0; s.sx = s.sy = 1; yield 1; })()); break;
        case "Splash": e.hacer((function* () { const s = st[yo], B = e.baja(yo), y0 = s.y; for (let n = 0; n < 3; n++) { for (const [x1, x2, y1, y2, p, q] of [[1, 1.2, 1, 0.8, 0, 16], [1.2, 1, 0.8, 1.2, 16, 0], [1, 1, 1.2, 1, 0, 0]]) { yield 1; for (let t = 1; t <= 5; t++) { const m = t / 5; s.sx = x1 + (x2 - x1) * m; s.sy = y1 + (y2 - y1) * m; s.y = y0 + p + (q - p) * m; s.oy = (80 - 2 * B) * (1 - s.sy) / 2; yield 1; } yield 1; } yield 1; } s.sx = s.sy = 1; s.oy = 0; s.y = y0; yield 1; })()); break;
        case "ShadowPunch": { const s = st[yo], L = [cop[0], cop[1]].filter(Boolean); for (const K of L) { K.gris = K.atras = true; K.a = 0.5; } e.hacer((function* () { const x0 = s.x; for (const [p, q, N] of [[0, 48, [3, 6, 8]], [48, 0, [3, 6, 9]]]) { yield 1; for (let t = 1; t <= N[2]; t++) { const m = (n) => x0 + p + (q - p) * Math.min(1, t / n); s.x = m(N[0]); L.forEach((K, i) => { K.x = m(N[i + 1]); }); yield 1; } yield 1; } s.x = x0; })()); break; }
        case "FaintAttack": { const s = st[yo], K = cop[0]; s.h = true; e.hacer((function* () { const pon = (al, t) => { if (K) { K.a = al; K.x = Math.floor(S(V * t / 16) * 32 * lado(yo)); K.y = 8 + Math.floor(C(V * t / 16) * -8); } }; for (let t = 1; t <= 32; t++) { pon(1 - t / 32, t); yield 1; } yield 17; for (let t = 1; t <= 32; t++) { pon(t / 32, 0); yield 1; } s.h = false; yield 1; })()); break; }
        case "Extrasensory": { const s = st[otro]; let z = 1; const filas = e.filas = { n: otro, f: null }; s.h = true;      // el rival se retuerce línea a línea
          e.hacer((function* () { for (const [paso, amp] of [[5, 16], [-5, -16], [10, 20]]) for (let t = 0; t < 18; t++) { z = -z; const w = z; filas.f = (y) => Math.floor(S(Math.PI * (1 + (y + 8) / 80)) * (amp + (y >> 1 & 1 ? w : -w))) + Math.trunc((y - 40) * paso / 10); yield 1; } s.h = false; e.filas = null; yield 1; })()); break; }
        case "ScalePokemonSprite": { const K = cop[k]; if (K) { K.a = b / 16; const B = e.baja(K.n), y0 = K.y; e.hacer((function* () { for (let n = Math.max(1, h); n > 0; n--) for (const [p, q, N] of [[d, f, o[7] >>> 16], [f, d, o[7] & 65535]]) { yield 1; for (let t = 1; t <= N; t++) { K.sx = K.sy = (p + (q - p) * t / N) / g; K.y = y0 + (80 - 2 * B) * (1 - K.sy) / 2; yield 1; } yield 1; } })()); } break; }
        case "Muneco": e.muneco = yo; break;
        case "Dibujo": dibujo(a, b); break;
        case "Surf": e.hacer((function* () {               // la ola: en el juego se suma a lo de detrás, por eso sale casi blanca
          const O = e.ola(yo === "yo" ? 0 : 1); let al = 0; const [X, Y] = yo === "yo" ? [76, 120] : [144, 64], pon = (sx, sy) => O.pon(X, Y + en(24 * (1 - sy)), sx, sy, al / 16); yield 1;
          for (let t = 1; t <= 12; t++) { al++; pon(1 - 0.4 * t / 12, 0.05 + 1.45 * t / 12); yield 1; } yield 1; yield 4;
          for (let t = 1; t <= 10; t++) { al--; pon(0.6 + 0.9 * t / 10, 1.5 - 1.45 * t / 10); yield 1; } O.fuera(); yield 2; })()); break;
        case "ScrollCustomBg": e.hacer((function* () {
          const M = e.marea(), r = h && yo === "ella" ? -1 : 1; let x = b * r, y = d * r + 84 * r, dx = f * r, dy = g * r, al = 0, ot = 31, fase = 0, t = 0, listo = false; const meta = j;
          for (;;) {
            if (fase === 0) { let n = 0; if (al < meta - 2) al += 2; else n++; if (ot > 9) ot -= 2; else n++; if (n === 2) { al = meta; ot = 7; fase++; } }
            else if (fase === 1) { if (listo) fase++; }
            else { let n = 0; if (al > 2) al -= 2; else n++; if (ot < 29) ot += 2; else n++; if (n === 2) break; }
            if (dy > 0 ? y >= 512 : dy < 0 && y <= -412) listo = true;
            x += dx; y += dy; if (k < t) { dy = dy < 0 ? dy + 1 : 0; dx = dx < 0 ? dx + 1 : 0; t = 0; } else t++;
            M.pon(x, y, Math.min(1, al / 16), Math.min(1, ot / 16)); yield 1;
          }
          M.fuera(); yield 1; })()); break;
        case "NightShadeAttacker": e.hacer((function* () { const K = cop[0]; if (!K) return; K.mas = true; K.c = [1, 1, 1]; K.t = 4; K.sx = K.sy = 1.4; for (let t = 1; t <= 8; t++) { K.f = t / 8; yield 1; } yield 34; for (let t = 1; t <= 8; t++) { K.sx = K.sy = 1.4 - 0.4 * t / 8; yield 1; } K.v = false; yield 2; })()); break;
        case "NightShadeDefender": e.tine(otro, [0, 0, 0], 16, 0, 1); e.sacudeJ([otro], 4, 0, 1, 4); break;
        case "StatChangeMetal": e.hacer((function* () { const m = e.metal = { n: yo, y: 0, a: 12 }; yield 2; for (let t = 0; t < 21; t++) { m.y -= 6; yield 1; } while (m.a > 0) { m.a--; m.y -= 6; yield 1; } e.metal = null; yield 1; })()); break;
        case "PixelatePokemonSprite": { const K = cop[a]; e.hacer((function* () { if (K) K.v = true; let m = d; while (b > 0 ? m < 15 : m > 0) { m += b; if (K) K.mos = m; yield 1; } yield 1; })()); break; }
        case "SetBgGrayscale": e.gris(a); break;
        case "AddPokemonSprite": { const q = rol(a); if (q) cop[d] = { n: q, x: st[q].x, y: st[q].y, sx: 1, sy: 1, a: 1, v: !st[q].h, sigue: !!b, brillo: 1, t: 0 }; break; }
        case "RemovePokemonSprite": delete cop[a]; break;
        case "SetPokemonSpriteVisible": if (cop[a]) cop[a].v = !!b; break;
        case "RenderPokemonSprites": espera(a); break;
        case "DarkVoid": { const K = cop[a]; if (K) { if (o[6]) K.corta = 62; e.hacer((function* () { let n = 0; const topes = [[5, 7, 4], [10, 12, 4], [15, 17, 4], [22, 24, 8]], ya = 35 + Math.floor(Math.random() * 5); for (let t = 0; t < b; t++) { const z = topes[n]; if (z ? t >= z[0] && (t === z[1] || Math.random() < 0.5) : t > ya && n < 20) { K.y += z ? z[2] : 4; n++; if (n >= 20) K.v = false; } yield 1; } K.v = false; })()); } break; }
        case "SetPokemonSpritePriority": { const K = cop[a]; if (K) { K.atras = d === 2; e.hacer((function* () { yield b; K.v = false; })()); } break; }
        case "AlphaFadePokemonSprite": e.hacer((function* () { const L = [0, 1, 2, 3].filter((q) => a >> q & 1).map((q) => cop[q]).filter(Boolean); for (let t = 0; t <= h; t++) { for (const K of L) K.a = Math.max(0, Math.min(16, b + (d - b) * t / h)) / 16; yield 1; } yield 1; })()); break;
        case "FadePokemonSprite": { const K = cop[0]; e.hacer((function* () { for (let t = f; ; t += Math.sign(g - f) * d) { if (K) { K.c = col16(h); K.t = t; } yield b + 1; if (t === g) break; } })()); break; }
      }
    }
  }
  const cache = {}; let LIBRO = null, pidiendo = null;
  const libro = () => pidiendo || (pidiendo = traePesado("img/anim/guiones.json" + VER).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((x) => { LIBRO = x; return x; }).catch(() => { pidiendo = null; return null; }));
  const tiene = (id) => !roto && !quieto() && (!!GUIONES[id] || !!(LIBRO && LIBRO.m[id])), bajaSpa = (n) => traePesado(`img/anim/${n}.spa${VER}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(leerSpa), foto = (f) => new Promise((si) => { const i = new Image(); i.onload = i.onerror = si; FOTOS[f] = i; i.src = `img/anim/fondo_${f}.webp${VER}`; }), FOTOS = {};
  let pidiendoD = null, hoja = null, laminaImg = null; const imagen = (u) => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = `img/anim/${u}${VER}`; });
  const dibujos = () => pidiendoD || (pidiendoD = Promise.all([traePesado("img/anim/dibujos.json" + VER).then((r) => r.json()), imagen("dibujos.webp"), imagen("metal.webp"), imagen("ola_yo.webp"), imagen("ola_ella.webp")]).then(([d, h, m]) => { LIBRO.d = d; hoja = h; laminaImg = m; }).catch((x) => { pidiendoD = null; throw x; }));
  const recorte = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; f(x); return { img: c }; };
  const celda = (c) => { const z = c.join(); if (celda.de !== gl) { celda.de = gl; celda.m = {}; } return celda.m[z] = celda.m[z] || recorte(c[2], c[3], (x) => x.drawImage(hoja, c[0], c[1], c[2], c[3], 0, 0, c[2], c[3])); };
  const mosaico = (s, n) => { s.mos = s.mos || {}; return s.mos[n] = s.mos[n] || recorte(80, 80, (x) => { const g = document.createElement("canvas"); g.width = g.height = 80; const y = g.getContext("2d", { willReadFrequently: true }); y.drawImage(s.img, 0, 0, 80, 80); const d = y.getImageData(0, 0, 80, 80).data, m = n + 1; for (let j = 0; j < 80; j += m) for (let i = 0; i < 80; i += m) { const o = (j * 80 + i) * 4; if (d[o + 3] > 127) { x.fillStyle = `rgb(${d[o]},${d[o + 1]},${d[o + 2]})`; x.fillRect(i, j, m, m); } } }); };
  const sombra = () => { if (sombra.de !== gl) { sombra.de = gl; sombra.t = recorte(22, 7, (x) => { x.fillStyle = "#58505c"; [14, 18, 22, 22, 22, 18, 14].forEach((w, y) => x.fillRect(11 - w / 2, y, w, 1)); }); } return sombra.t; };
  // el dibujo en grises, algo más oscuro (las estelas de Puño Sombra)
  const grises = (s) => { s.mos = s.mos || {}; return s.mos.gris = s.mos.gris || recorte(80, 80, (x) => { x.drawImage(s.img, 0, 0, 80, 80); const D = x.getImageData(0, 0, 80, 80), d = D.data; for (let i = 0; i < d.length; i += 4) d[i] = d[i + 1] = d[i + 2] = (d[i] * 76 + d[i + 1] * 151 + d[i + 2] * 29) / 256 * 196 / 256; x.putImageData(D, 0, 0); }); };
  const lamina = (i, y) => recorte(80, 80, (x) => { const o = ((-y % 256) + 256) % 256; x.drawImage(laminaImg, 0, 0, 80, 256, 0, o - 256, 80, 256); x.drawImage(laminaImg, 0, 0, 80, 256, 0, o, 80, 256); x.globalCompositeOperation = "destination-in"; x.drawImage(i, 0, 0, 80, 80); });
  const traerG = async (id) => { const L = await libro(), g = L && L.m[id]; if (!g) return null; if (g.d) await dibujos(); const ks = Object.keys(g.s), xs = await Promise.all([...ks.map((k) => bajaSpa(g.s[k])), ...g.f.flatMap((f) => (L.f[f][1] ? ["_yo", "_ella"] : [""]).map((q) => foto(L.f[f][0] + q)))]); return Object.fromEntries(ks.map((k, i) => [k, xs[i]])); };
  const traer = (id) => (!ANIM_MANO[id] ? cache[id] = cache[id] || traerG(id).catch(() => { delete cache[id]; return null; }) : traerM(id));
  const ANIM_MANO = GUIONES, traerM = (id) => (cache[id] = cache[id] || Promise.all([traePesado(`img/anim/${ARCHIVO[id]}.spa${VER}`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(leerSpa),
    ...(FONDO[id] || []).map((f) => new Promise((si) => { const i = new Image(); i.onload = i.onerror = si; i.src = `img/anim/fondo_${f}.webp${VER}`; }))]).then((x) => ({ 0: x[0] })).catch(() => { delete cache[id]; return null; }));
  const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // El dibujo de cada Pokémon, para teñirlo y copiarlo: se espera antes de empezar y se guarda, que si llega tarde el golpe sale sin color
  const SIL = new Map(), silueta = (u) => { if (!SIL.has(u)) SIL.set(u, new Promise((ok) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => { SIL.delete(u); ok(null); }; i.src = u; })); return SIL.get(u); };
  let enCurso = null;
  // Se resuelve al acabar el golpe; el fondo termina de aclararse solo mientras ya baja la vida.
  // quien: "yo" (ataca el de abajo) o "ella". rapidez: 1 normal, 2 en ×2. sigo(): false si el combate ha cambiado
  async function jugar(id, quien, { escena, yo, ella, rapidez = () => 1, sigo = () => true, saltador } = {}) {
    if (enCurso) await enCurso;                       // la salida del ataque anterior aún se está fundiendo
    if (!tiene(id) || quieto() || document.hidden || !abrirGL()) return false;
    const plazo = new Promise((s) => setTimeout(s, 900, null)), pide = traer(id), spa = await Promise.race([pide, plazo]);
    if (!spa) { const p = cache[id]; setTimeout(() => { let ya = false; pide.then(() => { ya = true; }); setTimeout(() => { if (!ya && cache[id] === p) delete cache[id]; }, 0); }, 5000); return false; }      // descarga atascada: que se pueda volver a pedir
    const fotos = await Promise.race([Promise.all([silueta(yo.src), silueta(ella.src)]), plazo]);
    if (!sigo() || document.hidden || !abrirGL()) return false;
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
    const sil = {}, copia = {}; for (const n of ["yo", "ella"]) { const i = fotos && fotos[n === "yo" ? 0 : 1]; if (i) sil[n] = { img: i }; const g = getComputedStyle(im[n]); copia[n] = +g.opacity === 1 && g.visibility === "visible" && g.filter === "none" && g.transform === "none" && (!g.scale || g.scale === "none"); }
    const suelos = [...escena.querySelectorAll(".r-suelo-ella, .r-suelo-yo")], tierra = (dx) => { escena.style.backgroundPositionX = dx ? `calc(50% + ${dx * k}px)` : ""; for (const x of suelos) x.style.translate = dx ? `${dx * k}px 0` : ""; };
    const capas = []; let emisores = [], tareas = [], tinte = [], corta = false;
    const veloz = !GUIONES[id], st = {}; for (const n of ["yo", "ella"]) st[n] = { x: 0, y: 0, dx: 0, dy: 0, sx: 1, sy: 1, oy: 0, r: 0, h: false };
    const aplica = () => { for (const n of ["yo", "ella"]) { const s = st[n], i = im[n], q = i.style, X = s.x + s.dx, Y = s.y + s.dy + s.oy; q.translate = X || Y ? `${X * k}px ${Y * k}px` : ""; q.scale = s.sx !== 1 || s.sy !== 1 ? `${s.sx} ${s.sy}` : ""; q.rotate = s.r ? s.r + "deg" : ""; q.visibility = s.h || e.muneco === n ? "hidden" : ""; } };
    let fondoVivo = null, cambiando = 0, medio = false, ondea = null; const reves = quien === "ella";
    const e = {
      quien, st, cop: {}, dib: [], metal: null, muneco: null, filas: null,
      capa(img, w, h) { const x = document.createElement("i"); x.className = "r-capa"; x.style.cssText = `position:absolute;z-index:1;left:0;top:0;pointer-events:none;image-rendering:pixelated;width:${w * k}px;height:${h * k}px;background-image:url(img/anim/${img}${VER})`; escena.insertBefore(x, velo.nextSibling); capas.push(x); return x; },      // detrás de los Pokémon
      ola(n) { const c = LIBRO.d.surf.c[n], x = e.capa("dibujos.webp", c[2], c[3]); x.style.backgroundSize = `${512 * k}px auto`; x.style.backgroundPosition = `${-c[0] * k}px ${-c[1] * k}px`; x.style.mixBlendMode = "plus-lighter"; x.style.transformOrigin = `${-c[4] * k}px ${-c[5] * k}px`; x.style.opacity = 0; if (n) { escena.insertBefore(x, lienzo.nextSibling); x.style.zIndex = getComputedStyle(lienzo).zIndex; }      // la de la rival pasa por delante de ella
        return { pon(X, Y, sx, sy, a) { const p = mapa(X, Y); x.style.transform = `translate(${(p[0] + fx + c[4]) * k}px,${(p[1] + c[5]) * k}px) scale(${sx},${sy})`; x.style.opacity = a; }, fuera: () => x.remove() }; },
      marea() { const L = ["brightness(0)", ""].map((f) => { const x = e.capa(`ola_${quien}.webp`, W, H); x.style.width = "100%"; x.style.height = "100%"; x.style.backgroundSize = `${256 * k}px ${512 * k}px`; x.style.filter = f; x.style.opacity = 0; return x; }); L[1].style.mixBlendMode = "plus-lighter"; escena.insertBefore(L[0], L[1]);
        return { pon(x, y, a, o) { for (const z of L) z.style.backgroundPosition = `${-x * k}px ${-y * k}px`; L[0].style.opacity = 1 - o; L[1].style.opacity = a; }, fuera: () => L.forEach((x) => x.remove()) }; },
      *telon() { yield 8; tapa.style.opacity = 1; for (let t = 1; t <= 8; t++) { const f = t / 8, g = `rgb(${[255, 255, 255].map((x) => Math.round(x * f))})`, x = 127 * (1 - f), i = `rgba(255,255,255,${f})`; tapa.style.background = `linear-gradient(90deg,${g} calc(50% - ${x * k}px),${i} calc(50% - ${x * k}px),${i} calc(50% + ${x * k}px),${g} calc(50% + ${x * k}px))`; yield 1; } tapa.style.background = BLANCO; for (let v = 14; v >= 0; v -= 2) { yield 1; tapa.style.opacity = v / 16; } tapa.dataset.v = 0; yield 1; }, baja: (n) => baja(im[n]), hay: (p, i) => !!(spa[p] && spa[p].res[i]), persp(p, si) { if (si !== undefined && spa[p]) for (const r of spa[p].res) r.persp = si; return !!(spa[p] && spa[p].res[0] && spa[p].res[0].persp); },
      nace(p, i, pos, eje, libre) { const m = new Emisor(spa[p].res[i], pos, eje); m.fz = m.r.fuerzas.map((x) => ({ ...x, v: x.v && x.v.slice() })); m.spa = spa[p]; emisores.push(m); return m; },
      tapado: () => cuadroF.style.opacity === "1" && !cambiando,
      *veloJ(c, cada, de, hasta, mudo) { if (!mudo) tapa.style.background = c; let n = de; const pon = () => { if (mudo) return; tapa.dataset.v = n; tapa.style.opacity = n / 16; }, p = cada < 0 ? 2 - cada : 2, w = cada < 0 ? 1 : cada + 1; yield 1; pon(); while (n !== hasta) { n += Math.sign(hasta - n) * Math.min(p, Math.abs(hasta - n)); pon(); yield w; } if (w > 2) yield w - 2; },
      *fondoJ(f, v, marcas) {
        cambiando++; medio = false; const c = v[4] ? BLANCO : NEGRO, [n, dos, alto] = LIBRO.f[f]; yield* e.velo(c, 16, 1); medio = true; ondea = FOTOS[n + (dos ? (v[7] && reves ? "_ella" : "_yo") : "")];
        cuadroF.style.backgroundImage = `url(img/anim/fondo_${n}${dos ? (v[7] && reves ? "_ella" : "_yo") : ""}.webp${VER})`; cuadroF.style.backgroundSize = alto ? "calc(512 * var(--p)) calc(256 * var(--p))" : ""; cuadroF.style.opacity = 1; cuadroF.style.backgroundPosition = "0 0";
        if (marcas & 2) { const s = v[6] && reves ? -1 : 1, B = fondoVivo = { x: v[2] * s, y: v[3] * s, dx: v[0] * s, dy: v[1] * s }; e.hacer((function* () { while (fondoVivo === B) { B.x += B.dx; B.y += B.dy; cuadroF.style.backgroundPosition = `calc(${-B.x} * var(--p)) calc(${-B.y} * var(--p))`; yield 1; } })(), true); }
        yield* e.velo(c, 0, 1); yield 1; cambiando--;
      },
      *quitaFondoJ(c) { cambiando++; yield* e.velo(c, 16, 1); fondoVivo = null; cuadroF.style.opacity = 0; cuadroF.style.backgroundSize = cuadroF.style.backgroundPosition = ""; yield* e.velo(c, 0, 1); cambiando--; },
      pasoFondo(i, x) { if (fondoVivo) fondoVivo[["dx", "dy", "x", "x"][i]] = x; }, fondoListo: () => !cambiando, fondoMedio: () => medio,
      // el fondo ondula línea a línea durante n pasos
      *onda(n) { const x = document.createElement("canvas"), g = x.getContext("2d"), i = ondea; if (!i || !i.width) return; x.width = W; x.height = H; x.style.cssText = "position:absolute;left:0;top:0;width:100%;height:100%;opacity:1;image-rendering:pixelated"; velo.insertBefore(x, tapa); capas.push(x);
        for (let t = 0; t < n && cuadroF.style.opacity === "1"; t++) { for (let y = 0; y < H; y++) { const o = Math.floor(Math.sin(((y + 2 * t) % 192) * Math.PI / 180) * 32); for (let X = -o - 512; X < W; X += 512) if (X > -512) g.drawImage(i, 0, Math.min(255, y), 512, 1, X, y, 512, 1); } yield 1; } x.remove(); },
      brilla(n, c) { const t = { n, c, v: 0 }; tinte.push(t); return t; },
      gris(si) { escena.style.filter = ""; velo.style.backdropFilter = velo.style.webkitBackdropFilter = si ? "grayscale(1)" : ""; },
      sacudeJ(quienes, dx, dy, cada, veces, tambien) { e.hacer((function* () { yield 1; for (let n = 0; n < veces; n++) for (const s of [1, 0, -1, 0]) { for (const q of quienes) { st[q].dx = s * dx; st[q].dy = s * dy; } if (tambien) cuadroF.style.translate = `${-s * dx * k}px 0`; yield Math.max(1, cada); } for (const q of quienes) st[q].dx = st[q].dy = 0; cuadroF.style.translate = ""; yield 1; })()); },
      // tiembla el fondo del ataque o, si no hay, el del combate con sus bases
      tiemblaJ(dx, dy, cada, veces, ciclos) { const pon = (s) => { const t = s ? `${-s * dx * k}px ${-s * dy * k}px` : ""; if (cuadroF.style.opacity === "1") cuadroF.style.translate = t; else { escena.style.backgroundPosition = s ? `calc(50% + ${-s * dx * k}px) ${-s * dy * k}px` : ""; for (const x of suelos) x.style.translate = t; } }; e.hacer((function* () { for (let c = 0; c <= ciclos; c++) { for (let n = 0; n < veces; n++) for (const s of [1, 0, -1, 0]) { pon(s); yield Math.max(1, cada); } pon(0); yield 1; } })()); },
      sale(i, x, s = "normal", eje) { const q = x && cual(x === "rival" ? "rival" : "yo"), m = new Emisor(spa[0].res[i], q ? SITIO[q][s] : [0, 0, 0], eje && EJE[eje][quien]); m.spa = spa[0]; emisores.push(m); return m; },
      *velo(c, hasta, cada = 2, cola = cada - 1) { tapa.style.background = c; let v = +tapa.dataset.v || 0; yield 1; while (v !== hasta) { v += Math.sign(hasta - v) * Math.min(2, Math.abs(hasta - v)); tapa.dataset.v = v; tapa.style.opacity = v / 16; yield cada; } if (cola) yield cola; },
      destello(c) { tapa.style.background = c; tapa.style.opacity = 10 / 16; tapa.dataset.v = 0; e.hacer((function* () { yield 2; tapa.style.opacity = 0; })()); },
      *fondo(f, c, paso, igual) {
        yield* e.velo(c, 16, 1); cuadroF.style.backgroundImage = `url(img/anim/fondo_${f}.webp${VER})`; cuadroF.style.opacity = 1; cuadroF.style.backgroundPositionX = "0px";
        if (paso) e.hacer((function* () { let x = 0; const d = igual || quien === "yo" ? 1 : -1; while (cuadroF.style.opacity === "1") { x -= paso * d; cuadroF.style.backgroundPositionX = `calc(${x} * var(--p))`; yield 1; } })(), true);
        yield* e.velo(c, 0, 1); yield 2;
      },
      *quitaFondo(c) { yield* e.velo(c, 16, 1); cuadroF.style.opacity = 0; yield* e.velo(c, 0, 1); },
      sacude(x, dx, veces, cada = 1) { e.hacer((function* () { const i = st[cual(x)]; yield 1; for (let n = 0; n < veces; n++) for (const s of [1, 0, -1, 0]) { i.dx = s * dx; yield cada || 1; } i.dx = 0; })()); },
      // tiembla el suelo: los dos Pokémon y, un paso por detrás, el fondo con las bases
      *terremoto(dx) { for (let n = 0; n <= 20; n++) { const s = n < 20 ? [1, 0, -1, 0][n % 4] * dx : 0; for (const i of [st.yo, st.ella]) i.dx = s; yield 1; tierra(s); } },
      tiemblaFondo(dy, veces) { e.hacer((function* () { for (let n = 0; n < veces; n++) for (const s of [1, -1]) { cuadroF.style.backgroundPositionY = `${-s * dy * k}px`; yield 2; } cuadroF.style.backgroundPositionY = ""; })()); },
      tine(x, c, hasta, rato, veces = 1, cada = 0) { const t = { n: x === "ella" ? x : x === "yo" && veloz ? x : cual(x), c, v: 0 }; tinte.push(t); e.hacer((function* () { for (let n = 0; n < veces; n++) { yield 2; while (t.v < hasta) { t.v++; yield 1 + cada; } yield 1 + (n ? 0 : rato); while (t.v > 0) { t.v--; yield 1 + cada; } yield 2; } })()); },
      lleva(m, n, salta = 0) { const S = SITIO[quien].normal, D = SITIO[otro].normal, u = 172 / F, p = (i) => [0, 1].map((q) => Math.trunc(Math.trunc(S[q] / u) + (Math.trunc(D[q] / u) - Math.trunc(S[q] / u)) * i / n) * u); m.poner(...p(salta)); e.hacer((function* () { for (let i = salta + 1; i <= n; i++) { yield 1; m.poner(...p(i)); } while (!m.llego) yield 1; m.quitado = true; })()); },
      hacer(g, fondo) { tareas.push({ g, n: 0, fondo }); },
      quietos: () => !tareas.some((x) => !x.fondo), pega() { golpeado = true; },
      vacio: () => !emisores.some((m) => !m.acabado),
      fin: () => { const ya = !emisores.some((m) => !m.acabado); if (ya) golpeado = true; return ya; },
    };
    const avanza = (t) => { if (typeof t.n === "function") { if (!t.n()) return true; t.n = 0; } if (t.n > 1) { t.n--; return true; } const s = t.g.next(); t.n = s.value; return !s.done; };
    const ritmo = Math.max(RITMO, veloz ? (LIBRO.m[id].t || 0) / 2.3 : 0);      // los larguísimos van algo más rápidos: ninguno pasa de unos 2,3 s
    let golpeado = false; const guion = { g: GUIONES[id] ? GUIONES[id](e) : leerGuion(e, LIBRO.m[id]), n: 0 }; let vivo = true, tope = veloz ? 700 : 420, pasos = 0;
    // la consola no pasa de 200 partículas a la vez por ataque
    const paso = () => { if (vivo) vivo = avanza(guion); { const L = tareas; tareas = []; const siguen = L.filter(avanza); tareas = siguen.concat(tareas); } for (const d of e.dib) d.t += d.cada; for (const m of emisores) { m.libre = 200; for (const o of emisores) if (o.spa === m.spa) m.libre -= o.p.length + o.h.length; m.paso(); } emisores = emisores.filter((m) => !m.acabado); aplica(); tope--; pasos++; };
    const dibuja = () => {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); de = null; grupo(0);
      // los Pokémon van en la misma capa que los efectos, como en la consola: encima de ellos el humo se acumula; sobre el fondo, no
      const caja = (n, s) => { const i = im[n], x = i.offsetLeft / k - fx + 40 + s.x + (s.dx || 0), y = i.offsetTop / k + 40 + s.y + (s.dy || 0) + (s.oy || 0), a = (s.r || 0) * Math.PI / 180, A = Math.cos(a) * 40, B = Math.sin(a) * 40; return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => [x + p * A * s.sx - q * B * s.sy, y + p * B * s.sx + q * A * s.sy]); };
      const copias = (atras) => { for (const K of Object.values(e.cop)) if (K.v && K.a > 0 && !!K.atras === atras && sil[K.n]) { const s = K.sigue ? { ...st[K.n] } : K, q = caja(K.n, s); volcar(); grupo(0); let alto = 1; if (K.corta !== undefined) { alto = Math.max(0, Math.min(1, (im[K.n].offsetTop / k + K.corta - q[0][1]) / 80)); if (!alto) continue; q[2][1] = q[3][1] = q[0][1] + 80 * alto; } cuadro(K.mos ? mosaico(sil[K.n], K.mos) : K.gris ? grises(sil[K.n]) : sil[K.n], q, 1, alto, K.mas ? [16 / 11, 16 / 11, 16 / 11, 11 / 16 * (K.f === undefined ? 1 : K.f)] : [K.brillo, K.brillo, K.brillo, K.a]); if (K.t) { volcar(); gl.uniform1f(modo, 1); cuadro(sil[K.n], q, 1, 1, [...K.c, K.t / 16 * K.a]); volcar(); gl.uniform1f(modo, 0); } } };
      const sueltos = (tras) => { for (const d of e.dib) if (d.v && d.a > 0 && !!d.tras === tras) { let t = d.t, f = 0; const F2 = d.S.f; while (f < F2.length - 1 && t >= F2[f][1]) t -= F2[f++][1]; const c = LIBRO.d[d.h].c[F2[f][0]], p = mapa(d.x, d.y), X = (x) => p[0] + (d.flip ? -1 : 1) * x * d.sx, Y = (y) => p[1] + y * d.sy, [ox, oy] = [c[4], c[5]]; cuadro(celda(c), [[X(ox), Y(oy)], [X(ox + c[2]), Y(oy)], [X(ox + c[2]), Y(oy + c[3])], [X(ox), Y(oy + c[3])]], 1, 1, [1, 1, 1, d.a]); volcar(); } };
      // si la rival salta, en el juego se le ve la sombra en el suelo
      if (st.ella.y < -1 && !st.ella.h && copia.ella) { const x = im.ella.offsetLeft / k - fx + 29 + st.ella.x, y = im.ella.offsetTop / k + 74.5 - baja(im.ella), q = [[x, y], [x + 22, y], [x + 22, y + 7], [x, y + 7]]; cuadro(sombra(), q, 1, 1, [1, 1, 1, 1]); volcar(); }
      copias(true); sueltos(true);
      if (e.muneco && !st[e.muneco].h) { const n = e.muneco, c = LIBRO.d.muneco.c[n === "yo" ? 0 : 1], s = st[n], x = im[n].offsetLeft / k - fx + 40 + s.x + s.dx + c[4], y = im[n].offsetTop / k + 40 - baja(im[n]) + s.y + s.dy + c[5] + (n === "yo" ? 16 : 26); cuadro(celda(c), [[x, y], [x + c[2], y], [x + c[2], y + c[3]], [x, y + c[3]]], 1, 1, [1, 1, 1, 1]); volcar(); }
      for (const n of ["ella", "yo"]) if (!golpeado && sil[n] && copia[n] && !st[n].h && e.muneco !== n) cuadro(sil[n], caja(n, st[n]), 1, 1, [1, 1, 1, 1]);
      if (e.filas && e.filas.f && sil[e.filas.n]) { const L = e.filas, x = recorte(160, 80, (g) => { for (let y = 0; y < 80; y++) g.drawImage(sil[L.n].img, 0, y, 80, 1, 40 - L.f(y), y, 80, 1); }), q = caja(L.n, { ...st[L.n], sx: 2 }); cuadro(x, q, 1, 1, [1, 1, 1, 1]); volcar(); gl.deleteTexture(x.gl); de = null; }
      for (const t of tinte) if (t.v && sil[t.n] && !st[t.n].h) { const o = sil[t.n]; volcar(); gl.uniform1f(modo, 1); cuadro(o, caja(t.n, st[t.n]), 1, 1, [...t.c, t.v / 16]); volcar(); gl.uniform1f(modo, 0); }
      for (const m of emisores.slice().reverse()) { const r = m.r, padres = () => { grupo(r.junto); if (!r.sinPadre) for (const q of m.p) pintar(q, r, r, m.spa.tex[q.x], mapa); }, hijos = () => { grupo(r.juntoH); if (r.h) for (const q of m.h) pintar(q, r, r.h, m.spa.tex[q.x], mapa); }; if (r.hijosAntes) { hijos(); padres(); } else { padres(); hijos(); } }
      copias(false); volcar(); grupo(0);
      if (e.metal && sil[e.metal.n]) { const m = e.metal, x = lamina(sil[m.n].img, m.y); cuadro(x, caja(m.n, st[m.n]), 1, 1, [1, 1, 1, m.a / 16]); volcar(); gl.deleteTexture(x.gl); de = null; }
      sueltos(false);
    };
    let hecho; const golpe = new Promise((ok) => { hecho = ok; });
    if (saltador) saltador(() => { corta = true; });
    enCurso = (async () => { try {
      await new Promise((ya) => {
        let antes = 0, cuenta = 0, fuera = false; const acaba = () => { fuera = true; clearTimeout(seguro); ya(); }, seguro = setTimeout(acaba, 9000);
        const tic = (t) => { if (fuera) return; try {
          if (!gl || !sigo() || document.hidden || (!vivo && !tareas.some((x) => !x.fondo)) || tope <= 0 || corta) return acaba();
          if (ANIM.aMano) { ANIM.aMano = { paso, dibuja, seguir: () => requestAnimationFrame(tic), acabado: () => !vivo && !tareas.some((x) => !x.fondo), emisores: () => emisores, pasos: () => pasos }; return ANIM.listo && ANIM.listo(); }
          cuenta += antes ? Math.min(150, t - antes) * ritmo * rapidez() / 1000 : 1; antes = t;
          while (cuenta >= 1) { paso(); cuenta--; }
          dibuja(); if (golpeado) hecho(true); requestAnimationFrame(tic);
        } catch (e) { console.error(e); acaba(); } };
        requestAnimationFrame(tic);
      });
    } finally {
      for (const i of [yo, ella]) i.style.translate = i.style.scale = i.style.rotate = i.style.visibility = ""; if (/^(roar|whirlwind)$/.test(id) && st[otro].h && !corta && sigo() && !im[otro].classList.contains("fuera")) im[otro].style.visibility = "hidden"; tierra(0);      // el echado no vuelve a asomar: ponerPoke enseña al siguiente
      escena.style.backgroundPosition = ""; cuadroF.style.translate = ""; cuadroF.style.backgroundPositionY = "";
      tapa.style.opacity = 0; tapa.dataset.v = 0; cuadroF.style.opacity = 0; if (gl) { gl.clear(gl.COLOR_BUFFER_BIT); for (const s of [sil.yo, sil.ella]) if (s) for (const x of [s, ...Object.values(s.mos || {})]) if (x.gl) gl.deleteTexture(x.gl); }
      for (const x of capas) x.remove(); lienzo.remove(); velo.remove(); enCurso = null; hecho(true);
    } })();
    if (ANIM.aMano) await enCurso;
    return golpe;
  }
  // Pase lo que pase aquí, el combate sigue: si algo falla, sin animación y limpio
  const seguro = (...a) => jugar(...a).catch((x) => { console.error(x); for (const n of document.querySelectorAll(".r-velo, .r-anim, .r-capa")) n.remove(); enCurso = null; return false; });
  return { jugar: seguro, fin: () => enCurso || Promise.resolve(), GUIONES, tiene, libro: () => LIBRO, traer: (ids) => { if (!quieto()) libro().then(() => { for (const id of ids) if (tiene(id)) traer(id); }); }, leerSpa, leerGuion };
})();
