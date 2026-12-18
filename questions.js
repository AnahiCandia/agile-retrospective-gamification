const sources = {
  tecnomyl: 'https://www.tecnomyl.com.py/nosotros/',
  aniversario: 'https://www.tecnomyl.com.py/tecnomyl-celebra-35-anos-de-trayectoria-impulsando-la-innovacion-en-el-agro/',
  gira: 'https://www.tecnomyl.com.py/tour-tecnomyl-2026-una-experiencia-que-conecto-a-nuestros-clientes-con-la-innovacion-agricola-en-estados-unidos/',
  revista: 'https://h2oinnovation.com.py/h2o-news/',
  simulador: 'https://www.tecnomyl.com.py/tecnomyl-y-h2o-innovation-capacitan-con-tecnologia-exponencial-de-realidad-aumentada/',
  silo: 'https://www.agrofertil.com.py/agrofertil-inaugura-silo-numero-30-capitan-meza/',
  expo: 'https://www.agrofertil.com.py/',
  innovar: 'https://www.agrofertil.com.py/agrofertil-digital-digitalizacion-del-agro-en-paraguay/',
  universidad: 'https://gruposarabia.com/universidad-corporativa-sarabia-formacion-y-liderazgo/',
  bienestar: 'https://gruposarabia.com/grupo-sarabia-en-octubre-rosa-encuentro-de-bienestar/',
  alianza: 'https://www.agrofertil.com.py/grupo-sarabia-y-kingagroot-sellan-alianza-para-impulsar-la-innovacion-en-el-agro-paraguayo/'
};

const questionDeck = [
  ['Tecnomyl', '¿En qué ciudad paraguaya está la planta industrial de Tecnomyl?', 'Villeta', 'Hernandarias', 'Santa Rita', 'Encarnación', sources.tecnomyl, 'La planta queda cerca del puerto de Villeta.'],
  ['H2O Innovation', '¿Cómo se titula la quinta edición de H2O News?', 'Orgullo de Ser Agro', 'Cosechar el Futuro', 'Historias del Campo', 'Agro en Movimiento', sources.revista, 'La edición reúne historias y proyectos del agronegocio.'],
  ['Agrofértil', '¿En qué distrito de Itapúa se inauguró el silo número 30 de Agrofértil?', 'Capitán Meza', 'Hohenau', 'Bella Vista', 'Obligado', sources.silo, 'La unidad de Capitán Meza queda cerca de Edelira 28.'],
  ['Grupo Sarabia', 'Además de Paraguay, ¿en qué dos países se lanzó la Universidad Corporativa Sarabia?', 'Brasil y Bolivia', 'Brasil y Argentina', 'Bolivia y Uruguay', 'Argentina y Uruguay', sources.universidad, 'La presentación se transmitió en simultáneo para colaboradores de los tres países.'],
  ['Tecnomyl', '¿Cómo se llama la unidad de Tecnomyl dedicada a los productos biológicos?', 'Tecnomyl Biotech', 'Tecnomyl Biocampo', 'Tecnomyl BioAgro', 'Tecnomyl BioLab', sources.tecnomyl, 'Biotech cuenta con su propio laboratorio y área de producción.'],
  ['H2O Innovation', '¿Qué equipos aprendieron a operar en una capacitación con realidad virtual de H2O y Tecnomyl?', 'Montacargas y apiladores', 'Tractores y cosechadoras', 'Drones y pulverizadoras', 'Camiones y remolques', sources.simulador, 'La simulación permite practicar maniobras de depósito antes de hacerlas con los equipos.'],
  ['Agrofértil', '¿Qué marca de semillas de maíz destacó Agrofértil en la Expo Cooprolanda 2026?', 'Agroeste', 'Agroceres', 'Pioneer', 'Dekalb', sources.expo, 'Agrofértil presentó híbridos de maíz Agroeste en la exposición.'],
  ['Grupo Sarabia', '¿En qué campaña se realizó el encuentro de autocuidado «Cosechar Bienestar»?', 'Octubre Rosa', 'Noviembre Azul', 'Día de la Tierra', 'Semana de la Seguridad Vial', sources.bienestar, 'El encuentro puso el foco en el autocuidado y la salud emocional.'],
  ['Tecnomyl', '¿Cuántos años de trayectoria celebró Tecnomyl en 2026?', '35 años', '25 años', '30 años', '40 años', sources.aniversario, 'Tecnomyl inició sus actividades en 1991.'],
  ['H2O Innovation', '¿Qué tema del campo ilustran los reportajes de la quinta edición de H2O News?', 'Inteligencia climática', 'Apicultura urbana', 'Riego de jardines', 'Avicultura familiar', sources.revista, 'La página de la revista muestra reportajes sobre inteligencia climática aplicada al campo.'],
  ['Agrofértil', '¿En qué feria de 2026 se presentó Agrofértil Digital?', 'Innovar', 'Expo Cooprolanda', 'Agrodinámica', 'Expo Pioneros', sources.innovar, 'Agrofértil presentó la plataforma en Innovar junto con H2O Innovation.'],
  ['Grupo Sarabia', '¿Qué empresa de entretenimiento inspiró uno de los modelos de la Universidad Corporativa Sarabia?', 'Disney', 'Netflix', 'Sony Pictures', 'Warner Bros.', sources.universidad, 'El Grupo cita a Disney, Ambev y John Deere como referencias.'],
  ['Tecnomyl', '¿A qué país viajaron los participantes del Tour Tecnomyl 2026?', 'Estados Unidos', 'Brasil', 'Chile', 'México', sources.gira, 'El recorrido incluyó actividades en St. Louis, Champaign y Chicago.'],
  ['Agrofértil', '¿Para qué grano ofrece una herramienta de estimación de valor el sitio de Agrofértil?', 'Soja', 'Maíz', 'Trigo', 'Arroz', sources.expo, 'La herramienta para estimar el valor de la soja está enlazada desde la página principal.'],
  ['Grupo Sarabia', '¿Con qué empresa anunció Grupo Sarabia una alianza en 2026 para ampliar su oferta en Paraguay?', 'KingAgroot', 'Agro Visión', 'John Deere', 'Ambev', sources.alianza, 'El acuerdo involucra a Tecnomyl y Agrofértil.']
].map(([category, prompt, answer, a, b, c, source, explanation]) =>
  ({ category, prompt, answer, wrongOptions: [a, b, c], source, explanation })
);

function questionForTurn(turn) {
  const question = questionDeck[turn % questionDeck.length];
  const shift = Math.floor(turn / 4) % question.wrongOptions.length;
  const choices = question.wrongOptions.slice(shift).concat(question.wrongOptions.slice(0, shift));
  const answerIndex = (turn * 7 + Math.floor(turn / 3) * 2 + 1) % 4;
  choices.splice(answerIndex, 0, question.answer);
  return { ...question, answerIndex, choices };
}
