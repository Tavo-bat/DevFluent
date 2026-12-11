import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Moon,
  RotateCcw,
  Sun,
  Upload,
} from 'lucide-react';
import { CEFR_LEVELS } from '../data/curriculum';
import {
  getDetectedEnglishVoicesInfo,
  subscribeVoicesChanged,
  type DetectedEnglishVoicesInfo,
} from '../services/speech';
import { validateImportedProgress } from '../services/storage';
import type { CEFRLevel, ContextMode, UserPreferences, UserProgressState } from '../types';
import { ContextSelector } from './ContextSelector';
import { PWAInstallButton } from './PWAWidgets';

interface SettingsViewProps {
  state: UserProgressState;
  onUpdatePreferences: (partial: Partial<UserPreferences>) => void;
  onSetLevel: (level: CEFRLevel) => void;
  onImportState: (next: UserProgressState) => void;
  onResetProgress: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  onUpdatePreferences,
  onSetLevel,
  onImportState,
  onResetProgress,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [voicesInfo, setVoicesInfo] = useState<DetectedEnglishVoicesInfo>(() =>
    getDetectedEnglishVoicesInfo()
  );

  useEffect(() => {
    setVoicesInfo(getDetectedEnglishVoicesInfo());
    return subscribeVoicesChanged(() => {
      setVoicesInfo(getDetectedEnglishVoicesInfo());
    });
  }, []);

  const handleExport = () => {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `devfluent-progreso-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({
      type: 'ok',
      text: 'Respaldo JSON descargado. Puedes importarlo en tu celular o PC cuando quieras.',
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const valid = validateImportedProgress(parsed);
      if (!valid) {
        setFeedback({
          type: 'err',
          text: 'El archivo no tiene el formato válido de respaldo de DevFluent.',
        });
        return;
      }
      onImportState(valid);
      setFeedback({
        type: 'ok',
        text: `Progreso restaurado correctamente (Nivel ${valid.currentLevel}, ${valid.masteredTopicIds.length} temas dominados).`,
      });
    } catch {
      setFeedback({
        type: 'err',
        text: 'No se pudo leer el archivo JSON. Asegúrate de subir un respaldo válido.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold font-display tracking-tight text-slate-900 dark:text-white">
          Ajustes
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Personaliza tu experiencia de estudio y administra tu copia de seguridad.
        </p>
      </div>

      {feedback && (
        <div
          className={`p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
          }`}
        >
          {feedback.type === 'ok' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Export / Import Backup */}
      <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white">
            Copia de seguridad
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tu progreso se guarda en este dispositivo. Exporta una copia para llevar tu avance entre
            PC y celular.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-sm font-semibold min-h-[44px] whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Exportar progreso</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 min-h-[44px] whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            <span>Importar copia</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </section>

      {/* Level & Global Context */}
      <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="space-y-2.5">
          <div>
            <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white">
              Nivel objetivo (MCER)
            </h2>
            {!state.placementCompleted && (
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Aún sin definir. Puedes hacer el test de nivel en Ruta o seleccionar uno manualmente.
              </p>
            )}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {CEFR_LEVELS.map(({ level }) => (
              <button
                key={level}
                type="button"
                onClick={() => onSetLevel(level)}
                className={`py-2.5 rounded-xl font-mono text-sm font-bold border transition-colors min-h-[44px] ${
                  state.placementCompleted && state.currentLevel === level
                    ? 'bg-sky-600 border-sky-600 text-white'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white">
            Enfoque temático predeterminado
          </h2>
          <ContextSelector
            value={state.preferences.contextMode}
            onChange={(mode: ContextMode) => onUpdatePreferences({ contextMode: mode })}
          />
        </div>
      </section>

      {/* Appearance & Audio */}
      <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white">
          Apariencia y preferencias de audio
        </h2>

        <div className="space-y-4">
          {/* Theme */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">Tema visual</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Elige el aspecto que te resulte más cómodo.
              </p>
            </div>
            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => onUpdatePreferences({ theme: 'dark' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[36px] ${
                  state.preferences.theme === 'dark'
                    ? 'bg-slate-950 text-sky-400'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Moon className="w-3.5 h-3.5" /> Oscuro
              </button>
              <button
                type="button"
                onClick={() => onUpdatePreferences({ theme: 'light' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[36px] ${
                  state.preferences.theme === 'light'
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5" /> Claro
              </button>
            </div>
          </div>

          {/* Accent */}
          <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Acento de voz
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Se aplica al escuchar ejemplos, diccionario, tarjetas y conversaciones.
                </p>
              </div>
              <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => onUpdatePreferences({ accent: 'en-US' })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[36px] ${
                    state.preferences.accent === 'en-US'
                      ? 'bg-white dark:bg-slate-950 text-sky-700 dark:text-sky-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Inglés US
                </button>
                <button
                  type="button"
                  onClick={() => onUpdatePreferences({ accent: 'en-GB' })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[36px] ${
                    state.preferences.accent === 'en-GB'
                      ? 'bg-white dark:bg-slate-950 text-sky-700 dark:text-sky-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  Inglés UK
                </button>
              </div>
            </div>

            {voicesInfo.supported && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {voicesInfo.usVoiceName && voicesInfo.gbVoiceName
                  ? `Voces nativas detectadas en este dispositivo: US (${voicesInfo.usVoiceName}) · UK (${voicesInfo.gbVoiceName}).`
                  : voicesInfo.usVoiceName
                    ? `Voz detectada: inglés US (${voicesInfo.usVoiceName}). Si eliges UK, se usará la mejor voz en inglés disponible.`
                    : voicesInfo.gbVoiceName
                      ? `Voz detectada: inglés UK (${voicesInfo.gbVoiceName}). Si eliges US, se usará la mejor voz en inglés disponible.`
                      : voicesInfo.fallbackVoiceName
                        ? `Voz en inglés detectada: ${voicesInfo.fallbackVoiceName}.`
                        : 'Tu navegador cargará la voz en inglés del sistema automáticamente al reproducir audio.'}
              </p>
            )}
          </div>

          {/* Speed */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Velocidad de reproducción
              </p>
            </div>
            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => onUpdatePreferences({ speechSpeed: 'normal' })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[36px] ${
                  state.preferences.speechSpeed === 'normal'
                    ? 'bg-white dark:bg-slate-950 text-sky-700 dark:text-sky-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Normal (1.0x)
              </button>
              <button
                type="button"
                onClick={() => onUpdatePreferences({ speechSpeed: 'slow' })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[36px] ${
                  state.preferences.speechSpeed === 'slow'
                    ? 'bg-white dark:bg-slate-950 text-sky-700 dark:text-sky-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Lenta (0.75x)
              </button>
            </div>
          </div>

          {/* Auto-play conversation */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Lectura automática en conversaciones
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Reproduce cada respuesta en voz alta automáticamente.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.preferences.autoPlayRoleplay}
              onClick={() =>
                onUpdatePreferences({ autoPlayRoleplay: !state.preferences.autoPlayRoleplay })
              }
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold min-h-[38px] ${
                state.preferences.autoPlayRoleplay
                  ? 'bg-sky-600 border-sky-600 text-white'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {state.preferences.autoPlayRoleplay ? 'Activado' : 'Desactivado'}
            </button>
          </div>
        </div>
      </section>

      {/* Install & Reset */}
      <section className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold font-display text-slate-900 dark:text-white">
              Instalar aplicación
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Añade DevFluent a la pantalla de inicio de tu celular o escritorio.
            </p>
          </div>
          <PWAInstallButton showStatusFallback />
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
              Reiniciar progreso local
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Borra temas dominados, racha y Diario de Errores en este navegador.
            </p>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-300 dark:border-rose-800 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 min-h-[40px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar datos</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 min-h-[38px]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                  setFeedback({ type: 'ok', text: 'Progreso local reiniciado correctamente.' });
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold min-h-[38px]"
              >
                Confirmar borrado
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
