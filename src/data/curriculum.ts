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
  // ==================== A1 (8 TEMAS) ====================
  {
    id: 'a1-to-be-pronouns',
    level: 'A1',
    moduleName: 'Base esencial',
    title: 'Verbo To Be, pronombres y posesivos',
    category: 'Fundamentos',
    quickRuleEs:
      'Usa am / is / are como verbo principal para describir identidad, estado, ubicación o rol (I am, you/we/they are, he/she/it is). Distingue pronombres sujeto (I, she, they) de adjetivos posesivos (my, her, their) y nunca omitas el sujeto en inglés.',
    chunkTipEs: 'Frases clave: "I\'m a developer", "It\'s ready", "Their office is nearby" (no confundir their / there).',
    formulaEs:
      '(+) Sujeto + am/is/are + complemento · (−) Sujeto + am not / isn\'t / aren\'t · (?) Am/Is/Are + sujeto + complemento? · Posesivos: my, your, his, her, its, our, their.',
    commonMistakeEs:
      '❌ "Is ready now" / "I have 24 years" → ✅ "It\'s ready now" / "I\'m 24 years old" (nunca omitas "it" y usa "to be" para edad).',
    everydayExample: {
      en: 'My sister is a doctor, and her clinic is right across from our apartment.',
      es: 'Mi hermana es médica y su clínica está justo enfrente de nuestro apartamento.',
    },
    techExample: {
      en: 'I\'m a backend developer, and our main server is online now.',
      es: 'Soy desarrollador backend y nuestro servidor principal está en línea ahora.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: "Verbo 'to be' (am/is/are)",
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a1/present-simple-forms-of-to-be/',
      },
      {
        type: 'Teoría + Ejercicios',
        label: 'Pronombres sujeto y adjetivos posesivos',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a1/possessive-adjectives/',
      },
      {
        type: 'Teoría + Ejercicios',
        label: 'Pronombres sujeto vs. objeto',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a1/object-pronouns/',
      },
      {
        type: 'Ejercicios',
        label: 'Posesivos (adjetivos y pronombres)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/possessive-pronouns-and-possessive-adjectives-exercise-1.html',
      },
    ],
  },
  {
    id: 'a1-articles-demonstratives',
    level: 'A1',
    moduleName: 'Base esencial',
    title: 'Artículos (a, an, the) y demostrativos (this/that/these/those)',
    category: 'Determinantes',
    quickRuleEs:
      'Usa a/an para algo singular mencionado por primera vez (an antes de sonido vocálico: an API, an hour; a antes de consonante: a user). Usa the cuando ambos saben de qué hablan. This/these = cerca; that/those = lejos.',
    chunkTipEs: 'Ojo con el sonido: "an error" y "an HTML file", pero "a URL" (suena /juː/).',
    formulaEs:
      'a + sonido consonante (a user, a URL) · an + sonido vocal (an API, an hour) · the + sustantivo específico · Cerca: this (sg) / these (pl) · Lejos: that (sg) / those (pl).',
    commonMistakeEs:
      '❌ "I like the coffee" (en general) / "a hour" → ✅ "I like coffee" (sin "the" para hablar en general) / "an hour".',
    everydayExample: {
      en: 'I bought a new jacket yesterday, and these shoes match it really well.',
      es: 'Compré una chaqueta nueva ayer y estos zapatos combinan muy bien con ella.',
    },
    techExample: {
      en: 'Open the config file and check if that API key belongs to this environment.',
      es: 'Abre el archivo de configuración y revisa si esa clave de API pertenece a este entorno.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Artículos a, an, the (y sin artículo)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a1/a-an-the-no-article/',
      },
      {
        type: 'Teoría',
        label: 'Uso de a, an y the',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/how-to-use-a-and-the.html',
      },
      {
        type: 'Teoría + Ejercicios',
        label: 'Demostrativos this/that/these/those',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a1/this-that-these-those/',
      },
    ],
  },
  {
    id: 'a1-present-simple-routines',
    level: 'A1',
    moduleName: 'Gramática esencial',
    title: 'Present Simple: hábitos, hechos y estados de sistema',
    category: 'Tiempos verbales',
    quickRuleEs:
      'Úsalo para rutinas, hechos permanentes y cómo funciona algo. Agrega -s/-es en he/she/it y usa do/does para preguntas y negaciones (el verbo principal vuelve a su forma base).',
    chunkTipEs: 'Frases clave: "It doesn\'t work" (no "It no works") y "Does it run on...?"',
    formulaEs:
      '(+) Sujeto + verbo (+s/es en he/she/it) · (−) Sujeto + don\'t/doesn\'t + verbo base · (?) Do/Does + sujeto + verbo base?',
    commonMistakeEs:
      '❌ "Does it works?" / "It no works" → ✅ "Does it work?" / "It doesn\'t work" (la -s ya la lleva "does").',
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
        type: 'Teoría + Ejercicios',
        label: 'Present Simple (rutinas y auxiliares)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a1/present-simple/',
      },
      {
        type: 'Ejercicios',
        label: 'Present Simple (práctica interactiva)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/simple-present-exercises.html',
      },
      {
        type: 'Audio/Video',
        label: '6 Minute Grammar básico',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/basic-grammar',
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
    formulaEs:
      '(+) Sujeto + am/is/are + verbo-ing · (−) Sujeto + am not / isn\'t / aren\'t + verbo-ing · (?) Am/Is/Are + sujeto + verbo-ing?',
    commonMistakeEs:
      '❌ "I working on it" / "I\'m knowing the answer" → ✅ "I\'m working on it" / "I know the answer" (verbos de estado como know, want, need no usan -ing).',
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
        type: 'Teoría + Ejercicios',
        label: 'Present Continuous (acciones en curso)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a1/present-continuous/',
      },
      {
        type: 'Contraste + Ejercicios',
        label: 'Present Simple vs. Present Continuous',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a1/present-simple-present-continuous/',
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
    formulaEs:
      'AT + hora/punto (at 9:00, at night, at home) · ON + día/fecha/plataforma (on Monday, on Slack, on the page) · IN + mes/año/interior (in May, in 2026, in the file).',
    commonMistakeEs:
      '❌ "In Monday" / "In the screen" → ✅ "On Monday" / "On the screen" (no traduzcas todo "en" del español por "in").',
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
        type: 'Teoría + Ejercicios',
        label: 'Preposiciones de tiempo (at, in, on)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a1/at-in-on-prepositions-time/',
      },
      {
        type: 'Teoría',
        label: 'Preposiciones de lugar y entorno (at, in, on)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/prepositions.html',
      },
    ],
  },
  {
    id: 'a1-there-is-countable',
    level: 'A1',
    moduleName: 'Estructura natural',
    title: 'There is / There are + cuantificadores básicos',
    category: 'Cuantificadores',
    quickRuleEs:
      'Para decir "hay" usa SIEMPRE "There is" (singular o incontable como data/info) y "There are" (plural). Nunca uses "Have" para indicar existencia. Usa some en afirmativas y any en preguntas/negaciones; much para incontables y many para contables.',
    chunkTipEs: 'Error típico hispano: decir "Have a bug". Lo correcto: "There\'s a bug in the header."',
    formulaEs:
      'There is + singular/incontable · There are + plural · (−) There isn\'t / aren\'t + any · (?) Is/Are there...? · much + incontable / many + plural.',
    commonMistakeEs:
      '❌ "Have two errors in the log" / "There is many files" → ✅ "There are two errors in the log" / "There are many files".',
    everydayExample: {
      en: 'There isn\'t much milk left, but there are some apples on the counter.',
      es: 'No queda mucha leche, pero hay algunas manzanas en la encimera.',
    },
    techExample: {
      en: 'There are too many warnings in the console, and there isn\'t any documentation yet.',
      es: 'Hay demasiadas advertencias en la consola y todavía no hay nada de documentación.',
    },
    externalLinks: [
      {
        type: 'Ejercicios',
        label: 'There is / There are (índice A1)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a1/contents-a1/',
      },
      {
        type: 'Teoría + Ejercicios',
        label: 'Cuantificadores: some y any',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/some-and-any.html',
      },
      {
        type: 'Audio/Video',
        label: '6 Minute Grammar básico',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/basic-grammar',
      },
    ],
  },
  {
    id: 'a1-wh-questions-word-order',
    level: 'A1',
    moduleName: 'Interacción diaria',
    title: 'Preguntas con Wh- y orden natural de frases',
    category: 'Preguntas y sintaxis',
    quickRuleEs:
      'En inglés las preguntas siguen el orden Wh- + auxiliar + sujeto + verbo base (Where do you live? Why did it fail?). Con el verbo "to be" solo inviertes: Wh- + am/is/are + sujeto (Where is the file?). Los adjetivos van siempre ANTES del sustantivo.',
    chunkTipEs: 'Frases clave: "What does this mean?", "How long does it take?", "Where are the logs?"',
    formulaEs:
      'Wh- + do/does/did + sujeto + verbo base? · Con "to be": Wh- + am/is/are/was/were + sujeto? · Orden de adjetivo: adjetivo + sustantivo ("a fast query").',
    commonMistakeEs:
      '❌ "Where you live?" / "Why failed the test?" → ✅ "Where do you live?" / "Why did the test fail?" (siempre va auxiliar antes del sujeto).',
    everydayExample: {
      en: 'What time does the coffee shop close, and how far is it from here?',
      es: '¿A qué hora cierra la cafetería y qué tan lejos está de aquí?',
    },
    techExample: {
      en: 'Which branch do we use for staging, and why does the test suite run so slowly?',
      es: '¿Qué rama usamos para staging y por qué corre tan lento el conjunto de pruebas?',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Preguntas y orden natural (A1–A2)',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar',
      },
      {
        type: 'Ejercicios',
        label: 'Preguntas con Wh- (índice A1)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a1/contents-a1/',
      },
      {
        type: 'Audio/Video',
        label: '6 Minute Grammar básico',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/basic-grammar',
      },
    ],
  },
  {
    id: 'a1-questions-can-requests',
    level: 'A1',
    moduleName: 'Interacción diaria',
    title: 'Can / Could para habilidades y pedidos amables',
    category: 'Modales básicos',
    quickRuleEs:
      'Usa "Can" para habilidades y permisos informales ("Can you hear me?"). Usa "Could" para sonar amable y profesional en pedidos diarios o laborales ("Could you share your screen?"). Después de can/could el verbo va siempre en forma base sin "to".',
    chunkTipEs: 'Sonido natural: "Could you take a quick look?" suena mucho mejor que "Look at this".',
    formulaEs:
      '(+) Sujeto + can/could + verbo base · (−) Sujeto + can\'t/couldn\'t + verbo base · (?) Can/Could + sujeto + verbo base?',
    commonMistakeEs:
      '❌ "Can you to send me the link?" / "He cans code" → ✅ "Can you send me the link?" / "He can code" (sin "to" y sin "-s").',
    everydayExample: {
      en: 'Could you please pass me the salt? I can\'t reach it from here.',
      es: '¿Podrías pasarme la sal, por favor? No la alcanzo desde aquí.',
    },
    techExample: {
      en: 'Can you reproduce the error locally, or could you send me the full stack trace?',
      es: '¿Puedes reproducir el error en local o podrías enviarme la traza completa?',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Modales can y could (habilidad y cortesía)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/modal-verbs.html',
      },
      {
        type: 'Ejercicios',
        label: 'Can / Can\'t y pedidos (índice A1)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a1/contents-a1/',
      },
      {
        type: 'Audio/Video',
        label: '6 Minute Grammar básico',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/basic-grammar',
      },
    ],
  },

  // ==================== A2 (8 TEMAS) ====================
  {
    id: 'a2-past-simple-narratives',
    level: 'A2',
    moduleName: 'Narrar el pasado',
    title: 'Past Simple: regulares e irregulares',
    category: 'Tiempos verbales',
    quickRuleEs:
      'Para acciones terminadas en un momento concreto del pasado (yesterday, last week, two hours ago). En negaciones y preguntas usa DID + verbo base ("Did you push the changes?", "It didn\'t crash").',
    chunkTipEs: 'Irregulares diarios y tech: write→wrote, break→broke, build→built, run→ran, send→sent.',
    formulaEs:
      '(+) Sujeto + verbo-ed / 2ª columna · (−) Sujeto + didn\'t + verbo base · (?) Did + sujeto + verbo base?',
    commonMistakeEs:
      '❌ "I didn\'t went" / "Did you fixed it?" → ✅ "I didn\'t go" / "Did you fix it?" (con "did/didn\'t" el verbo vuelve a su forma base).',
    everydayExample: {
      en: 'We went to a new ramen place last night, and the broth tasted amazing.',
      es: 'Fuimos a un sitio nuevo de ramen anoche y el caldo estuvo increíble.',
    },
    techExample: {
      en: 'Yesterday I fixed the timeout issue and pushed the hotfix before the standup.',
      es: 'Ayer arreglé el problema de timeout y subí el parche antes de la reunión diaria.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Past Simple: reglas y auxiliares (A1–A2)',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar',
      },
      {
        type: 'Teoría + Ejercicios',
        label: 'Verbos irregulares (lista y práctica)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/irregular-verbs.html',
      },
      {
        type: 'Ejercicios',
        label: 'Past Simple regular e irregular (índice A2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a2/contents-a2/',
      },
    ],
  },
  {
    id: 'a2-past-continuous-contrast',
    level: 'A2',
    moduleName: 'Narrar el pasado',
    title: 'Past Continuous y contraste con Past Simple',
    category: 'Tiempos verbales',
    quickRuleEs:
      'Usa Past Continuous (was/were + verbo-ing) para la acción de fondo que estaba en progreso, y Past Simple para el evento puntual que la interrumpió (normalmente introducido por "when" o junto a "while").',
    chunkTipEs: 'Fórmula clásica: "I was testing the checkout when the server went down."',
    formulaEs:
      'Acción en progreso (was/were + verbo-ing) + when + interrupción (Past Simple) · While + Past Continuous, Past Simple.',
    commonMistakeEs:
      '❌ "I tested the app when it crashed" (pierde el matiz de acción en curso) → ✅ "I was testing the app when it crashed."',
    everydayExample: {
      en: 'I was walking to the bus stop when it suddenly started pouring rain.',
      es: 'Estaba caminando hacia la parada del bus cuando de repente empezó a llover a cántaros.',
    },
    techExample: {
      en: 'While we were migrating the database, a background job threw an unexpected error.',
      es: 'Mientras estábamos migrando la base de datos, un proceso en segundo plano lanzó un error inesperado.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Past Continuous y tiempos verbales',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/verb-tenses.html',
      },
      {
        type: 'Contraste + Ejercicios',
        label: 'Past Continuous vs. Past Simple (índice A2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a2/contents-a2/',
      },
      {
        type: 'Audio/Video',
        label: '6 Minute Grammar básico',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/basic-grammar',
      },
    ],
  },
  {
    id: 'a2-future-going-to-will',
    level: 'A2',
    moduleName: 'Planes y compromisos',
    title: 'Futuro real: going to vs. will y presente continuo para citas',
    category: 'Futuro',
    quickRuleEs:
      'Usa "going to" para intenciones o planes ya decididos. Usa "Present Continuous" para citas cerradas con hora/persona ("I\'m meeting the client at 3"). Usa "will" para decisiones espontáneas, promesas u ofrecimientos ("I\'ll check it right now").',
    chunkTipEs: 'En oficina/Slack: "I\'ll take a look" (decisión al instante) vs. "I\'m going to refactor this tomorrow" (plan).',
    formulaEs:
      'Plan previo: am/is/are + going to + verbo · Cita fija: am/is/are + verbo-ing · Decisión al momento/promesa: will (\'ll) + verbo base.',
    commonMistakeEs:
      '❌ "I\'ll meet Ana tomorrow" (cuando ya es un plan acordado) → ✅ "I\'m meeting Ana tomorrow" o "I\'m going to meet Ana tomorrow."',
    everydayExample: {
      en: 'I\'m meeting Ana at 7, and we\'re going to cook pasta. Oh, no bread left—I\'ll grab some on the way.',
      es: 'Me veo con Ana a las 7 y vamos a cocinar pasta. Uy, no queda pan; compro algo de camino.',
    },
    techExample: {
      en: 'We\'re going to deploy v2 on Thursday, and I\'ll ping you as soon as the pipeline finishes.',
      es: 'Vamos a desplegar la v2 el jueves y te aviso apenas termine el pipeline.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Futuro y citas con Present Continuous',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/talking-about-future',
      },
      {
        type: 'Contraste + Ejercicios',
        label: 'Will vs. be going to',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/will-or-be-going-to.html',
      },
      {
        type: 'Ejercicios',
        label: 'Formas de futuro (índice A2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a2/contents-a2/',
      },
    ],
  },
  {
    id: 'a2-present-perfect-intro',
    level: 'A2',
    moduleName: 'Experiencias y avances',
    title: 'Introducción al Present Perfect (just, already, yet, ever/never)',
    category: 'Tiempos verbales',
    quickRuleEs:
      'Se forma con have/has + participio pasado. Conecta el pasado con el presente sin decir una fecha exacta: just (recién), already (ya, en afirmativas), yet (todavía/ya, al final de negaciones y preguntas), ever/never (alguna vez / nunca).',
    chunkTipEs: 'Frases clave: "I\'ve just finished", "Have you tested it yet?", "I\'ve never used Docker."',
    formulaEs:
      '(+) Sujeto + have/has (+ just/already/never) + participio · (−) haven\'t/hasn\'t + participio ... yet · (?) Have/Has + sujeto (+ ever) + participio ... yet?',
    commonMistakeEs:
      '❌ "I didn\'t finish yet" / "I have already finish" → ✅ "I haven\'t finished yet" / "I\'ve already finished".',
    everydayExample: {
      en: 'Have you ever tried Thai food? I\'ve already ordered dinner, and it just arrived.',
      es: '¿Alguna vez has probado la comida tailandesa? Ya pedí la cena y acaba de llegar.',
    },
    techExample: {
      en: 'I\'ve just updated the dependencies, but I haven\'t run the integration tests yet.',
      es: 'Acabo de actualizar las dependencias, pero todavía no he ejecutado las pruebas de integración.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Present Perfect (just, already, yet, ever/never)',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/present-perfect',
      },
      {
        type: 'Contraste + Ejercicios',
        label: 'Present Perfect vs. Past Simple',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/present-perfect-or-past-simple.html',
      },
      {
        type: 'Ejercicios',
        label: 'Present Perfect (índice A2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a2/contents-a2/',
      },
    ],
  },
  {
    id: 'a2-comparatives-tradeoffs',
    level: 'A2',
    moduleName: 'Comparar opciones',
    title: 'Comparativos, superlativos y "as... as"',
    category: 'Adjetivos',
    quickRuleEs:
      'Adjetivos cortos: -er / the -est (faster, the fastest). Largos: more / the most (more reliable). Igualdad o contraste suave: "not as fast as...". Irregulares clave: good→better→best, bad→worse→worst.',
    chunkTipEs: 'Frase clave: "much faster than..." (nunca "more faster").',
    formulaEs:
      'Cortos: adj-er + than / the + adj-est · Largos: more + adj + than / the most + adj · Igualdad: (not) as + adj + as.',
    commonMistakeEs:
      '❌ "more fast than" / "the more easy" / "faster that" → ✅ "faster than" / "the easiest" (siempre "than", nunca "that").',
    everydayExample: {
      en: 'Taking the train is cheaper and much less stressful than driving downtown.',
      es: 'Tomar el tren es más barato y mucho menos estresante que conducir al centro.',
    },
    techExample: {
      en: 'SQLite is simpler to set up, though it isn\'t as scalable as PostgreSQL for high concurrency.',
      es: 'SQLite es más simple de configurar, aunque no es tan escalable como PostgreSQL para alta concurrencia.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Comparativos y superlativos (A1–A2)',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/a1-a2-grammar',
      },
      {
        type: 'Ejercicios',
        label: 'Comparativos, superlativos y as...as (índice A2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a2/contents-a2/',
      },
      {
        type: 'Ejercicios',
        label: 'Práctica de adjetivos y comparación',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/grammar-exercises.html',
      },
    ],
  },
  {
    id: 'a2-modals-obligation',
    level: 'A2',
    moduleName: 'Consejos y reglas',
    title: 'Modales prácticos: should, have to, must y don\'t have to',
    category: 'Modales',
    quickRuleEs:
      'SHOULD = recomendación o buena práctica. HAVE TO = obligación externa o requisito. MUST = necesidad fuerte o regla estricta. ¡Ojo! "Don\'t have to" significa "no es necesario", mientras que "mustn\'t" significa "está prohibido".',
    chunkTipEs: 'Nunca digas "must to" ni "should to": el verbo siguiente va limpio ("You should check").',
    formulaEs:
      'Sujeto + should/must + verbo base · Sujeto + have/has to + verbo base · No obligatorio: don\'t/doesn\'t have to · Prohibido: mustn\'t.',
    commonMistakeEs:
      '❌ "You mustn\'t come if you\'re busy" (suena a prohibición) → ✅ "You don\'t have to come if you\'re busy" (no es obligatorio).',
    everydayExample: {
      en: 'You don\'t have to bring anything to the dinner, just get there before eight.',
      es: 'No hace falta que traigas nada a la cena, solo llega antes de las ocho.',
    },
    techExample: {
      en: 'You must never commit API keys to Git, and you should always validate inputs on the server.',
      es: 'Nunca debes subir claves de API a Git, y siempre deberías validar las entradas en el servidor.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Modales should, have to y must',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/modal-verbs.html',
      },
      {
        type: 'Ejercicios',
        label: 'Obligación y consejos: must vs. have to (A2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a2/contents-a2/',
      },
      {
        type: 'Audio/Video',
        label: '6 Minute Grammar básico',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/basic-grammar',
      },
    ],
  },
  {
    id: 'a2-infinitive-vs-gerund-basic',
    level: 'A2',
    moduleName: 'Patrones verbales',
    title: 'Infinitivo vs. Gerundio básico (want to, enjoy doing, need to)',
    category: 'Patrones verbales',
    quickRuleEs:
      'Ciertos verbos de deseo, plan o necesidad piden "to + verbo" (want to, need to, decide to, plan to, hope to). Verbos de gusto o actividad en curso piden "-ing" (enjoy, finish, avoid, keep, don\'t mind). Después de cualquier preposición va siempre "-ing".',
    chunkTipEs: 'Fórmula rápida: "I enjoy coding", "I need to finish", "Thanks for helping" (nunca "for help").',
    formulaEs:
      'want / need / decide / plan + to + verbo · enjoy / avoid / finish / suggest / keep + verbo-ing · preposición (for, before, without, about) + verbo-ing.',
    commonMistakeEs:
      '❌ "I enjoy to code" / "Thanks for help me" → ✅ "I enjoy coding" / "Thanks for helping me".',
    everydayExample: {
      en: 'I really enjoy cooking on Sundays, and I want to try a new recipe this weekend.',
      es: 'Disfruto mucho cocinar los domingos y quiero probar una receta nueva este fin de semana.',
    },
    techExample: {
      en: 'We need to simplify this form and avoid sending duplicate requests to the API.',
      es: 'Necesitamos simplificar este formulario y evitar enviar solicitudes duplicadas a la API.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Gerundios (-ing) vs. infinitivos (to + verbo)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/gerunds-and-infinitives.html',
      },
      {
        type: 'Ejercicios',
        label: 'Patrones verbales to / -ing (índice A2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a2/contents-a2/',
      },
      {
        type: 'Audio/Video',
        label: '6 Minute Grammar básico',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/basic-grammar',
      },
    ],
  },
  {
    id: 'a2-essential-phrasal-verbs',
    level: 'A2',
    moduleName: 'Vocabulario vivo',
    title: 'Phrasal verbs esenciales diarios y de software',
    category: 'Phrasal Verbs',
    quickRuleEs:
      'En inglés hablado real se prefieren verbos compuestos cortos sobre verbos latinos formales: "set up" (configurar), "figure out" (descifrar), "look up" (buscar), "pick up" (recoger), "run out of" (quedarse sin).',
    chunkTipEs: 'Si dices "figure out" en vez de "discover the solution", sonarás inmediato y natural.',
    formulaEs:
      'Verbo + partícula (up, out, on, off, into) · Se conjuga solo el verbo: figured out, set up, ran out of.',
    commonMistakeEs:
      '❌ Traducir literal "find the solution" en todo contexto o olvidar la partícula ("I ran out coffee") → ✅ "figure it out" / "I ran out of coffee".',
    everydayExample: {
      en: 'We ran out of coffee, so I\'ll pick some up on my way back home.',
      es: 'Nos quedamos sin café, así que compraré un poco de regreso a casa.',
    },
    techExample: {
      en: 'It took me twenty minutes to set up the environment and figure out why the port was busy.',
      es: 'Me tomó veinte minutos configurar el entorno y descifrar por qué el puerto estaba ocupado.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Phrasal verbs esenciales (guía y práctica)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/phrasal-verbs.html',
      },
      {
        type: 'Ejercicios',
        label: 'Phrasal verbs comunes (índice A2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/a2/contents-a2/',
      },
      {
        type: 'Audio/Video',
        label: 'Expresiones reales: The English We Speak',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak',
      },
    ],
  },

  // ==================== B1 (8 TEMAS) ====================
  {
    id: 'b1-present-perfect-vs-past',
    level: 'B1',
    moduleName: 'Precisión temporal',
    title: 'Present Perfect vs. Past Simple',
    category: 'Tiempos verbales',
    quickRuleEs:
      'Usa Present Perfect (have/has + participio) cuando el resultado importa AHORA o el período sigue abierto ("I\'ve fixed it", "so far today"). Usa Past Simple si nombras un momento cerrado ("I fixed it yesterday at 4 PM").',
    chunkTipEs: 'Error común: "I have deployed it yesterday" ❌ → "I deployed it yesterday" ✅.',
    formulaEs:
      'Present Perfect (sin fecha cerrada / conexión con hoy): have/has + participio · Past Simple (momento terminado: yesterday, ago, in 2024): verbo en pasado.',
    commonMistakeEs:
      '❌ "I have fixed the bug yesterday" → ✅ "I fixed the bug yesterday" (si hay fecha cerrada en el pasado, nunca uses Present Perfect).',
    everydayExample: {
      en: 'I\'ve lived in this neighborhood for three years, and I moved here right after graduation.',
      es: 'He vivido en este barrio por tres años, y me mudé aquí justo después de graduarme.',
    },
    techExample: {
      en: 'I\'ve already opened the pull request, and I ran all the unit tests ten minutes ago.',
      es: 'Ya abrí el pull request, y corrí todas las pruebas unitarias hace diez minutos.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Present Perfect (reglas y test B1–B2)',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/free-resources/grammar/b1-b2/present-perfect',
      },
      {
        type: 'Contraste + Ejercicios',
        label: 'Present Perfect vs. Past Simple',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/present-perfect-or-past-simple.html',
      },
      {
        type: 'Audio/Video',
        label: 'Gramática intermedia',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/intermediate-grammar',
      },
    ],
  },
  {
    id: 'b1-used-to-would',
    level: 'B1',
    moduleName: 'Hábitos y cambios',
    title: 'Used to / Would para hábitos y estados del pasado',
    category: 'Tiempos verbales',
    quickRuleEs:
      'Usa "used to + verbo base" para hábitos Y estados pasados que ya no existen ("I used to live in Bogotá"). Usa "would + verbo base" solo para acciones repetidas en el pasado (nunca con estados como be, live, have). No confundas con "be used to + -ing" (estar acostumbrado).',
    chunkTipEs: 'Negación y pregunta: "Did you use to...?" y "We didn\'t use to..." (sin la "d" al final de use).',
    formulaEs:
      '(+) Sujeto + used to + verbo base · (−) didn\'t use to + verbo base · (?) Did + sujeto + use to + verbo base? · Acciones repetidas: would + verbo base.',
    commonMistakeEs:
      '❌ "I\'m used to wake up early" / "I would live in Madrid" → ✅ "I\'m used to waking up early" / "I used to live in Madrid".',
    everydayExample: {
      en: 'I used to drink four cups of coffee a day, and on weekends I would stay up until 3 AM.',
      es: 'Solía tomar cuatro tazas de café al día, y los fines de semana me quedaba despierto hasta las 3 AM.',
    },
    techExample: {
      en: 'Our team used to deploy manually every Friday, and it would always take at least two hours.',
      es: 'Nuestro equipo solía desplegar manualmente cada viernes, y siempre tomaba al menos dos horas.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Used to y hábitos pasados (B1–B2)',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar',
      },
      {
        type: 'Ejercicios',
        label: 'Used to / Would (índice B1)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b1/contents-b1/',
      },
      {
        type: 'Audio/Video',
        label: 'Gramática intermedia',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/intermediate-grammar',
      },
    ],
  },
  {
    id: 'b1-conditionals-0-1',
    level: 'B1',
    moduleName: 'Causa y efecto',
    title: 'Condicionales 0 y 1: reglas automáticas y casos reales',
    category: 'Condicionales',
    quickRuleEs:
      'Condicional 0 (If + presente, presente) expresa hechos generales o reglas técnicas automáticas ("If the token expires, the API returns 401"). Condicional 1 (If + presente, will/can + verbo) expresa resultados reales y probables en el futuro. Nunca pongas "will" justo después de "if".',
    chunkTipEs: 'Alternativa útil a "if... not": usa "unless" ("Unless we cache this, it will be slow").',
    formulaEs:
      'Tipo 0: If + Present Simple, Present Simple · Tipo 1: If + Present Simple, will/can/should + verbo base · Unless = if ... not.',
    commonMistakeEs:
      '❌ "If it will rain, we\'ll stay home" → ✅ "If it rains, we\'ll stay home" (nunca pongas "will" en la cláusula con "if").',
    everydayExample: {
      en: 'If I don\'t leave before seven, I\'ll definitely miss the last bus.',
      es: 'Si no salgo antes de las siete, seguro pierdo el último bus.',
    },
    techExample: {
      en: 'If a user enters an invalid password three times, the system locks the account; if we add rate limiting, it will block bots too.',
      es: 'Si un usuario ingresa una contraseña inválida tres veces, el sistema bloquea la cuenta; si agregamos límite de peticiones, también bloqueará bots.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Condicionales 0 y 1 (reglas y práctica)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/conditionals.html',
      },
      {
        type: 'Ejercicios',
        label: 'Condicionales reales y unless (índice B1)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b1/contents-b1/',
      },
      {
        type: 'Audio/Video',
        label: 'Conditionals (video y guía)',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/conditionals_with_georgie/',
      },
    ],
  },
  {
    id: 'b1-conditionals-1-2',
    level: 'B1',
    moduleName: 'Razonamiento hipotético',
    title: 'Segundo Condicional: escenarios hipotéticos y propuestas',
    category: 'Condicionales',
    quickRuleEs:
      'Fórmula: If + Past Simple, would/could + verbo base. Sirve para situaciones imaginarias, poco probables o propuestas arquitectónicas ("If we switched to queues, it would scale better"). Con el verbo "to be" es muy natural usar "If I were you".',
    chunkTipEs: 'Evita "If I would have..." ❌ → Siempre "If I had..., I would..." ✅.',
    formulaEs:
      'If + Past Simple, sujeto + would/could/might + verbo base · Con "to be": If I/he/she were..., I would...',
    commonMistakeEs:
      '❌ "If I would have more time, I would refactor it" → ✅ "If I had more time, I would refactor it".',
    everydayExample: {
      en: 'If I had an extra day off this week, I would drive to the mountains to unplug.',
      es: 'Si tuviera un día libre extra esta semana, manejaría a las montañas para desconectarme.',
    },
    techExample: {
      en: 'If we cached that query in Redis, the dashboard would load in under a second.',
      es: 'Si guardáramos esa consulta en caché con Redis, el panel cargaría en menos de un segundo.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Segundo condicional (hipótesis y propuestas)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/conditionals.html',
      },
      {
        type: 'Ejercicios',
        label: 'Segundo condicional (índice B1)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b1/contents-b1/',
      },
      {
        type: 'Audio/Video',
        label: 'Conditionals (video y guía)',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/conditionals_with_georgie/',
      },
    ],
  },
  {
    id: 'b1-passive-voice-practical',
    level: 'B1',
    moduleName: 'Reportes claros',
    title: 'Voz Pasiva práctica: reportes, documentación y estados',
    category: 'Voz pasiva',
    quickRuleEs:
      'Se forma con be (en el tiempo adecuado) + participio pasado. Úsala cuando el resultado o proceso importa más que quién lo hizo: "The bug was fixed", "Passwords are encrypted", "The feature will be released on Monday".',
    chunkTipEs: 'Ideal para tickets y changelogs: "is stored in", "was updated", "has been resolved".',
    formulaEs:
      'Sujeto receptor + be (is/are/was/were/has been/will be) + participio pasado (+ by agente, opcional).',
    commonMistakeEs:
      '❌ "The bug fixed yesterday" / "The data are store in SQL" → ✅ "The bug was fixed yesterday" / "The data is stored in SQL".',
    everydayExample: {
      en: 'The package was delivered this morning, and all the fragile items were packed carefully.',
      es: 'El paquete fue entregado esta mañana y todos los artículos frágiles estaban empacados con cuidado.',
    },
    techExample: {
      en: 'User sessions are stored in memory and automatically cleared when the token expires.',
      es: 'Las sesiones de usuario se almacenan en memoria y se limpian automáticamente cuando expira el token.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Voz pasiva (reglas y práctica)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/passive.html',
      },
      {
        type: 'Ejercicios',
        label: 'Voz pasiva en reportes (índice B1)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b1/contents-b1/',
      },
      {
        type: 'Audio/Video',
        label: 'Gramática intermedia',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/intermediate-grammar',
      },
    ],
  },
  {
    id: 'b1-relative-clauses-essential',
    level: 'B1',
    moduleName: 'Definir con precisión',
    title: 'Relative Clauses esenciales (who, which, that, where)',
    category: 'Oraciones complejas',
    quickRuleEs:
      'Conectan ideas sin repetir sustantivos: who (personas), which (cosas), that (personas o cosas en cláusulas esenciales), where (lugares). Si el pronombre es el objeto, los nativos suelen omitirlo: "The ticket (that) you assigned me".',
    chunkTipEs: 'No repitas el objeto al final: "The file that I sent you" ✅ (nunca "that I sent it to you" ❌).',
    formulaEs:
      'Sustantivo + who (personas) / which (cosas) / that (ambos) / where (lugar) + cláusula definitoria (sin comas).',
    commonMistakeEs:
      '❌ "The script that I wrote it yesterday" → ✅ "The script that I wrote yesterday" (no repitas el pronombre "it").',
    everydayExample: {
      en: 'That\'s the café where we usually study, and the barista who works mornings makes great espresso.',
      es: 'Esa es la cafetería donde solemos estudiar, y el barista que trabaja en las mañanas hace un gran espresso.',
    },
    techExample: {
      en: 'This is the script that parses incoming webhooks and the folder where error logs are saved.',
      es: 'Este es el script que procesa los webhooks entrantes y la carpeta donde se guardan los registros de error.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Relative Clauses (who, which, that, where)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/relative-clauses.html',
      },
      {
        type: 'Ejercicios',
        label: 'Cláusulas relativas definitorias (índice B1)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b1/contents-b1/',
      },
      {
        type: 'Audio/Video',
        label: 'Gramática intermedia',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/intermediate-grammar',
      },
    ],
  },
  {
    id: 'b1-modals-probability',
    level: 'B1',
    moduleName: 'Deducir e investigar',
    title: 'Modales de probabilidad presente (might, could, must be, can\'t be)',
    category: 'Modales',
    quickRuleEs:
      'Expresan qué tan seguro estás de algo ahora mismo: "must be" (casi seguro que sí), "might / could / may be" (es posible), "can\'t be" (casi seguro que no). No uses "mustn\'t be" para probabilidad negativa; usa siempre "can\'t be".',
    chunkTipEs: 'En debugging diario: "It might be a cache issue", "That can\'t be right", "The API must be down."',
    formulaEs:
      'Certeza positiva: must + verbo base/be · Posibilidad: might/may/could + verbo base/be · Imposibilidad: can\'t + verbo base/be.',
    commonMistakeEs:
      '❌ "It mustn\'t be a network error" (para deducción) → ✅ "It can\'t be a network error" (el opuesto de "must be" es "can\'t be").',
    everydayExample: {
      en: 'She isn\'t answering her phone—she might be in a meeting, or her battery could be dead.',
      es: 'No contesta el teléfono; puede que esté en una reunión o que se le haya acabado la batería.',
    },
    techExample: {
      en: 'The credentials are valid, so it can\'t be an auth error; it must be a CORS misconfiguration.',
      es: 'Las credenciales son válidas, así que no puede ser un error de autenticación; debe ser una mala configuración de CORS.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Modales de probabilidad (might, must, can\'t)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/modal-verbs.html',
      },
      {
        type: 'Ejercicios',
        label: 'Modales de deducción presente (índice B1)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b1/contents-b1/',
      },
      {
        type: 'Audio/Video',
        label: 'Gramática intermedia',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/intermediate-grammar',
      },
    ],
  },
  {
    id: 'b1-connectors-contrast',
    level: 'B1',
    moduleName: 'Cohesión al hablar',
    title: 'Conectores de contraste y causa (although, however, despite, whereas)',
    category: 'Conectores',
    quickRuleEs:
      'ALTHOUGH / EVEN THOUGH / WHEREAS van seguidos de sujeto + verbo ("Although it failed..."). DESPITE / IN SPITE OF van seguidos de sustantivo o -ing ("Despite the delay..."). HOWEVER conecta dos oraciones con punto o punto y coma.',
    chunkTipEs: 'Nunca digas "Despite of" ❌ ni "Although... but..." ❌ (elige uno de los dos).',
    formulaEs:
      'Although / Even though / Whereas + sujeto + verbo · Despite / In spite of + sustantivo o verbo-ing · Oración 1. However, oración 2.',
    commonMistakeEs:
      '❌ "Despite of the delay" / "Although it\'s fast, but it uses RAM" → ✅ "Despite the delay" / "Although it\'s fast, it uses RAM".',
    everydayExample: {
      en: 'Despite the heavy rain, we still went for a walk; however, we came back soaked.',
      es: 'A pesar de la lluvia fuerte, igual salimos a caminar; sin embargo, volvimos empapados.',
    },
    techExample: {
      en: 'Although the build passed locally, it failed in CI, whereas yesterday\'s commit deployed cleanly.',
      es: 'Aunque la compilación pasó en local, falló en CI, mientras que el commit de ayer se desplegó limpio.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Conectores de contraste (although, despite, however)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/linking-words-contrast.html',
      },
      {
        type: 'Ejercicios',
        label: 'Conectores de contraste y causa (índice B1)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b1/contents-b1/',
      },
      {
        type: 'Audio/Video',
        label: 'Gramática intermedia',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/intermediate-grammar',
      },
    ],
  },

  // ==================== B2 (8 TEMAS) ====================
  {
    id: 'b2-past-perfect-narrative',
    level: 'B2',
    moduleName: 'Cronología precisa',
    title: 'Past Perfect y narración en capas',
    category: 'Tiempos verbales',
    quickRuleEs:
      'Usa Past Perfect (had + participio) para aclarar qué acción ocurrió ANTES de otro punto en el pasado. Es esencial al contar anécdotas complejas o reconstruir la línea de tiempo de una caída en producción.',
    chunkTipEs: 'Marcadores naturales: "By the time...", "Before we noticed...", "It had already..."',
    formulaEs:
      'Evento anterior: Sujeto + had (\'d) + participio pasado · Evento posterior: Past Simple · By the time + Past Simple, sujeto + had + participio.',
    commonMistakeEs:
      '❌ Usar Past Perfect sin un punto de referencia pasado ("Yesterday I had gone to the bank") → ✅ Úsalo solo para marcar el evento previo a otro pasado.',
    everydayExample: {
      en: 'By the time we got to the airport gate, they had already closed boarding.',
      es: 'Para cuando llegamos a la puerta del aeropuerto, ya habían cerrado el embarque.',
    },
    techExample: {
      en: 'We realized the checkout failed because an earlier script had overwritten the environment variables.',
      es: 'Nos dimos cuenta de que el pago falló porque un script anterior había sobrescrito las variables de entorno.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Past Perfect y secuencia de tiempos',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/verb-tenses.html',
      },
      {
        type: 'Ejercicios',
        label: 'Past Perfect y narrativa (índice B2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b2/contents-b2/',
      },
      {
        type: 'Audio/Video',
        label: 'Curso Upper-Intermediate',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/course/upper-intermediate',
      },
    ],
  },
  {
    id: 'b2-third-mixed-conditionals',
    level: 'B2',
    moduleName: 'Análisis retrospectivo',
    title: 'Tercer Condicional y post-mortems sin culpa',
    category: 'Condicionales',
    quickRuleEs:
      'Tercer condicional (If + Past Perfect, would have + participio) analiza qué habría pasado si algo del pasado hubiera sido distinto. Muy usado en retrospectivas y post-mortems para aprender sin señalar personas.',
    chunkTipEs: 'En inglés hablado "would have" se contrae a "would\'ve" (/ˈwʊdəv/).',
    formulaEs:
      'If + sujeto + had + participio, sujeto + would/could/might + have + participio.',
    commonMistakeEs:
      '❌ "If we would have tested it, it wouldn\'t have failed" → ✅ "If we had tested it, it wouldn\'t have failed".',
    everydayExample: {
      en: 'If I had left ten minutes earlier, I wouldn\'t have missed the connecting train.',
      es: 'Si hubiera salido diez minutos antes, no habría perdido el tren de conexión.',
    },
    techExample: {
      en: 'If we had added an integration test for that webhook, we would have caught the regression before release.',
      es: 'Si hubiéramos agregado una prueba de integración para ese webhook, habríamos detectado la regresión antes del lanzamiento.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Tercer condicional (reglas y práctica)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/conditionals.html',
      },
      {
        type: 'Ejercicios',
        label: 'Condicionales en pasado (índice B2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b2/contents-b2/',
      },
      {
        type: 'Audio/Video',
        label: 'Conditionals (video y guía)',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/conditionals_with_georgie/',
      },
    ],
  },
  {
    id: 'b2-modals-deduction-debugging',
    level: 'B2',
    moduleName: 'Diagnóstico en pasado',
    title: 'Modales perfectos: should have, could have, must have',
    category: 'Modales avanzados',
    quickRuleEs:
      'Modal + have + participio evalúa hechos pasados: "must have" (seguro ocurrió), "might/could have" (pudo haber pasado), "can\'t have" (imposible que pasara), "should have" (habría sido mejor hacerlo / crítica constructiva).',
    chunkTipEs: 'Evita culpar en equipo: usa "We should\'ve checked..." en vez de "You made a mistake".',
    formulaEs:
      'Sujeto + must / might / could / can\'t / should + have + participio pasado (3ª columna).',
    commonMistakeEs:
      '❌ "We should had checked" / "It must has been a bug" → ✅ "We should have checked" / "It must have been a bug" (siempre "have", nunca "had" ni "has").',
    everydayExample: {
      en: 'You must have left your keys in the car—we should have double-checked before locking the door.',
      es: 'Seguro dejaste las llaves en el carro; debimos haber revisado dos veces antes de cerrar la puerta.',
    },
    techExample: {
      en: 'The memory leak must have started after Tuesday\'s update; we could have spotted it sooner with alerts.',
      es: 'La fuga de memoria debe haber empezado tras la actualización del martes; pudimos haberla detectado antes con alertas.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Modales perfectos (should/could/must have)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/modal-verbs.html',
      },
      {
        type: 'Ejercicios',
        label: 'Deducción en pasado (índice B2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b2/contents-b2/',
      },
      {
        type: 'Audio/Video',
        label: 'Curso Upper-Intermediate',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/course/upper-intermediate',
      },
    ],
  },
  {
    id: 'b2-reported-speech-meetings',
    level: 'B2',
    moduleName: 'Resumir acuerdos',
    title: 'Reported Speech: resumir reuniones y feedback',
    category: 'Estilo indirecto',
    quickRuleEs:
      'Para reportar lo que alguien dijo en una reunión, suele retrocederse un tiempo verbal (is→was, will→would, can→could) y usar verbos precisos: mentioned that, asked whether, suggested + -ing, agreed to, warned us that.',
    chunkTipEs: 'Ojo con say vs. tell: "She told ME that..." (con persona) vs. "She said that..." (sin persona directa).',
    formulaEs:
      'Afirmación: said (that) / told + persona + (that) + tiempo atrás · Pregunta: asked + if/whether/Wh- + sujeto + verbo (sin invertir).',
    commonMistakeEs:
      '❌ "She said me that..." / "He asked me where was the file" → ✅ "She told me that..." / "He asked me where the file was".',
    everydayExample: {
      en: 'Carlos mentioned that he was running late and asked whether we could grab a table first.',
      es: 'Carlos mencionó que venía retrasado y preguntó si podíamos pedir una mesa primero.',
    },
    techExample: {
      en: 'The client told us they needed SSO before launch and asked if we could share a revised timeline.',
      es: 'El cliente nos dijo que necesitaba SSO antes del lanzamiento y preguntó si podíamos compartir un cronograma ajustado.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Reported Speech y verbos de reporte (B1–B2)',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/b1-b2-grammar',
      },
      {
        type: 'Ejercicios',
        label: 'Estilo indirecto (índice B2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b2/contents-b2/',
      },
      {
        type: 'Audio/Video',
        label: 'Resumir reuniones: English at Work',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/english-at-work',
      },
    ],
  },
  {
    id: 'b2-passive-voice-docs',
    level: 'B2',
    moduleName: 'Redacción avanzada',
    title: 'Voz Pasiva avanzada y causativos (have something done)',
    category: 'Voz pasiva y causativos',
    quickRuleEs:
      'Combina pasiva con modales o tiempos perfectos ("needs to be audited", "is being migrated"). Usa el causativo "have/get + objeto + participio" cuando delegas una acción a otra persona o servicio ("I had my laptop repaired", "We got the contract reviewed").',
    chunkTipEs: 'Matiz clave: "I fixed it" (yo mismo) vs. "I had it reviewed by Security" (lo mandé revisar).',
    formulaEs:
      'Pasiva continua/modal: is being + participio / needs to be + participio · Causativo: Sujeto + have/get + objeto + participio.',
    commonMistakeEs:
      '❌ "I repaired my laptop" (cuando en realidad lo llevaste al técnico) → ✅ "I had my laptop repaired".',
    everydayExample: {
      en: 'I need to get my bike tuned up before the weekend, and my glasses are still being repaired.',
      es: 'Necesito mandar ajustar mi bicicleta antes del fin de semana, y mis gafas todavía están siendo reparadas.',
    },
    techExample: {
      en: 'Before going live, we had the payment flow audited externally and ensured all secrets were rotated.',
      es: 'Antes de salir a producción, mandamos auditar externamente el flujo de pagos y aseguramos que todos los secretos fueran rotados.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Voz pasiva avanzada (modales y tiempos complejos)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/passive.html',
      },
      {
        type: 'Ejercicios',
        label: 'Pasiva avanzada y causativos have/get done (B2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b2/contents-b2/',
      },
      {
        type: 'Audio/Video',
        label: 'Curso Upper-Intermediate',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/course/upper-intermediate',
      },
    ],
  },
  {
    id: 'b2-phrasal-verbs-separable',
    level: 'B2',
    moduleName: 'Fluidez léxica',
    title: 'Phrasal verbs separables e inseparables en trabajo y calle',
    category: 'Phrasal Verbs',
    quickRuleEs:
      'En phrasal verbs separables (roll out, track down, turn off, bring up), si el objeto es un pronombre (it, them) DEBE ir en medio: "bring it up" ✅ (nunca "bring up it" ❌). En inseparables (look into, run into, come up with) el objeto siempre va al final.',
    chunkTipEs: 'Top en equipos de software: "track it down", "roll it back", "look into it", "come up with a workaround".',
    formulaEs:
      'Separable con sustantivo: turn off the server / turn the server off · Con pronombre: turn IT off (obligatorio en medio) · Inseparable: look into it.',
    commonMistakeEs:
      '❌ "I\'ll roll back it" / "Turn off it" → ✅ "I\'ll roll it back" / "Turn it off".',
    everydayExample: {
      en: 'That song brings back great memories—turn it up a bit so I can hear the chorus!',
      es: 'Esa canción trae grandes recuerdos; ¡súbele un poco para poder escuchar el coro!',
    },
    techExample: {
      en: 'Thanks for bringing that up; I\'ll look into the flaky test and roll back the change if needed.',
      es: 'Gracias por sacar ese tema; voy a investigar la prueba inestable y revertir el cambio si hace falta.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Phrasal verbs separables e inseparables',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/phrasal-verbs.html',
      },
      {
        type: 'Ejercicios',
        label: 'Phrasal verbs en contexto (índice B2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b2/contents-b2/',
      },
      {
        type: 'Audio/Video',
        label: 'Expresiones reales: The English We Speak',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak',
      },
    ],
  },
  {
    id: 'b2-relative-clauses',
    level: 'B2',
    moduleName: 'Elegancia sintáctica',
    title: 'Cláusulas relativas avanzadas: non-defining, whose y reducción',
    category: 'Oraciones complejas',
    quickRuleEs:
      'Las cláusulas explicativas van entre comas y NUNCA usan "that" (solo which/who: "The API, which handles auth, ..."). Usa "whose" para posesión ("a service whose latency spiked"). Puedes reducir "which is/are" para mayor concisión ("the metrics shown below").',
    chunkTipEs: 'Comentario sobre toda la frase anterior: ", which means..." ("It timed out, which broke the sync").',
    formulaEs:
      'Explicativa (con comas): Sustantivo, who/which/whose ..., verbo · Reducida: Sustantivo + participio (-ing activo / -ed pasivo).',
    commonMistakeEs:
      '❌ "The new server, that we deployed on Friday, is fast" → ✅ "The new server, which we deployed on Friday, is fast" (jamás "that" tras coma).',
    everydayExample: {
      en: 'My neighbor, whose dog loves chasing tennis balls, offered to water our plants while we\'re away.',
      es: 'Mi vecino, cuyo perro ama perseguir pelotas de tenis, se ofreció a regar nuestras plantas mientras estamos fuera.',
    },
    techExample: {
      en: 'We replaced the legacy queue, which had been dropping jobs under load, with a worker built in Go.',
      es: 'Reemplazamos la cola heredada, que venía perdiendo trabajos bajo carga, por un worker construido en Go.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Relative Clauses (non-defining y whose)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/relative-clauses.html',
      },
      {
        type: 'Ejercicios',
        label: 'Cláusulas relativas y reducción (índice B2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b2/contents-b2/',
      },
      {
        type: 'Audio/Video',
        label: 'Curso Upper-Intermediate',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/course/upper-intermediate',
      },
    ],
  },
  {
    id: 'b2-code-review-diplomacy',
    level: 'B2',
    moduleName: 'Comunicación profesional',
    title: 'Lenguaje diplomático en Code Reviews, desacuerdos y negociación',
    category: 'Pragmática profesional',
    quickRuleEs:
      'En inglés profesional las órdenes directas suenan bruscas. Suaviza sugerencias y desacuerdos con preguntas abiertas y condicionales: "Would it make sense to...?", "What if we...?", "I see your point, though I\'m slightly concerned about...".',
    chunkTipEs: 'Cambia "Change this name" por "Nit: could we rename this for clarity?"',
    formulaEs:
      'Sugerencia: Would it make sense to + verbo? / What if we + pasado? · Desacuerdo suave: I see your point, though I wonder if...',
    commonMistakeEs:
      '❌ "You must change this function because it\'s bad" → ✅ "Could we refactor this function to make it easier to test?"',
    everydayExample: {
      en: 'I totally see where you\'re coming from, though I wonder if we could split the bill evenly.',
      es: 'Entiendo totalmente tu punto, aunque me pregunto si podríamos dividir la cuenta por partes iguales.',
    },
    techExample: {
      en: 'Great catch on the edge case! Would it make sense to extract this validation into a small helper?',
      es: '¡Buen hallazgo con ese caso borde! ¿Tendría sentido extraer esta validación a una pequeña función auxiliar?',
    },
    externalLinks: [
      {
        type: 'Audio/Video',
        label: 'Desacuerdos y feedback: English at Work',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/english-at-work',
      },
      {
        type: 'Teoría',
        label: 'Vocabulario y pragmática profesional',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/vocabulary',
      },
      {
        type: 'Ejercicios',
        label: 'Estructuras de cortesía y matiz (índice B2)',
        source: 'Test-English',
        url: 'https://test-english.com/grammar-points/b2/contents-b2/',
      },
    ],
  },

  // ==================== C1 (8 TEMAS) ====================
  {
    id: 'c1-inversion-emphasis',
    level: 'C1',
    moduleName: 'Estilo ejecutivo',
    title: 'Inversión negativa y énfasis: Not only..., Rarely..., Under no circumstances',
    category: 'Sintaxis avanzada',
    quickRuleEs:
      'Cuando abres una oración con un adverbio negativo o restrictivo (Not only, Rarely, Never, Only after, Little), inviertes auxiliar + sujeto como en una pregunta: "Not only did it fix the bug, but it also cut latency in half."',
    chunkTipEs: 'Úsalo con moderación en demos, propuestas y entrevistas para destacar logros clave.',
    formulaEs:
      'Adverbio negativo/restrictivo + auxiliar (did/have/had/should/can) + sujeto + verbo principal.',
    commonMistakeEs:
      '❌ "Not only it fixed the bug, but also..." → ✅ "Not only did it fix the bug, but it also..." (sin auxiliar invertido la frase suena incompleta).',
    everydayExample: {
      en: 'Rarely have I seen a crowd go that quiet during a live acoustic set.',
      es: 'Rara vez he visto a un público quedarse tan en silencio durante un concierto acústico en vivo.',
    },
    techExample: {
      en: 'Not only did the index cut query times by 80%, but it also stabilized CPU spikes during peak hours.',
      es: 'El índice no solo redujo los tiempos de consulta en un 80 %, sino que también estabilizó los picos de CPU en hora punta.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Inversión negativa y énfasis (índice C1)',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/c1-grammar',
      },
      {
        type: 'Ejercicios',
        label: 'Práctica de estructuras avanzadas',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/grammar-exercises.html',
      },
      {
        type: 'Audio/Video',
        label: 'Curso Towards Advanced',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/course/towards-advanced',
      },
    ],
  },
  {
    id: 'c1-cleft-sentences-focus',
    level: 'C1',
    moduleName: 'Énfasis y claridad',
    title: 'Oraciones hendidas (Cleft sentences): What matters is..., It was X that...',
    category: 'Sintaxis avanzada',
    quickRuleEs:
      'Permiten poner foco exacto sobre una idea sin elevar el tono: "What concerns me is...", "All we need is...", "It was the retry loop that triggered the outage." Excelentes para persuadir con calma.',
    chunkTipEs: 'Arranque natural en reuniones: "What really stood out to me was..."',
    formulaEs:
      'What + sujeto + verbo + is/was + foco · It is/was + elemento destacado + that/who + resto de la oración.',
    commonMistakeEs:
      '❌ "What we need are to cache the response" → ✅ "What we need is to cache the response" ("What + cláusula" concuerda normalmente en singular).',
    everydayExample: {
      en: 'What I appreciate most about remote work is not losing two hours in traffic every day.',
      es: 'Lo que más valoro del trabajo remoto es no perder dos horas en el tráfico cada día.',
    },
    techExample: {
      en: 'It wasn\'t the database itself that slowed down; what caused the bottleneck was the unindexed join.',
      es: 'No fue la base de datos en sí lo que se volvió lento; lo que causó el cuello de botella fue el join sin índice.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Oraciones hendidas y foco (índice C1)',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/c1-grammar',
      },
      {
        type: 'Ejercicios',
        label: 'Práctica de sintaxis avanzada',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/grammar-exercises.html',
      },
      {
        type: 'Audio/Video',
        label: 'Curso Towards Advanced',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/course/towards-advanced',
      },
    ],
  },
  {
    id: 'c1-hedging-tradeoffs',
    level: 'C1',
    moduleName: 'Pensamiento crítico',
    title: 'Hedging, matices y trade-offs técnicos con precisión',
    category: 'Pragmática C1',
    quickRuleEs:
      'Los hablantes C1 evitan afirmaciones absolutas cuando hay incertidumbre. Usan "tends to", "arguably", "at the expense of", "provided that", "for the most part" para expresar trade-offs con rigor profesional.',
    chunkTipEs: 'Estructura oro en entrevistas senior: "It buys us X, albeit at the cost of Y."',
    formulaEs:
      'Suavizadores: tends to / appears to / arguably / for the most part · Trade-off: X, albeit at the expense of Y / provided that + condición.',
    commonMistakeEs:
      '❌ "Microservices are always better than monoliths" → ✅ "Microservices tend to scale teams well, albeit at the expense of operational simplicity."',
    everydayExample: {
      en: 'Living downtown is undeniably convenient, albeit at the expense of peace and quiet.',
      es: 'Vivir en el centro es indudablemente práctico, aunque a costa de la tranquilidad y el silencio.',
    },
    techExample: {
      en: 'Microservices tend to improve team autonomy, though arguably at the expense of operational simplicity.',
      es: 'Los microservicios suelen mejorar la autonomía de los equipos, aunque posiblemente a costa de la simplicidad operativa.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Matices verbales y precisión C1',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/free-resources/grammar/c1/advanced-present-simple-continuous',
      },
      {
        type: 'Ejercicios',
        label: 'Conectores de contraste y trade-offs',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/linking-words-contrast.html',
      },
      {
        type: 'Audio/Video',
        label: 'Curso Towards Advanced',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/course/towards-advanced',
      },
    ],
  },
  {
    id: 'c1-participle-clauses',
    level: 'C1',
    moduleName: 'Concisión escrita',
    title: 'Cláusulas de participio para redactar y hablar con concisión',
    category: 'Sintaxis avanzada',
    quickRuleEs:
      'Usa participio presente (-ing) o pasado (-ed / 3ª columna) al inicio de la oración para condensar causa, tiempo o condición: "Having reviewed the logs, we..." o "Built with TypeScript, the SDK...". Asegúrate de que el sujeto de ambas partes sea el mismo.',
    chunkTipEs: 'Perfecto para RFCs, documentación y entrevistas: "Given the tight deadline, we prioritized..."',
    formulaEs:
      'Activa: Verbo-ing / Having + participio, sujeto + verbo · Pasiva: Participio (-ed / 3ª col.), sujeto + verbo (mismo sujeto en ambas partes).',
    commonMistakeEs:
      '❌ "Having fixed the bug, the server started working" (el servidor no arregló el bug) → ✅ "Having fixed the bug, we restarted the server."',
    everydayExample: {
      en: 'Exhausted from the long flight, I skipped dinner and went straight to bed.',
      es: 'Agotado por el vuelo largo, me salté la cena y me fui directo a dormir.',
    },
    techExample: {
      en: 'Built around an event-driven queue, the service handles traffic spikes without dropping requests.',
      es: 'Construido en torno a una cola orientada a eventos, el servicio soporta picos de tráfico sin perder peticiones.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Participle Clauses (reglas y práctica)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/participle-clauses.html',
      },
      {
        type: 'Audio/Video',
        label: 'Curso Towards Advanced',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/course/towards-advanced',
      },
    ],
  },
  {
    id: 'c1-mixed-conditionals-nuance',
    level: 'C1',
    moduleName: 'Hipótesis avanzadas',
    title: 'Condicionales mixtos e inversión condicional (Had we..., Were it not for...)',
    category: 'Condicionales avanzados',
    quickRuleEs:
      'Los condicionales mixtos enlazan una decisión pasada con un efecto presente ("If we had documented it then, we wouldn\'t be guessing now"). En registro elegante o técnico puedes omitir "if" e invertir: "Had we caught it earlier...", "Should the job fail...", "Were we to migrate...".',
    chunkTipEs: 'Fórmula de alto impacto: "Were it not for automated backups, we would have lost that data."',
    formulaEs:
      'Mixto (pasado → hoy): If + Past Perfect, would + verbo base/be -ing · Inversión sin "if": Had + sujeto + participio / Should + sujeto + verbo / Were + sujeto + to + verbo.',
    commonMistakeEs:
      '❌ "Had we didn\'t skip tests..." → ✅ "Had we not skipped tests..." (en inversión negativa el "not" nunca se contrae con Had/Were/Should).',
    everydayExample: {
      en: 'Had I known the road was closed, I would be sitting on the beach right now instead of stuck in traffic.',
      es: 'De haber sabido que la carretera estaba cerrada, estaría sentado en la playa ahora mismo en vez de atascado en el tráfico.',
    },
    techExample: {
      en: 'Had we enforced schema validation from day one, we wouldn\'t be cleaning up malformed records today.',
      es: 'Si hubiéramos exigido validación de esquemas desde el día uno, hoy no estaríamos limpiando registros mal formados.',
    },
    externalLinks: [
      {
        type: 'Teoría + Ejercicios',
        label: 'Condicionales mixtos (guía y práctica)',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/conditionals.html',
      },
      {
        type: 'Teoría',
        label: 'Inversión condicional (Had we / Were it not for) C1',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/c1-grammar',
      },
      {
        type: 'Audio/Video',
        label: 'Conditionals (video y guía)',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/conditionals_with_georgie/',
      },
    ],
  },
  {
    id: 'c1-subjunctive-formal-proposals',
    level: 'C1',
    moduleName: 'Propuestas y estándares',
    title: 'Subjuntivo inglés y lenguaje de propuestas (suggest that X be...)',
    category: 'Sintaxis formal',
    quickRuleEs:
      'Tras verbos y adjetivos de recomendación o exigencia (recommend, insist, propose, it is essential/vital that), el inglés usa el verbo en forma base sin "-s" ni pasado: "I recommend that he check the logs", "It\'s vital that every endpoint be tested."',
    chunkTipEs: 'También sirve para sonar claro en políticas y arquitectura: "We propose that the rollout be phased."',
    formulaEs:
      'recommend / suggest / insist / require / it is vital + that + sujeto + (not) + verbo base (be, check, remain).',
    commonMistakeEs:
      '❌ "I suggest you to check the logs" → ✅ "I suggest checking the logs" o "I suggest that you check the logs" (nunca "suggest + persona + to").',
    everydayExample: {
      en: 'The doctor insisted that he take a full week off and avoid heavy lifting.',
      es: 'El médico insistió en que él se tomara una semana completa libre y evitara levantar peso.',
    },
    techExample: {
      en: 'Security requires that all audit logs be immutable and that access tokens expire within an hour.',
      es: 'Seguridad exige que todos los registros de auditoría sean inmutables y que los tokens de acceso expiren en una hora.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Subjuntivo y registro formal',
        source: 'Cambridge Grammar',
        url: 'https://dictionary.cambridge.org/grammar/british-grammar/',
      },
      {
        type: 'Ejercicios',
        label: 'Práctica de estructuras formales',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/grammar-exercises.html',
      },
      {
        type: 'Audio/Video',
        label: 'Propuestas laborales: English at Work',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/english-at-work',
      },
    ],
  },
  {
    id: 'c1-discourse-markers-spoken',
    level: 'C1',
    moduleName: 'Fluidez conversacional',
    title: 'Marcadores de discurso y pivotes naturales (mind you, that being said, all things considered)',
    category: 'Cohesión avanzada',
    quickRuleEs:
      'Los marcadores de discurso te permiten matizar, pivotar o cerrar una idea con naturalidad sin sonar robótico: "That being said" (dicho esto), "All things considered" (considerando todo), "Mind you" (eso sí / ten en cuenta), "By the same token" (del mismo modo).',
    chunkTipEs: 'En entrevistas o debates evita repetir "but" todo el tiempo; alterna con "That said, ..." o "Having said that, ...".',
    formulaEs:
      'Concesión + giro: [Idea positiva]; that being said, [matiz] · Balance final: All things considered, [conclusión] · Aclaración hablada: ..., mind you.',
    commonMistakeEs:
      '❌ Repetir "but" y "so" al inicio de cada frase en entrevistas → ✅ Alterna con "That being said,", "As a result," y "All things considered,".',
    everydayExample: {
      en: 'The trip was exhausting; that being said, I\'d go back in a heartbeat—mind you, I\'d pack lighter next time.',
      es: 'El viaje fue agotador; dicho esto, volvería sin pensarlo; eso sí, empacaría más ligero la próxima vez.',
    },
    techExample: {
      en: 'The refactor took longer than expected; all things considered, though, it already saved us hours of debugging.',
      es: 'La refactorización tomó más de lo esperado; sin embargo, considerando todo, ya nos ahorró horas de depuración.',
    },
    externalLinks: [
      {
        type: 'Teoría',
        label: 'Marcadores de discurso (índice C1)',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/grammar/c1-grammar',
      },
      {
        type: 'Ejercicios',
        label: 'Conectores de contraste y giro',
        source: 'Perfect English Grammar',
        url: 'https://www.perfect-english-grammar.com/linking-words-contrast.html',
      },
      {
        type: 'Audio/Video',
        label: 'Pivotes conversacionales: English at Work',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/english-at-work',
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
    formulaEs:
      'Bloques fijos (chunks): give someone a heads-up · go down a rabbit hole · cut corners · get back on track · a ballpark figure/estimate.',
    commonMistakeEs:
      '❌ Traducir modismos palabra por palabra del español ("make time" ≠ "hacer tiempo") → ✅ Usa el bloque completo real en inglés ("buy time", "kill time").',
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
        type: 'Audio/Video',
        label: 'Modismos reales: The English We Speak',
        source: 'BBC Learning English',
        url: 'https://www.bbc.co.uk/learningenglish/english/features/the-english-we-speak',
      },
      {
        type: 'Teoría',
        label: 'Consulta de modismos y colocaciones',
        source: 'Cambridge Dictionary',
        url: 'https://dictionary.cambridge.org/dictionary/english/',
      },
      {
        type: 'Ejercicios',
        label: 'Vocabulario y expresiones prácticas',
        source: 'British Council',
        url: 'https://learnenglish.britishcouncil.org/vocabulary',
      },
    ],
  },
];

export const INITIAL_SRS_CARDS_A1: SRSCard[] = [
  {
    id: 'seed-a1-1',
    front: 'Could you repeat that?',
    back: '¿Podrías repetir eso?',
    example: 'Sorry, the audio cut out. Could you repeat that, please?',
    level: 'A1',
    contextTag: 'Mixto',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
  },
  {
    id: 'seed-a1-2',
    front: "I'm working on...",
    back: 'Estoy trabajando en...',
    example: "Today I'm working on the login screen for our app.",
    level: 'A1',
    contextTag: 'Tech y Software',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
  },
  {
    id: 'seed-a1-3',
    front: 'There is a problem with...',
    back: 'Hay un problema con...',
    example: 'There is a problem with my internet connection right now.',
    level: 'A1',
    contextTag: 'Mixto',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
  },
  {
    id: 'seed-a1-4',
    front: 'How does this work?',
    back: '¿Cómo funciona esto?',
    example: "I'm new to this tool—how does this work?",
    level: 'A1',
    contextTag: 'Tech y Software',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
  },
  {
    id: 'seed-a1-5',
    front: "I'm free after...",
    back: 'Estoy libre después de...',
    example: "I'm free after 5 p.m. if you want to grab coffee.",
    level: 'A1',
    contextTag: 'Cotidiano Real',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
  },
  {
    id: 'seed-a1-6',
    front: "It doesn't work",
    back: 'No funciona',
    example: "I clicked the save button, but it doesn't work on my phone.",
    level: 'A1',
    contextTag: 'Cotidiano Real',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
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
    example: "We finally figured out why the checkout button wasn't responding.",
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
    example: "Let's grab coffee this weekend and catch up—it's been ages!",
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
    front: "it's not worth the hassle",
    back: 'no vale la pena la molestia / el enredo',
    example: "Migrating everything right now isn't worth the hassle.",
    level: 'B2',
    contextTag: 'Cotidiano Real',
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: Date.now() - 1000,
    source: 'curated',
  },
];

export function getInitialSRSCards(level: CEFRLevel, placementCompleted: boolean): SRSCard[] {
  const source = !placementCompleted || level === 'A1' ? INITIAL_SRS_CARDS_A1 : INITIAL_SRS_CARDS;
  const now = Date.now() - 1000;
  return source.map((card) => ({ ...card, nextReviewAt: now }));
}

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
