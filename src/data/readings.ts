import type { ReadingPassage } from '../types';

export const CURATED_READINGS: ReadingPassage[] = [
  // =========================================================================
  // A1 — 3 LECTURAS CURADAS
  // =========================================================================
  {
    id: 'read-a1-1',
    level: 'A1',
    context: 'tech',
    formatLabelEs: 'Mensaje de Slack',
    titleEs: 'Primer día en el equipo de desarrollo',
    authorOrSourceEs: 'Ana · #general',
    bodyEn:
      'Hi team! Good morning. My name is Ana and I am the new junior developer on the frontend team. I live in Medellin, and I work from home from Monday to Friday. Today I am setting up my laptop and reading the project guide. Please send me a message if you need anything. I am very happy to be here!',
    translationEs:
      '¡Hola equipo! Buenos días. Me llamo Ana y soy la nueva desarrolladora junior del equipo de frontend. Vivo en Medellín y trabajo desde casa de lunes a viernes. Hoy estoy configurando mi portátil y leyendo la guía del proyecto. Por favor envíenme un mensaje si necesitan algo. ¡Estoy muy feliz de estar aquí!',
    questions: [
      {
        id: 'read-a1-1-q1',
        questionEs: '¿Cuál es el rol de Ana en la empresa?',
        options: [
          'Es desarrolladora junior en el equipo de frontend.',
          'Es líder del equipo de soporte técnico.',
          'Es diseñadora gráfica en la oficina central.',
          'Es gerente de producto de tiempo parcial.',
        ],
        correctOption: 'Es desarrolladora junior en el equipo de frontend.',
        explanationEs:
          'Ella se presenta explícitamente como "the new junior developer on the frontend team".',
      },
      {
        id: 'read-a1-1-q2',
        questionEs: '¿Qué está haciendo Ana durante su primer día?',
        options: [
          'Está configurando su portátil y leyendo la guía del proyecto.',
          'Está corrigiendo un error urgente en producción.',
          'Está viajando a la oficina para conocer al equipo.',
          'Está presentando una demo a los clientes.',
        ],
        correctOption: 'Está configurando su portátil y leyendo la guía del proyecto.',
        explanationEs:
          'Usa Present Continuous para hoy: "Today I am setting up my laptop and reading the project guide."',
      },
      {
        id: 'read-a1-1-q3',
        questionEs: '¿Qué podemos inferir sobre su modalidad de trabajo?',
        options: [
          'Trabaja de forma remota toda la semana laboral.',
          'Solo trabaja los fines de semana.',
          'Va a la oficina tres veces por semana.',
          'Trabaja únicamente por las noches.',
        ],
        correctOption: 'Trabaja de forma remota toda la semana laboral.',
        explanationEs:
          '"I work from home from Monday to Friday" indica trabajo remoto de lunes a viernes.',
      },
    ],
    keyExpressions: [
      {
        en: 'work from home',
        es: 'trabajar desde casa',
        noteEs: 'Se dice "from home", sin artículo "the".',
      },
      {
        en: 'setting up',
        es: 'configurando / preparando',
        noteEs: 'Phrasal verb muy usado para instalar y dejar listo un equipo o entorno.',
      },
      {
        en: 'from Monday to Friday',
        es: 'de lunes a viernes',
        noteEs: 'Estructura fija "from [día] to [día]" para rangos.',
      },
      {
        en: 'send me a message',
        es: 'envíame un mensaje',
        noteEs: 'Forma directa y natural en chat laboral o cotidiano.',
      },
      {
        en: 'project guide',
        es: 'guía del proyecto',
        noteEs: 'Sustantivo compuesto: "project" califica a "guide".',
      },
    ],
  },
  {
    id: 'read-a1-2',
    level: 'A1',
    context: 'everyday',
    formatLabelEs: 'Nota cotidiana',
    titleEs: 'Nota rápida de un compañero de piso',
    authorOrSourceEs: 'David · Nota en la nevera',
    bodyEn:
      'Hey! I am at the supermarket right now. There is no milk in the fridge, and we also need eggs and bread for breakfast. The wifi router is working fine again, so you do not need to call the provider. I can cook dinner tonight around seven. Text me if you want coffee from the shop near the corner.',
    translationEs:
      '¡Hola! Estoy en el supermercado ahora mismo. No hay leche en la nevera, y también necesitamos huevos y pan para el desayuno. El router del wifi está funcionando bien otra vez, así que no necesitas llamar al proveedor. Puedo cocinar la cena esta noche alrededor de las siete. Escríbeme si quieres café de la tienda cerca de la esquina.',
    questions: [
      {
        id: 'read-a1-2-q1',
        questionEs: '¿Por qué David está en el supermercado?',
        options: [
          'Porque no hay leche y necesitan huevos y pan.',
          'Porque quiere comprar un router nuevo.',
          'Porque trabaja allí por las tardes.',
          'Porque va a reunirse con un amigo.',
        ],
        correctOption: 'Porque no hay leche y necesitan huevos y pan.',
        explanationEs:
          '"There is no milk in the fridge, and we also need eggs and bread for breakfast."',
      },
      {
        id: 'read-a1-2-q2',
        questionEs: '¿Qué pasó con el servicio de internet?',
        options: [
          'Ya funciona bien de nuevo y no hace falta llamar al proveedor.',
          'Sigue caído y hay que reportarlo hoy.',
          'Lo cortaron por falta de pago.',
          'Solo funciona en la cocina.',
        ],
        correctOption: 'Ya funciona bien de nuevo y no hace falta llamar al proveedor.',
        explanationEs:
          '"The wifi router is working fine again, so you do not need to call the provider."',
      },
      {
        id: 'read-a1-2-q3',
        questionEs: '¿Qué debe hacer el lector si quiere café?',
        options: [
          'Enviar un mensaje de texto a David.',
          'Bajar a la tienda antes de las seis.',
          'Esperar hasta mañana en la mañana.',
          'Llamar a la cafetería de la esquina.',
        ],
        correctOption: 'Enviar un mensaje de texto a David.',
        explanationEs:
          '"Text me if you want coffee" significa "escríbeme un mensaje si quieres café".',
      },
    ],
    keyExpressions: [
      {
        en: 'right now',
        es: 'ahora mismo',
        noteEs: 'Mucho más natural que decir solo "now" en conversación.',
      },
      {
        en: 'There is no',
        es: 'No hay (singular/incontable)',
        noteEs: 'En inglés no se omite "there"; "milk" es incontable, así que usa "is".',
      },
      {
        en: 'working fine',
        es: 'funcionando bien',
        noteEs: '"Fine" indica que algo marcha correctamente sin fallos.',
      },
      {
        en: 'around seven',
        es: 'alrededor de las siete',
        noteEs: 'Muy útil para dar horas aproximadas.',
      },
      {
        en: 'Text me',
        es: 'Escríbeme (un mensaje)',
        noteEs: '"Text" se usa habitualmente como verbo en inglés diario.',
      },
    ],
  },
  {
    id: 'read-a1-3',
    level: 'A1',
    context: 'tech',
    formatLabelEs: 'Reporte de bug',
    titleEs: 'Botón de inicio de sesión sin respuesta',
    authorOrSourceEs: 'QA · Ticket #104',
    bodyEn:
      'Summary: The login button does not work on mobile phones.\nSteps: Open the app on Android, type your email and password, and tap Sign In. Nothing happens on the screen.\nExpected result: The user enters the home page.\nNote: On desktop browsers, the button works normally. This bug affects all new users on Android today.',
    translationEs:
      'Resumen: El botón de inicio de sesión no funciona en teléfonos móviles.\nPasos: Abre la app en Android, escribe tu correo y contraseña, y toca "Sign In". No pasa nada en la pantalla.\nResultado esperado: El usuario entra a la página de inicio.\nNota: En navegadores de escritorio, el botón funciona normalmente. Este bug afecta hoy a todos los usuarios nuevos en Android.',
    questions: [
      {
        id: 'read-a1-3-q1',
        questionEs: '¿Dónde ocurre el error reportado?',
        options: [
          'En teléfonos móviles Android.',
          'En todos los navegadores de escritorio.',
          'Solo cuando el usuario olvida su contraseña.',
          'En la pantalla de configuración de perfil.',
        ],
        correctOption: 'En teléfonos móviles Android.',
        explanationEs:
          'El reporte indica que falla en Android y que en navegadores de escritorio funciona normalmente.',
      },
      {
        id: 'read-a1-3-q2',
        questionEs: '¿Qué pasa exactamente al tocar "Sign In"?',
        options: [
          'No ocurre nada en la pantalla.',
          'La aplicación se cierra por completo.',
          'Aparece un mensaje de contraseña incorrecta.',
          'La pantalla se queda en negro por diez segundos.',
        ],
        correctOption: 'No ocurre nada en la pantalla.',
        explanationEs: '"Nothing happens on the screen" describe el comportamiento actual.',
      },
      {
        id: 'read-a1-3-q3',
        questionEs: '¿Cuál debería ser el resultado correcto?',
        options: [
          'Que el usuario ingrese a la página de inicio.',
          'Que el usuario reciba un correo de confirmación.',
          'Que se abra el navegador de escritorio.',
          'Que se borre la contraseña escrita.',
        ],
        correctOption: 'Que el usuario ingrese a la página de inicio.',
        explanationEs: '"Expected result: The user enters the home page."',
      },
    ],
    keyExpressions: [
      {
        en: 'does not work',
        es: 'no funciona',
        noteEs: 'Para objetos y software se usa "work", no "function" en inglés natural.',
      },
      {
        en: 'Nothing happens',
        es: 'No pasa nada',
        noteEs: 'En inglés no se usa doble negación ("Nothing does not happen" es incorrecto).',
      },
      {
        en: 'Expected result',
        es: 'Resultado esperado',
        noteEs: 'Sección estándar en casi cualquier reporte de errores (bug report).',
      },
      {
        en: 'desktop browsers',
        es: 'navegadores de escritorio',
        noteEs: 'Contraste habitual frente a "mobile phones" o "mobile browsers".',
      },
    ],
  },

  // =========================================================================
  // A2 — 3 LECTURAS CURADAS
  // =========================================================================
  {
    id: 'read-a2-1',
    level: 'A2',
    context: 'tech',
    formatLabelEs: 'Correo laboral',
    titleEs: 'Cambio de horario de la reunión diaria',
    authorOrSourceEs: 'Camila · Product Manager',
    bodyEn:
      'Hi everyone,\nYesterday our design review took longer than expected, so we did not have time to check the sprint board. Tomorrow I am going to meet a client at 9:00 AM, so let us move our daily stand-up to 10:30 AM instead. Please update your tickets before the call. If you cannot attend at that time, just leave a quick status update in Slack. Thanks!',
    translationEs:
      'Hola a todos:\nAyer nuestra revisión de diseño tomó más tiempo de lo esperado, así que no tuvimos tiempo de revisar el tablero del sprint. Mañana me voy a reunir con un cliente a las 9:00 AM, así que movamos nuestro daily stand-up a las 10:30 AM en su lugar. Por favor actualicen sus tickets antes de la llamada. Si no pueden asistir a esa hora, solo dejen un reporte rápido de estado en Slack. ¡Gracias!',
    questions: [
      {
        id: 'read-a2-1-q1',
        questionEs: '¿Por qué no revisaron el tablero del sprint ayer?',
        options: [
          'Porque la revisión de diseño duró más de lo previsto.',
          'Porque el tablero del sprint estaba caído.',
          'Porque Camila estuvo reunida con un cliente.',
          'Porque nadie actualizó sus tickets a tiempo.',
        ],
        correctOption: 'Porque la revisión de diseño duró más de lo previsto.',
        explanationEs:
          '"Yesterday our design review took longer than expected, so we did not have time to check the sprint board."',
      },
      {
        id: 'read-a2-1-q2',
        questionEs: '¿A qué hora quedó programado el daily stand-up de mañana?',
        options: ['A las 10:30 AM.', 'A las 9:00 AM.', 'A las 11:00 AM.', 'Se canceló hasta el viernes.'],
        correctOption: 'A las 10:30 AM.',
        explanationEs: 'Camila propone moverlo: "let us move our daily stand-up to 10:30 AM instead."',
      },
      {
        id: 'read-a2-1-q3',
        questionEs: '¿Qué debe hacer alguien que no pueda asistir a las 10:30 AM?',
        options: [
          'Dejar una breve actualización de estado en Slack.',
          'Llamar directamente al cliente de Camila.',
          'Esperar a la siguiente semana para reportar avances.',
          'Enviar un correo largo explicando su ausencia.',
        ],
        correctOption: 'Dejar una breve actualización de estado en Slack.',
        explanationEs: '"If you cannot attend at that time, just leave a quick status update in Slack."',
      },
    ],
    keyExpressions: [
      {
        en: 'took longer than expected',
        es: 'tomó más tiempo de lo esperado',
        noteEs: 'Expresión muy natural para explicar retrasos en reuniones o tareas.',
      },
      {
        en: 'instead',
        es: 'en su lugar / en cambio',
        noteEs: 'Al final de la oración indica la nueva alternativa elegida.',
      },
      {
        en: 'attend',
        es: 'asistir (a una reunión o evento)',
        noteEs: 'Falso amigo frecuente: no significa "atender" a alguien, sino asistir.',
      },
      {
        en: 'status update',
        es: 'actualización de estado / avance',
        noteEs: 'Estándar en equipos remotos para contar en qué estás trabajando.',
      },
    ],
  },
  {
    id: 'read-a2-2',
    level: 'A2',
    context: 'everyday',
    formatLabelEs: 'Correo cotidiano',
    titleEs: 'Confirmación de cambio en reserva de hotel',
    authorOrSourceEs: 'Reception · Central Stay Hotel',
    bodyEn:
      'Dear guest,\nThank you for your message. We have updated your reservation for next weekend. You will now check in on Friday evening instead of Saturday morning. Your room is on the fourth floor and includes free breakfast and fast wifi. Because you are arriving after 8:00 PM, please remember to bring your ID to the front desk. Let us know if you need airport pickup.',
    translationEs:
      'Estimado huésped:\nGracias por su mensaje. Hemos actualizado su reserva para el próximo fin de semana. Ahora hará el check-in el viernes por la noche en lugar del sábado por la mañana. Su habitación está en el cuarto piso e incluye desayuno gratis y wifi rápido. Como llegará después de las 8:00 PM, por favor recuerde llevar su documento de identidad a recepción. Avísenos si necesita traslado desde el aeropuerto.',
    questions: [
      {
        id: 'read-a2-2-q1',
        questionEs: '¿Qué cambió exactamente en la reserva?',
        options: [
          'El huésped llegará el viernes por la noche en vez del sábado por la mañana.',
          'La reserva se movió para el mes siguiente.',
          'Se cambió una habitación individual por una suite.',
          'Se canceló el desayuno incluido.',
        ],
        correctOption: 'El huésped llegará el viernes por la noche en vez del sábado por la mañana.',
        explanationEs: '"You will now check in on Friday evening instead of Saturday morning."',
      },
      {
        id: 'read-a2-2-q2',
        questionEs: '¿Qué se pide llevar a recepción al llegar?',
        options: [
          'Un documento de identidad.',
          'El comprobante impreso del vuelo.',
          'Dinero en efectivo para el desayuno.',
          'Una llave de acceso digital.',
        ],
        correctOption: 'Un documento de identidad.',
        explanationEs: '"please remember to bring your ID to the front desk."',
      },
      {
        id: 'read-a2-2-q3',
        questionEs: '¿Qué servicio adicional ofrece el hotel si el huésped lo pide?',
        options: [
          'Traslado desde el aeropuerto.',
          'Estacionamiento gratuito por una semana.',
          'Cena en la habitación sin costo.',
          'Salida tardía el lunes.',
        ],
        correctOption: 'Traslado desde el aeropuerto.',
        explanationEs: '"Let us know if you need airport pickup."',
      },
    ],
    keyExpressions: [
      {
        en: 'check in',
        es: 'registrarse al llegar (hotel/vuelo)',
        noteEs: 'Phrasal verb separado como verbo; "check-in" con guion es sustantivo.',
      },
      {
        en: 'instead of',
        es: 'en lugar de',
        noteEs: 'Conecta directamente la opción nueva con la anterior.',
      },
      {
        en: 'front desk',
        es: 'recepción (de un hotel u oficina)',
        noteEs: 'Más común en hoteles de Norteamérica que "reception desk".',
      },
      {
        en: 'Let us know',
        es: 'Avísanos / Haznos saber',
        noteEs: 'Cierre amable imprescindible tanto en inglés cotidiano como laboral.',
      },
      {
        en: 'airport pickup',
        es: 'recogida / traslado desde el aeropuerto',
        noteEs: 'Vocabulario clave al viajar.',
      },
    ],
  },
  {
    id: 'read-a2-3',
    level: 'A2',
    context: 'tech',
    formatLabelEs: 'Comentario de PR',
    titleEs: 'Revisión rápida de código en un Pull Request',
    authorOrSourceEs: 'Lucas · Frontend Lead',
    bodyEn:
      'Nice work on this pull request! The new search bar looks much cleaner than the old version, and the layout works well on small screens. I noticed two small things before we merge: first, the clear button is missing a label for screen readers. Second, there is an unused variable on line 42. Once you fix those two details, I will approve it right away.',
    translationEs:
      '¡Buen trabajo en este pull request! La nueva barra de búsqueda se ve mucho más limpia que la versión anterior, y el diseño funciona bien en pantallas pequeñas. Noté dos pequeñas cosas antes de fusionar: primero, al botón de limpiar le falta una etiqueta para lectores de pantalla. Segundo, hay una variable sin usar en la línea 42. En cuanto corrijas esos dos detalles, lo aprobaré de inmediato.',
    questions: [
      {
        id: 'read-a2-3-q1',
        questionEs: '¿Cuál es la opinión general de Lucas sobre el Pull Request?',
        options: [
          'Es positiva, pero pide dos pequeños ajustes antes de aprobar.',
          'Quiere reescribir toda la barra de búsqueda desde cero.',
          'Dice que el diseño falla en pantallas pequeñas.',
          'Ya lo aprobó y lo fusionó a producción.',
        ],
        correctOption: 'Es positiva, pero pide dos pequeños ajustes antes de aprobar.',
        explanationEs:
          'Destaca que se ve más limpia y funciona bien en móvil, pero pide corregir dos detalles antes de aprobar.',
      },
      {
        id: 'read-a2-3-q2',
        questionEs: '¿Qué problema de accesibilidad encontró Lucas?',
        options: [
          'Al botón de limpiar le falta una etiqueta para lectores de pantalla.',
          'El contraste del texto es demasiado bajo.',
          'No se puede navegar con el teclado.',
          'Las imágenes no tienen texto alternativo.',
        ],
        correctOption: 'Al botón de limpiar le falta una etiqueta para lectores de pantalla.',
        explanationEs: '"the clear button is missing a label for screen readers."',
      },
      {
        id: 'read-a2-3-q3',
        questionEs: '¿Qué hará Lucas apenas el autor haga los cambios?',
        options: [
          'Aprobar el Pull Request de inmediato.',
          'Pedir una revisión adicional de diseño.',
          'Esperar hasta el próximo sprint.',
          'Cerrar el Pull Request sin fusionarlo.',
        ],
        correctOption: 'Aprobar el Pull Request de inmediato.',
        explanationEs: '"Once you fix those two details, I will approve it right away."',
      },
    ],
    keyExpressions: [
      {
        en: 'before we merge',
        es: 'antes de fusionar (la rama)',
        noteEs: 'En inglés se usa presente simple tras "before", no subjuntivo.',
      },
      {
        en: 'is missing',
        es: 'le falta / está faltando',
        noteEs: 'Forma muy idiomática para señalar elementos ausentes en UI o datos.',
      },
      {
        en: 'unused variable',
        es: 'variable sin usar',
        noteEs: 'Término clásico en revisiones de código y linters.',
      },
      {
        en: 'right away',
        es: 'de inmediato / enseguida',
        noteEs: 'Equivalente natural de "immediately" en comunicación diaria.',
      },
    ],
  },

  // =========================================================================
  // B1 — 3 LECTURAS CURADAS
  // =========================================================================
  {
    id: 'read-b1-1',
    level: 'B1',
    context: 'tech',
    formatLabelEs: 'Mensaje de Slack',
    titleEs: 'Aviso previo antes de un despliegue con migración',
    authorOrSourceEs: 'Mateo · #engineering-releases',
    bodyEn:
      'Quick heads-up for everyone: we are planning to deploy the billing update at 3:00 PM today. I have already tested the database migration in staging, and everything went smoothly. However, checkout might slow down for about two minutes while the new index builds. If you spot any unusual errors in the logs after 3:00 PM, please ping me in this thread so we can roll back quickly if needed.',
    translationEs:
      'Un aviso rápido para todos: estamos planeando desplegar la actualización de facturación hoy a las 3:00 PM. Ya probé la migración de base de datos en staging y todo salió sin problemas. Sin embargo, el checkout podría ir más lento durante unos dos minutos mientras se construye el nuevo índice. Si detectan errores inusuales en los logs después de las 3:00 PM, por favor etiquétenme en este hilo para poder revertir rápidamente si hace falta.',
    questions: [
      {
        id: 'read-b1-1-q1',
        questionEs: '¿Qué impacto temporal podría notarse durante el despliegue?',
        options: [
          'El proceso de checkout podría volverse más lento por unos dos minutos.',
          'Toda la plataforma estará fuera de línea por una hora.',
          'Se perderán las facturas del día anterior.',
          'Los usuarios tendrán que cambiar su contraseña.',
        ],
        correctOption: 'El proceso de checkout podría volverse más lento por unos dos minutos.',
        explanationEs: '"checkout might slow down for about two minutes while the new index builds."',
      },
      {
        id: 'read-b1-1-q2',
        questionEs: '¿Qué validación ya realizó Mateo antes de enviar este aviso?',
        options: [
          'Probó la migración de base de datos en el entorno de staging.',
          'Hizo el despliegue directamente en producción sin pruebas.',
          'Pidió a los clientes que pausaran sus pagos.',
          'Desactivó temporalmente los logs del sistema.',
        ],
        correctOption: 'Probó la migración de base de datos en el entorno de staging.',
        explanationEs: '"I have already tested the database migration in staging, and everything went smoothly."',
      },
      {
        id: 'read-b1-1-q3',
        questionEs: '¿Por qué pide Mateo que le avisen en el mismo hilo si aparecen errores?',
        options: [
          'Para poder revertir el cambio rápidamente si es necesario.',
          'Para culpar al equipo de QA en la retrospectiva.',
          'Porque planea apagar Slack después de las 3:00 PM.',
          'Para posponer las pruebas en staging hasta mañana.',
        ],
        correctOption: 'Para poder revertir el cambio rápidamente si es necesario.',
        explanationEs: '"so we can roll back quickly if needed" explica la intención preventiva.',
      },
    ],
    keyExpressions: [
      {
        en: 'heads-up',
        es: 'aviso previo / alerta amigable',
        noteEs: 'Usadísimo en Slack y correos para anticipar algo importante.',
      },
      {
        en: 'went smoothly',
        es: 'salió sin problemas / sobre ruedas',
        noteEs: 'Colocación muy natural para procesos, demos o despliegues.',
      },
      {
        en: 'slow down',
        es: 'ralentizarse / ir más lento',
        noteEs: 'Phrasal verb aplicable a tráfico, sistemas y rendimiento.',
      },
      {
        en: 'spot',
        es: 'detectar / notar (algo específico)',
        noteEs: 'Más ágil y natural que "detect" en conversaciones de equipo.',
      },
      {
        en: 'roll back',
        es: 'revertir a la versión anterior',
        noteEs: 'Verbo clave en despliegues y bases de datos.',
      },
    ],
  },
  {
    id: 'read-b1-2',
    level: 'B1',
    context: 'everyday',
    formatLabelEs: 'Correo cotidiano',
    titleEs: 'Reorganizando una reunión familiar de fin de semana',
    authorOrSourceEs: 'Laura · Correo personal',
    bodyEn:
      'Hi Daniel,\nI hope your week is going well! I am writing because the weather forecast for Sunday looks awful, and it is probably going to rain all afternoon. Since we planned a barbecue in the park, it might make more sense to move lunch to my apartment instead. Actually, I have already asked my mom, and she offered to bring dessert. Could you let me know by Friday evening if that still works for you?',
    translationEs:
      'Hola Daniel:\n¡Espero que tu semana vaya bien! Te escribo porque el pronóstico del clima para el domingo se ve terrible y probablemente lloverá toda la tarde. Como habíamos planeado un asado en el parque, tal vez tenga más sentido pasar el almuerzo a mi apartamento. De hecho, ya le pregunté a mi mamá y se ofreció a llevar el postre. ¿Podrías avisarme antes del viernes por la noche si eso todavía te sirve?',
    questions: [
      {
        id: 'read-b1-2-q1',
        questionEs: '¿Por qué Laura propone cambiar el lugar del almuerzo?',
        options: [
          'Porque el pronóstico indica lluvia para el domingo por la tarde.',
          'Porque el parque estará cerrado por mantenimiento.',
          'Porque su mamá no puede caminar hasta el parque.',
          'Porque olvidaron comprar carbón para el asado.',
        ],
        correctOption: 'Porque el pronóstico indica lluvia para el domingo por la tarde.',
        explanationEs: '"the weather forecast for Sunday looks awful, and it is probably going to rain all afternoon."',
      },
      {
        id: 'read-b1-2-q2',
        questionEs: '¿Qué significa la palabra "Actually" en este mensaje?',
        options: [
          'De hecho / En realidad.',
          'Actualmente / En este momento.',
          'Activamente / Con energía.',
          'Exactamente / Sin duda.',
        ],
        correctOption: 'De hecho / En realidad.',
        explanationEs:
          '"Actually" es un falso amigo clásico: significa "de hecho" o "en realidad", no "actualmente" ("currently").',
      },
      {
        id: 'read-b1-2-q3',
        questionEs: '¿Cuándo espera Laura la confirmación de Daniel?',
        options: [
          'A más tardar el viernes por la noche.',
          'El domingo justo antes del almuerzo.',
          'Hoy mismo antes de las cinco.',
          'La próxima semana.',
        ],
        correctOption: 'A más tardar el viernes por la noche.',
        explanationEs: '"by Friday evening" significa "como plazo máximo el viernes por la noche".',
      },
    ],
    keyExpressions: [
      {
        en: 'weather forecast',
        es: 'pronóstico del clima',
        noteEs: 'Colocación estándar para hablar del tiempo.',
      },
      {
        en: 'make more sense',
        es: 'tener más sentido',
        noteEs: 'En inglés el sentido se "hace" (make sense), no se "tiene".',
      },
      {
        en: 'Actually',
        es: 'De hecho / En realidad',
        noteEs: 'Trampa clásica del español: nunca traduce "actualmente".',
      },
      {
        en: 'by Friday evening',
        es: 'para / antes del viernes por la noche',
        noteEs: '"By + fecha/hora" fija una fecha límite clara.',
      },
      {
        en: 'works for you',
        es: 'te sirve / te viene bien',
        noteEs: 'Forma universal para confirmar horarios y planes.',
      },
    ],
  },
  {
    id: 'read-b1-3',
    level: 'B1',
    context: 'tech',
    formatLabelEs: 'Reporte de bug',
    titleEs: 'Archivos CSV con caracteres dañados al exportar',
    authorOrSourceEs: 'Soporte Técnico · Issue #418',
    bodyEn:
      'Several customers from Latin America reported that exported CSV files display strange symbols whenever a product name contains accents or the letter ñ. I managed to reproduce the issue locally in Excel on Windows, although Google Sheets opens the same file without any problem. It looks like the export endpoint is not including a UTF-8 BOM header. Fixing this should solve the problem for all Windows users without breaking existing integrations.',
    translationEs:
      'Varios clientes de Latinoamérica reportaron que los archivos CSV exportados muestran símbolos extraños cada vez que un nombre de producto contiene tildes o la letra ñ. Logré reproducir el problema localmente en Excel en Windows, aunque Google Sheets abre el mismo archivo sin problema. Parece que el endpoint de exportación no está incluyendo una cabecera UTF-8 BOM. Corregir esto debería resolver el problema para todos los usuarios de Windows sin romper integraciones existentes.',
    questions: [
      {
        id: 'read-b1-3-q1',
        questionEs: '¿En qué herramienta se manifiesta el problema al abrir el archivo CSV?',
        options: [
          'En Excel en Windows.',
          'Únicamente en Google Sheets.',
          'En todos los navegadores móviles.',
          'Solo en computadoras con Linux.',
        ],
        correctOption: 'En Excel en Windows.',
        explanationEs:
          '"I managed to reproduce the issue locally in Excel on Windows, although Google Sheets opens the same file without any problem."',
      },
      {
        id: 'read-b1-3-q2',
        questionEs: '¿Cuál es la causa más probable identificada en el reporte?',
        options: [
          'El endpoint no está incluyendo la cabecera UTF-8 BOM.',
          'Los clientes están escribiendo mal los nombres de producto.',
          'La base de datos borra automáticamente las tildes.',
          'El archivo supera el tamaño máximo permitido.',
        ],
        correctOption: 'El endpoint no está incluyendo la cabecera UTF-8 BOM.',
        explanationEs: '"It looks like the export endpoint is not including a UTF-8 BOM header."',
      },
      {
        id: 'read-b1-3-q3',
        questionEs: '¿Qué ventaja menciona el autor sobre la solución propuesta?',
        options: [
          'Resolvería el fallo en Windows sin afectar integraciones actuales.',
          'Elimina la necesidad de usar archivos CSV.',
          'Haría que las descargas sean diez veces más rápidas.',
          'No requiere ningún cambio en el código del backend.',
        ],
        correctOption: 'Resolvería el fallo en Windows sin afectar integraciones actuales.',
        explanationEs: '"should solve the problem for all Windows users without breaking existing integrations."',
      },
    ],
    keyExpressions: [
      {
        en: 'managed to',
        es: 'logré / conseguí (algo con cierto esfuerzo)',
        noteEs: 'Muy útil en reportes técnicos cuando lograste reproducir un bug difícil.',
      },
      {
        en: 'reproduce the issue',
        es: 'reproducir el fallo',
        noteEs: 'Expresión indispensable en QA y debugging.',
      },
      {
        en: 'It looks like',
        es: 'Parece que',
        noteEs: 'Ideal para expresar una hipótesis técnica sin sonar rígido.',
      },
      {
        en: 'without breaking',
        es: 'sin romper / sin dañar',
        noteEs: 'Tras preposición ("without"), el verbo siempre va en -ing.',
      },
    ],
  },

  // =========================================================================
  // B2 — 3 LECTURAS CURADAS
  // =========================================================================
  {
    id: 'read-b2-1',
    level: 'B2',
    context: 'tech',
    formatLabelEs: 'Comentario de PR',
    titleEs: 'Evaluando el rendimiento de una consulta en el backend',
    authorOrSourceEs: 'Sofia · Staff Engineer',
    bodyEn:
      'Thanks for putting this together so quickly! Overall, the refactor makes the controller much easier to follow. My only concern is that fetching user permissions inside the loop will trigger an N+1 query pattern once accounts scale past a few hundred members. Rather than querying the database per user, could we batch those IDs into a single lookup? That would cut latency dramatically while keeping the code just as readable. Happy to pair for 15 minutes if you want to bounce ideas around.',
    translationEs:
      '¡Gracias por armar esto tan rápido! En general, el refactor hace que el controlador sea mucho más fácil de seguir. Mi única preocupación es que consultar los permisos de usuario dentro del bucle disparará un patrón de consultas N+1 en cuanto las cuentas superen unos cientos de miembros. En lugar de consultar la base de datos por usuario, ¿podríamos agrupar esos IDs en una sola consulta? Eso reduciría drásticamente la latencia manteniendo el código igual de legible. Con gusto hacemos pair programming 15 minutos si quieres intercambiar ideas.',
    questions: [
      {
        id: 'read-b2-1-q1',
        questionEs: '¿Qué riesgo técnico señala Sofía en el código propuesto?',
        options: [
          'Un problema de consultas N+1 cuando crezca el número de miembros.',
          'Una vulnerabilidad que expone contraseñas de usuarios.',
          'Un error de sintaxis que impide compilar el controlador.',
          'Falta de pruebas unitarias para el inicio de sesión.',
        ],
        correctOption: 'Un problema de consultas N+1 cuando crezca el número de miembros.',
        explanationEs:
          '"fetching user permissions inside the loop will trigger an N+1 query pattern once accounts scale past a few hundred members."',
      },
      {
        id: 'read-b2-1-q2',
        questionEs: '¿Qué solución propone Sofía?',
        options: [
          'Agrupar los IDs en una sola consulta por lotes.',
          'Eliminar el sistema de permisos temporalmente.',
          'Guardar todos los permisos en el navegador del cliente.',
          'Revertir todo el refactor del controlador.',
        ],
        correctOption: 'Agrupar los IDs en una sola consulta por lotes.',
        explanationEs: '"Rather than querying the database per user, could we batch those IDs into a single lookup?"',
      },
      {
        id: 'read-b2-1-q3',
        questionEs: '¿Cómo describirías el tono de Sofía en esta revisión?',
        options: [
          'Constructivo, colaborativo y enfocado en escalabilidad.',
          'Severo y poco dispuesto a ayudar.',
          'Indiferente respecto al rendimiento del sistema.',
          'Autoritario, exigiendo el cambio sin explicación.',
        ],
        correctOption: 'Constructivo, colaborativo y enfocado en escalabilidad.',
        explanationEs:
          'Reconoce lo bueno del refactor, formula la mejora como pregunta y ofrece 15 minutos para colaborar.',
      },
    ],
    keyExpressions: [
      {
        en: 'putting this together',
        es: 'armar / preparar esto',
        noteEs: 'Muy natural para agradecer un PR, documento o propuesta.',
      },
      {
        en: 'My only concern is',
        es: 'Mi única preocupación es',
        noteEs: 'Fórmula diplomática de oro para dar feedback técnico sin sonar brusco.',
      },
      {
        en: 'Rather than',
        es: 'En lugar de / Más bien que',
        noteEs: 'Conector elegante para contrastar dos enfoques (seguido de -ing).',
      },
      {
        en: 'cut latency',
        es: 'reducir la latencia',
        noteEs: '"Cut" es mucho más idiomático que "diminish" en contextos tech y de negocio.',
      },
      {
        en: 'bounce ideas around',
        es: 'intercambiar / pelotear ideas',
        noteEs: 'Expresión muy frecuente en equipos de producto e ingeniería.',
      },
    ],
  },
  {
    id: 'read-b2-2',
    level: 'B2',
    context: 'everyday',
    formatLabelEs: 'Correo laboral',
    titleEs: 'Negociando un plazo realista para una entrega',
    authorOrSourceEs: 'Martín · Cliente / Consultoría',
    bodyEn:
      'Hi Elena,\nI appreciate you sharing the updated scope earlier today. Looking closely at the additional analytics views, I realized we would need at least four extra days to build and test them properly. If we rush to hit Friday’s deadline, we run the risk of shipping half-baked charts with inconsistent numbers. Would it be sensible to launch the core dashboard on Friday as planned and follow up with the new analytics module next Wednesday? That way your team gets immediate value without compromising quality.',
    translationEs:
      'Hola Elena:\nTe agradezco haber compartido el alcance actualizado más temprano hoy. Revisando de cerca las vistas adicionales de analítica, me di cuenta de que necesitaríamos al menos cuatro días extra para construirlas y probarlas bien. Si nos apresuramos para cumplir la fecha del viernes, corremos el riesgo de lanzar gráficas a medias con números inconsistentes. ¿Sería sensato lanzar el panel principal el viernes según lo previsto y entregar el nuevo módulo de analítica el próximo miércoles? Así tu equipo obtiene valor inmediato sin comprometer la calidad.',
    questions: [
      {
        id: 'read-b2-2-q1',
        questionEs: '¿Qué ocurriría según Martín si intentan entregar todo este viernes?',
        options: [
          'Correrían el riesgo de publicar gráficas incompletas con datos inconsistentes.',
          'El presupuesto del proyecto se duplicaría automáticamente.',
          'Tendrían que cancelar el lanzamiento del panel principal.',
          'No podrían volver a trabajar con el equipo de Elena.',
        ],
        correctOption: 'Correrían el riesgo de publicar gráficas incompletas con datos inconsistentes.',
        explanationEs: '"we run the risk of shipping half-baked charts with inconsistent numbers."',
      },
      {
        id: 'read-b2-2-q2',
        questionEs: '¿Cuál es la propuesta alternativa de Martín?',
        options: [
          'Lanzar el panel principal el viernes y el módulo de analítica el miércoles siguiente.',
          'Posponer todo el proyecto dos semanas completas.',
          'Eliminar las vistas de analítica de forma permanente.',
          'Trabajar el fin de semana sin realizar pruebas.',
        ],
        correctOption: 'Lanzar el panel principal el viernes y el módulo de analítica el miércoles siguiente.',
        explanationEs:
          '"launch the core dashboard on Friday as planned and follow up with the new analytics module next Wednesday"',
      },
      {
        id: 'read-b2-2-q3',
        questionEs: '¿Qué significa "sensible" en la pregunta de Martín?',
        options: [
          'Sensato / Razonable.',
          'Emocionalmente sensible.',
          'Urgente / Obligatorio.',
          'Complicado / Riesgoso.',
        ],
        correctOption: 'Sensato / Razonable.',
        explanationEs:
          'Otro falso amigo clave: "sensible" significa sensato; "sensible" en el sentido emocional es "sensitive".',
      },
    ],
    keyExpressions: [
      {
        en: 'realized',
        es: 'me di cuenta',
        noteEs: 'Falso amigo frecuente: no significa "realizar" (hacer), sino darse cuenta.',
      },
      {
        en: 'run the risk of',
        es: 'correr el riesgo de',
        noteEs: 'Siempre va seguida de verbo en -ing ("run the risk of shipping").',
      },
      {
        en: 'half-baked',
        es: 'a medias / poco pulido',
        noteEs: 'Adjetivo muy expresivo para ideas o entregas apresuradas.',
      },
      {
        en: 'sensible',
        es: 'sensato / prudente',
        noteEs: 'No confundir con "sensitive" (emocionalmente sensible).',
      },
      {
        en: 'follow up with',
        es: 'dar seguimiento con / entregar luego',
        noteEs: 'Phrasal verb esencial en gestión de proyectos y clientes.',
      },
    ],
  },
  {
    id: 'read-b2-3',
    level: 'B2',
    context: 'tech',
    formatLabelEs: 'Resumen de incidente',
    titleEs: 'Post-mortem breve tras una caída de caché',
    authorOrSourceEs: 'SRE Team · Incidente #209',
    bodyEn:
      'Between 14:10 and 14:28 UTC, roughly 12% of API requests timed out after a configuration change inadvertently lowered the Redis connection pool limit. Although automated alerts fired within two minutes, it took the on-call engineer several minutes to pinpoint the root cause because recent deployment logs were spread across two dashboards. We mitigated the incident by reverting the config flag, and service fully recovered at 14:28 UTC. As a preventive step, we will consolidate alert links and add a pre-deploy validation check.',
    translationEs:
      'Entre las 14:10 y las 14:28 UTC, aproximadamente el 12% de las peticiones de la API expiraron tras un cambio de configuración que redujo por error el límite del pool de conexiones de Redis. Aunque las alertas automáticas se dispararon en dos minutos, al ingeniero de guardia le tomó varios minutos ubicar la causa raíz porque los logs de despliegues recientes estaban repartidos en dos paneles. Mitigamos el incidente revirtiendo el parámetro de configuración y el servicio se recuperó por completo a las 14:28 UTC. Como medida preventiva, unificaremos los enlaces de alerta y añadiremos una validación previa al despliegue.',
    questions: [
      {
        id: 'read-b2-3-q1',
        questionEs: '¿Qué detonó los timeouts en la API?',
        options: [
          'Un cambio de configuración redujo sin querer el límite de conexiones a Redis.',
          'Un ataque externo saturó el servidor principal.',
          'Redis se quedó sin espacio en disco.',
          'Las alertas automáticas fallaron por completo.',
        ],
        correctOption: 'Un cambio de configuración redujo sin querer el límite de conexiones a Redis.',
        explanationEs:
          '"a configuration change inadvertently lowered the Redis connection pool limit."',
      },
      {
        id: 'read-b2-3-q2',
        questionEs: '¿Por qué tardó varios minutos identificar la causa raíz?',
        options: [
          'Porque los logs de despliegue estaban divididos en dos paneles distintos.',
          'Porque no había ningún ingeniero de guardia disponible.',
          'Porque el equipo no tenía acceso a Redis.',
          'Porque el servicio tardó una hora en emitir alertas.',
        ],
        correctOption: 'Porque los logs de despliegue estaban divididos en dos paneles distintos.',
        explanationEs:
          '"because recent deployment logs were spread across two dashboards."',
      },
      {
        id: 'read-b2-3-q3',
        questionEs: '¿Qué acciones preventivas se acordaron tras el incidente?',
        options: [
          'Unificar los enlaces de alertas y agregar una validación previa al despliegue.',
          'Dejar de usar Redis en todos los endpoints.',
          'Prohibir despliegues entre semana.',
          'Duplicar el tamaño del equipo de soporte.',
        ],
        correctOption: 'Unificar los enlaces de alertas y agregar una validación previa al despliegue.',
        explanationEs:
          '"consolidate alert links and add a pre-deploy validation check."',
      },
    ],
    keyExpressions: [
      {
        en: 'timed out',
        es: 'expiraron por tiempo de espera',
        noteEs: 'Verbo phrasal técnico ("time out") distinto del sustantivo "timeout".',
      },
      {
        en: 'inadvertently',
        es: 'involuntariamente / por descuido',
        noteEs: 'Tono profesional y libre de culpas (blameless) típico en post-mortems.',
      },
      {
        en: 'pinpoint',
        es: 'ubicar con precisión / identificar exactamente',
        noteEs: 'Colocación muy frecuente junto a "root cause".',
      },
      {
        en: 'root cause',
        es: 'causa raíz',
        noteEs: 'Término central en análisis de incidentes.',
      },
      {
        en: 'spread across',
        es: 'repartidos entre / dispersos en',
        noteEs: 'Útil para hablar de información, equipos o servidores distribuidos.',
      },
    ],
  },

  // =========================================================================
  // C1 — 3 LECTURAS CURADAS
  // =========================================================================
  {
    id: 'read-c1-1',
    level: 'C1',
    context: 'tech',
    formatLabelEs: 'Documento de arquitectura (RFC)',
    titleEs: 'Compromisos entre arquitectura monolítica modular y microservicios',
    authorOrSourceEs: 'Architecture Guild · RFC-019',
    bodyEn:
      'While splitting our billing engine into an independent microservice might appear appealing on paper, doing so prematurely would introduce operational overhead that our current team size can ill afford. Distributed transactions, schema versioning, and cross-service observability all carry a steep tax on delivery speed. Instead, we advocate enforcing strict module boundaries within the existing monolith first. Should transaction volume eventually outgrow a single database instance, those clean seams will allow us to extract the service with minimal friction rather than under crisis conditions.',
    translationEs:
      'Aunque dividir nuestro motor de facturación en un microservicio independiente pueda resultar atractivo sobre el papel, hacerlo de forma prematura introduciría una carga operativa que el tamaño actual de nuestro equipo difícilmente puede permitirse. Las transacciones distribuidas, el versionado de esquemas y la observabilidad entre servicios imponen un alto costo sobre la velocidad de entrega. En cambio, proponemos reforzar primero límites estrictos entre módulos dentro del monolito actual. Si el volumen de transacciones llegara eventualmente a superar una sola instancia de base de datos, esas uniones limpias nos permitirán extraer el servicio con mínima fricción y no en medio de una crisis.',
    questions: [
      {
        id: 'read-c1-1-q1',
        questionEs: '¿Cuál es la tesis principal de este RFC?',
        options: [
          'Conviene modularizar bien el monolito antes de extraer un microservicio.',
          'Los microservicios nunca funcionan para sistemas de facturación.',
          'Hay que dividir toda la plataforma en microservicios este trimestre.',
          'La observabilidad es innecesaria cuando se usa un monolito.',
        ],
        correctOption: 'Conviene modularizar bien el monolito antes de extraer un microservicio.',
        explanationEs:
          'El texto argumenta evitar una separación prematura y empezar imponiendo límites claros entre módulos.',
      },
      {
        id: 'read-c1-1-q2',
        questionEs: '¿Qué implica la estructura invertida "Should transaction volume eventually outgrow..."?',
        options: [
          'Es una condición formal equivalente a "If transaction volume eventually outgrows...".',
          'Es una orden obligatoria para migrar la base de datos hoy.',
          'Expresa un arrepentimiento sobre un error del pasado.',
          'Significa que el volumen de transacciones ya superó el límite.',
        ],
        correctOption: 'Es una condición formal equivalente a "If transaction volume eventually outgrows...".',
        explanationEs:
          'En inglés C1, "Should + sujeto + verbo base" reemplaza a "If..." en documentos formales y RFCs.',
      },
      {
        id: 'read-c1-1-q3',
        questionEs: '¿Por qué mencionan "clean seams" al final?',
        options: [
          'Porque facilitarán una extracción ordenada en el futuro si realmente hace falta.',
          'Porque reducen el costo de licencias de nube de inmediato.',
          'Porque eliminan por completo la necesidad de pruebas de integración.',
          'Porque permiten reemplazar al equipo de infraestructura.',
        ],
        correctOption: 'Porque facilitarán una extracción ordenada en el futuro si realmente hace falta.',
        explanationEs:
          '"those clean seams will allow us to extract the service with minimal friction rather than under crisis conditions."',
      },
    ],
    keyExpressions: [
      {
        en: 'on paper',
        es: 'sobre el papel / en teoría',
        noteEs: 'Contrasta una idea atractiva en teoría con su realidad práctica.',
      },
      {
        en: 'operational overhead',
        es: 'carga operativa adicional',
        noteEs: 'Término clave al evaluar trade-offs de infraestructura.',
      },
      {
        en: 'can ill afford',
        es: 'difícilmente puede permitirse',
        noteEs: 'Expresión C1 elegante para señalar un costo o riesgo inaceptable.',
      },
      {
        en: 'carry a steep tax',
        es: 'imponer un costo elevado',
        noteEs: 'Metáfora muy usada en liderazgo técnico sobre productividad.',
      },
      {
        en: 'minimal friction',
        es: 'mínima fricción',
        noteEs: 'Colocación precisa para transiciones técnicas fluidas.',
      },
    ],
  },
  {
    id: 'read-c1-2',
    level: 'C1',
    context: 'everyday',
    formatLabelEs: 'Artículo breve',
    titleEs: 'El costo oculto de las notificaciones constantes',
    authorOrSourceEs: 'Ensayo · Productividad moderna',
    bodyEn:
      'Most knowledge workers assume that glancing at a chat notification for ten seconds is harmless. Yet cognitive research consistently points to a different reality: what erodes focus is not the brief interruption itself, but the attention residue left behind long after you return to your primary task. Even when you resist replying immediately, part of your working memory stays tethered to the unresolved thread. Over the course of a workday, these micro-switches quietly fragment deep thinking and leave people exhausted despite having accomplished surprisingly little.',
    translationEs:
      'La mayoría de los trabajadores del conocimiento asume que echar un vistazo de diez segundos a una notificación de chat es inofensivo. Sin embargo, la investigación cognitiva apunta consistentemente a otra realidad: lo que erosiona la concentración no es la breve interrupción en sí, sino el residuo de atención que queda mucho después de volver a la tarea principal. Incluso cuando te resistes a responder de inmediato, parte de tu memoria de trabajo permanece atada al hilo sin resolver. A lo largo de una jornada, estos micro-cambios fragmentan silenciosamente el pensamiento profundo y dejan a las personas agotadas pese a haber logrado sorprendentemente poco.',
    questions: [
      {
        id: 'read-c1-2-q1',
        questionEs: 'Según el texto, ¿qué es lo que realmente daña la concentración?',
        options: [
          'El residuo de atención que persiste tras volver a la tarea principal.',
          'El tiempo exacto de diez segundos que dura leer el mensaje.',
          'El ruido físico de las oficinas abiertas.',
          'Escribir respuestas largas en el chat corporativo.',
        ],
        correctOption: 'El residuo de atención que persiste tras volver a la tarea principal.',
        explanationEs:
          '"what erodes focus is not the brief interruption itself, but the attention residue left behind long after you return..."',
      },
      {
        id: 'read-c1-2-q2',
        questionEs: '¿Qué ocurre incluso si decides no responder el mensaje en ese instante?',
        options: [
          'Parte de tu memoria de trabajo sigue enganchada al hilo pendiente.',
          'Tu cerebro recupera el 100% del foco de manera instantánea.',
          'El mensaje deja de generar cualquier distracción.',
          'Mejoras tu capacidad de multitarea.',
        ],
        correctOption: 'Parte de tu memoria de trabajo sigue enganchada al hilo pendiente.',
        explanationEs:
          '"Even when you resist replying immediately, part of your working memory stays tethered to the unresolved thread."',
      },
      {
        id: 'read-c1-2-q3',
        questionEs: '¿Qué paradoja describe la última oración?',
        options: [
          'Las personas terminan agotadas aunque hayan avanzado muy poco.',
          'Quienes usan más chat duermen mejor por la noche.',
          'Las notificaciones ayudan a terminar tareas complejas más rápido.',
          'El trabajo profundo consume menos energía que los micro-cambios.',
        ],
        correctOption: 'Las personas terminan agotadas aunque hayan avanzado muy poco.',
        explanationEs:
          '"leave people exhausted despite having accomplished surprisingly little."',
      },
    ],
    keyExpressions: [
      {
        en: 'glancing at',
        es: 'echar un vistazo rápido a',
        noteEs: 'Más preciso que "looking at" cuando es una mirada breve.',
      },
      {
        en: 'erodes focus',
        es: 'erosiona / desgasta la concentración',
        noteEs: 'Verbo de registro alto para pérdidas graduales.',
      },
      {
        en: 'tethered to',
        es: 'atado / ligado a',
        noteEs: 'Metáfora muy vívida en ensayos y comunicación avanzada.',
      },
      {
        en: 'Over the course of',
        es: 'A lo largo de / En el transcurso de',
        noteEs: 'Conector temporal muy natural en nivel C1.',
      },
      {
        en: 'despite having accomplished',
        es: 'a pesar de haber logrado',
        noteEs: '"Despite" siempre va con sustantivo o gerundio (-ing), nunca con "of".',
      },
    ],
  },
  {
    id: 'read-c1-3',
    level: 'C1',
    context: 'tech',
    formatLabelEs: 'Correo ejecutivo',
    titleEs: 'Alineando expectativas tras una auditoría de seguridad',
    authorOrSourceEs: 'Daniela · VP of Engineering',
    bodyEn:
      'Team,\nFollowing last week’s external security audit, I want to commend everyone for how thoroughly you documented our authentication flows. The auditors found no critical vulnerabilities; however, they flagged two medium-severity gaps around token rotation and dependency pinning that warrant prompt attention. Rather than treating these findings as an afterthought, we will carve out 20% of sprint capacity over the next two cycles to address them systematically. Please surface any blockers early so we stay ahead of our enterprise renewal timeline.',
    translationEs:
      'Equipo:\nTras la auditoría externa de seguridad de la semana pasada, quiero felicitar a todos por lo exhaustivamente que documentaron nuestros flujos de autenticación. Los auditores no encontraron vulnerabilidades críticas; sin embargo, señalaron dos brechas de severidad media en torno a la rotación de tokens y la fijación de versiones de dependencias que ameritan atención pronta. En lugar de tratar estos hallazgos como algo secundario, reservaremos el 20% de la capacidad del sprint durante los próximos dos ciclos para atenderlos de forma sistemática. Por favor visibilicen cualquier bloqueo pronto para mantenernos adelante del calendario de renovación enterprise.',
    questions: [
      {
        id: 'read-c1-3-q1',
        questionEs: '¿Cuál fue el resultado general de la auditoría de seguridad?',
        options: [
          'No hubo vulnerabilidades críticas, pero sí dos hallazgos de severidad media.',
          'Se encontraron múltiples fallos críticos que obligan a pausar el servicio.',
          'La auditoría fue rechazada por falta de documentación.',
          'No se detectó ningún área de mejora.',
        ],
        correctOption: 'No hubo vulnerabilidades críticas, pero sí dos hallazgos de severidad media.',
        explanationEs:
          '"The auditors found no critical vulnerabilities; however, they flagged two medium-severity gaps..."',
      },
      {
        id: 'read-c1-3-q2',
        questionEs: '¿Cómo planea el equipo asignar tiempo para corregir esas brechas?',
        options: [
          'Reservando el 20% de la capacidad de los próximos dos sprints.',
          'Deteniendo todas las funcionalidades de producto por un mes.',
          'Contratando a los auditores para que escriban el código.',
          'Dejándolo como tarea opcional para fin de año.',
        ],
        correctOption: 'Reservando el 20% de la capacidad de los próximos dos sprints.',
        explanationEs: '"we will carve out 20% of sprint capacity over the next two cycles..."',
      },
      {
        id: 'read-c1-3-q3',
        questionEs: '¿Por qué es estratégicamente importante resolverlo pronto?',
        options: [
          'Para anticiparse al calendario de renovación de clientes enterprise.',
          'Porque los tokens expiran permanentemente mañana.',
          'Porque el equipo de auditoría volverá el lunes.',
          'Para evitar una multa inmediata por documentación incompleta.',
        ],
        correctOption: 'Para anticiparse al calendario de renovación de clientes enterprise.',
        explanationEs: '"so we stay ahead of our enterprise renewal timeline."',
      },
    ],
    keyExpressions: [
      {
        en: 'commend',
        es: 'felicitar / reconocer formalmente',
        noteEs: 'Verbo ejecutivo más preciso que "congratulate" para destacar rigor profesional.',
      },
      {
        en: 'warrant prompt attention',
        es: 'ameritan atención pronta',
        noteEs: 'Colocación formal muy frecuente en reportes de riesgo o auditoría.',
      },
      {
        en: 'as an afterthought',
        es: 'como algo secundario / agregado a última hora',
        noteEs: 'Expresión idiomática de alto impacto en reuniones de planificación.',
      },
      {
        en: 'carve out',
        es: 'reservar / apartar (tiempo o presupuesto)',
        noteEs: 'Phrasal verb clásico en gestión de capacidad y agendas.',
      },
      {
        en: 'surface any blockers',
        es: 'sacar a la luz / visibilizar bloqueos',
        noteEs: '"Surface" usado como verbo es muy propio del inglés corporativo y tech.',
      },
    ],
  },
];
