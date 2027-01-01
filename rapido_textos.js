// Reto Cintia · combate rápido: qué hace cada habilidad y cada ataque, en corto (reglas de 4.ª generación). Textos propios.
"use strict";
// Qué hace cada objeto que puede llevar tu equipo (16/12)
const OBJ_ES = {
  lightclay: "Su Reflejo y su Pantalla de Luz duran 8 turnos en vez de 5.", bigroot: "Recupera un 30 % más con los ataques que chupan vida.", whiteherb: "Si le bajan una característica, se la devuelve. Un solo uso.", chestoberry: "Le despierta si se duerme. Un solo uso.",
  leftovers: "Cada turno recupera unos pocos PS.", blacksludge: "Cada turno recupera unos pocos PS.", lifeorb: "Pega un 30 % más, pero pierde PS al atacar.", sitrusberry: "Recupera PS al bajar de la mitad. Un solo uso.",
  lumberry: "Le quita un problema de estado o la confusión. Un solo uso.", focussash: "Con la vida llena, aguanta con 1 PS un golpe que le tumbaría. Un solo uso.", expertbelt: "Sus ataques supereficaces pegan un 20 % más.",
  damprock: "La lluvia que invoca dura 8 turnos en vez de 5.", heatrock: "El sol que invoca dura 8 turnos en vez de 5.", smoothrock: "La tormenta de arena que invoca dura 8 turnos en vez de 5.", icyrock: "El granizo que invoca dura 8 turnos en vez de 5.",
  toxicorb: "Se envenena él solo, y con su habilidad eso le cura.", flameorb: "Se quema él solo, y así pega mucho más fuerte.", lightball: "Dobla el Ataque y el Ataque Especial de Pikachu.", thickclub: "Dobla el Ataque de Cubone y Marowak.",
  // 23/12: los normalitos
  quickclaw: "A veces ataca primero aunque sea más lento.", scopelens: "Da más golpes críticos.", muscleband: "Sus ataques físicos pegan un 10 % más.", wiseglasses: "Sus ataques especiales pegan un 10 % más.", widelens: "Falla un poco menos.", shellbell: "Al pegar, recupera un poco de lo que quita.", oranberry: "Recupera 10 PS al bajar de la mitad. Un solo uso.", persimberry: "Le quita la confusión. Un solo uso.", silverpowder: "Sus ataques de bicho pegan un 20 % más.", metalcoat: "Sus ataques de acero pegan un 20 % más.", softsand: "Sus ataques de tierra pegan un 20 % más.", hardstone: "Sus ataques de roca pegan un 20 % más.", miracleseed: "Sus ataques de planta pegan un 20 % más.", blackglasses: "Sus ataques siniestros pegan un 20 % más.", blackbelt: "Sus ataques de lucha pegan un 20 % más.", magnet: "Sus ataques eléctricos pegan un 20 % más.", mysticwater: "Sus ataques de agua pegan un 20 % más.", sharpbeak: "Sus ataques de tipo volador pegan un 20 % más.", poisonbarb: "Sus ataques de veneno pegan un 20 % más.", nevermeltice: "Sus ataques de hielo pegan un 20 % más.", spelltag: "Sus ataques de fantasma pegan un 20 % más.", twistedspoon: "Sus ataques psíquicos pegan un 20 % más.", charcoal: "Sus ataques de fuego pegan un 20 % más.", dragonfang: "Sus ataques de dragón pegan un 20 % más.", silkscarf: "Sus ataques normales pegan un 20 % más.",
  stick: "Farfetch'd da muchos más golpes críticos.", metalpowder: "A Ditto le sube la Defensa mientras no se transforme.",
};
const HAB_ES = {
  1: "En combate no hace nada.", 2: "Al salir, empieza a llover.", 3: "Cada turno le sube la Velocidad.", 4: "No recibe golpes críticos.", 5: "No le afectan los ataques de K.O. en un golpe.",
  6: "Nadie puede usar Explosión ni Autodestrucción.", 7: "No se puede paralizar.", 8: "Con tormenta de arena es más difícil darle.", 9: "Si le tocan, 30 % de paralizar al rival.", 10: "Los ataques eléctricos le curan.",
  11: "Los ataques de agua le curan.", 12: "No se puede enamorar.", 13: "Anula los efectos del clima.", 14: "Sus ataques aciertan más.", 15: "No se puede dormir.",
  16: "Cambia al tipo del ataque que recibe.", 17: "No se puede envenenar.", 18: "El fuego no le hace nada y potencia sus ataques de fuego.", 19: "No sufre los efectos añadidos de los ataques.", 20: "No se puede confundir.",
  21: "No le pueden obligar a cambiarse.", 22: "Al salir, baja el Ataque del rival.", 23: "El rival no puede cambiarse.", 24: "Quien le toca pierde PS.", 25: "Solo le dañan los ataques supereficaces.",
  26: "Los ataques de tierra no le dan.", 27: "Si le tocan, puede envenenar, paralizar o dormir al rival.", 28: "Si le queman, envenenan o paralizan, el rival se lleva lo mismo.", 29: "El rival no le puede bajar las estadísticas.", 30: "Se cura de los problemas de estado al cambiarse.",
  31: "En un combate de uno contra uno no hace nada.", 32: "Dobla la probabilidad de los efectos añadidos de sus ataques.", 33: "Con lluvia, el doble de Velocidad.", 34: "Con sol, el doble de Velocidad.", 35: "En combate no hace nada.",
  36: "Al salir, copia la habilidad del rival.", 37: "Tiene el doble de Ataque.", 38: "Si le tocan, 30 % de envenenar al rival.", 39: "No retrocede nunca.", 40: "No se puede congelar.",
  41: "No se puede quemar.", 42: "El rival no puede cambiarse si es de acero.", 43: "No le afectan los ataques de sonido.", 44: "Con lluvia, recupera PS cada turno.", 45: "Al salir, levanta una tormenta de arena.",
  46: "El rival gasta el doble de PP.", 47: "Recibe la mitad de daño de fuego y hielo.", 48: "Se despierta en la mitad de tiempo.", 49: "Si le tocan, 30 % de quemar al rival.", 50: "En este combate no hace nada.",
  51: "No le pueden bajar la Precisión.", 52: "No le pueden bajar el Ataque.", 53: "En combate no hace nada.", 54: "Solo ataca un turno de cada dos.", 55: "Más Ataque, pero sus ataques físicos fallan más.",
  56: "Si le tocan, 30 % de enamorar al rival.", 57: "En un combate de uno contra uno no hace nada.", 58: "En un combate de uno contra uno no hace nada.", 59: "Cambia de tipo y de forma con el clima.", 60: "No le pueden quitar el objeto.",
  61: "Cada turno, 30 % de curarse del problema de estado.", 62: "Con un problema de estado, un 50 % más de Ataque.", 63: "Con un problema de estado, un 50 % más de Defensa.", 64: "Si le absorben PS, el rival los pierde en vez de ganarlos.", 65: "Con pocos PS, potencia sus ataques de planta.",
  66: "Con pocos PS, potencia sus ataques de fuego.", 67: "Con pocos PS, potencia sus ataques de agua.", 68: "Con pocos PS, potencia sus ataques de bicho.", 69: "Sus ataques con retroceso no le hacen daño.", 70: "Al salir, hace sol.",
  71: "El rival no puede cambiarse si toca el suelo.", 72: "No se puede dormir.", 73: "El rival no le puede bajar las estadísticas.", 74: "Tiene el doble de Ataque.", 75: "No recibe golpes críticos.",
  76: "Anula los efectos del clima.", 77: "Si está confuso, es más difícil darle.", 78: "La electricidad no le hace nada y le sube la Velocidad.", 79: "Más fuerte contra su mismo sexo y más flojo contra el otro.", 80: "Si retrocede, le sube la Velocidad.",
  81: "Con granizo es más difícil darle.", 82: "Se come la baya antes.", 83: "Si recibe un crítico, su Ataque sube al máximo.", 84: "Si pierde o gasta su objeto, el doble de Velocidad.", 85: "Recibe la mitad de daño de fuego y de las quemaduras.",
  86: "Las subidas y bajadas de estadísticas le cuentan el doble.", 87: "El agua y la lluvia le curan; el fuego y el sol le hacen más daño.", 88: "Al salir, le sube el Ataque o el At. Especial según el rival.", 89: "Potencia sus ataques de puñetazo.", 90: "El veneno le cura en vez de quitarle PS.",
  91: "Sus ataques de su propio tipo son más fuertes.", 92: "Sus ataques de varios golpes dan siempre cinco.", 93: "Con lluvia, se cura de los problemas de estado.", 94: "Con sol, más At. Especial, pero pierde PS cada turno.", 95: "Con un problema de estado, un 50 % más de Velocidad.",
  96: "Todos sus ataques son de tipo normal.", 97: "Sus golpes críticos hacen aún más daño.", 98: "Solo pierde PS por los ataques directos.", 99: "Ni él ni el rival fallan nunca.", 100: "Ataca el último.",
  101: "Potencia sus ataques flojos (potencia 60 o menos).", 102: "Con sol, no sufre problemas de estado.", 103: "No puede usar su objeto.", 104: "Ignora la habilidad del rival al atacar.", 105: "Da más golpes críticos.",
  106: "Si le debilitan tocándole, el rival pierde PS.", 107: "Al salir, avisa si el rival tiene un ataque peligroso.", 108: "Al salir, descubre el ataque más fuerte del rival.", 109: "Ignora las subidas y bajadas del rival.", 110: "Sus ataques poco eficaces hacen el doble de daño.",
  111: "Recibe menos daño de los ataques supereficaces.", 112: "Los 5 primeros turnos, la mitad de Ataque y Velocidad.", 113: "Puede dar a los de tipo fantasma con ataques normales y de lucha.", 114: "En un combate de uno contra uno no hace nada.", 115: "Con granizo, recupera PS cada turno.",
  116: "Recibe menos daño de los ataques supereficaces.", 117: "Al salir, empieza a granizar.", 118: "En combate no hace nada.", 119: "Al salir, descubre el objeto del rival.", 120: "Potencia sus ataques con retroceso.",
  121: "Cambia de tipo según la tabla que lleve.", 122: "Con sol, más Ataque y Def. Especial.", 123: "Si el rival está dormido, le quita PS cada turno." };

// Qué hace cada ataque, para quien no ha jugado nunca (Pau, 15/12). Con palabras propias: no se copian los textos de la ROM.
// Los que no están aquí los escribe efectoAtaque() con los datos del motor.
const ATAQUE_ES = {
  // 25/12: los de los equipos del día que no decían nada o decían «Solo hace daño» sin ser verdad (Explosión, Trampa Rocas…)
  bonerush: "Pega de 2 a 5 veces.", bulletseed: "Pega de 2 a 5 veces.", iciclespear: "Pega de 2 a 5 veces.", rockblast: "Pega de 2 a 5 veces.",
  pinmissile: "Pega de 2 a 5 veces.", barrage: "Pega de 2 a 5 veces.", cometpunch: "Pega de 2 a 5 veces.", doubleslap: "Pega de 2 a 5 veces.",
  spikecannon: "Pega de 2 a 5 veces.", armthrust: "Pega de 2 a 5 veces.", furyattack: "Pega de 2 a 5 veces.", furyswipes: "Pega de 2 a 5 veces.",
  bonemerang: "Pega 2 veces.", doublehit: "Pega 2 veces.", doublekick: "Pega 2 veces.", triplekick: "Pega hasta 3 veces, cada una más fuerte.",
  bind: "Atrapa al rival de 2 a 5 turnos: pierde PS y no puede cambiarse.", clamp: "Atrapa al rival de 2 a 5 turnos: pierde PS y no puede cambiarse.", firespin: "Atrapa al rival de 2 a 5 turnos: pierde PS y no puede cambiarse.", magmastorm: "Atrapa al rival de 2 a 5 turnos: pierde PS y no puede cambiarse.",
  sandtomb: "Atrapa al rival de 2 a 5 turnos: pierde PS y no puede cambiarse.", whirlpool: "Atrapa al rival de 2 a 5 turnos: pierde PS y no puede cambiarse.", wrap: "Atrapa al rival de 2 a 5 turnos: pierde PS y no puede cambiarse.", explosion: "Te debilitas al usarlo, pero pega muchísimo.",
  selfdestruct: "Te debilitas al usarlo, pero pega muchísimo.", sheercold: "Si acierta, debilita de un golpe. Falla mucho.", fissure: "Si acierta, debilita de un golpe. Falla mucho.", guillotine: "Si acierta, debilita de un golpe. Falla mucho.",
  horndrill: "Si acierta, debilita de un golpe. Falla mucho.", nightshade: "Quita siempre tantos PS como tu nivel.", seismictoss: "Quita siempre tantos PS como tu nivel.", crushgrip: "Más fuerte cuantos más PS le quedan al rival.",
  wringout: "Más fuerte cuantos más PS le quedan al rival.", block: "El rival no puede cambiarse.", meanlook: "El rival no puede cambiarse.", spiderweb: "El rival no puede cambiarse.",
  supersonic: "Confunde al rival: a veces se pega a sí mismo.", sweetkiss: "Confunde al rival: a veces se pega a sí mismo.", confuseray: "Confunde al rival: a veces se pega a sí mismo.", teeterdance: "Confunde al rival: a veces se pega a sí mismo.",
  lockon: "Tu próximo ataque acierta seguro.", mindreader: "Tu próximo ataque acierta seguro.", foresight: "Los ataques Normal y Lucha pueden dar a los Fantasma, y su evasión no cuenta.", odorsleuth: "Los ataques Normal y Lucha pueden dar a los Fantasma, y su evasión no cuenta.",
  iceball: "Dura 5 turnos y cada golpe pega el doble que el anterior.", rollout: "Dura 5 turnos y cada golpe pega el doble que el anterior.", beatup: "Un golpe por cada Pokémon sano de tu equipo.", endeavor: "Deja al rival con los mismos PS que tú, si tiene más.",
  fling: "Lanzas tu objeto: la fuerza depende de cuál sea.", focuspunch: "Va el último. Si te pegan antes, no sale.", furycutter: "El doble de fuerte cada vez que aciertas seguido.", metalburst: "Devuelve vez y media el último golpe recibido.",
  rapidspin: "Quita de tu lado las trampas y las Drenadoras.", reversal: "Más fuerte cuantos menos PS te quedan.", assurance: "El doble de fuerte si el rival ya ha perdido PS este turno.", dig: "Te escondes un turno y pegas al siguiente.",
  dive: "Te escondes un turno y pegas al siguiente.", fly: "Subes un turno y pegas al siguiente.", shadowforce: "Desapareces un turno y pegas al siguiente, aunque el rival se proteja.", skullbash: "El primer turno sube tu Defensa y el segundo pega.",
  gyroball: "Más fuerte cuanto más lento eres comparado con el rival.", psywave: "Quita unos PS al azar, según tu nivel.", smellingsalts: "El doble de fuerte si el rival está paralizado, pero lo cura.", wakeupslap: "El doble de fuerte si el rival está dormido, pero lo despierta.",
  dragonrage: "Quita siempre 40 PS.", sonicboom: "Quita siempre 20 PS.", frustration: "Más fuerte cuanto menos te quiere tu Pokémon.", "return": "Más fuerte cuanto más te quiere tu Pokémon.",
  magnitude: "La fuerza cambia al azar cada vez.", naturalgift: "Gastas tu baya: el tipo y la fuerza dependen de cuál sea.", punishment: "Más fuerte cuantas más subidas lleva el rival.", rage: "Mientras lo repitas, tu Ataque sube con cada golpe que recibes.",
  pluck: "Se come la baya del rival.", present: "Al azar: pega flojo, pega fuerte o cura al rival.", spitup: "Más fuerte cuantas más veces hayas usado Reserva.", superfang: "Le quita al rival la mitad de los PS que le quedan.",
  acupressure: "Te sube mucho una estadística al azar.", aquaring: "Recuperas unos pocos PS cada turno.", assist: "Usa al azar un ataque de otro de tu equipo.", camouflage: "Cambias de tipo según el terreno.",
  conversion: "Cambias al tipo de uno de tus ataques.", conversion2: "Cambias a un tipo que aguanta el último ataque del rival.", copycat: "Repite el último ataque que se haya usado.", defog: "Baja la evasión del rival y quita sus pantallas y trampas.",
  disable: "El rival no puede usar su último ataque unos turnos.", embargo: "El rival no puede usar su objeto en 5 turnos.", gravity: "5 turnos: los de Tierra dan a los que vuelan y todo acierta más.", healblock: "El rival no puede curarse en 5 turnos.",
  imprison: "El rival no puede usar los ataques que tú también tienes.", ingrain: "Recuperas unos pocos PS cada turno, pero no puedes cambiarte.", lightscreen: "5 turnos: los ataques especiales te quitan la mitad.", reflect: "5 turnos: los ataques físicos te quitan la mitad.",
  luckychant: "El rival no puede darte golpes críticos en 5 turnos.", lunardance: "Te debilitas y el que salga en tu lugar se cura entero.", magnetrise: "5 turnos sin que te den los ataques de Tierra.", mefirst: "Si vas antes, usas el ataque del rival, y más fuerte.",
  metronome: "Sale un ataque cualquiera del juego, al azar.", mimic: "Copias el último ataque del rival para este combate.", miracleeye: "Los ataques Psíquico pueden dar a los Siniestro, y su evasión no cuenta.", mirrormove: "Le devuelves al rival su último ataque.",
  mist: "El rival no puede bajarte las estadísticas en 5 turnos.", mudsport: "Los ataques Eléctrico pegan la mitad mientras sigas fuera.", watersport: "Los ataques Fuego pegan la mitad mientras sigas fuera.", naturepower: "Se convierte en otro ataque según el terreno.",
  nightmare: "Si el rival duerme, pierde un cuarto de sus PS cada turno.", perishsong: "Los dos que estáis fuera caéis en 3 turnos, salvo quien se cambie.", powertrick: "Intercambias tu Ataque y tu Defensa.", psychup: "Copias las subidas y bajadas del rival.",
  recycle: "Recuperas el objeto que has gastado.", spite: "El último ataque del rival pierde 4 PP.", stealthrock: "Pone rocas: el rival que entre pierde PS, más si es débil a Roca.", swallow: "Recuperas PS: más cuantas más veces hayas usado Reserva.",
  stockpile: "Te sube las dos defensas. Hasta 3 veces.", tailwind: "Tu equipo va el doble de rápido 3 turnos, contando este.", torment: "El rival no puede repetir el mismo ataque dos veces seguidas.", trickroom: "5 turnos: los más lentos atacan primero.",
  psychoshift: "Le pasas tu problema de estado al rival.", heartswap: "Intercambias con el rival todas las subidas y bajadas.", teleport: "En este combate no hace nada.", grudge: "Si te debilita, su ataque se queda sin PP.",
  attract: "Si es del otro sexo, la mitad de las veces no ataca.", batonpass: "Te cambias y el que entra hereda tus subidas y bajadas.", focusenergy: "Das más golpes críticos.", gastroacid: "Anula la habilidad del rival.",
  guardswap: "Intercambias con el rival las subidas y bajadas de las defensas.", powerswap: "Intercambias con el rival las subidas y bajadas de los ataques.", roleplay: "Copias la habilidad del rival.", skillswap: "Intercambias tu habilidad con la del rival.",
  worryseed: "El rival pierde su habilidad y no puede dormir.",
  // 27/12: decían «Solo hace daño» o se dejaban lo importante
  knockoff: "Le quita el objeto al rival.", thief: "Si no llevas objeto, le robas el suyo al rival.", covet: "Si no llevas objeto, le robas el suyo al rival.", fakeout: "Pega antes y el rival no ataca ese turno. Solo sale en tu primer turno fuera.", futuresight: "Pega dos turnos después, aunque el rival se cambie.", doomdesire: "Pega dos turnos después, aunque el rival se cambie.",
  lastresort: "Solo sale si ya has usado todos tus otros ataques.", swagger: "Confunde al rival, pero le sube mucho el Ataque.", flatter: "Confunde al rival, pero le sube el At. Especial.", dreameater: "Solo si el rival está dormido. Recuperas la mitad del daño que haces.",
  snore: "Solo si estás dormido. 30 % de dejar al rival sin atacar.", bounce: "Subes un turno y pegas al siguiente. 30 % de paralizar.", skyattack: "Tarda un turno en cargar. Más golpes críticos y 30 % de dejar al rival sin atacar.", razorwind: "Tarda un turno en cargar. Más golpes críticos (daño doble).",
  // 18/12: los de los sets de Showdown (Aleatorio y Llorón) que no tenían texto
  substitute: "Gastas un cuarto de tus PS en un muñeco que se lleva los golpes por ti.", rest: "Duermes 2 turnos y recuperas todos los PS y te curas de todo.",
  sleeptalk: "Solo dormido: usa al azar otro de tus ataques.", haze: "Quita todas las subidas y bajadas de los dos.",
  toxicspikes: "Pone púas: el rival que entre queda envenenado.", switcheroo: "Cambias tu objeto por el del rival.", trick: "Cambias tu objeto por el del rival.",
  roar: "Echa al rival y sale otro suyo al azar.", whirlwind: "Echa al rival y sale otro suyo al azar.",
  aromatherapy: "Cura los estados de todo tu equipo.", healbell: "Cura los estados de todo tu equipo.", refresh: "Te cura el veneno, la parálisis o la quemadura.",
  wish: "El turno que viene recuperas la mitad de tus PS (o el que salga en tu lugar).", morningsun: "Recuperas PS: la mitad, más con sol y menos con lluvia.",
  encore: "El rival repite su último ataque unos turnos.", curse: "Sube Ataque y Defensa y baja Velocidad (si eres Fantasma, maldices al rival).",
  spikes: "Pone pinchos: el rival que entre pierde PS.", painsplit: "Juntáis vuestros PS y os los repartís a medias.",
  taunt: "El rival solo puede usar ataques que hagan daño unos turnos.", bellydrum: "Gastas la mitad de tus PS y subes el Ataque al máximo.",
  healingwish: "Te debilitas y el que salga en tu lugar se cura entero.", grassknot: "Más fuerte cuanto más pesa el rival.", lowkick: "Más fuerte cuanto más pesa el rival.",
  solarbeam: "Con sol sale al momento. Sin sol, tarda un turno en cargar.", raindance: "Llueve 5 turnos: el agua pega un 50 % más y el fuego, la mitad. Trueno no falla.", sunnyday: "Hace sol 5 turnos: el fuego pega un 50 % más y el agua, la mitad. Rayo Solar sale al momento.",
  sandstorm: "Tormenta de arena 5 turnos: daña a quien no sea Roca, Tierra o Acero, y a los de Roca les sube la Def. Esp.", hail: "Graniza 5 turnos: daña a quien no sea Hielo. Ventisca no falla.",
  struggle: "Solo sale si no te quedan PP. Pierdes una cuarta parte de tus PS.",
  facade: "El doble de fuerte si estás envenenado o paralizado.", uturn: "Pegas y te cambias por otro.", suckerpunch: "Pega antes, pero solo si el rival va a atacar.", pursuit: "El doble de fuerte si el rival se está cambiando.",
  payback: "El doble de fuerte si atacas después que el rival.", triattack: "20 % de quemar, congelar o paralizar.", uproar: "Dura varios turnos y nadie puede dormirse.", flail: "Más fuerte cuantos menos PS te quedan.",
  transform: "Te conviertes en el rival y usas sus ataques.", eruption: "Más flojo cuantos menos PS te quedan.", waterspout: "Más flojo cuantos menos PS te quedan.", hiddenpower: "Su tipo y su potencia dependen de cada Pokémon: los ves en el botón.",
  counter: "Devuelve el doble del último golpe físico. Va el último.", mirrorcoat: "Devuelve el doble del último golpe especial. Va el último.", destinybond: "Si te debilita antes de que vuelvas a moverte, cae contigo.",
  safeguard: "Tu equipo no sufre problemas de estado en 5 turnos.", revenge: "Va el último. El doble de fuerte si te han pegado antes.", avalanche: "Va el último. El doble de fuerte si te han pegado antes.",
  brickbreak: "Rompe Reflejo y Pantalla de Luz.", bugbite: "Se come la baya del rival.", brine: "El doble de fuerte si al rival le queda media vida o menos.", highjumpkick: "Si fallas, te haces daño tú.", jumpkick: "Si fallas, te haces daño tú.",
  bide: "Aguantas dos turnos y devuelves el doble del daño.", weatherball: "Con clima, cambia de tipo y dobla la potencia.", protect: "Este turno no te hacen nada. Si lo repites, puede fallar.", sketch: "Copia el último ataque del rival.",
  splash: "No hace nada. Nada de nada.", thunder: "30 % de paralizar. Con lluvia no falla.", toxic: "Envenena gravemente: cada turno quita más.", leechseed: "Cada turno le quita PS al rival y te los da a ti.", yawn: "El rival se duerme al acabar el turno siguiente.", roost: "Recuperas la mitad de los PS.", synthesis: "Recuperas PS: más con sol, menos con otro clima.", moonlight: "Recuperas PS: más con sol, menos con otro clima.", thrash: "Dura 2 o 3 turnos y acabas confuso.", outrage: "Dura 2 o 3 turnos y acabas confuso.", petaldance: "Dura 2 o 3 turnos y acabas confuso." };

const unir = (l) => (l.length > 1 ? l.slice(0, -1).join(", ") + " y " + l[l.length - 1] : l[0] || "");
function cambiosTexto(o, sube, baja, cola = "") {    // {spa:-2} → «baja mucho el At. Especial»
  const de = (s, v) => { const k = Object.keys(o).filter((x) => Math.sign(o[x]) === s); return k.length ? `${v} ${Math.abs(o[k[0]]) > 1 ? "mucho " : ""}${k.length === 5 ? "todas las estadísticas" : unir(k.map((x) => STAT_ES[x]))}${cola}` : ""; };
  return unir([de(1, sube), de(-1, baja)].filter(Boolean));
}
// «quien»: el Pokémon que lo usa, si se sabe su habilidad (los tuyos). Cabeza Roca y Muro Mágico quitan el retroceso; Encadenado pega siempre 5 veces
function efectoAtaque(mv, quien) {
  const hab = quien ? String(quien.ability || "").toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  if (hab === "skilllink" && ATAQUE_ES[mv.id] === "Pega de 2 a 5 veces.") return "Pega 5 veces, por Encadenado.";
  if (ATAQUE_ES[mv.id]) return ATAQUE_ES[mv.id];
  const t = [], VERBO = { psn: "envenenar", tox: "envenenar gravemente", brn: "quemar", par: "paralizar", frz: "congelar", slp: "dormir", flinch: "dejar al rival sin atacar", confusion: "confundir" };
  for (const s of mv.secondaries || []) {
    const seguro = s.chance === 100, que = VERBO[s.status || s.volatileStatus] || (s.boosts && cambiosTexto(s.boosts, seguro ? "sube" : "subir", seguro ? "baja" : "bajar", " del rival")) || (s.self && s.self.boosts && cambiosTexto(s.self.boosts, "subirte", "bajarte"));
    if (que) t.push(seguro ? mayus(que) : `${s.chance} % de ${que}`);
  }
  if (mv.status) t.push({ slp: "Duerme al rival", par: "Paraliza al rival", brn: "Quema al rival", psn: "Envenena al rival" }[mv.status]);
  if (mv.heal) t.push("Recuperas la mitad de los PS");
  if (mv.boosts) t.push(mayus(mv.target === "self" ? cambiosTexto(mv.boosts, "te sube", "te baja") : cambiosTexto(mv.boosts, "sube", "baja", " del rival")));
  if (mv.self && mv.self.boosts) t.push(mayus(cambiosTexto(mv.self.boosts, "te sube", "te baja")));
  if (mv.self && mv.self.volatileStatus === "mustrecharge") t.push("Descansas el turno siguiente");
  if (mv.drain) t.push("Recuperas la mitad del daño que haces");
  if (mv.recoil && (hab === "rockhead" || hab === "magicguard")) t.push(`No pierdes PS, por ${hab === "rockhead" ? "Cabeza Roca" : "Muro Mágico"}`);
  else if (mv.recoil) t.push(`Pierdes ${{ 2: "la mitad", 3: "un tercio", 4: "una cuarta parte" }[mv.recoil[1]] || "parte"} del daño que haces`);
  if (mv.critRatio > 1) t.push("Más golpes críticos (daño doble)");
  if (mv.priority > 0) t.push("Pega antes que el rival");
  if (mv.accuracy === true && mv.category !== "Status") t.push("No falla nunca");
  return t.length ? t.join(". ") + "." : mv.category === "Status" ? "" : "Solo hace daño.";
}
// Explicación de las palabras del juego: en la ficha salen las que hacen falta según los ataques que se ven
const PALABRAS = [["Potencia", "cuanto más alta, más daño."], ["Precisión", "las veces que acierta de cada 100. Con una raya, no falla."], ["PP", "las veces que puedes usar el ataque."],
  ["Físico", "pega con el Ataque contra la Defensa.", /Physical/], ["Especial", "pega con el At. Especial contra la Def. Especial.", /Special/], ["Estado", "no hace daño, hace otra cosa.", /Status/],
  ["Quemado", "pierde PS cada turno y sus golpes físicos hacen la mitad.", /quem/i], ["Envenenado", "pierde PS cada turno.", /envenen/i], ["Paralizado", "es mucho más lento y 1 de cada 4 turnos no ataca.", /paraliz/i],
  ["Congelado", "no ataca hasta que se descongela.", /congel/i], ["Dormido", "no ataca durante unos turnos.", /dorm|duerm/i], ["Confuso", "la mitad de las veces se pega a sí mismo.", /confu/i]];
const CLASE_DE = { "Físico": "Physical", "Especial": "Special", "Estado": "Status" };
function palabras(movs) {
  const todo = movs.map((m) => m.category + " " + efectoAtaque(m)).join(" ");
  return `<details class="r-palabras"><summary>¿Qué significa cada cosa?</summary><dl>${PALABRAS.filter(([, , si]) => !si || si.test(todo)).map(([n, t]) => `<dt>${CLASE_DE[n] ? chipClase(CLASE_DE[n]) : ""}${n}</dt><dd>${t}</dd>`).join("")}</dl></details>`;
}

// ---------- frases del final (Pau, 15/12: variadas y rotando) ----------
// Montones según a cuántos tumbaste. {n} = tumbados, {faltan} = los que quedaban, {verdugo} = quien más te hizo. Añadir líneas sin miedo.
const FINAL = {
  cero: [
    ["Cintia te ha barrido", "Mucha calma, que ahora ya sabes lo que saca."],
    ["Madre mía", "Ni uno le has tumbado. Ni uno."],
    ["Qué barbaridad", "Seis a cero. Esto no se lo cuentes a nadie."],
    ["Visto y no visto", "Has tardado más en elegir el modo."],
    ["Buen entrenamiento", "Para ella, digo."],
    ["A dormir", "Cintia no ha tenido ni que levantarse de la silla."],
    ["Mucha calma", "A mí también me ha pasado. Más de una vez, te lo juro."],
    ["¿Ya está?", "Se me ha hecho corto hasta a mí."],
    ["No pasa nada", "Bueno, sí que pasa. Pero dale otra vez."],
    ["Lo tuyo es espectacular", "Seis Pokémon y cero alegrías."],
    ["Pero ¿qué ha sido eso?", "{verdugo} todavía se está riendo."],
    ["Vamos a hacer una cosa", "Esta no cuenta. Bueno, en el ranking sí."],
  ],
  algo: [
    ["Algo es algo", "Solo te faltaban {faltan}. Nada, un ratito."],
    ["Cintia te ha barrido", "Pero se ha llevado un susto. Pequeñito."],
    ["Vas entrando en calor", "Ya sabes cómo pega. Ahora dale tú."],
    ["La has despeinado", "Un pelo, como mucho."],
    ["Bueno, bueno", "Peor me ha ido a mí algún día."],
    ["Te ha pasado por encima", "Y {verdugo} ha conducido."],
    ["No está mal", "Tampoco está bien, pero no está mal."],
    ["Qué manera de pegar", "Y {verdugo} ni ha sudado."],
    ["Por lo menos la has saludado", "La próxima, a hacer daño."],
    ["Va, que ya la conoces", "Ahora sabes a quién no hay que sacar."],
  ],
  casi: [
    ["Casi la tienes", "Le has tumbado a {n}. No lo dejes ahora."],
    ["Ahí, ahí", "La tenías sudando. Otra y cae."],
    ["¡Que la tenías!", "Y entonces ha aparecido {verdugo}."],
    ["Esto ya es un combate", "Ahora no se ríe tanto."],
    ["Estoy flipando", "No me lo esperaba ni yo. Venga, otra."],
    ["Qué rabia", "Lo estabas haciendo bien. Es que es muy pesada."],
    ["Te han faltado {faltan}", "Apunta lo que ha hecho {verdugo} y a por ella."],
    ["Se ha puesto nerviosa", "La he visto tragar saliva. En serio."],
  ],
  uno: [
    ["¡Por uno!", "Le quedaba uno. Uno. Otra y cae."],
    ["No me lo creo", "Uno. Le quedaba uno. Esto duele, lo sé."],
    ["¡Nooo!", "A un Pokémon de ganarle. Ven aquí, que te doy un abrazo."],
    ["Esto es un robo", "Le quedaba uno. Yo pediría el VAR."],
    ["Me duele hasta a mí", "Con lo cerca que estabas. Dale otra vez ya."],
    ["Respira", "Le quedaba uno y lo sabes. La siguiente es tuya."],
  ],
  empate: [
    ["¡Los dos a la vez!", "Y eso se lo lleva la Campeona. Así de cruel es esto."],
    ["Empate, y pierdes", "Las normas no las he puesto yo, te lo juro."],
  ],
  gano: [
    ["¡Le has ganado a Cintia!", "Estoy flipando. Que se entere todo el mundo."],
    ["¡Sinnoh es tuya!", "Esto lo pongo en un Short. Hay que enseñarlo."],
    ["¡Ha caído!", "Madre mía. Con lo que me cuesta a mí."],
    ["¡Toma ya!", "Cintia se va a casa andando."],
  ],
  ganoLloron: [
    ["¡Le has ganado a Cintia!", "En modo Llorón, pero le has ganado. Ahora prueba el Normal."],
    ["¡Ha caído!", "¿Ves como no era para llorar?"],
    ["¡Toma ya!", "Cuenta. Un poco, pero cuenta."],
    ["Se acabó el llorar", "Ya estás para modos de verdad."],
  ],
  en_aleatorio: [
    ["El sorteo no te quiere", "Dale, que el siguiente equipo es otro."],
    ["Culpa del equipo", "Eso digo yo siempre, y funciona."],
    ["Te toca otro equipo", "Peor no puede ser. Creo."],
  ],
  en_lloron: [
    ["¿En modo Llorón?", "Esto se queda entre nosotros."],
    ["Es el modo fácil", "El de llorar. Ahora ya sabes por qué se llama así."],
    ["No hay uno más fácil", "Lo he buscado. No hay."],
    ["Ahora sí, llora", "Para eso está el modo."],
    ["Vamos a ver", "Que le he quitado hasta las curas."],
  ],
  en_tope: [
    ["Es el modo Renclot", "Está hecho para sufrir. Yo también sufro."],
    ["Así es mi vida", "Esto me pasa a mí cada día, y con cámara."],
  ],
};
// 27/12: contra Rojo. Él no habla: ni al empezar, ni al ganar, ni al perder. Lo que no esté aquí sale de FINAL
const FINAL_2 = {
  cero: [
    ["Rojo te ha barrido", "Y no ha dicho ni mu."],
    ["Madre mía", "Subes hasta aquí arriba para esto."],
    ["Seis a cero", "Con el frío que hace, por lo menos ha sido rápido."],
    ["«…»", "Creo que eso es que no le has gustado."],
    ["Visto y no visto", "No te ha dado tiempo ni a abrocharte la chaqueta."],
    ["Qué barbaridad", "Lo de {verdugo} no es normal. Está abusando."],
    ["Buen entrenamiento", "Para él, digo."],
    ["Ni los buenos días", "Seis a cero y sigue mirando al horizonte."],
    ["Has subido para nada", "Bueno, las vistas son bonitas."],
    ["Te ha dejado helado", "Y no ha sido la nieve."],
    ["Mucha calma", "Que lleva años ahí arriba sin hacer otra cosa."],
    ["Vamos a hacer una cosa", "Esta no cuenta. Bueno, en el ranking sí."],
  ],
  algo: [
    ["Algo es algo", "Solo te faltaban {faltan}. Nada, un ratito."],
    ["Rojo te ha barrido", "Pero ha levantado una ceja. Un poco."],
    ["Vas entrando en calor", "Que aquí arriba hace falta."],
    ["Te ha pasado por encima", "Y {verdugo} ha conducido."],
    ["Bueno, bueno", "Peor me ha ido a mí algún día."],
    ["Qué manera de pegar", "Y {verdugo} ni ha sudado. Claro, con este frío."],
    ["Va, que ya lo conoces", "Ahora sabes a quién no hay que sacar."],
    ["Has empezado a subir", "Te faltaban {faltan}. Desde aquí ya se ve la gorra."],
    ["Bien, ¿eh?", "Hasta que ha salido {verdugo}, que no sabe lo que es un día libre."],
  ],
  casi: [
    ["Casi lo tienes", "Le has tumbado a {n}. No lo dejes ahora."],
    ["Se ha recolocado la mochila", "Le has tumbado a {n}. Eso es que le preocupas."],
    ["¡Que lo tenías!", "Y entonces ha aparecido {verdugo}."],
    ["Estoy flipando", "No me lo esperaba ni yo. Venga, otra."],
    ["Se ha tocado la gorra", "Eso en él es un ataque de nervios."],
    ["Te han faltado {faltan}", "Apunta lo que ha hecho {verdugo} y a por él."],
    ["Ha estado a punto de hablar", "Te lo juro. Ha cogido aire y todo."],
  ],
  uno: [
    ["¡Por uno!", "Le quedaba uno. Uno. Otra y cae."],
    ["No me lo creo", "Uno. Le quedaba uno. Esto duele, lo sé."],
    ["¡Nooo!", "A un Pokémon de ganarle. Ven aquí, que te doy un abrazo."],
    ["Esto es un robo", "Le quedaba uno. Yo pediría el VAR."],
    ["Respira", "Le quedaba uno y lo sabes. La siguiente es tuya."],
    ["¡Por uno!", "Le quedaba uno y ni ha pestañeado. Yo estaría temblando."],
    ["Uno. Uno solo", "Has visto la cima y te has resbalado."],
    ["¡Pero si ya estaba!", "Le quedaba uno. Baja, respira y vuelve a subir."],
    ["Esto duele más con frío", "Uno te ha faltado. Uno."],
    ["Ha mirado su última Ball", "Te juro que ha tragado saliva."],
  ],
  empate: [
    ["¡Los dos a la vez!", "Y eso se lo lleva él. Así de cruel es esto."],
    ["Empate, y pierdes", "Las normas no las he puesto yo, te lo juro."],
  ],
  gano: [
    ["¡Le has ganado a Rojo!", "Estoy flipando. Que se entere todo el mundo."],
    ["¡La cima es tuya!", "Ahora a ver quién baja de aquí."],
    ["Rojo, al suelo", "Madre mía. Con lo que me cuesta a mí."],
    ["¡Ha caído!", "Y se ha ido sin despedirse. Muy suyo."],
    ["«…»", "Te traduzco: que enhorabuena."],
  ],
};
const CAIDA_2 = ["No te quedan Pokémon. Rojo no ha abierto la boca.", "No te quedan Pokémon. Madre mía.", "Ya está. No te queda ninguno.", "Tu último Pokémon, a la nieve. Qué barbaridad.", "Ya no te queda ninguno. Y él, ni mu.", "Se acabó. Abrígate para la bajada."];
const SIGUE_2 = ["Otra, que la montaña no se mueve.", "Él no se va a ir. Lleva años ahí.", "¿Bajas o le das otra?"];      // 28/12: sin «mira cómo me va a mí»: el vídeo del día es contra Cintia
// 29/12: contra Máximo. Educado, elegante y loco por las piedras. Lo que no esté aquí sale de FINAL
const FINAL_3 = {
  cero: [
    ["Máximo te ha barrido", "Con una educación, eso sí."],
    ["Ni un rasguño", "Le has dejado el traje impecable."],
    ["Seis a cero", "Ha tardado menos que en elegir una piedra."],
    ["Eso es acero", "Y tú le has pegado con una cuchara."],
    ["Madre mía", "Lo de {verdugo} no es normal. Pesa media tonelada y encima corre."],
    ["Visto y no visto", "Te ha dado las gracias y ha seguido mirando rocas."],
    ["Qué barbaridad", "Has venido a la cueva a por una piedra y te has llevado seis."],
    ["Te ha dejado de piedra", "Tenía que decirlo. Lo siento."],
    ["Buen entrenamiento", "Para él, digo."],
    ["Mucha calma", "Que a mí me pasa igual y aquí sigo."],
    ["Vamos a hacer una cosa", "Esta no cuenta. Bueno, en el ranking sí."],
  ],
  algo: [
    ["Algo es algo", "Solo te faltaban {faltan}. Nada, un ratito."],
    ["Máximo te ha barrido", "Pero se ha tenido que colocar la corbata."],
    ["Le has hecho una abolladura", "Pequeñita. Te faltaban {faltan}."],
    ["Te ha pasado por encima", "Y {verdugo} ha conducido."],
    ["Bueno, bueno", "Peor me ha ido a mí algún día."],
    ["Va, que ya lo conoces", "Ahora sabes a quién no hay que sacar."],
    ["Bien, ¿eh?", "Hasta que ha salido {verdugo}, que no tiene ni un punto blando."],
    ["Picando piedra", "Poquito a poco. Te faltaban {faltan}."],
  ],
  casi: [
    ["Casi lo tienes", "Le has tumbado a {n}. No lo dejes ahora."],
    ["Se ha despeinado", "Le has tumbado a {n}. Y con ese pelo, eso es muchísimo."],
    ["¡Que lo tenías!", "Y entonces ha aparecido {verdugo}."],
    ["Estoy flipando", "No me lo esperaba ni yo. Venga, otra."],
    ["Se está oxidando", "Le has tumbado a {n}. Una más así y cae."],
    ["Te han faltado {faltan}", "Apunta lo que ha hecho {verdugo} y a por él."],
  ],
  uno: [
    ["¡Por uno!", "Le quedaba uno. Uno. Otra y cae."],
    ["No me lo creo", "Uno. Le quedaba uno. Esto duele, lo sé."],
    ["¡Nooo!", "A un Pokémon de ganarle. Ven aquí, que te doy un abrazo."],
    ["Esto es un robo", "Le quedaba uno. Yo pediría el VAR."],
    ["Respira", "Le quedaba uno y lo sabes. La siguiente es tuya."],
    ["Uno. Uno solo", "Claro, que ese uno pesa quinientos cincuenta kilos."],
    ["¡Pero si ya estaba!", "Te ha dicho «buen combate» y todo. Qué rabia da eso."],
    ["Solo quedaba el gordo", "Y mira que era el que faltaba. Venga, otra."],
  ],
  empate: [
    ["¡Los dos a la vez!", "Y eso se lo lleva él. Así de cruel es esto."],
    ["Empate, y pierdes", "Las normas no las he puesto yo, te lo juro."],
  ],
  gano: [
    ["¡Le has ganado a Máximo!", "Estoy flipando. Que se entere todo el mundo."],
    ["El acero también se dobla", "Madre mía. Con lo que me cuesta a mí."],
    ["Máximo, al suelo", "Te ha felicitado y todo. Qué señor."],
    ["¡Ha caído!", "Se va a mirar piedras, que eso no pega tan fuerte."],
    ["¡Lo has partido!", "Y a Metagross también, que tiene más mérito."],
  ],
};
const CAIDA_3 = ["No te quedan Pokémon. Máximo te da las gracias por el combate.", "No te quedan Pokémon. Madre mía.", "Ya está. No te queda ninguno.", "Tu último Pokémon, contra las rocas. Qué barbaridad.", "Se acabó. Y él, con el traje sin una arruga."];
const SIGUE_3 = ["Otra, que esa pared se rompe.", "Él sigue aquí, buscando piedras. No tiene prisa.", "¿Lo dejas o le das otra?"];
const CAIDA = ["No te quedan Pokémon. Cintia ni se ha despeinado.", "No te quedan Pokémon. Madre mía.", "Ya está. No te queda ninguno.", "Se acabó. Ha caído el último.", "Tu último Pokémon al suelo. Qué barbaridad."];
const SIGUE = ["Yo me peleo con ella cada día, con un equipo igual de malo.", "Si esto te ha dolido, mira cómo me va a mí.", "Yo lo intento cada día, y también acabo así.", "Tranqui, que a mí me revienta en vídeo."];
