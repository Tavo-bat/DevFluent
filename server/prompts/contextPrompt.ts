import type { ContextMode } from '../ai/geminiClient.ts';

export function buildContextPrompt(contextMode: ContextMode = 'mixed'): string {
  const baseBan =
    'REGLA ESTRICTA E INQUEBRANTABLE: EVITA totalmente el inglés genérico de turista (aeropuertos, hoteles, pedir direcciones turísticas, restaurantes turísticos) y los ejemplos robóticos de libro de texto escolar. Todas las frases y situaciones en inglés deben sonar auténticas, actuales y reales.';

  if (contextMode === 'everyday') {
    return `${baseBan}
ENFOQUE OBLIGATORIO: "Cotidiano Real". Usa conversaciones naturales en la calle, con amigos o compañeros de estudio/trabajo, dar opiniones honestas, contar anécdotas, resolver imprevistos diarios, hablar de hobbies, planes, dinero o rutinas, e incluye expresiones informales reales (slang cotidiano útil y phrasal verbs naturales).`;
  }
  if (contextMode === 'tech') {
    return `${baseBan}
ENFOQUE OBLIGATORIO: "Tech y Software". Usa situaciones reales de análisis y desarrollo de software y entorno laboral técnico: daily standups, explicar un bug o bloqueo técnico, pull requests y code reviews, leer/redactar documentación, mensajes cortos por Slack/Teams, estimar tareas, trabajo en equipo ágil y entrevistas técnicas.`;
  }
  return `${baseBan}
ENFOQUE OBLIGATORIO: "Mixto". Combina de forma equilibrada situaciones reales del día a día (charlar con amigos/compañeros, dar opiniones, contar anécdotas, resolver imprevistos) con el entorno real de desarrollo de software (daily standups, bugs, code reviews, Slack/Teams, documentación, estimaciones y entrevistas técnicas).`;
}
