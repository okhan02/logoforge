import { Moon, Sparkles, Sun, Wand2 } from 'lucide-react';

interface StudioHeaderProps {
  uiTheme: 'dark' | 'light';
  onToggleUiTheme: () => void;
  onOpenWizard: () => void;
}

/**
 * Top Studio Header displaying the LogoForge brand, active mode status,
 * the beginner "No-Idea Wizard" trigger, and App UI Light/Dark toggle.
 */
export function StudioHeader({
  uiTheme,
  onToggleUiTheme,
  onOpenWizard,
}: StudioHeaderProps) {
  const isDark = uiTheme === 'dark';

  return (
    <header
      className={`flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 ${
        isDark
          ? 'border-slate-800 bg-[#0B132B] text-slate-100'
          : 'border-slate-200 bg-white text-slate-900'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-indigo-500 font-black text-slate-950 shadow-sm">
          LF
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold tracking-tight">LogoForge Studio</h1>
            <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-400">
              v0.3.0
            </span>
          </div>
          <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            100% Free &amp; Offline Logo Studio
          </p>
        </div>
      </div>

      {/* Mode Indicators */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Static Mode Active
        </span>
        <span
          title="Pure-CSS & Canvas Animation Modes arrive in v0.4.0"
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs ${
            isDark
              ? 'border-slate-800 bg-slate-900/70 text-slate-400'
              : 'border-slate-200 bg-slate-100 text-slate-500'
          }`}
        >
          <Sparkles className="h-3 w-3" />
          Animations (v0.4.0)
        </span>
        <span
          title="One-Click Offline SVG/HTML/React/Vue Code Export arrives in v0.4.0"
          className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs ${
            isDark
              ? 'border-slate-800 bg-slate-900/70 text-slate-400'
              : 'border-slate-200 bg-slate-100 text-slate-500'
          }`}
        >
          Code Export (v0.4.0)
        </span>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenWizard}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-md transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-sky-400"
        >
          <Wand2 className="h-3.5 w-3.5" />
          No-Idea Wizard
        </button>

        <button
          type="button"
          onClick={onToggleUiTheme}
          aria-label="Toggle Studio Light or Dark UI"
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-sky-400 ${
            isDark
              ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
              : 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200'
          }`}
        >
          {isDark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-indigo-600" />}
          {isDark ? 'Light UI' : 'Dark UI'}
        </button>
      </div>
    </header>
  );
}
