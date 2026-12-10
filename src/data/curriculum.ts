import type { CEFRLevel, CurriculumTopic, RoleplayScenario, SRSCard } from '../types';

export const CEFR_LEVELS: Array<{
  level: CEFRLevel;
  titleEs: string;
  subtitleEs: string;
}> = [
  {
    level: 'A1',
    titleEs: 'A1 · Fundamentos Reales',
    subtitleEs: 'Estructuras base para presentarte, describir rutinas y leer documentación simple.',
  },
  {
    level: 'A2',
    titleEs: 'A2 · Comunicación Práctica',
    subtitleEs: 'Pasado, planes, comparaciones, mensajes diarios y reportes breves en equipo.',
  },
  {
    level: 'B1',
    titleEs: 'B1 · Independencia y Daily',
    subtitleEs: 'Presente perfecto, condicionales, phrasal verbs y explicar bloqueos con claridad.',
  },
  {
    level: 'B2',
    titleEs: 'B2 · Fluidez Profesional',
    subtitleEs: 'Voz pasiva técnica, modales de deducción, code reviews y debate natural.',
  },
  {
    level: 'C1',
    titleEs: 'C1 · Precisión y Matices',
    subtitleEs: 'Inversión, matices diplomáticos, entrevistas senior y expresiones idiomáticas.',
  },
];

export const CURRICULUM_TOPICS: CurriculumTopic[] = [
  // ==================== A1 ====================
  {
    id: 'a1-present-simple-routines',
    level: 'A1',
    moduleName: 'Gramática esencial',
    title: 'Present Simple: hábitos, hechos y estados de sistema',
    category: 'Tiempos verbales',
    quickRuleEs:
      'Úsalo para rutinas, hechos permanentes y cómo funciona algo. Agrega -s/-es en he/she/it y usa do/does para preguntas y negaciones (el verbo principal vuelve a su forma base).',
    chunkTipEs: 'Frases clave: "It doesn\'t work" (no "It no works") y "Does it run on...?"',
    everydayExample: {
      en: 'My roommate usually cooks dinner, and I wash the dishes.',
      es: 'Mi compañero de piso suele cocinar la cena y yo lavo los platos.',
    },
    techExample: {
      en: 'This endpoint returns a JSON object, but it doesn\'t accept empty strings.',
      es: 'Este endpoint devuelve un objeto JSON, pero no acepta cadenas vacías.',
    },
    externalLinks: [
      {
        label: 'Gramática A1–A2',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar',
      },
      {
        label: 'Present Simple: forma y usos',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/present-simple.html',
      },
    ],
  },
  {
    id: 'a1-present-continuous',
    level: 'A1',
    moduleName: 'Gramática esencial',
    title: 'Present Continuous: acciones en curso y contexto inmediato',
    category: 'Tiempos verbales',
    quickRuleEs:
      'Sujeto + am/is/are + verbo-ing. Describe lo que pasa justo ahora o un proyecto temporal esta semana. En inglés NUNCA omitas el sujeto ("It is loading", nunca "Is loading").',
    chunkTipEs: 'Frases clave: "I\'m working on...", "Are you still looking into...?"',
    everydayExample: {
      en: 'I\'m heading home right now, so I\'ll call you in ten minutes.',
      es: 'Voy saliendo para casa ahora mismo, así que te llamo en diez minutos.',
    },
    techExample: {
      en: 'I\'m debugging the login form because the validation isn\'t firing.',
      es: 'Estoy depurando el formulario de inicio de sesión porque la validación no se dispara.',
    },
    externalLinks: [
      {
        label: 'Referencia de gramática',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/english-grammar-reference',
      },
      {
        label: 'Present Simple vs. Continuous',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/present-simple-or-present-continuous.html',
      },
    ],
  },
  {
    id: 'a1-prepositions-in-on-at',
    level: 'A1',
    moduleName: 'Preposiciones base',
    title: 'Preposiciones esenciales: in, on, at (tiempo y entorno)',
    category: 'Preposiciones',
    quickRuleEs:
      'AT = horas exactas y puntos concretos (at 9 AM, at the bottom). ON = días, fechas y superficies/plataformas (on Monday, on GitHub, on Slack). IN = meses, años, lapsos y contenedores (in March, in the repo, in 5 minutes).',
    chunkTipEs: 'Combina siempre: "on the screen", "in the database", "at the moment".',
    everydayExample: {
      en: 'Let\'s meet at 6 PM on Friday; I\'m usually free in the evening.',
      es: 'Quedemos a las 6 PM el viernes; normalmente estoy libre por la tarde-noche.',
    },
    techExample: {
      en: 'I left a comment on your pull request; the bug happens in production at startup.',
      es: 'Dejé un comentario en tu pull request; el fallo ocurre en producción al iniciar.',
    },
    externalLinks: [
      {
        label: 'Prepositions — Guía completa',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/prepositions.html',
      },
      {
        label: 'Gramática inglesa',
        source: 'Cambridge Dictionary',
        url: 'https://dictionary.cambridge.org/grammar/british-grammar/',
      },
    ],
  },
  {
    id: 'a1-there-is-countable',
    level: 'A1',
    moduleName: 'Estructura natural',
    title: 'There is / There are + some, any, much, many',
    category: 'Gramática esencial',
    quickRuleEs:
      'Usa "There is" (singular / incontables) y "There are" (plural) para decir "hay" — jamás uses "Have" solo. Usa "any" en preguntas/negaciones y "some" en afirmativas. Recuerda: "code", "data", "feedback" e "information" son incontables.',
    chunkTipEs: 'Frases clave: "There\'s an issue with...", "Do you have any feedback?"',
    everydayExample: {
      en: 'There isn\'t much coffee left, so I\'m going to grab some later.',
      es: 'No queda mucho café, así que voy a comprar un poco más tarde.',
    },
    techExample: {
      en: 'There are two failing tests in this branch, and there isn\'t any documentation yet.',
      es: 'Hay dos pruebas fallando en esta rama y todavía no hay documentación.',
    },
    externalLinks: [
      {
        label: 'Gramática A1–A2',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar',
      },
      {
        label: 'Some and any',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/some-and-any.html',
      },
    ],
  },
  {
    id: 'a1-questions-can-requests',
    level: 'A1',
    moduleName: 'Interacción diaria',
    title: 'Preguntas directas y pedidos amables con Can / Could',
    category: 'Expresiones naturales',
    quickRuleEs:
      'En inglés las preguntas invierten auxiliar y sujeto: (Wh-) + auxiliar + sujeto + verbo. Usa "Could you...?" para pedir favores con naturalidad sin sonar brusco.',
    chunkTipEs: 'Fórmulas listas para usar: "Could you take a quick look at...?", "How do you spell...?"',
    everydayExample: {
      en: 'Could you send me the link again? I can\'t find it in the chat.',
      es: '¿Podrías mandarme el enlace otra vez? No lo encuentro en el chat.',
    },
    techExample: {
      en: 'Could you share your screen so we can check the console logs together?',
      es: '¿Podrías compartir pantalla para que revisemos los logs de consola juntos?',
    },
    externalLinks: [
      {
        label: 'Basic Grammar Guide',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/basic-grammar',
      },
      {
        label: 'Gramática A1–A2',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar',
      },
    ],
  },

  // ==================== A2 ====================
  {
    id: 'a2-past-simple-narratives',
    level: 'A2',
    moduleName: 'Tiempos verbales',
    title: 'Past Simple: contar qué pasó ayer y cambios realizados',
    category: 'Tiempos verbales',
    quickRuleEs:
      'Úsalo para acciones terminadas en un momento concreto (yesterday, last week, two hours ago). En negaciones y preguntas usa "did / didn\'t" + verbo en base ("I didn\'t push", nunca "I didn\'t pushed").',
    chunkTipEs: 'Estructura de daily: "Yesterday I fixed...", "I ran into an issue when..."',
    everydayExample: {
      en: 'I meant to text you yesterday, but my phone died on the bus.',
      es: 'Quise escribirte ayer, pero se me apagó el celular en el bus.',
    },
    techExample: {
      en: 'I updated the dependencies and ran the build, but the deployment failed.',
      es: 'Actualicé las dependencias y corrí el build, pero el despliegue falló.',
    },
    externalLinks: [
      {
        label: 'Verb Tenses — Guía completa',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/verb-tenses.html',
      },
      {
        label: 'Lista de verbos irregulares',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/irregular-verbs.html',
      },
    ],
  },
  {
    id: 'a2-future-going-to-will',
    level: 'A2',
    moduleName: 'Tiempos verbales',
    title: 'Futuro real: going to (planes) vs. will (decisiones al momento)',
    category: 'Tiempos verbales',
    quickRuleEs:
      'Usa "be going to" para planes decididos antes de hablar o predicciones con evidencia. Usa "will / \'ll" para ofrecer ayuda, prometer o decidir en el instante.',
    chunkTipEs: 'Frases útiles: "I\'ll take care of it" (ahora) vs. "I\'m going to refactor this tomorrow" (plan).',
    everydayExample: {
      en: 'Don\'t worry about the snacks—I\'ll pick something up on my way over.',
      es: 'No te preocupes por la comida; paso comprando algo de camino.',
    },
    techExample: {
      en: 'I\'m going to write the unit tests after lunch, and I\'ll ping you once the PR is ready.',
      es: 'Voy a escribir las pruebas unitarias después de almuerzo y te aviso en cuanto esté listo el PR.',
    },
    externalLinks: [
      {
        label: 'Gramática B1–B2',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar',
      },
      {
        label: 'Will vs. Going to',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/will-or-be-going-to.html',
      },
    ],
  },
  {
    id: 'a2-comparatives-tradeoffs',
    level: 'A2',
    moduleName: 'Comparar y decidir',
    title: 'Comparativos, superlativos y "as... as" para evaluar opciones',
    category: 'Gramática esencial',
    quickRuleEs:
      'Adjetivos cortos añaden -er / -est (faster, cleaner); largos usan more / most (more reliable, more maintainable). Evita mezclar ambos ("more faster" es incorrecto).',
    chunkTipEs: 'Para comparar opciones técnicas: "It\'s much easier to maintain than...", "Not as fast as..."',
    everydayExample: {
      en: 'Working from home is way quieter, though the internet at the café is faster.',
      es: 'Trabajar desde casa es mucho más tranquilo, aunque el internet del café es más rápido.',
    },
    techExample: {
      en: 'This query is much faster than the old one, and the code is easier to read.',
      es: 'Esta consulta es mucho más rápida que la anterior y el código es más fácil de leer.',
    },
    externalLinks: [
      {
        label: 'Referencia de gramática',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/english-grammar-reference',
      },
      {
        label: 'Gramática inglesa',
        source: 'Cambridge Dictionary',
        url: 'https://dictionary.cambridge.org/grammar/british-grammar/',
      },
    ],
  },
  {
    id: 'a2-modals-obligation',
    level: 'A2',
    moduleName: 'Recomendaciones y reglas',
    title: 'Should, have to y must: consejos, obligaciones y buenas prácticas',
    category: 'Verbos modales',
    quickRuleEs:
      '"Should" = consejo/buena práctica. "Have to" = obligación externa o requisito. Cuidado con las negaciones: "don\'t have to" significa "no es necesario", mientras que "mustn\'t" significa "está prohibido".',
    chunkTipEs: 'Fórmulas clave: "We don\'t have to rewrite it", "You shouldn\'t commit .env files."',
    everydayExample: {
      en: 'You don\'t have to bring anything, just get some rest before tonight.',
      es: 'No hace falta que traigas nada, solo descansa un poco antes de esta noche.',
    },
    techExample: {
      en: 'We have to sanitize user inputs, and we should add rate limiting before launch.',
      es: 'Tenemos que sanitizar las entradas del usuario y deberíamos agregar límite de peticiones antes de lanzar.',
    },
    externalLinks: [
      {
        label: 'Modal Verbs — Guía completa',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/modal-verbs.html',
      },
      {
        label: 'Basic Grammar Guide',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/basic-grammar',
      },
    ],
  },
  {
    id: 'a2-essential-phrasal-verbs',
    level: 'A2',
    moduleName: 'Vocabulario vivo',
    title: 'Phrasal verbs esenciales de uso diario y en pantalla',
    category: 'Phrasal verbs',
    quickRuleEs:
      'Los phrasal verbs combinan verbo + partícula y suenan mucho más naturales que sus equivalentes latinos (figure out > solve, set up > configure, hang out > socialize).',
    chunkTipEs: 'Domina estos 6 primero: figure out, set up, look into, catch up, run out of, end up.',
    everydayExample: {
      en: 'We ran out of time at the gym, so we ended up grabbing tacos nearby.',
      es: 'Se nos acabó el tiempo en el gimnasio, así que terminamos comiendo tacos cerca.',
    },
    techExample: {
      en: 'It took me an hour to set up the local environment, and I\'m still trying to figure out this error.',
      es: 'Me tomó una hora configurar el entorno local y todavía intento descifrar este error.',
    },
    externalLinks: [
      {
        label: 'Phrasal Verbs — Guía y listas',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/phrasal-verbs.html',
      },
      {
        label: 'Vocabulario por niveles',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/vocabulary',
      },
    ],
  },

  // ==================== B1 ====================
  {
    id: 'b1-present-perfect-vs-past',
    level: 'B1',
    moduleName: 'Tiempos clave',
    title: 'Present Perfect vs. Past Simple (actualizaciones de estado)',
    category: 'Tiempos verbales',
    quickRuleEs:
      'Usa Present Perfect (have/has + participio) cuando importa el resultado actual o el tiempo no ha terminado (already, yet, just, since, for). Usa Past Simple cuando dices CUÁNDO pasó (yesterday, in 2024).',
    chunkTipEs: 'Daily standup real: "I\'ve already pushed the fix" vs. "I pushed the fix an hour ago."',
    everydayExample: {
      en: 'I\'ve known Carlos for three years, and we met during our first semester.',
      es: 'Conozco a Carlos hace tres años y nos conocimos en el primer semestre.',
    },
    techExample: {
      en: 'I haven\'t merged the PR yet because QA just reported an edge case.',
      es: 'Todavía no he fusionado el PR porque QA acaba de reportar un caso borde.',
    },
    externalLinks: [
      {
        label: 'Present Perfect or Past Simple',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/present-perfect-or-past-simple.html',
      },
      {
        label: 'Intermediate Grammar Guide',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/intermediate-grammar',
      },
    ],
  },
  {
    id: 'b1-conditionals-1-2',
    level: 'B1',
    moduleName: 'Lógica e hipótesis',
    title: 'Condicionales 1 y 2: casos reales vs. escenarios hipotéticos',
    category: 'Condicionales',
    quickRuleEs:
      '1er condicional (real): If + Present Simple, will/can + verbo. 2do condicional (hipotético): If + Past Simple, would/could + verbo. Nunca pongas "will" o "would" justo después de "if".',
    chunkTipEs: 'Piensa como un if/else: "If we cache this response, it will cut latency in half."',
    everydayExample: {
      en: 'If I had more free time this month, I\'d definitely get back into playing guitar.',
      es: 'Si tuviera más tiempo libre este mes, definitivamente volvería a tocar guitarra.',
    },
    techExample: {
      en: 'If we don\'t index that column, the search query will slow down as traffic grows.',
      es: 'Si no indexamos esa columna, la consulta de búsqueda se volverá lenta al crecer el tráfico.',
    },
    externalLinks: [
      {
        label: 'Conditionals Overview',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/conditionals.html',
      },
      {
        label: 'Gramática B1–B2',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar',
      },
    ],
  },
  {
    id: 'b1-connectors-contrast',
    level: 'B1',
    moduleName: 'Cohesión y discurso',
    title: 'Conectores naturales: although, even though, however, despite',
    category: 'Conectores',
    quickRuleEs:
      '"Although / even though" van seguidos de sujeto + verbo. "Despite / in spite of" van seguidos de sustantivo o verbo-ing (nunca "despite of"). "However" suele iniciar una nueva frase o ir tras punto y coma.',
    chunkTipEs: 'Reemplaza el repetitivo "but" por "Even though it works locally..." o "Despite the tight deadline..."',
    everydayExample: {
      en: 'Even though I was exhausted, I went to the meetup and ended up having a great time.',
      es: 'Aunque estaba agotado, fui al meetup y terminé pasándola genial.',
    },
    techExample: {
      en: 'Despite passing all unit tests, the checkout flow still fails on Safari.',
      es: 'A pesar de pasar todas las pruebas unitarias, el flujo de pago aún falla en Safari.',
    },
    externalLinks: [
      {
        label: 'Linking words of contrast',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/linking-words-contrast.html',
      },
      {
        label: 'Intermediate Grammar Guide',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/intermediate-grammar',
      },
    ],
  },
  {
    id: 'b1-gerunds-vs-infinitives',
    level: 'B1',
    moduleName: 'Errores frecuentes',
    title: 'Gerundio (-ing) vs. Infinitivo (to + verbo) sin calcos del español',
    category: 'Gramática esencial',
    quickRuleEs:
      'Después de CUALQUIER preposición usa -ing ("before deploying", "thanks for reviewing", "interested in building"). Ciertos verbos exigen -ing (avoid, suggest, keep, finish) y otros "to" (decide, plan, manage, fail).',
    chunkTipEs: 'Evita el error clásico: "I suggest using Redis" (NUNCA "I suggest to use").',
    everydayExample: {
      en: 'I\'m thinking about switching gyms because I hate waiting for the machines.',
      es: 'Estoy pensando en cambiarme de gimnasio porque odio esperar por las máquinas.',
    },
    techExample: {
      en: 'Instead of rewriting the whole service, I suggest adding a retry mechanism first.',
      es: 'En lugar de reescribir todo el servicio, sugiero agregar un mecanismo de reintento primero.',
    },
    externalLinks: [
      {
        label: 'Gerunds and Infinitives',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/gerunds-and-infinitives.html',
      },
      {
        label: 'Gramática B1–B2',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar',
      },
    ],
  },
  {
    id: 'b1-tech-phrasal-verbs',
    level: 'B1',
    moduleName: 'Comunicación técnica',
    title: 'Phrasal verbs clave en equipos de software y resolución de bugs',
    category: 'Phrasal verbs',
    quickRuleEs:
      'En equipos técnicos reales se usan constantemente phrasal verbs para hablar de bugs, arquitectura y entregas: narrow down (acotar), roll back (revertir), spin up (levantar un servicio), break down (dividir tareas), follow up (hacer seguimiento).',
    chunkTipEs: 'Combina: "narrow down the root cause", "roll back the release", "break down the ticket".',
    everydayExample: {
      en: 'Let\'s narrow down the options so we don\'t spend all night picking a movie.',
      es: 'Acotemos las opciones para no pasar toda la noche eligiendo una película.',
    },
    techExample: {
      en: 'We had to roll back the release after spinning up the new worker caused memory spikes.',
      es: 'Tuvimos que revertir el despliegue después de que levantar el nuevo worker causara picos de memoria.',
    },
    externalLinks: [
      {
        label: 'The English We Speak',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak',
      },
      {
        label: 'Diccionario y phrasal verbs',
        source: 'Cambridge Dictionary',
        url: 'https://dictionary.cambridge.org/dictionary/english/',
      },
    ],
  },

  // ==================== B2 ====================
  {
    id: 'b2-passive-voice-docs',
    level: 'B2',
    moduleName: 'Documentación y reportes',
    title: 'Voz pasiva técnica: documentación, postmortems y arquitectura',
    category: 'Comunicación técnica',
    quickRuleEs:
      'Be (en el tiempo adecuado) + participio pasado. Úsala cuando importa el proceso o el objeto afectado más que quién ejecutó la acción (ej. incidencias, specs, changelogs).',
    chunkTipEs: 'Frases reales: "Tokens are rotated every 24h", "The issue was triggered by...", "This field has been deprecated."',
    everydayExample: {
      en: 'My bike got stolen right outside the building, even though it was locked.',
      es: 'Me robaron la bicicleta justo afuera del edificio, aunque estaba con candado.',
    },
    techExample: {
      en: 'Sensitive credentials are encrypted at rest and should never be logged in plain text.',
      es: 'Las credenciales sensibles se cifran en reposo y nunca deben registrarse en texto plano.',
    },
    externalLinks: [
      {
        label: 'The Passive Voice',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/passive.html',
      },
      {
        label: 'Gramática B1–B2',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar',
      },
    ],
  },
  {
    id: 'b2-modals-deduction-debugging',
    level: 'B2',
    moduleName: 'Razonamiento y debugging',
    title: 'Modales de deducción: must have, might have, can\'t have',
    category: 'Verbos modales',
    quickRuleEs:
      'Para diagnosticar qué causó algo en el pasado: must have + participio (casi seguro), might/could have (posible), can\'t have (imposible). Clave para depurar incidentes y opinar con precisión.',
    chunkTipEs: 'Diagnóstico natural: "That migration might have broken the cache", "It can\'t be a network issue."',
    everydayExample: {
      en: 'She hasn\'t replied yet—she must have left her phone on silent.',
      es: 'Todavía no ha respondido; seguro dejó el celular en silencio.',
    },
    techExample: {
      en: 'The timeout must have been caused by a race condition during concurrent writes.',
      es: 'El timeout debió ser causado por una condición de carrera durante escrituras concurrentes.',
    },
    externalLinks: [
      {
        label: 'Modal Verbs — Guía completa',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/modal-verbs.html',
      },
      {
        label: 'Curso Upper-Intermediate',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/course/upper-intermediate',
      },
    ],
  },
  {
    id: 'b2-relative-clauses',
    level: 'B2',
    moduleName: 'Precisión sintáctica',
    title: 'Cláusulas relativas: which, that, where, whose y reducción',
    category: 'Gramática esencial',
    quickRuleEs:
      'Usa "that" o "which" para cláusulas esenciales (sin comas). Usa SOLO "which" entre comas para información extra o para comentar toda la frase anterior ("..., which broke the build").',
    chunkTipEs: 'Truco de fluidez: "..., which makes it easier to test" para conectar una consecuencia.',
    everydayExample: {
      en: 'He canceled at the last minute, which honestly threw off my whole afternoon.',
      es: 'Canceló a último minuto, lo cual honestamente me descuadró toda la tarde.',
    },
    techExample: {
      en: 'We decoupled the billing logic from the controller, which makes unit testing straightforward.',
      es: 'Desacoplamos la lógica de facturación del controlador, lo que facilita las pruebas unitarias.',
    },
    externalLinks: [
      {
        label: 'Relative Clauses',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/relative-clauses.html',
      },
      {
        label: 'Gramática B1–B2',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar',
      },
    ],
  },
  {
    id: 'b2-third-mixed-conditionals',
    level: 'B2',
    moduleName: 'Postmortems y lecciones',
    title: 'Tercer condicional y mixtos: evaluar decisiones pasadas',
    category: 'Condicionales',
    quickRuleEs:
      '3er condicional (pasado irreal): If + had + participio, would have + participio. Mixto (causa pasada, efecto presente): If + had + participio, would + verbo base now.',
    chunkTipEs: 'Postmortem profesional: "If we had added monitoring earlier, we would have caught this in staging."',
    everydayExample: {
      en: 'If I hadn\'t stayed up so late watching that series, I wouldn\'t be this tired today.',
      es: 'Si no me hubiera quedado hasta tan tarde viendo esa serie, no estaría tan cansado hoy.',
    },
    techExample: {
      en: 'Had we mocked the external API properly, the CI pipeline wouldn\'t have failed overnight.',
      es: 'Si hubiéramos simulado bien la API externa, el pipeline de CI no habría fallado durante la noche.',
    },
    externalLinks: [
      {
        label: 'Conditionals Overview',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/conditionals.html',
      },
      {
        label: 'Curso Upper-Intermediate',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/course/upper-intermediate',
      },
    ],
  },
  {
    id: 'b2-code-review-diplomacy',
    level: 'B2',
    moduleName: 'Comunicación técnica',
    title: 'Lenguaje constructivo en Code Reviews y desacuerdos sanos',
    category: 'Expresiones naturales',
    quickRuleEs:
      'En inglés profesional, decir "This is wrong" o "Change this" suena agresivo. Suaviza sugerencias usando preguntas abiertas, "nit:", "What do you think about...?" y "Would it make sense to...?"',
    chunkTipEs: 'Fórmulas oro: "Just a small nit...", "Could we extract this into a helper?", "Correct me if I\'m wrong, but..."',
    everydayExample: {
      en: 'I see where you\'re coming from, though I\'m not totally convinced that\'s the best move.',
      es: 'Entiendo tu punto, aunque no estoy del todo convencido de que sea la mejor jugada.',
    },
    techExample: {
      en: 'Would it make sense to extract this validation into a shared utility so we don\'t duplicate logic?',
      es: '¿Tendría sentido extraer esta validación a una utilidad compartida para no duplicar lógica?',
    },
    externalLinks: [
      {
        label: 'English at Work',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/english-at-work',
      },
      {
        label: 'Gramática inglesa',
        source: 'Cambridge Dictionary',
        url: 'https://dictionary.cambridge.org/grammar/british-grammar/',
      },
    ],
  },

  // ==================== C1 ====================
  {
    id: 'c1-inversion-emphasis',
    level: 'C1',
    moduleName: 'Estilo avanzado',
    title: 'Inversión negativa y énfasis: Not only..., Rarely..., Under no circumstances',
    category: 'Gramática avanzada',
    quickRuleEs:
      'Al iniciar una frase con un adverbio negativo o restrictivo (Not only, Seldom, Never before, Only after), invierte auxiliar y sujeto como si fuera pregunta para dar impacto y elegancia.',
    chunkTipEs: 'Impacto en entrevistas y RFCs: "Not only did it reduce latency, but it also cut cloud costs."',
    everydayExample: {
      en: 'Rarely do I finish a whole book in one weekend, but that thriller hooked me.',
      es: 'Rara vez termino un libro entero en un fin de semana, pero ese thriller me atrapó.',
    },
    techExample: {
      en: 'Not only did the new caching layer halve response times, but it also stabilized peak database load.',
      es: 'La nueva capa de caché no solo redujo a la mitad los tiempos de respuesta, sino que estabilizó la carga pico de la base de datos.',
    },
    externalLinks: [
      {
        label: 'Gramática C1',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/c1-grammar',
      },
      {
        label: 'Gramática inglesa',
        source: 'Cambridge Dictionary',
        url: 'https://dictionary.cambridge.org/grammar/british-grammar/',
      },
    ],
  },
  {
    id: 'c1-cleft-sentences-focus',
    level: 'C1',
    moduleName: 'Estilo avanzado',
    title: 'Oraciones hendidas (Cleft sentences): What matters is..., It was X that...',
    category: 'Cohesión avanzada',
    quickRuleEs:
      'Sirven para enfocar la atención del oyente exactamente en la causa o prioridad clave. Muy comunes al defender decisiones de diseño o explicar historias con naturalidad.',
    chunkTipEs: 'Fórmulas nativas: "What caught me off guard was...", "What we actually need is..."',
    everydayExample: {
      en: 'What bothered me wasn\'t the delay—it was the fact that nobody gave us a heads-up.',
      es: 'Lo que me molestó no fue el retraso, sino el hecho de que nadie nos avisara.',
    },
    techExample: {
      en: 'What makes this architecture resilient is that each worker fails independently without cascading.',
      es: 'Lo que hace resiliente a esta arquitectura es que cada worker falla de forma independiente sin efecto cascada.',
    },
    externalLinks: [
      {
        label: 'Gramática C1',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/c1-grammar',
      },
      {
        label: 'Curso Towards Advanced',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/course/towards-advanced',
      },
    ],
  },
  {
    id: 'c1-hedging-tradeoffs',
    level: 'C1',
    moduleName: 'Entrevistas y arquitectura',
    title: 'Hedging, matices y trade-offs técnicos con precisión',
    category: 'Comunicación técnica',
    quickRuleEs:
      'En inglés C1 evitar afirmaciones absolutas ("always", "never") demuestra criterio senior. Usa marcadores como "tends to", "comes at the expense of", "broadly speaking", "on paper... in practice".',
    chunkTipEs: 'Estructura de entrevista técnica: "That approach scales well, albeit at the cost of extra operational overhead."',
    everydayExample: {
      en: 'On paper the apartment looks ideal, though in practice the commute might get old fast.',
      es: 'Sobre el papel el apartamento se ve ideal, aunque en la práctica el trayecto puede cansar rápido.',
    },
    techExample: {
      en: 'Eventual consistency tends to improve write throughput, albeit at the expense of stricter client-side handling.',
      es: 'La consistencia eventual tiende a mejorar el rendimiento de escritura, aunque a costa de un manejo más estricto en el cliente.',
    },
    externalLinks: [
      {
        label: 'Curso Towards Advanced',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/course/towards-advanced',
      },
      {
        label: 'Gramática inglesa',
        source: 'Cambridge Dictionary',
        url: 'https://dictionary.cambridge.org/grammar/british-grammar/',
      },
    ],
  },
  {
    id: 'c1-participle-clauses',
    level: 'C1',
    moduleName: 'Concisión y fluidez',
    title: 'Cláusulas de participio para redactar y hablar con concisión',
    category: 'Gramática avanzada',
    quickRuleEs:
      'Reemplaza subordinadas largas por participios (-ing para causa/simultaneidad, -ed para pasiva, Having + participio para acción previa). Asegúrate de que el sujeto de ambas cláusulas sea el mismo.',
    chunkTipEs: 'Compacta explicaciones: "Having profiled the endpoint, we realized the bottleneck was serialization."',
    everydayExample: {
      en: 'Having lived in both cities, I\'d say the pace of life couldn\'t be more different.',
      es: 'Habiendo vivido en ambas ciudades, diría que el ritmo de vida no podría ser más distinto.',
    },
    techExample: {
      en: 'Built around an event-driven queue, the service handles traffic spikes without dropping requests.',
      es: 'Construido en torno a una cola orientada a eventos, el servicio soporta picos de tráfico sin perder peticiones.',
    },
    externalLinks: [
      {
        label: 'Participle Clauses',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/participle-clauses.html',
      },
      {
        label: 'Gramática C1',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/c1-grammar',
      },
    ],
  },
  {
    id: 'c1-idiomatic-spoken-fluency',
    level: 'C1',
    moduleName: 'Naturalidad nativa',
    title: 'Expresiones idiomáticas reales (cotidiano + cultura engineering)',
    category: 'Expresiones naturales',
    quickRuleEs:
      'Los nativos usan metáforas cotidianas que también dominan las reuniones de producto e ingeniería: "ballpark estimate", "cut corners", "heads-up", "back on track", "rabbit hole", "silver bullet".',
    chunkTipEs: 'Aprende el matiz: "going down a rabbit hole" = perderse investigando un detalle interminable.',
    everydayExample: {
      en: 'Just a quick heads-up: I might be ten minutes late because traffic is backed up.',
      es: 'Solo un aviso rápido: puede que llegue diez minutos tarde porque el tráfico está trancado.',
    },
    techExample: {
      en: 'Let\'s not go down a rabbit hole optimizing this yet; give me a ballpark estimate for the MVP first.',
      es: 'No nos perdamos todavía optimizando esto; dame primero una estimación aproximada para el MVP.',
    },
    externalLinks: [
      {
        label: 'The English We Speak',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak',
      },
      {
        label: 'Diccionario inglés',
        source: 'Cambridge Dictionary',
        url: 'https://dictionary.cambridge.org/dictionary/english/',
      },
    ],
  },
];

export const INITIAL_SRS_CARDS: SRSCard[] = [
  {
    id: 'seed-1',
    front: 'run into an issue',
    back: 'toparse con un problema / imprevisto',
    example: 'I ran into an issue while setting up the local database.',
    level: 'A2',
    contextTag: 'Tech y Software',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
  },
  {
    id: 'seed-2',
    front: 'give someone a heads-up',
    back: 'avisar con anticipación / poner al tanto',
    example: 'Just wanted to give you a heads-up before we deploy the update.',
    level: 'B1',
    contextTag: 'Mixto',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
  },
  {
    id: 'seed-3',
    front: 'figure out',
    back: 'descifrar / encontrar cómo resolver algo',
    example: 'We finally figured out why the checkout button wasn\'t responding.',
    level: 'A2',
    contextTag: 'Mixto',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
  },
  {
    id: 'seed-4',
    front: 'catch up',
    back: 'ponerse al día (con amigos o con tareas pendientes)',
    example: 'Let\'s grab coffee this weekend and catch up—it\'s been ages!',
    level: 'A2',
    contextTag: 'Cotidiano Real',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
  },
  {
    id: 'seed-5',
    front: 'narrow down the root cause',
    back: 'acotar / reducir la causa raíz de un fallo',
    example: 'Adding extra logs helped us narrow down the root cause in minutes.',
    level: 'B1',
    contextTag: 'Tech y Software',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
  },
  {
    id: 'seed-6',
    front: 'it\'s not worth the hassle',
    back: 'no vale la pena la molestia / el enredo',
    example: 'Migrating everything right now isn\'t worth the hassle.',
    level: 'B2',
    contextTag: 'Cotidiano Real',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
  },
];

export const ROLEPLAY_SCENARIOS: RoleplayScenario[] = [
  {
    id: 'rp-daily-blocker',
    titleEs: 'Daily Standup: explicar un bloqueo técnico',
    briefEs:
      'Estás en la reunión diaria de 15 minutos con tu Tech Lead. Cuenta en qué trabajaste ayer, qué harás hoy y explica un bug o dependencia que te tiene bloqueado.',
    context: 'tech',
    minLevel: 'A2',
    settingLabel: 'Daily Standup',
  },
  {
    id: 'rp-pr-review',
    titleEs: 'Code Review: discutir feedback de un Pull Request',
    briefEs:
      'Un compañero senior dejó comentarios en tu PR sugiriendo refactorizar una función. Defiende tu enfoque con respeto, haz preguntas y acuerden una solución limpia.',
    context: 'tech',
    minLevel: 'B1',
    settingLabel: 'Pull Request',
  },
  {
    id: 'rp-tech-interview',
    titleEs: 'Entrevista técnica: hablar de un proyecto y un bug difícil',
    briefEs:
      'Un entrevistador te pregunta por un proyecto reciente de software que desarrollaste y cómo resolviste un error complicado bajo presión.',
    context: 'tech',
    minLevel: 'B1',
    settingLabel: 'Entrevista',
  },
  {
    id: 'rp-weekend-friend',
    titleEs: 'Charla casual con un amigo sobre la semana y planes',
    briefEs:
      'Te encuentras con un amigo después de una semana intensa de estudio/trabajo. Cuéntale una anécdota real, opina sobre una serie o hobby y coordinen qué hacer el fin de semana.',
    context: 'everyday',
    minLevel: 'A1',
    settingLabel: 'Cotidiano',
  },
  {
    id: 'rp-unexpected-problem',
    titleEs: 'Resolver un imprevisto con un compañero de proyecto',
    briefEs:
      'A dos horas de entregar un trabajo de la universidad o demo, se cae el internet o falla la versión compartida. Coordina rápido con tu compañero cómo resolverlo sin entrar en pánico.',
    context: 'mixed',
    minLevel: 'A2',
    settingLabel: 'Imprevisto',
  },
  {
    id: 'rp-estimate-scope',
    titleEs: 'Negociar tiempos y alcance con Product Manager',
    briefEs:
      'El PM quiere agregar una funcionalidad extra justo antes del cierre del sprint. Explica de forma clara y diplomática el esfuerzo real y propón dividirlo en fases.',
    context: 'tech',
    minLevel: 'B2',
    settingLabel: 'Estimación',
  },
  {
    id: 'rp-casual-debate',
    titleEs: 'Opinión natural: trabajo remoto vs. presencial',
    briefEs:
      'Estás charlando en un café con un colega sobre trabajar remoto, productividad y vida personal. Da tu opinión honesta, usa ejemplos cotidianos y reacciona a su punto de vista.',
    context: 'everyday',
    minLevel: 'B1',
    settingLabel: 'Opinión',
  },
];
