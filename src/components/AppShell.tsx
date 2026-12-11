import React from 'react';
import {
  BookOpen,
  Compass,
  LayoutDashboard,
  Mic,
  MicOff,
  Moon,
  Repeat,
  Search,
  Settings,
  Sun,
} from 'lucide-react';
import type { ContextMode, NavSection } from '../types';
import { ContextSelector } from './ContextSelector';
import { OfflineIndicator, PWAInstallButton } from './PWAWidgets';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  contextMode: ContextMode;
  onChangeContext: (mode: ContextMode) => void;
  silentMode: boolean;
  onToggleSilentMode: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  currentLevel: string;
  placementCompleted: boolean;
  dueSrsCount: number;
  voiceQueueCount: number;
  hideMobileContextStrip?: boolean;
  onOpenDictionary: () => void;
  children: React.ReactNode;
}

const DESKTOP_NAV: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Progreso', icon: LayoutDashboard },
  { id: 'roadmap', label: 'Ruta A1–C1', icon: Compass },
  { id: 'practice', label: 'Practicar', icon: BookOpen },
  { id: 'review', label: 'Repaso', icon: Repeat },
  { id: 'settings', label: 'Ajustes', icon: Settings },
];

const MOBILE_TABS: Array<{ id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Progreso', icon: LayoutDashboard },
  { id: 'roadmap', label: 'Ruta', icon: Compass },
  { id: 'practice', label: 'Practicar', icon: BookOpen },
  { id: 'review', label: 'Repaso', icon: Repeat },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeSection,
  onNavigate,
  contextMode,
  onChangeContext,
  silentMode,
  onToggleSilentMode,
  theme,
  onToggleTheme,
  currentLevel,
  placementCompleted,
  dueSrsCount,
  voiceQueueCount,
  hideMobileContextStrip = false,
  onOpenDictionary,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white dark:bg-[#0f172a] border-r border-slate-200 dark:border-slate-800/90 z-30">
        <div className="h-16 px-6 flex items-center border-b border-slate-200 dark:border-slate-800/90">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-xl font-bold font-display tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-500 rounded"
          >
            Dev<span className="text-sky-600 dark:text-sky-400">Fluent</span>
          </button>
        </div>

        <nav aria-label="Navegación principal" className="flex-1 px-3 py-5 space-y-1">
          {DESKTOP_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[44px] focus-visible:outline-2 focus-visible:outline-sky-500 ${
                  isActive
                    ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'review' && (dueSrsCount > 0 || voiceQueueCount > 0) && (
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {dueSrsCount + voiceQueueCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800/90 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
            <span>Nivel actual</span>
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {placementCompleted ? currentLevel : 'Sin definir'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-h-[40px] whitespace-nowrap"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span>
            </button>
          </div>
          <PWAInstallButton compact />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Global Top Bar (Sticky) */}
        <header className="sticky top-0 z-20 h-14 lg:h-16 bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/90 px-4 lg:px-8 flex items-center justify-between gap-3">
          {/* Mobile Brand / Desktop Context Selector */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="lg:hidden text-lg font-bold font-display tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
            >
              Dev<span className="text-sky-600 dark:text-sky-400">Fluent</span>
            </button>

            <div className="hidden lg:flex items-center gap-3">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Enfoque
              </span>
              <ContextSelector value={contextMode} onChange={onChangeContext} compact />
            </div>
          </div>

          {/* Right Global Controls: Dictionary + Silent Mode + Mobile Settings */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenDictionary}
              aria-label="Abrir diccionario"
              title="Diccionario contextual (Ctrl+K)"
              className="inline-flex items-center justify-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/70 hover:bg-sky-50 dark:hover:bg-sky-950/50 hover:border-sky-400/80 dark:hover:border-sky-600 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors min-w-[40px] min-h-[40px] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-500"
            >
              <Search className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400" />
              <span className="hidden sm:inline">Diccionario</span>
            </button>

            <button
              type="button"
              onClick={onToggleSilentMode}
              role="switch"
              aria-checked={silentMode}
              title="Cambia los ejercicios hablados por escucha y escritura"
              className={`inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium transition-all min-h-[40px] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-sky-500 ${
                silentMode
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 dark:border-amber-600/80 text-amber-800 dark:text-amber-300'
                  : 'bg-slate-100/80 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {silentMode ? (
                <MicOff className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
              ) : (
                <Mic className="w-4 h-4 shrink-0 text-sky-600 dark:text-sky-400" />
              )}
              <span>{silentMode ? 'Silencioso' : 'Con voz'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              aria-label="Abrir ajustes"
              className={`lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-xl transition-colors ${
                activeSection === 'settings'
                  ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Mobile Quick Context Strip (non-sticky so mobile sticky cap <= 15%) */}
        {!hideMobileContextStrip && (
          <div className="lg:hidden px-4 pt-3 pb-1 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Enfoque:
            </span>
            <ContextSelector value={contextMode} onChange={onChangeContext} compact />
          </div>
        )}

        {/* Scrollable Workspace */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 lg:py-8">
          {children}
        </main>
      </div>

      {/* Fixed Bottom Navigation Bar (Mobile Thumb Zone) */}
      <nav
        aria-label="Navegación móvil"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe"
      >
        <div className="grid grid-cols-4 h-16">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[44px] transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${
                  isActive
                    ? 'text-sky-600 dark:text-sky-400'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.id === 'review' && dueSrsCount + voiceQueueCount > 0 && (
                    <span className="absolute -top-1.5 -right-3 text-[10px] font-mono font-semibold tabular-nums text-sky-600 dark:text-sky-400">
                      {dueSrsCount + voiceQueueCount}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
};
