import { Download, Globe, Moon, Package, Sparkles, Sun, Wand2 } from 'lucide-react';

interface StudioHeaderProps {
  uiTheme: 'dark' | 'light';
  animationEnabled: boolean;
  onToggleAnimationMode: (enabled: boolean) => void;
  onQuickDownloadSvg: () => void;
  onQuickDownloadHtml: () => void;
  onOpenWebsitePreview: () => void;
  onOpenBrandKit: () => void;
  onToggleUiTheme: () => void;
  onOpenWizard: () => void;
}

/**
 * Top Studio Header displaying the LogoForge brand, Static vs. Animation Mode
 * switcher, quick .svg/.html downloads, No-Idea Wizard trigger, and UI theme toggle.
 */
export function StudioHeader({
  uiTheme,
  animationEnabled,
  onToggleAnimationMode,
  onQuickDownloadSvg,
  onQuickDownloadHtml,
  onOpenWebsitePreview,
  onOpenBrandKit,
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
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                isDark ? 'bg-sky-500/15 text-sky-400' : 'bg-sky-100 text-sky-700'
              }`}
            >
              v0.5.0
            </span>
          </div>
          <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            100% Free &amp; Offline Logo + Code Studio
          </p>
        </div>
      </div>

      {/* Live Mode Switcher */}
      <div
        role="group"
        aria-label="Logo Mode Switcher"
        className={`inline-flex rounded-xl border p-1 ${
          isDark ? 'border-slate-800 bg-slate-950' : 'border-slate-200 bg-slate-100'
        }`}
      >
        <button
          type="button"
          onClick={() => onToggleAnimationMode(false)}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            !animationEnabled
              ? isDark
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-emerald-100 text-emerald-700'
              : isDark
                ? 'text-slate-400 hover:text-slate-200'
                : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Static Mode
        </button>
        <button
          type="button"
          onClick={() => onToggleAnimationMode(true)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            animationEnabled
              ? isDark
                ? 'bg-sky-500/20 text-sky-300'
                : 'bg-sky-100 text-sky-700'
              : isDark
                ? 'text-slate-400 hover:text-slate-200'
                : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Animation Mode
        </button>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onQuickDownloadSvg}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            isDark
              ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-400'
              : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-sky-500'
          }`}
        >
          <Download className="h-3.5 w-3.5 text-sky-400" />
          .SVG
        </button>
        <button
          type="button"
          onClick={onQuickDownloadHtml}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            isDark
              ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-400'
              : 'border-slate-300 bg-slate-50 text-slate-800 hover:border-sky-500'
          }`}
        >
          <Download className="h-3.5 w-3.5 text-indigo-400" />
          .HTML
        </button>

        <button
          type="button"
          onClick={onOpenWebsitePreview}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
            isDark
              ? 'border-sky-500/40 bg-sky-500/10 text-sky-300 hover:border-sky-400 hover:bg-sky-500/20'
              : 'border-sky-500/40 bg-sky-50 text-sky-700 hover:border-sky-600'
          }`}
        >
          <Globe className="h-3.5 w-3.5" />
          Preview on Website
        </button>

        <button
          type="button"
          onClick={onOpenBrandKit}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-md transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        >
          <Package className="h-3.5 w-3.5" />
          Export Brand Kit
        </button>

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
