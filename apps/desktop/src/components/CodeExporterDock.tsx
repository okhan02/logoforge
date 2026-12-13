import {
  exportLogoCode,
  type CodeExportFormat,
  type LogoConfig,
} from '@logoforge/logo-engine';
import { Check, ChevronDown, ChevronUp, Code2, Copy, Download, WrapText } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  copyTextToClipboard,
  downloadTextFile,
  getStudioExportTabs,
} from '../utils/exportHelpers';

interface CodeExporterDockProps {
  config: LogoConfig;
  uiTheme: 'dark' | 'light';
}

/**
 * Collapsible Bottom Live Offline Code Exporter Dock.
 * Confines all horizontal scrolling strictly inside the code viewer
 * so the page itself never overflows horizontally.
 */
export function CodeExporterDock({ config, uiTheme }: CodeExporterDockProps) {
  const isDark = uiTheme === 'dark';
  const tabs = useMemo(() => getStudioExportTabs(), []);

  const [expanded, setExpanded] = useState(true);
  const [wrapLines, setWrapLines] = useState(false);
  const [activeTab, setActiveTab] = useState<'svg' | 'html' | 'react' | 'vue' | 'desktop'>('svg');
  const [desktopTarget, setDesktopTarget] = useState<
    'desktop-tauri' | 'desktop-electron' | 'desktop-qt'
  >('desktop-tauri');
  const [copied, setCopied] = useState(false);

  const activeFormat: CodeExportFormat =
    activeTab === 'desktop' ? desktopTarget : activeTab;

  const exported = useMemo(
    () => exportLogoCode(config, activeFormat),
    [config, activeFormat],
  );

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(exported.code);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section
      className={`w-full min-w-0 max-w-full overflow-hidden border-t ${
        isDark ? 'border-slate-800 bg-[#070D1F] text-slate-100' : 'border-slate-200 bg-white text-slate-900'
      }`}
    >
      {/* Dock Header Bar */}
      <div className="flex min-w-0 max-w-full flex-wrap items-center justify-between gap-2 px-4 py-2.5">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className={`inline-flex items-center gap-2 text-xs font-bold tracking-wide ${
            isDark ? 'text-sky-400 hover:text-sky-300' : 'text-sky-700 hover:text-sky-800'
          }`}
        >
          <Code2 className="h-4 w-4 shrink-0" />
          <span>Live Offline Code Exporter</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            Zero Dependencies
          </span>
          {expanded ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronUp className="h-4 w-4 shrink-0" />}
        </button>

        {expanded && (
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  activeTab === tab.id
                    ? isDark
                      ? 'border-sky-400 bg-sky-500/20 text-sky-300 font-semibold'
                      : 'border-sky-600 bg-sky-50 text-sky-700 font-semibold'
                    : isDark
                      ? 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
                      : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-slate-400'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Expanded Code Viewer */}
      {expanded && (
        <div className="min-w-0 max-w-full space-y-2.5 px-4 pb-4">
          {activeTab === 'desktop' && (
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Target Framework:
              </span>
              {(
                [
                  { id: 'desktop-tauri', label: 'Tauri v2' },
                  { id: 'desktop-electron', label: 'Electron' },
                  { id: 'desktop-qt', label: 'Qt WebView' },
                ] as const
              ).map((fw) => (
                <button
                  key={fw.id}
                  type="button"
                  onClick={() => setDesktopTarget(fw.id)}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                    desktopTarget === fw.id
                      ? isDark
                        ? 'border-indigo-400 bg-indigo-500/20 text-indigo-300'
                        : 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                      : isDark
                        ? 'border-slate-800 bg-slate-900 text-slate-400'
                        : 'border-slate-300 bg-slate-100 text-slate-700'
                  }`}
                >
                  {fw.label}
                </button>
              ))}
            </div>
          )}

          {/* Banner + Action Buttons */}
          <div
            className={`flex min-w-0 max-w-full flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
              isDark
                ? 'border-slate-800 bg-slate-900/70 text-slate-300'
                : 'border-slate-200 bg-slate-100 text-slate-700'
            }`}
          >
            <div className="min-w-0 flex-1 text-xs">
              <span>{exported.banner}</span>
              {exported.note && (
                <p className={`mt-1 text-[11px] ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                  Note: {exported.note}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setWrapLines((w) => !w)}
                aria-pressed={wrapLines}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                  wrapLines
                    ? isDark
                      ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                      : 'border-sky-600 bg-sky-50 text-sky-700'
                    : isDark
                      ? 'border-slate-700 bg-slate-800 text-slate-200 hover:border-sky-400'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-sky-500'
                }`}
              >
                <WrapText className="h-3.5 w-3.5" />
                Wrap Lines
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  isDark
                    ? 'border-slate-700 bg-slate-800 text-slate-100 hover:border-sky-400'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-sky-500'
                }`}
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied!' : 'Copy Code'}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(exported.filename, exported.code, exported.mimeType)
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-300"
              >
                <Download className="h-3.5 w-3.5" />
                Download {exported.filename}
              </button>
            </div>
          </div>

          <pre
            tabIndex={0}
            aria-label="Generated logo code"
            className={`max-h-64 w-full max-w-full overflow-auto rounded-xl border p-3 font-mono text-[11px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-400 ${
              isDark
                ? 'code-scroll-dark border-slate-800 bg-slate-950 text-sky-100'
                : 'code-scroll-light border-slate-300 bg-slate-50 text-slate-900'
            } ${wrapLines ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'}`}
          >
            <code>{exported.code}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
