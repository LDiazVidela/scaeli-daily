// Scaeli Daily 2.17 · «Mi lucha»: los vicios y tentaciones que se pueden combatir, con la virtud que los vence.
// Texto propio (sin citas literales): la Escritura va solo como referencia.
export const LUCHAS = [
  { id: "pantallas", n: "Pantallas y redes", v: "Templanza", t: "Dejá el celular lejos, en otra habitación, por un rato." },
  { id: "pureza", n: "Impureza y pornografía", v: "Castidad", t: "Cerrá lo que estés mirando ahora y salí de donde estás. Cuanto antes cortes, más fácil es." },
  { id: "vapeo", n: "Cigarrillo o vapeo", v: "Templanza", t: "Tomá agua fría y esperá: el ansia dura pocos minutos y después baja." },
  { id: "alcohol", n: "Alcohol", v: "Templanza", t: "Pedí algo sin alcohol y cambiá de plan: movete, hablá con alguien de confianza." },
  { id: "apuestas", n: "Apuestas y juego", v: "Prudencia", t: "No toques plata ahora: apagá la app y avisale a alguien que estás tentado." },
  { id: "chismes", n: "Chismes y mala lengua", v: "Caridad", t: "Antes de hablar, pensá: ¿es verdad, es necesario, hace bien? Si no, callate o cambiá de tema." },
  { id: "ira", n: "Enojo e ira", v: "Mansedumbre", t: "No respondas ahora. Respirá hondo tres veces y contestá recién cuando baje la furia." },
  { id: "pereza", n: "Pereza", v: "Diligencia", t: "Empezá por algo de 5 minutos. Lo difícil es arrancar, no seguir." },
  { id: "soberbia", n: "Soberbia", v: "Humildad", t: "Agradecé algo que recibiste de otros y hacé un servicio chico sin que nadie se entere." },
  { id: "gula", n: "Gula", v: "Templanza", t: "Servite menos, comé despacio y dejá un bocado ofrecido a Dios." },
  { id: "envidia", n: "Envidia", v: "Caridad", t: "Rezá por esa persona y agradecé algo tuyo. Es difícil envidiar a quien encomendás." },
  { id: "mentira", n: "Mentiras", v: "Veracidad", t: "Decí la verdad aunque cueste: a la larga pesa mucho menos." },
];
// Escudo según los días sin caer: [desde cuántos días, clave (dibujo en assets/escudos/), nombre, en minúscula]
// 2.49 (Lorenzo, 26/12): hierro 1, bronce 7, plata 30, oro 90, diamante 180 y dominado 365, con los escudos de PixelLab
export const ESCUDOS = [[0, "nada", "por estrenar"], [1, "hierro", "hierro"], [7, "bronce", "bronce"], [30, "plata", "plata"], [90, "oro", "oro"], [180, "diamante", "diamante"], [365, "dominado", "dominado"]];
// 2.49 · tres misiones por lucha para subir de escudo (estilo Habitica): cada una cumplida suma un tercio de día al escudo que sigue.
// Se marcan cada día; las de hoy se guardan en el día (d.vm = {lucha: [1, 0, 1]}).
export const MISIONES_LUCHA = {
  pantallas: ["Dejar el celular fuera de la pieza a la noche", "Una hora sin redes, ofrecida a Dios", "Rezar antes de abrir el celular a la mañana"],
  pureza: ["Rezar tres Avemarías a la Virgen al levantarte", "Ir a dormir sin el celular en la cama", "Cortar en seguida lo que no te hace bien mirar"],
  vapeo: ["Pasar la mañana sin fumar ni vapear", "Cuando aparezca el ansia, tomar agua y esperar diez minutos", "Contarle a alguien de confianza cómo vas"],
  alcohol: ["Pasar el día sin tomar alcohol", "Proponer un plan sano con amigos", "Rezar por alguien que lucha con lo mismo"],
  apuestas: ["No abrir ninguna app de apuestas", "Ahorrar o donar lo que ibas a apostar", "Contarle a alguien de confianza cómo vas"],
  chismes: ["Decir algo bueno de alguien que no está", "Cambiar de tema cuando empiece un chisme", "Rezar por alguien que te cae mal"],
  ira: ["Respirar hondo tres veces antes de contestar", "Pedir perdón por un enojo", "Rezar por quien te hizo enojar"],
  pereza: ["Levantarte a horario", "Ofrecer a Dios el trabajo del día", "Rezar un misterio del Rosario"],
  soberbia: ["Hacer un servicio sin que nadie se entere", "Agradecerle algo a alguien", "Pedir un consejo y escucharlo de verdad"],
  gula: ["Comer despacio y sin pantallas", "Dejar un bocado ofrecido a Dios", "No picar entre comidas"],
  envidia: ["Alegrarte por algo bueno de otro y decírselo", "Agradecer tres cosas tuyas", "Rezar por la persona que envidiás"],
  mentira: ["Decir la verdad aunque cueste", "Cumplir una promesa chica", "Reconocer un error sin excusas"],
};
export const MISIONES_OTRA = ["Rezar un Avemaría por esta lucha", "Hacer un examen de conciencia corto a la noche", "Ofrecer a Dios un sacrificio chico"];
export const SOS = {
  oracion: "Señor Jesús, ven en mi ayuda. Solo no puedo, pero con Vos sí. Dame fuerza para decir que no y para volver a Vos. María, madre mía, cuidame.",
  pasos: [
    "Frená y respirá hondo tres veces.",
    "Cambiá de lugar o de actividad ya mismo: levantate, salí, tomá agua.",
    "Rezá un Ave María, despacio.",
    "Esperá 10 minutos: la tentación sube y baja como una ola.",
    "Si podés, escribile o llamá a alguien de confianza.",
  ],
  citas: ["1 Corintios 10, 13: Dios es fiel y con la tentación da también la salida.", "Filipenses 4, 13: todo lo puedo con la fuerza de Cristo."],
  caida: "Caer no es el final. Rezá un acto de contrición, confesate cuando puedas y empezá de nuevo hoy mismo.",
};
