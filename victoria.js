// Reto Cintia · la victoria para Renclot (16/12): tu primera victoria del día en modo Renclot se guarda entera para que la vea él.
// Va cifrada: con la llave de aquí solo se puede cerrar. La que la abre y el visor están en su ordenador, no en la web.
"use strict";
const LLAVE = { kty: "EC", crv: "P-256", x: "qFovOmVePo88DT5XF3c0lGTjgfvUcaITSVET0LbmdZA", y: "nQbjAH0Ov657ukIPEUwycqO0T09gRTWwLIeotcvvGSk" };

// Un combate es su sorteo + las jugadas + el equipo: 2~sorteo~jugadas~equipo~huella (2 = con el objeto delante de cada Pokémon; los de antes, 1; 3 = igual que 2, con las reglas del 23/12)
// Jugadas, una letra cada una. Jugador: a-d ataque, 1-6 cambio. Cintia: A-D ataque, J-O cambio, Z Restaurar Todo, Y lo que diga el motor.
const letraDe = ([quien, que]) => {
  const [k, n] = que.split(" ");
  if (quien === "p1") return k === "move" ? "abcd"[n - 1] : n;
  return que === "restaurar" ? "Z" : que === "default" ? "Y" : k === "move" ? "ABCD"[n - 1] : "JKLMNO"[n - 1];
};
const huellaCorta = (R) => { let h = 2166136261; for (const c of huella(R)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(36); };
// Aleatorio (27/12): 4~semilla~jugadas~reglas_sorteo~huella. Solo qué salió en el sorteo (número.variante): el equipo se monta con aleatorio4.js
function empaquetar(R, eq, sorteo) {
  if (sorteo) return ["4", String(R.semilla).replace(/,/g, "_"), R.hechos.map(letraDe).join(""), [R.reglas, ...sorteo.ids.map((i, k) => i.toString(36) + "." + sorteo.variantes[k].toString(36))].join("_"), huellaCorta(R)].join("~");
  const poke = (p) => [p.objeto || 0, p.especie, p.nat, p.hab, p.sexo, ...p.iv, ...p.ataques].map((n) => n.toString(36)).join(".");
  return [R.reglas > 6 ? "5" : R.reglas > 3 ? "3" : "2", String(R.semilla).replace(/,/g, "_"), R.hechos.map(letraDe).join(""), eq.map(poke).join("_"), huellaCorta(R)].join("~");
}
const aTexto = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
async function cerrarConLlave(texto) {
  const c = crypto.subtle, curva = { name: "ECDH", namedCurve: "P-256" };
  const suya = await c.importKey("jwk", LLAVE, curva, false, []), mia = await c.generateKey(curva, true, ["deriveBits"]);      // una llave nueva cada vez
  const aes = await c.importKey("raw", await c.deriveBits({ name: "ECDH", public: suya }, mia.privateKey, 256), "AES-GCM", false, ["encrypt"]);
  return aTexto(await c.exportKey("raw", mia.publicKey)) + "." + aTexto(await c.encrypt({ name: "AES-GCM", iv: new Uint8Array(12) }, aes, new TextEncoder().encode(texto)));
}
async function guardarVictoria(R, eq, modo, sorteo) {
  try { registrar("rapido-repe-" + await cerrarConLlave(empaquetar(R, eq, sorteo)), modo); } catch (e) { /* sin ella, la victoria cuenta igual */ }
}
