import React from 'react';
import type { ContextMode } from '../types';

interface ContextSelectorProps {
  value: ContextMode;
  onChange: (mode: ContextMode) => void;
  compact?: boolean;
}

const OPTIONS: Array<{ id: ContextMode; label: string; shortLabel: string; desc: string }> = [
  {
    id: 'mixed',
    label: 'Mixto (Recomendado)',
    shortLabel: 'Mixto',
    desc: 'Día a día real + desarrollo de software',
  },
  {
    id: 'everyday',
    label: 'Cotidiano Real',
    shortLabel: 'Cotidiano',
    desc: 'Amigos, anécdotas, opiniones y slang útil',
  },
  {
    id: 'tech',
    label: 'Tech y Software',
    shortLabel: 'Tech',
    desc: 'Dailys, bugs, PRs, Slack y entrevistas',
  },
];

export const ContextSelector: React.FC<ContextSelectorProps> = ({
  value,
  onChange,
  compact = false,
}) => {
  if (compact) {
    return (
      <div
        role="group"
        aria-label="Selector de enfoque temático"
        className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80"
      >
        {OPTIONS.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange(opt.id)}
              title={`${opt.label}: ${opt.desc}`}
              className={`px-2.5 sm:px-3 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap shrink-0 min-h-[34px] focus-visible:outline-2 focus-visible:outline-sky-500 ${
                active
                  ? 'bg-white dark:bg-slate-950 text-sky-700 dark:text-sky-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {opt.shortLabel}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Selector de enfoque temático"
      className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`text-left p-3.5 rounded-xl border transition-all min-h-[44px] focus-visible:outline-2 focus-visible:outline-sky-500 ${
              active
                ? 'bg-sky-50/80 dark:bg-sky-950/40 border-sky-500 dark:border-sky-500/80 text-slate-900 dark:text-slate-100'
                : 'bg-white dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold whitespace-nowrap">{opt.label}</span>
              {active && (
                <span className="text-xs font-medium text-sky-600 dark:text-sky-400 whitespace-nowrap">
                  Activo
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {opt.desc}
            </p>
          </button>
        );
      })}
    </div>
  );
};
