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
        isDark
          ? 'border-[#E5E7EB]/14 bg-[#020408] text-[#FFFFFF]'
          : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#020408]'
      }`}
    >
      {/* Dock Header Bar */}
      <div className="flex min-w-0 max-w-full flex-wrap items-center justify-between gap-2 px-4 py-2.5">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((v) => !v)}
          className={`inline-flex min-h-[44px] items-center gap-2 text-xs font-bold tracking-wide lg:min-h-0 ${
            isDark ? 'text-[#06F4FC] hover:text-[#4DAEF8]' : 'text-[#8B3DDF] hover:text-[#AA5FFA]'
          }`}
        >
          <Code2 className="h-4 w-4 shrink-0" />
          <span>Live Offline Code Exporter</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              isDark
                ? 'bg-[#06F4FC]/15 text-[#06F4FC]'
                : 'bg-[#8B3DDF]/10 text-[#8B3DDF]'
            }`}
          >
            Zero Dependencies
          </span>
          {expanded ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronUp className="h-4 w-4 shrink-0" />}
        </button>

        {expanded && (
          <div role="tablist" aria-label="Code export formats" className="flex min-w-0 flex-wrap items-center gap-1.5">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] rounded-lg border px-2.5 py-1 text-xs font-medium transition lg:min-h-0 ${
                  activeTab === tab.id
                    ? isDark
                      ? 'border-[#06F4FC] bg-[#06F4FC]/15 text-[#06F4FC] font-semibold'
                      : 'border-[#8B3DDF] bg-[#8B3DDF]/10 text-[#8B3DDF] font-semibold'
                    : isDark
                      ? 'border-[#E5E7EB]/18 bg-[#FFFFFF]/[0.035] text-[#F5F8FC]/80 hover:border-[#E5E7EB]/40'
                      : 'border-[#E5E7EB] bg-[#F5F8FC] text-[#020408]/80 hover:border-[#020408]/35'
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
              <span className={`text-[11px] ${isDark ? 'text-[#E5E7EB]/65' : 'text-[#020408]/65'}`}>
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
                  aria-pressed={desktopTarget === fw.id}
                  onClick={() => setDesktopTarget(fw.id)}
                  className={`min-h-[44px] rounded-md border px-2 py-0.5 text-[11px] font-medium transition lg:min-h-0 ${
                    desktopTarget === fw.id
                      ? isDark
                        ? 'border-[#AA5FFA] bg-[#AA5FFA]/20 text-[#AA5FFA]'
                        : 'border-[#8B3DDF] bg-[#8B3DDF]/10 text-[#8B3DDF] font-semibold'
                      : isDark
                        ? 'border-[#E5E7EB]/14 bg-[#FFFFFF]/[0.035] text-[#E5E7EB]/65'
                        : 'border-[#E5E7EB] bg-[#F5F8FC] text-[#020408]/75'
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
                ? 'border-[#E5E7EB]/14 bg-[#FFFFFF]/[0.035] text-[#F5F8FC]/85'
                : 'border-[#E5E7EB] bg-[#F5F8FC] text-[#020408]/85'
            }`}
          >
            <div className="min-w-0 flex-1 text-xs">
              <span>{exported.banner}</span>
              {exported.note && (
                <p className={`mt-1 text-[11px] ${isDark ? 'text-[#FF895D]' : 'text-[#8B3DDF]'}`}>
                  Note: {exported.note}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setWrapLines((w) => !w)}
                aria-pressed={wrapLines}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition lg:min-h-0 ${
                  wrapLines
                    ? isDark
                      ? 'border-[#06F4FC] bg-[#06F4FC]/15 text-[#06F4FC]'
                      : 'border-[#8B3DDF] bg-[#8B3DDF]/10 text-[#8B3DDF]'
                    : isDark
                      ? 'border-[#E5E7EB]/20 bg-[#020408] text-[#FFFFFF] hover:border-[#06F4FC]'
                      : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#020408] hover:border-[#8B3DDF]'
                }`}
              >
                <WrapText className="h-3.5 w-3.5" />
                Wrap Lines
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition lg:min-h-0 ${
                  isDark
                    ? 'border-[#E5E7EB]/20 bg-[#020408] text-[#FFFFFF] hover:border-[#06F4FC]'
                    : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#020408] hover:border-[#8B3DDF]'
                }`}
              >
                {copied ? (
                  <Check className={`h-3.5 w-3.5 ${isDark ? 'text-[#06F4FC]' : 'text-[#8B3DDF]'}`} />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? 'Copied!' : 'Copy Code'}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(exported.filename, exported.code, exported.mimeType)
                }
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition lg:min-h-0 ${
                  isDark
                    ? 'bg-[#06F4FC] text-[#020408] hover:bg-[#00D4E8]'
                    : 'bg-[#8B3DDF] text-[#FFFFFF] hover:bg-[#AA5FFA]'
                }`}
              >
                <Download className="h-3.5 w-3.5" />
                Download {exported.filename}
              </button>
            </div>
          </div>

          <pre
            tabIndex={0}
            aria-label="Generated logo code"
            className={`max-h-64 w-full max-w-full overflow-auto rounded-xl border p-3 font-mono text-[11px] leading-relaxed focus:outline-none focus:ring-2 ${
              isDark
                ? 'code-scroll-dark border-[#E5E7EB]/14 bg-[#020408] text-[#F5F8FC] focus:ring-[#06F4FC]'
                : 'code-scroll-light border-[#E5E7EB] bg-[#F5F8FC] text-[#020408] focus:ring-[#8B3DDF]'
            } ${wrapLines ? 'whitespace-pre-wrap break-all' : 'whitespace-pre'}`}
          >
            <code>{exported.code}</code>
          </pre>
        </div>
      )}
    </section>
  );
}
