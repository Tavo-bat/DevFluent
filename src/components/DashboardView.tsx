import React from 'react';
import {
  ArrowRight,
  Compass,
  Flame,
  GraduationCap,
  Play,
  Repeat,
  SlidersHorizontal,
} from 'lucide-react';
import { CEFR_LEVELS, CURRICULUM_TOPICS } from '../data/curriculum';
import type {
  CEFRLevel,
  ErrorCategory,
  NavSection,
  PendingVoiceItem,
  PracticeTab,
  UserProgressState,
} from '../types';

interface DashboardViewProps {
  state: UserProgressState;
  onStartQuickSession: () => void;
  onStartPlacementTest: () => void;
  onSetLevel: (level: CEFRLevel) => void;
  onNavigate: (section: NavSection, practiceTab?: PracticeTab) => void;
  onPracticeQueuedVoice: (item: PendingVoiceItem) => void;
}

const CATEGORY_LABELS: Record<ErrorCategory, string> = {
  grammar: 'Gramática',
  vocabulary: 'Vocabulario',
  prepositions: 'Preposiciones',
  pronunciation: 'Pronunciación',
  listening: 'Escucha',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  onStartQuickSession,
  onStartPlacementTest,
  onSetLevel,
  onNavigate,
  onPracticeQueuedVoice,
}) => {
  const totalTopics = CURRICULUM_TOPICS.length;
  const masteredCount = CURRICULUM_TOPICS.filter((t) =>
    state.masteredTopicIds.includes(t.id)
  ).length;
  const currentLevelTopics = CURRICULUM_TOPICS.filter((t) => t.level === state.currentLevel);
  const currentLevelMastered = currentLevelTopics.filter((t) =>
    state.masteredTopicIds.includes(t.id)
  ).length;
  const nextTopic =
    currentLevelTopics.find((t) => !state.masteredTopicIds.includes(t.id)) ||
    CURRICULUM_TOPICS.find((t) => !state.masteredTopicIds.includes(t.id)) ||
    CURRICULUM_TOPICS[0];

  const now = Date.now();
  const dueSrsCount = state.srsCards.filter((c) => c.nextReviewAt <= now).length;

  const errorCounts: Record<ErrorCategory, number> = {
    grammar: 0,
    vocabulary: 0,
    prepositions: 0,
    pronunciation: 0,
    listening: 0,
  };
  for (const err of state.errorJournal) {
    if (!err.resolved && errorCounts[err.category] !== undefined) {
      errorCounts[err.category] += 1;
    }
  }
  const sortedErrors = (Object.entries(errorCounts) as Array<[ErrorCategory, number]>).sort(
    (a, b) => b[1] - a[1]
  );
  const totalUnresolvedErrors = sortedErrors.reduce((sum, [, n]) => sum + n, 0);

  return (
    <div className="space-y-6">
      {/* Primary Focal Anchor */}
      <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-semibold text-sky-600 dark:text-sky-400">
                {state.placementCompleted ? `Nivel ${state.currentLevel}` : 'Nivel sin definir'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {masteredCount} de {totalTopics} temas dominados
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Racha de {state.streakDays} {state.streakDays === 1 ? 'día' : 'días'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-slate-900 dark:text-white text-balance">
              Tu entrenamiento diario de inglés
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Practica inglés real para tu día a día y el mundo tech.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              type="button"
              onClick={onStartQuickSession}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-all active:scale-[0.99] min-h-[48px] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
            >
              <Play className="w-4 h-4 fill-current shrink-0" />
              <span>Sesión rápida de 10 minutos</span>
            </button>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="mt-7 pt-6 border-t border-slate-100 dark:border-slate-800/80 grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Nivel actual</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {state.placementCompleted ? state.currentLevel : 'Sin definir'}
            </p>
            {state.placementCompleted ? (
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {currentLevelMastered}/{currentLevelTopics.length} en este nivel
              </p>
            ) : (
              <button
                type="button"
                onClick={onStartPlacementTest}
                className="mt-0.5 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
              >
                Hacer test de nivel
              </button>
            )}
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Racha activa</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white flex items-center gap-1.5">
              <Flame className="w-5 h-5 text-amber-500 shrink-0" />
              <span>{state.streakDays}</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {state.sessionsCompleted} sesiones completadas
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Repaso de hoy</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {dueSrsCount}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('review')}
              className="mt-0.5 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              Ir a repasar
            </button>
          </div>

          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Pendientes de voz</p>
            <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {state.voiceQueue.length}
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {state.preferences.silentMode ? 'Modo silencioso activo' : 'Micrófono habilitado'}
            </p>
          </div>
        </div>
      </section>

      {/* Initial Level Onboarding when level is not set yet */}
      {!state.placementCompleted && (
        <section className="rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/70 p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-300">
                <GraduationCap className="w-4 h-4 shrink-0" />
                <span>Primer paso recomendado</span>
              </div>
              <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                Define tu nivel para adaptar los ejercicios y tarjetas
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Haz el test inicial para ubicarte con precisión o elige tu nivel de partida en un toque.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartPlacementTest}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold transition-colors min-h-[44px] whitespace-nowrap shrink-0"
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>Test de Nivel Inicial</span>
            </button>
          </div>

          <div className="mt-4 pt-4 border-t border-sky-200/70 dark:border-sky-800/60 flex flex-col sm:flex-row sm:items-center gap-2.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300 shrink-0">
              O elige tu nivel manualmente:
            </span>
            <div className="grid grid-cols-5 gap-2 sm:w-auto w-full">
              {CEFR_LEVELS.map(({ level }) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => onSetLevel(level)}
                  className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/80 hover:border-sky-500 text-xs font-mono font-bold text-slate-800 dark:text-slate-100 hover:text-sky-600 dark:hover:text-sky-400 transition-colors min-h-[40px]"
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Two-Column Actionable Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Column 1: Next Roadmap Topic + Voice Queue */}
        <div className="space-y-6 flex flex-col">
          {/* Next Recommended Topic */}
          <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Siguiente tema · {nextTopic.level} · {nextTopic.moduleName}
              </span>
              <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
            </div>
            <h3 className="mt-2 text-lg font-semibold font-display text-slate-900 dark:text-white">
              {nextTopic.title}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
              {nextTopic.quickRuleEs}
            </p>
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-500 min-h-[40px]"
              >
                <span>Estudiar en Ruta</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* Pending Voice Queue — shown only when user has deferred items */}
          {state.voiceQueue.length > 0 && (
            <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold font-display text-slate-900 dark:text-white">
                    Pendientes de voz
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Frases guardadas para practicar después.
                  </p>
                </div>
                <span className="text-sm font-mono font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                  {state.voiceQueue.length}
                </span>
              </div>

              <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {state.voiceQueue.slice(0, 4).map((item) => (
                  <li key={item.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.sentence}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {item.contextTagEs} · Nivel {item.level}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPracticeQueuedVoice(item)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/60 text-xs font-semibold text-sky-700 dark:text-sky-300 whitespace-nowrap shrink-0 min-h-[36px]"
                    >
                      Practicar
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Column 2: Frequent Errors + Quick Practice Shortcuts */}
        <div className="space-y-6 flex flex-col">
          {/* Frequent Errors */}
          <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold font-display text-slate-900 dark:text-white">
                  Errores más frecuentes
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tus áreas de mejora según tus últimas prácticas.
                </p>
              </div>
              <Repeat className="w-4 h-4 text-slate-400 shrink-0" />
            </div>

            {totalUnresolvedErrors === 0 ? (
              <div className="mt-5 py-6 text-center border-t border-slate-100 dark:border-slate-800">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Aún no hay errores registrados. Completa una práctica para ver tu resumen.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-3.5">
                {sortedErrors.map(([category, count]) => {
                  const pct = totalUnresolvedErrors > 0 ? Math.round((count / totalUnresolvedErrors) * 100) : 0;
                  return (
                    <div key={category} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {CATEGORY_LABELS[category]}
                        </span>
                        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate('review')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 dark:text-sky-400 hover:text-sky-500 min-h-[40px]"
              >
                <span>Ver diario de errores</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 min-h-[36px]"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Ajustes</span>
              </button>
            </div>
          </section>

          {/* Direct Active Practice Access */}
          <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6">
            <h3 className="text-base font-semibold font-display text-slate-900 dark:text-white">
              Práctica directa por habilidad
            </h3>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'vocabulary', label: 'Vocabulario', sub: 'Palabras y uso real' },
                  { id: 'listening', label: 'Escucha', sub: 'Comprensión auditiva' },
                  { id: 'pronunciation', label: 'Pronunciación', sub: 'Voz y fluidez' },
                  { id: 'writing', label: 'Escritura', sub: 'Corrección natural' },
                  { id: 'grammar', label: 'Gramática', sub: 'Ejercicios prácticos' },
                  { id: 'roleplay', label: 'Conversación', sub: 'Conversaciones breves' },
                ] as const
              ).map((mod) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onNavigate('practice', mod.id)}
                  className="text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-sky-500/70 dark:hover:border-sky-500/60 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all min-h-[60px]"
                >
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {mod.label}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{mod.sub}</p>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
