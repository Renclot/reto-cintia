// Reto Cintia · combate rápido: qué hace cada habilidad y cada ataque, en corto (reglas de 4.ª generación). Textos propios.
"use strict";
const HAB_ES = {
  1: "En combate no hace nada.", 2: "Al salir, empieza a llover.", 3: "Cada turno le sube la Velocidad.", 4: "No recibe golpes críticos.", 5: "No le afectan los ataques de K.O. en un golpe.",
  6: "Nadie puede usar Explosión ni Autodestrucción.", 7: "No se puede paralizar.", 8: "Con tormenta de arena es más difícil darle.", 9: "Si le tocan, 30 % de paralizar al rival.", 10: "Los ataques eléctricos le curan.",
  11: "Los ataques de agua le curan.", 12: "No se puede enamorar.", 13: "Anula los efectos del clima.", 14: "Sus ataques aciertan más.", 15: "No se puede dormir.",
  16: "Cambia al tipo del ataque que recibe.", 17: "No se puede envenenar.", 18: "El fuego no le hace nada y potencia sus ataques de fuego.", 19: "No sufre los efectos añadidos de los ataques.", 20: "No se puede confundir.",
  21: "No le pueden obligar a cambiarse.", 22: "Al salir, baja el Ataque del rival.", 23: "El rival no puede cambiarse.", 24: "Quien le toca pierde PS.", 25: "Solo le dañan los ataques supereficaces.",
  26: "Los ataques de tierra no le dan.", 27: "Si le tocan, puede envenenar, paralizar o dormir al rival.", 28: "Si le queman, envenenan o paralizan, el rival se lleva lo mismo.", 29: "El rival no le puede bajar las estadísticas.", 30: "Se cura de los problemas de estado al cambiarse.",
  31: "En un combate de uno contra uno no hace nada.", 32: "Dobla la probabilidad de los efectos añadidos de sus ataques.", 33: "Con lluvia, el doble de Velocidad.", 34: "Con sol, el doble de Velocidad.", 35: "En combate no hace nada.",
  36: "Al salir, copia la habilidad del rival.", 37: "Tiene el doble de Ataque.", 38: "Si le tocan, 30 % de envenenar al rival.", 39: "No retrocede nunca.", 40: "No se puede congelar.",
  41: "No se puede quemar.", 42: "El rival no puede cambiarse si es de acero.", 43: "No le afectan los ataques de sonido.", 44: "Con lluvia, recupera PS cada turno.", 45: "Al salir, levanta una tormenta de arena.",
  46: "El rival gasta el doble de PP.", 47: "Recibe la mitad de daño de fuego y hielo.", 48: "Se despierta en la mitad de tiempo.", 49: "Si le tocan, 30 % de quemar al rival.", 50: "En este combate no hace nada.",
  51: "No le pueden bajar la Precisión.", 52: "No le pueden bajar el Ataque.", 53: "En combate no hace nada.", 54: "Solo ataca un turno de cada dos.", 55: "Más Ataque, pero sus ataques físicos fallan más.",
  56: "Si le tocan, 30 % de enamorar al rival.", 57: "En un combate de uno contra uno no hace nada.", 58: "En un combate de uno contra uno no hace nada.", 59: "Cambia de tipo y de forma con el clima.", 60: "No le pueden quitar el objeto.",
  61: "Cada turno, 30 % de curarse del problema de estado.", 62: "Con un problema de estado, la mitad más de Ataque.", 63: "Con un problema de estado, la mitad más de Defensa.", 64: "Si le absorben PS, el rival los pierde en vez de ganarlos.", 65: "Con pocos PS, potencia sus ataques de planta.",
  66: "Con pocos PS, potencia sus ataques de fuego.", 67: "Con pocos PS, potencia sus ataques de agua.", 68: "Con pocos PS, potencia sus ataques de bicho.", 69: "Sus ataques con retroceso no le hacen daño.", 70: "Al salir, hace sol.",
  71: "El rival no puede cambiarse si toca el suelo.", 72: "No se puede dormir.", 73: "El rival no le puede bajar las estadísticas.", 74: "Tiene el doble de Ataque.", 75: "No recibe golpes críticos.",
  76: "Anula los efectos del clima.", 77: "Si está confuso, es más difícil darle.", 78: "La electricidad no le hace nada y le sube la Velocidad.", 79: "Más fuerte contra su mismo sexo y más flojo contra el otro.", 80: "Si retrocede, le sube la Velocidad.",
  81: "Con granizo es más difícil darle.", 82: "Se come la baya antes.", 83: "Si recibe un crítico, su Ataque sube al máximo.", 84: "Si pierde o gasta su objeto, el doble de Velocidad.", 85: "Recibe la mitad de daño de fuego y de las quemaduras.",
  86: "Las subidas y bajadas de estadísticas le cuentan el doble.", 87: "El agua y la lluvia le curan; el fuego y el sol le hacen más daño.", 88: "Al salir, le sube el Ataque o el At. Especial según el rival.", 89: "Potencia sus ataques de puñetazo.", 90: "El veneno le cura en vez de quitarle PS.",
  91: "Sus ataques de su propio tipo son más fuertes.", 92: "Sus ataques de varios golpes dan siempre cinco.", 93: "Con lluvia, se cura de los problemas de estado.", 94: "Con sol, más At. Especial, pero pierde PS cada turno.", 95: "Con un problema de estado, la mitad más de Velocidad.",
  96: "Todos sus ataques son de tipo normal.", 97: "Sus golpes críticos hacen aún más daño.", 98: "Solo pierde PS por los ataques directos.", 99: "Ni él ni el rival fallan nunca.", 100: "Ataca el último.",
  101: "Potencia sus ataques flojos (potencia 60 o menos).", 102: "Con sol, no sufre problemas de estado.", 103: "No puede usar su objeto.", 104: "Ignora la habilidad del rival al atacar.", 105: "Da más golpes críticos.",
  106: "Si le debilitan tocándole, el rival pierde PS.", 107: "Al salir, avisa si el rival tiene un ataque peligroso.", 108: "Al salir, descubre el ataque más fuerte del rival.", 109: "Ignora las subidas y bajadas del rival.", 110: "Sus ataques poco eficaces hacen el doble de daño.",
  111: "Recibe menos daño de los ataques supereficaces.", 112: "Los 5 primeros turnos, la mitad de Ataque y Velocidad.", 113: "Puede dar a los fantasma con ataques normales y de lucha.", 114: "En un combate de uno contra uno no hace nada.", 115: "Con granizo, recupera PS cada turno.",
  116: "Recibe menos daño de los ataques supereficaces.", 117: "Al salir, empieza a granizar.", 118: "En combate no hace nada.", 119: "Al salir, descubre el objeto del rival.", 120: "Potencia sus ataques con retroceso.",
  121: "Cambia de tipo según la tabla que lleve.", 122: "Con sol, más Ataque y Def. Especial.", 123: "Si el rival está dormido, le quita PS cada turno." };

const ATAQUE_ES = {
  facade: "El doble de fuerte si estás envenenado o paralizado. Quemado pega como siempre.", uturn: "Pegas y te cambias por otro.", suckerpunch: "Pega antes, pero solo si el rival va a atacar.", pursuit: "El doble de fuerte si el rival se está cambiando.",
  payback: "El doble de fuerte si atacas después que el rival.", triattack: "20 % de quemar, congelar o paralizar.", uproar: "Dura varios turnos y nadie puede dormirse.", flail: "Más fuerte cuantos menos PS te quedan.",
  transform: "Te conviertes en el rival, con sus ataques.", eruption: "Más flojo cuantos menos PS te quedan.", waterspout: "Más flojo cuantos menos PS te quedan.", hiddenpower: "El tipo y la potencia dependen de cada Pokémon.",
  counter: "Devuelve el doble del último golpe físico. Va el último.", mirrorcoat: "Devuelve el doble del último golpe especial. Va el último.", destinybond: "Si te debilita antes de que vuelvas a moverte, cae contigo.",
  safeguard: "Tu equipo no sufre problemas de estado en 5 turnos.", revenge: "Va el último. El doble de fuerte si te han pegado antes.", avalanche: "Va el último. El doble de fuerte si te han pegado antes.",
  brickbreak: "Rompe Reflejo y Pantalla de Luz.", bugbite: "Se come la baya del rival.", brine: "El doble de fuerte si al rival le queda la mitad de PS o menos.", highjumpkick: "Si fallas, te haces daño tú.", jumpkick: "Si fallas, te haces daño tú.",
  bide: "Aguantas dos turnos y devuelves el doble del daño.", weatherball: "Con clima, cambia de tipo y dobla la potencia.", protect: "Este turno no te hacen nada. Si lo repites, puede fallar.", sketch: "Copia el último ataque del rival.",
  splash: "No hace nada. Nada de nada.", thunder: "30 % de paralizar. Con lluvia no falla.", toxic: "Envenena gravemente: cada turno quita más.", thrash: "Dura 2 o 3 turnos y acabas confuso.", outrage: "Dura 2 o 3 turnos y acabas confuso.", petaldance: "Dura 2 o 3 turnos y acabas confuso." };

const unir = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " y " + l[l.length - 1] : l[0] || "");
function cambiosTexto(o, sube, baja, cola = "") {    // {spa:-2} → «baja mucho el At. Especial»
  const de = (s, v) => { const k = Object.keys(o).filter((x) => Math.sign(o[x]) === s); return k.length ? `${v} ${Math.abs(o[k[0]]) > 1 ? "mucho " : ""}${k.length === 5 ? "todas las estadísticas" : unir(k.map((x) => STAT_ES[x]))}${cola}` : ""; };
  return unir([de(1, sube), de(-1, baja)].filter(Boolean));
}
function efectoAtaque(mv) {
  if (ATAQUE_ES[mv.id]) return ATAQUE_ES[mv.id];
  const t = [], VERBO = { psn: "envenenar", tox: "envenenar gravemente", brn: "quemar", par: "paralizar", frz: "congelar", slp: "dormir", flinch: "hacer retroceder", confusion: "confundir" };
  for (const s of mv.secondaries || []) {
    const seguro = s.chance === 100, que = VERBO[s.status || s.volatileStatus] || (s.boosts && cambiosTexto(s.boosts, seguro ? "sube" : "subir", seguro ? "baja" : "bajar", " del rival")) || (s.self && s.self.boosts && cambiosTexto(s.self.boosts, "subirte", "bajarte"));
    if (que) t.push(seguro ? mayus(que) : `${s.chance} % de ${que}`);
  }
  if (mv.boosts) t.push(mayus(mv.target === "self" ? cambiosTexto(mv.boosts, "te sube", "te baja") : cambiosTexto(mv.boosts, "sube", "baja", " del rival")));
  if (mv.self && mv.self.boosts) t.push(mayus(cambiosTexto(mv.self.boosts, "te sube", "te baja")));
  if (mv.self && mv.self.volatileStatus === "mustrecharge") t.push("Descansas el turno siguiente");
  if (mv.drain) t.push("Recuperas la mitad del daño que haces");
  if (mv.recoil) t.push(`Pierdes ${{ 2: "la mitad", 3: "un tercio", 4: "una cuarta parte" }[mv.recoil[1]] || "parte"} del daño que haces`);
  if (mv.critRatio > 1) t.push("Da más golpes críticos");
  if (mv.priority > 0) t.push("Pega antes que el rival");
  if (mv.accuracy === true && mv.category !== "Status") t.push("No falla nunca");
  return t.length ? t.join(". ") + "." : "";
}
