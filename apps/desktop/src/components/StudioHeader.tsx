import { Download, Globe, Moon, Package, Sparkles, Sun, Wand2 } from 'lucide-react';
import { BrandMonogram, BrandWordmark } from './BrandLockup';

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
 * Top Studio Header displaying the official LF monogram + LogoForge trademark lockup,
 * Static vs. Animation Mode switcher, quick .svg/.html downloads, No-Idea Wizard trigger,
 * and single-row inline Light/Dark UI toggle.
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
          ? 'border-[#E5E7EB]/14 bg-[#020408] text-[#FFFFFF]'
          : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#020408]'
      }`}
    >
      <div className="flex items-center gap-3">
        <BrandMonogram uiTheme={uiTheme} sizeClass="h-9 w-9" />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="inline-flex items-baseline gap-1.5 text-base font-bold tracking-tight">
              <BrandWordmark uiTheme={uiTheme} className="text-lg" />
              <span className={isDark ? 'text-[#F5F8FC]/85' : 'text-[#020408]/85'}>Studio</span>
            </h1>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                isDark
                  ? 'border-[#06F4FC]/30 bg-[#06F4FC]/10 text-[#06F4FC]'
                  : 'border-[#8B3DDF]/25 bg-[#8B3DDF]/10 text-[#8B3DDF]'
              }`}
            >
              v0.7.0
            </span>
          </div>
          <p className={`text-xs ${isDark ? 'text-[#E5E7EB]/65' : 'text-[#020408]/65'}`}>
            100% Free &amp; Offline Logo + Code Studio
          </p>
        </div>
      </div>

      {/* Live Mode Switcher */}
      <div
        role="group"
        aria-label="Logo Mode Switcher"
        className={`inline-flex rounded-xl border p-1 ${
          isDark
            ? 'border-[#E5E7EB]/14 bg-[#FFFFFF]/[0.035]'
            : 'border-[#E5E7EB] bg-[#F5F8FC]'
        }`}
      >
        <button
          type="button"
          aria-pressed={!animationEnabled}
          onClick={() => onToggleAnimationMode(false)}
          className={`min-h-[44px] rounded-lg px-3 py-1.5 text-xs font-semibold transition lg:min-h-0 ${
            !animationEnabled
              ? isDark
                ? 'bg-[#06F4FC]/20 text-[#06F4FC]'
                : 'bg-[#8B3DDF]/15 text-[#8B3DDF]'
              : isDark
                ? 'text-[#E5E7EB]/70 hover:text-[#FFFFFF]'
                : 'text-[#020408]/70 hover:text-[#020408]'
          }`}
        >
          Static Mode
        </button>
        <button
          type="button"
          aria-pressed={animationEnabled}
          onClick={() => onToggleAnimationMode(true)}
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition lg:min-h-0 ${
            animationEnabled
              ? isDark
                ? 'bg-[#AA5FFA]/20 text-[#AA5FFA]'
                : 'bg-[#8B3DDF]/15 text-[#8B3DDF]'
              : isDark
                ? 'text-[#E5E7EB]/70 hover:text-[#FFFFFF]'
                : 'text-[#020408]/70 hover:text-[#020408]'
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
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition lg:min-h-0 ${
            isDark
              ? 'border-[#E5E7EB]/20 bg-[#FFFFFF]/[0.035] text-[#FFFFFF] hover:border-[#06F4FC]'
              : 'border-[#E5E7EB] bg-[#F5F8FC] text-[#020408] hover:border-[#8B3DDF]'
          }`}
        >
          <Download className={`h-3.5 w-3.5 ${isDark ? 'text-[#06F4FC]' : 'text-[#8B3DDF]'}`} />
          .SVG
        </button>
        <button
          type="button"
          onClick={onQuickDownloadHtml}
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition lg:min-h-0 ${
            isDark
              ? 'border-[#E5E7EB]/20 bg-[#FFFFFF]/[0.035] text-[#FFFFFF] hover:border-[#06F4FC]'
              : 'border-[#E5E7EB] bg-[#F5F8FC] text-[#020408] hover:border-[#8B3DDF]'
          }`}
        >
          <Download className={`h-3.5 w-3.5 ${isDark ? 'text-[#AA5FFA]' : 'text-[#8B3DDF]'}`} />
          .HTML
        </button>

        <button
          type="button"
          onClick={onOpenWebsitePreview}
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition lg:min-h-0 ${
            isDark
              ? 'border-[#06F4FC]/40 bg-[#06F4FC]/10 text-[#06F4FC] hover:border-[#06F4FC] hover:bg-[#06F4FC]/20'
              : 'border-[#8B3DDF]/35 bg-[#8B3DDF]/10 text-[#8B3DDF] hover:border-[#8B3DDF]'
          }`}
        >
          <Globe className="h-3.5 w-3.5" />
          Preview on Website
        </button>

        <button
          type="button"
          onClick={onOpenBrandKit}
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold shadow-md transition lg:min-h-0 ${
            isDark
              ? 'bg-[#06F4FC] text-[#020408] hover:bg-[#00D4E8]'
              : 'bg-[#8B3DDF] text-[#FFFFFF] hover:bg-[#AA5FFA]'
          }`}
        >
          <Package className="h-3.5 w-3.5" />
          Export Brand Kit
        </button>

        <button
          type="button"
          onClick={onOpenWizard}
          className="brand-gradient-bg inline-flex min-h-[44px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold text-[#020408] shadow-md transition hover:brightness-110 lg:min-h-0"
        >
          <Wand2 className="h-3.5 w-3.5" />
          No-Idea Wizard
        </button>

        <button
          type="button"
          onClick={onToggleUiTheme}
          aria-label="Switch between Dark Mode and Light Mode"
          aria-pressed={!isDark}
          className={`inline-flex min-h-[44px] shrink-0 cursor-pointer flex-row items-center gap-2 rounded-full border px-3.5 text-xs font-medium whitespace-nowrap transition-colors lg:h-9 lg:min-h-0 ${
            isDark
              ? 'border-[#E5E7EB]/20 bg-[#FFFFFF]/[0.035] text-[#FFFFFF] hover:border-[#06F4FC]/60'
              : 'border-[#E5E7EB] bg-[#F5F8FC] text-[#020408] hover:border-[#8B3DDF]/60'
          }`}
        >
          {isDark ? (
            <>
              <Sun className="h-4 w-4 shrink-0 text-[#06F4FC]" aria-hidden="true" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 shrink-0 text-[#8B3DDF]" aria-hidden="true" />
              <span>Dark Mode</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
